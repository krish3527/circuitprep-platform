import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Cpu,
  Database,
  FileEdit,
  FolderUp,
  Layers,
  PlusCircle,
} from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { StatCard } from '../../components/common/StatCard';
import { EmptyState } from '../../components/common/EmptyState';
import { CircuitTracePattern } from '../../components/circuit/CircuitVisuals';
import { usePlatform } from '../../context/PlatformContext';

export function FacultyOverview() {
  const { subjects, sessions, questions, materials, diagrams } = usePlatform();

  const publishedCount = questions.filter((q) => q.status === 'published').length;
  const draftCount = questions.filter((q) => q.status === 'draft').length;

  return (
    <div className="space-y-7">
      <PageHeader
        eyebrow="Department of EEE · Content Workspace"
        title="Faculty Authoring Overview"
        description="Curate Electric Circuit Analysis materials, author multi-format problems, and organize syllabus practice sessions."
        actions={
          <>
            <Link
              to="/faculty/materials"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E9E3D9] bg-white px-3.5 py-2 text-xs font-semibold text-[#20262B] hover:border-[#069494] hover:text-[#069494]"
            >
              <FolderUp className="h-3.5 w-3.5" />
              Upload Study Materials
            </Link>
            <Link
              to="/faculty/questions/new"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#BE5103] px-4 py-2 text-xs font-semibold text-white hover:bg-[#B7410E]"
            >
              <PlusCircle className="h-3.5 w-3.5" />
              Add New Question
            </Link>
          </>
        }
      />

      {/* Asymmetrical Top Banner + Stats */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="lg:col-span-5 relative overflow-hidden rounded-2xl border border-[#20262B] bg-gradient-to-br from-[#20262B] to-[#2B3238] p-6 text-white">
          <CircuitTracePattern
            tone="dark"
            className="absolute right-0 bottom-0 w-72 opacity-65"
          />
          <div className="relative z-10 space-y-3">
            <span className="inline-block rounded-md bg-[#069494] px-2.5 py-0.5 text-[11px] font-bold text-white">
              FastAPI Integration Ready
            </span>
            <h2 className="text-lg font-bold">Independent Faculty Content Studio</h2>
            <p className="text-xs text-white/80 leading-relaxed">
              Every question editor, diagram uploader, and study material form is structured for
              direct API submission without altering UI components.
            </p>
            <div className="pt-2 flex flex-wrap gap-2">
              <Link
                to="/faculty/diagrams"
                className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-semibold text-[#FFCE1B] hover:bg-white/15"
              >
                <Cpu className="h-3.5 w-3.5" />
                Upload Diagrams
              </Link>
              <Link
                to="/faculty/sessions"
                className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/15"
              >
                <Layers className="h-3.5 w-3.5" />
                Sessions ({sessions.length})
              </Link>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <StatCard
            label="Active Subjects"
            value={subjects.length}
            hint={subjects[0]?.name || 'Configured subjects'}
            icon={BookOpen}
            tone="teal"
          />
          <StatCard
            label="Practice Sessions"
            value={sessions.length}
            hint="S4–S5, S9–S10, S14–S15"
            icon={Layers}
            tone="orange"
          />
          <StatCard
            label="Published Questions"
            value={publishedCount}
            hint="Ready for student practice"
            icon={CheckCircle2}
            tone="teal"
          />
          <StatCard
            label="Draft Content"
            value={draftCount}
            hint={`${materials.length} materials · ${diagrams.length} diagrams`}
            icon={FileEdit}
            tone="gold"
          />
        </div>
      </div>

      {/* Bottom Split: Question Bank Empty State + Authoring Shortcuts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold uppercase tracking-wider text-[#70777D]">
              Question Bank Status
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
            description="Your department question bank is empty. Use the structured Question Editor to author MCQ, numerical, descriptive, or circuit-diagram problems."
            action={
              <Link
                to="/faculty/questions/new"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#BE5103] px-4 py-2 text-xs font-semibold text-white hover:bg-[#B7410E]"
              >
                <PlusCircle className="h-3.5 w-3.5" />
                Open Question Editor
              </Link>
            }
          />
        </div>

        <div className="lg:col-span-5 space-y-3">
          <h2 className="text-sm font-bold uppercase tracking-wider text-[#70777D]">
            Authoring Workflows
          </h2>
          <div className="divide-y divide-[#E9E3D9] overflow-hidden rounded-xl border border-[#E9E3D9] bg-white">
            {[
              {
                to: '/faculty/questions/new',
                title: 'Add New Question',
                sub: 'MCQ, Numerical, Descriptive, Diagram-based',
              },
              {
                to: '/faculty/materials',
                title: 'Upload Study Materials',
                sub: 'Lecture notes, lab manuals & formula PDFs',
              },
              {
                to: '/faculty/diagrams',
                title: 'Upload Circuit Diagrams',
                sub: 'Schematic figures for network analysis',
              },
              {
                to: '/faculty/quizzes',
                title: 'Manage Quizzes & Assessments',
                sub: 'Assemble timed evaluation sets',
              },
            ].map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="flex items-center justify-between px-4 py-3.5 hover:bg-[#FAF8F4] transition-colors"
              >
                <div>
                  <div className="text-xs font-bold text-[#20262B]">{item.title}</div>
                  <div className="text-[11px] text-[#70777D]">{item.sub}</div>
                </div>
                <ArrowRight className="h-4 w-4 text-[#BE5103]" />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
