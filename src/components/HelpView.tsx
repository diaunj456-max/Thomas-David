import React from 'react';
import { ArrowLeft, Cpu, Info, Lock, MapPinOff, Smartphone } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { KnockTraceLogo } from './KnockTraceLogo';

interface HelpViewProps {
  onBack?: () => void;
  embedded?: boolean;
}

export const HelpView: React.FC<HelpViewProps> = ({ onBack, embedded = false }) => {
  const { serverHealth, timezone, setTimezone } = useApp();

  const content = (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A] dark:text-white">
          Help &amp; Honest System Limits
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 max-w-2xl">
          KnockTrace is designed to be transparent about browser capabilities, location tracking
          constraints, and automated verification scoring.
        </p>
      </div>

      {/* Honest Limits Grid */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <article className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
          <div className="h-10 w-10 rounded-xl bg-amber-100 dark:bg-amber-900/40 text-[#F59E0B] flex items-center justify-center">
            <Smartphone className="h-5 w-5" />
          </div>
          <h2 className="mt-4 text-base font-bold text-[#0F172A] dark:text-white">
            Background &amp; Locked Phone GPS
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            A web application cannot guarantee continuous GPS updates when the browser is closed or
            the phone screen is locked. Keep KnockTrace open during active shifts for reliable
            breadcrumbs.
          </p>
        </article>

        <article className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
          <div className="h-10 w-10 rounded-xl bg-red-100 dark:bg-red-900/40 text-[#DC2626] flex items-center justify-center">
            <MapPinOff className="h-5 w-5" />
          </div>
          <h2 className="mt-4 text-base font-bold text-[#0F172A] dark:text-white">
            Device GPS Control
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            A browser app cannot switch device GPS on by itself. If location permission is denied or
            GPS is disabled, KnockTrace records a GPS-off event and alerts both the salesman and
            manager without showing stale coordinates as live.
          </p>
        </article>

        <article className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
          <div className="h-10 w-10 rounded-xl bg-[#0F766E]/10 dark:bg-[#0F766E]/25 text-[#0F766E] dark:text-[#10B981] flex items-center justify-center">
            <Cpu className="h-5 w-5" />
          </div>
          <h2 className="mt-4 text-base font-bold text-[#0F172A] dark:text-white">
            AI Scores Are Review Hints Only
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Risk scores, Green/Amber/Red labels, and AI photo checks are prompts for human review,
            never conclusive proof of fraud. Managers review evidence and explanations before making
            a decision.
          </p>
        </article>
      </section>

      {/* Regional & Firebase Setup Details */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
          <div className="flex items-center gap-2.5">
            <Lock className="h-5 w-5 text-[#0F766E] dark:text-[#10B981]" />
            <h2 className="text-base font-bold text-[#0F172A] dark:text-white">
              Firebase Email/Password &amp; First Admin Setup
            </h2>
          </div>
          <ol className="mt-4 space-y-2.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            <li>
              1. Open your Firebase Console &rarr; Authentication &rarr; Sign-in method and enable
              <strong> Email/Password</strong> (and Google if desired).
            </li>
            <li>
              2. Configure <span className="font-mono text-xs">SETUP_CODE</span> in Settings &rarr;
              Secrets (never in client code) to bootstrap the first Admin account.
            </li>
            <li>
              3. All subsequent accounts created from Salesman, Manager, or Admin entrances stay{' '}
              <strong>Pending</strong> until an Admin approves them.
            </li>
          </ol>
          {serverHealth && (
            <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 grid grid-cols-2 gap-3 text-xs">
              <div>
                <span className="text-slate-500 dark:text-slate-400 block">Firebase Config</span>
                <span className="font-semibold text-[#0F172A] dark:text-white">
                  {serverHealth.firebaseConfigured ? 'Provisioned' : 'Not Configured'}
                </span>
              </div>
              <div>
                <span className="text-slate-500 dark:text-slate-400 block">Server SETUP_CODE</span>
                <span className="font-semibold text-[#0F172A] dark:text-white">
                  {serverHealth.setupCodeConfigured
                    ? 'Configured in Secrets'
                    : serverHealth.bootstrapCodeClaimed
                      ? 'Preview Code Claimed'
                      : 'Not Set Yet'}
                </span>
              </div>
            </div>
          )}
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
          <div className="flex items-center gap-2.5">
            <Info className="h-5 w-5 text-[#0F766E] dark:text-[#10B981]" />
            <h2 className="text-base font-bold text-[#0F172A] dark:text-white">
              Time Zone &amp; Regional Standards
            </h2>
          </div>
          <p className="mt-3 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            All timestamps are stored in UTC on the server and formatted in your display timezone
            (default <span className="font-mono text-xs">Asia/Karachi</span>). Currency is PKR and
            customer IDs use 13-digit CNIC validation.
          </p>
          <div className="mt-4">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Display Timezone
            </label>
            <select
              value={timezone}
              onChange={(e) => void setTimezone(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 text-sm text-[#0F172A] dark:text-white"
            >
              <option value="Asia/Karachi">Asia/Karachi (PKT, UTC+5)</option>
              <option value="UTC">UTC (Universal Coordinated Time)</option>
              <option value="Asia/Dubai">Asia/Dubai (GST, UTC+4)</option>
            </select>
          </div>
        </div>
      </section>
    </div>
  );

  if (embedded) {
    return content;
  }

  return (
    <div className="min-h-screen bg-[#F6F8F7] dark:bg-[#0B1120] flex flex-col">
      <header className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-4">
          {onBack ? (
            <button
              type="button"
              onClick={onBack}
              className="min-h-[44px] inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </button>
          ) : (
            <span />
          )}
          <KnockTraceLogo size="sm" />
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Help</span>
        </div>
      </header>
      <main className="mx-auto w-full max-w-5xl px-4 sm:px-6 py-8">{content}</main>
    </div>
  );
};
