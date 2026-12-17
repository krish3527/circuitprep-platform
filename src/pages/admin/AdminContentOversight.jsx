import React, { useMemo, useState } from 'react';
import { CheckCircle2, Search } from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { EmptyState } from '../../components/common/EmptyState';
import { ContentModerationTable } from '../../components/admin/ContentModerationTable';
import { ModerationReviewDialog } from '../../components/admin/ModerationReviewDialog';
import { usePlatform } from '../../context/PlatformContext';

export function AdminContentOversight() {
  const {
    subjects,
    sessions,
    questions,
    contentFlags,
    updateTempQuestion,
    deleteTempQuestion,
    updateTempModerationItem,
    removeTempModerationItem,
  } = usePlatform();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [reviewItem, setReviewItem] = useState(null);
  const [feedback, setFeedback] = useState('');

  // Combine real temporary questions (if faculty created any in session) and content flags (both start empty).
  const moderationRows = useMemo(() => {
    const qRows = questions.map((q) => {
      const sub = subjects.find((s) => s.id === q.subjectId);
      const ses = sessions.find((s) => s.id === q.sessionId);
      return {
        id: q.id,
        source: 'question',
        title: q.title,
        description: q.description,
        contentType: q.type || 'Question',
        submittedBy: q.createdBy || 'Faculty Author',
        subjectSession: `${sub?.code || 'ECA'} / ${ses?.code || '—'}`,
        status: q.status || 'draft',
        flagReason: q.flagReason || '',
        reviewNotes: q.reviewNotes || '',
      };
    });

    const flagRows = contentFlags.map((f) => ({
      ...f,
      source: 'flag',
      contentType: f.contentType || 'Content',
    }));

    return [...flagRows, ...qRows];
  }, [questions, contentFlags, subjects, sessions]);

  const filtered = useMemo(() => {
    return moderationRows.filter((item) => {
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      if (typeFilter !== 'all' && item.contentType !== typeFilter) return false;
      if (
        search &&
        !`${item.title} ${item.submittedBy || ''} ${item.flagReason || ''}`
          .toLowerCase()
          .includes(search.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [moderationRows, statusFilter, typeFilter, search]);

  const handleStatusUpdate = (item, nextStatus, notes, label) => {
    if (item.source === 'question') {
      updateTempQuestion(item.id, { status: nextStatus, reviewNotes: notes });
    } else {
      updateTempModerationItem(item.id, { status: nextStatus, reviewNotes: notes });
    }
    setReviewItem(null);
    setFeedback(`${label} "${item.title}" in temporary frontend state.`);
  };

  const handleRemove = (item) => {
    if (item.source === 'question') {
      deleteTempQuestion(item.id);
    } else {
      removeTempModerationItem(item.id);
    }
    setReviewItem(null);
    setFeedback(`Removed "${item.title}" from temporary frontend state.`);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Content Moderation"
        title="Content Management"
        description="Review submitted materials, approve or unpublish items, remove content, and resolve moderation flags."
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

      {/* Search & Filters */}
      <div className="grid grid-cols-1 gap-3 border border-[#E9E3D9] bg-white p-3.5 sm:grid-cols-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#70777D]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search content title or author..."
            className="w-full rounded-md border border-[#E9E3D9] bg-[#FAF8F4] py-1.5 pl-8.5 pr-3 text-xs"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter by submission status"
          className="rounded-md border border-[#E9E3D9] bg-[#FAF8F4] px-3 py-1.5 text-xs"
        >
          <option value="all">All Statuses</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
          <option value="pending">Pending</option>
          <option value="reviewed">Reviewed</option>
        </select>

        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          aria-label="Filter by content type"
          className="rounded-md border border-[#E9E3D9] bg-[#FAF8F4] px-3 py-1.5 text-xs"
        >
          <option value="all">All Content Types</option>
          <option value="MCQ">MCQ</option>
          <option value="Numerical">Numerical</option>
          <option value="Short Answer">Short Answer</option>
          <option value="Circuit Diagram">Circuit Diagram</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          preset={moderationRows.length === 0 ? 'no-moderation' : 'no-search'}
        />
      ) : (
        <ContentModerationTable
          items={filtered}
          onReview={(item) => setReviewItem(item)}
        />
      )}

      <ModerationReviewDialog
        item={reviewItem}
        open={Boolean(reviewItem)}
        onClose={() => setReviewItem(null)}
        onApprove={(item, notes) =>
          handleStatusUpdate(item, 'published', notes, 'Approved & published')
        }
        onUnpublish={(item, notes) =>
          handleStatusUpdate(item, 'draft', notes, 'Unpublished')
        }
        onResolveFlag={(item, notes) =>
          handleStatusUpdate(item, 'reviewed', notes, 'Resolved flag for')
        }
        onRemove={handleRemove}
      />
    </div>
  );
}
