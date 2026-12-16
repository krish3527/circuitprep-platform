import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Clock, Layers, Search } from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { StatusBadge } from '../../components/common/StatusBadge';
import { EmptyState } from '../../components/common/EmptyState';
import { usePlatform } from '../../context/PlatformContext';

export function StudentSessions() {
  const { sessions, activities, questions, studentProgress } = usePlatform();
  const [searchParams] = useSearchParams();
  const initialBlock = searchParams.get('block') || 'all';

  const [selectedSessionId, setSelectedSessionId] = useState(initialBlock);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const completedIds = studentProgress.completedActivityIds || [];
  const inProgressIds = studentProgress.inProgressActivityIds || [];

  const getStatus = (actId) => {
    if (completedIds.includes(actId)) return 'Completed';
    if (inProgressIds.includes(actId)) return 'In Progress';
    return 'Not Started';
  };

  const visibleSessions = useMemo(() => {
    if (selectedSessionId === 'all') return sessions;
    return sessions.filter((s) => s.id === selectedSessionId);
  }, [sessions, selectedSessionId]);

  return (
    <div>
      <PageHeader
        title="Practice Sessions"
        description="Structured practice-session blocks S4–S5, S9–S10, and S14–S15."
      />

      {/* Filter Toolbar */}
      <div className="mb-6 flex flex-col gap-3 rounded-lg border border-[#E5E9EF] bg-white p-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedSessionId('all')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              selectedSessionId === 'all'
                ? 'bg-[#14283F] text-white'
                : 'bg-[#F7F8FA] text-[#14283F] hover:bg-[#E5E9EF]/60'
            }`}
          >
            All Blocks ({activities.filter((a) => a.status === 'published').length})
          </button>
          {sessions.map((ses) => (
            <button
              key={ses.id}
              type="button"
              onClick={() => setSelectedSessionId(ses.id)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                selectedSessionId === ses.id
                  ? 'bg-[#16866A] text-white'
                  : 'bg-[#F7F8FA] text-[#14283F] hover:bg-[#E5E9EF]/60'
              }`}
            >
              {ses.code}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#687586]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter activities..."
              className="w-full sm:w-52 rounded-md border border-[#E5E9EF] bg-[#F7F8FA] py-1.5 pl-8 pr-3 text-xs text-[#14283F] focus:border-[#16866A] focus:bg-white focus:outline-none"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-md border border-[#E5E9EF] bg-[#F7F8FA] px-2.5 py-1.5 text-xs text-[#14283F] focus:border-[#16866A] focus:outline-none"
          >
            <option value="all">All Statuses</option>
            <option value="completed">Completed</option>
            <option value="in-progress">In Progress</option>
            <option value="not-started">Not Started</option>
          </select>
        </div>
      </div>

      <div className="space-y-6">
        {visibleSessions.map((ses) => {
          const sesActs = activities.filter((a) => {
            if (a.sessionId !== ses.id || a.status !== 'published') return false;
            const st = getStatus(a.id);
            if (statusFilter !== 'all' && st.toLowerCase().replace(' ', '-') !== statusFilter) {
              return false;
            }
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
            <section
              key={ses.id}
              className="overflow-hidden rounded-lg border border-[#E5E9EF] bg-white"
            >
              <div className="flex flex-col gap-1 border-b border-[#E5E9EF] bg-[#F7F8FA] px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-[#14283F] px-2 py-0.5 text-[11px] font-semibold text-white">
                      {ses.code}
                    </span>
                    <h2 className="text-sm font-semibold text-[#14283F]">{ses.title}</h2>
                  </div>
                  <p className="mt-1 text-xs text-[#687586]">{ses.description}</p>
                </div>
                <span className="text-xs font-medium text-[#687586] shrink-0">
                  {ses.unitLabel}
                </span>
              </div>

              {sesActs.length === 0 ? (
                <div className="p-6">
                  <EmptyState
                    icon={Layers}
                    title="Your practice activities will appear here once published."
                    description={`No published practical activities are currently available under ${ses.code}.`}
                  />
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[#E5E9EF] text-[11px] font-semibold uppercase tracking-wider text-[#687586]">
                        <th className="py-2.5 pl-5 pr-3">Activity</th>
                        <th className="py-2.5 px-3 hidden md:table-cell">Questions</th>
                        <th className="py-2.5 px-3 hidden sm:table-cell">Difficulty</th>
                        <th className="py-2.5 px-3">Status</th>
                        <th className="py-2.5 pl-3 pr-5 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5E9EF] text-sm">
                      {sesActs.map((act) => {
                        const qCount = questions.filter(
                          (q) => q.activityId === act.id && q.status === 'published'
                        ).length;
                        const statusLabel = getStatus(act.id);

                        return (
                          <tr key={act.id} className="hover:bg-[#F7F8FA]/70">
                            <td className="py-3.5 pl-5 pr-3">
                              <div className="flex items-center gap-2">
                                <span className="font-mono text-[11px] font-semibold text-[#16866A]">
                                  {act.code}
                                </span>
                                <span className="font-semibold text-[#14283F] text-[13px]">
                                  {act.title}
                                </span>
                              </div>
                              <p className="mt-1 text-xs text-[#687586] max-w-2xl">
                                {act.description}
                              </p>
                              <div className="mt-1.5 flex items-center gap-3 text-[11px] text-[#687586] md:hidden tabular-nums">
                                <span>{qCount} Questions</span>
                                <span>· {act.difficulty}</span>
                                <span className="inline-flex items-center gap-1">
                                  <Clock className="h-3 w-3" /> {act.estimatedMinutes}m
                                </span>
                              </div>
                            </td>
                            <td className="py-3.5 px-3 text-xs font-medium text-[#14283F] hidden md:table-cell tabular-nums whitespace-nowrap">
                              {qCount} Available
                            </td>
                            <td className="py-3.5 px-3 hidden sm:table-cell whitespace-nowrap">
                              <StatusBadge label={act.difficulty} />
                            </td>
                            <td className="py-3.5 px-3 whitespace-nowrap">
                              <StatusBadge label={statusLabel} />
                            </td>
                            <td className="py-3.5 pl-3 pr-5 text-right whitespace-nowrap">
                              <Link
                                to={`/student/activities/${act.id}`}
                                className="inline-flex items-center gap-1.5 rounded-md bg-[#16866A] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#126D56]"
                              >
                                Start Practice
                                <ArrowRight className="h-3.5 w-3.5" />
                              </Link>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
