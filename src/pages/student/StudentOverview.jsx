import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Database,
  Layers,
  Target,
  TrendingUp,
} from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { StatCard } from '../../components/common/StatCard';
import { EmptyState } from '../../components/common/EmptyState';
import { usePlatform } from '../../context/PlatformContext';
import { formatDuration } from '../../utils/validation';

export function StudentOverview() {
  const { currentUser, subjects, sessions, activities, questions, studentProgress } =
    usePlatform();

  const publishedQuestions = questions.filter((q) => q.status === 'published');
  const attemptedCount = studentProgress.attemptedQuestionIds?.length || 0;
  const completedActivities = studentProgress.completedActivityIds || [];
  const completionPct =
    activities.length > 0
      ? Math.round((completedActivities.length / activities.length) * 100)
      : 0;

  const recentAttempts = studentProgress.recentAttempts || [];
  const avgScore =
    recentAttempts.length > 0
      ? Math.round(
          recentAttempts.reduce((acc, a) => acc + (a.accuracy || 0), 0) / recentAttempts.length
        )
      : 0;

  const activeSubject = subjects.find((s) => s.status === 'active') || subjects[0];

  return (
    <div>
      <PageHeader
        title={`Welcome${currentUser?.name ? `, ${currentUser.name}` : ''}`}
        description="Access your enrolled subjects, practice-session blocks, and personal progress."
        actions={
          <Link
            to="/student/sessions"
            className="inline-flex items-center gap-1.5 rounded-md bg-[#16866A] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#126D56]"
          >
            Go to Practice Sessions
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        }
      />

      {/* Profile & Current Subject Strip */}
      <div className="mb-6 grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lg:col-span-5 rounded-lg border border-[#E5E9EF] bg-white p-4">
          <div className="flex items-center justify-between border-b border-[#E5E9EF] pb-2.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#687586]">
              Student Profile
            </span>
            <Link to="/student/profile" className="text-xs font-medium text-[#16866A] hover:underline">
              Edit Profile
            </Link>
          </div>
          <dl className="mt-3 grid grid-cols-2 gap-y-2.5 gap-x-4 text-xs">
            <div>
              <dt className="text-[#687586]">Name</dt>
              <dd className="mt-0.5 font-medium text-[#14283F]">{currentUser?.name || '—'}</dd>
            </div>
            <div>
              <dt className="text-[#687586]">Official Email</dt>
              <dd className="mt-0.5 truncate font-medium text-[#14283F]">
                {currentUser?.email || '—'}
              </dd>
            </div>
            <div>
              <dt className="text-[#687586]">Registration No.</dt>
              <dd className="mt-0.5 font-mono font-medium text-[#14283F]">
                {currentUser?.regNumber || '—'}
              </dd>
            </div>
            <div>
              <dt className="text-[#687586]">Department</dt>
              <dd className="mt-0.5 font-medium text-[#14283F]">
                {currentUser?.department || '—'}
              </dd>
            </div>
          </dl>
        </div>

        <div className="lg:col-span-7 rounded-lg border border-[#E5E9EF] bg-white p-4 flex flex-col justify-between">
          {activeSubject ? (
            <>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#16866A]">
                    Current Subject
                  </span>
                  <h2 className="mt-1 text-base font-semibold text-[#14283F]">
                    {activeSubject.code} — {activeSubject.name}
                  </h2>
                  {activeSubject.description && (
                    <p className="mt-1 text-xs text-[#687586] max-w-xl">
                      {activeSubject.description}
                    </p>
                  )}
                </div>
                {activeSubject.credits && (
                  <span className="rounded border border-[#E5E9EF] bg-[#F7F8FA] px-2.5 py-1 text-xs font-mono font-medium text-[#14283F]">
                    L-T-P-C: {activeSubject.credits}
                  </span>
                )}
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#E5E9EF] pt-3 text-xs text-[#687586]">
                <span>Coordinator: {activeSubject.coordinator || '—'}</span>
                <Link
                  to="/student/subjects"
                  className="inline-flex items-center gap-1 font-medium text-[#14283F] hover:text-[#16866A]"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  View All Subjects
                </Link>
              </div>
            </>
          ) : (
            <EmptyState
              icon={BookOpen}
              title="No subjects available yet."
              description="Enrolled subjects will appear here once published by faculty or administrators."
            />
          )}
        </div>
      </div>

      {/* Statistics Row */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Available Questions"
          value={publishedQuestions.length}
          hint={`Across ${activities.length} activities`}
          icon={Database}
        />
        <StatCard
          label="Questions Attempted"
          value={attemptedCount}
          hint={
            publishedQuestions.length > 0
              ? `${Math.round((attemptedCount / publishedQuestions.length) * 100)}% explored`
              : 'No questions published yet'
          }
          icon={CheckCircle2}
          accent
        />
        <StatCard
          label="Average Score"
          value={recentAttempts.length > 0 ? `${avgScore}%` : '—'}
          hint={
            recentAttempts.length > 0
              ? `From ${recentAttempts.length} attempts`
              : 'No assessment attempts yet'
          }
          icon={TrendingUp}
        />
        <StatCard
          label="Practice Completion"
          value={`${completionPct}%`}
          hint={`${completedActivities.length} of ${activities.length} activities completed`}
          icon={Target}
          accent
        />
      </div>

      {/* Practice Session Blocks + Recent Attempts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-lg border border-[#E5E9EF] bg-white overflow-hidden">
          <div className="flex items-center justify-between border-b border-[#E5E9EF] bg-[#F7F8FA] px-4 py-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#14283F]">
              <Layers className="h-4 w-4 text-[#16866A]" />
              <span>Practice-Session Blocks</span>
            </div>
            <Link to="/student/sessions" className="text-xs font-medium text-[#16866A] hover:underline">
              View sessions
            </Link>
          </div>
          <div className="divide-y divide-[#E5E9EF]">
            {sessions.map((ses) => {
              const sesActs = activities.filter(
                (a) => a.sessionId === ses.id && a.status === 'published'
              );
              const doneCount = sesActs.filter((a) =>
                completedActivities.includes(a.id)
              ).length;
              const pct = sesActs.length > 0 ? Math.round((doneCount / sesActs.length) * 100) : 0;

              return (
                <div key={ses.id} className="px-4 py-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="rounded bg-[#14283F] px-2 py-0.5 text-[11px] font-semibold text-white">
                        {ses.code}
                      </span>
                      <h3 className="truncate text-sm font-semibold text-[#14283F]">
                        {ses.title}
                      </h3>
                    </div>
                    <span className="shrink-0 text-xs font-medium text-[#687586] tabular-nums">
                      {sesActs.length === 0 ? '0 activities' : `${doneCount}/${sesActs.length} done`}
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#E5E9EF]">
                    <div
                      className="h-full bg-[#16866A] transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="mt-2 flex items-center justify-between text-[11px] text-[#687586]">
                    <span>
                      {sesActs.length === 0
                        ? 'Your practice activities will appear here once published.'
                        : ses.unitLabel}
                    </span>
                    <Link
                      to={`/student/sessions?block=${ses.id}`}
                      className="font-medium text-[#16866A] hover:underline"
                    >
                      Open →
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 rounded-lg border border-[#E5E9EF] bg-white overflow-hidden">
          <div className="flex items-center justify-between border-b border-[#E5E9EF] bg-[#F7F8FA] px-4 py-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#14283F]">
              <Clock className="h-4 w-4 text-[#14283F]" />
              <span>Recent Practice &amp; Assessment Attempts</span>
            </div>
            <Link
              to="/student/performance"
              className="text-xs font-medium text-[#16866A] hover:underline"
            >
              Performance
            </Link>
          </div>
          {recentAttempts.length === 0 ? (
            <div className="p-5">
              <EmptyState
                icon={Clock}
                title="No assessment attempts yet."
                description="Completed practice sessions and timed assessments will appear here."
              />
            </div>
          ) : (
            <div className="divide-y divide-[#E5E9EF]">
              {recentAttempts.slice(0, 5).map((att) => (
                <div key={att.id} className="px-4 py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-[#14283F]">{att.title}</p>
                    <p className="mt-0.5 text-[11px] text-[#687586] tabular-nums">
                      {att.mode} Mode · {att.correct}/{att.total} correct ·{' '}
                      {formatDuration(att.timeTakenSec)}
                    </p>
                  </div>
                  <span className="shrink-0 rounded border border-[#16866A]/25 bg-[#EEF7F4] px-2 py-0.5 text-xs font-semibold text-[#16866A] tabular-nums">
                    {att.accuracy}%
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
