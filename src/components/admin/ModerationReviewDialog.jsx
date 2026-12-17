import React, { useEffect, useState } from 'react';
import { Archive, CheckCircle2, Flag, Trash2, X } from 'lucide-react';
import { StatusBadge } from '../common/StatusBadge';
import { ConfirmDialog } from '../common/ConfirmDialog';

export function ModerationReviewDialog({
  item,
  open,
  onClose,
  onApprove,
  onUnpublish,
  onRemove,
  onResolveFlag,
}) {
  const [reviewNotes, setReviewNotes] = useState('');
  const [confirmType, setConfirmType] = useState(null); // 'approve' | 'unpublish' | 'remove' | 'resolve' | null

  useEffect(() => {
    if (item) {
      setReviewNotes(item.reviewNotes || '');
      setConfirmType(null);
    }
  }, [item]);

  if (!open || !item) return null;

  const confirmMessages = {
    approve: `Approve and publish "${item.title}" in temporary frontend state?`,
    unpublish: `Unpublish "${item.title}" back to draft status in temporary frontend state?`,
    remove: `Remove "${item.title}" from the temporary moderation queue?`,
    resolve: `Mark the flag on "${item.title}" as resolved in temporary frontend state?`,
  };

  const executeConfirmed = () => {
    if (confirmType === 'approve') onApprove(item, reviewNotes);
    if (confirmType === 'unpublish') onUnpublish(item, reviewNotes);
    if (confirmType === 'remove') onRemove(item, reviewNotes);
    if (confirmType === 'resolve') onResolveFlag(item, reviewNotes);
    setConfirmType(null);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#20262B]/55 p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto border border-[#E9E3D9] bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-[#E9E3D9] bg-[#FAF8F4] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <h3 className="text-sm font-bold text-[#20262B]">Content Moderation Review</h3>
            <StatusBadge label={item.status} />
          </div>
          <button type="button" onClick={onClose} aria-label="Close review modal">
            <X className="h-4 w-4 text-[#70777D]" />
          </button>
        </div>

        <div className="p-6 space-y-4 text-xs">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#069494]">
              {item.contentType} · {item.subjectSession}
            </p>
            <h4 className="mt-1 text-base font-bold text-[#20262B]">{item.title}</h4>
            {item.description && (
              <p className="mt-1.5 text-sm text-[#20262B] leading-relaxed">
                {item.description}
              </p>
            )}
          </div>

          <dl className="grid grid-cols-2 gap-3 border border-[#E9E3D9] bg-[#FAF8F4] p-3.5">
            <div>
              <dt className="text-[#70777D]">Submitted By</dt>
              <dd className="mt-0.5 font-semibold text-[#20262B]">
                {item.submittedBy || '—'}
              </dd>
            </div>
            <div>
              <dt className="text-[#70777D]">Submission Status</dt>
              <dd className="mt-0.5 font-semibold capitalize text-[#20262B]">
                {item.status}
              </dd>
            </div>
          </dl>

          {item.flagReason && (
            <div className="rounded-md border border-[#B7410E]/30 bg-[#FFF4D8] p-3">
              <div className="font-bold text-[#B7410E]">Flag / Moderation Reason</div>
              <p className="mt-1 text-[#20262B]">{item.flagReason}</p>
            </div>
          )}

          <div>
            <label htmlFor="mod-notes" className="block font-semibold text-[#20262B]">
              Administrator Review Notes
            </label>
            <textarea
              id="mod-notes"
              rows={3}
              value={reviewNotes}
              onChange={(e) => setReviewNotes(e.target.value)}
              placeholder="Add moderation observations or instructions for the author..."
              className="mt-1.5 w-full rounded-md border border-[#E9E3D9] p-3 text-xs text-[#20262B]"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E9E3D9] bg-[#FAF8F4] px-6 py-3.5">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setConfirmType('approve')}
              className="inline-flex items-center gap-1 rounded-md bg-[#069494] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#057d7d]"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              Approve
            </button>
            <button
              type="button"
              onClick={() => setConfirmType('unpublish')}
              className="inline-flex items-center gap-1 rounded-md border border-[#E9E3D9] bg-white px-3 py-1.5 text-xs font-semibold text-[#20262B]"
            >
              <Archive className="h-3.5 w-3.5" />
              Unpublish
            </button>
            <button
              type="button"
              onClick={() => setConfirmType('resolve')}
              className="inline-flex items-center gap-1 rounded-md border border-[#E9E3D9] bg-white px-3 py-1.5 text-xs font-semibold text-[#BE5103]"
            >
              <Flag className="h-3.5 w-3.5" />
              Resolve Flag
            </button>
            <button
              type="button"
              onClick={() => setConfirmType('remove')}
              className="inline-flex items-center gap-1 rounded-md bg-[#B7410E] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#BE5103]"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Remove
            </button>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-xs font-semibold text-[#70777D] hover:text-[#20262B]"
          >
            Close
          </button>
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(confirmType)}
        title="Confirm Moderation Action"
        message={confirmMessages[confirmType] || ''}
        confirmLabel="Confirm"
        danger={confirmType === 'remove'}
        onCancel={() => setConfirmType(null)}
        onConfirm={executeConfirmed}
      />
    </div>
  );
}
