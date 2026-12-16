import React from 'react';

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-[#E5E9EF] bg-white px-6 py-12 text-center">
      {Icon && (
        <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-md border border-[#E5E9EF] bg-[#F7F8FA] text-[#687586]">
          <Icon className="h-5 w-5" strokeWidth={1.6} />
        </div>
      )}
      <h3 className="text-sm font-semibold text-[#14283F]">{title}</h3>
      {description && (
        <p className="mt-1 max-w-md text-xs text-[#687586] leading-relaxed">{description}</p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
