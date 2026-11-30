import React, { useState } from 'react';
import {
  AlertTriangle,
  Briefcase,
  CheckCircle2,
  Clock,
  Compass,
  FileText,
  History,
  Loader2,
  MapPin,
  Shield,
  UserCheck,
  UserX,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { KnockTraceUser, UserRole } from '../types/knocktrace';
import { formatLocalTime } from '../utils/format';

export const SalesmanHomeView: React.FC<{ onOpenHelp: () => void }> = ({ onOpenHelp }) => {
  const { profile, timezone } = useApp();

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold text-[#0F766E] dark:text-[#10B981]">
          Salesman Workspace · Own Data Only
        </p>
        <h1 className="mt-1 text-2xl sm:text-3xl font-bold text-[#0F172A] dark:text-white">
          Welcome, {profile?.fullName}
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Team: {profile?.teamId || 'Unassigned'} · Display time: {timezone}
        </p>
      </div>

      {/* Stage 1 Readiness Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Today&apos;s Visits
          </span>
          <p className="mt-2 text-2xl font-bold tabular-nums text-[#0F172A] dark:text-white">
            0 <span className="text-sm font-normal text-slate-500">/ 40</span>
          </p>
        </div>
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Shift Status
          </span>
          <p className="mt-2 text-base font-bold text-slate-700 dark:text-slate-200">
            Off Shift
          </p>
        </div>
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Applications
          </span>
          <p className="mt-2 text-2xl font-bold tabular-nums text-[#0F172A] dark:text-white">0</p>
        </div>
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Follow-ups Due
          </span>
          <p className="mt-2 text-2xl font-bold tabular-nums text-[#0F172A] dark:text-white">0</p>
        </div>
      </div>

      {/* Honest Stage 1 Empty Workspace */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 text-center shadow-sm">
        <div className="mx-auto h-12 w-12 rounded-2xl bg-[#0F766E]/10 text-[#0F766E] dark:text-[#10B981] flex items-center justify-center">
          <Compass className="h-6 w-6" />
        </div>
        <h2 className="mt-4 text-lg font-bold text-[#0F172A] dark:text-white">
          Salesman Account Verified &amp; Active
        </h2>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 max-w-lg mx-auto leading-relaxed">
          Stage 1 authentication, approval, and role-based routing are active. Shift attendance,
          GPS tracking, live-camera visit logging, 5-step applications, and the Digital Diary will
          appear here in the next stage.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onOpenHelp}
            className="min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2 text-sm font-semibold text-[#0F172A] dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            Review GPS &amp; Verification Limits
          </button>
        </div>
      </div>
    </div>
  );
};

export const ManagerHomeView: React.FC<{ onOpenHelp: () => void }> = ({ onOpenHelp }) => {
  const { profile, timezone } = useApp();

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold text-[#0F766E] dark:text-[#10B981]">
          Manager Workspace · Own Team Only
        </p>
        <h1 className="mt-1 text-2xl sm:text-3xl font-bold text-[#0F172A] dark:text-white">
          Welcome, {profile?.fullName}
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Assigned Team: {profile?.teamId || 'Pending team assignment'} · Display time: {timezone}
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Workers on Shift
          </span>
          <p className="mt-2 text-2xl font-bold tabular-nums text-[#0F172A] dark:text-white">0</p>
        </div>
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Pending Reviews
          </span>
          <p className="mt-2 text-2xl font-bold tabular-nums text-[#F59E0B]">0</p>
        </div>
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Team Visits Today
          </span>
          <p className="mt-2 text-2xl font-bold tabular-nums text-[#0F172A] dark:text-white">0</p>
        </div>
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Team Applications
          </span>
          <p className="mt-2 text-2xl font-bold tabular-nums text-[#0F172A] dark:text-white">0</p>
        </div>
      </div>

      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 text-center shadow-sm">
        <div className="mx-auto h-12 w-12 rounded-2xl bg-[#10B981]/15 text-[#0F766E] dark:text-[#10B981] flex items-center justify-center">
          <Briefcase className="h-6 w-6" />
        </div>
        <h2 className="mt-4 text-lg font-bold text-[#0F172A] dark:text-white">
          Manager Account Verified &amp; Active
        </h2>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 max-w-lg mx-auto leading-relaxed">
          Your team boundary is enforced by Firestore Security Rules. Live team map, worker route
          replay, AI verification queue, and team exports will populate here once field stages are
          enabled.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onOpenHelp}
            className="min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2 text-sm font-semibold text-[#0F172A] dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            Review Verification Guidelines
          </button>
        </div>
      </div>
    </div>
  );
};

