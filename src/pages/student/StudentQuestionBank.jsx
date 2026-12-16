import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Play, Search } from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { StatusBadge } from '../../components/common/StatusBadge';
import { EmptyState } from '../../components/common/EmptyState';
import { usePlatform } from '../../context/PlatformContext';
import { QUESTION_TYPES } from '../../data/mockQuestions';

export function StudentQuestionBank() {
  const { sessions, activities, questions, studentProgress, toggleBookmark } = usePlatform();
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

  const bookmarkedIds = studentProgress.bookmarkedQuestionIds || [];

  return (
    <div>
      <PageHeader
        title="Question Bank"
        description="Browse all published Electric Circuit Analysis practice problems by session block, format, or difficulty."
      />

      <div className="mb-5 grid grid-cols-1 gap-3 rounded-lg border border-[#E5E9EF] bg-white p-3.5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#687586]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by ID or topic..."
            className="w-full rounded-md border border-[#E5E9EF] bg-[#F7F8FA] py-1.5 pl-8 pr-3 text-xs text-[#14283F] focus:border-[#16866A] focus:bg-white focus:outline-none"
          />
        </div>

        <select
          value={sessionFilter}
          onChange={(e) => setSessionFilter(e.target.value)}
          className="rounded-md border border-[#E5E9EF] bg-[#F7F8FA] px-2.5 py-1.5 text-xs text-[#14283F] focus:border-[#16866A] focus:outline-none"
        >
          <option value="all">All Practice Sessions</option>
          {sessions.map((s) => (
            <option key={s.id} value={s.id}>
              {s.code} — {s.title}
            </option>
          ))}
        </select>

        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="rounded-md border border-[#E5E9EF] bg-[#F7F8FA] px-2.5 py-1.5 text-xs text-[#14283F] focus:border-[#16866A] focus:outline-none"
        >
          <option value="all">All Question Types</option>
          {QUESTION_TYPES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>

        <select
          value={difficultyFilter}
          onChange={(e) => setDifficultyFilter(e.target.value)}
          className="rounded-md border border-[#E5E9EF] bg-[#F7F8FA] px-2.5 py-1.5 text-xs text-[#14283F] focus:border-[#16866A] focus:outline-none"
        >
          <option value="all">All Difficulty Levels</option>
          <option value="Easy">Easy</option>
          <option value="Medium">Medium</option>
          <option value="Hard">Hard</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Search}
          title={
            published.length === 0
              ? 'No questions available yet.'
              : 'No questions match these filters'
          }
          description={
            published.length === 0
              ? 'Published practice questions will appear here once added by faculty.'
              : 'Adjust your search keyword or reset the session/type filters.'
          }
        />
      ) : (
        <div className="overflow-hidden rounded-lg border border-[#E5E9EF] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E5E9EF] bg-[#F7F8FA] text-[11px] font-semibold uppercase tracking-wider text-[#687586]">
                  <th className="py-2.5 pl-4 pr-3">ID</th>
                  <th className="py-2.5 px-3">Question</th>
                  <th className="py-2.5 px-3 hidden md:table-cell">Session / Activity</th>
                  <th className="py-2.5 px-3">Format</th>
                  <th className="py-2.5 px-3 hidden sm:table-cell">Difficulty</th>
                  <th className="py-2.5 pl-3 pr-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E9EF] text-xs">
                {filtered.map((q) => {
                  const ses = sessions.find((s) => s.id === q.sessionId);
                  const act = activities.find((a) => a.id === q.activityId);
                  const isBookmarked = bookmarkedIds.includes(q.id);

                  return (
                    <tr key={q.id} className="hover:bg-[#F7F8FA]/70">
                      <td className="py-3 pl-4 pr-3 font-mono font-semibold text-[#16866A] whitespace-nowrap">
                        {q.id}
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-semibold text-[#14283F]">{q.title}</div>
                        <p className="mt-0.5 text-[#687586] line-clamp-1 max-w-md">
                          {q.description}
                        </p>
                      </td>
                      <td className="py-3 px-3 hidden md:table-cell">
                        <span className="font-semibold text-[#24364B]">{ses?.code}</span>
                        <div className="text-[11px] text-[#687586]">{act?.code}</div>
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <StatusBadge label={q.type} />
                      </td>
                      <td className="py-3 px-3 hidden sm:table-cell whitespace-nowrap">
                        <StatusBadge label={q.difficulty} />
                      </td>
                      <td className="py-3 pl-3 pr-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => toggleBookmark(q.id)}
                            className={`rounded border p-1.5 transition-colors ${
                              isBookmarked
                                ? 'border-[#16866A] bg-[#EEF7F4] text-[#16866A]'
                                : 'border-[#E5E9EF] bg-white text-[#687586] hover:text-[#14283F]'
                            }`}
                            title={isBookmarked ? 'Remove bookmark' : 'Bookmark question'}
                          >
                            <Bookmark
                              className={`h-3.5 w-3.5 ${isBookmarked ? 'fill-current' : ''}`}
                            />
                          </button>
                          <Link
                            to={`/student/activities/${q.activityId}`}
                            className="inline-flex items-center gap-1 rounded bg-[#14283F] px-2.5 py-1.5 text-[11px] font-medium text-white hover:bg-[#24364B]"
                          >
                            <Play className="h-3 w-3" />
                            Solve
                          </Link>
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
