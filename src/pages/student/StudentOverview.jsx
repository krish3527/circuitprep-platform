import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Calculator,
  ClipboardCheck,
  Cpu,
  History,
  Layers,
  Sigma,
  Zap,
} from 'lucide-react';
import { EmptyState } from '../../components/common/EmptyState';
import {
  CircuitTracePattern,
  WaveformDivider,
} from '../../components/circuit/CircuitVisuals';
import { usePlatform } from '../../context/PlatformContext';

const SESSION_ACCENTS = [
  { borderTop: 'border-t-[#BE5103]', pill: 'bg-[#FFF4D8] text-[#BE5103] border-[#BE5103]/25' },
  { borderTop: 'border-t-[#069494]', pill: 'bg-[#E6F4F2] text-[#069494] border-[#069494]/25' },
  { borderTop: 'border-t-[#FFCE1B]', pill: 'bg-[#FFF4D8] text-[#B7410E] border-[#FFCE1B]/60' },
];

export function StudentOverview() {
  const { authenticatedUser, subjects, sessions, activities, studentProgress } =
    usePlatform();

  const subject = subjects[0];
  const hasRealProgress =
    (studentProgress.completedActivityIds?.length || 0) > 0 ||
    (studentProgress.attemptedQuestionIds?.length || 0) > 0;
  const recentAttempts = studentProgress.recentAttempts || [];

  const greetingName = authenticatedUser?.name
    ? `Welcome back, ${authenticatedUser.name}`
    : 'Welcome to CircuitPrep';

  return (
    <div className="space-y-8">
      {/* Asymmetrical Engineering Welcome Banner */}
      <section className="relative overflow-hidden rounded-2xl border border-[#20262B] bg-gradient-to-br from-[#20262B] via-[#272E34] to-[#1A2025] p-6 text-white shadow-lg sm:p-8">
        <CircuitTracePattern
          tone="dark"
          className="absolute right-0 top-0 h-full w-[460px] opacity-80"
        />
        <div
          className="pointer-events-none absolute -right-12 -bottom-16 h-56 w-56 rounded-full opacity-25 blur-2xl"
          style={{ background: 'radial-gradient(circle, #BE5103 0%, transparent 70%)' }}
        />

        <div className="relative z-10 grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8 space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#FFCE1B]/35 bg-[#BE5103]/25 px-3 py-1 text-[11px] font-semibold text-[#FFF4D8]">
              <Zap className="h-3.5 w-3.5 text-[#FFCE1B]" />
              <span>EEE Department · SRM Institute of Science and Technology</span>
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              {greetingName}
            </h1>
            <p className="max-w-2xl text-sm text-white/80 leading-relaxed">
              Strengthen your command of electrical circuit theory, nodal and mesh analysis,
              theorems, and transient responses through structured practice sessions.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                to="/student/sessions"
                className="inline-flex items-center gap-2 rounded-lg bg-[#BE5103] px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition-all hover:bg-[#B7410E]"
              >
                <span>Open Practice Sessions</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                to="/student/learning"
                className="inline-flex items-center gap-2 rounded-lg border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/15"
              >
                <BookOpen className="h-3.5 w-3.5 text-[#FFCE1B]" />
                <span>My Learning</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-4">
            <div className="rounded-xl border border-white/15 bg-white/5 p-4 backdrop-blur-xs">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#FFCE1B]">
                Workspace Readiness
              </div>
              <p className="mt-1.5 text-xs text-white/80 leading-relaxed">
                {hasRealProgress
                  ? `${studentProgress.completedActivityIds.length} activities completed.`
                  : 'Connect your university session and published course content to track live scores and completion.'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Subject Section: Electric Circuit Analysis */}
      {subject && (
        <section className="rounded-2xl border border-[#E9E3D9] bg-white p-6 shadow-xs">
          <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
            <div className="lg:col-span-8 space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-md bg-[#069494] px-2.5 py-0.5 text-[11px] font-bold text-white">
                  {subject.code}
                </span>
                <span className="text-xs font-medium text-[#70777D]">
                  {subject.department}
                </span>
              </div>
              <h2 className="text-xl font-bold tracking-tight text-[#20262B]">
                {subject.name}
              </h2>
              <p className="text-sm text-[#70777D] leading-relaxed max-w-2xl">
                {subject.description}
              </p>

              {hasRealProgress && activities.length > 0 && (
                <div className="pt-2 max-w-md">
                  <div className="flex justify-between text-xs font-semibold text-[#20262B] mb-1">
                    <span>Subject Progress</span>
                    <span className="tabular-nums text-[#069494]">
                      {Math.round(
                        (studentProgress.completedActivityIds.length / activities.length) * 100
                      )}
                      %
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#FAF8F4] border border-[#E9E3D9]">
                    <div
                      className="h-full bg-[#069494] transition-all"
                      style={{
                        width: `${Math.round(
                          (studentProgress.completedActivityIds.length / activities.length) * 100
                        )}%`,
                      }}
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="lg:col-span-4 flex flex-col items-start lg:items-end gap-3">
              <div className="flex flex-wrap gap-1.5">
                {sessions.map((ses) => (
                  <Link
                    key={ses.id}
                    to={`/student/sessions?block=${ses.id}`}
                    className="rounded-md border border-[#E9E3D9] bg-[#FAF8F4] px-2.5 py-1 text-xs font-semibold text-[#20262B] hover:border-[#BE5103] hover:text-[#BE5103]"
                  >
                    {ses.code}
                  </Link>
                ))}
              </div>
              <Link
                to="/student/learning"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#069494] hover:underline"
              >
                <span>Open Subject Overview</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Three Initial Practice Sessions: S4–S5, S9–S10, S14–S15 */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#BE5103]">
              Curriculum Structure
            </p>
            <h2 className="text-lg font-bold tracking-tight text-[#20262B]">
              Practice Sessions
            </h2>
          </div>
          <Link
            to="/student/sessions"
            className="text-xs font-semibold text-[#069494] hover:underline"
          >
            View all sessions →
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {sessions.map((ses, idx) => {
            const accent = SESSION_ACCENTS[idx % SESSION_ACCENTS.length];
            const publishedActivities = activities.filter(
              (a) => a.sessionId === ses.id && a.status === 'published'
            );

            return (
              <motion.div
                key={ses.id}
                whileHover={{ y: -4 }}
                transition={{ duration: 0.18 }}
                className={`flex flex-col justify-between rounded-xl border border-[#E9E3D9] border-t-4 ${accent.borderTop} bg-white p-5 shadow-xs hover:shadow-md transition-shadow`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`rounded-md border px-2.5 py-0.5 text-xs font-bold ${accent.pill}`}
                    >
                      {ses.code}
                    </span>
                    {publishedActivities.length > 0 && (
                      <span className="text-xs font-semibold text-[#70777D] tabular-nums">
                        {publishedActivities.length} Activities
                      </span>
                    )}
                  </div>
                  <h3 className="mt-3 text-base font-bold text-[#20262B]">{ses.title}</h3>
                  <p className="mt-1.5 text-xs text-[#70777D] leading-relaxed">
                    {ses.description}
                  </p>
                </div>

                <div className="mt-5 border-t border-[#E9E3D9] pt-3.5 flex items-center justify-between">
                  <span className="text-[11px] text-[#70777D]">
                    {publishedActivities.length === 0
                      ? 'Awaiting published activities'
                      : 'Ready for practice'}
                  </span>
                  <Link
                    to={`/student/sessions?block=${ses.id}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#BE5103] hover:text-[#B7410E]"
                  >
                    <span>View Activities</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>

      <WaveformDivider />

      {/* Student Learning Tools & Empty History Split */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-3">
          <h2 className="text-sm font-bold uppercase tracking-wider text-[#70777D]">
            Study &amp; Practice Modules
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {[
              {
                to: '/student/questions',
                icon: Layers,
                title: 'Practice Questions',
                desc: 'Multi-format conceptual and circuit questions',
                tone: 'text-[#BE5103] bg-[#FFF4D8]',
              },
              {
                to: '/student/numericals',
                icon: Calculator,
                title: 'Numerical Problems',
                desc: 'Step-by-step calculations with SI units',
                tone: 'text-[#069494] bg-[#E6F4F2]',
              },
              {
                to: '/student/formulas',
                icon: Sigma,
                title: 'Formula Library',
                desc: 'Core laws, theorems, and AC equations',
                tone: 'text-[#B7410E] bg-[#FFF4D8]',
              },
              {
                to: '/student/diagrams',
                icon: Cpu,
                title: 'Circuit Diagrams',
                desc: 'Faculty-uploaded schematic exercises',
                tone: 'text-[#069494] bg-[#E6F4F2]',
              },
              {
                to: '/student/assessments',
                icon: ClipboardCheck,
                title: 'Quizzes & Assessments',
                desc: 'Timed evaluation tests and feedback',
                tone: 'text-[#BE5103] bg-[#FFF4D8]',
              },
              {
                to: '/student/progress',
                icon: BarChart3,
                title: 'My Progress',
                desc: 'Accuracy trends and topic mastery',
                tone: 'text-[#069494] bg-[#E6F4F2]',
              },
            ].map((mod) => (
              <Link
                key={mod.to}
                to={mod.to}
                className="group flex items-start gap-3 rounded-xl border border-[#E9E3D9] bg-white p-4 transition-all hover:border-[#BE5103]/45 hover:shadow-sm"
              >
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${mod.tone}`}
                >
                  <mod.icon className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-[#20262B] group-hover:text-[#BE5103]">
                    {mod.title}
                  </div>
                  <p className="mt-0.5 text-[11px] text-[#70777D]">{mod.desc}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold uppercase tracking-wider text-[#70777D]">
              Recent Learning History
            </h2>
            <Link
              to="/student/history"
              className="text-xs font-semibold text-[#069494] hover:underline"
            >
              View all
            </Link>
          </div>
          {recentAttempts.length === 0 ? (
            <EmptyState
              illustration="waveform"
              icon={History}
              title="No learning history yet"
              description="Once you complete practice questions or quizzes, your attempts and timestamps will appear here."
            />
          ) : null}
        </div>
      </div>
    </div>
  );
}
