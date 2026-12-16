import React, { useState } from 'react';
import { CheckCircle2, Save } from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { usePlatform } from '../../context/PlatformContext';

export function AdminSettings() {
  const { systemSettings, updateSystemSettings } = usePlatform();
  const [form, setForm] = useState(systemSettings);
  const [saved, setSaved] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    updateSystemSettings(form);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="max-w-3xl">
      <PageHeader
        title="System Settings"
        description="Configure institutional domain policies, academic term metadata, and platform-wide banners."
      />

      {saved && (
        <div className="mb-4 flex items-center gap-2 rounded-md border border-[#16866A]/30 bg-[#EEF7F4] px-4 py-2.5 text-xs font-medium text-[#126D56]">
          <CheckCircle2 className="h-4 w-4" />
          System settings saved locally.
        </div>
      )}

      <form
        onSubmit={handleSave}
        className="rounded-lg border border-[#E5E9EF] bg-white p-6 space-y-5 text-xs"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block font-medium text-[#24364B]">Institution Display Name</label>
            <input
              type="text"
              value={form.institutionName}
              onChange={(e) => setForm({ ...form, institutionName: e.target.value })}
              className="mt-1.5 w-full rounded-md border border-[#E5E9EF] px-3 py-2 text-sm text-[#14283F]"
            />
          </div>
          <div>
            <label className="block font-medium text-[#24364B]">Academic Term</label>
            <input
              type="text"
              value={form.academicYear}
              onChange={(e) => setForm({ ...form, academicYear: e.target.value })}
              className="mt-1.5 w-full rounded-md border border-[#E5E9EF] px-3 py-2 text-sm text-[#14283F]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block font-medium text-[#24364B]">Allowed University Domain</label>
            <input
              type="text"
              value={form.allowedDomain}
              disabled
              className="mt-1.5 w-full rounded-md border border-[#E5E9EF] bg-[#F7F8FA] px-3 py-2 font-mono text-sm text-[#687586]"
            />
          </div>
          <div className="flex items-end pb-2">
            <label className="inline-flex items-center gap-2 cursor-pointer text-[#14283F]">
              <input
                type="checkbox"
                checked={form.enforceSrmEmail}
                onChange={(e) => setForm({ ...form, enforceSrmEmail: e.target.checked })}
                className="h-4 w-4 accent-[#16866A]"
              />
              <span className="font-medium">Enforce @srmist.edu.in domain validation</span>
            </label>
          </div>
        </div>

        <div>
          <label className="block font-medium text-[#24364B]">Platform Announcement Notice</label>
          <textarea
            rows={2}
            value={form.platformNotice}
            onChange={(e) => setForm({ ...form, platformNotice: e.target.value })}
            className="mt-1.5 w-full rounded-md border border-[#E5E9EF] p-3 text-sm text-[#14283F]"
          />
        </div>

        <div className="space-y-2 border-t border-[#E5E9EF] pt-4">
          <label className="flex items-center gap-2 cursor-pointer text-[#24364B]">
            <input
              type="checkbox"
              checked={form.allowPracticeWithoutTimer}
              onChange={(e) =>
                setForm({ ...form, allowPracticeWithoutTimer: e.target.checked })
              }
              className="h-4 w-4 accent-[#16866A]"
            />
            <span>Allow students to solve activities in untimed Practice Mode</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer text-[#24364B]">
            <input
              type="checkbox"
              checked={form.requireFacultyReviewBeforePublish}
              onChange={(e) =>
                setForm({ ...form, requireFacultyReviewBeforePublish: e.target.checked })
              }
              className="h-4 w-4 accent-[#16866A]"
            />
            <span>Require admin moderation before publishing new subjects</span>
          </label>
        </div>

        <div className="flex justify-end border-t border-[#E5E9EF] pt-4">
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-md bg-[#16866A] px-4 py-2 text-xs font-medium text-white hover:bg-[#126D56]"
          >
            <Save className="h-3.5 w-3.5" />
            Save System Settings
          </button>
        </div>
      </form>
    </div>
  );
}
