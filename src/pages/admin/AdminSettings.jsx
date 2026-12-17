import React, { useState } from 'react';
import { CheckCircle2, Save } from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { usePlatform } from '../../context/PlatformContext';

export function AdminSettings() {
  const { systemSettings, submitBackendAction } = usePlatform();
  const [form, setForm] = useState(systemSettings);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [feedback, setFeedback] = useState('');

  const confirmSave = () => {
    const res = submitBackendAction({
      resource: 'settings',
      method: 'PUT',
      payload: form,
    });
    setConfirmOpen(false);
    setFeedback(res.message);
  };

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader
        eyebrow="System Configuration"
        title="Platform Settings"
        description="Configure institutional domain policies and FastAPI integration parameters."
      />

      {feedback && (
        <div className="flex items-start gap-2 rounded-xl border border-[#069494]/30 bg-[#E6F4F2] px-4 py-3 text-xs font-medium text-[#20262B]">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#069494]" />
          <span>{feedback}</span>
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          setConfirmOpen(true);
        }}
        className="rounded-2xl border border-[#E9E3D9] bg-white p-6 space-y-5 text-xs"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block font-semibold text-[#20262B]">Institution Name</label>
            <input
              type="text"
              value={form.institutionName}
              onChange={(e) => setForm({ ...form, institutionName: e.target.value })}
              className="mt-1.5 w-full rounded-lg border border-[#E9E3D9] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block font-semibold text-[#20262B]">Department</label>
            <input
              type="text"
              value={form.department}
              onChange={(e) => setForm({ ...form, department: e.target.value })}
              className="mt-1.5 w-full rounded-lg border border-[#E9E3D9] px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block font-semibold text-[#20262B]">Allowed Email Domain</label>
            <input
              type="text"
              value={form.allowedDomain}
              disabled
              className="mt-1.5 w-full rounded-lg border border-[#E9E3D9] bg-[#FAF8F4] px-3 py-2 font-mono text-sm text-[#70777D]"
            />
          </div>
          <div className="flex items-end pb-2">
            <label className="inline-flex items-center gap-2 cursor-pointer text-[#20262B]">
              <input
                type="checkbox"
                checked={form.enforceSrmEmail}
                onChange={(e) => setForm({ ...form, enforceSrmEmail: e.target.checked })}
                className="h-4 w-4 accent-[#BE5103]"
              />
              <span className="font-semibold">Enforce @srmist.edu.in validation</span>
            </label>
          </div>
        </div>

        <div className="flex justify-end border-t border-[#E9E3D9] pt-4">
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#BE5103] px-4 py-2 text-xs font-semibold text-white hover:bg-[#B7410E]"
          >
            <Save className="h-3.5 w-3.5" />
            Validate Settings Update
          </button>
        </div>
      </form>

      <ConfirmDialog
        open={confirmOpen}
        title="Save Platform Settings?"
        message="Prepare updated platform configuration for FastAPI persistence?"
        confirmLabel="Confirm"
        onCancel={() => setConfirmOpen(false)}
        onConfirm={confirmSave}
      />
    </div>
  );
}
