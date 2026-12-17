import React, { useMemo, useState } from 'react';
import { CheckCircle2, FileSpreadsheet, Plus, Search, X } from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { EmptyState } from '../../components/common/EmptyState';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { UserManagementTable } from '../../components/admin/UserManagementTable';
import { UserEditDialog } from '../../components/admin/UserEditDialog';
import { RoleChangeDialog } from '../../components/admin/RoleChangeDialog';
import { BulkImportDialog } from '../../components/admin/BulkImportDialog';
import { usePlatform } from '../../context/PlatformContext';
import { validateSrmEmail } from '../../utils/validation';

const PAGE_SIZE = 10;

export function AdminUsers({ lockedRole = null, pageTitle = 'User Management' }) {
  const {
    users,
    submitBackendAction,
    updateTempUser,
    bulkImportTempUsers,
  } = usePlatform();

  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState(lockedRole || 'all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('name');
  const [page, setPage] = useState(1);

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState(lockedRole || 'student');
  const [department, setDepartment] = useState(
    'Department of Electrical and Electronics Engineering'
  );
  const [formError, setFormError] = useState('');
  const [confirmAddOpen, setConfirmAddOpen] = useState(false);

  const [editingUser, setEditingUser] = useState(null);
  const [roleChangeUser, setRoleChangeUser] = useState(null);
  const [statusToggleUser, setStatusToggleUser] = useState(null);
  const [bulkImportOpen, setBulkImportOpen] = useState(false);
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
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const handleValidateAdd = (e) => {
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
    setConfirmAddOpen(true);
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
    setConfirmAddOpen(false);
    setAddModalOpen(false);
    setApiFeedback(res.message);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Directory Administration"
        title={pageTitle}
        description="Search, filter, edit, manage roles, and preview CSV bulk imports for official @srmist.edu.in accounts."
        actions={
          <>
            <button
              type="button"
              onClick={() => setBulkImportOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#E9E3D9] bg-white px-3.5 py-2 text-xs font-semibold text-[#20262B] hover:border-[#069494] hover:text-[#069494]"
            >
              <FileSpreadsheet className="h-3.5 w-3.5" />
              Bulk Import Users
            </button>
            <button
              type="button"
              onClick={() => {
                setName('');
                setEmail('');
                setRole(lockedRole || 'student');
                setFormError('');
                setAddModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#BE5103] px-4 py-2 text-xs font-semibold text-white hover:bg-[#B7410E]"
            >
              <Plus className="h-3.5 w-3.5" />
              Add {lockedRole === 'faculty' ? 'Faculty' : lockedRole === 'student' ? 'Student' : 'User'}
            </button>
          </>
        }
      />

      {apiFeedback && (
        <div
          role="status"
          className="flex items-start gap-2 rounded-md border border-[#069494]/35 bg-[#E6F4F2] px-4 py-3 text-xs font-medium text-[#20262B]"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#069494]" />
          <span>{apiFeedback}</span>
        </div>
      )}

      {/* Search, Filters, Sorting */}
      <div className="grid grid-cols-1 gap-3 border border-[#E9E3D9] bg-white p-3.5 sm:grid-cols-2 lg:grid-cols-4">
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
            className="w-full rounded-md border border-[#E9E3D9] bg-[#FAF8F4] py-1.5 pl-8.5 pr-3 text-xs"
          />
        </div>

        {!lockedRole && (
          <select
            value={roleFilter}
            onChange={(e) => {
              setRoleFilter(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by role"
            className="rounded-md border border-[#E9E3D9] bg-[#FAF8F4] px-3 py-1.5 text-xs"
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
          aria-label="Filter by status"
          className="rounded-md border border-[#E9E3D9] bg-[#FAF8F4] px-3 py-1.5 text-xs"
        >
          <option value="all">All Statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          aria-label="Sort users"
          className="rounded-md border border-[#E9E3D9] bg-[#FAF8F4] px-3 py-1.5 text-xs"
        >
          <option value="name">Sort by Name</option>
          <option value="email">Sort by Email</option>
          <option value="role">Sort by Role</option>
        </select>
      </div>

      {paginated.length === 0 ? (
        <EmptyState
          preset={users.length === 0 ? 'no-users' : 'no-search'}
          action={
            users.length === 0 && (
              <button
                type="button"
                onClick={() => setBulkImportOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-md bg-[#069494] px-4 py-2 text-xs font-semibold text-white hover:bg-[#057d7d]"
              >
                <FileSpreadsheet className="h-3.5 w-3.5" />
                Preview CSV Bulk Import
              </button>
            )
          }
        />
      ) : (
        <UserManagementTable
          users={paginated}
          page={safePage}
          totalPages={totalPages}
          totalCount={filtered.length}
          onPageChange={setPage}
          onEdit={(u) => setEditingUser(u)}
          onChangeRole={(u) => setRoleChangeUser(u)}
          onToggleStatus={(u) => setStatusToggleUser(u)}
        />
      )}

      {/* Add User Request Dialog */}
      {addModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#20262B]/55 p-4">
          <form
            onSubmit={handleValidateAdd}
            className="w-full max-w-md border border-[#E9E3D9] bg-white shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-[#E9E3D9] bg-[#FAF8F4] px-5 py-4">
              <h3 className="text-sm font-bold text-[#20262B]">Onboard University User</h3>
              <button type="button" onClick={() => setAddModalOpen(false)}>
                <X className="h-4 w-4 text-[#70777D]" />
              </button>
            </div>
            <div className="p-5 space-y-3.5 text-xs">
              {formError && (
                <div className="rounded-md border border-[#B7410E]/35 bg-[#FFF4D8] px-3 py-2 font-semibold text-[#B7410E]">
                  {formError}
                </div>
              )}
              <div>
                <label className="block font-semibold text-[#20262B]">Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1 w-full rounded-md border border-[#E9E3D9] px-3 py-2"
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
                  className="mt-1 w-full rounded-md border border-[#E9E3D9] px-3 py-2"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#20262B]">Role</label>
                <select
                  value={role}
                  disabled={Boolean(lockedRole)}
                  onChange={(e) => setRole(e.target.value)}
                  className="mt-1 w-full rounded-md border border-[#E9E3D9] px-3 py-2"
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
                  className="mt-1 w-full rounded-md border border-[#E9E3D9] px-3 py-2"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 border-t border-[#E9E3D9] bg-[#FAF8F4] px-5 py-3">
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                className="rounded-md border border-[#E9E3D9] bg-white px-3.5 py-1.5 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-md bg-[#BE5103] px-4 py-1.5 text-xs font-semibold text-white"
              >
                Validate Account
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={confirmAddOpen}
        title="Confirm Account Request"
        message={`Prepare ${role} onboarding payload for ${email}? Connect the backend API to create accounts permanently.`}
        confirmLabel="Confirm"
        onCancel={() => setConfirmAddOpen(false)}
        onConfirm={confirmCreate}
      />

      <UserEditDialog
        user={editingUser}
        open={Boolean(editingUser)}
        onClose={() => setEditingUser(null)}
        onSave={(userId, updates) => {
          updateTempUser(userId, updates);
          setEditingUser(null);
          setApiFeedback(
            `Updated "${updates.name}" in temporary frontend state (connect backend API to persist).`
          );
        }}
      />

      <RoleChangeDialog
        user={roleChangeUser}
        open={Boolean(roleChangeUser)}
        onClose={() => setRoleChangeUser(null)}
        onConfirmRoleChange={(userId, nextRole) => {
          updateTempUser(userId, { role: nextRole });
          setApiFeedback(
            `Changed "${roleChangeUser.name}" role to ${nextRole} in temporary frontend state.`
          );
          setRoleChangeUser(null);
        }}
      />

      <ConfirmDialog
        open={Boolean(statusToggleUser)}
        title={
          statusToggleUser?.status === 'active'
            ? 'Deactivate User in Temporary State?'
            : 'Reactivate User in Temporary State?'
        }
        message={`${
          statusToggleUser?.status === 'active' ? 'Deactivate' : 'Reactivate'
        } "${statusToggleUser?.name}" (${statusToggleUser?.email}) in temporary frontend UI state?`}
        confirmLabel={statusToggleUser?.status === 'active' ? 'Deactivate' : 'Reactivate'}
        danger={statusToggleUser?.status === 'active'}
        onCancel={() => setStatusToggleUser(null)}
        onConfirm={() => {
          const nextStatus = statusToggleUser.status === 'active' ? 'inactive' : 'active';
          updateTempUser(statusToggleUser.id, { status: nextStatus });
          setApiFeedback(
            `Updated "${statusToggleUser.name}" account status to ${nextStatus} in temporary frontend state.`
          );
          setStatusToggleUser(null);
        }}
      />

      <BulkImportDialog
        open={bulkImportOpen}
        onClose={() => setBulkImportOpen(false)}
        onConfirmImport={(rows, filename) => {
          bulkImportTempUsers(rows);
          setBulkImportOpen(false);
          setApiFeedback(
            `Loaded ${rows.length} validated user(s) from "${filename}" into temporary frontend state (not persisted to a database).`
          );
        }}
      />
    </div>
  );
}
