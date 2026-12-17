import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, BookOpen, Download, FileText, FlaskConical, Sigma } from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { StatusBadge } from '../../components/common/StatusBadge';
import { EmptyState } from '../../components/common/EmptyState';
import { QuestionSolver } from '../../components/student/QuestionSolver';
import { usePlatform } from '../../context/PlatformContext';

export function StudentActivityDetail() {
  const { activityId } = useParams();
  const { activities, sessions, questions } = usePlatform();
  const [activeTab, setActiveTab] = useState('practice'); // 'overview' | 'practice'
  const [downloadNotice, setDownloadNotice] = useState('');

  const activity = activities.find((a) => a.id === activityId);
  if (!activity) {
    return (
      <EmptyState
        title="Activity not found"
        description="The requested practical activity could not be located."
        action={
          <Link
            to="/student/sessions"
            className="rounded-md bg-[#BE5103] px-4 py-2 text-xs font-medium text-white"
          >
            Back to Practice Sessions
          </Link>
        }
      />
    );
  }

  const session = sessions.find((s) => s.id === activity.sessionId);
  const activityQuestions = questions.filter(
    (q) => q.activityId === activity.id && q.status === 'published'
  );

  const handleResourceOpen = (res) => {
    setDownloadNotice(`Opened "${res.title}" (${res.type}, ${res.size}) in preview mode.`);
    setTimeout(() => setDownloadNotice(''), 4000);
  };

  return (
    <div>
      <div className="mb-4">
        <Link
          to="/student/sessions"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#70777D] hover:text-[#20262B]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Practice Sessions
        </Link>
      </div>

      <PageHeader
        title={`${activity.code}: ${activity.title}`}
        description={activity.description}
        badge={
          <div className="flex items-center gap-2">
            {session && (
              <span className="rounded-md bg-[#BE5103] px-2.5 py-0.5 text-[11px] font-bold text-white">
                {session.code}
              </span>
            )}
            <StatusBadge label={activity.difficulty} />
          </div>
        }
      />

      {/* Tabs: Practice Questions vs Concept, Formulas & Resources */}
      <div className="mb-5 flex flex-wrap items-center gap-2 border-b border-[#E9E3D9] pb-3">
        <button
          type="button"
          onClick={() => setActiveTab('practice')}
          className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
            activeTab === 'practice'
              ? 'bg-[#BE5103] text-white'
              : 'border border-[#E9E3D9] bg-white text-[#20262B] hover:bg-[#FAF8F4]'
          }`}
        >
          <FlaskConical className="h-3.5 w-3.5" />
          Practice &amp; Test Solver ({activityQuestions.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('overview')}
          className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
            activeTab === 'overview'
              ? 'bg-[#069494] text-white'
              : 'border border-[#E9E3D9] bg-white text-[#20262B] hover:bg-[#FAF8F4]'
          }`}
        >
          <BookOpen className="h-3.5 w-3.5" />
          Concept Notes, Formulas &amp; Resources
        </button>
      </div>

      {downloadNotice && (
        <div className="mb-4 rounded-md border border-[#BE5103]/30 bg-[#FFF4D8] px-4 py-2.5 text-xs font-medium text-[#B7410E]">
          {downloadNotice}
        </div>
      )}

      {activeTab === 'overview' ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-6">
            <section className="rounded-lg border border-[#E9E3D9] bg-white p-5">
              <div className="flex items-center gap-2 border-b border-[#E9E3D9] pb-2.5">
                <BookOpen className="h-4 w-4 text-[#BE5103]" />
                <h2 className="text-sm font-semibold text-[#20262B]">Concept Introduction</h2>
              </div>
              <p className="mt-3 text-sm text-[#20262B] leading-relaxed">
                {activity.conceptIntro}
              </p>
            </section>

            <section className="rounded-lg border border-[#E9E3D9] bg-white overflow-hidden">
              <div className="flex items-center gap-2 border-b border-[#E9E3D9] bg-[#FAF8F4] px-5 py-3">
                <Sigma className="h-4 w-4 text-[#BE5103]" />
                <h2 className="text-sm font-semibold text-[#20262B]">Important Formulas</h2>
              </div>
              <div className="divide-y divide-[#E9E3D9]">
                {(activity.formulas || []).map((f, idx) => (
                  <div
                    key={idx}
                    className="flex flex-col gap-1 px-5 py-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <div className="text-xs font-semibold text-[#20262B]">{f.label}</div>
                      {f.note && <div className="text-[11px] text-[#70777D]">{f.note}</div>}
                    </div>
                    <code className="rounded border border-[#E9E3D9] bg-[#FAF8F4] px-3 py-1 font-mono text-xs font-medium text-[#20262B]">
                      {f.expression}
                    </code>
                  </div>
                ))}
              </div>
            </section>
          </div>

          <div className="lg:col-span-5">
            <section className="rounded-lg border border-[#E9E3D9] bg-white overflow-hidden">
              <div className="flex items-center gap-2 border-b border-[#E9E3D9] bg-[#FAF8F4] px-5 py-3">
                <FileText className="h-4 w-4 text-[#20262B]" />
                <h2 className="text-sm font-semibold text-[#20262B]">
                  Faculty-Uploaded Resources
                </h2>
              </div>
              <div className="divide-y divide-[#E9E3D9]">
                {(activity.resources || []).length === 0 ? (
                  <div className="p-5 text-xs text-[#70777D]">
                    No PDF notes uploaded for this activity yet.
                  </div>
                ) : (
                  activity.resources.map((res) => (
                    <div key={res.id} className="flex items-center justify-between gap-3 px-5 py-3.5">
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-[#20262B]">{res.title}</p>
                        <p className="mt-0.5 text-[11px] text-[#70777D]">
                          {res.type} · {res.size} · {res.uploadedBy}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleResourceOpen(res)}
                        className="inline-flex shrink-0 items-center gap-1 rounded border border-[#E9E3D9] bg-white px-2.5 py-1.5 text-xs font-medium text-[#20262B] hover:border-[#BE5103] hover:text-[#BE5103]"
                      >
                        <Download className="h-3.5 w-3.5" />
                        Open
                      </button>
                    </div>
                  ))
                )}
              </div>
            </section>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <QuestionSolver
              title={`${activity.code}: ${activity.title}`}
              questions={activityQuestions}
              activityId={activity.id}
            />
          </div>

          {/* Quick Reference Formula Sidebar beside solver */}
          <aside className="lg:col-span-4 space-y-4">
            <div className="rounded-lg border border-[#E9E3D9] bg-white p-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#70777D]">
                Quick Formula Reference
              </h3>
              <div className="mt-3 space-y-2.5">
                {(activity.formulas || []).map((f, idx) => (
                  <div key={idx} className="rounded border border-[#E9E3D9] bg-[#FAF8F4] p-2.5">
                    <div className="text-[11px] font-semibold text-[#20262B]">{f.label}</div>
                    <code className="mt-1 block font-mono text-xs text-[#BE5103]">
                      {f.expression}
                    </code>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-lg border border-[#E9E3D9] bg-white p-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#70777D]">
                Attached Study Material
              </h3>
              <div className="mt-2.5 space-y-2">
                {(activity.resources || []).map((res) => (
                  <button
                    key={res.id}
                    type="button"
                    onClick={() => handleResourceOpen(res)}
                    className="flex w-full items-center justify-between rounded border border-[#E9E3D9] px-3 py-2 text-left text-xs hover:border-[#BE5103]"
                  >
                    <span className="truncate font-medium text-[#20262B]">{res.title}</span>
                    <span className="ml-2 shrink-0 text-[11px] text-[#BE5103]">{res.type}</span>
                  </button>
                ))}
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
