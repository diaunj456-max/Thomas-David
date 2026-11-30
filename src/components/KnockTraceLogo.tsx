import React from 'react';

export const KnockTraceLogo: React.FC<{ size?: 'sm' | 'md' | 'lg' }> = ({ size = 'md' }) => {
  const iconSize = size === 'sm' ? 'h-7 w-7' : size === 'lg' ? 'h-10 w-10' : 'h-8 w-8';
  const textSize = size === 'sm' ? 'text-base' : size === 'lg' ? 'text-2xl' : 'text-lg';

  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
      <svg
        viewBox="0 0 64 64"
        className={`${iconSize} shrink-0`}
        aria-hidden="true"
      >
        <rect width="64" height="64" rx="16" fill="#0F766E" />
        <path
          d="M32 13c-8.3 0-15 6.7-15 15 0 10.3 12.8 20.5 14 21.5a1.6 1.6 0 0 0 2 0c1.2-1 14-11.2 14-21.5 0-8.3-6.7-15-15-15z"
          fill="#FFFFFF"
        />
        <circle cx="32" cy="28" r="7" fill="#0F766E" />
        <path
          d="M29 28l2.2 2.2L35.5 26"
          fill="none"
          stroke="#10B981"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span
        className={`font-display ${textSize} font-bold tracking-tight text-[#0F172A] dark:text-white`}
      >
        KnockTrace
      </span>
    </span>
  );
};
