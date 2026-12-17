import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Activity, ShieldAlert } from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { EmptyState } from '../../components/common/EmptyState';
import { usePlatform } from '../../context/PlatformContext';

export function AdminOverview() {
  const { users, subjects, sessions, questions, adminLogs, contentFlags } = usePlatform();
  const [ledgerTab, setLedgerTab] = useState('audit'); // 'audit' | 'flags'

  const totalStudents = users.filter((u) => u.role === 'student').length;
  const totalFaculty = users.filter((u) => u.role === 'faculty').length;

  return (
    <div className="space-y-7">
      <PageHeader
        eyebrow="Platform Administration · SRMIST EEE"
        title="Admin Operations Console"
        description="Manage registered users, faculty directory, subject organization, permissions, and system configuration."
        actions={
          <Link
            to="/admin/users"
            className="inline-flex items-center gap-1.5 rounded-md bg-[#BE5103] px-4 py-2 text-xs font-semibold text-white hover:bg-[#B7410E]"
          >
            Open User Management
          </Link>
        }
      />

      {/* Single Segmented Operational Metrics Bar (Zero floating StatCards) */}
      <section className="grid grid-cols-2 divide-y divide-[#E9E3D9] border border-[#E9E3D9] bg-white sm:grid-cols-4 sm:divide-x sm:divide-y-0">
        {[
          { label: 'Registered Students', value: totalStudents, sub: 'Directory count' },
          { label: 'Registered Faculty', value: totalFaculty, sub: 'Directory count' },
          { label: 'Academic Subjects', value: subjects.length, sub: subjects[0]?.code || 'Catalog' },
          { label: 'Session Blocks', value: sessions.length, sub: `${questions.length} questions` },
        ].map((m) => (
          <div key={m.label} className="px-5 py-4">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#70777D]">
              {m.label}
            </div>
            <div className="mt-1 text-2xl font-bold text-[#20262B] tabular-nums">{m.value}</div>
            <div className="mt-0.5 text-[11px] text-[#70777D]">{m.sub}</div>
          </div>
        ))}
      </section>

      {/* Two-Pane Governance Console */}
      <section className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left: Directory & Governance Table */}
        <div className="lg:col-span-6 space-y-3">
          <h2 className="text-sm font-bold uppercase tracking-wider text-[#20262B]">
            Administrative Modules
          </h2>
          <div className="overflow-hidden border border-[#E9E3D9] bg-white">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#E9E3D9] bg-[#FAF8F4] text-[11px] font-bold uppercase text-[#70777D]">
                  <th className="py-2.5 pl-4 pr-3">Module</th>
                  <th className="py-2.5 px-3">Scope</th>
                  <th className="py-2.5 pl-3 pr-4 text-right">Open</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E9E3D9]">
                {[
                  { to: '/admin/users', name: 'User Management', scope: 'All @srmist.edu.in accounts' },
                  { to: '/admin/students', name: 'Student Management', scope: 'Student roster & status' },
                  { to: '/admin/faculty', name: 'Faculty Management', scope: 'Department instructors' },
                  { to: '/admin/subjects', name: 'Subject Management', scope: 'Courses & coordinators' },
                  { to: '/admin/sessions', name: 'Session Management', scope: 'S4–S5, S9–S10, S14–S15' },
                  { to: '/admin/content', name: 'Content Management', scope: 'Moderation & flag review' },
                  { to: '/admin/roles', name: 'Role Management', scope: 'RBAC permissions matrix' },
                  { to: '/admin/settings', name: 'Platform Settings', scope: 'Domain & API configuration' },
                ].map((row) => (
                  <tr key={row.to} className="hover:bg-[#FAF8F4]/70">
                    <td className="py-3 pl-4 pr-3 font-semibold text-[#20262B]">{row.name}</td>
                    <td className="py-3 px-3 text-[#70777D]">{row.scope}</td>
                    <td className="py-3 pl-3 pr-4 text-right">
                      <Link
                        to={row.to}
                        className="font-semibold text-[#069494] hover:text-[#BE5103]"
                      >
                        Manage →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: Tabbed Audit & Moderation Ledger */}
        <div className="lg:col-span-6 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold uppercase tracking-wider text-[#20262B]">
              Operations Ledger
            </h2>
            <div className="inline-flex border border-[#E9E3D9] bg-white text-xs">
              <button
                type="button"
                onClick={() => setLedgerTab('audit')}
                className={`px-3 py-1 font-semibold ${
                  ledgerTab === 'audit'
                    ? 'bg-[#20262B] text-white'
                    : 'text-[#70777D] hover:text-[#20262B]'
                }`}
              >
                Audit Activity
              </button>
              <button
                type="button"
                onClick={() => setLedgerTab('flags')}
                className={`px-3 py-1 font-semibold ${
                  ledgerTab === 'flags'
                    ? 'bg-[#20262B] text-white'
                    : 'text-[#70777D] hover:text-[#20262B]'
                }`}
              >
                Content Flags
              </button>
            </div>
          </div>

          <div className="border border-[#E9E3D9] bg-white">
            {ledgerTab === 'audit' ? (
              adminLogs.length === 0 ? (
                <EmptyState
                  borderless
                  illustration="waveform"
                  icon={Activity}
                  title="No platform activity recorded yet"
                  description="Account onboarding, role modifications, and publishing actions will appear here once connected to the backend."
                />
              ) : null
            ) : contentFlags.length === 0 ? (
              <EmptyState
                borderless
                illustration="users"
                icon={ShieldAlert}
                title="No content flags pending"
                description="Flagged questions and faculty review items will appear here for moderation."
              />
            ) : null}
          </div>
        </div>
      </section>
    </div>
  );
}
