import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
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
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#20262B]/55 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.18 }}
            className="w-full max-w-md rounded-xl border border-[#E9E3D9] bg-white shadow-2xl overflow-hidden"
          >
            <div className="flex items-start justify-between border-b border-[#E9E3D9] px-5 py-4">
              <div className="flex items-center gap-2.5">
                <div
                  className={`flex h-9 w-9 items-center justify-center rounded-lg border ${
                    danger
                      ? 'border-[#B7410E]/25 bg-[#FFF4D8] text-[#B7410E]'
                      : 'border-[#069494]/25 bg-[#E6F4F2] text-[#069494]'
                  }`}
                >
                  <AlertTriangle className="h-4 w-4" />
                </div>
                <h3 className="text-sm font-bold text-[#20262B]">{title}</h3>
              </div>
              <button
                type="button"
                onClick={onCancel}
                className="rounded-md p-1 text-[#70777D] hover:bg-[#FAF8F4] hover:text-[#20262B]"
                aria-label="Close dialog"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="px-5 py-4 text-sm text-[#20262B] leading-relaxed">{message}</div>
            <div className="flex items-center justify-end gap-2 border-t border-[#E9E3D9] bg-[#FAF8F4] px-5 py-3">
              <button
                type="button"
                onClick={onCancel}
                className="rounded-lg border border-[#E9E3D9] bg-white px-4 py-2 text-xs font-semibold text-[#20262B] hover:bg-[#FAF8F4]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={onConfirm}
                className={`rounded-lg px-4 py-2 text-xs font-semibold text-white transition-colors ${
                  danger
                    ? 'bg-[#B7410E] hover:bg-[#BE5103]'
                    : 'bg-[#069494] hover:bg-[#057d7d]'
                }`}
              >
                {confirmLabel}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
