import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  FileText,
  ImagePlus,
  Plus,
  Save,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { ConfirmDialog } from '../common/ConfirmDialog';

export function ActivityEditor({
  subjects = [],
  sessions = [],
  initialActivity = null,
  onSaveTemporary,
  onCancel,
}) {
  const isEditing = Boolean(initialActivity);

  const [subjectId, setSubjectId] = useState(
    initialActivity?.subjectId || subjects[0]?.id || 'sub-eca'
  );
  const [sessionId, setSessionId] = useState(
    initialActivity?.sessionId || sessions[0]?.id || 'ses-s4-s5'
  );
  const [title, setTitle] = useState(initialActivity?.title || '');
  const [description, setDescription] = useState(initialActivity?.description || '');
  const [order, setOrder] = useState(initialActivity?.order ?? 1);
  const [status, setStatus] = useState(initialActivity?.status || 'draft');

  const [objectives, setObjectives] = useState(
    initialActivity?.objectives?.length ? initialActivity.objectives : ['']
  );
  const [instructions, setInstructions] = useState(initialActivity?.instructions || '');
  const [formulas, setFormulas] = useState(
    initialActivity?.formulas?.length
      ? initialActivity.formulas
      : [{ label: '', expression: '' }]
  );

  const [supportingFiles, setSupportingFiles] = useState(
    initialActivity?.supportingFiles || []
  );

  const [errorMsg, setErrorMsg] = useState('');
  const [pendingStatus, setPendingStatus] = useState(null);

  const filteredSessions = sessions.filter(
    (s) => !s.subjectId || s.subjectId === subjectId
  );

  const handleFileAdd = (e, category) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    files.forEach((file) => {
      const sizeKb = Math.max(1, Math.round(file.size / 1024));
      const sizeText = sizeKb > 1024 ? `${(sizeKb / 1024).toFixed(1)} MB` : `${sizeKb} KB`;

      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = () => {
          setSupportingFiles((prev) => [
            ...prev,
            {
              id: `file-${Date.now()}-${Math.random()}`,
              name: file.name,
              type: 'Image',
              size: sizeText,
              previewUrl: typeof reader.result === 'string' ? reader.result : '',
            },
          ]);
        };
        reader.readAsDataURL(file);
      } else {
        setSupportingFiles((prev) => [
          ...prev,
          {
            id: `file-${Date.now()}-${Math.random()}`,
            name: file.name,
            type: category === 'pdf' ? 'PDF' : 'Document',
            size: sizeText,
            previewUrl: '',
          },
        ]);
      }
    });
    e.target.value = '';
  };

  const handleValidate = (targetStatus) => {
    setErrorMsg('');
    if (!subjectId) {
      setErrorMsg('Please select a subject.');
      return;
    }
    if (!sessionId) {
      setErrorMsg('Please select a practice session block (S4–S5, S9–S10, or S14–S15).');
      return;
    }
    if (!title.trim()) {
      setErrorMsg('Activity title is required.');
      return;
    }
    if (!description.trim()) {
      setErrorMsg('Activity description is required.');
      return;
    }
    if (Number(order) < 1) {
      setErrorMsg('Activity ordering must be 1 or greater.');
      return;
    }

    setStatus(targetStatus);
    setPendingStatus(targetStatus);
  };

  const confirmSave = () => {
    const cleanObjectives = objectives.map((o) => o.trim()).filter(Boolean);
    const cleanFormulas = formulas
      .filter((f) => f.label.trim() || f.expression.trim())
      .map((f) => ({ label: f.label.trim(), expression: f.expression.trim() }));

    onSaveTemporary({
      subjectId,
      sessionId,
      title: title.trim(),
      description: description.trim(),
      order: Number(order) || 1,
      status: pendingStatus,
      objectives: cleanObjectives,
      instructions: instructions.trim(),
      formulas: cleanFormulas,
      supportingFiles,
    });
    setPendingStatus(null);
  };

  return (
    <div className="space-y-6">
      {errorMsg && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-md border border-[#B7410E]/35 bg-[#FFF4D8] px-4 py-3 text-xs font-semibold text-[#B7410E]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Main Structured Sections */}
        <div className="lg:col-span-8 space-y-6">
          {/* Section 1: Activity Information */}
          <section className="border border-[#E9E3D9] bg-white p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#E9E3D9] pb-3">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#BE5103]">
                1. Activity Information
              </h2>
              <span className="text-[11px] text-[#70777D]">
                {isEditing ? `Editing ${initialActivity.code}` : 'New Activity'}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="act-subject" className="block text-xs font-semibold text-[#20262B]">
                  Subject
                </label>
                <select
                  id="act-subject"
                  value={subjectId}
                  onChange={(e) => setSubjectId(e.target.value)}
                  className="mt-1.5 w-full rounded-md border border-[#E9E3D9] bg-[#FAF8F4] px-3 py-2 text-xs text-[#20262B] focus:border-[#BE5103] focus:bg-white focus:outline-none"
                >
                  {subjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.code} — {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="act-session" className="block text-xs font-semibold text-[#20262B]">
                  Practice Session Block
                </label>
                <select
                  id="act-session"
                  value={sessionId}
                  onChange={(e) => setSessionId(e.target.value)}
                  className="mt-1.5 w-full rounded-md border border-[#E9E3D9] bg-[#FAF8F4] px-3 py-2 text-xs text-[#20262B] focus:border-[#BE5103] focus:bg-white focus:outline-none"
                >
                  {filteredSessions.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.code} — {s.title}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="act-title" className="block text-xs font-semibold text-[#20262B]">
                Activity Title
              </label>
              <input
                id="act-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter practical activity title"
                className="mt-1.5 w-full rounded-md border border-[#E9E3D9] bg-white px-3.5 py-2 text-sm text-[#20262B] focus:border-[#BE5103] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="act-desc" className="block text-xs font-semibold text-[#20262B]">
                Activity Description
              </label>
              <textarea
                id="act-desc"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe the circuit analysis scope and expected practical outcomes..."
                className="mt-1.5 w-full rounded-md border border-[#E9E3D9] bg-white p-3 text-sm text-[#20262B] focus:border-[#BE5103] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="act-order" className="block text-xs font-semibold text-[#20262B]">
                  Activity Ordering
                </label>
                <input
                  id="act-order"
                  type="number"
                  min={1}
                  value={order}
                  onChange={(e) => setOrder(e.target.value)}
                  className="mt-1.5 w-full rounded-md border border-[#E9E3D9] bg-white px-3 py-2 font-mono text-xs text-[#20262B]"
                />
              </div>

              <div>
                <label htmlFor="act-status" className="block text-xs font-semibold text-[#20262B]">
                  Publication Status
                </label>
                <select
                  id="act-status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="mt-1.5 w-full rounded-md border border-[#E9E3D9] bg-[#FAF8F4] px-3 py-2 text-xs text-[#20262B]"
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                </select>
              </div>
            </div>
          </section>

          {/* Section 2: Learning Objectives, Instructions & Related Formulas */}
          <section className="border border-[#E9E3D9] bg-white p-6 space-y-5">
            <div className="border-b border-[#E9E3D9] pb-3">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#069494]">
                2. Learning Objectives, Instructions &amp; Formulas
              </h2>
            </div>

            {/* Learning Objectives */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-semibold text-[#20262B]">
                  Learning Objectives
                </label>
                <button
                  type="button"
                  onClick={() => setObjectives((prev) => [...prev, ''])}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#069494] hover:underline"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Objective
                </button>
              </div>
              <div className="space-y-2">
                {objectives.map((obj, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <span className="w-6 text-xs font-mono text-[#70777D]">{idx + 1}.</span>
                    <input
                      type="text"
                      value={obj}
                      onChange={(e) => {
                        const next = [...objectives];
                        next[idx] = e.target.value;
                        setObjectives(next);
                      }}
                      placeholder="Enter measurable student learning objective"
                      className="w-full rounded-md border border-[#E9E3D9] px-3 py-1.5 text-xs text-[#20262B]"
                    />
                    {objectives.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setObjectives((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="p-1 text-[#70777D] hover:text-[#B7410E]"
                        aria-label="Remove objective"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Activity Instructions */}
            <div>
              <label htmlFor="act-instr" className="block text-xs font-semibold text-[#20262B]">
                Activity Instructions
              </label>
              <textarea
                id="act-instr"
                rows={3}
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                placeholder="Provide step-by-step practice or laboratory preparation guidelines..."
                className="mt-1.5 w-full rounded-md border border-[#E9E3D9] bg-white p-3 text-xs text-[#20262B]"
              />
            </div>

            {/* Related Formulas or Concepts */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-semibold text-[#20262B]">
                  Related Formulas or Concepts
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setFormulas((prev) => [...prev, { label: '', expression: '' }])
                  }
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#BE5103] hover:underline"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Formula
                </button>
              </div>
              <div className="space-y-2">
                {formulas.map((f, idx) => (
                  <div key={idx} className="grid grid-cols-1 gap-2 sm:grid-cols-12">
                    <input
                      type="text"
                      value={f.label}
                      onChange={(e) => {
                        const next = [...formulas];
                        next[idx] = { ...next[idx], label: e.target.value };
                        setFormulas(next);
                      }}
                      placeholder="Concept / Formula Name"
                      className="sm:col-span-5 rounded-md border border-[#E9E3D9] px-3 py-1.5 text-xs"
                    />
                    <input
                      type="text"
                      value={f.expression}
                      onChange={(e) => {
                        const next = [...formulas];
                        next[idx] = { ...next[idx], expression: e.target.value };
                        setFormulas(next);
                      }}
                      placeholder="Formula Expression (e.g. V = I * R)"
                      className="sm:col-span-6 rounded-md border border-[#E9E3D9] px-3 py-1.5 font-mono text-xs"
                    />
                    <div className="sm:col-span-1 flex items-center justify-end">
                      {formulas.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setFormulas((prev) => prev.filter((_, i) => i !== idx))
                          }
                          className="p-1 text-[#70777D] hover:text-[#B7410E]"
                          aria-label="Remove formula"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>

        {/* Section 3: Supporting Materials & Authoring Actions */}
        <aside className="lg:col-span-4 space-y-5">
          <section className="border border-[#E9E3D9] bg-white p-5 space-y-4">
            <h2 className="border-b border-[#E9E3D9] pb-2.5 text-xs font-bold uppercase tracking-wider text-[#20262B]">
              3. Supporting Materials
            </h2>

            <div className="space-y-3">
              <label className="flex cursor-pointer flex-col items-center justify-center rounded-md border border-dashed border-[#E9E3D9] bg-[#FAF8F4] px-4 py-4 text-center hover:border-[#069494]">
                <Upload className="h-5 w-5 text-[#069494]" />
                <span className="mt-1.5 text-xs font-semibold text-[#20262B]">
                  Attach Supporting PDFs
                </span>
                <span className="text-[11px] text-[#70777D]">Lab manuals or formula sheets</span>
                <input
                  type="file"
                  accept=".pdf"
                  multiple
                  onChange={(e) => handleFileAdd(e, 'pdf')}
                  className="sr-only"
                />
              </label>

              <label className="flex cursor-pointer flex-col items-center justify-center rounded-md border border-dashed border-[#E9E3D9] bg-[#FAF8F4] px-4 py-4 text-center hover:border-[#BE5103]">
                <ImagePlus className="h-5 w-5 text-[#BE5103]" />
                <span className="mt-1.5 text-xs font-semibold text-[#20262B]">
                  Attach Circuit Images
                </span>
                <span className="text-[11px] text-[#70777D]">PNG, JPG, or SVG diagrams</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={(e) => handleFileAdd(e, 'image')}
                  className="sr-only"
                />
              </label>
            </div>

            {supportingFiles.length > 0 && (
              <div className="divide-y divide-[#E9E3D9] border-t border-[#E9E3D9] pt-2">
                {supportingFiles.map((file) => (
                  <div key={file.id} className="py-2.5 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <FileText className="h-3.5 w-3.5 shrink-0 text-[#069494]" />
                      <div className="min-w-0">
                        <p className="truncate text-xs font-medium text-[#20262B]">{file.name}</p>
                        <p className="text-[10px] text-[#70777D]">
                          {file.type} · {file.size}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setSupportingFiles((prev) => prev.filter((f) => f.id !== file.id))
                      }
                      className="p-1 text-[#70777D] hover:text-[#B7410E]"
                      aria-label="Remove file"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="border border-[#E9E3D9] bg-white p-5 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#70777D]">
              Actions (Temporary UI State)
            </h3>
            <button
              type="button"
              onClick={() => handleValidate('draft')}
              className="flex w-full items-center justify-center gap-2 rounded-md border border-[#E9E3D9] bg-[#FAF8F4] py-2.5 text-xs font-semibold text-[#20262B] hover:border-[#20262B]"
            >
              <Save className="h-3.5 w-3.5" />
              Save Draft
            </button>
            <button
              type="button"
              onClick={() => handleValidate('published')}
              className="flex w-full items-center justify-center gap-2 rounded-md bg-[#BE5103] py-2.5 text-xs font-semibold text-white hover:bg-[#B7410E]"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              Publish Activity
            </button>
            <button
              type="button"
              onClick={onCancel}
              className="flex w-full items-center justify-center rounded-md py-2 text-xs font-semibold text-[#70777D] hover:text-[#20262B]"
            >
              Cancel
            </button>
            <p className="text-[11px] text-[#70777D] leading-relaxed">
              Changes update temporary frontend UI state only until backend APIs are connected.
            </p>
          </section>
        </aside>
      </div>

      <ConfirmDialog
        open={Boolean(pendingStatus)}
        title={
          pendingStatus === 'published'
            ? 'Publish Activity in UI State?'
            : 'Save Activity Draft in UI State?'
        }
        message={`This updates temporary frontend state only (no database persistence). Continue to ${
          pendingStatus === 'published' ? 'publish' : 'save draft'
        } "${title}"?`}
        confirmLabel={pendingStatus === 'published' ? 'Publish' : 'Save Draft'}
        onCancel={() => setPendingStatus(null)}
        onConfirm={confirmSave}
      />
    </div>
  );
}
