import React from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Database,
  FileEdit,
  FolderPlus,
  Layers,
  ListChecks,
  PlusCircle,
  Users,
} from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { StatCard } from '../../components/common/StatCard';
import { StatusBadge } from '../../components/common/StatusBadge';
import { EmptyState } from '../../components/common/EmptyState';
import { usePlatform } from '../../context/PlatformContext';

export function FacultyOverview() {
  const { subjects, sessions, activities, questions } = usePlatform();

  const publishedQuestions = questions.filter((q) => q.status === 'published');
  const draftQuestions = questions.filter((q) => q.status === 'draft');
  const totalAttempts = questions.reduce((sum, q) => sum + (q.attemptCount || 0), 0);

  const highIncorrect = [...publishedQuestions]
    .filter((q) => (q.attemptCount || 0) > 0)
    .sort((a, b) => (b.incorrectRate || 0) - (a.incorrectRate || 0))
    .slice(0, 5);

  return (
    <div>
      <PageHeader
        title="Faculty Content Management"
        description="Manage subjects, practice activities, question banks, and learning resources."
        actions={
          <>
            <Link
              to="/faculty/resources"
              className="inline-flex items-center gap-1.5 rounded-md border border-[#E5E9EF] bg-white px-3.5 py-2 text-xs font-medium text-[#14283F] hover:bg-[#F7F8FA]"
            >
              <FolderPlus className="h-3.5 w-3.5" />
              Upload Resource
            </Link>
            <Link
              to="/faculty/questions/new"
              className="inline-flex items-center gap-1.5 rounded-md bg-[#16866A] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#126D56]"
            >
              <PlusCircle className="h-3.5 w-3.5" />
              Add Question
            </Link>
          </>
        }
      />

      {/* Primary KPI Grid */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Subjects" value={subjects.length} icon={BookOpen} />
        <StatCard label="Practice Sessions" value={sessions.length} icon={Layers} />
        <StatCard label="Practical Activities" value={activities.length} icon={ListChecks} />
        <StatCard
          label="Total Student Attempts"
          value={totalAttempts}
          icon={Users}
          accent
        />
      </div>

      {/* Question Bank Breakdown */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Total Questions" value={questions.length} icon={Database} />
        <StatCard
          label="Published Questions"
          value={publishedQuestions.length}
          hint="Live in student practice"
          icon={CheckCircle2}
          accent
        />
        <StatCard
          label="Draft Questions"
          value={draftQuestions.length}
          hint="Saved for review"
          icon={FileEdit}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Drafts Queue */}
        <div className="lg:col-span-5 rounded-lg border border-[#E5E9EF] bg-white overflow-hidden">
          <div className="flex items-center justify-between border-b border-[#E5E9EF] bg-[#F7F8FA] px-4 py-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[#14283F]">
              Draft Questions
            </h2>
            <Link to="/faculty/questions" className="text-xs font-medium text-[#16866A] hover:underline">
              Question Bank
            </Link>
          </div>
          {questions.length === 0 ? (
            <div className="p-5">
              <EmptyState
                icon={Database}
                title="No questions added yet."
                description="Your question bank is currently empty."
                action={
                  <Link
                    to="/faculty/questions/new"
                    className="rounded-md bg-[#16866A] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-[#126D56]"
                  >
                    Add First Question
                  </Link>
                }
              />
            </div>
          ) : draftQuestions.length === 0 ? (
            <div className="p-5 text-xs text-[#687586]">
              No draft questions pending. All authored questions are published.
            </div>
          ) : (
            <div className="divide-y divide-[#E5E9EF]">
              {draftQuestions.map((q) => (
                <div key={q.id} className="flex items-center justify-between gap-3 px-4 py-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-[#16866A]">
                        {q.id}
                      </span>
                      <StatusBadge label="draft" />
                    </div>
                    <p className="mt-1 truncate text-xs font-medium text-[#14283F]">{q.title}</p>
                  </div>
                  <Link
                    to={`/faculty/questions/${q.id}/edit`}
                    className="shrink-0 rounded border border-[#E5E9EF] bg-white px-2.5 py-1 text-xs font-medium text-[#14283F] hover:border-[#16866A]"
                  >
                    Edit
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* High Incorrect Rate / Activities Starter */}
        <div className="lg:col-span-7 rounded-lg border border-[#E5E9EF] bg-white overflow-hidden">
          <div className="flex items-center justify-between border-b border-[#E5E9EF] bg-[#F7F8FA] px-4 py-3">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 text-[#14283F]" />
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[#14283F]">
                Frequently Incorrect Questions
              </h2>
            </div>
            <Link
              to="/faculty/performance"
              className="text-xs font-medium text-[#16866A] hover:underline"
            >
              Student Performance
            </Link>
          </div>
          {highIncorrect.length === 0 ? (
            <div className="p-5">
              <EmptyState
                icon={ListChecks}
                title={
                  activities.length === 0
                    ? 'Create your first practice activity.'
                    : 'No student attempt metrics yet.'
                }
                description={
                  activities.length === 0
                    ? 'Add practical activities under session blocks S4–S5, S9–S10, or S14–S15 to organize questions.'
                    : 'Question difficulty and error rates will appear here once students attempt published questions.'
                }
                action={
                  activities.length === 0 ? (
                    <Link
                      to="/faculty/activities"
                      className="rounded-md bg-[#16866A] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-[#126D56]"
                    >
                      Manage Activities
                    </Link>
                  ) : null
                }
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#E5E9EF] text-[11px] font-semibold uppercase text-[#687586]">
                    <th className="py-2.5 pl-4 pr-3">ID</th>
                    <th className="py-2.5 px-3">Question</th>
                    <th className="py-2.5 px-3">Attempts</th>
                    <th className="py-2.5 pl-3 pr-4 text-right">Error Rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E9EF]">
                  {highIncorrect.map((q) => (
                    <tr key={q.id} className="hover:bg-[#F7F8FA]/70">
                      <td className="py-2.5 pl-4 pr-3 font-mono font-semibold text-[#14283F]">
                        {q.id}
                      </td>
                      <td className="py-2.5 px-3 font-medium text-[#14283F]">{q.title}</td>
                      <td className="py-2.5 px-3 tabular-nums text-[#687586]">{q.attemptCount}</td>
                      <td className="py-2.5 pl-3 pr-4 text-right tabular-nums font-semibold text-[#14283F]">
                        {q.incorrectRate}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
