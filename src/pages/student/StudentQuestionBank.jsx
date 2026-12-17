import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileQuestion, Play, Search } from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { StatusBadge } from '../../components/common/StatusBadge';
import { EmptyState } from '../../components/common/EmptyState';
import { usePlatform } from '../../context/PlatformContext';
import { QUESTION_TYPES } from '../../data/mockQuestions';

export function StudentQuestionBank() {
  const { sessions, activities, questions } = usePlatform();
  const [search, setSearch] = useState('');
  const [sessionFilter, setSessionFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [difficultyFilter, setDifficultyFilter] = useState('all');

  const published = useMemo(
    () => questions.filter((q) => q.status === 'published'),
    [questions]
  );

  const filtered = useMemo(() => {
    return published.filter((q) => {
      if (sessionFilter !== 'all' && q.sessionId !== sessionFilter) return false;
      if (typeFilter !== 'all' && q.type !== typeFilter) return false;
      if (difficultyFilter !== 'all' && q.difficulty !== difficultyFilter) return false;
      if (
        search &&
        !`${q.id} ${q.title} ${q.description}`.toLowerCase().includes(search.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [published, sessionFilter, typeFilter, difficultyFilter, search]);

  return (
    <div>
      <PageHeader
        eyebrow="Practice Workspace"
        title="Practice Questions"
        description="Search and filter Electric Circuit Analysis practice questions across session blocks."
      />

      <div className="mb-5 grid grid-cols-1 gap-3 rounded-xl border border-[#E9E3D9] bg-white p-3.5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#70777D]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by topic or keyword..."
            className="w-full rounded-lg border border-[#E9E3D9] bg-[#FAF8F4] py-1.5 pl-8.5 pr-3 text-xs text-[#20262B] focus:border-[#BE5103] focus:bg-white focus:outline-none"
          />
        </div>

        <select
          value={sessionFilter}
          onChange={(e) => setSessionFilter(e.target.value)}
          className="rounded-lg border border-[#E9E3D9] bg-[#FAF8F4] px-3 py-1.5 text-xs text-[#20262B] focus:border-[#BE5103] focus:outline-none"
        >
          <option value="all">All Practice Sessions</option>
          {sessions.map((s) => (
            <option key={s.id} value={s.id}>
              {s.code}
            </option>
          ))}
        </select>

        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="rounded-lg border border-[#E9E3D9] bg-[#FAF8F4] px-3 py-1.5 text-xs text-[#20262B] focus:border-[#BE5103] focus:outline-none"
        >
          <option value="all">All Question Formats</option>
          {QUESTION_TYPES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>

        <select
          value={difficultyFilter}
          onChange={(e) => setDifficultyFilter(e.target.value)}
          className="rounded-lg border border-[#E9E3D9] bg-[#FAF8F4] px-3 py-1.5 text-xs text-[#20262B] focus:border-[#BE5103] focus:outline-none"
        >
          <option value="all">All Difficulty Levels</option>
          <option value="Easy">Easy</option>
          <option value="Medium">Medium</option>
          <option value="Hard">Hard</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={FileQuestion}
          title={
            published.length === 0
              ? 'No practice questions published yet'
              : 'No matching practice questions'
          }
          description={
            published.length === 0
              ? 'Published questions authored by EEE faculty will appear here for interactive practice.'
              : 'Try adjusting your search or filter selections.'
          }
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-[#E9E3D9] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E9E3D9] bg-[#FAF8F4] text-[11px] font-bold uppercase tracking-wider text-[#70777D]">
                  <th className="py-3 pl-4 pr-3">ID</th>
                  <th className="py-3 px-3">Question</th>
                  <th className="py-3 px-3 hidden md:table-cell">Session</th>
                  <th className="py-3 px-3">Format</th>
                  <th className="py-3 px-3 hidden sm:table-cell">Difficulty</th>
                  <th className="py-3 pl-3 pr-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E9E3D9] text-xs">
                {filtered.map((q) => {
                  const ses = sessions.find((s) => s.id === q.sessionId);
                  const act = activities.find((a) => a.id === q.activityId);
                  return (
                    <tr key={q.id} className="hover:bg-[#FAF8F4]/70">
                      <td className="py-3 pl-4 pr-3 font-mono font-bold text-[#BE5103]">
                        {q.id}
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-semibold text-[#20262B]">{q.title}</div>
                        <p className="mt-0.5 text-[#70777D] line-clamp-1 max-w-md">
                          {q.description}
                        </p>
                      </td>
                      <td className="py-3 px-3 hidden md:table-cell">
                        <span className="font-semibold text-[#20262B]">{ses?.code}</span>
                        {act && <div className="text-[11px] text-[#70777D]">{act.code}</div>}
                      </td>
                      <td className="py-3 px-3">
                        <StatusBadge label={q.type} />
                      </td>
                      <td className="py-3 px-3 hidden sm:table-cell">
                        <StatusBadge label={q.difficulty} />
                      </td>
                      <td className="py-3 pl-3 pr-4 text-right">
                        <Link
                          to={`/student/activities/${q.activityId}`}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#BE5103] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-[#B7410E]"
                        >
                          <Play className="h-3 w-3" />
                          Practice
                        </Link>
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
