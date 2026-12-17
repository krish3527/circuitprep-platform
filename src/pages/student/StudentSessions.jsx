import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Layers, Search } from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { StatusBadge } from '../../components/common/StatusBadge';
import { EmptyState } from '../../components/common/EmptyState';
import { usePlatform } from '../../context/PlatformContext';

export function StudentSessions() {
  const { sessions, activities, questions } = usePlatform();
  const [searchParams] = useSearchParams();
  const initialBlock = searchParams.get('block') || 'all';

  const [selectedSessionId, setSelectedSessionId] = useState(initialBlock);
  const [search, setSearch] = useState('');

  const visibleSessions = useMemo(() => {
    if (selectedSessionId === 'all') return sessions;
    return sessions.filter((s) => s.id === selectedSessionId);
  }, [sessions, selectedSessionId]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Electric Circuit Analysis"
        title="Practice Sessions"
        description="Browse practical session blocks S4–S5, S9–S10, and S14–S15 and launch published activities."
      />

      {/* Filter Bar */}
      <div className="flex flex-col gap-3 rounded-xl border border-[#E9E3D9] bg-white p-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedSessionId('all')}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
              selectedSessionId === 'all'
                ? 'bg-[#20262B] text-white'
                : 'bg-[#FAF8F4] text-[#70777D] hover:text-[#20262B]'
            }`}
          >
            All Blocks
          </button>
          {sessions.map((ses) => (
            <button
              key={ses.id}
              type="button"
              onClick={() => setSelectedSessionId(ses.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                selectedSessionId === ses.id
                  ? 'bg-[#BE5103] text-white'
                  : 'bg-[#FAF8F4] text-[#70777D] hover:text-[#20262B]'
              }`}
            >
              {ses.code}
            </button>
          ))}
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#70777D]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter activities..."
            className="w-full sm:w-56 rounded-lg border border-[#E9E3D9] bg-[#FAF8F4] py-1.5 pl-8.5 pr-3 text-xs text-[#20262B] focus:border-[#BE5103] focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      {/* Session Sections */}
      <div className="space-y-6">
        {visibleSessions.map((ses) => {
          const sesActs = activities.filter((a) => {
            if (a.sessionId !== ses.id || a.status !== 'published') return false;
            if (
              search &&
              !`${a.code} ${a.title} ${a.description}`
                .toLowerCase()
                .includes(search.toLowerCase())
            ) {
              return false;
            }
            return true;
          });

          return (
            <motion.section
              key={ses.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="overflow-hidden rounded-2xl border border-[#E9E3D9] bg-white shadow-xs"
            >
              <div className="flex flex-col gap-2 border-b border-[#E9E3D9] bg-[#FAF8F4] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="flex items-center gap-2.5">
                    <span className="rounded-md bg-[#BE5103] px-2.5 py-0.5 text-xs font-bold text-white">
                      {ses.code}
                    </span>
                    <h2 className="text-base font-bold text-[#20262B]">{ses.title}</h2>
                  </div>
                  <p className="mt-1 text-xs text-[#70777D]">{ses.description}</p>
                </div>
                {sesActs.length > 0 && (
                  <span className="text-xs font-semibold text-[#069494] tabular-nums">
                    {sesActs.length} Published
                  </span>
                )}
              </div>

              {sesActs.length === 0 ? (
                <div className="p-6">
                  <EmptyState
                    icon={Layers}
                    title={`No published activities in ${ses.code} yet`}
                    description="Faculty-authored practical activities for this session block will appear here once published."
                  />
                </div>
              ) : (
                <div className="divide-y divide-[#E9E3D9]">
                  {sesActs.map((act) => {
                    const qCount = questions.filter(
                      (q) => q.activityId === act.id && q.status === 'published'
                    ).length;

                    return (
                      <div
                        key={act.id}
                        className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between hover:bg-[#FAF8F4]/70"
                      >
                        <div className="space-y-1 max-w-2xl">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-xs font-bold text-[#069494]">
                              {act.code}
                            </span>
                            <h3 className="text-sm font-bold text-[#20262B]">{act.title}</h3>
                            {act.difficulty && <StatusBadge label={act.difficulty} />}
                          </div>
                          <p className="text-xs text-[#70777D]">{act.description}</p>
                        </div>
                        <div className="flex items-center gap-3 shrink-0">
                          {qCount > 0 && (
                            <span className="text-xs font-medium text-[#70777D] tabular-nums">
                              {qCount} questions
                            </span>
                          )}
                          <Link
                            to={`/student/activities/${act.id}`}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-[#BE5103] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#B7410E]"
                          >
                            <span>Open Activity</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </motion.section>
          );
        })}
      </div>
    </div>
  );
}
