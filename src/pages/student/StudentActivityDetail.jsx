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
            className="rounded-md bg-[#16866A] px-4 py-2 text-xs font-medium text-white"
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
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#687586] hover:text-[#14283F]"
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
              <span className="rounded bg-[#14283F] px-2 py-0.5 text-[11px] font-semibold text-white">
                {session.code}
              </span>
            )}
            <StatusBadge label={activity.difficulty} />
          </div>
        }
      />

      {/* Tabs: Practice Questions vs Concept, Formulas & Resources */}
      <div className="mb-5 flex flex-wrap items-center gap-2 border-b border-[#E5E9EF] pb-3">
        <button
          type="button"
          onClick={() => setActiveTab('practice')}
          className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-xs font-medium transition-colors ${
            activeTab === 'practice'
              ? 'bg-[#14283F] text-white'
              : 'border border-[#E5E9EF] bg-white text-[#24364B] hover:bg-[#F7F8FA]'
          }`}
        >
          <FlaskConical className="h-3.5 w-3.5" />
          Practice &amp; Test Solver ({activityQuestions.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('overview')}
          className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-xs font-medium transition-colors ${
            activeTab === 'overview'
              ? 'bg-[#14283F] text-white'
              : 'border border-[#E5E9EF] bg-white text-[#24364B] hover:bg-[#F7F8FA]'
          }`}
        >
          <BookOpen className="h-3.5 w-3.5" />
          Concept Notes, Formulas &amp; Resources
        </button>
      </div>

      {downloadNotice && (
        <div className="mb-4 rounded-md border border-[#16866A]/30 bg-[#EEF7F4] px-4 py-2.5 text-xs font-medium text-[#126D56]">
          {downloadNotice}
        </div>
      )}

      {activeTab === 'overview' ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-6">
            <section className="rounded-lg border border-[#E5E9EF] bg-white p-5">
              <div className="flex items-center gap-2 border-b border-[#E5E9EF] pb-2.5">
                <BookOpen className="h-4 w-4 text-[#16866A]" />
                <h2 className="text-sm font-semibold text-[#14283F]">Concept Introduction</h2>
              </div>
              <p className="mt-3 text-sm text-[#24364B] leading-relaxed">
                {activity.conceptIntro}
              </p>
            </section>

            <section className="rounded-lg border border-[#E5E9EF] bg-white overflow-hidden">
              <div className="flex items-center gap-2 border-b border-[#E5E9EF] bg-[#F7F8FA] px-5 py-3">
                <Sigma className="h-4 w-4 text-[#16866A]" />
                <h2 className="text-sm font-semibold text-[#14283F]">Important Formulas</h2>
              </div>
              <div className="divide-y divide-[#E5E9EF]">
                {(activity.formulas || []).map((f, idx) => (
                  <div
                    key={idx}
                    className="flex flex-col gap-1 px-5 py-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <div className="text-xs font-semibold text-[#14283F]">{f.label}</div>
                      {f.note && <div className="text-[11px] text-[#687586]">{f.note}</div>}
                    </div>
                    <code className="rounded border border-[#E5E9EF] bg-[#F7F8FA] px-3 py-1 font-mono text-xs font-medium text-[#14283F]">
                      {f.expression}
                    </code>
                  </div>
                ))}
              </div>
            </section>
          </div>

          <div className="lg:col-span-5">
            <section className="rounded-lg border border-[#E5E9EF] bg-white overflow-hidden">
              <div className="flex items-center gap-2 border-b border-[#E5E9EF] bg-[#F7F8FA] px-5 py-3">
                <FileText className="h-4 w-4 text-[#24364B]" />
                <h2 className="text-sm font-semibold text-[#14283F]">
                  Faculty-Uploaded Resources
                </h2>
              </div>
              <div className="divide-y divide-[#E5E9EF]">
                {(activity.resources || []).length === 0 ? (
                  <div className="p-5 text-xs text-[#687586]">
                    No PDF notes uploaded for this activity yet.
                  </div>
                ) : (
                  activity.resources.map((res) => (
                    <div key={res.id} className="flex items-center justify-between gap-3 px-5 py-3.5">
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-[#14283F]">{res.title}</p>
                        <p className="mt-0.5 text-[11px] text-[#687586]">
                          {res.type} · {res.size} · {res.uploadedBy}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleResourceOpen(res)}
                        className="inline-flex shrink-0 items-center gap-1 rounded border border-[#E5E9EF] bg-white px-2.5 py-1.5 text-xs font-medium text-[#14283F] hover:border-[#16866A] hover:text-[#16866A]"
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
            <div className="rounded-lg border border-[#E5E9EF] bg-white p-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#687586]">
                Quick Formula Reference
              </h3>
              <div className="mt-3 space-y-2.5">
                {(activity.formulas || []).map((f, idx) => (
                  <div key={idx} className="rounded border border-[#E5E9EF] bg-[#F7F8FA] p-2.5">
                    <div className="text-[11px] font-semibold text-[#14283F]">{f.label}</div>
                    <code className="mt-1 block font-mono text-xs text-[#16866A]">
                      {f.expression}
                    </code>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-lg border border-[#E5E9EF] bg-white p-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#687586]">
                Attached Study Material
              </h3>
              <div className="mt-2.5 space-y-2">
                {(activity.resources || []).map((res) => (
                  <button
                    key={res.id}
                    type="button"
                    onClick={() => handleResourceOpen(res)}
                    className="flex w-full items-center justify-between rounded border border-[#E5E9EF] px-3 py-2 text-left text-xs hover:border-[#16866A]"
                  >
                    <span className="truncate font-medium text-[#14283F]">{res.title}</span>
                    <span className="ml-2 shrink-0 text-[11px] text-[#16866A]">{res.type}</span>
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
