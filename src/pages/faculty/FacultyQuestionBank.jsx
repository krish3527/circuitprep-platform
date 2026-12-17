import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Database, PlusCircle, Search } from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { StatusBadge } from '../../components/common/StatusBadge';
import { EmptyState } from '../../components/common/EmptyState';
import { usePlatform } from '../../context/PlatformContext';
import { QUESTION_TYPES } from '../../data/mockQuestions';

export function FacultyQuestionBank({
  basePath = '/faculty',
  presetType = 'all',
  presetStatus = 'all',
  pageTitle = 'Question Bank',
  pageDescription = 'Search, filter, and organize circuit analysis questions across practice sessions.',
}) {
  const { sessions, questions } = usePlatform();
  const [search, setSearch] = useState('');
  const [sessionFilter, setSessionFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState(presetType);
  const [statusFilter, setStatusFilter] = useState(presetStatus);

  const filtered = useMemo(() => {
    return questions.filter((q) => {
      if (sessionFilter !== 'all' && q.sessionId !== sessionFilter) return false;
      if (typeFilter !== 'all' && q.type !== typeFilter) return false;
      if (statusFilter !== 'all' && q.status !== statusFilter) return false;
      if (
        search &&
        !`${q.id} ${q.title} ${q.description}`.toLowerCase().includes(search.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [questions, sessionFilter, typeFilter, statusFilter, search]);

  return (
    <div>
      <PageHeader
        eyebrow="Content Repository"
        title={pageTitle}
        description={pageDescription}
        actions={
          <Link
            to={`${basePath}/questions/new`}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#BE5103] px-4 py-2 text-xs font-semibold text-white hover:bg-[#B7410E]"
          >
            <PlusCircle className="h-3.5 w-3.5" />
            Add New Question
          </Link>
        }
      />

      <div className="mb-5 grid grid-cols-1 gap-3 rounded-xl border border-[#E9E3D9] bg-white p-3.5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#70777D]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search questions..."
            className="w-full rounded-lg border border-[#E9E3D9] bg-[#FAF8F4] py-1.5 pl-8.5 pr-3 text-xs text-[#20262B]"
          />
        </div>

        <select
          value={sessionFilter}
          onChange={(e) => setSessionFilter(e.target.value)}
          className="rounded-lg border border-[#E9E3D9] bg-[#FAF8F4] px-3 py-1.5 text-xs text-[#20262B]"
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
          className="rounded-lg border border-[#E9E3D9] bg-[#FAF8F4] px-3 py-1.5 text-xs text-[#20262B]"
        >
          <option value="all">All Formats</option>
          {QUESTION_TYPES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-[#E9E3D9] bg-[#FAF8F4] px-3 py-1.5 text-xs text-[#20262B]"
        >
          <option value="all">All Statuses</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          illustration="circuit"
          icon={Database}
          title={
            questions.length === 0
              ? `No ${pageTitle.toLowerCase()} records yet`
              : 'No matching questions found'
          }
          description="Use the Question Editor to author new problems once connected to the backend API."
          action={
            <Link
              to={`${basePath}/questions/new`}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#069494] px-4 py-2 text-xs font-semibold text-white hover:bg-[#057d7d]"
            >
              <PlusCircle className="h-3.5 w-3.5" />
              Create Question
            </Link>
          }
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-[#E9E3D9] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#E9E3D9] bg-[#FAF8F4] text-[11px] font-bold uppercase text-[#70777D]">
                  <th className="py-3 pl-4 pr-3">ID</th>
                  <th className="py-3 px-3">Title</th>
                  <th className="py-3 px-3">Format</th>
                  <th className="py-3 px-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E9E3D9]">
                {filtered.map((q) => (
                  <tr key={q.id}>
                    <td className="py-3 pl-4 pr-3 font-mono font-bold text-[#BE5103]">{q.id}</td>
                    <td className="py-3 px-3 font-semibold text-[#20262B]">{q.title}</td>
                    <td className="py-3 px-3">
                      <StatusBadge label={q.type} />
                    </td>
                    <td className="py-3 px-3">
                      <StatusBadge label={q.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
