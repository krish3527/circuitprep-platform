import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { validateSrmEmail } from '../../utils/validation';

export function UserEditDialog({ user, open, onClose, onSave }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [department, setDepartment] = useState('');
  const [role, setRole] = useState('student');
  const [status, setStatus] = useState('active');
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setEmail(user.email || '');
      setIdentifier(user.identifier || user.regNumber || user.employeeId || '');
      setDepartment(
        user.department || 'Department of Electrical and Electronics Engineering'
      );
      setRole(user.role || 'student');
      setStatus(user.status || 'active');
      setError('');
    }
  }, [user]);

  if (!open || !user) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    if (!name.trim()) {
      setError('Full name is required.');
      return;
    }
    const emailCheck = validateSrmEmail(email);
    if (!emailCheck.valid) {
      setError(emailCheck.message);
      return;
    }
    onSave(user.id, {
      name: name.trim(),
      email: emailCheck.normalized,
      identifier: identifier.trim(),
      department: department.trim(),
      role,
      status,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#20262B]/55 p-4"
      role="dialog"
      aria-modal="true"
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md border border-[#E9E3D9] bg-white shadow-xl"
      >
        <div className="flex items-center justify-between border-b border-[#E9E3D9] bg-[#FAF8F4] px-5 py-3.5">
          <h3 className="text-sm font-bold text-[#20262B]">Edit University User</h3>
          <button type="button" onClick={onClose} aria-label="Close dialog">
            <X className="h-4 w-4 text-[#70777D]" />
          </button>
        </div>

        <div className="p-5 space-y-3.5 text-xs">
          {error && (
            <div
              role="alert"
              className="rounded-md border border-[#B7410E]/35 bg-[#FFF4D8] px-3 py-2 font-semibold text-[#B7410E]"
            >
              {error}
            </div>
          )}

          <div>
            <label htmlFor="eu-name" className="block font-semibold text-[#20262B]">
              Full Name
            </label>
            <input
              id="eu-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full rounded-md border border-[#E9E3D9] px-3 py-2"
            />
          </div>

          <div>
            <label htmlFor="eu-email" className="block font-semibold text-[#20262B]">
              Official University Email (@srmist.edu.in)
            </label>
            <input
              id="eu-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full rounded-md border border-[#E9E3D9] px-3 py-2"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="eu-id" className="block font-semibold text-[#20262B]">
                Reg. / Employee ID
              </label>
              <input
                id="eu-id"
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                className="mt-1 w-full rounded-md border border-[#E9E3D9] px-3 py-2 font-mono"
              />
            </div>

            <div>
              <label htmlFor="eu-role" className="block font-semibold text-[#20262B]">
                User Role
              </label>
              <select
                id="eu-role"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="mt-1 w-full rounded-md border border-[#E9E3D9] bg-[#FAF8F4] px-3 py-2"
              >
                <option value="student">Student</option>
                <option value="faculty">Faculty</option>
                <option value="admin">Admin</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="eu-dept" className="block font-semibold text-[#20262B]">
                Department
              </label>
              <input
                id="eu-dept"
                type="text"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="mt-1 w-full rounded-md border border-[#E9E3D9] px-3 py-2"
              />
            </div>

            <div>
              <label htmlFor="eu-status" className="block font-semibold text-[#20262B]">
                Account Status
              </label>
              <select
                id="eu-status"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="mt-1 w-full rounded-md border border-[#E9E3D9] bg-[#FAF8F4] px-3 py-2"
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-[#E9E3D9] bg-[#FAF8F4] px-5 py-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-[#E9E3D9] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#20262B]"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-md bg-[#BE5103] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#B7410E]"
          >
            Apply in UI State
          </button>
        </div>
      </form>
    </div>
  );
}
