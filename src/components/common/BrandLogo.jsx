import React from 'react';

export function BrandLogo({
  dark = false,
  compact = false,
  subtitle = 'Learn. Practice. Master.',
}) {
  return (
    <div className="inline-flex items-center gap-3 select-none">
      <div
        className={`relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-transform duration-200 ${
          dark
            ? 'border-white/15 bg-gradient-to-br from-[#BE5103] to-[#B7410E] text-white shadow-sm'
            : 'border-[#E9E3D9] bg-gradient-to-br from-[#BE5103] to-[#B7410E] text-white shadow-xs'
        }`}
      >
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            d="M3 12H6.5L9 6L12.5 18L15.5 9.5L17.5 12H21"
            stroke="#FFCE1B"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="3" cy="12" r="1.75" fill="#FFFFFF" />
          <circle cx="21" cy="12" r="1.75" fill="#069494" stroke="#FFFFFF" strokeWidth="0.9" />
        </svg>
      </div>
      {!compact && (
        <div className="leading-tight">
          <div
            className={`text-[16px] font-bold tracking-tight ${
              dark ? 'text-white' : 'text-[#20262B]'
            }`}
          >
            Circuit<span className={dark ? 'text-[#FFCE1B]' : 'text-[#BE5103]'}>Prep</span>
          </div>
          {subtitle && (
            <div
              className={`text-[11px] font-medium ${
                dark ? 'text-white/75' : 'text-[#70777D]'
              }`}
            >
              {subtitle}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
