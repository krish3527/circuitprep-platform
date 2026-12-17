import React, { useState } from 'react';
import { CheckCircle2, Layers, Plus } from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { StatusBadge } from '../../components/common/StatusBadge';
import { usePlatform } from '../../context/PlatformContext';

export function FacultySessions() {
  const { subjects, sessions, activities, submitBackendAction } = usePlatform();
  const [showForm, setShowForm] = useState(false);
  const [code, setCode] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [feedback, setFeedback] = useState('');

  const handleCreate = (e) => {
    e.preventDefault();
    if (!code.trim() || !title.trim()) return;
    const res = submitBackendAction({
      resource: 'sessions',
      method: 'POST',
      payload: {
        subject_id: subjects[0]?.id || 'sub-eca',
        code: code.trim(),
        title: title.trim(),
        description: description.trim(),
      },
    });
    setFeedback(res.message);
    setShowForm(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Syllabus Blocks"
        title="Manage Practice Sessions"
        description="Configure syllabus practice-session blocks including S4–S5, S9–S10, and S14–S15."
        actions={
          <button
            type="button"
            onClick={() => setShowForm((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#BE5103] px-4 py-2 text-xs font-semibold text-white hover:bg-[#B7410E]"
          >
            <Plus className="h-3.5 w-3.5" />
            New Practice Session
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
          <h2 className="text-sm font-bold text-[#20262B]">Prepare Practice Session Block</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-[#20262B]">Session Code</label>
              <input
                type="text"
                required
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="e.g. S19–S20"
                className="mt-1.5 w-full rounded-lg border border-[#E9E3D9] px-3 py-2 text-xs"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#20262B]">Session Title</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Session block title"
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
              placeholder="Topics covered in this session..."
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
              Validate Session
            </button>
          </div>
        </form>
      )}

      <div className="overflow-hidden rounded-xl border border-[#E9E3D9] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#E9E3D9] bg-[#FAF8F4] text-[11px] font-bold uppercase text-[#70777D]">
                <th className="py-3 pl-4 pr-3">Block</th>
                <th className="py-3 px-3">Title &amp; Scope</th>
                <th className="py-3 px-3">Activities</th>
                <th className="py-3 pl-3 pr-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E9E3D9]">
              {sessions.map((ses) => (
                <tr key={ses.id} className="hover:bg-[#FAF8F4]/70">
                  <td className="py-3.5 pl-4 pr-3 whitespace-nowrap">
                    <span className="inline-flex items-center gap-1.5 rounded-md bg-[#BE5103] px-2.5 py-0.5 font-bold text-white">
                      <Layers className="h-3 w-3 text-[#FFCE1B]" />
                      {ses.code}
                    </span>
                  </td>
                  <td className="py-3.5 px-3">
                    <div className="font-bold text-[#20262B]">{ses.title}</div>
                    <p className="mt-0.5 text-[11px] text-[#70777D]">{ses.description}</p>
                  </td>
                  <td className="py-3.5 px-3 tabular-nums">
                    {activities.filter((a) => a.sessionId === ses.id).length}
                  </td>
                  <td className="py-3.5 pl-3 pr-4">
                    <StatusBadge label={ses.status} />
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
