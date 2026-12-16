import React, { useState } from 'react';
import { Edit3, ListChecks, Plus, Save, X } from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { StatusBadge } from '../../components/common/StatusBadge';
import { EmptyState } from '../../components/common/EmptyState';
import { usePlatform } from '../../context/PlatformContext';

export function FacultyActivitiesManager() {
  const { subjects, sessions, activities, questions, addActivity, updateActivity } =
    usePlatform();
  const [filterSession, setFilterSession] = useState('all');
  const [editingActivity, setEditingActivity] = useState(null);
  const [creatingNew, setCreatingNew] = useState(false);

  // Shared editor state
  const [formState, setFormState] = useState({
    subjectId: subjects[0]?.id || 'sub-eca',
    sessionId: sessions[0]?.id || 'ses-s4-s5',
    code: '',
    title: '',
    description: '',
    difficulty: 'Intermediate',
    estimatedMinutes: 30,
    conceptIntro: '',
    formulas: [{ label: '', expression: '', note: '' }],
    status: 'published',
  });

  const openCreate = () => {
    setEditingActivity(null);
    setCreatingNew(true);
    setFormState({
      subjectId: subjects[0]?.id || 'sub-eca',
      sessionId: sessions[0]?.id || 'ses-s4-s5',
      code: `ACT-${String(activities.length + 1).padStart(2, '0')}`,
      title: '',
      description: '',
      difficulty: 'Intermediate',
      estimatedMinutes: 30,
      conceptIntro: '',
      formulas: [{ label: '', expression: '', note: '' }],
      status: 'published',
    });
  };

  const openEdit = (act) => {
    setCreatingNew(false);
    setEditingActivity(act);
    setFormState({
      subjectId: act.subjectId,
      sessionId: act.sessionId,
      code: act.code,
      title: act.title,
      description: act.description,
      difficulty: act.difficulty,
      estimatedMinutes: act.estimatedMinutes || 30,
      conceptIntro: act.conceptIntro || '',
      formulas: act.formulas?.length
        ? act.formulas
        : [{ label: '', expression: '', note: '' }],
      status: act.status,
    });
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!formState.title.trim()) return;
    const cleanFormulas = formState.formulas.filter((f) => f.label.trim() && f.expression.trim());
    const payload = {
      ...formState,
      estimatedMinutes: Number(formState.estimatedMinutes) || 30,
      formulas: cleanFormulas,
    };

    if (editingActivity) {
      updateActivity(editingActivity.id, payload);
      setEditingActivity(null);
    } else {
      addActivity(payload);
      setCreatingNew(false);
    }
  };

  const visibleActivities = activities.filter((a) =>
    filterSession === 'all' ? true : a.sessionId === filterSession
  );

  return (
    <div>
      <PageHeader
        title="Manage Practical Activities"
        description="Edit existing activities, add theory notes and formulas, publish/unpublish topics, or create new practical activities beyond the initial 15."
        actions={
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#16866A] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#126D56]"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Activity
          </button>
        }
      />

      <div className="mb-5 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setFilterSession('all')}
          className={`rounded-md px-3 py-1.5 text-xs font-medium ${
            filterSession === 'all'
              ? 'bg-[#14283F] text-white'
              : 'border border-[#E5E9EF] bg-white text-[#24364B]'
          }`}
        >
          All Sessions ({activities.length})
        </button>
        {sessions.map((ses) => (
          <button
            key={ses.id}
            type="button"
            onClick={() => setFilterSession(ses.id)}
            className={`rounded-md px-3 py-1.5 text-xs font-medium ${
              filterSession === ses.id
                ? 'bg-[#16866A] text-white'
                : 'border border-[#E5E9EF] bg-white text-[#24364B]'
            }`}
          >
            {ses.code}
          </button>
        ))}
      </div>

      {/* Create / Edit Modal Drawer */}
      {(creatingNew || editingActivity) && (
        <form
          onSubmit={handleSave}
          className="mb-6 rounded-lg border border-[#16866A]/40 bg-white p-5 space-y-4 shadow-sm"
        >
          <div className="flex items-center justify-between border-b border-[#E5E9EF] pb-3">
            <h2 className="text-sm font-semibold text-[#14283F]">
              {editingActivity ? `Edit Activity ${editingActivity.code}` : 'Create New Activity'}
            </h2>
            <button
              type="button"
              onClick={() => {
                setEditingActivity(null);
                setCreatingNew(false);
              }}
              className="text-[#687586] hover:text-[#14283F]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
            <div>
              <label className="block text-xs font-medium text-[#24364B]">Practice Session</label>
              <select
                value={formState.sessionId}
                onChange={(e) => setFormState({ ...formState, sessionId: e.target.value })}
                className="mt-1 w-full rounded-md border border-[#E5E9EF] px-3 py-1.5 text-xs"
              >
                {sessions.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.code} — {s.title}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#24364B]">Activity Code</label>
              <input
                type="text"
                value={formState.code}
                onChange={(e) => setFormState({ ...formState, code: e.target.value })}
                className="mt-1 w-full rounded-md border border-[#E5E9EF] px-3 py-1.5 text-xs font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#24364B]">Difficulty</label>
              <select
                value={formState.difficulty}
                onChange={(e) => setFormState({ ...formState, difficulty: e.target.value })}
                className="mt-1 w-full rounded-md border border-[#E5E9EF] px-3 py-1.5 text-xs"
              >
                <option value="Foundational">Foundational</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Applied">Applied</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#24364B]">Status</label>
              <select
                value={formState.status}
                onChange={(e) => setFormState({ ...formState, status: e.target.value })}
                className="mt-1 w-full rounded-md border border-[#E5E9EF] px-3 py-1.5 text-xs"
              >
                <option value="published">Published</option>
                <option value="draft">Draft</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#24364B]">Activity Title</label>
            <input
              type="text"
              required
              value={formState.title}
              onChange={(e) => setFormState({ ...formState, title: e.target.value })}
              className="mt-1 w-full rounded-md border border-[#E5E9EF] px-3 py-2 text-xs"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-[#24364B]">Short Description</label>
              <textarea
                rows={3}
                value={formState.description}
                onChange={(e) => setFormState({ ...formState, description: e.target.value })}
                className="mt-1 w-full rounded-md border border-[#E5E9EF] p-2.5 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#24364B]">
                Concept Introduction / Theory Notes
              </label>
              <textarea
                rows={3}
                value={formState.conceptIntro}
                onChange={(e) => setFormState({ ...formState, conceptIntro: e.target.value })}
                className="mt-1 w-full rounded-md border border-[#E5E9EF] p-2.5 text-xs"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label className="block text-xs font-medium text-[#24364B]">Key Formulas</label>
              <button
                type="button"
                onClick={() =>
                  setFormState({
                    ...formState,
                    formulas: [...formState.formulas, { label: '', expression: '', note: '' }],
                  })
                }
                className="text-xs font-medium text-[#16866A] hover:underline"
              >
                + Add Formula
              </button>
            </div>
            <div className="mt-2 space-y-2">
              {formState.formulas.map((f, idx) => (
                <div key={idx} className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  <input
                    type="text"
                    placeholder="Formula Name"
                    value={f.label}
                    onChange={(e) => {
                      const next = [...formState.formulas];
                      next[idx] = { ...next[idx], label: e.target.value };
                      setFormState({ ...formState, formulas: next });
                    }}
                    className="rounded-md border border-[#E5E9EF] px-2.5 py-1.5 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Expression (e.g. V = I * R)"
                    value={f.expression}
                    onChange={(e) => {
                      const next = [...formState.formulas];
                      next[idx] = { ...next[idx], expression: e.target.value };
                      setFormState({ ...formState, formulas: next });
                    }}
                    className="rounded-md border border-[#E5E9EF] px-2.5 py-1.5 font-mono text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Note"
                    value={f.note}
                    onChange={(e) => {
                      const next = [...formState.formulas];
                      next[idx] = { ...next[idx], note: e.target.value };
                      setFormState({ ...formState, formulas: next });
                    }}
                    className="rounded-md border border-[#E5E9EF] px-2.5 py-1.5 text-xs"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-[#E5E9EF]">
            <button
              type="button"
              onClick={() => {
                setEditingActivity(null);
                setCreatingNew(false);
              }}
              className="rounded-md border border-[#E5E9EF] px-3.5 py-1.5 text-xs font-medium text-[#24364B]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-md bg-[#16866A] px-4 py-1.5 text-xs font-medium text-white hover:bg-[#126D56]"
            >
              <Save className="h-3.5 w-3.5" />
              Save Activity
            </button>
          </div>
        </form>
      )}

      {visibleActivities.length === 0 ? (
        <EmptyState
          icon={ListChecks}
          title="Create your first practice activity."
          description="Add practical activities under session blocks S4–S5, S9–S10, S14–S15, or create new blocks."
          action={
            <button
              type="button"
              onClick={openCreate}
              className="rounded-md bg-[#16866A] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#126D56]"
            >
              Add Activity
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
                  <th className="py-2.5 px-3">Activity</th>
                  <th className="py-2.5 px-3">Session</th>
                  <th className="py-2.5 px-3">Questions</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 pl-3 pr-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E9EF]">
                {visibleActivities.map((act) => {
                  const ses = sessions.find((s) => s.id === act.sessionId);
                  const qCount = questions.filter((q) => q.activityId === act.id).length;
                  return (
                    <tr key={act.id} className="hover:bg-[#F7F8FA]/70">
                      <td className="py-3 pl-4 pr-3 font-mono font-semibold text-[#16866A] whitespace-nowrap">
                        {act.code}
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-semibold text-[#14283F]">{act.title}</div>
                        <div className="text-[11px] text-[#687586] line-clamp-1 max-w-xl">
                          {act.description}
                        </div>
                      </td>
                      <td className="py-3 px-3 font-semibold text-[#14283F] whitespace-nowrap">
                        {ses?.code}
                      </td>
                      <td className="py-3 px-3 tabular-nums">{qCount}</td>
                      <td className="py-3 px-3">
                        <StatusBadge label={act.status} />
                      </td>
                      <td className="py-3 pl-3 pr-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEdit(act)}
                            className="inline-flex items-center gap-1 rounded border border-[#E5E9EF] bg-white px-2.5 py-1 text-[11px] font-medium text-[#14283F] hover:border-[#16866A]"
                          >
                            <Edit3 className="h-3 w-3" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              updateActivity(act.id, {
                                status: act.status === 'published' ? 'draft' : 'published',
                              })
                            }
                            className="rounded border border-[#E5E9EF] bg-white px-2.5 py-1 text-[11px] font-medium text-[#14283F] hover:bg-[#F7F8FA]"
                          >
                            {act.status === 'published' ? 'Unpublish' : 'Publish'}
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
    </div>
  );
}
