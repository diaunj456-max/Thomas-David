import React, { useState } from 'react';
import {
  BookOpen,
  CheckSquare,
  Compass,
  FileCheck,
  HelpCircle,
  History,
  Home,
  LogOut,
  MapPin,
  Moon,
  Shield,
  Sun,
  User,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { UserRole } from '../types/knocktrace';
import { HelpView } from './HelpView';
import { KnockTraceLogo } from './KnockTraceLogo';
import { PWAInstallButton } from './PWAInstallButton';
import {
  AdminHomeView,
  ManagerHomeView,
  SalesmanHomeView,
  StagePlaceholderTab,
} from './RoleHomes';

interface NavItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const ROLE_TABS: Record<UserRole, NavItem[]> = {
  salesman: [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'visits', label: 'Visits', icon: Compass },
    { id: 'apply', label: 'Apply', icon: FileCheck },
    { id: 'diary', label: 'Diary', icon: BookOpen },
    { id: 'help', label: 'Help', icon: HelpCircle },
  ],
  manager: [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'map', label: 'Live Map', icon: MapPin },
    { id: 'queue', label: 'Queue', icon: CheckSquare },
    { id: 'help', label: 'Help', icon: HelpCircle },
  ],
  admin: [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'approvals', label: 'Approvals', icon: CheckSquare },
    { id: 'audit', label: 'Audit', icon: History },
    { id: 'help', label: 'Help', icon: HelpCircle },
  ],
};

