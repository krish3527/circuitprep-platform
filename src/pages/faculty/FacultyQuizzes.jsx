import React, { useState } from 'react';
import {
  AlertCircle,
  CalendarClock,
  CheckCircle2,
  Eye,
  Plus,
  Save,
  SlidersHorizontal,
  ShieldCheck,
  X,
} from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { StatusBadge } from '../../components/common/StatusBadge';
import { EmptyState } from '../../components/common/EmptyState';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { QuizScheduler } from '../../components/faculty/QuizScheduler';
import { AttemptSettings } from '../../components/faculty/AttemptSettings';
import { ResultReleaseSettings } from '../../components/faculty/ResultReleaseSettings';
import { usePlatform } from '../../context/PlatformContext';

const DEFAULT_QUIZ_FORM = {
  title: '',
  description: '',
  subjectId: 'sub-eca',
  sessionId: 'ses-s4-s5',
  schedulingStatus: 'scheduled',
  startDate: '',
  startTime: '09:00',
  endDate: '',
  endTime: '17:00',
  maxAttempts: 1,
  timeLimitMinutes: 30,
  allowRetake: false,
  shuffleQuestions: true,
  shuffleOptions: true,
  resultReleaseMode: 'immediate',
  releaseDate: '',
  releaseTime: '18:00',
  showCorrectAnswers: true,
  showExplanations: true,
};

