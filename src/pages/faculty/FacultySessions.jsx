import React, { useState } from 'react';
import { Layers, Plus } from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { StatusBadge } from '../../components/common/StatusBadge';
import { usePlatform } from '../../context/PlatformContext';

export function FacultySessions() {
  const { subjects, sessions, activities, addSession, updateSession } = usePlatform();
  const [showForm, setShowForm] = useState(false);
  const [subjectId, setSubjectId] = useState(subjects[0]?.id || 'sub-eca');
  const [code, setCode] = useState('');
  const [title, setTitle] = useState('');
  const [unitLabel, setUnitLabel] = useState('Unit V · Practice Block');
  const [description, setDescription] = useState('');

  const handleCreate = (e) => {
    e.preventDefault();
    if (!code.trim() || !title.trim()) return;
    addSession({
      subjectId,
      code: code.trim(),
      title: title.trim(),
      unitLabel: unitLabel.trim(),
      description: description.trim() || 'Practical learning block.',
      status: 'published',
    });
    setCode('');
    setTitle('');
    setDescription('');
    setShowForm(false);
  };

  return (
    <div>
      <PageHeader
        title="Practice Sessions"
        description="Create new syllabus practice-session blocks and organize practical curriculum units."
        actions={
          <button
            type="button"
            onClick={() => setShowForm((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#16866A] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#126D56]"
          >
            <Plus className="h-3.5 w-3.5" />
            New Practice Session
          </button>
        }
      />

      {showForm && (
        <form
          onSubmit={handleCreate}
          className="mb-6 rounded-lg border border-[#E5E9EF] bg-white p-5 space-y-4"
        >
          <h2 className="text-sm font-semibold text-[#14283F]">Create Practice Session Block</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-medium text-[#24364B]">Subject</label>
              <select
                value={subjectId}
                onChange={(e) => setSubjectId(e.target.value)}
                className="mt-1 w-full rounded-md border border-[#E5E9EF] px-3 py-1.5 text-xs"
              >
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.code} — {s.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#24364B]">Session Code</label>
              <input
                type="text"
                required
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="e.g. S19–S20"
                className="mt-1 w-full rounded-md border border-[#E5E9EF] px-3 py-1.5 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#24364B]">Unit Label</label>
              <input
                type="text"
                value={unitLabel}
                onChange={(e) => setUnitLabel(e.target.value)}
                className="mt-1 w-full rounded-md border border-[#E5E9EF] px-3 py-1.5 text-xs"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-[#24364B]">Session Title</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Two-Port Networks & Magnetically Coupled Circuits"
                className="mt-1 w-full rounded-md border border-[#E5E9EF] px-3 py-1.5 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#24364B]">Description</label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Topics covered in this session block..."
                className="mt-1 w-full rounded-md border border-[#E5E9EF] px-3 py-1.5 text-xs"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-md border border-[#E5E9EF] px-3 py-1.5 text-xs font-medium text-[#24364B]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-md bg-[#16866A] px-3.5 py-1.5 text-xs font-medium text-white"
            >
              Create Session
            </button>
          </div>
        </form>
      )}

      <div className="overflow-hidden rounded-lg border border-[#E5E9EF] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#E5E9EF] bg-[#F7F8FA] text-[11px] font-semibold uppercase text-[#687586]">
                <th className="py-2.5 pl-4 pr-3">Block</th>
                <th className="py-2.5 px-3">Title &amp; Description</th>
                <th className="py-2.5 px-3">Subject</th>
                <th className="py-2.5 px-3">Activities</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 pl-3 pr-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E9EF]">
              {sessions.map((ses) => {
                const sub = subjects.find((s) => s.id === ses.subjectId);
                const actCount = activities.filter((a) => a.sessionId === ses.id).length;
                return (
                  <tr key={ses.id} className="hover:bg-[#F7F8FA]/70">
                    <td className="py-3 pl-4 pr-3 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1 rounded bg-[#14283F] px-2 py-0.5 font-semibold text-white">
                        <Layers className="h-3 w-3" />
                        {ses.code}
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      <div className="font-semibold text-[#14283F]">{ses.title}</div>
                      <div className="text-[11px] text-[#687586]">{ses.description}</div>
                    </td>
                    <td className="py-3 px-3 font-mono text-[#24364B] whitespace-nowrap">
                      {sub?.code}
                    </td>
                    <td className="py-3 px-3 tabular-nums">{actCount}</td>
                    <td className="py-3 px-3">
                      <StatusBadge label={ses.status} />
                    </td>
                    <td className="py-3 pl-3 pr-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() =>
                          updateSession(ses.id, {
                            status: ses.status === 'published' ? 'draft' : 'published',
                          })
                        }
                        className="rounded border border-[#E5E9EF] bg-white px-2.5 py-1 text-[11px] font-medium text-[#14283F] hover:border-[#16866A]"
                      >
                        {ses.status === 'published' ? 'Unpublish' : 'Publish'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
