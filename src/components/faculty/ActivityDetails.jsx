import React from 'react';
import { FileText, X } from 'lucide-react';
import { StatusBadge } from '../common/StatusBadge';

export function ActivityDetails({ activity, session, subject, onClose, onEdit }) {
  if (!activity) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#20262B]/55 p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto border border-[#E9E3D9] bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-[#E9E3D9] bg-[#FAF8F4] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <span className="font-mono text-xs font-bold text-[#BE5103]">
              {activity.code}
            </span>
            <StatusBadge label={activity.status} />
            {session && (
              <span className="text-xs font-semibold text-[#069494]">{session.code}</span>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1 text-[#70777D] hover:text-[#20262B]"
            aria-label="Close details"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6 space-y-5 text-xs">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#70777D]">
              {subject?.name || 'Subject'} · Order #{activity.order}
            </p>
            <h3 className="mt-1 text-lg font-bold text-[#20262B]">{activity.title}</h3>
            <p className="mt-1.5 text-sm text-[#70777D] leading-relaxed">
              {activity.description}
            </p>
          </div>

          {activity.objectives?.length > 0 && (
            <div className="border-t border-[#E9E3D9] pt-4">
              <h4 className="font-bold uppercase tracking-wider text-[#20262B] mb-2">
                Learning Objectives
              </h4>
              <ul className="list-disc pl-5 space-y-1 text-[#20262B]">
                {activity.objectives.map((obj, idx) => (
                  <li key={idx}>{obj}</li>
                ))}
              </ul>
            </div>
          )}

          {activity.instructions && (
            <div className="border-t border-[#E9E3D9] pt-4">
              <h4 className="font-bold uppercase tracking-wider text-[#20262B] mb-1.5">
                Activity Instructions
              </h4>
              <p className="text-[#20262B] leading-relaxed">{activity.instructions}</p>
            </div>
          )}

          {activity.formulas?.length > 0 && (
            <div className="border-t border-[#E9E3D9] pt-4">
              <h4 className="font-bold uppercase tracking-wider text-[#20262B] mb-2">
                Related Formulas &amp; Concepts
              </h4>
              <div className="divide-y divide-[#E9E3D9] border border-[#E9E3D9]">
                {activity.formulas.map((f, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between px-3.5 py-2 bg-[#FAF8F4]"
                  >
                    <span className="font-semibold text-[#20262B]">{f.label}</span>
                    <code className="font-mono text-[#BE5103]">{f.expression}</code>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activity.supportingFiles?.length > 0 && (
            <div className="border-t border-[#E9E3D9] pt-4">
              <h4 className="font-bold uppercase tracking-wider text-[#20262B] mb-2">
                Supporting Materials
              </h4>
              <div className="space-y-2">
                {activity.supportingFiles.map((file) => (
                  <div
                    key={file.id}
                    className="flex items-center justify-between border border-[#E9E3D9] px-3 py-2"
                  >
                    <span className="inline-flex items-center gap-2 font-medium text-[#20262B]">
                      <FileText className="h-3.5 w-3.5 text-[#069494]" />
                      {file.name}
                    </span>
                    <span className="text-[#70777D]">
                      {file.type} · {file.size}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-[#E9E3D9] bg-[#FAF8F4] px-6 py-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-[#E9E3D9] bg-white px-4 py-1.5 text-xs font-semibold text-[#20262B]"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onEdit(activity);
            }}
            className="rounded-md bg-[#BE5103] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#B7410E]"
          >
            Edit Activity
          </button>
        </div>
      </div>
    </div>
  );
}
