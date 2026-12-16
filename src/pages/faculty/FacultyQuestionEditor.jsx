import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, ImagePlus, Plus, Save, Trash2, Upload } from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { usePlatform } from '../../context/PlatformContext';
import { QUESTION_TYPES } from '../../data/mockQuestions';

export function FacultyQuestionEditor({ basePath = '/faculty' }) {
  const { questionId } = useParams();
  const isEditing = Boolean(questionId);
  const navigate = useNavigate();

  const { subjects, sessions, activities, questions, addQuestion, updateQuestion } =
    usePlatform();

  const existing = isEditing ? questions.find((q) => q.id === questionId) : null;

  const [subjectId, setSubjectId] = useState(existing?.subjectId || subjects[0]?.id || '');
  const [sessionId, setSessionId] = useState(existing?.sessionId || sessions[0]?.id || '');
  const [activityId, setActivityId] = useState(existing?.activityId || activities[0]?.id || '');
  const [title, setTitle] = useState(existing?.title || '');
  const [description, setDescription] = useState(existing?.description || '');
  const [type, setType] = useState(existing?.type || 'MCQ');
  const [difficulty, setDifficulty] = useState(existing?.difficulty || 'Medium');
  const [marks, setMarks] = useState(existing?.marks ?? 2);
  const [timeLimitSec, setTimeLimitSec] = useState(existing?.timeLimitSec ?? 120);
  const [diagramUrl, setDiagramUrl] = useState(existing?.diagramUrl || '');
  const [diagramAnswerMode, setDiagramAnswerMode] = useState(
    existing?.options?.length ? 'mcq' : 'numerical'
  );
  const [options, setOptions] = useState(
    existing?.options?.length ? existing.options : ['', '', '', '']
  );
  const [correctAnswer, setCorrectAnswer] = useState(existing?.correctAnswer || '');
  const [unit, setUnit] = useState(existing?.unit || '');
  const [tolerance, setTolerance] = useState(existing?.tolerance ?? 0.05);
  const [explanation, setExplanation] = useState(existing?.explanation || '');
  const [solutionSteps, setSolutionSteps] = useState(
    existing?.solutionSteps?.length ? existing.solutionSteps : ['']
  );
  const [formError, setFormError] = useState('');

  const filteredSessions = subjectId
    ? sessions.filter((s) => !s.subjectId || s.subjectId === subjectId)
    : sessions;
  const filteredActivities = sessionId
    ? activities.filter((a) => a.sessionId === sessionId)
    : activities;

  useEffect(() => {
    if (filteredSessions.length > 0 && !filteredSessions.some((s) => s.id === sessionId)) {
      setSessionId(filteredSessions[0].id);
    }
  }, [subjectId, filteredSessions, sessionId]);

  useEffect(() => {
    if (filteredActivities.length > 0 && !filteredActivities.some((a) => a.id === activityId)) {
      setActivityId(filteredActivities[0].id);
    } else if (filteredActivities.length === 0) {
      setActivityId('');
    }
  }, [sessionId, filteredActivities, activityId]);

  const usesMcqOptions =
    type === 'MCQ' || (type === 'Circuit Diagram' && diagramAnswerMode === 'mcq');
  const usesNumerical =
    type === 'Numerical' ||
    type === 'Application' ||
    (type === 'Circuit Diagram' && diagramAnswerMode === 'numerical');

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setDiagramUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = (targetStatus) => {
    setFormError('');
    if (!title.trim() || !description.trim()) {
      setFormError('Please provide both a question title and full problem description.');
      return;
    }

    const cleanOptions = usesMcqOptions
      ? options.map((o) => o.trim()).filter(Boolean)
      : [];

    if (usesMcqOptions && cleanOptions.length < 2) {
      setFormError('Please enter at least 2 answer options for MCQ format.');
      return;
    }

    if (!String(correctAnswer).trim()) {
      setFormError('Please specify the correct answer before saving.');
      return;
    }

    const payload = {
      subjectId,
      sessionId,
      activityId,
      title: title.trim(),
      description: description.trim(),
      type,
      difficulty,
      marks: Number(marks) || 1,
      timeLimitSec: Number(timeLimitSec) || 90,
      diagramUrl: diagramUrl.trim(),
      options: cleanOptions,
      correctAnswer: String(correctAnswer).trim(),
      unit: usesNumerical ? unit.trim() : '',
      tolerance: usesNumerical ? Number(tolerance) || 0.05 : 0,
      explanation: explanation.trim(),
      solutionSteps: solutionSteps.map((s) => s.trim()).filter(Boolean),
      status: targetStatus,
    };

    if (isEditing && existing) {
      updateQuestion(existing.id, payload);
    } else {
      addQuestion(payload);
    }
    navigate(`${basePath}/questions`);
  };

  return (
    <div className="max-w-4xl">
      <div className="mb-4">
        <Link
          to={`${basePath}/questions`}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#687586] hover:text-[#14283F]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Question Bank
        </Link>
      </div>

      <PageHeader
        title={isEditing ? `Edit Question ${existing?.id}` : 'Add New Question'}
        description="Dynamic authoring form adapting to MCQ, Numerical, Short Answer, Circuit Diagram, and Application formats."
      />

      {formError && (
        <div
          role="alert"
          className="mb-4 rounded-md border border-red-200 bg-white px-4 py-2.5 text-xs text-red-700"
        >
          {formError}
        </div>
      )}

      <div className="space-y-6 rounded-lg border border-[#E5E9EF] bg-white p-6">
        {/* Curriculum Mapping */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="q-subject" className="block text-xs font-medium text-[#14283F]">
              Subject
            </label>
            <select
              id="q-subject"
              value={subjectId}
              onChange={(e) => setSubjectId(e.target.value)}
              className="mt-1.5 w-full rounded-md border border-[#E5E9EF] bg-white px-3 py-2 text-xs text-[#14283F]"
            >
              {subjects.length === 0 ? (
                <option value="">No subjects available yet</option>
              ) : (
                subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.code} — {s.name}
                  </option>
                ))
              )}
            </select>
          </div>

          <div>
            <label htmlFor="q-session" className="block text-xs font-medium text-[#14283F]">
              Practice Session
            </label>
            <select
              id="q-session"
              value={sessionId}
              onChange={(e) => setSessionId(e.target.value)}
              className="mt-1.5 w-full rounded-md border border-[#E5E9EF] bg-white px-3 py-2 text-xs text-[#14283F]"
            >
              {filteredSessions.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.code} — {s.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="q-activity" className="block text-xs font-medium text-[#14283F]">
              Practical Activity
            </label>
            <select
              id="q-activity"
              value={activityId}
              onChange={(e) => setActivityId(e.target.value)}
              className="mt-1.5 w-full rounded-md border border-[#E5E9EF] bg-white px-3 py-2 text-xs text-[#14283F]"
            >
              {filteredActivities.length === 0 ? (
                <option value="">No activities in this session yet</option>
              ) : (
                filteredActivities.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.code}: {a.title}
                  </option>
                ))
              )}
            </select>
          </div>
        </div>

        {/* Question Format & Metadata */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-4 border-t border-[#E5E9EF] pt-5">
          <div className="sm:col-span-2">
            <label htmlFor="q-format" className="block text-xs font-medium text-[#14283F]">
              Question Format
            </label>
            <select
              id="q-format"
              value={type}
              onChange={(e) => {
                setType(e.target.value);
                setCorrectAnswer('');
              }}
              className="mt-1.5 w-full rounded-md border border-[#E5E9EF] bg-white px-3 py-2 text-xs font-medium text-[#14283F]"
            >
              {QUESTION_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="q-difficulty" className="block text-xs font-medium text-[#14283F]">
              Difficulty Level
            </label>
            <select
              id="q-difficulty"
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              className="mt-1.5 w-full rounded-md border border-[#E5E9EF] bg-white px-3 py-2 text-xs text-[#14283F]"
            >
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label htmlFor="q-marks" className="block text-xs font-medium text-[#14283F]">
                Marks
              </label>
              <input
                id="q-marks"
                type="number"
                min={1}
                max={20}
                value={marks}
                onChange={(e) => setMarks(e.target.value)}
                className="mt-1.5 w-full rounded-md border border-[#E5E9EF] px-2.5 py-2 text-xs text-[#14283F]"
              />
            </div>
            <div>
              <label htmlFor="q-time" className="block text-xs font-medium text-[#14283F]">
                Time (s)
              </label>
              <input
                id="q-time"
                type="number"
                min={30}
                step={15}
                value={timeLimitSec}
                onChange={(e) => setTimeLimitSec(e.target.value)}
                className="mt-1.5 w-full rounded-md border border-[#E5E9EF] px-2.5 py-2 text-xs text-[#14283F]"
              />
            </div>
          </div>
        </div>

        {/* Title & Prompt */}
        <div className="space-y-4">
          <div>
            <label htmlFor="q-title" className="block text-xs font-medium text-[#14283F]">
              Question Title
            </label>
            <input
              id="q-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter concise question title"
              className="mt-1.5 w-full rounded-md border border-[#E5E9EF] px-3 py-2 text-sm text-[#14283F] focus:border-[#16866A] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="q-desc" className="block text-xs font-medium text-[#14283F]">
              Question Description / Problem Statement
            </label>
            <textarea
              id="q-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Enter the problem statement..."
              className="mt-1.5 w-full rounded-md border border-[#E5E9EF] p-3 text-sm text-[#14283F] focus:border-[#16866A] focus:outline-none"
            />
          </div>
        </div>

        {/* Circuit Diagram / Image Upload */}
        <div className="rounded-md border border-[#E5E9EF] bg-[#F7F8FA] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#14283F]">
              <ImagePlus className="h-4 w-4 text-[#16866A]" />
              <span>Circuit Diagram / Image Upload (Optional)</span>
            </div>
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded border border-[#E5E9EF] bg-white px-2.5 py-1.5 text-xs font-medium text-[#14283F] hover:border-[#16866A]">
              <Upload className="h-3.5 w-3.5" />
              <span>Upload Image</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="sr-only"
              />
            </label>
          </div>

          {diagramUrl && (
            <div className="relative rounded border border-[#E5E9EF] bg-white p-3">
              <img
                src={diagramUrl}
                alt="Uploaded diagram preview"
                className="mx-auto max-h-48 object-contain"
              />
              <button
                type="button"
                onClick={() => setDiagramUrl('')}
                className="mt-2 inline-flex items-center gap-1 text-[11px] font-medium text-red-700 hover:underline"
              >
                <Trash2 className="h-3 w-3" />
                Remove diagram
              </button>
            </div>
          )}
        </div>

        {/* Dynamic Answer Fields */}
        <div className="border-t border-[#E5E9EF] pt-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#687586]">
              Answer Configuration ({type})
            </h3>
            {type === 'Circuit Diagram' && (
              <div className="inline-flex rounded border border-[#E5E9EF] bg-[#F7F8FA] p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setDiagramAnswerMode('mcq')}
                  className={`rounded px-2.5 py-1 font-medium ${
                    diagramAnswerMode === 'mcq' ? 'bg-[#14283F] text-white' : 'text-[#687586]'
                  }`}
                >
                  MCQ Options
                </button>
                <button
                  type="button"
                  onClick={() => setDiagramAnswerMode('numerical')}
                  className={`rounded px-2.5 py-1 font-medium ${
                    diagramAnswerMode === 'numerical'
                      ? 'bg-[#14283F] text-white'
                      : 'text-[#687586]'
                  }`}
                >
                  Numerical Value
                </button>
              </div>
            )}
          </div>

          {usesMcqOptions && (
            <div className="space-y-3">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {options.map((opt, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded border border-[#E5E9EF] bg-[#F7F8FA] text-xs font-semibold text-[#14283F]">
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
                      placeholder={`Option ${String.fromCharCode(65 + idx)}`}
                      className="w-full rounded-md border border-[#E5E9EF] px-3 py-1.5 text-xs text-[#14283F]"
                    />
                  </div>
                ))}
              </div>

              <div>
                <label className="block text-xs font-medium text-[#14283F]">
                  Correct Answer Option
                </label>
                <select
                  value={correctAnswer}
                  onChange={(e) => setCorrectAnswer(e.target.value)}
                  className="mt-1.5 w-full sm:w-80 rounded-md border border-[#E5E9EF] bg-white px-3 py-2 text-xs text-[#14283F]"
                >
                  <option value="">Select the correct option...</option>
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

          {usesNumerical && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-medium text-[#14283F]">
                  Correct Numerical Answer
                </label>
                <input
                  type="text"
                  value={correctAnswer}
                  onChange={(e) => setCorrectAnswer(e.target.value)}
                  placeholder="Enter value"
                  className="mt-1.5 w-full rounded-md border border-[#E5E9EF] px-3 py-2 font-mono text-xs text-[#14283F]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#14283F]">
                  Engineering Unit
                </label>
                <input
                  type="text"
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                  placeholder="Ω, A, V, W, Hz, ms"
                  className="mt-1.5 w-full rounded-md border border-[#E5E9EF] px-3 py-2 text-xs text-[#14283F]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#14283F]">
                  Allowed Tolerance (±)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={tolerance}
                  onChange={(e) => setTolerance(e.target.value)}
                  className="mt-1.5 w-full rounded-md border border-[#E5E9EF] px-3 py-2 font-mono text-xs text-[#14283F]"
                />
              </div>
            </div>
          )}

          {type === 'Short Answer' && (
            <div>
              <label className="block text-xs font-medium text-[#14283F]">
                Model Short Answer / Key Evaluation Points
              </label>
              <textarea
                rows={2}
                value={correctAnswer}
                onChange={(e) => setCorrectAnswer(e.target.value)}
                placeholder="Enter key concepts expected..."
                className="mt-1.5 w-full rounded-md border border-[#E5E9EF] p-3 text-xs text-[#14283F]"
              />
            </div>
          )}
        </div>

        {/* Explanation & Step-by-Step Solution */}
        <div className="border-t border-[#E5E9EF] pt-5 space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#14283F]">
              Summary Explanation
            </label>
            <textarea
              rows={2}
              value={explanation}
              onChange={(e) => setExplanation(e.target.value)}
              placeholder="Concise explanation shown after answer check..."
              className="mt-1.5 w-full rounded-md border border-[#E5E9EF] p-3 text-xs text-[#14283F]"
            />
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label className="block text-xs font-medium text-[#14283F]">
                Step-by-Step Solution
              </label>
              <button
                type="button"
                onClick={() => setSolutionSteps((s) => [...s, ''])}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#16866A] hover:underline"
              >
                <Plus className="h-3.5 w-3.5" /> Add Step
              </button>
            </div>
            <div className="mt-2 space-y-2">
              {solutionSteps.map((step, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <span className="w-12 text-[11px] font-medium text-[#687586]">
                    Step {idx + 1}
                  </span>
                  <input
                    type="text"
                    value={step}
                    onChange={(e) => {
                      const next = [...solutionSteps];
                      next[idx] = e.target.value;
                      setSolutionSteps(next);
                    }}
                    placeholder="Write derivation step..."
                    className="w-full rounded-md border border-[#E5E9EF] px-3 py-1.5 text-xs text-[#14283F]"
                  />
                  {solutionSteps.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        setSolutionSteps((prev) => prev.filter((_, i) => i !== idx))
                      }
                      className="p-1 text-[#687586] hover:text-red-700"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Save Draft vs Publish Actions */}
        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[#E5E9EF] pt-4">
          <button
            type="button"
            onClick={() => handleSave('draft')}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#E5E9EF] bg-white px-4 py-2 text-xs font-medium text-[#14283F] hover:bg-[#F7F8FA]"
          >
            <Save className="h-3.5 w-3.5" />
            Save as Draft
          </button>
          <button
            type="button"
            onClick={() => handleSave('published')}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#16866A] px-4 py-2 text-xs font-medium text-white hover:bg-[#126D56]"
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            Publish Question
          </button>
        </div>
      </div>
    </div>
  );
}
