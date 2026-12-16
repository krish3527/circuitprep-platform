import React from 'react';

export function StatCard({ label, value, hint, icon: Icon, accent = false }) {
  return (
    <div className="rounded-lg border border-[#E5E9EF] bg-white px-4 py-3.5 shadow-[0_1px_2px_rgba(20,40,63,0.03)]">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[12px] font-medium text-[#687586] truncate">{label}</p>
          <p className="mt-1 text-2xl font-semibold tracking-tight text-[#14283F] tabular-nums">
            {value}
          </p>
          {hint && <p className="mt-1 text-[11px] text-[#687586] truncate">{hint}</p>}
        </div>
        {Icon && (
          <div
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-md border ${
              accent
                ? 'border-[#16866A]/25 bg-[#EEF7F4] text-[#16866A]'
                : 'border-[#E5E9EF] bg-[#F7F8FA] text-[#14283F]'
            }`}
          >
            <Icon className="h-4 w-4" strokeWidth={1.8} />
          </div>
        )}
      </div>
    </div>
  );
}
