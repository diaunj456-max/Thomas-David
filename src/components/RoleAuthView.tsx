import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  AlertCircle,
  ArrowLeft,
  Briefcase,
  CheckCircle2,
  Compass,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  MailCheck,
  Shield,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { UserRole } from '../types/knocktrace';
import { normalizePakPhone } from '../utils/format';
import { KnockTraceLogo } from './KnockTraceLogo';

interface RoleAuthViewProps {
  entranceRole: UserRole;
  onBack: () => void;
}

const ROLE_META: Record<
  UserRole,
  {
    title: string;
    subtitle: string;
    accentBg: string;
    accentButton: string;
    icon: React.ComponentType<{ className?: string }>;
  }
> = {
  salesman: {
    title: 'Salesman Portal',
    subtitle: 'Field visits, shift attendance, digital diary & applications',
    accentBg: 'bg-[#0F766E]',
    accentButton: 'bg-[#0F766E] hover:bg-[#0d655e] text-white',
    icon: Compass,
  },
  manager: {
    title: 'Manager Portal',
    subtitle: 'Team supervision, live map, visit review queue & reports',
    accentBg: 'bg-[#0F766E]',
    accentButton: 'bg-[#0F766E] hover:bg-[#0d655e] text-white',
    icon: Briefcase,
  },
  admin: {
    title: 'Admin Portal',
    subtitle: 'Account approvals, teams, system rules & audit logs',
    accentBg: 'bg-[#0F172A]',
    accentButton: 'bg-[#0F172A] hover:bg-slate-800 dark:bg-[#10B981] dark:hover:bg-[#059669] dark:text-[#0F172A] text-white',
    icon: Shield,
  },
};

const loginSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

const signUpSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required (min 2 characters)').max(120),
  phone: z
    .string()
    .refine((v) => normalizePakPhone(v) !== null, {
      message: 'Enter a valid Pakistani mobile number (03XXXXXXXXX)',
    }),
  email: z.string().email('Enter a valid email address'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128),
  setupCode: z.string().optional(),
});

const resetSchema = z.object({
  email: z.string().email('Enter a valid email address'),
});

type LoginFormValues = z.infer<typeof loginSchema>;
type SignUpFormValues = z.infer<typeof signUpSchema>;
type ResetFormValues = z.infer<typeof resetSchema>;

