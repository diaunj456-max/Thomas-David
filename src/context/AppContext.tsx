import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type User as FirebaseUser,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { v4 as uuidv4 } from 'uuid';
import {
  auth,
  db,
  handleFirestoreError,
  isFirebaseConfigured,
  OperationType,
  testConnection,
  timestampToIso,
} from '../lib/firebase';
import {
  addDemoAuditLog,
  createDemoAccount,
  getDemoSessionUid,
  getDemoUserByUid,
  getPref,
  getSavedAuthMode,
  hasDemoAdmin,
  listDemoAccounts,
  listDemoAuditLogs,
  setDemoSessionUid,
  setPref,
  setSavedAuthMode,
  updateDemoUser,
  verifyDemoCredentials,
} from '../lib/storage';
import type {
  AuditLogEntry,
  AuthMode,
  KnockTraceUser,
  ServerHealthStatus,
  UserRole,
} from '../types/knocktrace';

interface SignUpInput {
  fullName: string;
  phone: string;
  email: string;
  password: string;
  entranceRole: UserRole;
  setupCode?: string;
  isFirstAdminSetup?: boolean;
}

interface SignInInput {
  email: string;
  password: string;
  entranceRole: UserRole;
}

interface AppContextValue {
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  authMode: AuthMode;
  switchAuthMode: (mode: AuthMode) => Promise<void>;
  serverHealth: ServerHealthStatus | null;
  refreshServerHealth: () => Promise<void>;
  firebaseOffline: boolean;
  emailProviderDisabled: boolean;
  loadingAuth: boolean;
  firebaseUser: FirebaseUser | null;
  profile: KnockTraceUser | null;
  needsEmailVerification: boolean;
  blockedMessage: string | null;
  clearBlockedMessage: () => void;
  signUp: (input: SignUpInput) => Promise<{ needsVerification: boolean }>;
  signIn: (input: SignInInput) => Promise<void>;
  signInFirstAdminWithGoogle: (setupCode: string, fullName: string, phone: string) => Promise<void>;
  resendVerificationEmail: () => Promise<void>;
  refreshVerificationStatus: () => Promise<boolean>;
  sendPasswordReset: (email: string) => Promise<void>;
  logout: () => Promise<void>;
  claimBootstrapCode: (setupCode: string) => Promise<void>;
  completeProfileAfterVerification: (
    fullName: string,
    phone: string,
    requestedRole: UserRole,
    setupCode?: string,
    isFirstAdmin?: boolean
  ) => Promise<void>;
  // Admin approval & user management (Stage 1)
  allUsers: KnockTraceUser[];
  auditLogs: AuditLogEntry[];
  loadingAdminData: boolean;
  approveUser: (targetUid: string, assignedRole: UserRole, teamId?: string) => Promise<void>;
  deactivateUser: (targetUid: string, reason: string) => Promise<void>;
  reactivateUser: (targetUid: string) => Promise<void>;
  updateUserRole: (targetUid: string, newRole: UserRole, teamId?: string) => Promise<void>;
  hasAnyDemoAdmin: boolean;
  timezone: string;
  setTimezone: (tz: string) => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}

