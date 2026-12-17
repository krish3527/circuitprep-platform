import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Layers } from 'lucide-react';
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
        description="Explore your assigned EEE subjects, syllabus session structure, and faculty study materials."
      />

      {subjects.length === 0 ? (
        <EmptyState
          title="No subjects assigned yet"
          description="Subjects will appear here once published by your department."
        />
      ) : (
        <div className="space-y-6">
          {subjects.map((sub) => {
            const subSessions = sessions.filter((s) => s.subjectId === sub.id);
            const subActivities = activities.filter(
              (a) => a.subjectId === sub.id && a.status === 'published'
            );

            return (
              <div key={sub.id} className="border border-[#E9E3D9] bg-white">
                <div className="flex flex-col gap-4 border-b border-[#E9E3D9] p-6 sm:flex-row sm:items-start sm:justify-between">
                  <div className="space-y-2 max-w-2xl">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-mono text-xs font-bold text-[#BE5103]">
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
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-md bg-[#069494] px-4 py-2 text-xs font-semibold text-white hover:bg-[#057d7d]"
                  >
                    <span>Explore Sessions</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>

                <div className="grid grid-cols-1 divide-y divide-[#E9E3D9] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
                  {subSessions.map((ses) => (
                    <Link
                      key={ses.id}
                      to={`/student/sessions?block=${ses.id}`}
                      className="p-4 hover:bg-[#FAF8F4] transition-colors"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-bold text-[#BE5103]">
                          {ses.code}
                        </span>
                        <Layers className="h-3.5 w-3.5 text-[#069494]" />
                      </div>
                      <p className="mt-1.5 text-xs font-semibold text-[#20262B]">{ses.title}</p>
                    </Link>
                  ))}
                </div>

                {subActivities.length === 0 && materials.length === 0 && (
                  <div className="border-t border-[#E9E3D9] bg-[#FAF8F4] px-6 py-3 text-xs text-[#70777D]">
                    Study materials and practical activities will appear here once uploaded by
                    faculty.
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
