import React from 'react';

export function BrandLogo({ dark = false, compact = false, subtitle = 'Learn. Practice. Master.' }) {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-md border ${
          dark
            ? 'border-white/15 bg-[#1B324C] text-white'
            : 'border-[#E5E9EF] bg-[#14283F] text-white'
        }`}
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            d="M3 12H7L9.5 6.5L13.5 17.5L16.5 12H21"
            stroke="#16866A"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="3" cy="12" r="1.75" fill="currentColor" />
          <circle cx="21" cy="12" r="1.75" fill="currentColor" />
        </svg>
      </div>
      {!compact && (
        <div className="leading-tight">
          <div
            className={`text-[15px] font-bold tracking-tight ${
              dark ? 'text-white' : 'text-[#14283F]'
            }`}
          >
            Circuit<span className="text-[#16866A]">Prep</span>
          </div>
          {subtitle && (
            <div
              className={`text-[11px] font-medium ${
                dark ? 'text-white/75' : 'text-[#687586]'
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