function mapDocToUser(id: string, data: Record<string, unknown>): KnockTraceUser {
  return {
    uid: (data.uid as string) || id,
    fullName: (data.fullName as string) || 'Unknown User',
    phone: (data.phone as string) || '',
    email: (data.email as string) || '',
    role: (data.role as UserRole) || 'salesman',
    requestedRole: (data.requestedRole as UserRole) || (data.role as UserRole) || 'salesman',
    status: (data.status as KnockTraceUser['status']) || 'pending',
    teamId: (data.teamId as string | null | undefined) ?? null,
    managerId: (data.managerId as string | null | undefined) ?? null,
    approvedBy: (data.approvedBy as string | null | undefined) ?? null,
    deactivatedReason: (data.deactivatedReason as string | null | undefined) ?? null,
    createdAt: timestampToIso(data.createdAt),
    updatedAt: timestampToIso(data.updatedAt),
    approvedAt: data.approvedAt ? timestampToIso(data.approvedAt) : null,
  };
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [timezone, setTimezoneState] = useState<string>('Asia/Karachi');
  const [authMode, setAuthMode] = useState<AuthMode>(isFirebaseConfigured ? 'firebase' : 'demo');
  const [serverHealth, setServerHealth] = useState<ServerHealthStatus | null>(null);
  const [firebaseOffline, setFirebaseOffline] = useState(false);
  const [emailProviderDisabled, setEmailProviderDisabled] = useState(false);
  const [loadingAuth, setLoadingAuth] = useState(true);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [profile, setProfile] = useState<KnockTraceUser | null>(null);
  const [blockedMessage, setBlockedMessage] = useState<string | null>(null);
  const [pendingRegDraft, setPendingRegDraft] = useState<{
    fullName: string;
    phone: string;
    requestedRole: UserRole;
    setupCode?: string;
    isFirstAdmin?: boolean;
  } | null>(null);

  const [allUsers, setAllUsers] = useState<KnockTraceUser[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [loadingAdminData, setLoadingAdminData] = useState(false);
  const [hasAnyDemoAdmin, setHasAnyDemoAdmin] = useState(false);

  const refreshServerHealth = useCallback(async () => {
    try {
      const res = await fetch('/api/health');
      if (res.ok) {
        const data = (await res.json()) as ServerHealthStatus;
        setServerHealth(data);
      }
    } catch {
      // Server offline
    }
  }, []);

  // Boot prefs & connection check
  useEffect(() => {
    (async () => {
      const savedTheme = await getPref<'light' | 'dark'>('theme', 'light');
      setTheme(savedTheme);
      document.documentElement.classList.toggle('dark', savedTheme === 'dark');

      const savedTz = await getPref<string>('timezone', 'Asia/Karachi');
      setTimezoneState(savedTz);

      const savedMode = await getSavedAuthMode();
      if (!isFirebaseConfigured) {
        setAuthMode('demo');
      } else {
        setAuthMode(savedMode);
      }

      const demoAdminExists = await hasDemoAdmin();
      setHasAnyDemoAdmin(demoAdminExists);

      await refreshServerHealth();

      if (isFirebaseConfigured) {
        const conn = await testConnection();
        setFirebaseOffline(conn.offline);
      }
    })();
  }, [refreshServerHealth]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === 'light' ? 'dark' : 'light';
      document.documentElement.classList.toggle('dark', next === 'dark');
      void setPref('theme', next);
      return next;
    });
  }, []);

  const setTimezone = useCallback(async (tz: string) => {
    setTimezoneState(tz);
    await setPref('timezone', tz);
  }, []);

  const writeAuditEntry = useCallback(
    async (
      actorUid: string,
      actorRole: UserRole | 'system',
      action: string,
      summary: string,
      targetId?: string
    ) => {
      const id = uuidv4();
      if (authMode === 'demo' || !db) {
        await addDemoAuditLog({
          id,
          actorUid,
          actorRole,
          action,
          targetId: targetId ?? null,
          summary,
          createdAt: new Date().toISOString(),
        });
        const logs = await listDemoAuditLogs();
        setAuditLogs(logs);
        return;
      }
      try {
        await setDoc(doc(db, 'auditLogs', id), {
          id,
          actorUid,
          actorRole,
          action,
          ...(targetId ? { targetId } : {}),
          summary,
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        console.error('Audit log write failed:', err);
      }
    },
    [authMode]
  );

  // Refresh Demo Mode session & admin data
  const refreshDemoData = useCallback(async () => {
    const accounts = await listDemoAccounts();
    const users = accounts.map((a) => a.user).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    setAllUsers(users);
    setHasAnyDemoAdmin(users.some((u) => u.role === 'admin' && u.status === 'active'));
    const logs = await listDemoAuditLogs();
    setAuditLogs(logs);
  }, []);

  // Auth state listener (Firebase OR Demo Mode)
  useEffect(() => {
    let unsubProfile: (() => void) | null = null;

    if (authMode === 'demo' || !isFirebaseConfigured || !auth || !db) {
      setLoadingAuth(true);
      (async () => {
        const uid = await getDemoSessionUid();
        if (uid) {
          const user = await getDemoUserByUid(uid);
          if (user && (user.status === 'deactivated' || user.status === 'deleted')) {
            await setDemoSessionUid(null);
            setProfile(null);
            setBlockedMessage(
              user.deactivatedReason
                ? `Your account has been deactivated: ${user.deactivatedReason}`
                : 'Your account has been deactivated by an Administrator.'
            );
          } else {
            setProfile(user);
          }
        } else {
          setProfile(null);
        }
        await refreshDemoData();
        setLoadingAuth(false);
      })();
      return () => {
        if (unsubProfile) unsubProfile();
      };
    }

    setLoadingAuth(true);
    const unsubAuth = onAuthStateChanged(auth, (fbUser) => {
      if (unsubProfile) {
        unsubProfile();
        unsubProfile = null;
      }
      setFirebaseUser(fbUser);
      if (!fbUser) {
        setProfile(null);
        setLoadingAuth(false);
        return;
      }

      const userRef = doc(db!, 'users', fbUser.uid);
      unsubProfile = onSnapshot(
        userRef,
        async (snap) => {
          if (!snap.exists()) {
            setProfile(null);
            setLoadingAuth(false);
            return;
          }
          const mapped = mapDocToUser(snap.id, snap.data() as Record<string, unknown>);
          if (mapped.status === 'deactivated' || mapped.status === 'deleted') {
            await signOut(auth!);
            setProfile(null);
            setBlockedMessage(
              mapped.deactivatedReason
                ? `Your account has been deactivated: ${mapped.deactivatedReason}`
                : 'Your account has been deactivated by an Administrator.'
            );
            setLoadingAuth(false);
            return;
          }
          setProfile(mapped);
          setLoadingAuth(false);
        },
        (error) => {
          handleFirestoreError(error, OperationType.GET, `users/${fbUser.uid}`);
        }
      );
    });

    return () => {
      unsubAuth();
      if (unsubProfile) unsubProfile();
    };
  }, [authMode, refreshDemoData]);

  // Admin real-time listeners (only attached when authenticated & active Admin)
  useEffect(() => {
    if (authMode === 'demo') {
      if (profile?.role === 'admin' && profile.status === 'active') {
        void refreshDemoData();
      }
      return;
    }

    if (!db || !firebaseUser || !firebaseUser.emailVerified || profile?.role !== 'admin' || profile.status !== 'active') {
      setAllUsers([]);
      setAuditLogs([]);
      return;
    }

    setLoadingAdminData(true);
    const usersQ = query(collection(db, 'users'), orderBy('createdAt', 'desc'));
    const unsubUsers = onSnapshot(
      usersQ,
      (snap) => {
        setAllUsers(snap.docs.map((d) => mapDocToUser(d.id, d.data() as Record<string, unknown>)));
        setLoadingAdminData(false);
      },
      (error) => {
        setLoadingAdminData(false);
        handleFirestoreError(error, OperationType.LIST, 'users');
      }
    );

    const auditQ = query(collection(db, 'auditLogs'), orderBy('createdAt', 'desc'));
    const unsubLogs = onSnapshot(
      auditQ,
      (snap) => {
        setAuditLogs(
          snap.docs.map((d) => {
            const data = d.data() as Record<string, unknown>;
            return {
              id: d.id,
              actorUid: (data.actorUid as string) || '',
              actorRole: (data.actorRole as AuditLogEntry['actorRole']) || 'system',
              action: (data.action as string) || '',
              targetId: (data.targetId as string | null | undefined) ?? null,
              summary: (data.summary as string) || '',
              createdAt: timestampToIso(data.createdAt),
            };
          })
        );
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'auditLogs');
      }
    );

    return () => {
      unsubUsers();
      unsubLogs();
    };
  }, [authMode, firebaseUser, profile?.role, profile?.status, refreshDemoData]);

  const switchAuthMode = useCallback(async (mode: AuthMode) => {
    if (mode === 'firebase' && !isFirebaseConfigured) return;
    if (auth && auth.currentUser) {
      await signOut(auth);
    }
    await setDemoSessionUid(null);
    setProfile(null);
    setFirebaseUser(null);
    setBlockedMessage(null);
    setAuthMode(mode);
    await setSavedAuthMode(mode);
  }, []);

  const verifySetupCodeOnServer = async (setupCode: string, idToken?: string) => {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (idToken) {
      headers.Authorization = `Bearer ${idToken}`;
    }
    const res = await fetch('/api/auth/verify-setup-code', {
      method: 'POST',
      headers,
      body: JSON.stringify({ setupCode, mode: authMode }),
    });
    const payload = (await res.json()) as { valid?: boolean; error?: string };
    if (!res.ok || !payload.valid) {
      throw new Error(payload.error || 'Setup code verification failed.');
    }
  };

  const claimBootstrapCode = useCallback(
    async (setupCode: string) => {
      const res = await fetch('/api/auth/claim-bootstrap-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ setupCode }),
      });
      const payload = (await res.json()) as { claimed?: boolean; error?: string };
      if (!res.ok || !payload.claimed) {
        throw new Error(payload.error || 'Unable to set bootstrap code.');
      }
      await refreshServerHealth();
    },
    [refreshServerHealth]
  );

  const createFirestoreUserProfile = useCallback(
    async (
      fbUser: FirebaseUser,
      fullName: string,
      phone: string,
      requestedRole: UserRole,
      isFirstAdmin: boolean,
      setupCode?: string
    ) => {
      if (!db) throw new Error('Firestore is not initialized.');
      const userRef = doc(db, 'users', fbUser.uid);
      const existingSnap = await getDoc(userRef);
      if (existingSnap.exists()) return;

      if (isFirstAdmin) {
        if (!setupCode) throw new Error('One-time setup code is required for First Admin setup.');
        const idToken = await fbUser.getIdToken(true);
        await verifySetupCodeOnServer(setupCode, idToken);

        const batch = writeBatch(db);
        batch.set(userRef, {
          uid: fbUser.uid,
          fullName: fullName.trim(),
          phone,
          email: fbUser.email ?? '',
          role: 'admin',
          requestedRole: 'admin',
          status: 'active',
          approvedBy: fbUser.uid,
          approvedAt: serverTimestamp(),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        batch.set(doc(db, 'admins', fbUser.uid), {
          uid: fbUser.uid,
          email: fbUser.email ?? '',
          grantedBy: fbUser.uid,
          createdAt: serverTimestamp(),
        });
        try {
          await batch.commit();
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, `users/${fbUser.uid}`);
        }
        await writeAuditEntry(
          fbUser.uid,
          'admin',
          'FIRST_ADMIN_CREATED',
          `First Admin account activated for ${fbUser.email ?? fbUser.uid}`,
          fbUser.uid
        );
        return;
      }

      // Standard self-registration: strictly pending and lowest privilege role
      try {
        await setDoc(userRef, {
          uid: fbUser.uid,
          fullName: fullName.trim(),
          phone,
          email: fbUser.email ?? '',
          role: 'salesman',
          requestedRole,
          status: 'pending',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `users/${fbUser.uid}`);
      }
      await writeAuditEntry(
        fbUser.uid,
        'system',
        'ACCOUNT_REGISTERED',
        `New ${requestedRole} account pending approval: ${fbUser.email ?? fbUser.uid}`,
        fbUser.uid
      );
    },
    [writeAuditEntry]
  );

  const signUp = useCallback(
    async (input: SignUpInput): Promise<{ needsVerification: boolean }> => {
      setBlockedMessage(null);
      const now = new Date().toISOString();

      if (authMode === 'demo' || !auth || !db) {
        if (input.isFirstAdminSetup) {
          if (!input.setupCode) {
            throw new Error('Enter the one-time SETUP_CODE to create the first Admin.');
          }
          const alreadyHasAdmin = await hasDemoAdmin();
          if (alreadyHasAdmin) {
            throw new Error('An Admin account already exists. New admins must be approved by an existing Admin.');
          }
          await verifySetupCodeOnServer(input.setupCode);
        }

        const uid = uuidv4();
        const isFirstAdmin = Boolean(input.isFirstAdminSetup);
        const newUser: KnockTraceUser = {
          uid,
          fullName: input.fullName.trim(),
          phone: input.phone,
          email: input.email.trim().toLowerCase(),
          role: isFirstAdmin ? 'admin' : 'salesman',
          requestedRole: input.entranceRole,
          status: isFirstAdmin ? 'active' : 'pending',
          approvedBy: isFirstAdmin ? uid : null,
          approvedAt: isFirstAdmin ? now : null,
          createdAt: now,
          updatedAt: now,
        };
        await createDemoAccount(newUser, input.password);
        await setDemoSessionUid(uid);
        setProfile(newUser);
        await writeAuditEntry(
          uid,
          isFirstAdmin ? 'admin' : 'system',
          isFirstAdmin ? 'FIRST_ADMIN_CREATED' : 'ACCOUNT_REGISTERED',
          isFirstAdmin
            ? `First Admin activated in Demo Mode (${newUser.email})`
            : `New ${input.entranceRole} account pending Admin approval (${newUser.email})`,
          uid
        );
        await refreshDemoData();
        return { needsVerification: false };
      }

      if (input.isFirstAdminSetup) {
        if (!input.setupCode) {
          throw new Error('Enter the one-time SETUP_CODE to create the first Admin.');
        }
        await verifySetupCodeOnServer(input.setupCode);
      }

      try {
        const cred = await createUserWithEmailAndPassword(auth, input.email.trim(), input.password);
        setPendingRegDraft({
          fullName: input.fullName.trim(),
          phone: input.phone,
          requestedRole: input.entranceRole,
          setupCode: input.setupCode,
          isFirstAdmin: input.isFirstAdminSetup,
        });
        if (!cred.user.emailVerified) {
          await sendEmailVerification(cred.user);
          return { needsVerification: true };
        }
        await createFirestoreUserProfile(
          cred.user,
          input.fullName,
          input.phone,
          input.entranceRole,
          Boolean(input.isFirstAdminSetup),
          input.setupCode
        );
        return { needsVerification: false };
      } catch (err: unknown) {
        const code = (err as { code?: string })?.code;
        if (code === 'auth/operation-not-allowed') {
          setEmailProviderDisabled(true);
          throw new Error(
            'Email/Password sign-in is not yet enabled in your Firebase Console. Follow the setup guide below or switch to Demo Mode.'
          );
        }
        throw err;
      }
    },
    [authMode, createFirestoreUserProfile, refreshDemoData, writeAuditEntry]
  );

  const completeProfileAfterVerification = useCallback(
    async (
      fullName: string,
      phone: string,
      requestedRole: UserRole,
      setupCode?: string,
      isFirstAdmin?: boolean
    ) => {
      if (!auth?.currentUser) throw new Error('Not signed in.');
      await auth.currentUser.reload();
      await auth.currentUser.getIdToken(true);
      if (!auth.currentUser.emailVerified) {
        throw new Error('Email is not verified yet. Please click the verification link in your inbox first.');
      }
      const draft = pendingRegDraft;
      await createFirestoreUserProfile(
        auth.currentUser,
        fullName || draft?.fullName || auth.currentUser.displayName || 'Field User',
        phone || draft?.phone || '03000000000',
        requestedRole || draft?.requestedRole || 'salesman',
        Boolean(isFirstAdmin ?? draft?.isFirstAdmin),
        setupCode ?? draft?.setupCode
      );
      setPendingRegDraft(null);
    },
    [createFirestoreUserProfile, pendingRegDraft]
  );

  const signIn = useCallback(
    async (input: SignInInput) => {
      setBlockedMessage(null);
      if (authMode === 'demo' || !auth) {
        const user = await verifyDemoCredentials(input.email, input.password);
        if (user.status === 'deactivated' || user.status === 'deleted') {
          throw new Error(
            user.deactivatedReason
              ? `Your account has been deactivated: ${user.deactivatedReason}`
              : 'Your account has been deactivated by an Administrator.'
          );
        }
        await setDemoSessionUid(user.uid);
        setProfile(user);
        await writeAuditEntry(
          user.uid,
          user.role,
          'USER_LOGIN',
          `Signed in via ${input.entranceRole} entrance (${user.email})`,
          user.uid
        );
        await refreshDemoData();
        return;
      }

      try {
        const cred = await signInWithEmailAndPassword(auth, input.email.trim(), input.password);
        if (cred.user.emailVerified && db) {
          const snap = await getDoc(doc(db, 'users', cred.user.uid));
          if (snap.exists()) {
            const mapped = mapDocToUser(snap.id, snap.data() as Record<string, unknown>);
            if (mapped.status === 'deactivated' || mapped.status === 'deleted') {
              await signOut(auth);
              throw new Error(
                mapped.deactivatedReason
                  ? `Your account has been deactivated: ${mapped.deactivatedReason}`
                  : 'Your account has been deactivated by an Administrator.'
              );
            }
            if (mapped.status === 'active') {
              await writeAuditEntry(
                mapped.uid,
                mapped.role,
                'USER_LOGIN',
                `Signed in via ${input.entranceRole} entrance (${mapped.email})`,
                mapped.uid
              );
            }
          }
        }
      } catch (err: unknown) {
        const code = (err as { code?: string })?.code;
        if (code === 'auth/operation-not-allowed') {
          setEmailProviderDisabled(true);
          throw new Error(
            'Email/Password sign-in is not yet enabled in your Firebase Console. Follow the setup guide below or switch to Demo Mode.'
          );
        }
        throw err;
      }
    },
    [authMode, refreshDemoData, writeAuditEntry]
  );

  const signInFirstAdminWithGoogle = useCallback(
    async (setupCode: string, fullName: string, phone: string) => {
      if (!auth || !db) throw new Error('Firebase is not initialized.');
      await verifySetupCodeOnServer(setupCode);
      const provider = new GoogleAuthProvider();
      const cred = await signInWithPopup(auth, provider);
      await createFirestoreUserProfile(
        cred.user,
        fullName || cred.user.displayName || 'Organization Admin',
        phone,
        'admin',
        true,
        setupCode
      );
    },
    [createFirestoreUserProfile]
  );

  const resendVerificationEmail = useCallback(async () => {
    if (!auth?.currentUser) throw new Error('No authenticated user found.');
    await sendEmailVerification(auth.currentUser);
  }, []);

  const refreshVerificationStatus = useCallback(async () => {
    if (!auth?.currentUser) return false;
    await auth.currentUser.reload();
    await auth.currentUser.getIdToken(true);
    setFirebaseUser({ ...auth.currentUser } as FirebaseUser);
    return auth.currentUser.emailVerified;
  }, []);

  const sendPasswordReset = useCallback(
    async (email: string) => {
      if (authMode === 'demo' || !auth) {
        throw new Error('Password reset emails require Live Firebase mode.');
      }
      await sendPasswordResetEmail(auth, email.trim());
    },
    [authMode]
  );

  const logout = useCallback(async () => {
    if (profile) {
      await writeAuditEntry(
        profile.uid,
        profile.role,
        'USER_LOGOUT',
        `Signed out (${profile.email})`,
        profile.uid
      );
    }
    if (auth && auth.currentUser) {
      await signOut(auth);
    }
    await setDemoSessionUid(null);
    setProfile(null);
    setPendingRegDraft(null);
  }, [profile, writeAuditEntry]);

  // Admin Approval Actions
  const approveUser = useCallback(
    async (targetUid: string, assignedRole: UserRole, teamId?: string) => {
      if (!profile || profile.role !== 'admin') throw new Error('Admin privileges required.');
      if (authMode === 'demo' || !db) {
        const target = await getDemoUserByUid(targetUid);
        if (!target) throw new Error('User not found.');
        const now = new Date().toISOString();
        await updateDemoUser({
          ...target,
          role: assignedRole,
          status: 'active',
          teamId: teamId?.trim() || target.teamId || null,
          approvedBy: profile.uid,
          approvedAt: now,
          updatedAt: now,
          deactivatedReason: null,
        });
        await writeAuditEntry(
          profile.uid,
          'admin',
          'USER_APPROVED',
          `Approved ${target.email} as ${assignedRole}${teamId ? ` (Team: ${teamId})` : ''}`,
          targetUid
        );
        await refreshDemoData();
        return;
      }

      try {
        const userRef = doc(db, 'users', targetUid);
        const snap = await getDoc(userRef);
        if (!snap.exists()) throw new Error('User record not found.');
        const existingData = snap.data() as Record<string, unknown>;

        const batch = writeBatch(db);
        batch.update(userRef, {
          role: assignedRole,
          status: 'active',
          teamId: teamId?.trim() || null,
          approvedBy: profile.uid,
          approvedAt: serverTimestamp(),
          deactivatedReason: null,
          updatedAt: serverTimestamp(),
        });
        if (assignedRole === 'admin') {
          batch.set(doc(db, 'admins', targetUid), {
            uid: targetUid,
            email: (existingData.email as string) || '',
            grantedBy: profile.uid,
            createdAt: serverTimestamp(),
          });
        }
        await batch.commit();
        await writeAuditEntry(
          profile.uid,
          'admin',
          'USER_APPROVED',
          `Approved ${(existingData.email as string) || targetUid} as ${assignedRole}`,
          targetUid
        );
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `users/${targetUid}`);
      }
    },
    [authMode, profile, refreshDemoData, writeAuditEntry]
  );

  const deactivateUser = useCallback(
    async (targetUid: string, reason: string) => {
      if (!profile || profile.role !== 'admin') throw new Error('Admin privileges required.');
      if (targetUid === profile.uid) throw new Error('You cannot deactivate your own active Admin account.');
      const cleanReason = reason.trim() || 'Deactivated by Administrator';

      if (authMode === 'demo' || !db) {
        const target = await getDemoUserByUid(targetUid);
        if (!target) throw new Error('User not found.');
        await updateDemoUser({
          ...target,
          status: 'deactivated',
          deactivatedReason: cleanReason,
          updatedAt: new Date().toISOString(),
        });
        await writeAuditEntry(
          profile.uid,
          'admin',
          'USER_DEACTIVATED',
          `Deactivated ${target.email}: ${cleanReason}`,
          targetUid
        );
        await refreshDemoData();
        return;
      }

      try {
        await updateDoc(doc(db, 'users', targetUid), {
          status: 'deactivated',
          deactivatedReason: cleanReason,
          updatedAt: serverTimestamp(),
        });
        await writeAuditEntry(
          profile.uid,
          'admin',
          'USER_DEACTIVATED',
          `Deactivated user ${targetUid}: ${cleanReason}`,
          targetUid
        );
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `users/${targetUid}`);
      }
    },
    [authMode, profile, refreshDemoData, writeAuditEntry]
  );

  const reactivateUser = useCallback(
    async (targetUid: string) => {
      if (!profile || profile.role !== 'admin') throw new Error('Admin privileges required.');
      if (authMode === 'demo' || !db) {
        const target = await getDemoUserByUid(targetUid);
        if (!target) throw new Error('User not found.');
        await updateDemoUser({
          ...target,
          status: 'active',
          deactivatedReason: null,
          updatedAt: new Date().toISOString(),
        });
        await writeAuditEntry(
          profile.uid,
          'admin',
          'USER_REACTIVATED',
          `Reactivated ${target.email}`,
          targetUid
        );
        await refreshDemoData();
        return;
      }

      try {
        await updateDoc(doc(db, 'users', targetUid), {
          status: 'active',
          deactivatedReason: null,
          updatedAt: serverTimestamp(),
        });
        await writeAuditEntry(
          profile.uid,
          'admin',
          'USER_REACTIVATED',
          `Reactivated user ${targetUid}`,
          targetUid
        );
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `users/${targetUid}`);
      }
    },
    [authMode, profile, refreshDemoData, writeAuditEntry]
  );

  const updateUserRole = useCallback(
    async (targetUid: string, newRole: UserRole, teamId?: string) => {
      if (!profile || profile.role !== 'admin') throw new Error('Admin privileges required.');
      if (targetUid === profile.uid && newRole !== 'admin') {
        throw new Error('You cannot demote your own Admin account.');
      }

      if (authMode === 'demo' || !db) {
        const target = await getDemoUserByUid(targetUid);
        if (!target) throw new Error('User not found.');
        await updateDemoUser({
          ...target,
          role: newRole,
          teamId: teamId !== undefined ? teamId.trim() || null : target.teamId ?? null,
          updatedAt: new Date().toISOString(),
        });
        await writeAuditEntry(
          profile.uid,
          'admin',
          'ROLE_CHANGED',
          `Updated ${target.email} role to ${newRole}`,
          targetUid
        );
        await refreshDemoData();
        return;
      }

      try {
        const userRef = doc(db, 'users', targetUid);
        const snap = await getDoc(userRef);
        const email = snap.exists() ? ((snap.data().email as string) || '') : '';
        const batch = writeBatch(db);
        batch.update(userRef, {
          role: newRole,
          ...(teamId !== undefined ? { teamId: teamId.trim() || null } : {}),
          updatedAt: serverTimestamp(),
        });
        if (newRole === 'admin') {
          batch.set(doc(db, 'admins', targetUid), {
            uid: targetUid,
            email,
            grantedBy: profile.uid,
            createdAt: serverTimestamp(),
          });
        } else {
          batch.delete(doc(db, 'admins', targetUid));
        }
        await batch.commit();
        await writeAuditEntry(
          profile.uid,
          'admin',
          'ROLE_CHANGED',
          `Updated ${email || targetUid} role to ${newRole}`,
          targetUid
        );
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `users/${targetUid}`);
      }
    },
    [authMode, profile, refreshDemoData, writeAuditEntry]
  );

  const needsEmailVerification = Boolean(
    authMode === 'firebase' && firebaseUser && !firebaseUser.emailVerified
  );

  return (
    <AppContext.Provider
      value={{
        theme,
        toggleTheme,
        authMode,
        switchAuthMode,
        serverHealth,
        refreshServerHealth,
        firebaseOffline,
        emailProviderDisabled,
        loadingAuth,
        firebaseUser,
        profile,
        needsEmailVerification,
        blockedMessage,
        clearBlockedMessage: () => setBlockedMessage(null),
        signUp,
        signIn,
        signInFirstAdminWithGoogle,
        resendVerificationEmail,
        refreshVerificationStatus,
        sendPasswordReset,
        logout,
        claimBootstrapCode,
        completeProfileAfterVerification,
        allUsers,
        auditLogs,
        loadingAdminData,
        approveUser,
        deactivateUser,
        reactivateUser,
        updateUserRole,
        hasAnyDemoAdmin,
        timezone,
        setTimezone,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};
