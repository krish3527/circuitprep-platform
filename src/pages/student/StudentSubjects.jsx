import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Layers } from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { StatusBadge } from '../../components/common/StatusBadge';
import { EmptyState } from '../../components/common/EmptyState';
import { usePlatform } from '../../context/PlatformContext';

export function StudentSubjects() {
  const { subjects, sessions, activities, questions } = usePlatform();

  return (
    <div>
      <PageHeader
        title="My Subjects"
        description="Enrolled engineering courses and available practice modules."
      />

      {subjects.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No subjects available yet."
          description="Subjects created and published by faculty or administrators will appear here."
          action={
            <Link
              to="/student/sessions"
              className="rounded-md bg-[#16866A] px-4 py-2 text-xs font-medium text-white hover:bg-[#126D56]"
            >
              View Practice Sessions
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {subjects.map((sub) => {
            const subSessions = sessions.filter((s) => s.subjectId === sub.id);
            const subActivities = activities.filter((a) => a.subjectId === sub.id);
            const subQuestions = questions.filter(
              (q) => q.subjectId === sub.id && q.status === 'published'
            );

            return (
              <div
                key={sub.id}
                className="rounded-lg border border-[#E5E9EF] bg-white p-5 shadow-[0_1px_2px_rgba(20,40,63,0.03)]"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="space-y-2 max-w-2xl">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded bg-[#14283F] px-2 py-0.5 font-mono text-xs font-semibold text-white">
                        {sub.code}
                      </span>
                      <StatusBadge label={sub.status} />
                      <span className="text-xs text-[#687586]">{sub.semester}</span>
                    </div>
                    <h2 className="text-lg font-semibold text-[#14283F]">{sub.name}</h2>
                    <p className="text-xs text-[#687586] leading-relaxed">{sub.description}</p>
                  </div>

                  <div className="flex shrink-0 flex-col items-start sm:items-end gap-2">
                    <div className="text-xs text-[#687586]">
                      Coordinator:{' '}
                      <span className="font-medium text-[#14283F]">
                        {sub.coordinator || '—'}
                      </span>
                    </div>
                    {sub.status === 'active' ? (
                      <Link
                        to="/student/sessions"
                        className="inline-flex items-center gap-1.5 rounded-md bg-[#16866A] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#126D56]"
                      >
                        Open Practice Sessions
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    ) : (
                      <span className="rounded border border-[#E5E9EF] bg-[#F7F8FA] px-3 py-1.5 text-xs text-[#687586]">
                        Draft Subject
                      </span>
                    )}
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-6 border-t border-[#E5E9EF] pt-3 text-xs text-[#687586] tabular-nums">
                  <span className="inline-flex items-center gap-1.5">
                    <Layers className="h-3.5 w-3.5 text-[#16866A]" />
                    <strong className="text-[#14283F]">{subSessions.length}</strong> Session Blocks
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <BookOpen className="h-3.5 w-3.5 text-[#14283F]" />
                    <strong className="text-[#14283F]">{subActivities.length}</strong> Practical
                    Activities
                  </span>
                  <span>
                    <strong className="text-[#14283F]">{subQuestions.length}</strong> Published
                    Questions
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
