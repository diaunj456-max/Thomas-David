import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { AuditLogEntry, AuthMode, KnockTraceUser } from '../types/knocktrace';

interface DemoAccountRecord {
  user: KnockTraceUser;
  passwordHash: string;
}

interface KnockTraceDB extends DBSchema {
  appPrefs: {
    key: string;
    value: unknown;
  };
  demoAccounts: {
    key: string;
    value: DemoAccountRecord;
  };
  demoAuditLogs: {
    key: string;
    value: AuditLogEntry;
  };
  drafts: {
    key: string;
    value: { id: string; updatedAt: string; payload: unknown };
  };
  offlineQueue: {
    key: string;
    value: { id: string; type: string; createdAt: string; payload: unknown };
  };
}

let dbPromise: Promise<IDBPDatabase<KnockTraceDB>> | null = null;

function getDb(): Promise<IDBPDatabase<KnockTraceDB>> {
  if (!dbPromise) {
    dbPromise = openDB<KnockTraceDB>('knocktrace-db', 1, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('appPrefs')) {
          db.createObjectStore('appPrefs');
        }
        if (!db.objectStoreNames.contains('demoAccounts')) {
          db.createObjectStore('demoAccounts', { keyPath: 'user.uid' });
        }
        if (!db.objectStoreNames.contains('demoAuditLogs')) {
          db.createObjectStore('demoAuditLogs', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('drafts')) {
          db.createObjectStore('drafts', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('offlineQueue')) {
          db.createObjectStore('offlineQueue', { keyPath: 'id' });
        }
      },
    });
  }
  return dbPromise;
}

export async function getPref<T>(key: string, fallback: T): Promise<T> {
  const db = await getDb();
  const val = await db.get('appPrefs', key);
  return (val as T | undefined) ?? fallback;
}

export async function setPref<T>(key: string, value: T): Promise<void> {
  const db = await getDb();
  await db.put('appPrefs', value, key);
}

export async function getSavedAuthMode(): Promise<AuthMode> {
  return getPref<AuthMode>('authMode', 'firebase');
}

export async function setSavedAuthMode(mode: AuthMode): Promise<void> {
  return setPref('authMode', mode);
}

export async function getDemoSessionUid(): Promise<string | null> {
  return getPref<string | null>('demoSessionUid', null);
}

export async function setDemoSessionUid(uid: string | null): Promise<void> {
  return setPref('demoSessionUid', uid);
}

async function hashPassword(password: string): Promise<string> {
  const enc = new TextEncoder().encode(password);
  const digest = await crypto.subtle.digest('SHA-256', enc);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function listDemoAccounts(): Promise<DemoAccountRecord[]> {
  const db = await getDb();
  return db.getAll('demoAccounts');
}

export async function getDemoUserByUid(uid: string): Promise<KnockTraceUser | null> {
  const db = await getDb();
  const rec = await db.get('demoAccounts', uid);
  return rec?.user ?? null;
}

export async function findDemoAccountByEmail(email: string): Promise<DemoAccountRecord | null> {
  const all = await listDemoAccounts();
  const lower = email.trim().toLowerCase();
  return all.find((r) => r.user.email.toLowerCase() === lower) ?? null;
}

export async function hasDemoAdmin(): Promise<boolean> {
  const all = await listDemoAccounts();
  return all.some((r) => r.user.role === 'admin' && r.user.status === 'active');
}

export async function createDemoAccount(
  user: KnockTraceUser,
  password: string
): Promise<KnockTraceUser> {
  const db = await getDb();
  const existing = await findDemoAccountByEmail(user.email);
  if (existing) {
    throw new Error('An account with this email already exists in Demo Mode.');
  }
  const passwordHash = await hashPassword(password);
  await db.put('demoAccounts', { user, passwordHash });
  return user;
}

export async function verifyDemoCredentials(
  email: string,
  password: string
): Promise<KnockTraceUser> {
  const rec = await findDemoAccountByEmail(email);
  if (!rec) {
    throw new Error('Invalid email or password.');
  }
  const candidateHash = await hashPassword(password);
  if (rec.passwordHash !== candidateHash) {
    throw new Error('Invalid email or password.');
  }
  return rec.user;
}

export async function updateDemoUser(updated: KnockTraceUser): Promise<void> {
  const db = await getDb();
  const existing = await db.get('demoAccounts', updated.uid);
  if (!existing) {
    throw new Error('Demo user not found.');
  }
  await db.put('demoAccounts', { ...existing, user: updated });
}

export async function addDemoAuditLog(entry: AuditLogEntry): Promise<void> {
  const db = await getDb();
  await db.put('demoAuditLogs', entry);
}

export async function listDemoAuditLogs(): Promise<AuditLogEntry[]> {
  const db = await getDb();
  const all = await db.getAll('demoAuditLogs');
  return all.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
