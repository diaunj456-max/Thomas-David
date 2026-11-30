import React from 'react';
import {
  AlertCircle,
  ArrowRight,
  Briefcase,
  Compass,
  HelpCircle,
  Moon,
  Shield,
  Sun,
  UserCheck,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { isFirebaseConfigured } from '../lib/firebase';
import type { UserRole } from '../types/knocktrace';
import { KnockTraceLogo } from './KnockTraceLogo';
import { PWAInstallButton } from './PWAInstallButton';

interface LandingPageProps {
  onSelectRole: (role: UserRole) => void;
  onOpenHelp: () => void;
  onReplayTour: () => void;
}

const ROLE_CARDS: Array<{
  role: UserRole;
  title: string;
  kicker: string;
  description: string;
  capabilities: string[];
  cta: string;
  icon: React.ComponentType<{ className?: string }>;
  accentBg: string;
  accentText: string;
  buttonBg: string;
}> = [
  {
    role: 'salesman',
    title: 'Salesman',
    kicker: 'Field Capture · Shifts & Visits',
    description:
      'Log door-to-door visits with live camera verification, track shift attendance, manage follow-ups in Digital Diary, and submit 5-step applications.',
    capabilities: [
      'Automatic & manual shift attendance',
      'Live-camera visit proof & CNIC check',
      'Offline draft & Digital Diary sync',
    ],
    cta: 'Enter Salesman Portal',
    icon: Compass,
    accentBg: 'bg-[#0F766E]/10 dark:bg-[#0F766E]/25',
    accentText: 'text-[#0F766E] dark:text-[#10B981]',
    buttonBg: 'bg-[#0F766E] hover:bg-[#0d655e] text-white',
  },
  {
    role: 'manager',
    title: 'Manager',
    kicker: 'Team Supervision · Map & Queue',
    description:
      'Monitor your assigned team on a live OpenStreetMap view, review flagged visits highest-risk first, manage applications, and export team reports.',
    capabilities: [
      'Real-time team status & route replay',
      'AI-assisted visit review queue',
      'Team shifts, zones & diary follow-ups',
    ],
    cta: 'Enter Manager Portal',
    icon: Briefcase,
    accentBg: 'bg-[#10B981]/10 dark:bg-[#10B981]/20',
    accentText: 'text-[#0F766E] dark:text-[#10B981]',
    buttonBg: 'bg-[#0F172A] hover:bg-slate-800 dark:bg-[#10B981] dark:hover:bg-[#059669] dark:text-[#0F172A] text-white',
  },
  {
    role: 'admin',
    title: 'Admin',
    kicker: 'Organization · Approvals & Audit',
    description:
      'Approve new accounts, assign roles and teams, configure verification thresholds and PKR packages, and inspect the immutable audit log.',
    capabilities: [
      'Pending account approvals & roles',
      'Teams, zones, packages & rules',
      'Read-only append-only audit trail',
    ],
    cta: 'Enter Admin Portal',
    icon: Shield,
    accentBg: 'bg-slate-900/10 dark:bg-slate-700/40',
    accentText: 'text-[#0F172A] dark:text-slate-100',
    buttonBg: 'bg-[#0F172A] hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-200 dark:text-[#0F172A] text-white',
  },
];

export const LandingPage: React.FC<LandingPageProps> = ({
  onSelectRole,
  onOpenHelp,
  onReplayTour,
}) => {
  const {
    theme,
    toggleTheme,
    authMode,
    switchAuthMode,
    blockedMessage,
    clearBlockedMessage,
    firebaseOffline,
    emailProviderDisabled,
  } = useApp();

  return (
    <div className="min-h-screen bg-[#F6F8F7] dark:bg-[#0B1120] flex flex-col">
      {/* 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-8">
          <a href="#top" className="whitespace-nowrap shrink-0">
            <KnockTraceLogo />
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300">
            <a
              href="#entrances"
              className="hover:text-[#0F172A] dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Role Entrances
            </a>
            <button
              type="button"
              onClick={onReplayTour}
              className="hover:text-[#0F172A] dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Overview
            </button>
            <button
              type="button"
              onClick={onOpenHelp}
              className="hover:text-[#0F172A] dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Help &amp; Limits
            </button>
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            <PWAInstallButton />
            <button
              type="button"
              onClick={onOpenHelp}
              className="md:hidden min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Open Help and System Limits"
            >
              <HelpCircle className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1 mx-auto w-full max-w-6xl px-4 sm:px-6 py-8 sm:py-12">
        {/* Blocked / Deactivated User Alert */}
        {blockedMessage && (
          <div
            role="alert"
            className="mb-6 rounded-2xl border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 p-4 flex items-start justify-between gap-4"
          >
            <div className="flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-[#DC2626] shrink-0 mt-0.5" />
              <div>
                <h2 className="text-sm font-bold text-[#DC2626]">Access Blocked</h2>
                <p className="mt-1 text-sm text-red-800 dark:text-red-200">{blockedMessage}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={clearBlockedMessage}
              aria-label="Dismiss alert"
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-red-700 dark:text-red-300 hover:bg-red-100 dark:hover:bg-red-900/40"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Workspace Toolbar (Mode Switcher & Theme Toggle outside top bar) */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-200/70 dark:bg-slate-800/90">
              <button
                type="button"
                disabled={!isFirebaseConfigured}
                onClick={() => void switchAuthMode('firebase')}
                className={`min-h-[38px] px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  authMode === 'firebase'
                    ? 'bg-white dark:bg-slate-900 text-[#0F172A] dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:text-[#0F172A]'
                } disabled:opacity-50`}
              >
                Live Firebase
              </button>
              <button
                type="button"
                onClick={() => void switchAuthMode('demo')}
                className={`min-h-[38px] px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  authMode === 'demo'
                    ? 'bg-[#F59E0B] text-[#0F172A] shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:text-[#0F172A]'
                }`}
              >
                Demo Mode
              </button>
            </div>
            <span className="text-xs text-slate-600 dark:text-slate-300">
              {authMode === 'demo'
                ? 'Labelled Demo Mode active — stored locally in IndexedDB for preview.'
                : firebaseOffline
                  ? 'Firebase unreachable — check connection or switch to Demo Mode.'
                  : 'Connected to KnockTrace Firebase Auth & Firestore.'}
            </span>
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            className="min-h-[44px] inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs font-semibold text-[#0F172A] dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4 text-[#F59E0B]" /> : <Moon className="h-4 w-4 text-[#0F766E]" />}
            {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
          </button>
        </div>

        {/* Firebase Setup Notice if Email/Password not yet enabled in Firebase Console */}
        {(emailProviderDisabled || !isFirebaseConfigured) && authMode === 'firebase' && (
          <div className="mb-8 rounded-2xl border border-amber-300 dark:border-amber-800/60 bg-amber-50 dark:bg-amber-950/30 p-5">
            <h2 className="text-sm font-bold text-[#0F172A] dark:text-amber-200">
              Firebase Email/Password Sign-In Setup Required
            </h2>
            <p className="mt-1.5 text-sm text-slate-700 dark:text-amber-100/90 leading-relaxed">
              To register and log in with email and password on Live Firebase, open your Firebase Console
              under Authentication &rarr; Sign-in method and enable the Email/Password provider. You can
              also switch to the labelled Demo Mode above to test all three role entrances immediately.
            </p>
          </div>
        )}

        {/* Hero Section */}
        <section className="max-w-3xl">
          <p className="text-xs sm:text-sm font-semibold text-[#0F766E] dark:text-[#10B981]">
            Field Sales Operations · Pakistan (PKR · Asia/Karachi)
          </p>
          <h1 className="mt-2.5 text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#0F172A] dark:text-white leading-[1.12] [text-wrap:balance]">
            Field sales tracking, visit verification, and team reporting.
          </h1>
          <p className="mt-4 text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
            Select your operational role below to sign in or request an account. Every new
            registration remains pending until verified and approved by an Organization Admin.
          </p>
        </section>

        {/* Three Separate Role Entrances */}
        <section id="entrances" className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
          {ROLE_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <article
                key={card.role}
                className="flex flex-col justify-between rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-sm hover:border-[#0F766E]/50 dark:hover:border-[#10B981]/50 transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <div
                      className={`h-11 w-11 rounded-xl ${card.accentBg} ${card.accentText} flex items-center justify-center`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      {card.kicker}
                    </span>
                  </div>

                  <h2 className="mt-5 text-xl font-bold text-[#0F172A] dark:text-white">
                    {card.title} Entrance
                  </h2>
                  <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {card.description}
                  </p>

                  <ul className="mt-5 pt-5 border-t border-slate-100 dark:border-slate-800 space-y-2 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                    {card.capabilities.map((cap) => (
                      <li key={cap} className="flex items-start gap-2">
                        <UserCheck className="h-4 w-4 text-[#10B981] shrink-0 mt-0.5" />
                        <span>{cap}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectRole(card.role)}
                  className={`mt-7 w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${card.buttonBg}`}
                >
                  {card.cta}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </article>
            );
          })}
        </section>

        {/* Honest Platform Notes */}
        <section className="mt-12 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-bold text-[#0F172A] dark:text-white">
              Role Enforcement &amp; Honest Web Capabilities
            </h3>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              Roles and team boundaries are enforced in Firestore Security Rules on the server. Read
              our Help page for exact browser GPS and AI scoring limitations.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenHelp}
            className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2 text-sm font-semibold text-[#0F172A] dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
          >
            <HelpCircle className="h-4 w-4 text-[#0F766E] dark:text-[#10B981]" />
            View Help &amp; Limits
          </button>
        </section>
      </main>

      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-5">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
          <span>KnockTrace · Field Sales Tracking, Visit Verification and Reporting</span>
          <div className="flex items-center gap-4">
            <button type="button" onClick={onOpenHelp} className="hover:text-[#0F172A] dark:hover:text-white">
              System Limits &amp; Setup
            </button>
            <button type="button" onClick={onReplayTour} className="hover:text-[#0F172A] dark:hover:text-white">
              Product Tour
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
