import React from 'react';
import { Clock, LogOut, ShieldAlert } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatLocalTime } from '../utils/format';
import { KnockTraceLogo } from './KnockTraceLogo';

export const PendingApprovalScreen: React.FC = () => {
  const { profile, logout, authMode, timezone } = useApp();

  if (!profile) return null;

  return (
    <div className="min-h-screen bg-[#F6F8F7] dark:bg-[#0B1120] flex flex-col justify-between p-4 sm:p-8">
      <div className="mx-auto w-full max-w-2xl flex items-center justify-between">
        <KnockTraceLogo />
        <button
          type="button"
          onClick={() => void logout()}
          className="min-h-[44px] inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2 text-sm font-semibold text-[#0F172A] dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </div>

      <main className="mx-auto w-full max-w-lg my-auto">
        <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-sm">
          <div className="h-12 w-12 rounded-2xl bg-amber-100 dark:bg-amber-900/40 text-[#F59E0B] flex items-center justify-center">
            <Clock className="h-6 w-6" />
          </div>

          <h1 className="mt-5 text-2xl font-bold text-[#0F172A] dark:text-white">
            Account Pending Admin Approval
          </h1>
          <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Your registration has been saved and is waiting for an Organization Admin to verify
            your details and assign your access. This screen updates automatically once approved.
          </p>

          <dl className="mt-6 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 divide-y divide-slate-200 dark:divide-slate-700 text-sm">
            <div className="px-4 py-3 flex items-center justify-between gap-4">
              <dt className="text-slate-500 dark:text-slate-400">Name</dt>
              <dd className="font-semibold text-[#0F172A] dark:text-white">{profile.fullName}</dd>
            </div>
            <div className="px-4 py-3 flex items-center justify-between gap-4">
              <dt className="text-slate-500 dark:text-slate-400">Email</dt>
              <dd className="font-mono text-xs text-[#0F172A] dark:text-white">{profile.email}</dd>
            </div>
            <div className="px-4 py-3 flex items-center justify-between gap-4">
              <dt className="text-slate-500 dark:text-slate-400">Phone</dt>
              <dd className="font-mono tabular-nums text-[#0F172A] dark:text-white">{profile.phone}</dd>
            </div>
            <div className="px-4 py-3 flex items-center justify-between gap-4">
              <dt className="text-slate-500 dark:text-slate-400">Requested Role</dt>
              <dd className="font-semibold capitalize text-[#0F766E] dark:text-[#10B981]">
                {profile.requestedRole}
              </dd>
            </div>
            <div className="px-4 py-3 flex items-center justify-between gap-4">
              <dt className="text-slate-500 dark:text-slate-400">Status</dt>
              <dd className="font-semibold text-[#F59E0B]">Pending Review</dd>
            </div>
            <div className="px-4 py-3 flex items-center justify-between gap-4">
              <dt className="text-slate-500 dark:text-slate-400">Submitted</dt>
              <dd className="font-mono text-xs tabular-nums text-slate-700 dark:text-slate-300">
                {formatLocalTime(profile.createdAt, timezone)}
              </dd>
            </div>
          </dl>

          {authMode === 'demo' && (
            <div className="mt-5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 p-3.5 flex items-start gap-2.5 text-xs text-slate-700 dark:text-amber-100">
              <ShieldAlert className="h-4 w-4 text-[#F59E0B] shrink-0 mt-0.5" />
              <span>
                In Demo Mode, sign out and log in as the Admin account you created with SETUP_CODE
                to approve this account.
              </span>
            </div>
          )}
        </div>
      </main>

      <div className="text-center text-xs text-slate-500 dark:text-slate-400">
        KnockTrace · Role assignment enforced by Admin &amp; Firestore Rules
      </div>
    </div>
  );
};