export const AppShell: React.FC = () => {
  const { profile, theme, toggleTheme, logout, authMode } = useApp();
  const [activeTab, setActiveTab] = useState('home');

  if (!profile) return null;

  const tabs = ROLE_TABS[profile.role];

  const renderContent = () => {
    if (activeTab === 'help') {
      return <HelpView embedded />;
    }
    if (activeTab === 'profile') {
      return (
        <div className="max-w-lg rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-2xl bg-[#0F766E]/10 text-[#0F766E] dark:text-[#10B981] flex items-center justify-center">
              <User className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-[#0F172A] dark:text-white">
                {profile.fullName}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 capitalize">
                {profile.role} · {profile.status}
              </p>
            </div>
          </div>
          <dl className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
            <div className="py-3 flex justify-between gap-4">
              <dt className="text-slate-500">Email</dt>
              <dd className="font-mono text-xs text-[#0F172A] dark:text-white">{profile.email}</dd>
            </div>
            <div className="py-3 flex justify-between gap-4">
              <dt className="text-slate-500">Phone</dt>
              <dd className="font-mono tabular-nums text-[#0F172A] dark:text-white">
                {profile.phone}
              </dd>
            </div>
            <div className="py-3 flex justify-between gap-4">
              <dt className="text-slate-500">Team</dt>
              <dd className="text-[#0F172A] dark:text-white">{profile.teamId || 'Unassigned'}</dd>
            </div>
          </dl>
          <button
            type="button"
            onClick={() => void logout()}
            className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#DC2626] text-white text-sm font-semibold hover:bg-red-700"
          >
            <LogOut className="h-4 w-4" />
            Sign Out Everywhere
          </button>
        </div>
      );
    }

    if (profile.role === 'salesman') {
      if (activeTab === 'home') {
        return <SalesmanHomeView onOpenHelp={() => setActiveTab('help')} />;
      }
      if (activeTab === 'visits') {
        return (
          <StagePlaceholderTab
            title="Visits, Attendance & Live Camera Capture"
            description="Automatic and manual shift attendance, live GPS tracking, customer CNIC checks, and camera-only visit capture will be activated in Stage 2."
            stageLabel="Scheduled for Stage 2"
            icon="map"
          />
        );
      }
      if (activeTab === 'apply') {
        return (
          <StagePlaceholderTab
            title="5-Step Verification Application"
            description="Multi-step customer onboarding with CNIC/bill capture, offline drafts, and package selection will be activated in Stage 2."
            stageLabel="Scheduled for Stage 2"
            icon="file"
          />
        );
      }
      return (
        <StagePlaceholderTab
          title="Digital Diary & Follow-ups"
          description="Follow-up reminders, PKR bill entries, and CSV/Excel import & export will be activated in Stage 2."
          stageLabel="Scheduled for Stage 2"
          icon="file"
        />
      );
    }

    if (profile.role === 'manager') {
      if (activeTab === 'home') {
        return <ManagerHomeView onOpenHelp={() => setActiveTab('help')} />;
      }
      if (activeTab === 'map') {
        return (
          <StagePlaceholderTab
            title="Live Team Map (OpenStreetMap)"
            description="Real-time team presence (Active, On Break, Silent, Offline), route replay, and today's visit markers will be activated in Stage 3."
            stageLabel="Scheduled for Stage 3"
            icon="map"
          />
        );
      }
      return (
        <StagePlaceholderTab
          title="AI Verification Review Queue"
          description="Highest-risk-first visit inspection, map trail comparison, and review actions will be activated in Stage 3."
          stageLabel="Scheduled for Stage 3"
          icon="shield"
        />
      );
    }

    // Admin
    if (activeTab === 'approvals') {
      return <AdminHomeView activeSection="approvals" />;
    }
    if (activeTab === 'audit') {
      return <AdminHomeView activeSection="audit" />;
    }
    return <AdminHomeView activeSection="overview" />;
  };

  return (
    <div className="min-h-screen bg-[#F6F8F7] dark:bg-[#0B1120] flex">
      {/* Desktop Sidebar (w-64) */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 p-5 justify-between">
        <div>
          <div className="px-2">
            <KnockTraceLogo />
            <p className="mt-2 text-xs font-medium text-slate-500 dark:text-slate-400 capitalize">
              {profile.role} Portal · {authMode === 'demo' ? 'Demo Mode' : 'Live'}
            </p>
          </div>

          <nav className="mt-8 space-y-1.5">
            {tabs.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full min-h-[44px] flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                    isActive
                      ? 'bg-[#0F766E] text-white'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setActiveTab('profile')}
              className={`w-full min-h-[44px] flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                activeTab === 'profile'
                  ? 'bg-[#0F766E] text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <User className="h-4 w-4 shrink-0" />
              <span>Profile</span>
            </button>
          </nav>
        </div>

        <div className="space-y-2.5 pt-4 border-t border-slate-200 dark:border-slate-800">
          <PWAInstallButton variant="full" />
          <button
            type="button"
            onClick={toggleTheme}
            className="w-full min-h-[44px] flex items-center gap-2.5 rounded-xl border border-slate-200 dark:border-slate-700 px-3.5 text-xs font-semibold text-[#0F172A] dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4 text-[#F59E0B]" />
            ) : (
              <Moon className="h-4 w-4 text-[#0F766E]" />
            )}
            {theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          </button>
          <button
            type="button"
            onClick={() => void logout()}
            className="w-full min-h-[44px] flex items-center gap-2.5 rounded-xl px-3.5 text-xs font-semibold text-[#DC2626] hover:bg-red-50 dark:hover:bg-red-950/30"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-h-screen">
        {/* Compact Mobile Top Bar (<= 56px to respect 15% mobile sticky cap alongside bottom bar) */}
        <header className="lg:hidden sticky top-0 z-30 h-14 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-4 flex items-center justify-between gap-3">
          <KnockTraceLogo size="sm" />
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle light and dark theme"
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4 text-[#F59E0B]" /> : <Moon className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('profile')}
              aria-label="Open profile"
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 text-[#0F172A] dark:text-white"
            >
              <Shield className="h-4 w-4 text-[#0F766E] dark:text-[#10B981]" />
            </button>
          </div>
        </header>

        <main className="flex-1 mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8 py-6 pb-24 lg:pb-10">
          {renderContent()}
        </main>
      </div>

      {/* Mobile Bottom Tab Bar */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 h-16 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 flex items-center justify-around px-1"
      >
        {tabs.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`min-h-[44px] flex-1 flex flex-col items-center justify-center gap-1 rounded-xl transition-colors ${
                isActive
                  ? 'text-[#0F766E] dark:text-[#10B981] font-semibold'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Icon className="h-5 w-5" />
              <span className="text-[10px] leading-none">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};
