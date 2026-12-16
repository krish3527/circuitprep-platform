import React, { useMemo, useState } from 'react';
import { Edit3, Plus, Search, UserCheck, UserX, X } from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { StatusBadge } from '../../components/common/StatusBadge';
import { EmptyState } from '../../components/common/EmptyState';
import { usePlatform } from '../../context/PlatformContext';
import { validateSrmEmail } from '../../utils/validation';

export function AdminUsers({ lockedRole = null, pageTitle = 'User Management' }) {
  const { users, addUser, updateUser } = usePlatform();
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState(lockedRole || 'all');
  const [statusFilter, setStatusFilter] = useState('all');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState(lockedRole || 'student');
  const [department, setDepartment] = useState('Department of EEE');
  const [identifier, setIdentifier] = useState('');
  const [formError, setFormError] = useState('');

  const effectiveRoleFilter = lockedRole || roleFilter;

  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      if (effectiveRoleFilter !== 'all' && u.role !== effectiveRoleFilter) return false;
      if (statusFilter !== 'all' && u.status !== statusFilter) return false;
      if (
        search &&
        !`${u.name} ${u.email} ${u.regNumber || ''} ${u.employeeId || ''}`
          .toLowerCase()
          .includes(search.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [users, effectiveRoleFilter, statusFilter, search]);

  const openAdd = () => {
    setEditingUser(null);
    setName('');
    setEmail('');
    setRole(lockedRole || 'student');
    setDepartment('Department of EEE');
    setIdentifier('');
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (u) => {
    setEditingUser(u);
    setName(u.name);
    setEmail(u.email);
    setRole(u.role);
    setDepartment(u.department || 'Department of EEE');
    setIdentifier(u.regNumber || u.employeeId || '');
    setFormError('');
    setModalOpen(true);
  };

  const handleSubmit = (e) => {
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

    const payload = {
      name: name.trim(),
      email: emailCheck.normalized,
      role,
      department: department.trim(),
      ...(role === 'student'
        ? { regNumber: identifier.trim() }
        : { employeeId: identifier.trim() }),
    };

    if (editingUser) {
      updateUser(editingUser.id, payload);
    } else {
      addUser(payload);
    }
    setModalOpen(false);
  };

  return (
    <div>
      <PageHeader
        title={pageTitle}
        description="Search university accounts, onboard students or faculty members, edit details, and control account activation."
        actions={
          <button
            type="button"
            onClick={openAdd}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#16866A] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#126D56]"
          >
            <Plus className="h-3.5 w-3.5" />
            Add {lockedRole === 'faculty' ? 'Faculty' : lockedRole === 'student' ? 'Student' : 'User'}
          </button>
        }
      />

      <div className="mb-5 grid grid-cols-1 gap-3 rounded-lg border border-[#E5E9EF] bg-white p-3.5 sm:grid-cols-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#687586]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email, or ID..."
            className="w-full rounded-md border border-[#E5E9EF] bg-[#F7F8FA] py-1.5 pl-8 pr-3 text-xs text-[#14283F]"
          />
        </div>

        {!lockedRole && (
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="rounded-md border border-[#E5E9EF] bg-[#F7F8FA] px-2.5 py-1.5 text-xs text-[#14283F]"
          >
            <option value="all">All Roles</option>
            <option value="student">Students</option>
            <option value="faculty">Faculty</option>
            <option value="admin">Admins</option>
          </select>
        )}

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-md border border-[#E5E9EF] bg-[#F7F8FA] px-2.5 py-1.5 text-xs text-[#14283F]"
        >
          <option value="all">All Account Statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      {filteredUsers.length === 0 ? (
        <EmptyState
          icon={Search}
          title={users.length === 0 ? 'No users registered yet.' : 'No matching users'}
          description={
            users.length === 0
              ? 'Registered student, faculty, and administrator accounts will appear here.'
              : 'Try clearing the search query or changing the role/status filter.'
          }
        />
      ) : (
        <div className="overflow-hidden rounded-lg border border-[#E5E9EF] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#E5E9EF] bg-[#F7F8FA] text-[11px] font-semibold uppercase text-[#687586]">
                  <th className="py-2.5 pl-4 pr-3">User</th>
                  <th className="py-2.5 px-3">Role</th>
                  <th className="py-2.5 px-3 hidden md:table-cell">ID / Reg No.</th>
                  <th className="py-2.5 px-3 hidden lg:table-cell">Department</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3 hidden sm:table-cell">Last Login</th>
                  <th className="py-2.5 pl-3 pr-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E9EF]">
                {filteredUsers.map((u) => (
                  <tr key={u.id} className="hover:bg-[#F7F8FA]/70">
                    <td className="py-3 pl-4 pr-3">
                      <div className="font-semibold text-[#14283F]">{u.name}</div>
                      <div className="text-[11px] text-[#687586]">{u.email}</div>
                    </td>
                    <td className="py-3 px-3 capitalize font-medium text-[#24364B]">
                      {u.role}
                    </td>
                    <td className="py-3 px-3 hidden md:table-cell font-mono text-[#24364B]">
                      {u.regNumber || u.employeeId || '—'}
                    </td>
                    <td className="py-3 px-3 hidden lg:table-cell text-[#687586]">
                      {u.department}
                    </td>
                    <td className="py-3 px-3">
                      <StatusBadge label={u.status} />
                    </td>
                    <td className="py-3 px-3 hidden sm:table-cell font-mono text-[11px] text-[#687586]">
                      {u.lastLogin || 'Never'}
                    </td>
                    <td className="py-3 pl-3 pr-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(u)}
                          className="rounded border border-[#E5E9EF] p-1.5 text-[#24364B] hover:bg-[#F7F8FA]"
                          title="Edit user"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            updateUser(u.id, {
                              status: u.status === 'active' ? 'inactive' : 'active',
                            })
                          }
                          className={`inline-flex items-center gap-1 rounded border px-2 py-1 text-[11px] font-medium ${
                            u.status === 'active'
                              ? 'border-[#E5E9EF] text-[#687586] hover:text-red-700'
                              : 'border-[#16866A]/30 bg-[#EEF7F4] text-[#126D56]'
                          }`}
                        >
                          {u.status === 'active' ? (
                            <>
                              <UserX className="h-3 w-3" /> Deactivate
                            </>
                          ) : (
                            <>
                              <UserCheck className="h-3 w-3" /> Activate
                            </>
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add / Edit User Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#14283F]/50 p-4"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleSubmit}
            className="w-full max-w-md rounded-lg border border-[#E5E9EF] bg-white shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-[#E5E9EF] px-5 py-3.5">
              <h3 className="text-sm font-semibold text-[#14283F]">
                {editingUser ? `Edit User — ${editingUser.name}` : 'Add University Account'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-[#687586] hover:text-[#14283F]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-5 space-y-3.5 text-xs">
              {formError && (
                <div className="rounded border border-red-200 bg-red-50 px-3 py-2 text-red-800">
                  {formError}
                </div>
              )}

              <div>
                <label className="block font-medium text-[#24364B]">Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1 w-full rounded-md border border-[#E5E9EF] px-3 py-2"
                />
              </div>

              <div>
                <label className="block font-medium text-[#24364B]">
                  Official SRM Email (@srmist.edu.in)
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="user@srmist.edu.in"
                  className="mt-1 w-full rounded-md border border-[#E5E9EF] px-3 py-2"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-[#24364B]">Role</label>
                  <select
                    value={role}
                    disabled={Boolean(lockedRole)}
                    onChange={(e) => setRole(e.target.value)}
                    className="mt-1 w-full rounded-md border border-[#E5E9EF] px-3 py-2"
                  >
                    <option value="student">Student</option>
                    <option value="faculty">Faculty</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
                <div>
                  <label className="block font-medium text-[#24364B]">
                    {role === 'student' ? 'Reg. Number' : 'Employee ID'}
                  </label>
                  <input
                    type="text"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder={role === 'student' ? 'Enter registration no.' : 'Enter employee ID'}
                    className="mt-1 w-full rounded-md border border-[#E5E9EF] px-3 py-2 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-medium text-[#24364B]">Department</label>
                <input
                  type="text"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="mt-1 w-full rounded-md border border-[#E5E9EF] px-3 py-2"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t border-[#E5E9EF] bg-[#F7F8FA] px-5 py-3 rounded-b-lg">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-md border border-[#E5E9EF] bg-white px-3.5 py-1.5 text-xs font-medium text-[#24364B]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-md bg-[#16866A] px-4 py-1.5 text-xs font-medium text-white hover:bg-[#126D56]"
              >
                {editingUser ? 'Save Changes' : 'Create Account'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