export function FacultyQuizzes() {
  const { subjects, sessions, quizzes, addTempQuiz, submitBackendAction } = usePlatform();

  const [showBuilder, setShowBuilder] = useState(false);
  const [activeTab, setActiveTab] = useState('schedule'); // 'schedule' | 'attempts' | 'release'
  const [form, setForm] = useState({
    ...DEFAULT_QUIZ_FORM,
    subjectId: subjects[0]?.id || 'sub-eca',
    sessionId: sessions[0]?.id || 'ses-s4-s5',
  });

  const [errorMsg, setErrorMsg] = useState('');
  const [feedback, setFeedback] = useState('');
  const [previewOpen, setPreviewOpen] = useState(false);
  const [pendingAction, setPendingAction] = useState(null); // 'draft' | 'scheduled' | null

  const updateForm = (patch) => {
    setForm((prev) => ({ ...prev, ...patch }));
    if (errorMsg) setErrorMsg('');
  };

  const validateQuiz = (targetStatus) => {
    setErrorMsg('');
    if (!form.title.trim()) {
      setErrorMsg('Quiz title is required.');
      setActiveTab('schedule');
      return false;
    }

    if (targetStatus !== 'draft') {
      if (!form.startDate || !form.endDate) {
        setErrorMsg('Start date and end date are required to publish or schedule a quiz.');
        setActiveTab('schedule');
        return false;
      }
      const startDt = new Date(`${form.startDate}T${form.startTime || '00:00'}`);
      const endDt = new Date(`${form.endDate}T${form.endTime || '23:59'}`);
      if (endDt <= startDt) {
        setErrorMsg('Quiz end date and time must be later than the start date and time.');
        setActiveTab('schedule');
        return false;
      }
    }

    const attemptsNum = Number(form.maxAttempts);
    if (!Number.isInteger(attemptsNum) || attemptsNum < 1) {
      setErrorMsg('Maximum attempts allowed must be a whole number of at least 1.');
      setActiveTab('attempts');
      return false;
    }

    if (
      form.resultReleaseMode === 'scheduled' &&
      targetStatus !== 'draft' &&
      !form.releaseDate
    ) {
      setErrorMsg('Specify a result release date when using scheduled result release.');
      setActiveTab('release');
      return false;
    }

    return true;
  };

  const handleRequestAction = (targetStatus) => {
    if (!validateQuiz(targetStatus)) return;
    setPendingAction(targetStatus);
  };

  const confirmAction = () => {
    const finalStatus =
      pendingAction === 'draft'
        ? 'draft'
        : form.schedulingStatus === 'draft'
        ? 'scheduled'
        : form.schedulingStatus;

    const record = {
      ...form,
      title: form.title.trim(),
      description: form.description.trim(),
      maxAttempts: Number(form.maxAttempts),
      timeLimitMinutes: Number(form.timeLimitMinutes),
      schedulingStatus: finalStatus,
    };

    addTempQuiz(record);
    const res = submitBackendAction({
      resource: 'quizzes',
      method: 'POST',
      payload: record,
    });
    setPendingAction(null);
    setShowBuilder(false);
    setFeedback(
      `Quiz "${record.title}" (${finalStatus}) added to temporary frontend state. ${res.message}`
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Assessment Configuration"
        title="Quiz Scheduling & Rules"
        description="Configure availability windows, attempt limits, shuffling rules, and result release policies."
        actions={
          <button
            type="button"
            onClick={() => {
              setForm({
                ...DEFAULT_QUIZ_FORM,
                subjectId: subjects[0]?.id || 'sub-eca',
                sessionId: sessions[0]?.id || 'ses-s4-s5',
              });
              setErrorMsg('');
              setShowBuilder((v) => !v);
            }}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#BE5103] px-4 py-2 text-xs font-semibold text-white hover:bg-[#B7410E]"
          >
            <Plus className="h-3.5 w-3.5" />
            {showBuilder ? 'Close Quiz Configurator' : 'Configure New Quiz'}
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

      {showBuilder && (
        <div className="border border-[#E9E3D9] bg-white">
          {/* Section Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E9E3D9] bg-[#FAF8F4] px-5 py-3">
            <div className="flex flex-wrap gap-1.5">
              {[
                { key: 'schedule', label: '1. Scheduling', icon: CalendarClock },
                { key: 'attempts', label: '2. Attempt Settings', icon: SlidersHorizontal },
                { key: 'release', label: '3. Result Release Rules', icon: ShieldCheck },
              ].map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setActiveTab(t.key)}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                    activeTab === t.key
                      ? 'bg-[#20262B] text-white'
                      : 'border border-[#E9E3D9] bg-white text-[#70777D] hover:text-[#20262B]'
                  }`}
                >
                  <t.icon className="h-3.5 w-3.5" />
                  {t.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setPreviewOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#E9E3D9] bg-white px-3 py-1.5 text-xs font-semibold text-[#20262B] hover:border-[#069494]"
            >
              <Eye className="h-3.5 w-3.5 text-[#069494]" />
              Preview Quiz
            </button>
          </div>

          <div className="p-6 space-y-5">
            {errorMsg && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-md border border-[#B7410E]/35 bg-[#FFF4D8] px-4 py-3 text-xs font-semibold text-[#B7410E]"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {activeTab === 'schedule' && (
              <QuizScheduler
                form={form}
                onChange={updateForm}
                subjects={subjects}
                sessions={sessions}
              />
            )}
            {activeTab === 'attempts' && (
              <AttemptSettings form={form} onChange={updateForm} />
            )}
            {activeTab === 'release' && (
              <ResultReleaseSettings form={form} onChange={updateForm} />
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E9E3D9] pt-4">
              <span className="text-[11px] text-[#70777D]">
                Frontend configuration only; schedule enforcement runs on the backend.
              </span>
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => handleRequestAction('draft')}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#E9E3D9] bg-[#FAF8F4] px-4 py-2 text-xs font-semibold text-[#20262B]"
                >
                  <Save className="h-3.5 w-3.5" />
                  Save Draft
                </button>
                <button
                  type="button"
                  onClick={() => handleRequestAction('scheduled')}
                  className="inline-flex items-center gap-1.5 rounded-md bg-[#BE5103] px-4 py-2 text-xs font-semibold text-white hover:bg-[#B7410E]"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Publish / Schedule Quiz
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Configured Quizzes Table or Empty State */}
      {quizzes.length === 0 ? (
        <EmptyState
          preset="no-assessments"
          action={
            !showBuilder && (
              <button
                type="button"
                onClick={() => setShowBuilder(true)}
                className="inline-flex items-center gap-1.5 rounded-md bg-[#069494] px-4 py-2 text-xs font-semibold text-white hover:bg-[#057d7d]"
              >
                <Plus className="h-3.5 w-3.5" />
                Configure First Quiz
              </button>
            )
          }
        />
      ) : (
        <div className="overflow-hidden border border-[#E9E3D9] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#E9E3D9] bg-[#FAF8F4] text-[11px] font-bold uppercase text-[#70777D]">
                  <th className="py-3 pl-4 pr-3">Quiz Title</th>
                  <th className="py-3 px-3">Session</th>
                  <th className="py-3 px-3">Window</th>
                  <th className="py-3 px-3">Rules</th>
                  <th className="py-3 px-3">Results</th>
                  <th className="py-3 pl-3 pr-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E9E3D9]">
                {quizzes.map((qz) => {
                  const ses = sessions.find((s) => s.id === qz.sessionId);
                  return (
                    <tr key={qz.id}>
                      <td className="py-3.5 pl-4 pr-3 font-bold text-[#20262B]">{qz.title}</td>
                      <td className="py-3.5 px-3 font-mono text-[#069494]">
                        {ses?.code || '—'}
                      </td>
                      <td className="py-3.5 px-3 tabular-nums text-[#70777D]">
                        {qz.startDate ? `${qz.startDate} ${qz.startTime}` : 'Unscheduled'} →{' '}
                        {qz.endDate ? `${qz.endDate} ${qz.endTime}` : '—'}
                      </td>
                      <td className="py-3.5 px-3 tabular-nums">
                        {qz.timeLimitMinutes}m · Max {qz.maxAttempts} attempt(s)
                      </td>
                      <td className="py-3.5 px-3 capitalize">{qz.resultReleaseMode}</td>
                      <td className="py-3.5 pl-3 pr-4">
                        <StatusBadge
                          label={qz.schedulingStatus}
                          variant={
                            qz.schedulingStatus === 'scheduled' ||
                            qz.schedulingStatus === 'active'
                              ? 'published'
                              : 'draft'
                          }
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Preview Quiz Modal */}
      {previewOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#20262B]/55 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg border border-[#E9E3D9] bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-[#E9E3D9] bg-[#FAF8F4] px-5 py-3.5">
              <h3 className="text-sm font-bold text-[#20262B]">Quiz Rules Preview</h3>
              <button
                type="button"
                onClick={() => setPreviewOpen(false)}
                aria-label="Close quiz preview"
              >
                <X className="h-4 w-4 text-[#70777D]" />
              </button>
            </div>
            <div className="p-5 space-y-3 text-xs">
              <div className="text-base font-bold text-[#20262B]">
                {form.title || 'Untitled Quiz'}
              </div>
              <p className="text-[#70777D]">{form.description || 'No description provided.'}</p>
              <dl className="divide-y divide-[#E9E3D9] border border-[#E9E3D9]">
                <div className="flex justify-between px-3 py-2">
                  <dt className="text-[#70777D]">Availability Window</dt>
                  <dd className="font-medium text-[#20262B]">
                    {form.startDate || 'TBD'} {form.startTime} — {form.endDate || 'TBD'}{' '}
                    {form.endTime}
                  </dd>
                </div>
                <div className="flex justify-between px-3 py-2">
                  <dt className="text-[#70777D]">Time Limit &amp; Attempts</dt>
                  <dd className="font-medium text-[#20262B]">
                    {form.timeLimitMinutes} mins · Max {form.maxAttempts} · Retakes:{' '}
                    {form.allowRetake ? 'Yes' : 'No'}
                  </dd>
                </div>
                <div className="flex justify-between px-3 py-2">
                  <dt className="text-[#70777D]">Shuffling</dt>
                  <dd className="font-medium text-[#20262B]">
                    Questions: {form.shuffleQuestions ? 'Yes' : 'No'} · Options:{' '}
                    {form.shuffleOptions ? 'Yes' : 'No'}
                  </dd>
                </div>
                <div className="flex justify-between px-3 py-2">
                  <dt className="text-[#70777D]">Result Release</dt>
                  <dd className="font-medium capitalize text-[#069494]">
                    {form.resultReleaseMode}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(pendingAction)}
        title={
          pendingAction === 'draft'
            ? 'Save Quiz Draft in Temporary State?'
            : 'Schedule Quiz in Temporary State?'
        }
        message={`Apply configuration for "${form.title}" in temporary frontend state? Connect the backend API to persist scheduling.`}
        confirmLabel={pendingAction === 'draft' ? 'Save Draft' : 'Schedule Quiz'}
        onCancel={() => setPendingAction(null)}
        onConfirm={confirmAction}
      />
    </div>
  );
}
