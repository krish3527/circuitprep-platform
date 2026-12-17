import React from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  BookOpen,
  Briefcase,
  Database,
  GraduationCap,
  KeyRound,
  Layers,
  ShieldAlert,
} from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { StatCard } from '../../components/common/StatCard';
import { EmptyState } from '../../components/common/EmptyState';
import { usePlatform } from '../../context/PlatformContext';

export function AdminOverview() {
  const { users, subjects, sessions, questions, adminLogs, contentFlags } = usePlatform();

  const totalStudents = users.filter((u) => u.role === 'student').length;
  const totalFaculty = users.filter((u) => u.role === 'faculty').length;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Platform Governance · SRMIST EEE"
        title="Admin Overview"
        description="Operational visibility across university accounts, subject catalogs, role permissions, and content moderation."
        actions={
          <Link
            to="/admin/users"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#BE5103] px-4 py-2 text-xs font-semibold text-white hover:bg-[#B7410E]"
          >
            Manage Users
          </Link>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Registered Students"
          value={totalStudents}
          hint="Awaiting backend sync"
          icon={GraduationCap}
          tone="orange"
        />
        <StatCard
          label="Registered Faculty"
          value={totalFaculty}
          hint="Awaiting backend sync"
          icon={Briefcase}
          tone="teal"
        />
        <StatCard
          label="Academic Subjects"
          value={subjects.length}
          hint={subjects[0]?.name || ''}
          icon={BookOpen}
          tone="gold"
        />
        <StatCard
          label="Session Blocks"
          value={sessions.length}
          hint={`${questions.length} questions stored`}
          icon={Layers}
          tone="neutral"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold uppercase tracking-wider text-[#70777D]">
              Platform Audit Activity
            </h2>
            <span className="text-[11px] font-mono text-[#70777D]">GET /api/v1/audit</span>
          </div>
          {adminLogs.length === 0 ? (
            <EmptyState
              illustration="waveform"
              icon={Activity}
              title="No platform activity recorded yet"
              description="User onboarding, role updates, and content publishing events will be logged here once connected to PostgreSQL."
            />
          ) : null}
        </div>

        <div className="lg:col-span-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold uppercase tracking-wider text-[#70777D]">
              Moderation &amp; Role Shortcuts
            </h2>
            <Link
              to="/admin/roles"
              className="text-xs font-semibold text-[#069494] hover:underline"
            >
              Role Matrix →
            </Link>
          </div>

          {contentFlags.length === 0 ? (
            <EmptyState
              illustration="users"
              icon={ShieldAlert}
              title="No content flags pending"
              description="Reported items or draft approvals from faculty will appear here."
              action={
                <div className="flex flex-wrap justify-center gap-2">
                  <Link
                    to="/admin/roles"
                    className="inline-flex items-center gap-1 rounded-lg border border-[#E9E3D9] bg-[#FAF8F4] px-3 py-1.5 text-xs font-semibold text-[#20262B] hover:border-[#BE5103]"
                  >
                    <KeyRound className="h-3.5 w-3.5 text-[#BE5103]" />
                    Role Management
                  </Link>
                  <Link
                    to="/admin/content"
                    className="inline-flex items-center gap-1 rounded-lg border border-[#E9E3D9] bg-[#FAF8F4] px-3 py-1.5 text-xs font-semibold text-[#20262B] hover:border-[#069494]"
                  >
                    <Database className="h-3.5 w-3.5 text-[#069494]" />
                    Content Oversight
                  </Link>
                </div>
              }
            />
          ) : null}
        </div>
      </div>
    </div>
  );
}
