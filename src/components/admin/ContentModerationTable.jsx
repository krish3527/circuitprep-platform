import React from 'react';
import { Eye } from 'lucide-react';
import { StatusBadge } from '../common/StatusBadge';

export function ContentModerationTable({ items = [], onReview }) {
  return (
    <div className="overflow-hidden border border-[#E9E3D9] bg-white">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-[#E9E3D9] bg-[#FAF8F4] text-[11px] font-bold uppercase text-[#70777D]">
              <th className="py-3 pl-4 pr-3">Content Title</th>
              <th className="py-3 px-3">Content Type</th>
              <th className="py-3 px-3 hidden md:table-cell">Submitted By</th>
              <th className="py-3 px-3 hidden lg:table-cell">Subject / Session</th>
              <th className="py-3 px-3">Submission Status</th>
              <th className="py-3 pl-3 pr-4 text-right">Review Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E9E3D9]">
            {items.map((item) => (
              <tr key={item.id} className="hover:bg-[#FAF8F4]/70">
                <td className="py-3.5 pl-4 pr-3">
                  <div className="font-bold text-[#20262B]">{item.title}</div>
                  {item.flagReason && (
                    <p className="mt-0.5 text-[11px] text-[#B7410E] line-clamp-1">
                      {item.flagReason}
                    </p>
                  )}
                </td>
                <td className="py-3.5 px-3 whitespace-nowrap">
                  <StatusBadge label={item.contentType} />
                </td>
                <td className="py-3.5 px-3 hidden md:table-cell text-[#70777D]">
                  {item.submittedBy || '—'}
                </td>
                <td className="py-3.5 px-3 hidden lg:table-cell font-mono text-[#069494]">
                  {item.subjectSession || '—'}
                </td>
                <td className="py-3.5 px-3 whitespace-nowrap">
                  <StatusBadge label={item.status} />
                </td>
                <td className="py-3.5 pl-3 pr-4 text-right whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => onReview(item)}
                    className="inline-flex items-center gap-1.5 rounded-md border border-[#E9E3D9] bg-white px-3 py-1.5 text-xs font-semibold text-[#20262B] hover:border-[#BE5103] hover:text-[#BE5103]"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Review
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
