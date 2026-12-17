import React from 'react';

/**
 * Clean static Series RLC circuit diagram accent for academic headers.
 * Uses authentic resistor, inductor, capacitor, and AC source symbols.
 */
export function SeriesRlcSchematic({ className = '' }) {
  return (
    <svg
      className={`select-none ${className}`}
      viewBox="0 0 380 150"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Series RLC electrical circuit schematic"
    >
      {/* Outer loop wires */}
      <path
        d="M44 40H96 M148 40H194 M244 40H286 M312 40H340V116H44V40"
        stroke="#20262B"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* AC Source on left branch */}
      <circle cx="44" cy="78" r="17" fill="#FAF8F4" stroke="#20262B" strokeWidth="1.6" />
      <path
        d="M35 78C38 72 41 72 44 78C47 84 50 84 53 78"
        stroke="#BE5103"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <text x="14" y="82" fontSize="10" fontWeight="600" fill="#70777D" fontFamily="JetBrains Mono, monospace">
        V(t)
      </text>

      {/* Resistor R */}
      <path
        d="M96 40L103 31L111 49L119 31L127 49L135 31L142 49L148 40"
        stroke="#BE5103"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <text x="117" y="22" fontSize="10" fontWeight="700" fill="#BE5103" fontFamily="JetBrains Mono, monospace">
        R
      </text>

      {/* Inductor L */}
      <path
        d="M194 40C194 31 206 31 206 40C206 31 219 31 219 40C219 31 231 31 231 40C231 31 244 31 244 40"
        stroke="#069494"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <text x="215" y="22" fontSize="10" fontWeight="700" fill="#069494" fontFamily="JetBrains Mono, monospace">
        L
      </text>

      {/* Capacitor C */}
      <line x1="286" y1="40" x2="295" y2="40" stroke="#20262B" strokeWidth="1.6" />
      <line x1="295" y1="26" x2="295" y2="54" stroke="#20262B" strokeWidth="2" strokeLinecap="round" />
      <line x1="303" y1="26" x2="303" y2="54" stroke="#20262B" strokeWidth="2" strokeLinecap="round" />
      <line x1="303" y1="40" x2="312" y2="40" stroke="#20262B" strokeWidth="1.6" />
      <text x="295" y="20" fontSize="10" fontWeight="700" fill="#20262B" fontFamily="JetBrains Mono, monospace">
        C
      </text>

      {/* Ground symbol at bottom */}
      <line x1="192" y1="116" x2="192" y2="128" stroke="#20262B" strokeWidth="1.5" />
      <line x1="181" y1="128" x2="203" y2="128" stroke="#20262B" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="185" y1="133" x2="199" y2="133" stroke="#20262B" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="189" y1="138" x2="195" y2="138" stroke="#20262B" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Clean waveform section separator.
 */
export function WaveformDivider({ className = '' }) {
  return (
    <div className={`w-full overflow-hidden py-1 ${className}`} aria-hidden="true">
      <svg viewBox="0 0 800 20" className="h-4 w-full" preserveAspectRatio="none" fill="none">
        <line x1="0" y1="10" x2="340" y2="10" stroke="#E9E3D9" strokeWidth="1" />
        <path
          d="M340 10 Q352 2 364 10 T388 10 T412 10 T436 10 T460 10"
          stroke="#069494"
          strokeWidth="1.35"
          strokeLinecap="round"
          opacity="0.7"
        />
        <line x1="460" y1="10" x2="800" y2="10" stroke="#E9E3D9" strokeWidth="1" />
      </svg>
    </div>
  );
}

/**
 * Minimal engineering empty-state SVG graphic (oscilloscope / resistor / directory).
 */
export function EmptyCircuitIllustration({ variant = 'circuit' }) {
  return (
    <svg
      width="84"
      height="60"
      viewBox="0 0 84 60"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="mx-auto"
    >
      <rect
        x="6"
        y="6"
        width="72"
        height="48"
        rx="6"
        fill="#FAF8F4"
        stroke="#E9E3D9"
        strokeWidth="1.25"
      />
      {variant === 'waveform' ? (
        <>
          <line x1="16" y1="30" x2="68" y2="30" stroke="#E9E3D9" strokeWidth="1" />
          <path
            d="M16 30H26L31 18L38 42L44 24L49 34L54 30H68"
            stroke="#069494"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="26" cy="30" r="2" fill="#BE5103" />
        </>
      ) : variant === 'users' ? (
        <>
          <circle cx="34" cy="25" r="6" fill="#FFF4D8" stroke="#BE5103" strokeWidth="1.4" />
          <path
            d="M22 43C22 37.5 27.4 34 34 34C40.6 34 46 37.5 46 43"
            stroke="#20262B"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <circle cx="54" cy="26" r="4.5" fill="#E6F4F2" stroke="#069494" strokeWidth="1.4" />
          <path
            d="M47 43C48.5 38.5 51.5 36.5 56 36.5C59.5 36.5 62 38 63.5 40.5"
            stroke="#069494"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </>
      ) : (
        <>
          <path
            d="M16 30H26L30 22L36 38L42 22L48 38L52 30H68"
            stroke="#BE5103"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="16" cy="30" r="2.5" fill="#069494" />
          <circle cx="68" cy="30" r="2.5" fill="#FFCE1B" stroke="#BE5103" strokeWidth="1.1" />
        </>
      )}
    </svg>
  );
}
