import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, MapPin, ShieldCheck } from 'lucide-react';
import { KnockTraceLogo } from './KnockTraceLogo';

interface SplashOnboardingProps {
  onComplete: () => void;
}

const SLIDES = [
  {
    title: 'Structured Door-to-Door Field Visits',
    description:
      'Salesmen clock in for shifts, check existing customers by CNIC or phone, and capture live-camera visit evidence with automatic GPS timestamps.',
    image: '/src/assets/images/onboarding_field_visits_1796022857830.jpg',
    fallbackIcon: MapPin,
    accent: 'from-[#0F766E] to-[#10B981]',
  },
  {
    title: 'Real-Time Team Visibility & Review',
    description:
      'Managers monitor active shifts, route trails, and AI-assisted visit risk flags—treating automated scores strictly as review prompts.',
    image: '/src/assets/images/onboarding_route_verify_1796022857771.jpg',
    fallbackIcon: ShieldCheck,
    accent: 'from-[#0F172A] to-[#0F766E]',
  },
];

export const SplashOnboarding: React.FC<SplashOnboardingProps> = ({ onComplete }) => {
  const [step, setStep] = useState(0);
  const [failedImages, setFailedImages] = useState<Record<number, boolean>>({});

  const current = SLIDES[step];
  const FallbackIcon = current.fallbackIcon;
  const isLast = step === SLIDES.length - 1;

  return (
    <div className="min-h-screen bg-[#F6F8F7] dark:bg-[#0B1120] flex flex-col justify-between p-5 sm:p-8">
      <div className="mx-auto w-full max-w-4xl flex items-center justify-between">
        <KnockTraceLogo />
        <button
          type="button"
          onClick={onComplete}
          className="min-h-[44px] px-4 rounded-xl text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors"
        >
          Skip
        </button>
      </div>

      <main className="mx-auto w-full max-w-4xl my-auto py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
          <div className="relative min-h-[240px] lg:min-h-[380px] bg-slate-100 dark:bg-slate-800">
            {!failedImages[step] ? (
              <img
                src={current.image}
                alt={current.title}
                referrerPolicy="no-referrer"
                onError={() => setFailedImages((prev) => ({ ...prev, [step]: true }))}
                className="w-full h-full object-cover"
              />
            ) : (
              <div
                className={`w-full h-full bg-gradient-to-br ${current.accent} flex flex-col items-center justify-center p-8 text-white`}
              >
                <FallbackIcon className="h-14 w-14 opacity-90" />
                <p className="mt-4 text-sm font-medium text-white/90 text-center">
                  {current.title}
                </p>
              </div>
            )}
          </div>

          <div className="p-6 sm:p-10 flex flex-col justify-between">
            <div>
              <p className="text-xs font-semibold text-[#0F766E] dark:text-[#10B981]">
                Step {step + 1} of {SLIDES.length} · KnockTrace Field Platform
              </p>
              <h1 className="mt-3 text-2xl sm:text-3xl font-bold text-[#0F172A] dark:text-slate-100 leading-tight [text-wrap:balance]">
                {current.title}
              </h1>
              <p className="mt-4 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                {current.description}
              </p>

              <ul className="mt-6 space-y-2.5 text-sm text-slate-700 dark:text-slate-300">
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-[#10B981] shrink-0" />
                  <span>Separate Salesman, Manager, and Admin portals</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-[#10B981] shrink-0" />
                  <span>Admin approval required before workspace access</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-[#10B981] shrink-0" />
                  <span>UTC storage with Asia/Karachi display &amp; PKR support</span>
                </li>
              </ul>
            </div>

            <div className="mt-8 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                {SLIDES.map((s, idx) => (
                  <button
                    key={s.title}
                    type="button"
                    aria-label={`Go to slide ${idx + 1}`}
                    onClick={() => setStep(idx)}
                    className={`h-2.5 rounded-full transition-all ${
                      idx === step
                        ? 'w-7 bg-[#0F766E]'
                        : 'w-2.5 bg-slate-300 dark:bg-slate-700 hover:bg-slate-400'
                    }`}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={() => {
                  if (isLast) {
                    onComplete();
                  } else {
                    setStep((s) => s + 1);
                  }
                }}
                className="min-h-[48px] inline-flex items-center gap-2 rounded-xl bg-[#0F766E] px-6 py-3 text-sm font-semibold text-white hover:bg-[#0d655e] transition-colors whitespace-nowrap shrink-0"
              >
                {isLast ? 'Choose Role Entrance' : 'Continue'}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </main>

      <div className="mx-auto w-full max-w-4xl text-center text-xs text-slate-500 dark:text-slate-400">
        KnockTrace · Field Sales Tracking, Visit Verification &amp; Reporting
      </div>
    </div>
  );
};
