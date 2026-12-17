import React from 'react';
import { Link } from 'react-router-dom';
import {
  Cpu,
  Database,
  FolderUp,
  Layers,
  PlusCircle,
} from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { EmptyState } from '../../components/common/EmptyState';
import { usePlatform } from '../../context/PlatformContext';

export function FacultyOverview() {
  const { subjects, sessions, questions, materials, diagrams } = usePlatform();

  const publishedCount = questions.filter((q) => q.status === 'published').length;
  const draftCount = questions.filter((q) => q.status === 'draft').length;

  return (
    <div className="space-y-7">
      <PageHeader
        eyebrow="Department of EEE · Content Authoring"
        title="Faculty Authoring Workspace"
        description="Create questions, upload study materials and circuit diagrams, and manage practice sessions."
        actions={
          <>
            <Link
              to="/faculty/materials"
              className="inline-flex items-center gap-1.5 rounded-md border border-[#E9E3D9] bg-white px-3.5 py-2 text-xs font-semibold text-[#20262B] hover:border-[#069494] hover:text-[#069494]"
            >
              <FolderUp className="h-3.5 w-3.5" />
              Upload Study Materials
            </Link>
            <Link
              to="/faculty/diagrams"
              className="inline-flex items-center gap-1.5 rounded-md border border-[#E9E3D9] bg-white px-3.5 py-2 text-xs font-semibold text-[#20262B] hover:border-[#069494] hover:text-[#069494]"
            >
              <Cpu className="h-3.5 w-3.5" />
              Upload Diagrams
            </Link>
            <Link
              to="/faculty/questions/new"
              className="inline-flex items-center gap-1.5 rounded-md bg-[#BE5103] px-4 py-2 text-xs font-semibold text-white hover:bg-[#B7410E]"
            >
              <PlusCircle className="h-3.5 w-3.5" />
              Add New Question
            </Link>
          </>
        }
      />

      {/* Asymmetrical 8 : 4 Authoring Workbench */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left: Curriculum & Content Pipeline Table */}
        <div className="lg:col-span-8 space-y-6">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-bold uppercase tracking-wider text-[#20262B]">
                Session Content Pipeline — {subjects[0]?.name || 'Electric Circuit Analysis'}
              </h2>
              <Link
                to="/faculty/sessions"
                className="text-xs font-semibold text-[#069494] hover:underline"
              >
                Manage sessions →
              </Link>
            </div>

            <div className="overflow-hidden border border-[#E9E3D9] bg-white">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[#E9E3D9] bg-[#FAF8F4] text-[11px] font-bold uppercase text-[#70777D]">
                      <th className="py-3 pl-4 pr-3">Session</th>
                      <th className="py-3 px-3">Title</th>
                      <th className="py-3 px-3 text-right">Published</th>
                      <th className="py-3 px-3 text-right">Drafts</th>
                      <th className="py-3 pl-3 pr-4 text-right">Author</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E9E3D9]">
                    {sessions.map((ses) => {
                      const pub = questions.filter(
                        (q) => q.sessionId === ses.id && q.status === 'published'
                      ).length;
                      const drf = questions.filter(
                        (q) => q.sessionId === ses.id && q.status === 'draft'
                      ).length;

                      return (
                        <tr key={ses.id} className="hover:bg-[#FAF8F4]/70">
                          <td className="py-3.5 pl-4 pr-3 font-mono font-bold text-[#BE5103] whitespace-nowrap">
                            {ses.code}
                          </td>
                          <td className="py-3.5 px-3 font-medium text-[#20262B]">
                            {ses.title}
                          </td>
                          <td className="py-3.5 px-3 text-right tabular-nums text-[#069494] font-semibold">
                            {pub}
                          </td>
                          <td className="py-3.5 px-3 text-right tabular-nums text-[#70777D]">
                            {drf}
                          </td>
                          <td className="py-3.5 pl-3 pr-4 text-right whitespace-nowrap">
                            <Link
                              to="/faculty/questions/new"
                              className="font-semibold text-[#BE5103] hover:underline"
                            >
                              + Question
                            </Link>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-bold uppercase tracking-wider text-[#20262B]">
                Question Bank Queue
              </h2>
              <Link
                to="/faculty/questions"
                className="text-xs font-semibold text-[#069494] hover:underline"
              >
                Open Question Bank →
              </Link>
            </div>
            <EmptyState
              illustration="circuit"
              icon={Database}
              title="No questions authored yet"
              description="Use Add New Question to compose Multiple Choice, Numerical, Descriptive, or Diagram-Based problems."
              action={
                <Link
                  to="/faculty/questions/new"
                  className="inline-flex items-center gap-1.5 rounded-md bg-[#BE5103] px-4 py-2 text-xs font-semibold text-white hover:bg-[#B7410E]"
                >
                  <PlusCircle className="h-3.5 w-3.5" />
                  Open Question Editor
                </Link>
              }
            />
          </div>
        </div>

        {/* Right: Authoring Ledger & FastAPI Endpoints */}
        <aside className="lg:col-span-4 space-y-6">
          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-[#20262B] mb-3">
              Authoring Summary
            </h2>
            <dl className="divide-y divide-[#E9E3D9] border-y border-[#E9E3D9] bg-white text-xs">
              {[
                { label: 'Active Subjects', val: subjects.length },
                { label: 'Practice Sessions', val: sessions.length },
                { label: 'Published Questions', val: publishedCount },
                { label: 'Draft Content', val: draftCount },
                { label: 'Uploaded Study Materials', val: materials.length },
                { label: 'Uploaded Circuit Diagrams', val: diagrams.length },
              ].map((item) => (
                <div
                  key={item.label}
                  className="flex items-center justify-between px-4 py-3"
                >
                  <dt className="text-[#70777D]">{item.label}</dt>
                  <dd className="font-bold text-[#20262B] tabular-nums">{item.val}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-[#20262B] mb-3">
              Quick Authoring Links
            </h2>
            <div className="divide-y divide-[#E9E3D9] border-y border-[#E9E3D9] bg-white text-xs">
              {[
                { to: '/faculty/activities', label: 'Manage Activities' },
                { to: '/faculty/numericals', label: 'Numerical Problems' },
                { to: '/faculty/quizzes', label: 'Quiz Scheduling & Rules' },
                { to: '/faculty/assessments', label: 'Assessments' },
                { to: '/faculty/performance', label: 'Student Performance' },
              ].map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className="flex items-center justify-between px-4 py-3 font-semibold text-[#20262B] hover:bg-[#FAF8F4] hover:text-[#BE5103]"
                >
                  <span>{link.label}</span>
                  <span className="text-[#069494]">→</span>
                </Link>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
