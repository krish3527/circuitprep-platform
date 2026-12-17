import React from 'react';
import { Check, Minus } from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';

const PERMISSIONS = [
  { capability: 'View assigned subjects & practice sessions', student: true, faculty: true, admin: true },
  { capability: 'Attempt practice questions & timed quizzes', student: true, faculty: false, admin: false },
  { capability: 'Author & publish questions / numericals', student: false, faculty: true, admin: true },
  { capability: 'Upload study PDFs & circuit diagrams', student: false, faculty: true, admin: true },
  { capability: 'View class-wide student performance analytics', student: false, faculty: true, admin: true },
  { capability: 'Manage university users & role assignments', student: false, faculty: false, admin: true },
  { capability: 'Configure @srmist.edu.in domain & system settings', student: false, faculty: false, admin: true },
];

export function AdminRoles() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Access Control"
        title="Role Management"
        description="Role-based access matrix separating Student, Faculty, and Administrator workspaces."
      />

      <div className="overflow-hidden rounded-xl border border-[#E9E3D9] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#E9E3D9] bg-[#FAF8F4] text-[11px] font-bold uppercase text-[#70777D]">
                <th className="py-3 pl-5 pr-3">Platform Capability</th>
                <th className="py-3 px-4 text-center">Student</th>
                <th className="py-3 px-4 text-center">Faculty</th>
                <th className="py-3 pl-4 pr-5 text-center">Admin</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E9E3D9]">
              {PERMISSIONS.map((row) => (
                <tr key={row.capability} className="hover:bg-[#FAF8F4]/70">
                  <td className="py-3.5 pl-5 pr-3 font-medium text-[#20262B]">
                    {row.capability}
                  </td>
                  {['student', 'faculty', 'admin'].map((r) => (
                    <td key={r} className="py-3.5 px-4 text-center">
                      {row[r] ? (
                        <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#E6F4F2] text-[#069494]">
                          <Check className="h-3.5 w-3.5" />
                        </span>
                      ) : (
                        <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#FAF8F4] text-[#70777D]">
                          <Minus className="h-3.5 w-3.5" />
                        </span>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
