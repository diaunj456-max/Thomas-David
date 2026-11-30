import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import express from 'express';
import { getApp, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

dotenv.config();

const PORT = Number(process.env.PORT) || 3000;
const BOOTSTRAPPED_ADMIN_EMAIL = 'diaunj456@gmail.com';

interface FirebaseAppletConfig {
  projectId?: string;
  firestoreDatabaseId?: string;
}

function loadFirebaseConfig(): FirebaseAppletConfig | null {
  try {
    const configPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
    if (!fs.existsSync(configPath)) return null;
    const raw = fs.readFileSync(configPath, 'utf-8');
    const parsed = JSON.parse(raw) as FirebaseAppletConfig;
    if (!parsed.projectId || parsed.projectId === 'remixed-project-id') {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

const firebaseConfig = loadFirebaseConfig();
if (firebaseConfig?.projectId) {
  try {
    if (getApps().length === 0) {
      initializeApp({ projectId: firebaseConfig.projectId });
    } else {
      getApp();
    }
  } catch (err) {
    console.error('Firebase Admin Auth initialization warning:', err);
  }
}

// One-time preview fallback if process.env.SETUP_CODE is not yet configured in Secrets.
// An explicit process.env.SETUP_CODE always takes precedence and overrides this fallback.
let claimedBootstrapSalt: string | null = null;
let claimedBootstrapHash: Buffer | null = null;
let firstAdminClaimed = false;

function hasEnvSetupCode(): boolean {
  return typeof process.env.SETUP_CODE === 'string' && process.env.SETUP_CODE.trim().length > 0;
}

function constantTimeMatch(candidate: string, expected: string): boolean {
  const a = crypto.createHash('sha256').update(candidate).digest();
  const b = crypto.createHash('sha256').update(expected).digest();
  return crypto.timingSafeEqual(a, b);
}

function verifySetupPasscode(candidate: string): boolean {
  const trimmed = candidate.trim();
  if (!trimmed) return false;
  if (hasEnvSetupCode()) {
    return constantTimeMatch(trimmed, process.env.SETUP_CODE!.trim());
  }
  if (claimedBootstrapSalt && claimedBootstrapHash) {
    const derived = crypto.scryptSync(trimmed, claimedBootstrapSalt, 64);
    return crypto.timingSafeEqual(derived, claimedBootstrapHash);
  }
  return false;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // Health & setup status endpoint (no secrets exposed)
  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      firebaseConfigured: Boolean(firebaseConfig?.projectId),
      setupCodeConfigured: hasEnvSetupCode(),
      bootstrapCodeClaimed: Boolean(claimedBootstrapHash),
      firstAdminClaimed,
      bootstrappedAdminEmail: BOOTSTRAPPED_ADMIN_EMAIL,
      serverTimeUtc: new Date().toISOString(),
    });
  });

  app.get('/api/auth/setup-status', (_req, res) => {
    res.json({
      setupCodeConfigured: hasEnvSetupCode(),
      bootstrapCodeClaimed: Boolean(claimedBootstrapHash),
      firstAdminClaimed,
      bootstrappedAdminEmail: BOOTSTRAPPED_ADMIN_EMAIL,
    });
  });

  // One-time bootstrap setup code claim when process.env.SETUP_CODE is unset in preview
  app.post('/api/auth/claim-bootstrap-code', (req, res) => {
    if (hasEnvSetupCode()) {
      res.status(409).json({
        error: 'SETUP_CODE is already configured via environment secrets.',
      });
      return;
    }
    if (claimedBootstrapHash) {
      res.status(409).json({
        error: 'A one-time setup passcode has already been claimed on this server.',
      });
      return;
    }

    const setupCode = typeof req.body?.setupCode === 'string' ? req.body.setupCode.trim() : '';
    if (setupCode.length < 6 || setupCode.length > 64) {
      res.status(400).json({
        error: 'Setup code must be between 6 and 64 characters.',
      });
      return;
    }

    const salt = crypto.randomBytes(16).toString('hex');
    const hash = crypto.scryptSync(setupCode, salt, 64);
    claimedBootstrapSalt = salt;
    claimedBootstrapHash = hash;

    res.json({
      claimed: true,
      message: 'One-time setup passcode configured for this preview session.',
    });
  });

  // Server-side verification of SETUP_CODE (+ Firebase ID token verification when provided)
  app.post('/api/auth/verify-setup-code', async (req, res) => {
    if (!hasEnvSetupCode() && !claimedBootstrapHash) {
      res.status(412).json({
        error: 'SETUP_CODE is not configured on the server yet. Set SETUP_CODE in Secrets or claim a one-time setup code.',
        needsBootstrapClaim: true,
      });
      return;
    }

    const setupCode = typeof req.body?.setupCode === 'string' ? req.body.setupCode : '';
    if (!verifySetupPasscode(setupCode)) {
      res.status(403).json({ error: 'Invalid setup code.' });
      return;
    }

    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const idToken = authHeader.slice('Bearer '.length).trim();
      if (!firebaseConfig?.projectId) {
        res.status(503).json({ error: 'Firebase project is not configured.' });
        return;
      }
      try {
        const decoded = await getAuth().verifyIdToken(idToken);
        firstAdminClaimed = true;
        res.json({
          valid: true,
          uid: decoded.uid,
          email: decoded.email ?? null,
          emailVerified: decoded.email_verified ?? false,
        });
        return;
      } catch {
        res.status(401).json({ error: 'Invalid or expired Firebase authentication token.' });
        return;
      }
    }

    const mode = req.body?.mode === 'demo' ? 'demo' : 'firebase';
    if (mode === 'demo') {
      firstAdminClaimed = true;
    }

    res.json({
      valid: true,
      mode,
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`KnockTrace server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start KnockTrace server:', err);
  process.exit(1);
});
