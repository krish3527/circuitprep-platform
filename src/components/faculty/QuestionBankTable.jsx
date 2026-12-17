import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { StatusBadge } from '../common/StatusBadge';
import { QuestionActionMenu } from './QuestionActionMenu';

export function QuestionBankTable({
  questions = [],
  subjects = [],
  sessions = [],
  selectedIds = [],
  onToggleSelect,
  onToggleSelectAll,
  page = 1,
  totalPages = 1,
  totalCount = 0,
  onPageChange,
  onEdit,
  onDuplicate,
  onPublish,
  onUnpublish,
  onDelete,
}) {
  const allVisibleSelected =
    questions.length > 0 && questions.every((q) => selectedIds.includes(q.id));

  return (
    <div className="overflow-hidden border border-[#E9E3D9] bg-white">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-[#E9E3D9] bg-[#FAF8F4] text-[11px] font-bold uppercase text-[#70777D]">
              <th className="py-3 pl-4 pr-2 w-9">
                <input
                  type="checkbox"
                  checked={allVisibleSelected}
                  onChange={onToggleSelectAll}
                  aria-label="Select all visible questions"
                  className="h-3.5 w-3.5 rounded border-[#E9E3D9] accent-[#BE5103]"
                />
              </th>
              <th className="py-3 px-3">ID</th>
              <th className="py-3 px-3">Question</th>
              <th className="py-3 px-3 hidden lg:table-cell">Subject / Session</th>
              <th className="py-3 px-3">Format</th>
              <th className="py-3 px-3 hidden sm:table-cell">Difficulty</th>
              <th className="py-3 px-3">Status</th>
              <th className="py-3 pl-3 pr-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E9E3D9]">
            {questions.map((q) => {
              const sub = subjects.find((s) => s.id === q.subjectId);
              const ses = sessions.find((s) => s.id === q.sessionId);
              const isSelected = selectedIds.includes(q.id);

              return (
                <tr
                  key={q.id}
                  className={`hover:bg-[#FAF8F4]/70 ${isSelected ? 'bg-[#FFF4D8]/40' : ''}`}
                >
                  <td className="py-3.5 pl-4 pr-2">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => onToggleSelect(q.id)}
                      aria-label={`Select question ${q.id}`}
                      className="h-3.5 w-3.5 rounded border-[#E9E3D9] accent-[#BE5103]"
                    />
                  </td>
                  <td className="py-3.5 px-3 font-mono font-bold text-[#BE5103] whitespace-nowrap">
                    {q.id}
                  </td>
                  <td className="py-3.5 px-3">
                    <div className="font-semibold text-[#20262B] max-w-xs truncate">
                      {q.title}
                    </div>
                    <p className="mt-0.5 text-[11px] text-[#70777D] max-w-xs truncate">
                      {q.description}
                    </p>
                  </td>
                  <td className="py-3.5 px-3 hidden lg:table-cell whitespace-nowrap">
                    <span className="font-semibold text-[#20262B]">{sub?.code || 'ECA'}</span>
                    <span className="mx-1 text-[#70777D]">·</span>
                    <span className="text-[#069494] font-mono">{ses?.code || '—'}</span>
                  </td>
                  <td className="py-3.5 px-3 whitespace-nowrap">
                    <StatusBadge label={q.type} />
                  </td>
                  <td className="py-3.5 px-3 hidden sm:table-cell whitespace-nowrap">
                    <StatusBadge label={q.difficulty} />
                  </td>
                  <td className="py-3.5 px-3 whitespace-nowrap">
                    <StatusBadge label={q.status} />
                  </td>
                  <td className="py-3.5 pl-3 pr-4 text-right whitespace-nowrap">
                    <QuestionActionMenu
                      question={q}
                      onEdit={onEdit}
                      onDuplicate={onDuplicate}
                      onPublish={onPublish}
                      onUnpublish={onUnpublish}
                      onDelete={onDelete}
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Pagination-Ready Footer */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E9E3D9] bg-[#FAF8F4] px-4 py-2.5 text-xs text-[#70777D]">
        <span>
          {totalCount} total records · Page {page} of {totalPages}
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => onPageChange(Math.max(1, page - 1))}
            className="inline-flex items-center gap-1 rounded border border-[#E9E3D9] bg-white px-2.5 py-1 font-medium text-[#20262B] disabled:opacity-45"
          >
            <ChevronLeft className="h-3.5 w-3.5" /> Prev
          </button>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => onPageChange(Math.min(totalPages, page + 1))}
            className="inline-flex items-center gap-1 rounded border border-[#E9E3D9] bg-white px-2.5 py-1 font-medium text-[#20262B] disabled:opacity-45"
          >
            Next <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