export const AdminHomeView: React.FC<{ activeSection: 'overview' | 'approvals' | 'audit' }> = ({
  activeSection,
}) => {
  const {
    profile,
    allUsers,
    auditLogs,
    loadingAdminData,
    approveUser,
    deactivateUser,
    reactivateUser,
    updateUserRole,
    timezone,
  } = useApp();

  const [roleSelections, setRoleSelections] = useState<Record<string, UserRole>>({});
  const [teamSelections, setTeamSelections] = useState<Record<string, string>>({});
  const [busyUid, setBusyUid] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [deactivateTarget, setDeactivateTarget] = useState<KnockTraceUser | null>(null);
  const [deactivateReason, setDeactivateReason] = useState('');

  const pendingUsers = allUsers.filter((u) => u.status === 'pending');
  const activeUsers = allUsers.filter((u) => u.status === 'active');
  const deactivatedUsers = allUsers.filter(
    (u) => u.status === 'deactivated' || u.status === 'deleted'
  );

  const handleApprove = async (user: KnockTraceUser) => {
    setFeedback(null);
    setBusyUid(user.uid);
    try {
      const assignedRole = roleSelections[user.uid] ?? user.requestedRole ?? 'salesman';
      const teamId = teamSelections[user.uid] ?? user.teamId ?? '';
      await approveUser(user.uid, assignedRole, teamId);
      setFeedback({
        type: 'success',
        text: `Approved ${user.fullName} as ${assignedRole}.`,
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Approval failed.',
      });
    } finally {
      setBusyUid(null);
    }
  };

  const handleConfirmDeactivate = async () => {
    if (!deactivateTarget) return;
    setFeedback(null);
    setBusyUid(deactivateTarget.uid);
    try {
      await deactivateUser(deactivateTarget.uid, deactivateReason);
      setFeedback({
        type: 'success',
        text: `Deactivated ${deactivateTarget.fullName}. They are now blocked and signed out.`,
      });
      setDeactivateTarget(null);
      setDeactivateReason('');
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Deactivation failed.',
      });
    } finally {
      setBusyUid(null);
    }
  };

  const handleRoleUpdate = async (user: KnockTraceUser, newRole: UserRole) => {
    setFeedback(null);
    setBusyUid(user.uid);
    try {
      await updateUserRole(user.uid, newRole);
      setFeedback({
        type: 'success',
        text: `Updated ${user.fullName}'s role to ${newRole}.`,
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Role update failed.',
      });
    } finally {
      setBusyUid(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold text-[#0F766E] dark:text-[#10B981]">
          Admin Control Center · Organization Scope
        </p>
        <h1 className="mt-1 text-2xl sm:text-3xl font-bold text-[#0F172A] dark:text-white">
          {activeSection === 'approvals'
            ? 'Account Approvals & Role Assignment'
            : activeSection === 'audit'
              ? 'Read-Only Audit Log'
              : `Welcome, ${profile?.fullName}`}
        </h1>
      </div>

      {/* KPI Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Pending Approvals
          </span>
          <p className="mt-2 text-2xl font-bold tabular-nums text-[#F59E0B]">
            {pendingUsers.length}
          </p>
        </div>
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Active Accounts
          </span>
          <p className="mt-2 text-2xl font-bold tabular-nums text-[#10B981]">
            {activeUsers.length}
          </p>
        </div>
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Deactivated
          </span>
          <p className="mt-2 text-2xl font-bold tabular-nums text-[#DC2626]">
            {deactivatedUsers.length}
          </p>
        </div>
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Audit Events
          </span>
          <p className="mt-2 text-2xl font-bold tabular-nums text-[#0F172A] dark:text-white">
            {auditLogs.length}
          </p>
        </div>
      </div>

      {feedback && (
        <div
          role={feedback.type === 'error' ? 'alert' : 'status'}
          className={`rounded-xl p-3.5 text-sm flex items-center gap-2.5 border ${
            feedback.type === 'error'
              ? 'bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-900/60 text-[#DC2626] dark:text-red-200'
              : 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-900/60 text-emerald-800 dark:text-emerald-200'
          }`}
        >
          {feedback.type === 'error' ? (
            <AlertTriangle className="h-4 w-4 shrink-0" />
          ) : (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Pending Approval Queue (visible on overview & approvals) */}
      {(activeSection === 'overview' || activeSection === 'approvals') && (
        <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <Clock className="h-5 w-5 text-[#F59E0B]" />
              <h2 className="text-base font-bold text-[#0F172A] dark:text-white">
                Pending Account Approvals
              </h2>
            </div>
            <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
              {pendingUsers.length} waiting
            </span>
          </div>

          {loadingAdminData ? (
            <div className="mt-4 space-y-3">
              <div className="h-16 rounded-xl bg-slate-100 dark:bg-slate-800 animate-pulse" />
              <div className="h-16 rounded-xl bg-slate-100 dark:bg-slate-800 animate-pulse" />
            </div>
          ) : pendingUsers.length === 0 ? (
            <div className="mt-5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/60 p-6 text-center">
              <UserCheck className="mx-auto h-7 w-7 text-[#10B981]" />
              <p className="mt-2 text-sm font-semibold text-[#0F172A] dark:text-white">
                No Pending Registrations
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                New accounts created from Salesman, Manager, or Admin entrances appear here for
                approval.
              </p>
            </div>
          ) : (
            <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
              {pendingUsers.map((u) => {
                const selectedRole = roleSelections[u.uid] ?? u.requestedRole ?? 'salesman';
                const teamVal = teamSelections[u.uid] ?? u.teamId ?? '';
                const isBusy = busyUid === u.uid;
                return (
                  <div
                    key={u.uid}
                    className="py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                  >
                    <div>
                      <p className="text-sm font-bold text-[#0F172A] dark:text-white">
                        {u.fullName}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300 font-mono">
                        {u.email} · {u.phone}
                      </p>
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        Requested: <strong className="capitalize">{u.requestedRole}</strong> ·{' '}
                        {formatLocalTime(u.createdAt, timezone)}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                      <select
                        aria-label={`Assign role for ${u.fullName}`}
                        value={selectedRole}
                        onChange={(e) =>
                          setRoleSelections((prev) => ({
                            ...prev,
                            [u.uid]: e.target.value as UserRole,
                          }))
                        }
                        className="min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-xs font-semibold text-[#0F172A] dark:text-white"
                      >
                        <option value="salesman">Salesman</option>
                        <option value="manager">Manager</option>
                        <option value="admin">Admin</option>
                      </select>

                      <input
                        type="text"
                        aria-label={`Team ID for ${u.fullName}`}
                        value={teamVal}
                        onChange={(e) =>
                          setTeamSelections((prev) => ({ ...prev, [u.uid]: e.target.value }))
                        }
                        placeholder="Team ID (optional)"
                        className="min-h-[44px] w-36 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-xs text-[#0F172A] dark:text-white"
                      />

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleApprove(u)}
                        className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl bg-[#0F766E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0d655e] disabled:opacity-60"
                      >
                        {isBusy ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <UserCheck className="h-3.5 w-3.5" />
                        )}
                        Approve
                      </button>

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => setDeactivateTarget(u)}
                        className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl border border-red-200 dark:border-red-900/60 px-3.5 py-2 text-xs font-semibold text-[#DC2626] hover:bg-red-50 dark:hover:bg-red-950/40 disabled:opacity-60"
                      >
                        <UserX className="h-3.5 w-3.5" />
                        Reject
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* User Directory (visible on approvals & overview) */}
      {(activeSection === 'overview' || activeSection === 'approvals') && (
        <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <Users className="h-5 w-5 text-[#0F766E] dark:text-[#10B981]" />
              <h2 className="text-base font-bold text-[#0F172A] dark:text-white">
                Organization Accounts
              </h2>
            </div>
            <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
              {allUsers.length} total
            </span>
          </div>

          {allUsers.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
              No accounts registered yet.
            </p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                    <th className="py-2.5 pr-4 font-semibold">Name</th>
                    <th className="py-2.5 pr-4 font-semibold">Contact</th>
                    <th className="py-2.5 pr-4 font-semibold">Role</th>
                    <th className="py-2.5 pr-4 font-semibold">Status</th>
                    <th className="py-2.5 text-right font-semibold">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {allUsers.map((u) => {
                    const isSelf = u.uid === profile?.uid;
                    const isBusy = busyUid === u.uid;
                    return (
                      <tr key={u.uid} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                        <td className="py-3 pr-4 font-semibold text-[#0F172A] dark:text-white">
                          {u.fullName}
                          {isSelf && (
                            <span className="ml-2 text-[11px] font-normal text-slate-500">
                              (You)
                            </span>
                          )}
                        </td>
                        <td className="py-3 pr-4 font-mono text-xs text-slate-600 dark:text-slate-300">
                          {u.email} · {u.phone}
                        </td>
                        <td className="py-3 pr-4">
                          <select
                            disabled={isSelf || isBusy || u.status === 'pending'}
                            aria-label={`Role for ${u.fullName}`}
                            value={u.role}
                            onChange={(e) => void handleRoleUpdate(u, e.target.value as UserRole)}
                            className="min-h-[38px] rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 text-xs font-semibold capitalize disabled:opacity-60"
                          >
                            <option value="salesman">Salesman</option>
                            <option value="manager">Manager</option>
                            <option value="admin">Admin</option>
                          </select>
                        </td>
                        <td className="py-3 pr-4 font-semibold text-xs">
                          <span
                            className={
                              u.status === 'active'
                                ? 'text-[#10B981]'
                                : u.status === 'pending'
                                  ? 'text-[#F59E0B]'
                                  : 'text-[#DC2626]'
                            }
                          >
                            {u.status === 'active'
                              ? 'Active'
                              : u.status === 'pending'
                                ? 'Pending'
                                : 'Deactivated'}
                          </span>
                        </td>
                        <td className="py-3 text-right">
                          {!isSelf && u.status === 'active' && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => setDeactivateTarget(u)}
                              className="min-h-[38px] rounded-lg border border-red-200 dark:border-red-900/60 px-3 text-xs font-semibold text-[#DC2626] hover:bg-red-50 dark:hover:bg-red-950/40"
                            >
                              Deactivate
                            </button>
                          )}
                          {!isSelf && u.status === 'deactivated' && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => void reactivateUser(u.uid)}
                              className="min-h-[38px] rounded-lg border border-emerald-200 dark:border-emerald-900/60 px-3 text-xs font-semibold text-[#0F766E] dark:text-[#10B981] hover:bg-emerald-50 dark:hover:bg-emerald-950/40"
                            >
                              Reactivate
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* Read-Only Append-Only Audit Log */}
      {(activeSection === 'overview' || activeSection === 'audit') && (
        <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <History className="h-5 w-5 text-[#0F766E] dark:text-[#10B981]" />
              <h2 className="text-base font-bold text-[#0F172A] dark:text-white">
                Audit Log (Append-Only)
              </h2>
            </div>
            <span className="text-xs text-slate-500 dark:text-slate-400">Read-only</span>
          </div>

          {auditLogs.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
              No audit events recorded yet.
            </p>
          ) : (
            <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
              {auditLogs.slice(0, 20).map((log) => (
                <div
                  key={log.id}
                  className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                >
                  <div>
                    <span className="font-mono font-semibold text-[#0F766E] dark:text-[#10B981]">
                      {log.action}
                    </span>
                    <span className="mx-2 text-slate-300 dark:text-slate-700">·</span>
                    <span className="text-slate-700 dark:text-slate-200">{log.summary}</span>
                  </div>
                  <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
                    {formatLocalTime(log.createdAt, timezone)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Deactivation Confirmation Modal */}
      {deactivateTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-xl">
            <h3 className="text-lg font-bold text-[#0F172A] dark:text-white">
              Deactivate {deactivateTarget.fullName}?
            </h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              This user will be immediately signed out and blocked from accessing KnockTrace.
            </p>
            <div className="mt-4">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Reason for Deactivation
              </label>
              <input
                type="text"
                value={deactivateReason}
                onChange={(e) => setDeactivateReason(e.target.value)}
                placeholder="e.g., Left team or invalid registration"
                className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 text-sm"
              />
            </div>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  setDeactivateTarget(null);
                  setDeactivateReason('');
                }}
                className="min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 px-4 text-sm font-semibold text-slate-700 dark:text-slate-200"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={busyUid === deactivateTarget.uid}
                onClick={() => void handleConfirmDeactivate()}
                className="min-h-[44px] rounded-xl bg-[#DC2626] px-4 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
              >
                Confirm Deactivate
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Stage 1 Readiness Footer Note */}
      {activeSection === 'overview' && (
        <div className="rounded-2xl bg-slate-100/80 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 p-4 flex items-start gap-3 text-xs text-slate-600 dark:text-slate-300">
          <Shield className="h-4 w-4 text-[#0F766E] dark:text-[#10B981] shrink-0 mt-0.5" />
          <span>
            Stage 1 Admin Portal includes account approvals, role &amp; team assignment, account
            deactivation, and audit logging. Teams, zones, PKR packages, and verification rule
            configuration arrive in upcoming stages.
          </span>
        </div>
      )}
    </div>
  );
};

export const StagePlaceholderTab: React.FC<{
  title: string;
  description: string;
  stageLabel: string;
  icon: 'map' | 'file' | 'shield';
}> = ({ title, description, stageLabel, icon }) => {
  const Icon = icon === 'map' ? MapPin : icon === 'file' ? FileText : Shield;
  return (
    <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 text-center shadow-sm">
      <div className="mx-auto h-12 w-12 rounded-2xl bg-[#0F766E]/10 text-[#0F766E] dark:text-[#10B981] flex items-center justify-center">
        <Icon className="h-6 w-6" />
      </div>
      <p className="mt-4 text-xs font-semibold text-[#0F766E] dark:text-[#10B981]">{stageLabel}</p>
      <h2 className="mt-1 text-xl font-bold text-[#0F172A] dark:text-white">{title}</h2>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 max-w-md mx-auto leading-relaxed">
        {description}
      </p>
    </div>
  );
};
