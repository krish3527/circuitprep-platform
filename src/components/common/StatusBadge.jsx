import React from 'react';

const VARIANT_STYLES = {
  published: 'bg-[#E6F4F2] text-[#069494] border-[#069494]/25',
  active: 'bg-[#E6F4F2] text-[#069494] border-[#069494]/25',
  completed: 'bg-[#E6F4F2] text-[#069494] border-[#069494]/25',
  reviewed: 'bg-[#E6F4F2] text-[#069494] border-[#069494]/25',
  draft: 'bg-[#FFF4D8] text-[#B7410E] border-[#FFCE1B]/50',
  pending: 'bg-[#FFF4D8] text-[#B7410E] border-[#FFCE1B]/50',
  'in-progress': 'bg-[#FFF4D8] text-[#BE5103] border-[#BE5103]/25',
  archived: 'bg-[#FAF8F4] text-[#70777D] border-[#E9E3D9]',
  inactive: 'bg-[#FAF8F4] text-[#70777D] border-[#E9E3D9]',
  'not-started': 'bg-white text-[#70777D] border-[#E9E3D9]',
  easy: 'bg-[#E6F4F2] text-[#069494] border-[#069494]/25',
  medium: 'bg-[#FFF4D8] text-[#BE5103] border-[#FFCE1B]/45',
  hard: 'bg-[#20262B] text-[#FFCE1B] border-[#20262B]',
  danger: 'bg-red-50 text-[#B7410E] border-[#B7410E]/30',
};

export function StatusBadge({ label, variant }) {
  const key = (variant || label || '').toString().toLowerCase().replace(/\s+/g, '-');
  const style = VARIANT_STYLES[key] || 'bg-[#FAF8F4] text-[#20262B] border-[#E9E3D9]';
  return (
    <span
      className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-[11px] font-semibold capitalize leading-tight ${style}`}
    >
      {label}
    </span>
  );
}

export const StatusIndicator = StatusBadge;
