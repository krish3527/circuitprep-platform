import React, { useState } from 'react';
import { CheckCircle2, RotateCcw, Save } from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { StatusBadge } from '../../components/common/StatusBadge';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { usePlatform } from '../../context/PlatformContext';

export function ProfilePage() {
  const { currentUser, updateCurrentUserProfile, resetAllData } = usePlatform();
  const [name, setName] = useState(currentUser?.name || '');
  const [department, setDepartment] = useState(currentUser?.department || '');
  const [section, setSection] = useState(
    currentUser?.section || currentUser?.designation || ''
  );
  const [savedNotice, setSavedNotice] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    const updates = { name: name.trim(), department: department.trim() };
    if (currentUser?.role === 'student') {
      updates.section = section.trim();
    } else {
      updates.designation = section.trim();
    }
    updateCurrentUserProfile(updates);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  return (
    <div className="max-w-3xl">
      <PageHeader
        title="My Profile"
        description="View and update your CircuitPrep profile information."
        badge={<StatusBadge label={currentUser?.role || 'user'} variant="published" />}
      />

      {savedNotice && (
        <div className="mb-4 flex items-center gap-2 rounded-md border border-[#16866A]/30 bg-[#EEF7F4] px-4 py-2.5 text-xs font-medium text-[#16866A]">
          <CheckCircle2 className="h-4 w-4" />
          Profile details updated.
        </div>
      )}

      <form
        onSubmit={handleSave}
        className="rounded-lg border border-[#E5E9EF] bg-white p-6 space-y-4"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="profile-name" className="block text-xs font-medium text-[#14283F]">
              Full Name
            </label>
            <input
              id="profile-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1.5 w-full rounded-md border border-[#E5E9EF] px-3 py-2 text-sm text-[#14283F] focus:border-[#16866A] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="profile-email" className="block text-xs font-medium text-[#14283F]">
              Official SRM Email
            </label>
            <input
              id="profile-email"
              type="email"
              value={currentUser?.email || ''}
              disabled
              className="mt-1.5 w-full rounded-md border border-[#E5E9EF] bg-[#F7F8FA] px-3 py-2 text-sm text-[#687586]"
            />
          </div>

          <div>
            <label htmlFor="profile-dept" className="block text-xs font-medium text-[#14283F]">
              Department
            </label>
            <input
              id="profile-dept"
              type="text"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="mt-1.5 w-full rounded-md border border-[#E5E9EF] px-3 py-2 text-sm text-[#14283F] focus:border-[#16866A] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="profile-sec" className="block text-xs font-medium text-[#14283F]">
              {currentUser?.role === 'student' ? 'Section / Batch' : 'Designation'}
            </label>
            <input
              id="profile-sec"
              type="text"
              value={section}
              onChange={(e) => setSection(e.target.value)}
              className="mt-1.5 w-full rounded-md border border-[#E5E9EF] px-3 py-2 text-sm text-[#14283F] focus:border-[#16866A] focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E5E9EF] pt-4">
          <button
            type="button"
            onClick={() => setResetOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#E5E9EF] bg-white px-3.5 py-2 text-xs font-medium text-[#687586] hover:text-[#14283F]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Clear Local Workspace
          </button>

          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-md bg-[#16866A] px-4 py-2 text-xs font-medium text-white hover:bg-[#126D56]"
          >
            <Save className="h-3.5 w-3.5" />
            Save Profile
          </button>
        </div>
      </form>

      <ConfirmDialog
        open={resetOpen}
        title="Clear Local Workspace?"
        message="This will clear any locally created subjects, activities, questions, or progress stored in this browser."
        confirmLabel="Clear Workspace"
        danger
        onCancel={() => setResetOpen(false)}
        onConfirm={() => {
          resetAllData();
          setResetOpen(false);
        }}
      />
    </div>
  );
}
