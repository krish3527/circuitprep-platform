import React from 'react';

/**
 * Subtle animated circuit trace & node overlay for hero banners and login screens.
 */
export function CircuitTracePattern({ className = '', tone = 'warm' }) {
  const strokePrimary = tone === 'dark' ? 'rgba(255, 206, 27, 0.22)' : 'rgba(190, 81, 3, 0.14)';
  const strokeTeal = tone === 'dark' ? 'rgba(6, 148, 148, 0.34)' : 'rgba(6, 148, 148, 0.18)';
  const nodeFill = tone === 'dark' ? '#FFCE1B' : '#BE5103';

  return (
    <svg
      className={`pointer-events-none select-none ${className}`}
      viewBox="0 0 600 220"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M16 44H128L160 76H290L314 52H440"
        stroke={strokePrimary}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M64 168H188L222 134H370L408 172H568"
        stroke={strokeTeal}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Minimal resistor symbol inline */}
      <path
        d="M440 52H458L464 42L474 62L484 42L494 62L504 42L510 52H575"
        stroke={strokePrimary}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Minimal capacitor symbol inline */}
      <path d="M292 134V112M302 134V112" stroke={strokeTeal} strokeWidth="2" strokeLinecap="round" />
      <circle cx="16" cy="44" r="3.5" fill={nodeFill} className="animate-circuit-node" />
      <circle cx="290" cy="76" r="3" fill="#069494" />
      <circle cx="575" cy="52" r="3.5" fill={nodeFill} />
      <circle cx="568" cy="172" r="3.5" fill="#069494" className="animate-circuit-node" />
    </svg>
  );
}

/**
 * Electrical damped-waveform separator line.
 */
export function WaveformDivider({ className = '' }) {
  return (
    <div className={`w-full overflow-hidden py-1 ${className}`} aria-hidden="true">
      <svg viewBox="0 0 800 24" className="h-5 w-full" preserveAspectRatio="none" fill="none">
        <line x1="0" y1="12" x2="290" y2="12" stroke="#E9E3D9" strokeWidth="1" />
        <path
          d="M290 12 Q305 2 320 12 T350 12 T380 12 T410 12 T440 12 T470 12 T500 12"
          stroke="#069494"
          strokeWidth="1.5"
          strokeLinecap="round"
          opacity="0.6"
        />
        <line x1="500" y1="12" x2="800" y2="12" stroke="#E9E3D9" strokeWidth="1" />
        <circle cx="290" cy="12" r="2.5" fill="#BE5103" />
        <circle cx="500" cy="12" r="2.5" fill="#069494" />
      </svg>
    </div>
  );
}

/**
 * Engineering-themed vector empty-state illustration using the exact brand palette.
 */
export function EmptyCircuitIllustration({ variant = 'circuit' }) {
  return (
    <svg
      width="88"
      height="68"
      viewBox="0 0 88 68"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="mx-auto"
    >
      <rect x="6" y="8" width="76" height="52" rx="8" fill="#FAF8F4" stroke="#E9E3D9" strokeWidth="1.5" />
      {variant === 'waveform' ? (
        <>
          <rect x="14" y="16" width="60" height="36" rx="4" fill="#FFFFFF" stroke="#E9E3D9" />
          <path
            d="M18 34H28L33 22L40 46L46 27L52 38L57 34H70"
            stroke="#069494"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="28" cy="34" r="2.5" fill="#BE5103" />
          <circle cx="57" cy="34" r="2.5" fill="#FFCE1B" />
        </>
      ) : variant === 'users' ? (
        <>
          <circle cx="36" cy="28" r="7" fill="#FFF4D8" stroke="#BE5103" strokeWidth="1.5" />
          <path d="M23 47C23 41.5 28.8 38 36 38C43.2 38 49 41.5 49 47" stroke="#20262B" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="56" cy="29" r="5" fill="#E6F4F2" stroke="#069494" strokeWidth="1.5" />
          <path d="M49 47C50.5 42.5 54 40 59 40C62.5 40 65.5 41.5 67 44" stroke="#069494" strokeWidth="1.5" strokeLinecap="round" />
        </>
      ) : (
        <>
          <path d="M16 34H26L30 26L36 42L42 26L48 42L52 34H72" stroke="#BE5103" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="16" cy="34" r="3" fill="#069494" />
          <circle cx="72" cy="34" r="3" fill="#FFCE1B" stroke="#BE5103" strokeWidth="1.2" />
          <line x1="28" y1="50" x2="60" y2="50" stroke="#E9E3D9" strokeWidth="1.5" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
}
