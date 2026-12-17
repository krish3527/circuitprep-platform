import React from 'react';
import { Link } from 'react-router-dom';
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
} from 'lucide-react';
import { EmptyState } from '../../components/common/EmptyState';
import { SeriesRlcSchematic, WaveformDivider } from '../../components/circuit/CircuitVisuals';
import { usePlatform } from '../../context/PlatformContext';

const SESSION_RULE_COLORS = ['border-t-[#BE5103]', 'border-t-[#069494]', 'border-t-[#FFCE1B]'];

export function StudentOverview() {
  const { authenticatedUser, subjects, sessions, activities, studentProgress } =
    usePlatform();

  const subject = subjects[0];
  const hasRealProgress =
    (studentProgress.completedActivityIds?.length || 0) > 0 ||
    (studentProgress.attemptedQuestionIds?.length || 0) > 0;
  const recentAttempts = studentProgress.recentAttempts || [];

  const headingText = authenticatedUser?.name
    ? `Welcome, ${authenticatedUser.name}`
    : 'Your Electric Circuit Analysis practice workspace.';

  return (
    <div className="space-y-8">
      {/* Open Editorial Masthead (No dark gradient card, no pill badges) */}
      <section className="grid grid-cols-1 items-center gap-8 border-b border-[#E9E3D9] pb-8 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#069494]">
            Department of Electrical &amp; Electronics Engineering
          </p>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#20262B] sm:text-3xl">
            {headingText}
          </h1>
          <p className="max-w-2xl text-sm text-[#70777D] leading-relaxed">
            Practise electrical circuit concepts, work through numerical problems, and
            access faculty learning materials across sessions S4–S5, S9–S10, and S14–S15.
          </p>
          <div className="flex flex-wrap items-center gap-4 pt-2">
            <Link
              to="/student/sessions"
              className="inline-flex items-center gap-2 rounded-md bg-[#BE5103] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#B7410E]"
            >
              <span>Explore Practice Sessions</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              to="/student/learning"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#20262B] hover:text-[#BE5103]"
            >
              <BookOpen className="h-3.5 w-3.5 text-[#069494]" />
              <span>View Subject Overview</span>
            </Link>
          </div>
        </div>

        {/* Engineering Schematic Visual */}
        <div className="lg:col-span-5">
          <div className="rounded-lg border border-[#E9E3D9] bg-white px-5 py-4">
            <SeriesRlcSchematic className="w-full h-auto" />
            <div className="mt-2 flex items-center justify-between border-t border-[#E9E3D9] pt-2 text-[11px] text-[#70777D]">
              <span className="font-mono font-medium text-[#20262B]">
                Fig. 1 — Series RLC Network
              </span>
              <span>DC · Theorems · AC Resonance</span>
            </div>
          </div>
        </div>
      </section>

      {/* Subject & 3-Column Horizontal Practice-Session Strip (No nested cards) */}
      <section className="space-y-4">
        {subject && (
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#BE5103]">
                {subject.code} · Active Subject
              </span>
              <h2 className="mt-0.5 text-xl font-bold text-[#20262B]">{subject.name}</h2>
              <p className="mt-1 max-w-2xl text-xs text-[#70777D] leading-relaxed">
                {subject.description}
              </p>
            </div>
            {hasRealProgress && activities.length > 0 && (
              <div className="w-full sm:w-56">
                <div className="flex justify-between text-xs font-semibold text-[#20262B] mb-1">
                  <span>Progress</span>
                  <span className="tabular-nums text-[#069494]">
                    {Math.round(
                      (studentProgress.completedActivityIds.length / activities.length) * 100
                    )}
                    %
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-sm bg-[#E9E3D9]">
                  <div
                    className="h-full bg-[#069494]"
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
        )}

        <div className="grid grid-cols-1 divide-y divide-[#E9E3D9] border border-[#E9E3D9] bg-white md:grid-cols-3 md:divide-x md:divide-y-0">
          {sessions.map((ses, idx) => {
            const publishedCount = activities.filter(
              (a) => a.sessionId === ses.id && a.status === 'published'
            ).length;

            return (
              <div
                key={ses.id}
                className={`border-t-3 ${SESSION_RULE_COLORS[idx % SESSION_RULE_COLORS.length]} p-5 flex flex-col justify-between`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-[#20262B]">
                      {ses.code}
                    </span>
                    {publishedCount > 0 && (
                      <span className="text-xs font-medium text-[#069494] tabular-nums">
                        {publishedCount} activities
                      </span>
                    )}
                  </div>
                  <h3 className="mt-2 text-base font-bold text-[#20262B]">{ses.title}</h3>
                  <p className="mt-1.5 text-xs text-[#70777D] leading-relaxed">
                    {ses.description}
                  </p>
                </div>

                <div className="mt-5 pt-3 border-t border-[#E9E3D9] flex items-center justify-between">
                  <span className="text-[11px] text-[#70777D]">
                    {publishedCount === 0 ? 'No activities published yet' : 'Activities ready'}
                  </span>
                  <Link
                    to={`/student/sessions?block=${ses.id}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#BE5103] hover:text-[#B7410E]"
                  >
                    <span>View activities</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <WaveformDivider />

      {/* Asymmetrical Study Index (Left) + Open Learning History (Right) */}
      <section className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <h2 className="text-sm font-bold uppercase tracking-wider text-[#20262B] mb-3">
            Study &amp; Practice Index
          </h2>
          <div className="divide-y divide-[#E9E3D9] border-y border-[#E9E3D9] bg-white">
            {[
              {
                to: '/student/questions',
                icon: Layers,
                title: 'Practice Questions',
                desc: 'Conceptual and multi-format circuit problems by session',
              },
              {
                to: '/student/numericals',
                icon: Calculator,
                title: 'Numerical Problems',
                desc: 'Quantitative calculations with engineering unit verification',
              },
              {
                to: '/student/formulas',
                icon: Sigma,
                title: 'Formula Library',
                desc: 'Circuit laws, theorems, and AC phasor equations',
              },
              {
                to: '/student/diagrams',
                icon: Cpu,
                title: 'Circuit Diagrams',
                desc: 'Faculty-uploaded network schematics and problem figures',
              },
              {
                to: '/student/assessments',
                icon: ClipboardCheck,
                title: 'Quizzes & Assessments',
                desc: 'Timed evaluations and score review',
              },
              {
                to: '/student/progress',
                icon: BarChart3,
                title: 'My Progress',
                desc: 'Attempt history and accuracy trends once available',
              },
            ].map((row) => (
              <Link
                key={row.to}
                to={row.to}
                className="group flex items-center justify-between gap-4 px-4 py-3.5 transition-colors hover:bg-[#FAF8F4]"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <row.icon className="h-4 w-4 shrink-0 text-[#069494]" strokeWidth={1.85} />
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[#20262B] group-hover:text-[#BE5103]">
                      {row.title}
                    </div>
                    <p className="text-[11px] text-[#70777D] truncate">{row.desc}</p>
                  </div>
                </div>
                <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#70777D] group-hover:text-[#BE5103] group-hover:translate-x-0.5 transition-transform" />
              </Link>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-bold uppercase tracking-wider text-[#20262B]">
              Learning History
            </h2>
            <Link
              to="/student/history"
              className="text-xs font-semibold text-[#069494] hover:underline"
            >
              View full log →
            </Link>
          </div>
          {recentAttempts.length === 0 ? (
            <div className="border-y border-[#E9E3D9] bg-white">
              <EmptyState
                borderless
                illustration="waveform"
                icon={History}
                title="No learning history recorded yet"
                description="Completed practice sessions and assessment scores will appear here once you begin solving."
              />
            </div>
          ) : null}
        </div>
      </section>
    </div>
  );
}
