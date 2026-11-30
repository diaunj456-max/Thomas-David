import React, { useEffect, useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { AppShell } from './components/AppShell';
import { ErrorBoundary } from './components/ErrorBoundary';
import { HelpView } from './components/HelpView';
import { KnockTraceLogo } from './components/KnockTraceLogo';
import { LandingPage } from './components/LandingPage';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PendingApprovalScreen } from './components/PendingApprovalScreen';
import { RoleAuthView } from './components/RoleAuthView';
import { SplashOnboarding } from './components/SplashOnboarding';
import { getPref, setPref } from './lib/storage';
import type { UserRole } from './types/knocktrace';

function KnockTraceRouter() {
  const {
    loadingAuth,
    firebaseUser,
    profile,
    needsEmailVerification,
  } = useApp();

  const [showSplash, setShowSplash] = useState(true);
  const [showOnboarding, setShowOnboarding] = useState<boolean | null>(null);
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  const [showPublicHelp, setShowPublicHelp] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setShowSplash(false), 900);
    void getPref<boolean>('onboardingCompleted', false).then((done) => {
      setShowOnboarding(!done);
    });
    return () => window.clearTimeout(timer);
  }, []);

  const handleCompleteOnboarding = () => {
    setShowOnboarding(false);
    void setPref('onboardingCompleted', true);
  };

  if (showSplash || loadingAuth || showOnboarding === null) {
    return (
      <div className="min-h-screen bg-[#F6F8F7] dark:bg-[#0B1120] flex flex-col items-center justify-center p-6">
        <KnockTraceLogo size="lg" />
        <p className="mt-3 text-xs font-medium text-slate-500 dark:text-slate-400">
          Field Sales Tracking, Visit Verification &amp; Reporting
        </p>
        <div className="mt-6 h-1 w-32 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
          <div className="h-full w-1/2 rounded-full bg-[#0F766E] animate-pulse" />
        </div>
      </div>
    );
  }

  // Authenticated & needs email verification or profile completion
  if (needsEmailVerification || (firebaseUser && !profile)) {
    return <RoleAuthView entranceRole={selectedRole ?? 'salesman'} onBack={() => setSelectedRole(null)} />;
  }

  // Authenticated & has Firestore/Demo profile
  if (profile) {
    if (profile.status === 'pending') {
      return <PendingApprovalScreen />;
    }
    if (profile.status === 'active') {
      return <AppShell />;
    }
  }

  // Public Help screen
  if (showPublicHelp) {
    return <HelpView onBack={() => setShowPublicHelp(false)} />;
  }

  // Short Onboarding carousel on first launch
  if (showOnboarding) {
    return <SplashOnboarding onComplete={handleCompleteOnboarding} />;
  }

  // Dedicated Role Entrance Login / Sign Up
  if (selectedRole) {
    return <RoleAuthView entranceRole={selectedRole} onBack={() => setSelectedRole(null)} />;
  }

  // Landing page with three separate role entrances
  return (
    <LandingPage
      onSelectRole={(role) => setSelectedRole(role)}
      onOpenHelp={() => setShowPublicHelp(true)}
      onReplayTour={() => setShowOnboarding(true)}
    />
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <KnockTraceRouter />
        <OfflineIndicator />
      </AppProvider>
    </ErrorBoundary>
  );
}
