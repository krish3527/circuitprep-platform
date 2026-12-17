import React, { useMemo, useState } from 'react';
import { CheckCircle2, Edit3, Eye, Plus, Trash2 } from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { StatusBadge } from '../../components/common/StatusBadge';
import { EmptyState } from '../../components/common/EmptyState';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { ActivityEditor } from '../../components/faculty/ActivityEditor';
import { ActivityDetails } from '../../components/faculty/ActivityDetails';
import { usePlatform } from '../../context/PlatformContext';

export function FacultyActivities() {
  const {
    subjects,
    sessions,
    activities,
    addTempActivity,
    updateTempActivity,
    deleteTempActivity,
  } = usePlatform();

  const [sessionFilter, setSessionFilter] = useState('all');
  const [mode, setMode] = useState('list'); // 'list' | 'create' | 'edit'
  const [editingActivity, setEditingActivity] = useState(null);
  const [viewingActivity, setViewingActivity] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [feedback, setFeedback] = useState('');

  const filtered = useMemo(() => {
    if (sessionFilter === 'all') return activities;
    return activities.filter((a) => a.sessionId === sessionFilter);
  }, [activities, sessionFilter]);

  const handleSaveTemporary = (payload) => {
    if (editingActivity) {
      updateTempActivity(editingActivity.id, payload);
      setFeedback(
        `Updated "${payload.title}" in temporary frontend state (connect backend API to persist).`
      );
    } else {
      addTempActivity(payload);
      setFeedback(
        `Added "${payload.title}" (${payload.status}) to temporary frontend state (connect backend API to persist).`
      );
    }
    setEditingActivity(null);
    setMode('list');
  };

  if (mode === 'create' || mode === 'edit') {
    return (
      <div className="space-y-4">
        <PageHeader
          eyebrow="Activity Authoring"
          title={editingActivity ? `Edit Activity ${editingActivity.code}` : 'Create Practical Activity'}
          description="Organize activity details, learning objectives, related formulas, and supporting resources within a session block."
        />
        <ActivityEditor
          subjects={subjects}
          sessions={sessions}
          initialActivity={editingActivity}
          onSaveTemporary={handleSaveTemporary}
          onCancel={() => {
            setEditingActivity(null);
            setMode('list');
          }}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Curriculum Authoring"
        title="Manage Activities"
        description="Create and organize individual practical activities inside practice session blocks S4–S5, S9–S10, and S14–S15."
        actions={
          <button
            type="button"
            onClick={() => {
              setEditingActivity(null);
              setMode('create');
            }}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#BE5103] px-4 py-2 text-xs font-semibold text-white hover:bg-[#B7410E]"
          >
            <Plus className="h-3.5 w-3.5" />
            Create Activity
          </button>
        }
      />

      {feedback && (
        <div
          role="status"
          className="flex items-start gap-2 rounded-md border border-[#069494]/35 bg-[#E6F4F2] px-4 py-3 text-xs font-medium text-[#20262B]"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#069494]" />
          <span>{feedback}</span>
        </div>
      )}

      {/* Session Block Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[#E9E3D9] pb-3">
        <button
          type="button"
          onClick={() => setSessionFilter('all')}
          className={`rounded-md px-3 py-1.5 text-xs font-semibold ${
            sessionFilter === 'all'
              ? 'bg-[#20262B] text-white'
              : 'border border-[#E9E3D9] bg-white text-[#70777D] hover:text-[#20262B]'
          }`}
        >
          All Sessions ({activities.length})
        </button>
        {sessions.map((ses) => (
          <button
            key={ses.id}
            type="button"
            onClick={() => setSessionFilter(ses.id)}
            className={`rounded-md px-3 py-1.5 text-xs font-semibold ${
              sessionFilter === ses.id
                ? 'bg-[#BE5103] text-white'
                : 'border border-[#E9E3D9] bg-white text-[#70777D] hover:text-[#20262B]'
            }`}
          >
            {ses.code}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          preset="no-activities"
          action={
            <button
              type="button"
              onClick={() => {
                setEditingActivity(null);
                setMode('create');
              }}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#BE5103] px-4 py-2 text-xs font-semibold text-white hover:bg-[#B7410E]"
            >
              <Plus className="h-3.5 w-3.5" />
              Create First Activity
            </button>
          }
        />
      ) : (
        <div className="overflow-hidden border border-[#E9E3D9] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#E9E3D9] bg-[#FAF8F4] text-[11px] font-bold uppercase text-[#70777D]">
                  <th className="py-3 pl-4 pr-3">Order</th>
                  <th className="py-3 px-3">Activity</th>
                  <th className="py-3 px-3">Session</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 pl-3 pr-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E9E3D9]">
                {filtered.map((act) => {
                  const ses = sessions.find((s) => s.id === act.sessionId);
                  return (
                    <tr key={act.id} className="hover:bg-[#FAF8F4]/70">
                      <td className="py-3.5 pl-4 pr-3 font-mono font-bold text-[#70777D]">
                        #{act.order}
                      </td>
                      <td className="py-3.5 px-3">
                        <div className="font-bold text-[#20262B]">{act.title}</div>
                        <p className="mt-0.5 text-[11px] text-[#70777D] line-clamp-1 max-w-xl">
                          {act.description}
                        </p>
                      </td>
                      <td className="py-3.5 px-3 font-mono font-semibold text-[#069494]">
                        {ses?.code || '—'}
                      </td>
                      <td className="py-3.5 px-3">
                        <StatusBadge label={act.status} />
                      </td>
                      <td className="py-3.5 pl-3 pr-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setViewingActivity(act)}
                            className="rounded border border-[#E9E3D9] p-1.5 text-[#20262B] hover:bg-[#FAF8F4]"
                            title="Inspect activity"
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingActivity(act);
                              setMode('edit');
                            }}
                            className="rounded border border-[#E9E3D9] p-1.5 text-[#20262B] hover:bg-[#FAF8F4]"
                            title="Edit activity"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(act)}
                            className="rounded border border-[#E9E3D9] p-1.5 text-[#70777D] hover:border-[#B7410E] hover:text-[#B7410E]"
                            title="Delete activity"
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

      <ActivityDetails
        activity={viewingActivity}
        session={sessions.find((s) => s.id === viewingActivity?.sessionId)}
        subject={subjects.find((s) => s.id === viewingActivity?.subjectId)}
        onClose={() => setViewingActivity(null)}
        onEdit={(act) => {
          setEditingActivity(act);
          setMode('edit');
        }}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Activity from Temporary State?"
        message={`Remove "${deleteTarget?.title}" from temporary frontend state?`}
        confirmLabel="Delete"
        danger
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          deleteTempActivity(deleteTarget.id);
          setFeedback(`Removed "${deleteTarget.title}" from temporary frontend state.`);
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}
