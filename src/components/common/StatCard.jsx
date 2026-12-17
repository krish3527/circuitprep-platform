import React from 'react';
import { motion } from 'framer-motion';

export function StatCard({ label, value, hint, icon: Icon, tone = 'orange' }) {
  const toneStyles = {
    orange: 'border-[#BE5103]/20 bg-[#FFF4D8]/60 text-[#BE5103]',
    teal: 'border-[#069494]/20 bg-[#E6F4F2] text-[#069494]',
    gold: 'border-[#FFCE1B]/50 bg-[#FFF4D8] text-[#B7410E]',
    neutral: 'border-[#E9E3D9] bg-[#FAF8F4] text-[#20262B]',
  };

  return (
    <motion.div
      whileHover={{ y: -2 }}
      transition={{ duration: 0.16 }}
      className="rounded-xl border border-[#E9E3D9] bg-white px-4 py-4 shadow-[0_1px_3px_rgba(32,38,43,0.04)] hover:shadow-[0_6px_18px_rgba(32,38,43,0.06)] transition-shadow"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-[#70777D] truncate">{label}</p>
          <p className="mt-1.5 text-2xl font-bold tracking-tight text-[#20262B] tabular-nums">
            {value}
          </p>
          {hint && <p className="mt-1 text-[11px] text-[#70777D] truncate">{hint}</p>}
        </div>
        {Icon && (
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border ${
              toneStyles[tone] || toneStyles.neutral
            }`}
          >
            <Icon className="h-4.5 w-4.5" strokeWidth={1.85} />
          </div>
        )}
      </div>
    </motion.div>
  );
}
