import React, { useState } from 'react';
import { BookOpen, Plus } from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { StatusBadge } from '../../components/common/StatusBadge';
import { EmptyState } from '../../components/common/EmptyState';
import { usePlatform } from '../../context/PlatformContext';

export function FacultySubjects() {
  const { currentUser, subjects, sessions, activities, questions, addSubject, updateSubject } =
    usePlatform();
  const [showForm, setShowForm] = useState(false);
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [semester, setSemester] = useState('');
  const [credits, setCredits] = useState('');
  const [description, setDescription] = useState('');

  const handleCreate = (e) => {
    e.preventDefault();
    if (!code.trim() || !name.trim()) return;
    addSubject({
      code: code.trim().toUpperCase(),
      name: name.trim(),
      department: currentUser?.department || 'Department of EEE',
      semester: semester.trim() || '—',
      credits: credits.trim() || '—',
      status: 'active',
      description: description.trim(),
      coordinator: currentUser?.name || '',
    });
    setCode('');
    setName('');
    setSemester('');
    setCredits('');
    setDescription('');
    setShowForm(false);
  };

  return (
    <div>
      <PageHeader
        title="My Subjects"
        description="Manage assigned engineering subjects and expand with new courses."
        actions={
          <button
            type="button"
            onClick={() => setShowForm((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#16866A] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#126D56]"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Subject
          </button>
        }
      />

      {showForm && (
        <form
          onSubmit={handleCreate}
          className="mb-6 rounded-lg border border-[#E5E9EF] bg-white p-5 space-y-4"
        >
          <h2 className="text-sm font-semibold text-[#14283F]">Create New Subject</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
            <div>
              <label className="block text-xs font-medium text-[#14283F]">Course Code</label>
              <input
                type="text"
                required
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Course code"
                className="mt-1 w-full rounded-md border border-[#E5E9EF] px-3 py-1.5 text-xs"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#14283F]">Subject Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Subject title"
                className="mt-1 w-full rounded-md border border-[#E5E9EF] px-3 py-1.5 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#14283F]">L-T-P-C</label>
              <input
                type="text"
                value={credits}
                onChange={(e) => setCredits(e.target.value)}
                placeholder="e.g. 3-0-2-4"
                className="mt-1 w-full rounded-md border border-[#E5E9EF] px-3 py-1.5 text-xs"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-medium text-[#14283F]">Semester</label>
              <input
                type="text"
                value={semester}
                onChange={(e) => setSemester(e.target.value)}
                placeholder="e.g. Semester III"
                className="mt-1 w-full rounded-md border border-[#E5E9EF] px-3 py-1.5 text-xs"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#14283F]">Description</label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Subject description"
                className="mt-1 w-full rounded-md border border-[#E5E9EF] px-3 py-1.5 text-xs"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-md border border-[#E5E9EF] px-3 py-1.5 text-xs font-medium text-[#14283F]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-md bg-[#16866A] px-3.5 py-1.5 text-xs font-medium text-white"
            >
              Save Subject
            </button>
          </div>
        </form>
      )}

      {subjects.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No subjects available yet."
          description="Create your first subject to organize practice sessions, activities, and questions."
        />
      ) : (
        <div className="overflow-hidden rounded-lg border border-[#E5E9EF] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#E5E9EF] bg-[#F7F8FA] text-[11px] font-semibold uppercase text-[#687586]">
                  <th className="py-2.5 pl-4 pr-3">Code</th>
                  <th className="py-2.5 px-3">Subject</th>
                  <th className="py-2.5 px-3">Sessions</th>
                  <th className="py-2.5 px-3">Activities</th>
                  <th className="py-2.5 px-3">Questions</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 pl-3 pr-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E9EF]">
                {subjects.map((sub) => {
                  const sCount = sessions.filter((s) => s.subjectId === sub.id).length;
                  const aCount = activities.filter((a) => a.subjectId === sub.id).length;
                  const qCount = questions.filter((q) => q.subjectId === sub.id).length;
                  return (
                    <tr key={sub.id} className="hover:bg-[#F7F8FA]/70">
                      <td className="py-3 pl-4 pr-3 font-mono font-semibold text-[#14283F]">
                        {sub.code}
                      </td>
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-2 font-semibold text-[#14283F]">
                          <BookOpen className="h-3.5 w-3.5 text-[#16866A]" />
                          {sub.name}
                        </div>
                        <div className="text-[11px] text-[#687586]">
                          {sub.semester} · {sub.credits}
                        </div>
                      </td>
                      <td className="py-3 px-3 tabular-nums">{sCount}</td>
                      <td className="py-3 px-3 tabular-nums">{aCount}</td>
                      <td className="py-3 px-3 tabular-nums">{qCount}</td>
                      <td className="py-3 px-3">
                        <StatusBadge label={sub.status} />
                      </td>
                      <td className="py-3 pl-3 pr-4 text-right">
                        <button
                          type="button"
                          onClick={() =>
                            updateSubject(sub.id, {
                              status: sub.status === 'active' ? 'draft' : 'active',
                            })
                          }
                          className="rounded border border-[#E5E9EF] bg-white px-2.5 py-1 text-[11px] font-medium text-[#14283F] hover:border-[#16866A]"
                        >
                          {sub.status === 'active' ? 'Set Draft' : 'Activate'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
