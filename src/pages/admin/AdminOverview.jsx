import React from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Clock,
  Database,
  GraduationCap,
  ListChecks,
  ShieldAlert,
} from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { StatCard } from '../../components/common/StatCard';
import { StatusBadge } from '../../components/common/StatusBadge';
import { EmptyState } from '../../components/common/EmptyState';
import { usePlatform } from '../../context/PlatformContext';

export function AdminOverview() {
  const { users, subjects, activities, questions, contentFlags, adminLogs } = usePlatform();

  const totalStudents = users.filter((u) => u.role === 'student').length;
  const totalFaculty = users.filter((u) => u.role === 'faculty').length;
  const publishedCount = questions.filter((q) => q.status === 'published').length;
  const pendingCount =
    questions.filter((q) => q.status === 'draft').length +
    contentFlags.filter((f) => f.status === 'pending').length;

  return (
    <div>
      <PageHeader
        title="Platform Administration"
        description="User directory totals, subject and activity counts, content status, and platform audit logs."
        actions={
          <Link
            to="/admin/users"
            className="inline-flex items-center gap-1.5 rounded-md bg-[#14283F] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#14283F]/90"
          >
            Manage Users
          </Link>
        }
      />

      {/* Row 1: People & Curriculum */}
      <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Students" value={totalStudents} icon={GraduationCap} />
        <StatCard label="Total Faculty" value={totalFaculty} icon={Briefcase} />
        <StatCard label="Total Subjects" value={subjects.length} icon={BookOpen} />
        <StatCard label="Total Activities" value={activities.length} icon={ListChecks} />
      </div>

      {/* Row 2: Content & Review */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Total Questions" value={questions.length} icon={Database} />
        <StatCard
          label="Published Content"
          value={publishedCount}
          hint="Active in student question bank"
          icon={CheckCircle2}
          accent
        />
        <StatCard
          label="Pending Content"
          value={pendingCount}
          hint="Draft questions & review items"
          icon={Clock}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Recent Platform Activity */}
        <div className="lg:col-span-7 overflow-hidden rounded-lg border border-[#E5E9EF] bg-white">
          <div className="flex items-center justify-between border-b border-[#E5E9EF] bg-[#F7F8FA] px-4 py-3">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#14283F]">
              <Activity className="h-4 w-4 text-[#16866A]" />
              <span>Recent Platform Activity</span>
            </div>
            <span className="text-[11px] text-[#687586]">Audit Log</span>
          </div>
          {adminLogs.length === 0 ? (
            <div className="p-5">
              <EmptyState
                icon={Activity}
                title="Platform activity will appear here."
                description="Administrative actions, user updates, and content publishing events will be logged here."
              />
            </div>
          ) : (
            <div className="divide-y divide-[#E5E9EF]">
              {adminLogs.slice(0, 6).map((log) => (
                <div key={log.id} className="px-4 py-3 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-[#14283F]">{log.action}</p>
                    <p className="mt-0.5 text-[11px] text-[#687586]">
                      {log.actor} · <span className="capitalize">{log.role}</span>
                    </p>
                  </div>
                  <span className="shrink-0 font-mono text-[11px] text-[#687586]">
                    {log.timestamp}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Content Oversight Queue */}
        <div className="lg:col-span-5 overflow-hidden rounded-lg border border-[#E5E9EF] bg-white">
          <div className="flex items-center justify-between border-b border-[#E5E9EF] bg-[#F7F8FA] px-4 py-3">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#14283F]">
              <ShieldAlert className="h-4 w-4 text-[#14283F]" />
              <span>Content Review Queue</span>
            </div>
            <Link
              to="/admin/content"
              className="text-xs font-medium text-[#16866A] hover:underline"
            >
              Inspect all
            </Link>
          </div>
          {contentFlags.length === 0 ? (
            <div className="p-5">
              <EmptyState
                icon={ShieldAlert}
                title="No flagged content items."
                description="Reported questions or moderation alerts will appear here for review."
              />
            </div>
          ) : (
            <div className="divide-y divide-[#E5E9EF]">
              {contentFlags.map((flag) => (
                <div key={flag.id} className="px-4 py-3 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-semibold text-[#14283F]">
                      {flag.questionId}
                    </span>
                    <StatusBadge label={flag.status} />
                  </div>
                  <p className="text-xs text-[#14283F]">{flag.reason}</p>
                  <p className="text-[11px] text-[#687586]">
                    Reported by {flag.reportedBy} · {flag.createdAt}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
