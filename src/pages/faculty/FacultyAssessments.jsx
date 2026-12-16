import React, { useState } from 'react';
import { ClipboardList, Plus } from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { StatusBadge } from '../../components/common/StatusBadge';
import { EmptyState } from '../../components/common/EmptyState';
import { usePlatform } from '../../context/PlatformContext';

export function FacultyAssessments() {
  const { subjects, sessions, questions, assessments, addAssessment, updateAssessment } =
    usePlatform();
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [sessionId, setSessionId] = useState(sessions[0]?.id || 'ses-s4-s5');
  const [durationMinutes, setDurationMinutes] = useState(25);
  const [dueDate, setDueDate] = useState('2026-12-30');
  const [selectedQuestionIds, setSelectedQuestionIds] = useState([]);

  const sessionQuestions = questions.filter(
    (q) => q.sessionId === sessionId && q.status === 'published'
  );

  const toggleQ = (id) => {
    setSelectedQuestionIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleCreate = (e) => {
    e.preventDefault();
    if (!title.trim() || selectedQuestionIds.length === 0) return;
    const totalMarks = sessionQuestions
      .filter((q) => selectedQuestionIds.includes(q.id))
      .reduce((sum, q) => sum + Number(q.marks || 2), 0);

    addAssessment({
      title: title.trim(),
      subjectId: subjects[0]?.id || 'sub-eca',
      sessionId,
      durationMinutes: Number(durationMinutes) || 20,
      totalMarks,
      questionIds: selectedQuestionIds,
      status: 'published',
      dueDate,
    });

    setTitle('');
    setSelectedQuestionIds([]);
    setShowForm(false);
  };

  return (
    <div>
      <PageHeader
        title="Assessments Management"
        description="Assemble timed diagnostic quizzes and session tests from published questions."
        actions={
          <button
            type="button"
            onClick={() => setShowForm((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#16866A] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#126D56]"
          >
            <Plus className="h-3.5 w-3.5" />
            Create Assessment
          </button>
        }
      />

      {showForm && (
        <form
          onSubmit={handleCreate}
          className="mb-6 rounded-lg border border-[#E5E9EF] bg-white p-5 space-y-4"
        >
          <h2 className="text-sm font-semibold text-[#14283F]">New Timed Assessment</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#24364B]">Assessment Title</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Unit II Network Theorems Quiz"
                className="mt-1 w-full rounded-md border border-[#E5E9EF] px-3 py-1.5 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#24364B]">Session Block</label>
              <select
                value={sessionId}
                onChange={(e) => {
                  setSessionId(e.target.value);
                  setSelectedQuestionIds([]);
                }}
                className="mt-1 w-full rounded-md border border-[#E5E9EF] px-3 py-1.5 text-xs"
              >
                {sessions.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.code}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-medium text-[#24364B]">Mins</label>
                <input
                  type="number"
                  min={5}
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(e.target.value)}
                  className="mt-1 w-full rounded-md border border-[#E5E9EF] px-2.5 py-1.5 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#24364B]">Due</label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="mt-1 w-full rounded-md border border-[#E5E9EF] px-2 py-1.5 text-xs"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#24364B] mb-2">
              Select Published Questions ({selectedQuestionIds.length} selected)
            </label>
            <div className="max-h-44 overflow-y-auto divide-y divide-[#E5E9EF] rounded-md border border-[#E5E9EF]">
              {sessionQuestions.map((q) => (
                <label
                  key={q.id}
                  className="flex cursor-pointer items-center justify-between px-3 py-2 text-xs hover:bg-[#F7F8FA]"
                >
                  <div className="flex items-center gap-2.5">
                    <input
                      type="checkbox"
                      checked={selectedQuestionIds.includes(q.id)}
                      onChange={() => toggleQ(q.id)}
                      className="accent-[#16866A]"
                    />
                    <span className="font-mono font-semibold text-[#16866A]">{q.id}</span>
                    <span className="text-[#14283F]">{q.title}</span>
                  </div>
                  <span className="text-[#687586]">{q.marks}m</span>
                </label>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-md border border-[#E5E9EF] px-3 py-1.5 text-xs font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-md bg-[#16866A] px-3.5 py-1.5 text-xs font-medium text-white"
            >
              Publish Assessment
            </button>
          </div>
        </form>
      )}

      {assessments.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No assessments created yet."
          description="Create timed quizzes or diagnostic tests once questions are published."
        />
      ) : (
        <div className="overflow-hidden rounded-lg border border-[#E5E9EF] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#E5E9EF] bg-[#F7F8FA] text-[11px] font-semibold uppercase text-[#687586]">
                  <th className="py-2.5 pl-4 pr-3">Assessment Title</th>
                  <th className="py-2.5 px-3">Session</th>
                  <th className="py-2.5 px-3">Questions</th>
                  <th className="py-2.5 px-3">Duration</th>
                  <th className="py-2.5 px-3">Attempts</th>
                  <th className="py-2.5 px-3">Avg Score</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 pl-3 pr-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E9EF]">
                {assessments.map((asmt) => {
                  const ses = sessions.find((s) => s.id === asmt.sessionId);
                  return (
                    <tr key={asmt.id} className="hover:bg-[#F7F8FA]/70">
                      <td className="py-3 pl-4 pr-3 font-semibold text-[#14283F]">
                        <div className="flex items-center gap-2">
                          <ClipboardList className="h-3.5 w-3.5 text-[#16866A]" />
                          {asmt.title}
                        </div>
                      </td>
                      <td className="py-3 px-3 font-semibold text-[#14283F]">{ses?.code}</td>
                      <td className="py-3 px-3 tabular-nums">
                        {asmt.questionIds.length} ({asmt.totalMarks}m)
                      </td>
                      <td className="py-3 px-3 tabular-nums">{asmt.durationMinutes} min</td>
                      <td className="py-3 px-3 tabular-nums">{asmt.attemptsCount}</td>
                      <td className="py-3 px-3 tabular-nums font-semibold text-[#16866A]">
                        {asmt.avgScorePercent}%
                      </td>
                      <td className="py-3 px-3">
                        <StatusBadge label={asmt.status} />
                      </td>
                      <td className="py-3 pl-3 pr-4 text-right">
                        <button
                          type="button"
                          onClick={() =>
                            updateAssessment(asmt.id, {
                              status: asmt.status === 'published' ? 'draft' : 'published',
                            })
                          }
                          className="rounded border border-[#E5E9EF] bg-white px-2.5 py-1 text-[11px] font-medium text-[#14283F]"
                        >
                          {asmt.status === 'published' ? 'Unpublish' : 'Publish'}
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
