import React, { useState } from 'react';
import { FileText, FolderOpen, Trash2, Upload } from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { StatusBadge } from '../../components/common/StatusBadge';
import { EmptyState } from '../../components/common/EmptyState';
import { usePlatform } from '../../context/PlatformContext';

export function FacultyResources() {
  const { sessions, activities, addResourceToActivity, removeResourceFromActivity } =
    usePlatform();
  const [activityId, setActivityId] = useState(activities[0]?.id || '');
  const [title, setTitle] = useState('');
  const [type, setType] = useState('PDF');
  const [fileSize, setFileSize] = useState('1.0 MB');
  const [uploadSuccess, setUploadSuccess] = useState('');

  const handleFilePick = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!title) {
      setTitle(file.name.replace(/\.[^/.]+$/, ''));
    }
    const kb = Math.max(1, Math.round(file.size / 1024));
    setFileSize(kb > 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${kb} KB`);
    if (file.type.startsWith('image/')) setType('Diagram');
    else if (file.name.toLowerCase().endsWith('.pdf')) setType('PDF');
  };

  const handleUpload = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    addResourceToActivity(activityId, {
      title: title.trim(),
      type,
      size: fileSize,
    });
    setUploadSuccess(`Added "${title.trim()}" to activity resources.`);
    setTitle('');
    setTimeout(() => setUploadSuccess(''), 3500);
  };

  const allResources = activities.flatMap((act) =>
    (act.resources || []).map((res) => ({
      ...res,
      activityId: act.id,
      activityCode: act.code,
      activityTitle: act.title,
      sessionCode: sessions.find((s) => s.id === act.sessionId)?.code || '',
    }))
  );

  return (
    <div>
      <PageHeader
        title="Learning Resources"
        description="Upload lab manuals, PDF formula sheets, circuit diagrams, and study notes linked directly to practical activities."
      />

      {uploadSuccess && (
        <div className="mb-4 rounded-md border border-[#16866A]/30 bg-[#EEF7F4] px-4 py-2.5 text-xs font-medium text-[#126D56]">
          {uploadSuccess}
        </div>
      )}

      <form
        onSubmit={handleUpload}
        className="mb-6 rounded-lg border border-[#E5E9EF] bg-white p-5 space-y-4"
      >
        <h2 className="text-sm font-semibold text-[#14283F]">Attach Resource to Activity</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-[#14283F]">Target Activity</label>
            <select
              value={activityId}
              onChange={(e) => setActivityId(e.target.value)}
              className="mt-1 w-full rounded-md border border-[#E5E9EF] px-3 py-2 text-xs"
            >
              {activities.length === 0 ? (
                <option value="">Create an activity first</option>
              ) : (
                activities.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.code}: {a.title}
                  </option>
                ))
              )}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#24364B]">Resource Type</label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="mt-1 w-full rounded-md border border-[#E5E9EF] px-3 py-2 text-xs"
            >
              <option value="PDF">PDF</option>
              <option value="Notes">Notes</option>
              <option value="Diagram">Diagram / Image</option>
              <option value="Lab Sheet">Lab Sheet</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#24364B]">Select File (PDF / Image)</label>
            <label className="mt-1 flex cursor-pointer items-center justify-center gap-1.5 rounded-md border border-dashed border-[#E5E9EF] bg-[#F7F8FA] px-3 py-2 text-xs font-medium text-[#24364B] hover:border-[#16866A]">
              <Upload className="h-3.5 w-3.5 text-[#16866A]" />
              <span>Choose File</span>
              <input
                type="file"
                accept=".pdf,image/*,.doc,.docx"
                onChange={handleFilePick}
                className="sr-only"
              />
            </label>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-[#24364B]">Resource Title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. S9–S10 Thevenin & Norton Worked Problems PDF"
              className="mt-1 w-full rounded-md border border-[#E5E9EF] px-3 py-2 text-xs"
            />
          </div>
          <div className="flex items-end">
            <button
              type="submit"
              className="w-full rounded-md bg-[#16866A] px-4 py-2 text-xs font-medium text-white hover:bg-[#126D56]"
            >
              Upload &amp; Attach Resource
            </button>
          </div>
        </div>
      </form>

      {allResources.length === 0 ? (
        <EmptyState
          icon={FolderOpen}
          title="No learning resources uploaded yet."
          description="Attach PDFs, formula sheets, or lab guides to practical activities using the upload form above."
        />
      ) : (
        <div className="overflow-hidden rounded-lg border border-[#E5E9EF] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#E5E9EF] bg-[#F7F8FA] text-[11px] font-semibold uppercase text-[#687586]">
                  <th className="py-2.5 pl-4 pr-3">Resource Title</th>
                  <th className="py-2.5 px-3">Activity</th>
                  <th className="py-2.5 px-3">Type</th>
                  <th className="py-2.5 px-3 hidden sm:table-cell">Size</th>
                  <th className="py-2.5 px-3 hidden md:table-cell">Uploaded By</th>
                  <th className="py-2.5 pl-3 pr-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E9EF]">
                {allResources.map((res) => (
                  <tr key={res.id} className="hover:bg-[#F7F8FA]/70">
                    <td className="py-3 pl-4 pr-3">
                      <div className="flex items-center gap-2 font-semibold text-[#14283F]">
                        <FileText className="h-3.5 w-3.5 text-[#16866A] shrink-0" />
                        <span>{res.title}</span>
                      </div>
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <span className="font-mono font-semibold text-[#14283F]">
                        {res.sessionCode} · {res.activityCode}
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      <StatusBadge label={res.type} />
                    </td>
                    <td className="py-3 px-3 hidden sm:table-cell text-[#687586] tabular-nums">
                      {res.size}
                    </td>
                    <td className="py-3 px-3 hidden md:table-cell text-[#687586]">
                      {res.uploadedBy}
                    </td>
                    <td className="py-3 pl-3 pr-4 text-right">
                      <button
                        type="button"
                        onClick={() => removeResourceFromActivity(res.activityId, res.id)}
                        className="rounded border border-[#E5E9EF] p-1.5 text-[#687586] hover:border-red-200 hover:bg-red-50 hover:text-red-700"
                        title="Remove resource"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
