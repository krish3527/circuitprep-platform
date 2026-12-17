import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Edit3,
  KeyRound,
  MoreVertical,
  UserCheck,
  UserX,
} from 'lucide-react';
import { StatusBadge } from '../common/StatusBadge';

function UserRowActions({ user, onEdit, onToggleStatus, onChangeRole }) {
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState({ top: 0, right: 0 });
  const btnRef = useRef(null);
  const ref = useRef(null);

  useEffect(() => {
    const close = (e) => {
      if (
        ref.current &&
        !ref.current.contains(e.target) &&
        btnRef.current &&
        !btnRef.current.contains(e.target)
      ) {
        setOpen(false);
      }
    };
    const onWin = () => setOpen(false);
    if (open) {
      document.addEventListener('mousedown', close);
      window.addEventListener('scroll', onWin, true);
      window.addEventListener('resize', onWin);
    }
    return () => {
      document.removeEventListener('mousedown', close);
      window.removeEventListener('scroll', onWin, true);
      window.removeEventListener('resize', onWin);
    };
  }, [open]);

  const toggleMenu = () => {
    if (!open && btnRef.current) {
      const rect = btnRef.current.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      const openUpward = spaceBelow < 150 && rect.top > 150;
      setCoords({
        top: openUpward ? Math.max(8, rect.top - 140) : rect.bottom + 6,
        right: Math.max(8, window.innerWidth - rect.right),
      });
    }
    setOpen((v) => !v);
  };

  return (
    <div className="relative inline-block text-left">
      <button
        ref={btnRef}
        type="button"
        onClick={toggleMenu}
        aria-label={`Actions for ${user.name}`}
        className="rounded border border-[#E9E3D9] bg-white p-1.5 text-[#20262B] hover:bg-[#FAF8F4]"
      >
        <MoreVertical className="h-4 w-4" />
      </button>

      {open && (
        <div
          ref={ref}
          role="menu"
          style={{ position: 'fixed', top: `${coords.top}px`, right: `${coords.right}px` }}
          className="w-44 rounded-lg border border-[#E9E3D9] bg-white py-1 shadow-xl z-50"
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onEdit(user);
            }}
            className="flex w-full items-center gap-2 px-3 py-2 text-xs font-medium text-[#20262B] hover:bg-[#FAF8F4]"
          >
            <Edit3 className="h-3.5 w-3.5 text-[#069494]" />
            Edit User
          </button>

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onChangeRole(user);
            }}
            className="flex w-full items-center gap-2 px-3 py-2 text-xs font-medium text-[#20262B] hover:bg-[#FAF8F4]"
          >
            <KeyRound className="h-3.5 w-3.5 text-[#BE5103]" />
            Change Role
          </button>

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onToggleStatus(user);
            }}
            className={`flex w-full items-center gap-2 px-3 py-2 text-xs font-medium ${
              user.status === 'active'
                ? 'text-[#B7410E] hover:bg-[#FFF4D8]'
                : 'text-[#069494] hover:bg-[#E6F4F2]'
            }`}
          >
            {user.status === 'active' ? (
              <>
                <UserX className="h-3.5 w-3.5" />
                Deactivate User
              </>
            ) : (
              <>
                <UserCheck className="h-3.5 w-3.5" />
                Reactivate User
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}

export function UserManagementTable({
  users = [],
  page = 1,
  totalPages = 1,
  totalCount = 0,
  onPageChange,
  onEdit,
  onToggleStatus,
  onChangeRole,
}) {
  return (
    <div className="overflow-hidden border border-[#E9E3D9] bg-white">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-[#E9E3D9] bg-[#FAF8F4] text-[11px] font-bold uppercase text-[#70777D]">
              <th className="py-3 pl-4 pr-3">Name &amp; Email</th>
              <th className="py-3 px-3 hidden md:table-cell">Identifier</th>
              <th className="py-3 px-3 hidden lg:table-cell">Department</th>
              <th className="py-3 px-3">Role</th>
              <th className="py-3 px-3">Status</th>
              <th className="py-3 pl-3 pr-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E9E3D9]">
            {users.map((u) => (
              <tr key={u.id} className="hover:bg-[#FAF8F4]/70">
                <td className="py-3.5 pl-4 pr-3">
                  <div className="font-semibold text-[#20262B]">{u.name}</div>
                  <div className="text-[11px] text-[#70777D]">{u.email}</div>
                </td>
                <td className="py-3.5 px-3 hidden md:table-cell font-mono text-[#20262B]">
                  {u.identifier || u.regNumber || u.employeeId || '—'}
                </td>
                <td className="py-3.5 px-3 hidden lg:table-cell text-[#70777D]">
                  {u.department || '—'}
                </td>
                <td className="py-3.5 px-3 capitalize font-semibold text-[#20262B]">
                  {u.role}
                </td>
                <td className="py-3.5 px-3">
                  <StatusBadge label={u.status || 'active'} />
                </td>
                <td className="py-3.5 pl-3 pr-4 text-right whitespace-nowrap">
                  <UserRowActions
                    user={u}
                    onEdit={onEdit}
                    onToggleStatus={onToggleStatus}
                    onChangeRole={onChangeRole}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between border-t border-[#E9E3D9] bg-[#FAF8F4] px-4 py-2.5 text-xs text-[#70777D]">
        <span>
          Showing {totalCount} records · Page {page} of {totalPages}
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => onPageChange(Math.max(1, page - 1))}
            className="inline-flex items-center gap-1 rounded border border-[#E9E3D9] bg-white px-2.5 py-1 font-medium text-[#20262B] disabled:opacity-45"
          >
            <ChevronLeft className="h-3.5 w-3.5" /> Prev
          </button>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => onPageChange(Math.min(totalPages, page + 1))}
            className="inline-flex items-center gap-1 rounded border border-[#E9E3D9] bg-white px-2.5 py-1 font-medium text-[#20262B] disabled:opacity-45"
          >
            Next <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
