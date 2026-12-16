import React, { useState } from 'react';
import { Archive, BookOpen, Edit3, Plus, Trash2, X } from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { StatusBadge } from '../../components/common/StatusBadge';
import { EmptyState } from '../../components/common/EmptyState';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { usePlatform } from '../../context/PlatformContext';

export function AdminSubjects() {
  const { subjects, sessions, activities, addSubject, updateSubject, deleteSubject } =
    usePlatform();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [department, setDepartment] = useState('Electrical and Electronics Engineering');
  const [semester, setSemester] = useState('');
  const [credits, setCredits] = useState('');
  const [coordinator, setCoordinator] = useState('');
  const [status, setStatus] = useState('active');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const openAdd = () => {
    setEditing(null);
    setCode('');
    setName('');
    setDepartment('Electrical and Electronics Engineering');
    setSemester('');
    setCredits('');
    setCoordinator('');
    setStatus('active');
    setModalOpen(true);
  };

  const openEdit = (sub) => {
    setEditing(sub);
    setCode(sub.code);
    setName(sub.name);
    setDepartment(sub.department);
    setSemester(sub.semester);
    setCredits(sub.credits);
    setCoordinator(sub.coordinator);
    setStatus(sub.status);
    setModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!code.trim() || !name.trim()) return;
    const payload = {
      code: code.trim().toUpperCase(),
      name: name.trim(),
      department: department.trim(),
      semester: semester.trim(),
      credits: credits.trim(),
      coordinator: coordinator.trim(),
      status,
      description:
        editing?.description ||
        'Departmental electrical engineering coursework and structured practical modules.',
    };

    if (editing) {
      updateSubject(editing.id, payload);
    } else {
      addSubject(payload);
    }
    setModalOpen(false);
  };

  return (
    <div>
      <PageHeader
        title="Subject Management"
        description="Configure academic subjects, assign faculty coordinators, and manage subject-to-session structures."
        actions={
          <button
            type="button"
            onClick={openAdd}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#16866A] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#126D56]"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Subject
          </button>
        }
      />

      {subjects.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No subjects have been created yet."
          description="Add your first university subject to start organizing practice sessions and activities."
          action={
            <button
              type="button"
              onClick={openAdd}
              className="rounded-md bg-[#16866A] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#126D56]"
            >
              Add Subject
            </button>
          }
        />
      ) : (
        <div className="overflow-hidden rounded-lg border border-[#E5E9EF] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#E5E9EF] bg-[#F7F8FA] text-[11px] font-semibold uppercase text-[#687586]">
                  <th className="py-2.5 pl-4 pr-3">Code</th>
                  <th className="py-2.5 px-3">Subject Name</th>
                  <th className="py-2.5 px-3 hidden md:table-cell">Coordinator</th>
                  <th className="py-2.5 px-3">Sessions</th>
                  <th className="py-2.5 px-3">Activities</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 pl-3 pr-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E9EF]">
                {subjects.map((sub) => {
                  const sCount = sessions.filter((s) => s.subjectId === sub.id).length;
                  const aCount = activities.filter((a) => a.subjectId === sub.id).length;
                  return (
                    <tr key={sub.id} className="hover:bg-[#F7F8FA]/70">
                      <td className="py-3 pl-4 pr-3 font-mono font-semibold text-[#14283F]">
                        {sub.code}
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-semibold text-[#14283F]">{sub.name}</div>
                        <div className="text-[11px] text-[#687586]">
                          {sub.semester} · L-T-P-C {sub.credits}
                        </div>
                      </td>
                      <td className="py-3 px-3 hidden md:table-cell text-[#14283F]">
                        {sub.coordinator || '—'}
                      </td>
                      <td className="py-3 px-3 tabular-nums">{sCount}</td>
                      <td className="py-3 px-3 tabular-nums">{aCount}</td>
                      <td className="py-3 px-3">
                        <StatusBadge label={sub.status} />
                      </td>
                      <td className="py-3 pl-3 pr-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openEdit(sub)}
                            className="rounded border border-[#E5E9EF] p-1.5 text-[#14283F] hover:bg-[#F7F8FA]"
                            title="Edit subject"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              updateSubject(sub.id, {
                                status: sub.status === 'archived' ? 'active' : 'archived',
                              })
                            }
                            className="rounded border border-[#E5E9EF] p-1.5 text-[#687586] hover:bg-[#F7F8FA]"
                            title="Archive/Restore subject"
                          >
                            <Archive className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(sub)}
                            className="rounded border border-[#E5E9EF] p-1.5 text-[#687586] hover:border-red-200 hover:bg-red-50 hover:text-red-700"
                            title="Remove subject"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#14283F]/50 p-4">
          <form
            onSubmit={handleSave}
            className="w-full max-w-md rounded-lg border border-[#E5E9EF] bg-white shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-[#E5E9EF] px-5 py-3.5">
              <h3 className="text-sm font-semibold text-[#14283F]">
                {editing ? `Edit Subject ${editing.code}` : 'Add Academic Subject'}
              </h3>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="h-4 w-4 text-[#687586]" />
              </button>
            </div>
            <div className="p-5 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-[#24364B]">Course Code</label>
                  <input
                    type="text"
                    required
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    className="mt-1 w-full rounded-md border border-[#E5E9EF] px-3 py-2 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-medium text-[#24364B]">Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="mt-1 w-full rounded-md border border-[#E5E9EF] px-3 py-2"
                  >
                    <option value="active">Active</option>
                    <option value="draft">Draft</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block font-medium text-[#24364B]">Subject Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1 w-full rounded-md border border-[#E5E9EF] px-3 py-2"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-[#24364B]">Semester</label>
                  <input
                    type="text"
                    value={semester}
                    onChange={(e) => setSemester(e.target.value)}
                    className="mt-1 w-full rounded-md border border-[#E5E9EF] px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block font-medium text-[#24364B]">Credits</label>
                  <input
                    type="text"
                    value={credits}
                    onChange={(e) => setCredits(e.target.value)}
                    className="mt-1 w-full rounded-md border border-[#E5E9EF] px-3 py-2"
                  />
                </div>
              </div>
              <div>
                <label className="block font-medium text-[#24364B]">Coordinator</label>
                <input
                  type="text"
                  value={coordinator}
                  onChange={(e) => setCoordinator(e.target.value)}
                  className="mt-1 w-full rounded-md border border-[#E5E9EF] px-3 py-2"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 border-t border-[#E5E9EF] bg-[#F7F8FA] px-5 py-3 rounded-b-lg">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-md border border-[#E5E9EF] bg-white px-3.5 py-1.5 text-xs font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-md bg-[#16866A] px-4 py-1.5 text-xs font-medium text-white"
              >
                Save Subject
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Remove Subject?"
        message={`Remove ${deleteTarget?.code} (${deleteTarget?.name}) from the subject catalog?`}
        confirmLabel="Remove"
        danger
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          deleteSubject(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}
