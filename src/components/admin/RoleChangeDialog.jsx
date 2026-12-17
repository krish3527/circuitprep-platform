import React, { useEffect, useState } from 'react';
import { AlertTriangle, X } from 'lucide-react';

export function RoleChangeDialog({ user, open, onClose, onConfirmRoleChange }) {
  const [nextRole, setNextRole] = useState('student');
  const [confirmStep, setConfirmStep] = useState(false);

  useEffect(() => {
    if (user) {
      setNextRole(user.role || 'student');
      setConfirmStep(false);
    }
  }, [user]);

  if (!open || !user) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#20262B]/55 p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-md border border-[#E9E3D9] bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-[#E9E3D9] bg-[#FAF8F4] px-5 py-3.5">
          <h3 className="text-sm font-bold text-[#20262B]">Change User Role</h3>
          <button type="button" onClick={onClose} aria-label="Close dialog">
            <X className="h-4 w-4 text-[#70777D]" />
          </button>
        </div>

        <div className="p-5 space-y-4 text-xs">
          <div>
            <p className="text-[#70777D]">Account</p>
            <p className="mt-0.5 text-sm font-bold text-[#20262B]">{user.name}</p>
            <p className="text-[#70777D]">{user.email}</p>
          </div>

          <div>
            <span className="block font-semibold text-[#20262B] mb-2">Select New Role</span>
            <div className="grid grid-cols-3 gap-2">
              {['student', 'faculty', 'admin'].map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => {
                    setNextRole(r);
                    setConfirmStep(false);
                  }}
                  className={`rounded-md border py-2 font-semibold capitalize ${
                    nextRole === r
                      ? 'border-[#BE5103] bg-[#FFF4D8] text-[#BE5103]'
                      : 'border-[#E9E3D9] bg-white text-[#70777D] hover:text-[#20262B]'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          {confirmStep && (
            <div className="flex items-start gap-2 rounded-md border border-[#B7410E]/35 bg-[#FFF4D8] p-3 text-[#B7410E]">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                Confirm changing <strong>{user.name}</strong> from{' '}
                <strong className="capitalize">{user.role}</strong> to{' '}
                <strong className="capitalize">{nextRole}</strong> in temporary frontend state?
              </span>
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-[#E9E3D9] bg-[#FAF8F4] px-5 py-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-[#E9E3D9] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#20262B]"
          >
            Cancel
          </button>
          {!confirmStep ? (
            <button
              type="button"
              disabled={nextRole === user.role}
              onClick={() => setConfirmStep(true)}
              className="rounded-md bg-[#069494] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#057d7d] disabled:opacity-45"
            >
              Review Role Change
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onConfirmRoleChange(user.id, nextRole)}
              className="rounded-md bg-[#BE5103] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#B7410E]"
            >
              Confirm Role Change
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
