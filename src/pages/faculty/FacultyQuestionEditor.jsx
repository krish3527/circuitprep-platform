import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Cpu,
  FileText,
  ImagePlus,
  Plus,
  Save,
  Trash2,
  Upload,
} from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { usePlatform } from '../../context/PlatformContext';

const EDITOR_FORMATS = ['Multiple Choice', 'Numerical', 'Descriptive', 'Diagram-Based'];

const FORMAT_TO_TYPE = {
  'Multiple Choice': 'MCQ',
  Numerical: 'Numerical',
  Descriptive: 'Short Answer',
  'Diagram-Based': 'Circuit Diagram',
};

const TYPE_TO_FORMAT = {
  MCQ: 'Multiple Choice',
  Numerical: 'Numerical',
  'Short Answer': 'Descriptive',
  'Circuit Diagram': 'Diagram-Based',
};

export function FacultyQuestionEditor({ basePath = '/faculty' }) {
  const { questionId } = useParams();
  const isEditing = Boolean(questionId);
  const navigate = useNavigate();

  const {
    subjects,
    sessions,
    questions,
    addTempQuestion,
    updateTempQuestion,
    submitBackendAction,
  } = usePlatform();

  const existing = isEditing ? questions.find((q) => q.id === questionId) : null;

  const [subjectId, setSubjectId] = useState(
    existing?.subjectId || subjects[0]?.id || 'sub-eca'
  );
  const [sessionId, setSessionId] = useState(
    existing?.sessionId || sessions[0]?.id || 'ses-s4-s5'
  );
  const [questionType, setQuestionType] = useState(
    (existing?.type && TYPE_TO_FORMAT[existing.type]) || 'Multiple Choice'
  );
  const [difficulty, setDifficulty] = useState(existing?.difficulty || 'Medium');
  const [marks, setMarks] = useState(existing?.marks ?? 2);
  const [timeLimitSec, setTimeLimitSec] = useState(existing?.timeLimitSec ?? 120);

  const [title, setTitle] = useState(existing?.title || '');
  const [description, setDescription] = useState(existing?.description || '');
  const [options, setOptions] = useState(
    existing?.options?.length ? existing.options : ['', '', '', '']
  );
  const [correctAnswer, setCorrectAnswer] = useState(existing?.correctAnswer || '');
  const [unit, setUnit] = useState(existing?.unit || '');
  const [tolerance, setTolerance] = useState(String(existing?.tolerance ?? '0.05'));

  const [formula, setFormula] = useState(existing?.formula || '');
  const [explanation, setExplanation] = useState(existing?.explanation || '');
  const [solution, setSolution] = useState(existing?.solution || '');

  const [imagePreview, setImagePreview] = useState(existing?.diagramUrl || '');
  const [imageName, setImageName] = useState(existing?.attachment_image || '');
  const [pdfName, setPdfName] = useState(existing?.attachment_pdf || '');

  const [errorMsg, setErrorMsg] = useState('');
  const [apiFeedback, setApiFeedback] = useState('');
  const [confirmAction, setConfirmAction] = useState(null); // 'draft' | 'published' | null

  const filteredSessions = sessions.filter((s) => !s.subjectId || s.subjectId === subjectId);

  const handleImagePick = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setImagePreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handlePdfPick = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPdfName(file.name);
  };

  const validateAndRequestConfirm = (targetStatus) => {
    setErrorMsg('');
    setApiFeedback('');

    if (!title.trim() || !description.trim()) {
      setErrorMsg('Please enter both a Question Title and Problem Description.');
      return;
    }

    if (questionType === 'Multiple Choice') {
      const filled = options.map((o) => o.trim()).filter(Boolean);
      if (filled.length < 2) {
        setErrorMsg('Provide at least two answer choices for Multiple Choice questions.');
        return;
      }
      if (!correctAnswer.trim()) {
        setErrorMsg('Select the correct answer option.');
        return;
      }
    }

    if (questionType === 'Numerical' && !correctAnswer.trim()) {
      setErrorMsg('Enter the expected numerical answer.');
      return;
    }

    setConfirmAction(targetStatus);
  };

  const executeApiSubmission = () => {
    const mappedType = FORMAT_TO_TYPE[questionType] || 'MCQ';
    const tempRecord = {
      subjectId,
      sessionId,
      type: mappedType,
      difficulty,
      marks: Number(marks) || 1,
      timeLimitSec: Number(timeLimitSec) || 60,
      title: title.trim(),
      description: description.trim(),
      options: questionType === 'Multiple Choice' ? options.filter((o) => o.trim()) : [],
      correctAnswer: correctAnswer.trim(),
      unit: questionType === 'Numerical' ? unit.trim() : '',
      tolerance: questionType === 'Numerical' ? Number(tolerance) || 0 : 0,
      formula: formula.trim(),
      explanation: explanation.trim(),
      solution: solution.trim(),
      diagramUrl: imagePreview,
      attachment_image: imageName || null,
      attachment_pdf: pdfName || null,
      status: confirmAction,
    };

    if (isEditing && existing) {
      updateTempQuestion(existing.id, tempRecord);
    } else {
      addTempQuestion(tempRecord);
    }

    const res = submitBackendAction({
      resource: 'questions',
      method: isEditing ? 'PUT' : 'POST',
      payload: tempRecord,
    });
    setConfirmAction(null);
    setApiFeedback(
      `Updated temporary frontend Question Bank (${confirmAction}). ${res.message}`
    );
    if (isEditing) {
      navigate(`${basePath}/questions`);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <Link
          to={`${basePath}/questions`}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#70777D] hover:text-[#BE5103]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Question Bank
        </Link>
      </div>

      <PageHeader
        eyebrow="Authoring Workspace"
        title={isEditing ? `Edit Question ${existing?.id || ''}` : 'Add New Question'}
        description="Compose Multiple Choice, Numerical, Descriptive, or Diagram-Based circuit questions with formulas, attachments, and step-by-step solutions."
      />

      {errorMsg && (
        <div
          role="alert"
          className="rounded-xl border border-[#B7410E]/30 bg-[#FFF4D8] px-4 py-3 text-xs font-semibold text-[#B7410E]"
        >
          {errorMsg}
        </div>
      )}

      {apiFeedback && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-xl border border-[#069494]/30 bg-[#E6F4F2] px-4 py-3 text-xs font-medium text-[#20262B]"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#069494]" />
          <span>{apiFeedback}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Main Structured Editor Panels */}
        <div className="lg:col-span-8 space-y-6">
          {/* Panel 1: Classification & Parameters */}
          <section className="rounded-2xl border border-[#E9E3D9] bg-white p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#E9E3D9] pb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-[#BE5103]">
                1. Classification &amp; Format
              </span>
              <span className="text-[11px] text-[#70777D]">Required Metadata</span>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="ed-sub" className="block text-xs font-semibold text-[#20262B]">
                  Subject
                </label>
                <select
                  id="ed-sub"
                  value={subjectId}
                  onChange={(e) => setSubjectId(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#E9E3D9] bg-[#FAF8F4] px-3 py-2 text-xs font-medium text-[#20262B] focus:border-[#BE5103] focus:bg-white focus:outline-none"
                >
                  {subjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.code} — {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="ed-ses" className="block text-xs font-semibold text-[#20262B]">
                  Practice Session
                </label>
                <select
                  id="ed-ses"
                  value={sessionId}
                  onChange={(e) => setSessionId(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#E9E3D9] bg-[#FAF8F4] px-3 py-2 text-xs font-medium text-[#20262B] focus:border-[#BE5103] focus:bg-white focus:outline-none"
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
              <span className="block text-xs font-semibold text-[#20262B] mb-2">
                Question Type
              </span>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {EDITOR_FORMATS.map((fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => {
                      setQuestionType(fmt);
                      setCorrectAnswer('');
                    }}
                    className={`rounded-lg border px-3 py-2 text-xs font-semibold transition-all ${
                      questionType === fmt
                        ? 'border-[#BE5103] bg-[#FFF4D8] text-[#BE5103]'
                        : 'border-[#E9E3D9] bg-white text-[#70777D] hover:text-[#20262B]'
                    }`}
                  >
                    {fmt}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="ed-diff" className="block text-xs font-semibold text-[#20262B]">
                  Difficulty
                </label>
                <select
                  id="ed-diff"
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#E9E3D9] bg-[#FAF8F4] px-3 py-2 text-xs text-[#20262B]"
                >
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                  <option value="Hard">Hard</option>
                </select>
              </div>
              <div>
                <label htmlFor="ed-marks" className="block text-xs font-semibold text-[#20262B]">
                  Marks
                </label>
                <input
                  id="ed-marks"
                  type="number"
                  min={1}
                  max={25}
                  value={marks}
                  onChange={(e) => setMarks(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#E9E3D9] bg-white px-3 py-2 text-xs font-mono text-[#20262B]"
                />
              </div>
              <div>
                <label htmlFor="ed-time" className="block text-xs font-semibold text-[#20262B]">
                  Time Limit (sec)
                </label>
                <input
                  id="ed-time"
                  type="number"
                  min={30}
                  step={15}
                  value={timeLimitSec}
                  onChange={(e) => setTimeLimitSec(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#E9E3D9] bg-white px-3 py-2 text-xs font-mono text-[#20262B]"
                />
              </div>
            </div>
          </section>

          {/* Panel 2: Problem Statement & Format-Specific Answer Fields */}
          <section className="rounded-2xl border border-[#E9E3D9] bg-white p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#E9E3D9] pb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-[#069494]">
                2. Problem Statement &amp; Answer
              </span>
              <span className="text-[11px] font-semibold text-[#70777D]">{questionType}</span>
            </div>

            <div>
              <label htmlFor="ed-title" className="block text-xs font-semibold text-[#20262B]">
                Question Title
              </label>
              <input
                id="ed-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter a clear, descriptive problem title"
                className="mt-1.5 w-full rounded-lg border border-[#E9E3D9] bg-white px-3.5 py-2.5 text-sm text-[#20262B] focus:border-[#BE5103] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="ed-desc" className="block text-xs font-semibold text-[#20262B]">
                Question Description
              </label>
              <textarea
                id="ed-desc"
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Write the complete electrical circuit prompt, component values, and target variable..."
                className="mt-1.5 w-full rounded-lg border border-[#E9E3D9] bg-white p-3.5 text-sm text-[#20262B] focus:border-[#BE5103] focus:outline-none"
              />
            </div>

            {questionType === 'Multiple Choice' && (
              <div className="space-y-3 rounded-xl border border-[#E9E3D9] bg-[#FAF8F4] p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#20262B]">Answer Options</span>
                  <button
                    type="button"
                    onClick={() => setOptions((prev) => [...prev, ''])}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#069494] hover:underline"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Option
                  </button>
                </div>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {options.map((opt, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-[#E9E3D9] bg-white text-xs font-bold text-[#BE5103]">
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <input
                        type="text"
                        value={opt}
                        onChange={(e) => {
                          const next = [...options];
                          next[idx] = e.target.value;
                          setOptions(next);
                        }}
                        placeholder={`Choice ${String.fromCharCode(65 + idx)}`}
                        className="w-full rounded-lg border border-[#E9E3D9] bg-white px-3 py-1.5 text-xs text-[#20262B]"
                      />
                    </div>
                  ))}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#20262B]">
                    Correct Option
                  </label>
                  <select
                    value={correctAnswer}
                    onChange={(e) => setCorrectAnswer(e.target.value)}
                    className="mt-1.5 w-full sm:w-72 rounded-lg border border-[#E9E3D9] bg-white px-3 py-2 text-xs text-[#20262B]"
                  >
                    <option value="">Select correct choice...</option>
                    {options
                      .map((o) => o.trim())
                      .filter(Boolean)
                      .map((o) => (
                        <option key={o} value={o}>
                          {o}
                        </option>
                      ))}
                  </select>
                </div>
              </div>
            )}

            {questionType === 'Numerical' && (
              <div className="grid grid-cols-1 gap-3 rounded-xl border border-[#E9E3D9] bg-[#FAF8F4] p-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-semibold text-[#20262B]">
                    Expected Value
                  </label>
                  <input
                    type="text"
                    value={correctAnswer}
                    onChange={(e) => setCorrectAnswer(e.target.value)}
                    placeholder="e.g. 12.5"
                    className="mt-1.5 w-full rounded-lg border border-[#E9E3D9] bg-white px-3 py-2 font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#20262B]">SI Unit</label>
                  <input
                    type="text"
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    placeholder="Ω, V, A, W, Hz"
                    className="mt-1.5 w-full rounded-lg border border-[#E9E3D9] bg-white px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#20262B]">
                    Tolerance (±)
                  </label>
                  <input
                    type="text"
                    value={tolerance}
                    onChange={(e) => setTolerance(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#E9E3D9] bg-white px-3 py-2 font-mono text-xs"
                  />
                </div>
              </div>
            )}

            {(questionType === 'Descriptive' || questionType === 'Diagram-Based') && (
              <div className="rounded-xl border border-[#E9E3D9] bg-[#FAF8F4] p-4">
                <label className="block text-xs font-semibold text-[#20262B]">
                  Expected Answer / Key Evaluation Criteria
                </label>
                <textarea
                  rows={2}
                  value={correctAnswer}
                  onChange={(e) => setCorrectAnswer(e.target.value)}
                  placeholder="Specify expected final expression, theorem conclusion, or diagram interpretation..."
                  className="mt-1.5 w-full rounded-lg border border-[#E9E3D9] bg-white p-3 text-xs text-[#20262B]"
                />
              </div>
            )}
          </section>

          {/* Panel 3: Formula, Explanation & Step-by-Step Solution */}
          <section className="rounded-2xl border border-[#E9E3D9] bg-white p-5 sm:p-6 space-y-4">
            <div className="border-b border-[#E9E3D9] pb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-[#B7410E]">
                3. Formula, Explanation &amp; Solution
              </span>
            </div>

            <div>
              <label htmlFor="ed-formula" className="block text-xs font-semibold text-[#20262B]">
                Core Formula Reference
              </label>
              <input
                id="ed-formula"
                type="text"
                value={formula}
                onChange={(e) => setFormula(e.target.value)}
                placeholder="e.g. V_th = V_oc,  R_th = V_oc / I_sc"
                className="mt-1.5 w-full rounded-lg border border-[#E9E3D9] bg-white px-3 py-2 font-mono text-xs text-[#20262B]"
              />
            </div>

            <div>
              <label htmlFor="ed-expl" className="block text-xs font-semibold text-[#20262B]">
                Conceptual Explanation
              </label>
              <textarea
                id="ed-expl"
                rows={2}
                value={explanation}
                onChange={(e) => setExplanation(e.target.value)}
                placeholder="Summarize the circuit theorem or physical principle applied..."
                className="mt-1.5 w-full rounded-lg border border-[#E9E3D9] bg-white p-3 text-xs text-[#20262B]"
              />
            </div>

            <div>
              <label htmlFor="ed-sol" className="block text-xs font-semibold text-[#20262B]">
                Step-by-Step Solution
              </label>
              <textarea
                id="ed-sol"
                rows={4}
                value={solution}
                onChange={(e) => setSolution(e.target.value)}
                placeholder="Detail each analytical step cleanly for student review..."
                className="mt-1.5 w-full rounded-lg border border-[#E9E3D9] bg-white p-3 text-xs text-[#20262B]"
              />
            </div>
          </section>
        </div>

        {/* Right Rail: Media Uploads & Publish Controls */}
        <aside className="lg:col-span-4 space-y-5">
          <div className="rounded-2xl border border-[#E9E3D9] bg-white p-5 space-y-4">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#20262B]">
              <Cpu className="h-4 w-4 text-[#BE5103]" />
              <span>Circuit Image Upload</span>
            </div>

            <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#E9E3D9] bg-[#FAF8F4] px-4 py-6 text-center transition-colors hover:border-[#BE5103]">
              <ImagePlus className="h-6 w-6 text-[#BE5103]" />
              <span className="mt-2 text-xs font-semibold text-[#20262B]">
                {imageName || 'Select Circuit Diagram Image'}
              </span>
              <span className="mt-0.5 text-[11px] text-[#70777D]">PNG, JPG, or SVG schematic</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleImagePick}
                className="sr-only"
              />
            </label>

            {imagePreview && (
              <div className="rounded-xl border border-[#E9E3D9] bg-[#FAF8F4] p-3">
                <img
                  src={imagePreview}
                  alt="Circuit schematic preview"
                  className="mx-auto max-h-40 object-contain"
                />
                <button
                  type="button"
                  onClick={() => {
                    setImagePreview('');
                    setImageName('');
                  }}
                  className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-[#B7410E] hover:underline"
                >
                  <Trash2 className="h-3 w-3" /> Remove image
                </button>
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-[#E9E3D9] bg-white p-5 space-y-4">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#20262B]">
              <FileText className="h-4 w-4 text-[#069494]" />
              <span>Reference PDF Upload</span>
            </div>

            <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#E9E3D9] bg-[#FAF8F4] px-4 py-5 text-center transition-colors hover:border-[#069494]">
              <Upload className="h-5 w-5 text-[#069494]" />
              <span className="mt-2 text-xs font-semibold text-[#20262B]">
                {pdfName || 'Attach Solution / Lab PDF'}
              </span>
              <span className="mt-0.5 text-[11px] text-[#70777D]">Optional PDF handout</span>
              <input
                type="file"
                accept=".pdf"
                onChange={handlePdfPick}
                className="sr-only"
              />
            </label>
          </div>

          <div className="rounded-2xl border border-[#E9E3D9] bg-white p-5 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#70777D]">
              Authoring Actions
            </h3>
            <button
              type="button"
              onClick={() => validateAndRequestConfirm('draft')}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#E9E3D9] bg-[#FAF8F4] py-2.5 text-xs font-semibold text-[#20262B] hover:border-[#20262B]"
            >
              <Save className="h-3.5 w-3.5" />
              Save Draft
            </button>
            <button
              type="button"
              onClick={() => validateAndRequestConfirm('published')}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#BE5103] py-2.5 text-xs font-semibold text-white hover:bg-[#B7410E]"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              Publish Question
            </button>
          </div>
        </aside>
      </div>

      <ConfirmDialog
        open={Boolean(confirmAction)}
        title={
          confirmAction === 'published' ? 'Confirm Publish Request' : 'Confirm Save Draft'
        }
        message={`Validate and prepare this ${questionType} question for ${
          confirmAction === 'published' ? 'publishing' : 'draft storage'
        } via the FastAPI backend?`}
        confirmLabel={confirmAction === 'published' ? 'Proceed to Publish' : 'Save Draft'}
        onCancel={() => setConfirmAction(null)}
        onConfirm={executeApiSubmission}
      />
    </div>
  );
}