export const RoleAuthView: React.FC<RoleAuthViewProps> = ({ entranceRole, onBack }) => {
  const {
    authMode,
    switchAuthMode,
    signIn,
    signUp,
    signInFirstAdminWithGoogle,
    sendPasswordReset,
    needsEmailVerification,
    firebaseUser,
    profile,
    resendVerificationEmail,
    refreshVerificationStatus,
    completeProfileAfterVerification,
    logout,
    serverHealth,
    claimBootstrapCode,
    emailProviderDisabled,
    hasAnyDemoAdmin,
  } = useApp();

  const [tab, setTab] = useState<'login' | 'signup' | 'forgot'>('login');
  const [isFirstAdminSetup, setIsFirstAdminSetup] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // One-time preview bootstrap passcode claim state (when SETUP_CODE env is unset)
  const [bootstrapInput, setBootstrapInput] = useState('');
  const [claimingBootstrap, setClaimingBootstrap] = useState(false);

  // Saved values for post-email-verification profile creation
  const [verifyDraft, setVerifyDraft] = useState<{
    fullName: string;
    phone: string;
    setupCode?: string;
    isFirstAdmin?: boolean;
  }>({ fullName: '', phone: '' });

  const meta = ROLE_META[entranceRole];
  const RoleIcon = meta.icon;

  const loginForm = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const signUpForm = useForm<SignUpFormValues>({
    resolver: zodResolver(signUpSchema),
    defaultValues: { fullName: '', phone: '', email: '', password: '', setupCode: '' },
  });

  const resetForm = useForm<ResetFormValues>({
    resolver: zodResolver(resetSchema),
    defaultValues: { email: '' },
  });

  const needsBootstrapSetup =
    isFirstAdminSetup &&
    serverHealth &&
    !serverHealth.setupCodeConfigured &&
    !serverHealth.bootstrapCodeClaimed;

  const handleLogin = async (values: LoginFormValues) => {
    setErrorMsg(null);
    setSuccessMsg(null);
    setSubmitting(true);
    try {
      await signIn({
        email: values.email,
        password: values.password,
        entranceRole,
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Sign-in failed. Check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignUp = async (values: SignUpFormValues) => {
    setErrorMsg(null);
    setSuccessMsg(null);
    const normalizedPhone = normalizePakPhone(values.phone);
    if (!normalizedPhone) {
      setErrorMsg('Enter a valid Pakistani mobile number (03XXXXXXXXX).');
      return;
    }
    if (isFirstAdminSetup && (!values.setupCode || values.setupCode.trim().length < 4)) {
      setErrorMsg('Enter the server SETUP_CODE to activate the first Admin account.');
      return;
    }

    setSubmitting(true);
    try {
      setVerifyDraft({
        fullName: values.fullName.trim(),
        phone: normalizedPhone,
        setupCode: values.setupCode?.trim(),
        isFirstAdmin: isFirstAdminSetup,
      });
      const result = await signUp({
        fullName: values.fullName.trim(),
        phone: normalizedPhone,
        email: values.email,
        password: values.password,
        entranceRole,
        setupCode: values.setupCode?.trim(),
        isFirstAdminSetup,
      });
      if (result.needsVerification) {
        setSuccessMsg('Verification link sent to your email. Click the link, then continue below.');
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Account creation failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotPassword = async (values: ResetFormValues) => {
    setErrorMsg(null);
    setSuccessMsg(null);
    setSubmitting(true);
    try {
      await sendPasswordReset(values.email);
      setSuccessMsg('Password reset instructions have been sent to your email address.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to send reset email.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleClaimBootstrap = async () => {
    setErrorMsg(null);
    setSuccessMsg(null);
    setClaimingBootstrap(true);
    try {
      await claimBootstrapCode(bootstrapInput);
      signUpForm.setValue('setupCode', bootstrapInput);
      setBootstrapInput('');
      setSuccessMsg('One-time preview SETUP_CODE claimed on the server. You can now create the first Admin.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to claim setup code.');
    } finally {
      setClaimingBootstrap(false);
    }
  };

  const handleVerifyAndContinue = async () => {
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const verified = await refreshVerificationStatus();
      if (!verified) {
        setErrorMsg('Email not verified yet. Check your inbox (and spam folder), click the link, then tap Continue.');
        return;
      }
      await completeProfileAfterVerification(
        verifyDraft.fullName,
        verifyDraft.phone,
        entranceRole,
        verifyDraft.setupCode,
        verifyDraft.isFirstAdmin
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Verification check failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleFirstAdmin = async () => {
    setErrorMsg(null);
    const code = signUpForm.getValues('setupCode')?.trim() || '';
    const fullName = signUpForm.getValues('fullName')?.trim() || '';
    const phoneRaw = signUpForm.getValues('phone')?.trim() || '03000000000';
    const phone = normalizePakPhone(phoneRaw) ?? '03000000000';
    if (!code) {
      setErrorMsg('Enter the SETUP_CODE above before signing in with Google.');
      return;
    }
    setSubmitting(true);
    try {
      await signInFirstAdminWithGoogle(code, fullName, phone);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Google Admin sign-in failed.');
    } finally {
      setSubmitting(false);
    }
  };

  // Email verification gate for Firebase Email/Password users
  if (needsEmailVerification && firebaseUser) {
    return (
      <div className="min-h-screen bg-[#F6F8F7] dark:bg-[#0B1120] flex items-center justify-center p-4">
        <div className="w-full max-w-md rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-sm">
          <div className="h-12 w-12 rounded-2xl bg-[#0F766E]/10 text-[#0F766E] dark:text-[#10B981] flex items-center justify-center">
            <MailCheck className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-xl font-bold text-[#0F172A] dark:text-white">
            Verify Your Email Address
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            We sent a verification link to <strong className="text-[#0F172A] dark:text-white">{firebaseUser.email}</strong>.
            Open the link to activate security verification, then continue below.
          </p>

          {errorMsg && (
            <div className="mt-4 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 p-3 text-xs text-[#DC2626] dark:text-red-200">
              {errorMsg}
            </div>
          )}
          {successMsg && (
            <div className="mt-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/60 p-3 text-xs text-emerald-800 dark:text-emerald-200">
              {successMsg}
            </div>
          )}

          <div className="mt-6 space-y-3">
            <button
              type="button"
              disabled={submitting}
              onClick={() => void handleVerifyAndContinue()}
              className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#0F766E] text-white text-sm font-semibold hover:bg-[#0d655e] disabled:opacity-60"
            >
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
              I&apos;ve Verified — Continue
            </button>
            <button
              type="button"
              onClick={() => {
                setErrorMsg(null);
                void resendVerificationEmail()
                  .then(() => setSuccessMsg('Verification email resent.'))
                  .catch((e: Error) => setErrorMsg(e.message));
              }}
              className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              Resend Verification Email
            </button>
            <button
              type="button"
              onClick={() => void logout()}
              className="w-full min-h-[44px] rounded-xl text-sm font-medium text-slate-500 hover:text-[#0F172A] dark:hover:text-white"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Verified Firebase user without a KnockTrace Firestore profile yet
  if (authMode === 'firebase' && firebaseUser && firebaseUser.emailVerified && !profile) {
    return (
      <div className="min-h-screen bg-[#F6F8F7] dark:bg-[#0B1120] flex items-center justify-center p-4">
        <div className="w-full max-w-md rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-sm">
          <h1 className="text-xl font-bold text-[#0F172A] dark:text-white">
            Complete Your KnockTrace Profile
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            Signed in as <span className="font-mono text-xs">{firebaseUser.email}</span>. Enter
            your full name and Pakistani mobile number to submit your{' '}
            <strong className="capitalize">{entranceRole}</strong> registration for approval.
          </p>

          {errorMsg && (
            <div className="mt-4 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 p-3 text-xs text-[#DC2626] dark:text-red-200">
              {errorMsg}
            </div>
          )}

          <div className="mt-5 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                value={verifyDraft.fullName}
                onChange={(e) => setVerifyDraft((d) => ({ ...d, fullName: e.target.value }))}
                placeholder="Tariq Mahmood"
                className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Phone Number (03XXXXXXXXX)
              </label>
              <input
                type="tel"
                value={verifyDraft.phone}
                onChange={(e) => setVerifyDraft((d) => ({ ...d, phone: e.target.value }))}
                placeholder="03001234567"
                className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 text-sm font-mono tabular-nums"
              />
            </div>
            {entranceRole === 'admin' && (
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={Boolean(verifyDraft.isFirstAdmin)}
                    onChange={(e) =>
                      setVerifyDraft((d) => ({ ...d, isFirstAdmin: e.target.checked }))
                    }
                    className="h-4 w-4 rounded accent-[#0F766E]"
                  />
                  First Admin Setup (requires SETUP_CODE)
                </label>
                {verifyDraft.isFirstAdmin && (
                  <input
                    type="password"
                    value={verifyDraft.setupCode ?? ''}
                    onChange={(e) => setVerifyDraft((d) => ({ ...d, setupCode: e.target.value }))}
                    placeholder="Enter server SETUP_CODE"
                    className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 text-sm font-mono"
                  />
                )}
              </div>
            )}

            <button
              type="button"
              disabled={submitting}
              onClick={() => {
                const phoneNorm = normalizePakPhone(verifyDraft.phone);
                if (verifyDraft.fullName.trim().length < 2) {
                  setErrorMsg('Enter your full name.');
                  return;
                }
                if (!phoneNorm) {
                  setErrorMsg('Enter a valid Pakistani mobile number (03XXXXXXXXX).');
                  return;
                }
                setErrorMsg(null);
                setSubmitting(true);
                void completeProfileAfterVerification(
                  verifyDraft.fullName.trim(),
                  phoneNorm,
                  entranceRole,
                  verifyDraft.setupCode?.trim(),
                  verifyDraft.isFirstAdmin
                )
                  .catch((err: Error) => setErrorMsg(err.message))
                  .finally(() => setSubmitting(false));
              }}
              className="w-full min-h-[48px] rounded-xl bg-[#0F766E] text-white text-sm font-semibold hover:bg-[#0d655e] disabled:opacity-60"
            >
              {submitting ? 'Saving Profile...' : 'Submit Registration'}
            </button>
            <button
              type="button"
              onClick={() => void logout()}
              className="w-full min-h-[44px] text-xs font-semibold text-slate-500 hover:text-[#0F172A] dark:hover:text-white"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F6F8F7] dark:bg-[#0B1120] flex flex-col">
      <header className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBack}
            className="min-h-[44px] inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            All Entrances
          </button>
          <KnockTraceLogo size="sm" />
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            {authMode === 'demo' ? 'Demo Mode' : 'Live Firebase'}
          </div>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-md rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-sm">
          {/* Branded Role Header */}
          <div className="flex items-center gap-3.5">
            <div className={`h-12 w-12 rounded-2xl ${meta.accentBg} text-white flex items-center justify-center shrink-0`}>
              <RoleIcon className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-[#0F172A] dark:text-white">{meta.title}</h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">{meta.subtitle}</p>
            </div>
          </div>

          {/* Auth Mode / Email Provider Warning */}
          {emailProviderDisabled && authMode === 'firebase' && (
            <div className="mt-5 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 p-4 text-xs text-slate-700 dark:text-amber-100 space-y-2">
              <p className="font-bold text-[#0F172A] dark:text-amber-200">
                Enable Email/Password in Firebase Console
              </p>
              <p>
                Open Firebase Console &rarr; Authentication &rarr; Sign-in method &rarr; Enable
                Email/Password. Or test immediately using Demo Mode:
              </p>
              <button
                type="button"
                onClick={() => void switchAuthMode('demo')}
                className="min-h-[38px] px-3 py-1.5 rounded-lg bg-[#F59E0B] text-[#0F172A] font-semibold"
              >
                Switch to Demo Mode
              </button>
            </div>
          )}

          {/* Segmented Mode Tabs */}
          <div className="mt-6 grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => {
                setTab('login');
                setErrorMsg(null);
                setSuccessMsg(null);
              }}
              className={`min-h-[42px] rounded-lg text-sm font-semibold transition-colors ${
                tab === 'login'
                  ? 'bg-white dark:bg-slate-900 text-[#0F172A] dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('signup');
                setErrorMsg(null);
                setSuccessMsg(null);
              }}
              className={`min-h-[42px] rounded-lg text-sm font-semibold transition-colors ${
                tab === 'signup'
                  ? 'bg-white dark:bg-slate-900 text-[#0F172A] dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              Create Account
            </button>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="mt-4 flex items-start gap-2.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 p-3 text-xs text-[#DC2626] dark:text-red-200"
            >
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div
              role="status"
              className="mt-4 flex items-start gap-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/60 p-3 text-xs text-emerald-800 dark:text-emerald-200"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* SIGN IN FORM */}
          {tab === 'login' && (
            <form onSubmit={loginForm.handleSubmit(handleLogin)} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  autoComplete="email"
                  {...loginForm.register('email')}
                  placeholder="name@company.pk"
                  className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 text-sm text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0F766E]"
                />
                {loginForm.formState.errors.email && (
                  <p className="mt-1 text-xs text-[#DC2626]">{loginForm.formState.errors.email.message}</p>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setTab('forgot');
                      setErrorMsg(null);
                      setSuccessMsg(null);
                    }}
                    className="text-xs font-semibold text-[#0F766E] dark:text-[#10B981] hover:underline"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    {...loginForm.register('password')}
                    placeholder="Enter your password"
                    className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 pl-3.5 pr-12 text-sm text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0F766E]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-1 top-1/2 -translate-y-1/2 min-h-[40px] min-w-[40px] flex items-center justify-center text-slate-500 hover:text-slate-700 dark:hover:text-slate-200"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {loginForm.formState.errors.password && (
                  <p className="mt-1 text-xs text-[#DC2626]">{loginForm.formState.errors.password.message}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className={`w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition-colors disabled:opacity-60 ${meta.accentButton}`}
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                Sign In to {entranceRole.charAt(0).toUpperCase() + entranceRole.slice(1)} Portal
              </button>
            </form>
          )}

          {/* CREATE ACCOUNT FORM */}
          {tab === 'signup' && (
            <form onSubmit={signUpForm.handleSubmit(handleSignUp)} className="mt-5 space-y-4">
              <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 px-3.5 py-2.5 flex items-center justify-between text-xs">
                <span className="text-slate-600 dark:text-slate-300">Requested Role (Fixed)</span>
                <span className="font-bold text-[#0F172A] dark:text-white capitalize">
                  {entranceRole}
                </span>
              </div>

              {entranceRole === 'admin' && (
                <div className="rounded-xl border border-slate-200 dark:border-slate-700 p-3.5 space-y-2.5">
                  <label className="flex items-center justify-between gap-3 cursor-pointer">
                    <div>
                      <span className="block text-xs font-bold text-[#0F172A] dark:text-white">
                        First Admin Setup (SETUP_CODE)
                      </span>
                      <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                        Use once to bootstrap the first organization Admin.
                      </span>
                    </div>
                    <input
                      type="checkbox"
                      checked={isFirstAdminSetup}
                      disabled={authMode === 'demo' && hasAnyDemoAdmin}
                      onChange={(e) => setIsFirstAdminSetup(e.target.checked)}
                      className="h-5 w-5 rounded accent-[#0F766E]"
                    />
                  </label>
                  {authMode === 'demo' && hasAnyDemoAdmin && (
                    <p className="text-[11px] text-amber-600 dark:text-amber-400">
                      First Admin already exists. New Admin accounts stay Pending until approved.
                    </p>
                  )}
                </div>
              )}

              {/* One-time bootstrap claim if process.env.SETUP_CODE is unset in preview */}
              {needsBootstrapSetup && (
                <div className="rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 p-3.5 space-y-2">
                  <p className="text-xs font-bold text-[#0F172A] dark:text-amber-200 flex items-center gap-1.5">
                    <KeyRound className="h-3.5 w-3.5" />
                    Configure One-Time Server SETUP_CODE
                  </p>
                  <p className="text-[11px] text-slate-700 dark:text-amber-100/90">
                    SETUP_CODE is not set in Secrets yet. Set a temporary passcode (min 6 chars) on
                    the server for this preview, or add SETUP_CODE in Settings &rarr; Secrets.
                  </p>
                  <div className="flex gap-2">
                    <input
                      type="password"
                      value={bootstrapInput}
                      onChange={(e) => setBootstrapInput(e.target.value)}
                      placeholder="New setup code (6+ chars)"
                      className="flex-1 min-h-[40px] rounded-lg border border-amber-300 dark:border-amber-700 bg-white dark:bg-slate-950 px-3 text-xs"
                    />
                    <button
                      type="button"
                      disabled={claimingBootstrap || bootstrapInput.trim().length < 6}
                      onClick={() => void handleClaimBootstrap()}
                      className="min-h-[40px] px-3 rounded-lg bg-[#0F172A] text-white text-xs font-semibold disabled:opacity-50"
                    >
                      {claimingBootstrap ? 'Saving...' : 'Set Code'}
                    </button>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  autoComplete="name"
                  {...signUpForm.register('fullName')}
                  placeholder="Tariq Mahmood"
                  className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 text-sm text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0F766E]"
                />
                {signUpForm.formState.errors.fullName && (
                  <p className="mt-1 text-xs text-[#DC2626]">{signUpForm.formState.errors.fullName.message}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Phone Number (03XXXXXXXXX)
                </label>
                <input
                  type="tel"
                  autoComplete="tel"
                  {...signUpForm.register('phone')}
                  placeholder="03001234567"
                  className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 text-sm font-mono tabular-nums text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0F766E]"
                />
                {signUpForm.formState.errors.phone && (
                  <p className="mt-1 text-xs text-[#DC2626]">{signUpForm.formState.errors.phone.message}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  autoComplete="email"
                  {...signUpForm.register('email')}
                  placeholder={
                    isFirstAdminSetup && authMode === 'firebase'
                      ? serverHealth?.bootstrappedAdminEmail || 'name@company.pk'
                      : 'name@company.pk'
                  }
                  className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 text-sm text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0F766E]"
                />
                {signUpForm.formState.errors.email && (
                  <p className="mt-1 text-xs text-[#DC2626]">{signUpForm.formState.errors.email.message}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    {...signUpForm.register('password')}
                    placeholder="Minimum 8 characters"
                    className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 pl-3.5 pr-12 text-sm text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0F766E]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-1 top-1/2 -translate-y-1/2 min-h-[40px] min-w-[40px] flex items-center justify-center text-slate-500 hover:text-slate-700 dark:hover:text-slate-200"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {signUpForm.formState.errors.password && (
                  <p className="mt-1 text-xs text-[#DC2626]">{signUpForm.formState.errors.password.message}</p>
                )}
              </div>

              {isFirstAdminSetup && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    One-Time Server SETUP_CODE
                  </label>
                  <input
                    type="password"
                    {...signUpForm.register('setupCode')}
                    placeholder="Enter server SETUP_CODE"
                    className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 text-sm font-mono text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0F766E]"
                  />
                  {authMode === 'firebase' && serverHealth?.bootstrappedAdminEmail && (
                    <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                      In Live Firebase mode, the first Admin must verify as{' '}
                      <span className="font-mono">{serverHealth.bootstrappedAdminEmail}</span> and
                      then approve any additional Admins.
                    </p>
                  )}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className={`w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition-colors disabled:opacity-60 ${meta.accentButton}`}
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                {isFirstAdminSetup ? 'Verify SETUP_CODE & Create First Admin' : `Request ${entranceRole} Account`}
              </button>

              {isFirstAdminSetup && authMode === 'firebase' && (
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => void handleGoogleFirstAdmin()}
                  className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-[#0F172A] dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                >
                  Or Bootstrap First Admin with Google ({serverHealth?.bootstrappedAdminEmail})
                </button>
              )}

              {!isFirstAdminSetup && (
                <p className="text-[11px] text-center text-slate-500 dark:text-slate-400">
                  New accounts remain Pending until an Administrator approves them.
                </p>
              )}
            </form>
          )}

          {/* FORGOT PASSWORD FORM */}
          {tab === 'forgot' && (
            <form onSubmit={resetForm.handleSubmit(handleForgotPassword)} className="mt-5 space-y-4">
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                Enter your registered email address and Firebase Authentication will send a password
                reset link.
              </p>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  {...resetForm.register('email')}
                  placeholder="name@company.pk"
                  className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 text-sm text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0F766E]"
                />
                {resetForm.formState.errors.email && (
                  <p className="mt-1 text-xs text-[#DC2626]">{resetForm.formState.errors.email.message}</p>
                )}
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#0F766E] text-white text-sm font-semibold hover:bg-[#0d655e] disabled:opacity-60"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                Send Password Reset Link
              </button>
              <button
                type="button"
                onClick={() => setTab('login')}
                className="w-full min-h-[40px] text-xs font-semibold text-slate-500 hover:text-[#0F172A] dark:hover:text-white"
              >
                Back to Sign In
              </button>
            </form>
          )}
        </div>
      </main>
    </div>
  );
};
