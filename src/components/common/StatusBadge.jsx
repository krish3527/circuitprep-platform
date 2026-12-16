import React from 'react';

const VARIANT_STYLES = {
  published: 'bg-[#EEF7F4] text-[#16866A] border-[#16866A]/30',
  active: 'bg-[#EEF7F4] text-[#16866A] border-[#16866A]/30',
  completed: 'bg-[#EEF7F4] text-[#16866A] border-[#16866A]/30',
  reviewed: 'bg-[#EEF7F4] text-[#16866A] border-[#16866A]/30',
  draft: 'bg-[#F7F8FA] text-[#14283F] border-[#E5E9EF]',
  pending: 'bg-[#F7F8FA] text-[#14283F] border-[#E5E9EF]',
  'in-progress': 'bg-[#EEF7F4] text-[#14283F] border-[#16866A]/25',
  archived: 'bg-[#F7F8FA] text-[#687586] border-[#E5E9EF]',
  inactive: 'bg-[#F7F8FA] text-[#687586] border-[#E5E9EF]',
  'not-started': 'bg-white text-[#687586] border-[#E5E9EF]',
  easy: 'bg-[#EEF7F4] text-[#16866A] border-[#16866A]/25',
  foundational: 'bg-[#EEF7F4] text-[#16866A] border-[#16866A]/25',
  medium: 'bg-[#F7F8FA] text-[#14283F] border-[#E5E9EF]',
  intermediate: 'bg-[#F7F8FA] text-[#14283F] border-[#E5E9EF]',
  hard: 'bg-[#14283F] text-white border-[#14283F]',
  applied: 'bg-[#14283F] text-white border-[#14283F]',
  danger: 'bg-white text-red-700 border-red-300',
};

export function StatusBadge({ label, variant }) {
  const key = (variant || label || '').toString().toLowerCase().replace(/\s+/g, '-');
  const style = VARIANT_STYLES[key] || 'bg-[#F7F8FA] text-[#14283F] border-[#E5E9EF]';
  return (
    <span
      className={`inline-flex items-center rounded border px-2 py-0.5 text-[11px] font-medium capitalize leading-tight ${style}`}
    >
      {label}
    </span>
  );
}
