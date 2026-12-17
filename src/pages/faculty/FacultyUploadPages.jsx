import React, { useState } from 'react';
import { CheckCircle2, Cpu, FileText, FolderUp, HelpCircle, ImagePlus, Upload } from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { EmptyState } from '../../components/common/EmptyState';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { usePlatform } from '../../context/PlatformContext';

export function FacultyStudyMaterials() {
  const { subjects, sessions, materials, submitBackendAction } = usePlatform();
  const [title, setTitle] = useState('');
  const [subjectId, setSubjectId] = useState(subjects[0]?.id || 'sub-eca');
  const [sessionId, setSessionId] = useState(sessions[0]?.id || 'ses-s4-s5');
  const [fileName, setFileName] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    setFeedback('');
    if (!title.trim()) {
      setError('Enter a material title before uploading.');
      return;
    }
    setConfirmOpen(true);
  };

  const confirmUpload = () => {
    const res = submitBackendAction({
      resource: 'materials',
      method: 'POST',
      payload: {
        title: title.trim(),
        subject_id: subjectId,
        session_id: sessionId,
        file_name: fileName || null,
      },
    });
    setConfirmOpen(false);
    setFeedback(res.message);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Learning Resources"
        title="Upload Study Materials"
        description="Attach PDF lecture notes, lab manuals, and formula guides for EEE students."
      />

      {error && (
        <div className="rounded-xl border border-[#B7410E]/30 bg-[#FFF4D8] px-4 py-2.5 text-xs font-semibold text-[#B7410E]">
          {error}
        </div>
      )}
      {feedback && (
        <div className="flex items-start gap-2 rounded-xl border border-[#069494]/30 bg-[#E6F4F2] px-4 py-3 text-xs font-medium text-[#20262B]">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#069494]" />
          <span>{feedback}</span>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-[#E9E3D9] bg-white p-6 space-y-4"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-semibold text-[#20262B]">Subject</label>
            <select
              value={subjectId}
              onChange={(e) => setSubjectId(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[#E9E3D9] bg-[#FAF8F4] px-3 py-2 text-xs"
            >
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.code} — {s.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#20262B]">Session Block</label>
            <select
              value={sessionId}
              onChange={(e) => setSessionId(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[#E9E3D9] bg-[#FAF8F4] px-3 py-2 text-xs"
            >
              {sessions.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.code}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#20262B]">PDF / Document</label>
            <label className="mt-1.5 flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-[#E9E3D9] bg-[#FAF8F4] px-3 py-2 text-xs font-semibold text-[#069494] hover:border-[#069494]">
              <Upload className="h-3.5 w-3.5" />
              <span className="truncate">{fileName || 'Choose PDF File'}</span>
              <input
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={(e) => setFileName(e.target.files?.[0]?.name || '')}
                className="sr-only"
              />
            </label>
          </div>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex-1">
            <label className="block text-xs font-semibold text-[#20262B]">Material Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. S4–S5 KVL & KCL Practical Guide"
              className="mt-1.5 w-full rounded-lg border border-[#E9E3D9] px-3 py-2 text-xs"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#BE5103] px-4 py-2 text-xs font-semibold text-white hover:bg-[#B7410E]"
          >
            <FolderUp className="h-3.5 w-3.5" />
            Prepare Material Upload
          </button>
        </div>
      </form>

      {materials.length === 0 ? (
        <EmptyState
          illustration="circuit"
          icon={FileText}
          title="No study materials uploaded yet"
          description="Uploaded PDFs and lecture notes will appear here once backend storage is connected."
        />
      ) : null}

      <ConfirmDialog
        open={confirmOpen}
        title="Confirm Study Material Upload"
        message={`Validate "${title}" for upload to FastAPI storage?`}
        confirmLabel="Confirm"
        onCancel={() => setConfirmOpen(false)}
        onConfirm={confirmUpload}
      />
    </div>
  );
}

export function FacultyCircuitDiagrams() {
  const { sessions, diagrams, submitBackendAction } = usePlatform();
  const [label, setLabel] = useState('');
  const [sessionId, setSessionId] = useState(sessions[0]?.id || 'ses-s4-s5');
  const [preview, setPreview] = useState('');
  const [fileName, setFileName] = useState('');
  const [feedback, setFeedback] = useState('');

  const handleFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setPreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleUpload = (e) => {
    e.preventDefault();
    if (!label.trim()) return;
    const res = submitBackendAction({
      resource: 'diagrams',
      method: 'POST',
      payload: { label: label.trim(), session_id: sessionId, file_name: fileName || null },
    });
    setFeedback(res.message);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Schematic Assets"
        title="Upload Circuit Diagrams"
        description="Upload high-contrast electrical circuit schematics for diagram-based practice questions."
      />

      {feedback && (
        <div className="flex items-start gap-2 rounded-xl border border-[#069494]/30 bg-[#E6F4F2] px-4 py-3 text-xs font-medium text-[#20262B]">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#069494]" />
          <span>{feedback}</span>
        </div>
      )}

      <form
        onSubmit={handleUpload}
        className="rounded-2xl border border-[#E9E3D9] bg-white p-6 space-y-4"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-semibold text-[#20262B]">Diagram Title</label>
            <input
              type="text"
              required
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="e.g. Two-Port Thevenin Bridge"
              className="mt-1.5 w-full rounded-lg border border-[#E9E3D9] px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#20262B]">Session Block</label>
            <select
              value={sessionId}
              onChange={(e) => setSessionId(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[#E9E3D9] bg-[#FAF8F4] px-3 py-2 text-xs"
            >
              {sessions.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.code}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#20262B]">Schematic File</label>
            <label className="mt-1.5 flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-[#E9E3D9] bg-[#FAF8F4] px-3 py-2 text-xs font-semibold text-[#BE5103] hover:border-[#BE5103]">
              <ImagePlus className="h-3.5 w-3.5" />
              <span className="truncate">{fileName || 'Select Image'}</span>
              <input type="file" accept="image/*" onChange={handleFile} className="sr-only" />
            </label>
          </div>
        </div>

        {preview && (
          <div className="rounded-xl border border-[#E9E3D9] bg-[#FAF8F4] p-4">
            <img src={preview} alt="Diagram preview" className="mx-auto max-h-48 object-contain" />
          </div>
        )}

        <div className="flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#069494] px-4 py-2 text-xs font-semibold text-white hover:bg-[#057d7d]"
          >
            <Cpu className="h-3.5 w-3.5" />
            Validate Diagram Upload
          </button>
        </div>
      </form>

      {diagrams.length === 0 ? (
        <EmptyState
          illustration="circuit"
          icon={Cpu}
          title="No circuit diagrams stored yet"
          description="Diagram assets will appear in this gallery once persisted to the backend."
        />
      ) : null}
    </div>
  );
}

export function FacultyQuizzes() {
  const { quizzes } = usePlatform();

  return (
    <div>
      <PageHeader
        eyebrow="Quiz Builder"
        title="Manage Quizzes"
        description="Assemble topic quizzes from your Electric Circuit Analysis question bank."
      />
      {quizzes.length === 0 ? (
        <EmptyState
          illustration="waveform"
          icon={HelpCircle}
          title="No quizzes created yet"
          description="Publish questions in the Question Bank first, then group them into timed quizzes."
        />
      ) : null}
    </div>
  );
}
