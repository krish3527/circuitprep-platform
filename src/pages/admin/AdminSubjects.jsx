import React, { useState } from 'react';
import { CheckCircle2, Plus, X } from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { StatusBadge } from '../../components/common/StatusBadge';
import { usePlatform } from '../../context/PlatformContext';

export function AdminSubjects() {
  const { subjects, sessions, submitBackendAction } = usePlatform();
  const [modalOpen, setModalOpen] = useState(false);
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [feedback, setFeedback] = useState('');

  const handleSave = (e) => {
    e.preventDefault();
    if (!code.trim() || !name.trim()) return;
    const res = submitBackendAction({
      resource: 'subjects',
      method: 'POST',
      payload: { code: code.trim().toUpperCase(), name: name.trim() },
    });
    setModalOpen(false);
    setFeedback(res.message);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Curriculum Governance"
        title="Subject Management"
        description="Manage institutional engineering subjects and session structures."
        actions={
          <button
            type="button"
            onClick={() => setModalOpen(true)}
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

      <div className="overflow-hidden rounded-xl border border-[#E9E3D9] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#E9E3D9] bg-[#FAF8F4] text-[11px] font-bold uppercase text-[#70777D]">
                <th className="py-3 pl-4 pr-3">Code</th>
                <th className="py-3 px-3">Subject Name</th>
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
                    <div className="font-bold text-[#20262B]">{sub.name}</div>
                    <div className="text-[11px] text-[#70777D]">{sub.department}</div>
                  </td>
                  <td className="py-3.5 px-3 tabular-nums">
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

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#20262B]/55 p-4">
          <form
            onSubmit={handleSave}
            className="w-full max-w-md rounded-2xl border border-[#E9E3D9] bg-white shadow-2xl overflow-hidden"
          >
            <div className="flex items-center justify-between border-b border-[#E9E3D9] px-5 py-4">
              <h3 className="text-sm font-bold text-[#20262B]">Prepare New Subject</h3>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="h-4 w-4 text-[#70777D]" />
              </button>
            </div>
            <div className="p-5 space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-[#20262B]">Subject Code</label>
                <input
                  type="text"
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#E9E3D9] px-3 py-2 font-mono"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#20262B]">Subject Title</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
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
                className="rounded-lg bg-[#069494] px-4 py-1.5 text-xs font-semibold text-white"
              >
                Validate Subject
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
