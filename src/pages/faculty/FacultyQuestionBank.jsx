import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, PlusCircle, Search } from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { EmptyState } from '../../components/common/EmptyState';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { QuestionBankTable } from '../../components/faculty/QuestionBankTable';
import { usePlatform } from '../../context/PlatformContext';
import { QUESTION_TYPES } from '../../data/mockQuestions';

const PAGE_SIZE = 10;

export function FacultyQuestionBank({
  basePath = '/faculty',
  presetType = 'all',
  presetStatus = 'all',
  pageTitle = 'Question Bank',
  pageDescription = 'Search, filter, sort, and manage circuit analysis questions.',
}) {
  const {
    subjects,
    sessions,
    questions,
    duplicateTempQuestion,
    updateTempQuestion,
    deleteTempQuestion,
  } = usePlatform();

  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('all');
  const [sessionFilter, setSessionFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState(presetType);
  const [difficultyFilter, setDifficultyFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState(presetStatus);
  const [sortBy, setSortBy] = useState('id');
  const [page, setPage] = useState(1);

  const [selectedIds, setSelectedIds] = useState([]);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [feedback, setFeedback] = useState('');

  const filtered = useMemo(() => {
    const list = questions.filter((q) => {
      if (subjectFilter !== 'all' && q.subjectId !== subjectFilter) return false;
      if (sessionFilter !== 'all' && q.sessionId !== sessionFilter) return false;
      if (typeFilter !== 'all' && q.type !== typeFilter) return false;
      if (difficultyFilter !== 'all' && q.difficulty !== difficultyFilter) return false;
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
      if (sortBy === 'title') return (a.title || '').localeCompare(b.title || '');
      if (sortBy === 'difficulty') return (a.difficulty || '').localeCompare(b.difficulty || '');
      if (sortBy === 'status') return (a.status || '').localeCompare(b.status || '');
      return (a.id || '').localeCompare(b.id || '');
    });
  }, [
    questions,
    subjectFilter,
    sessionFilter,
    typeFilter,
    difficultyFilter,
    statusFilter,
    search,
    sortBy,
  ]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const toggleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    const visibleIds = paginated.map((q) => q.id);
    const allSelected =
      visibleIds.length > 0 && visibleIds.every((id) => selectedIds.includes(id));
    if (allSelected) {
      setSelectedIds((prev) => prev.filter((id) => !visibleIds.includes(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...visibleIds])));
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Content Repository"
        title={pageTitle}
        description={pageDescription}
        actions={
          <Link
            to={`${basePath}/questions/new`}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#BE5103] px-4 py-2 text-xs font-semibold text-white hover:bg-[#B7410E]"
          >
            <PlusCircle className="h-3.5 w-3.5" />
            Add Question
          </Link>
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

      {/* Search, Filters & Sort Controls */}
      <div className="grid grid-cols-1 gap-2.5 border border-[#E9E3D9] bg-white p-3.5 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
        <div className="relative xl:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#70777D]" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search questions..."
            className="w-full rounded-md border border-[#E9E3D9] bg-[#FAF8F4] py-1.5 pl-8.5 pr-3 text-xs text-[#20262B]"
          />
        </div>

        <select
          value={subjectFilter}
          onChange={(e) => {
            setSubjectFilter(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by subject"
          className="rounded-md border border-[#E9E3D9] bg-[#FAF8F4] px-2.5 py-1.5 text-xs text-[#20262B]"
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
          aria-label="Filter by session"
          className="rounded-md border border-[#E9E3D9] bg-[#FAF8F4] px-2.5 py-1.5 text-xs text-[#20262B]"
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
          aria-label="Filter by question type"
          className="rounded-md border border-[#E9E3D9] bg-[#FAF8F4] px-2.5 py-1.5 text-xs text-[#20262B]"
        >
          <option value="all">All Types</option>
          {QUESTION_TYPES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>

        <select
          value={difficultyFilter}
          onChange={(e) => {
            setDifficultyFilter(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by difficulty"
          className="rounded-md border border-[#E9E3D9] bg-[#FAF8F4] px-2.5 py-1.5 text-xs text-[#20262B]"
        >
          <option value="all">All Difficulty</option>
          <option value="Easy">Easy</option>
          <option value="Medium">Medium</option>
          <option value="Hard">Hard</option>
        </select>

        <div className="flex gap-2">
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by publication status"
            className="w-full rounded-md border border-[#E9E3D9] bg-[#FAF8F4] px-2 py-1.5 text-xs text-[#20262B]"
          >
            <option value="all">All Status</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
          </select>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort questions"
            className="w-full rounded-md border border-[#E9E3D9] bg-[#FAF8F4] px-2 py-1.5 text-xs text-[#20262B]"
          >
            <option value="id">ID</option>
            <option value="title">Title</option>
            <option value="difficulty">Difficulty</option>
            <option value="status">Status</option>
          </select>
        </div>
      </div>

      {selectedIds.length > 0 && (
        <div className="flex items-center justify-between border border-[#E9E3D9] bg-[#FFF4D8] px-4 py-2 text-xs font-semibold text-[#20262B]">
          <span>{selectedIds.length} question(s) selected in temporary state</span>
          <button
            type="button"
            onClick={() => setSelectedIds([])}
            className="text-[#BE5103] hover:underline"
          >
            Clear selection
          </button>
        </div>
      )}

      {filtered.length === 0 ? (
        <EmptyState
          preset={questions.length === 0 ? 'no-questions' : 'no-search'}
          action={
            <Link
              to={`${basePath}/questions/new`}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#BE5103] px-4 py-2 text-xs font-semibold text-white hover:bg-[#B7410E]"
            >
              <PlusCircle className="h-3.5 w-3.5" />
              Add Question
            </Link>
          }
        />
      ) : (
        <QuestionBankTable
          questions={paginated}
          subjects={subjects}
          sessions={sessions}
          selectedIds={selectedIds}
          onToggleSelect={toggleSelect}
          onToggleSelectAll={toggleSelectAll}
          page={safePage}
          totalPages={totalPages}
          totalCount={filtered.length}
          onPageChange={setPage}
          onEdit={(q) => navigate(`${basePath}/questions/${q.id}/edit`)}
          onDuplicate={(q) => {
            const copy = duplicateTempQuestion(q.id);
            if (copy) {
              setFeedback(
                `Duplicated "${q.title}" as temporary draft ${copy.id} (frontend state only).`
              );
            }
          }}
          onPublish={(q) => {
            updateTempQuestion(q.id, { status: 'published' });
            setFeedback(
              `Changed "${q.title}" status to Published in temporary frontend state.`
            );
          }}
          onUnpublish={(q) => {
            updateTempQuestion(q.id, { status: 'draft' });
            setFeedback(
              `Changed "${q.title}" status to Draft in temporary frontend state.`
            );
          }}
          onDelete={(q) => setDeleteTarget(q)}
        />
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Question from Temporary State?"
        message={`Remove ${deleteTarget?.id} ("${deleteTarget?.title}") from temporary frontend state? This does not affect any backend database.`}
        confirmLabel="Delete"
        danger
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          deleteTempQuestion(deleteTarget.id);
          setSelectedIds((prev) => prev.filter((id) => id !== deleteTarget.id));
          setFeedback(`Removed ${deleteTarget.id} from temporary frontend state.`);
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}
