import React from 'react';
import { Loader2 } from 'lucide-react';

export function PageLoadingSkeleton() {
  return (
    <div className="space-y-6 animate-pulse" aria-busy="true" aria-label="Loading page">
      <div className="space-y-2 border-b border-[#E9E3D9] pb-4">
        <div className="h-3 w-36 rounded bg-[#E9E3D9]" />
        <div className="h-7 w-72 rounded bg-[#E9E3D9]" />
        <div className="h-4 w-96 max-w-full rounded bg-[#E9E3D9]/70" />
      </div>
      <ContentLoadingPlaceholder lines={4} />
    </div>
  );
}

export function TableLoadingSkeleton({ rows = 5, columns = 5 }) {
  return (
    <div
      className="overflow-hidden border border-[#E9E3D9] bg-white animate-pulse"
      aria-busy="true"
      aria-label="Loading table"
    >
      <div className="grid grid-cols-5 gap-4 border-b border-[#E9E3D9] bg-[#FAF8F4] px-4 py-3">
        {Array.from({ length: columns }).map((_, idx) => (
          <div key={idx} className="h-3 rounded bg-[#E9E3D9]" />
        ))}
      </div>
      <div className="divide-y divide-[#E9E3D9]">
        {Array.from({ length: rows }).map((_, rIdx) => (
          <div key={rIdx} className="grid grid-cols-5 gap-4 px-4 py-3.5">
            {Array.from({ length: columns }).map((__, cIdx) => (
              <div
                key={cIdx}
                className={`h-3.5 rounded bg-[#E9E3D9]/75 ${
                  cIdx === 0 ? 'w-3/4' : 'w-full'
                }`}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function DashboardLoadingState() {
  return (
    <div className="space-y-8 animate-pulse" aria-busy="true" aria-label="Loading workspace">
      <div className="grid grid-cols-1 gap-6 border-b border-[#E9E3D9] pb-6 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-3">
          <div className="h-3 w-48 rounded bg-[#E9E3D9]" />
          <div className="h-8 w-80 max-w-full rounded bg-[#E9E3D9]" />
          <div className="h-4 w-full max-w-lg rounded bg-[#E9E3D9]/70" />
        </div>
        <div className="lg:col-span-5 h-32 rounded-md border border-[#E9E3D9] bg-white" />
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-36 border border-[#E9E3D9] bg-white p-5 space-y-3">
            <div className="h-3 w-16 rounded bg-[#E9E3D9]" />
            <div className="h-5 w-40 rounded bg-[#E9E3D9]" />
            <div className="h-3 w-full rounded bg-[#E9E3D9]/70" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function ContentLoadingPlaceholder({ lines = 3 }) {
  return (
    <div
      className="border border-[#E9E3D9] bg-white p-5 space-y-3 animate-pulse"
      aria-busy="true"
    >
      {Array.from({ length: lines }).map((_, idx) => (
        <div
          key={idx}
          className={`h-3.5 rounded bg-[#E9E3D9]/80 ${
            idx === lines - 1 ? 'w-2/3' : 'w-full'
          }`}
        />
      ))}
    </div>
  );
}

export function ButtonLoadingState({
  loading = false,
  loadingLabel = 'Processing...',
  children,
  className = '',
  disabled = false,
  ...props
}) {
  return (
    <button
      disabled={loading || disabled}
      className={`inline-flex items-center justify-center gap-2 disabled:opacity-60 ${className}`}
      {...props}
    >
      {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
      <span>{loading ? loadingLabel : children}</span>
    </button>
  );
}
