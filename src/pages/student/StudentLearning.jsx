import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Layers } from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { StatusBadge } from '../../components/common/StatusBadge';
import { EmptyState } from '../../components/common/EmptyState';
import { usePlatform } from '../../context/PlatformContext';

export function StudentLearning() {
  const { subjects, sessions, activities, materials } = usePlatform();

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Curriculum & Materials"
        title="My Learning"
        description="Explore your enrolled EEE subjects, session structure, and faculty-published learning resources."
      />

      {subjects.length === 0 ? (
        <EmptyState
          title="No subjects assigned yet"
          description="Subjects will appear here once published by your department."
        />
      ) : (
        <div className="space-y-5">
          {subjects.map((sub) => {
            const subSessions = sessions.filter((s) => s.subjectId === sub.id);
            const subActivities = activities.filter(
              (a) => a.subjectId === sub.id && a.status === 'published'
            );

            return (
              <div
                key={sub.id}
                className="rounded-2xl border border-[#E9E3D9] bg-white p-6 shadow-xs"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="space-y-2 max-w-2xl">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-[#BE5103] px-2.5 py-0.5 font-mono text-xs font-bold text-white">
                        {sub.code}
                      </span>
                      <StatusBadge label={sub.status} />
                      <span className="text-xs text-[#70777D]">{sub.department}</span>
                    </div>
                    <h2 className="text-xl font-bold text-[#20262B]">{sub.name}</h2>
                    <p className="text-sm text-[#70777D] leading-relaxed">{sub.description}</p>
                  </div>

                  <Link
                    to="/student/sessions"
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[#069494] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#057d7d]"
                  >
                    <span>Explore Sessions</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>

                <div className="mt-5 grid grid-cols-1 gap-3 border-t border-[#E9E3D9] pt-4 sm:grid-cols-3">
                  {subSessions.map((ses) => (
                    <Link
                      key={ses.id}
                      to={`/student/sessions?block=${ses.id}`}
                      className="rounded-xl border border-[#E9E3D9] bg-[#FAF8F4] p-3.5 hover:border-[#BE5103]"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-[#BE5103]">{ses.code}</span>
                        <Layers className="h-3.5 w-3.5 text-[#069494]" />
                      </div>
                      <p className="mt-1 text-xs font-semibold text-[#20262B]">{ses.title}</p>
                    </Link>
                  ))}
                </div>

                {subActivities.length === 0 && materials.length === 0 && (
                  <p className="mt-4 text-xs text-[#70777D]">
                    Study materials and practical activities will appear here once uploaded by
                    faculty.
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
