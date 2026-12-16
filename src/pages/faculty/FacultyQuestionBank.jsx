import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Archive,
  CheckCircle2,
  Edit3,
  Eye,
  PlusCircle,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { StatusBadge } from '../../components/common/StatusBadge';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { EmptyState } from '../../components/common/EmptyState';
import { usePlatform } from '../../context/PlatformContext';
import { QUESTION_TYPES } from '../../data/mockQuestions';

const PAGE_SIZE = 8;

export function FacultyQuestionBank({ basePath = '/faculty' }) {
  const { subjects, sessions, activities, questions, updateQuestion, deleteQuestion } =
    usePlatform();

  const [search, setSearch] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('all');
  const [sessionFilter, setSessionFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('updatedAt');
  const [page, setPage] = useState(1);

  const [viewingQuestion, setViewingQuestion] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const filtered = useMemo(() => {
    const list = questions.filter((q) => {
      if (subjectFilter !== 'all' && q.subjectId !== subjectFilter) return false;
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

    return [...list].sort((a, b) => {
      if (sortBy === 'id') return a.id.localeCompare(b.id);
      if (sortBy === 'difficulty') return a.difficulty.localeCompare(b.difficulty);
      return (b.updatedAt || '').localeCompare(a.updatedAt || '');
    });
  }, [questions, subjectFilter, sessionFilter, typeFilter, statusFilter, search, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  return (
    <div>
      <PageHeader
        title="Question Management"
        description="Search, filter, preview, edit, publish, archive, or remove circuit analysis questions."
        actions={
          <Link
            to={`${basePath}/questions/new`}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#16866A] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#126D56]"
          >
            <PlusCircle className="h-3.5 w-3.5" />
            Add Question
          </Link>
        }
      />

      {/* Search, Filters & Sort */}
      <div className="mb-5 grid grid-cols-1 gap-2.5 rounded-lg border border-[#E5E9EF] bg-white p-3.5 sm:grid-cols-2 lg:grid-cols-6">
        <div className="relative lg:col-span-2">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#687586]" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search ID, title, or prompt..."
            className="w-full rounded-md border border-[#E5E9EF] bg-[#F7F8FA] py-1.5 pl-8 pr-3 text-xs text-[#14283F] focus:border-[#16866A] focus:bg-white focus:outline-none"
          />
        </div>

        <select
          value={subjectFilter}
          onChange={(e) => {
            setSubjectFilter(e.target.value);
            setPage(1);
          }}
          className="rounded-md border border-[#E5E9EF] bg-[#F7F8FA] px-2.5 py-1.5 text-xs text-[#14283F]"
        >
          <option value="all">All Subjects</option>
          {subjects.map((s) => (
            <option key={s.id} value={s.id}>
              {s.code}
            </option>
          ))}
        </select>

        <select
          value={sessionFilter}
          onChange={(e) => {
            setSessionFilter(e.target.value);
            setPage(1);
          }}
          className="rounded-md border border-[#E5E9EF] bg-[#F7F8FA] px-2.5 py-1.5 text-xs text-[#14283F]"
        >
          <option value="all">All Sessions</option>
          {sessions.map((s) => (
            <option key={s.id} value={s.id}>
              {s.code}
            </option>
          ))}
        </select>

        <select
          value={typeFilter}
          onChange={(e) => {
            setTypeFilter(e.target.value);
            setPage(1);
          }}
          className="rounded-md border border-[#E5E9EF] bg-[#F7F8FA] px-2.5 py-1.5 text-xs text-[#14283F]"
        >
          <option value="all">All Types</option>
          {QUESTION_TYPES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>

        <div className="flex gap-2">
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="w-full rounded-md border border-[#E5E9EF] bg-[#F7F8FA] px-2 py-1.5 text-xs text-[#14283F]"
          >
            <option value="all">All Status</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
            <option value="archived">Archived</option>
          </select>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort questions"
            className="w-full rounded-md border border-[#E5E9EF] bg-[#F7F8FA] px-2 py-1.5 text-xs text-[#14283F]"
          >
            <option value="updatedAt">Newest</option>
            <option value="id">ID</option>
            <option value="difficulty">Difficulty</option>
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Search}
          title={
            questions.length === 0
              ? 'Your question bank is currently empty.'
              : 'No questions match these filters'
          }
          description={
            questions.length === 0
              ? 'Add MCQ, numerical, short answer, or circuit diagram questions to populate your bank.'
              : 'Try resetting your filters or create a new question.'
          }
          action={
            questions.length === 0 ? (
              <Link
                to={`${basePath}/questions/new`}
                className="rounded-md bg-[#16866A] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#126D56]"
              >
                Add First Question
              </Link>
            ) : null
          }
        />
      ) : (
        <div className="overflow-hidden rounded-lg border border-[#E5E9EF] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E5E9EF] bg-[#F7F8FA] text-[11px] font-semibold uppercase tracking-wider text-[#687586]">
                  <th className="py-2.5 pl-4 pr-3">ID</th>
                  <th className="py-2.5 px-3">Question Preview</th>
                  <th className="py-2.5 px-3 hidden xl:table-cell">Subject</th>
                  <th className="py-2.5 px-3 hidden md:table-cell">Session / Activity</th>
                  <th className="py-2.5 px-3">Type</th>
                  <th className="py-2.5 px-3 hidden sm:table-cell">Difficulty</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3 hidden lg:table-cell">Updated</th>
                  <th className="py-2.5 pl-3 pr-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E9EF] text-xs">
                {paginated.map((q) => {
                  const sub = subjects.find((s) => s.id === q.subjectId);
                  const ses = sessions.find((s) => s.id === q.sessionId);
                  const act = activities.find((a) => a.id === q.activityId);

                  return (
                    <tr key={q.id} className="hover:bg-[#F7F8FA]/70">
                      <td className="py-3 pl-4 pr-3 font-mono font-semibold text-[#14283F] whitespace-nowrap">
                        {q.id}
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-semibold text-[#14283F] max-w-xs truncate">
                          {q.title}
                        </div>
                        <div className="text-[11px] text-[#687586] max-w-xs truncate">
                          {q.description}
                        </div>
                      </td>
                      <td className="py-3 px-3 hidden xl:table-cell text-[#24364B] whitespace-nowrap">
                        {sub?.code || 'ECA'}
                      </td>
                      <td className="py-3 px-3 hidden md:table-cell whitespace-nowrap">
                        <span className="font-semibold text-[#14283F]">{ses?.code}</span>
                        <span className="mx-1 text-[#687586]">·</span>
                        <span className="text-[#687586]">{act?.code}</span>
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <StatusBadge label={q.type} />
                      </td>
                      <td className="py-3 px-3 hidden sm:table-cell whitespace-nowrap">
                        <StatusBadge label={q.difficulty} />
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <StatusBadge label={q.status} />
                      </td>
                      <td className="py-3 px-3 hidden lg:table-cell text-[#687586] tabular-nums whitespace-nowrap">
                        {q.updatedAt}
                      </td>
                      <td className="py-3 pl-3 pr-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setViewingQuestion(q)}
                            className="rounded border border-[#E5E9EF] p-1.5 text-[#24364B] hover:bg-[#F7F8FA]"
                            title="View question"
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </button>
                          <Link
                            to={`${basePath}/questions/${q.id}/edit`}
                            className="rounded border border-[#E5E9EF] p-1.5 text-[#24364B] hover:bg-[#F7F8FA]"
                            title="Edit question"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </Link>
                          {q.status !== 'published' ? (
                            <button
                              type="button"
                              onClick={() => updateQuestion(q.id, { status: 'published' })}
                              className="rounded border border-[#16866A]/30 bg-[#EEF7F4] p-1.5 text-[#126D56] hover:bg-[#16866A] hover:text-white"
                              title="Publish question"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => updateQuestion(q.id, { status: 'archived' })}
                              className="rounded border border-[#E5E9EF] p-1.5 text-[#687586] hover:bg-[#F7F8FA]"
                              title="Archive question"
                            >
                              <Archive className="h-3.5 w-3.5" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(q)}
                            className="rounded border border-[#E5E9EF] p-1.5 text-[#687586] hover:border-red-200 hover:bg-red-50 hover:text-red-700"
                            title="Delete question"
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

          {/* Pagination */}
          <div className="flex items-center justify-between border-t border-[#E5E9EF] bg-[#F7F8FA] px-4 py-2.5 text-xs text-[#687586]">
            <span>
              Showing {(safePage - 1) * PAGE_SIZE + 1}–
              {Math.min(safePage * PAGE_SIZE, filtered.length)} of {filtered.length} questions
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="rounded border border-[#E5E9EF] bg-white px-2.5 py-1 text-xs font-medium text-[#14283F] disabled:opacity-45"
              >
                Prev
              </button>
              <span className="px-2 tabular-nums">
                Page {safePage} / {totalPages}
              </span>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="rounded border border-[#E5E9EF] bg-white px-2.5 py-1 text-xs font-medium text-[#14283F] disabled:opacity-45"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Question Preview Modal */}
      {viewingQuestion && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#14283F]/50 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-lg border border-[#E5E9EF] bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-[#E5E9EF] px-5 py-3.5">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-semibold text-[#16866A]">
                  {viewingQuestion.id}
                </span>
                <StatusBadge label={viewingQuestion.type} />
                <StatusBadge label={viewingQuestion.status} />
              </div>
              <button
                type="button"
                onClick={() => setViewingQuestion(null)}
                className="rounded p-1 text-[#687586] hover:bg-[#F7F8FA]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs">
              <h3 className="text-base font-semibold text-[#14283F]">{viewingQuestion.title}</h3>
              <p className="text-sm text-[#24364B] leading-relaxed">
                {viewingQuestion.description}
              </p>

              {viewingQuestion.diagramUrl && (
                <div className="rounded border border-[#E5E9EF] bg-[#F7F8FA] p-3">
                  <img
                    src={viewingQuestion.diagramUrl}
                    alt="Question schematic"
                    className="mx-auto max-h-56 object-contain"
                  />
                </div>
              )}

              {viewingQuestion.options?.length > 0 && (
                <div>
                  <div className="font-semibold text-[#687586] mb-1.5">Options</div>
                  <ul className="space-y-1">
                    {viewingQuestion.options.map((opt) => (
                      <li
                        key={opt}
                        className={`rounded border px-3 py-1.5 ${
                          opt === viewingQuestion.correctAnswer
                            ? 'border-[#16866A]/40 bg-[#EEF7F4] font-semibold text-[#126D56]'
                            : 'border-[#E5E9EF] text-[#24364B]'
                        }`}
                      >
                        {opt}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="rounded border border-[#E5E9EF] bg-[#F7F8FA] p-3">
                <div>
                  <span className="font-semibold text-[#14283F]">Correct Answer: </span>
                  <span className="font-mono text-[#16866A]">
                    {viewingQuestion.correctAnswer} {viewingQuestion.unit || ''}
                  </span>
                </div>
                {viewingQuestion.explanation && (
                  <p className="mt-2 text-[#24364B] leading-relaxed">
                    {viewingQuestion.explanation}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Question?"
        message={`Permanently delete ${deleteTarget?.id} ("${deleteTarget?.title}") from the question bank? This action cannot be undone.`}
        confirmLabel="Delete Question"
        danger
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          deleteQuestion(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}
