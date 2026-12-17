import React, { useMemo, useState } from 'react';
import { CheckCircle2, ChevronLeft, ChevronRight, MoreHorizontal, Plus, Search, X } from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { EmptyState } from '../../components/common/EmptyState';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { usePlatform } from '../../context/PlatformContext';
import { validateSrmEmail } from '../../utils/validation';

const PAGE_SIZE = 10;

export function AdminUsers({ lockedRole = null, pageTitle = 'User Management' }) {
  const { users, submitBackendAction } = usePlatform();
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState(lockedRole || 'all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('name');
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState(lockedRole || 'student');
  const [department, setDepartment] = useState(
    'Department of Electrical and Electronics Engineering'
  );
  const [formError, setFormError] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [apiFeedback, setApiFeedback] = useState('');

  const effectiveRole = lockedRole || roleFilter;

  const filtered = useMemo(() => {
    const list = users.filter((u) => {
      if (effectiveRole !== 'all' && u.role !== effectiveRole) return false;
      if (statusFilter !== 'all' && u.status !== statusFilter) return false;
      if (search && !`${u.name} ${u.email}`.toLowerCase().includes(search.toLowerCase())) {
        return false;
      }
      return true;
    });
    return [...list].sort((a, b) => (a[sortBy] || '').localeCompare(b[sortBy] || ''));
  }, [users, effectiveRole, statusFilter, search, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleValidateForm = (e) => {
    e.preventDefault();
    setFormError('');
    if (!name.trim()) {
      setFormError('Full name is required.');
      return;
    }
    const emailCheck = validateSrmEmail(email);
    if (!emailCheck.valid) {
      setFormError(emailCheck.message);
      return;
    }
    setConfirmOpen(true);
  };

  const confirmCreate = () => {
    const res = submitBackendAction({
      resource: 'users',
      method: 'POST',
      payload: {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        role,
        department: department.trim(),
      },
    });
    setConfirmOpen(false);
    setModalOpen(false);
    setApiFeedback(res.message);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Directory Administration"
        title={pageTitle}
        description="Search, filter, sort, and onboard official @srmist.edu.in accounts."
        actions={
          <button
            type="button"
            onClick={() => {
              setName('');
              setEmail('');
              setRole(lockedRole || 'student');
              setFormError('');
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#BE5103] px-4 py-2 text-xs font-semibold text-white hover:bg-[#B7410E]"
          >
            <Plus className="h-3.5 w-3.5" />
            Add {lockedRole === 'faculty' ? 'Faculty' : lockedRole === 'student' ? 'Student' : 'User'}
          </button>
        }
      />

      {apiFeedback && (
        <div className="flex items-start gap-2 rounded-xl border border-[#069494]/30 bg-[#E6F4F2] px-4 py-3 text-xs font-medium text-[#20262B]">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#069494]" />
          <span>{apiFeedback}</span>
        </div>
      )}

      {/* Search, Filters, Sorting */}
      <div className="grid grid-cols-1 gap-3 rounded-xl border border-[#E9E3D9] bg-white p-3.5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#70777D]" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search name or @srmist.edu.in..."
            className="w-full rounded-lg border border-[#E9E3D9] bg-[#FAF8F4] py-1.5 pl-8.5 pr-3 text-xs"
          />
        </div>

        {!lockedRole && (
          <select
            value={roleFilter}
            onChange={(e) => {
              setRoleFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-[#E9E3D9] bg-[#FAF8F4] px-3 py-1.5 text-xs"
          >
            <option value="all">All Roles</option>
            <option value="student">Students</option>
            <option value="faculty">Faculty</option>
            <option value="admin">Admins</option>
          </select>
        )}

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="rounded-lg border border-[#E9E3D9] bg-[#FAF8F4] px-3 py-1.5 text-xs"
        >
          <option value="all">All Statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          aria-label="Sort users"
          className="rounded-lg border border-[#E9E3D9] bg-[#FAF8F4] px-3 py-1.5 text-xs"
        >
          <option value="name">Sort by Name</option>
          <option value="email">Sort by Email</option>
          <option value="role">Sort by Role</option>
        </select>
      </div>

      {/* Table + Pagination Shell */}
      <div className="overflow-hidden rounded-xl border border-[#E9E3D9] bg-white">
        {paginated.length === 0 ? (
          <div className="p-6">
            <EmptyState
              illustration="users"
              title={users.length === 0 ? 'No users registered yet' : 'No matching users'}
              description="User directory records will appear here once FastAPI & PostgreSQL authentication is connected."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#E9E3D9] bg-[#FAF8F4] text-[11px] font-bold uppercase text-[#70777D]">
                  <th className="py-3 pl-4 pr-3">Name</th>
                  <th className="py-3 px-3">Email</th>
                  <th className="py-3 px-3">Role</th>
                  <th className="py-3 pl-3 pr-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E9E3D9]">
                {paginated.map((u) => (
                  <tr key={u.id}>
                    <td className="py-3 pl-4 pr-3 font-semibold text-[#20262B]">{u.name}</td>
                    <td className="py-3 px-3">{u.email}</td>
                    <td className="py-3 px-3 capitalize">{u.role}</td>
                    <td className="py-3 pl-3 pr-4 text-right">
                      <MoreHorizontal className="inline h-4 w-4 text-[#70777D]" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex items-center justify-between border-t border-[#E9E3D9] bg-[#FAF8F4] px-4 py-2.5 text-xs text-[#70777D]">
          <span>
            Showing {filtered.length} records · Page {page} of {totalPages}
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-1 rounded-md border border-[#E9E3D9] bg-white px-2.5 py-1 font-medium text-[#20262B] disabled:opacity-45"
            >
              <ChevronLeft className="h-3.5 w-3.5" /> Prev
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex items-center gap-1 rounded-md border border-[#E9E3D9] bg-white px-2.5 py-1 font-medium text-[#20262B] disabled:opacity-45"
            >
              Next <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Add User Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#20262B]/55 p-4">
          <form
            onSubmit={handleValidateForm}
            className="w-full max-w-md rounded-2xl border border-[#E9E3D9] bg-white shadow-2xl overflow-hidden"
          >
            <div className="flex items-center justify-between border-b border-[#E9E3D9] px-5 py-4">
              <h3 className="text-sm font-bold text-[#20262B]">Onboard University User</h3>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="h-4 w-4 text-[#70777D]" />
              </button>
            </div>
            <div className="p-5 space-y-3.5 text-xs">
              {formError && (
                <div className="rounded-lg border border-[#B7410E]/30 bg-[#FFF4D8] px-3 py-2 font-semibold text-[#B7410E]">
                  {formError}
                </div>
              )}
              <div>
                <label className="block font-semibold text-[#20262B]">Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#E9E3D9] px-3 py-2"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#20262B]">
                  Official SRM Email (@srmist.edu.in)
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="user@srmist.edu.in"
                  className="mt-1 w-full rounded-lg border border-[#E9E3D9] px-3 py-2"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#20262B]">Role</label>
                <select
                  value={role}
                  disabled={Boolean(lockedRole)}
                  onChange={(e) => setRole(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#E9E3D9] px-3 py-2"
                >
                  <option value="student">Student</option>
                  <option value="faculty">Faculty</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold text-[#20262B]">Department</label>
                <input
                  type="text"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#E9E3D9] px-3 py-2"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 border-t border-[#E9E3D9] bg-[#FAF8F4] px-5 py-3">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg border border-[#E9E3D9] bg-white px-3.5 py-1.5 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-[#BE5103] px-4 py-1.5 text-xs font-semibold text-white"
              >
                Validate Account
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={confirmOpen}
        title="Confirm Account Request"
        message={`Prepare ${role} onboarding payload for ${email}?`}
        confirmLabel="Confirm"
        onCancel={() => setConfirmOpen(false)}
        onConfirm={confirmCreate}
      />
    </div>
  );
}
