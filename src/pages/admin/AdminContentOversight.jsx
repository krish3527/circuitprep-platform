import React, { useState } from 'react';
import { CheckCircle2, Database, ShieldAlert } from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { StatusBadge } from '../../components/common/StatusBadge';
import { EmptyState } from '../../components/common/EmptyState';
import { usePlatform } from '../../context/PlatformContext';

export function AdminContentOversight() {
  const { questions, contentFlags, updateQuestion, resolveContentFlag } = usePlatform();
  const [statusTab, setStatusTab] = useState('all');

  const filteredQuestions = questions.filter((q) =>
    statusTab === 'all' ? true : q.status === statusTab
  );

  return (
    <div>
      <PageHeader
        title="Content Management & Oversight"
        description="Review faculty-authored questions, monitor draft/published states, and resolve flagged items."
      />

      {/* Flagged Content Review Panel */}
      <div className="mb-6 overflow-hidden rounded-lg border border-[#E5E9EF] bg-white">
        <div className="flex items-center gap-2 border-b border-[#E5E9EF] bg-[#F7F8FA] px-4 py-3">
          <ShieldAlert className="h-4 w-4 text-[#14283F]" />
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[#14283F]">
            Reported &amp; Quality-Flagged Content
          </h2>
        </div>
        {contentFlags.length === 0 ? (
          <div className="p-5">
            <EmptyState
              icon={ShieldAlert}
              title="No flagged content items."
              description="Content moderation alerts and faculty review flags will appear here."
            />
          </div>
        ) : (
          <div className="divide-y divide-[#E5E9EF]">
            {contentFlags.map((flag) => (
              <div
                key={flag.id}
                className="flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="space-y-1 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-semibold text-[#14283F]">
                      {flag.questionId}
                    </span>
                    <StatusBadge label={flag.status} />
                    <span className="text-[#687586]">{flag.createdAt}</span>
                  </div>
                  <p className="text-[#14283F]">{flag.reason}</p>
                  <p className="text-[11px] text-[#687586]">Source: {flag.reportedBy}</p>
                </div>

                {flag.status === 'pending' && (
                  <button
                    type="button"
                    onClick={() => resolveContentFlag(flag.id, 'reviewed')}
                    className="inline-flex shrink-0 items-center gap-1 rounded border border-[#16866A]/30 bg-[#EEF7F4] px-3 py-1.5 text-xs font-medium text-[#16866A] hover:bg-[#16866A] hover:text-white"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Mark Reviewed
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Global Question Status Oversight */}
      <div className="mb-3 flex flex-wrap items-center gap-2">
        {['all', 'published', 'draft', 'archived'].map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStatusTab(st)}
            className={`rounded-md px-3 py-1.5 text-xs font-medium capitalize ${
              statusTab === st
                ? 'bg-[#14283F] text-white'
                : 'border border-[#E5E9EF] bg-white text-[#14283F]'
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      {filteredQuestions.length === 0 ? (
        <EmptyState
          icon={Database}
          title="No questions added yet."
          description="Questions authored by faculty will appear here for administrative oversight."
        />
      ) : (
        <div className="overflow-hidden rounded-lg border border-[#E5E9EF] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#E5E9EF] bg-[#F7F8FA] text-[11px] font-semibold uppercase text-[#687586]">
                  <th className="py-2.5 pl-4 pr-3">ID</th>
                  <th className="py-2.5 px-3">Title</th>
                  <th className="py-2.5 px-3">Author</th>
                  <th className="py-2.5 px-3">Type</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 pl-3 pr-4 text-right">Moderation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E9EF]">
                {filteredQuestions.map((q) => (
                  <tr key={q.id} className="hover:bg-[#F7F8FA]/70">
                    <td className="py-3 pl-4 pr-3 font-mono font-semibold text-[#14283F]">
                      {q.id}
                    </td>
                    <td className="py-3 px-3 font-medium text-[#14283F]">{q.title}</td>
                    <td className="py-3 px-3 text-[#687586]">{q.createdBy}</td>
                    <td className="py-3 px-3">
                      <StatusBadge label={q.type} />
                    </td>
                    <td className="py-3 px-3">
                      <StatusBadge label={q.status} />
                    </td>
                    <td className="py-3 pl-3 pr-4 text-right whitespace-nowrap">
                      {q.status !== 'published' ? (
                        <button
                          type="button"
                          onClick={() => updateQuestion(q.id, { status: 'published' })}
                          className="rounded border border-[#16866A]/30 bg-[#EEF7F4] px-2.5 py-1 text-[11px] font-medium text-[#16866A]"
                        >
                          Approve &amp; Publish
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => updateQuestion(q.id, { status: 'archived' })}
                          className="rounded border border-[#E5E9EF] bg-white px-2.5 py-1 text-[11px] font-medium text-[#687586]"
                        >
                          Archive
                        </button>
                      )}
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
