import React from 'react';
import { AlertTriangle, X } from 'lucide-react';

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  danger = false,
  onConfirm,
  onCancel,
}) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#14283F]/50 p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-md rounded-lg border border-[#E5E9EF] bg-white shadow-xl">
        <div className="flex items-start justify-between border-b border-[#E5E9EF] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div
              className={`flex h-8 w-8 items-center justify-center rounded-md ${
                danger ? 'bg-red-50 text-red-700' : 'bg-[#EEF7F4] text-[#16866A]'
              }`}
            >
              <AlertTriangle className="h-4 w-4" />
            </div>
            <h3 className="text-sm font-semibold text-[#14283F]">{title}</h3>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="rounded p-1 text-[#687586] hover:bg-[#F7F8FA] hover:text-[#14283F]"
            aria-label="Close dialog"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="px-5 py-4 text-sm text-[#24364B] leading-relaxed">{message}</div>
        <div className="flex items-center justify-end gap-2 border-t border-[#E5E9EF] bg-[#F7F8FA] px-5 py-3 rounded-b-lg">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-md border border-[#E5E9EF] bg-white px-3.5 py-1.5 text-xs font-medium text-[#24364B] hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`rounded-md px-3.5 py-1.5 text-xs font-medium text-white ${
              danger
                ? 'bg-red-700 hover:bg-red-800'
                : 'bg-[#16866A] hover:bg-[#126D56]'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
