import React, { useState } from 'react';
import { BookOpen, CheckCircle2, Plus } from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { StatusBadge } from '../../components/common/StatusBadge';
import { usePlatform } from '../../context/PlatformContext';

export function FacultySubjects() {
  const { subjects, sessions, submitBackendAction } = usePlatform();
  const [showForm, setShowForm] = useState(false);
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [feedback, setFeedback] = useState('');

  const handleCreate = (e) => {
    e.preventDefault();
    if (!code.trim() || !name.trim()) return;
    const res = submitBackendAction({
      resource: 'subjects',
      method: 'POST',
      payload: {
        code: code.trim().toUpperCase(),
        name: name.trim(),
        description: description.trim(),
      },
    });
    setFeedback(res.message);
    setShowForm(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Curriculum Catalog"
        title="Manage Subjects"
        description="View assigned EEE courses and prepare new subjects for department expansion."
        actions={
          <button
            type="button"
            onClick={() => setShowForm((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#BE5103] px-4 py-2 text-xs font-semibold text-white hover:bg-[#B7410E]"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Subject
          </button>
        }
      />

      {feedback && (
        <div className="flex items-start gap-2 rounded-xl border border-[#069494]/30 bg-[#E6F4F2] px-4 py-3 text-xs font-medium text-[#20262B]">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#069494]" />
          <span>{feedback}</span>
        </div>
      )}

      {showForm && (
        <form
          onSubmit={handleCreate}
          className="rounded-2xl border border-[#E9E3D9] bg-white p-5 space-y-4"
        >
          <h2 className="text-sm font-bold text-[#20262B]">Prepare New Subject</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-[#20262B]">Subject Code</label>
              <input
                type="text"
                required
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="e.g. ECA-II"
                className="mt-1.5 w-full rounded-lg border border-[#E9E3D9] px-3 py-2 text-xs"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#20262B]">Subject Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter subject title"
                className="mt-1.5 w-full rounded-lg border border-[#E9E3D9] px-3 py-2 text-xs"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#20262B]">Description</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief syllabus summary..."
              className="mt-1.5 w-full rounded-lg border border-[#E9E3D9] px-3 py-2 text-xs"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-lg border border-[#E9E3D9] px-3.5 py-1.5 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#069494] px-4 py-1.5 text-xs font-semibold text-white"
            >
              Validate Subject
            </button>
          </div>
        </form>
      )}

      <div className="overflow-hidden rounded-xl border border-[#E9E3D9] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#E9E3D9] bg-[#FAF8F4] text-[11px] font-bold uppercase text-[#70777D]">
                <th className="py-3 pl-4 pr-3">Code</th>
                <th className="py-3 px-3">Subject</th>
                <th className="py-3 px-3">Sessions</th>
                <th className="py-3 pl-3 pr-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E9E3D9]">
              {subjects.map((sub) => (
                <tr key={sub.id} className="hover:bg-[#FAF8F4]/70">
                  <td className="py-3.5 pl-4 pr-3 font-mono font-bold text-[#BE5103]">
                    {sub.code}
                  </td>
                  <td className="py-3.5 px-3">
                    <div className="flex items-center gap-2 font-bold text-[#20262B]">
                      <BookOpen className="h-3.5 w-3.5 text-[#069494]" />
                      {sub.name}
                    </div>
                    <p className="mt-0.5 text-[11px] text-[#70777D]">{sub.department}</p>
                  </td>
                  <td className="py-3.5 px-3 tabular-nums font-medium">
                    {sessions.filter((s) => s.subjectId === sub.id).length}
                  </td>
                  <td className="py-3.5 pl-3 pr-4">
                    <StatusBadge label={sub.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
