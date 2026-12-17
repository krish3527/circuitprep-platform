import React, { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  RotateCcw,
  Send,
  XCircle,
} from 'lucide-react';
import { StatusBadge } from '../common/StatusBadge';
import { EmptyState } from '../common/EmptyState';
import { usePlatform } from '../../context/PlatformContext';
import { formatDuration } from '../../utils/validation';

function evaluateAnswer(question, userAnswer) {
  if (userAnswer === undefined || userAnswer === null || String(userAnswer).trim() === '') {
    return false;
  }

  const rawUser = String(userAnswer).trim();
  const rawCorrect = String(question.correctAnswer || '').trim();

  if (question.type === 'Numerical' || (question.type === 'Application' && !question.options?.length)) {
    const numUser = Number.parseFloat(rawUser);
    const numCorrect = Number.parseFloat(rawCorrect);
    if (Number.isNaN(numUser) || Number.isNaN(numCorrect)) {
      return rawUser.toLowerCase() === rawCorrect.toLowerCase();
    }
    const tol = Number.isFinite(Number(question.tolerance)) ? Number(question.tolerance) : 0.05;
    return Math.abs(numUser - numCorrect) <= Math.max(tol, Math.abs(numCorrect) * 0.02);
  }

  if (question.type === 'Short Answer') {
    // Keyword overlap check for frontend demo short-answer evaluation
    const tokens = rawCorrect
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((w) => w.length >= 4);
    if (tokens.length === 0) return rawUser.length >= 8;
    const lowerUser = rawUser.toLowerCase();
    const hits = tokens.filter((t) => lowerUser.includes(t)).length;
    return hits >= Math.min(2, tokens.length);
  }

  return rawUser.toLowerCase() === rawCorrect.toLowerCase();
}

export function QuestionSolver({
  title,
  questions = [],
  activityId = null,
  initialMode = 'Practice',
  durationMinutes = null,
  onComplete,
}) {
  const { studentProgress } = usePlatform();
  const [mode, setMode] = useState(initialMode); // 'Practice' | 'Test'
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [checkedPracticeIds, setCheckedPracticeIds] = useState({});
  const [elapsedSec, setElapsedSec] = useState(0);
  const [submittedResult, setSubmittedResult] = useState(null);
  const [showReview, setShowReview] = useState(false);

  const bookmarkedIds = studentProgress?.bookmarkedQuestionIds || [];

  useEffect(() => {
    setCurrentIndex(0);
    setAnswers({});
    setCheckedPracticeIds({});
    setElapsedSec(0);
    setSubmittedResult(null);
    setShowReview(false);
  }, [questions, mode]);

  useEffect(() => {
    if (submittedResult || questions.length === 0) return undefined;
    const id = setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(id);
  }, [submittedResult, questions.length]);

  const currentQuestion = questions[currentIndex];
  const answeredCount = useMemo(
    () =>
      questions.filter((q) => answers[q.id] !== undefined && String(answers[q.id]).trim() !== '')
        .length,
    [questions, answers]
  );

  if (questions.length === 0) {
    return (
      <EmptyState
        title="No published questions in this set yet"
        description="Faculty authors can publish MCQ, numerical, or circuit diagram questions for this activity from the Faculty Portal."
      />
    );
  }

  const handleAnswerChange = (qId, val) => {
    setAnswers((prev) => ({ ...prev, [qId]: val }));
  };

  const handleCheckSinglePractice = (qId) => {
    setCheckedPracticeIds((prev) => ({ ...prev, [qId]: true }));
  };

  const handleSubmitAll = () => {
    let correct = 0;
    let score = 0;
    let maxScore = 0;

    const breakdown = questions.map((q) => {
      const marks = Number(q.marks || 1);
      maxScore += marks;
      const isCorrect = evaluateAnswer(q, answers[q.id]);
      if (isCorrect) {
        correct += 1;
        score += marks;
      }
      return {
        question: q,
        userAnswer: answers[q.id] ?? '',
        isCorrect,
      };
    });

    const total = questions.length;
    const incorrect = total - correct;
    const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;

    const resultPayload = {
      score,
      maxScore,
      correct,
      incorrect,
      total,
      accuracy,
      timeTakenSec: elapsedSec,
      breakdown,
    };

    setSubmittedResult(resultPayload);
    if (onComplete) onComplete(resultPayload);
  };

  const handleRestart = () => {
    setCurrentIndex(0);
    setAnswers({});
    setCheckedPracticeIds({});
    setElapsedSec(0);
    setSubmittedResult(null);
    setShowReview(false);
  };

  // ================= RESULTS VIEW =================
  if (submittedResult) {
    return (
      <div className="space-y-6">
        <div className="rounded-lg border border-[#E9E3D9] bg-white p-6">
          <div className="flex flex-col gap-4 border-b border-[#E9E3D9] pb-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <span className="inline-block rounded border border-[#BE5103]/25 bg-[#FFF4D8] px-2.5 py-0.5 text-xs font-semibold text-[#B7410E]">
                {mode} Submission Complete
              </span>
              <h3 className="mt-2 text-lg font-semibold text-[#20262B]">{title}</h3>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => setShowReview((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#E9E3D9] bg-white px-3.5 py-2 text-xs font-medium text-[#20262B] hover:bg-[#FAF8F4]"
              >
                <Eye className="h-3.5 w-3.5" />
                {showReview ? 'Hide Answer Review' : 'Review Answers'}
              </button>
              <button
                type="button"
                onClick={handleRestart}
                className="inline-flex items-center gap-1.5 rounded-md bg-[#BE5103] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#B7410E]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Practice Again
              </button>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-5">
            <div className="rounded-md border border-[#E9E3D9] bg-[#FAF8F4] p-3.5">
              <div className="text-[11px] font-medium text-[#70777D]">Score</div>
              <div className="mt-1 text-xl font-bold text-[#20262B] tabular-nums">
                {submittedResult.score} / {submittedResult.maxScore}
              </div>
            </div>
            <div className="rounded-md border border-[#E9E3D9] bg-[#FFF4D8] p-3.5">
              <div className="text-[11px] font-medium text-[#B7410E]">Correct Answers</div>
              <div className="mt-1 text-xl font-bold text-[#B7410E] tabular-nums">
                {submittedResult.correct}
              </div>
            </div>
            <div className="rounded-md border border-[#E9E3D9] bg-[#FAF8F4] p-3.5">
              <div className="text-[11px] font-medium text-[#70777D]">Incorrect Answers</div>
              <div className="mt-1 text-xl font-bold text-[#20262B] tabular-nums">
                {submittedResult.incorrect}
              </div>
            </div>
            <div className="rounded-md border border-[#E9E3D9] bg-[#FAF8F4] p-3.5">
              <div className="text-[11px] font-medium text-[#70777D]">Accuracy</div>
              <div className="mt-1 text-xl font-bold text-[#20262B] tabular-nums">
                {submittedResult.accuracy}%
              </div>
            </div>
            <div className="rounded-md border border-[#E9E3D9] bg-[#FAF8F4] p-3.5 col-span-2 sm:col-span-1">
              <div className="text-[11px] font-medium text-[#70777D]">Time Taken</div>
              <div className="mt-1 text-xl font-bold text-[#20262B] tabular-nums">
                {formatDuration(submittedResult.timeTakenSec)}
              </div>
            </div>
          </div>
        </div>

        {showReview && (
          <div className="space-y-4">
            {submittedResult.breakdown.map((item, idx) => (
              <div
                key={item.question.id}
                className="rounded-lg border border-[#E9E3D9] bg-white p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-[#20262B]">
                      Q{idx + 1} · {item.question.id}
                    </span>
                    <StatusBadge label={item.question.type} />
                  </div>
                  {item.isCorrect ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#B7410E]">
                      <CheckCircle2 className="h-4 w-4" /> Correct
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-700">
                      <XCircle className="h-4 w-4" /> Incorrect
                    </span>
                  )}
                </div>

                <p className="mt-2.5 text-sm font-medium text-[#20262B]">
                  {item.question.description}
                </p>

                <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 text-xs">
                  <div className="rounded border border-[#E9E3D9] bg-[#FAF8F4] px-3 py-2">
                    <span className="text-[#70777D]">Your Response: </span>
                    <span className="font-semibold text-[#20262B]">
                      {item.userAnswer ? `${item.userAnswer} ${item.question.unit || ''}` : 'Not answered'}
                    </span>
                  </div>
                  <div className="rounded border border-[#BE5103]/25 bg-[#FFF4D8] px-3 py-2">
                    <span className="text-[#B7410E]">Expected Answer: </span>
                    <span className="font-semibold text-[#B7410E]">
                      {item.question.correctAnswer} {item.question.unit || ''}
                    </span>
                  </div>
                </div>

                {item.question.explanation && (
                  <div className="mt-3 rounded border border-[#E9E3D9] bg-[#FAF8F4] p-3 text-xs text-[#20262B]">
                    <span className="font-semibold text-[#20262B]">Solution Note: </span>
                    {item.question.explanation}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // ================= ACTIVE SOLVER VIEW =================
  const isBookmarked = bookmarkedIds.includes(currentQuestion.id);
  const userAns = answers[currentQuestion.id] ?? '';
  const isPracticeChecked = mode === 'Practice' && checkedPracticeIds[currentQuestion.id];
  const isSingleCorrect = isPracticeChecked ? evaluateAnswer(currentQuestion, userAns) : false;

  const remainingSec =
    mode === 'Test' && durationMinutes ? Math.max(0, durationMinutes * 60 - elapsedSec) : null;

  return (
    <div className="space-y-4">
      {/* Top Mode & Progress Bar */}
      <div className="flex flex-col gap-3 rounded-lg border border-[#E9E3D9] bg-white p-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-[#70777D]">Mode:</span>
          <div className="inline-flex rounded-md border border-[#E9E3D9] bg-[#FAF8F4] p-0.5">
            {['Practice', 'Test'].map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                className={`rounded px-3 py-1 text-xs font-medium transition-colors ${
                  mode === m
                    ? 'bg-[#20262B] text-white'
                    : 'text-[#70777D] hover:text-[#20262B]'
                }`}
              >
                {m} Mode
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs text-[#20262B] tabular-nums">
          <span>
            Question <strong>{currentIndex + 1}</strong> of <strong>{questions.length}</strong>
          </span>
          <span>
            Answered: <strong>{answeredCount}</strong>/{questions.length}
          </span>
          <span className="inline-flex items-center gap-1 rounded border border-[#E9E3D9] bg-[#FAF8F4] px-2.5 py-1 font-mono font-medium">
            <Clock className="h-3.5 w-3.5 text-[#BE5103]" />
            {remainingSec !== null ? `Left ${formatDuration(remainingSec)}` : formatDuration(elapsedSec)}
          </span>
        </div>
      </div>

      {/* Question Number Pills */}
      <div className="flex flex-wrap items-center gap-1.5">
        {questions.map((q, idx) => {
          const isCurrent = idx === currentIndex;
          const isAnswered = answers[q.id] !== undefined && String(answers[q.id]).trim() !== '';
          return (
            <button
              key={q.id}
              type="button"
              onClick={() => setCurrentIndex(idx)}
              className={`h-7 min-w-[28px] rounded border px-2 text-xs font-medium tabular-nums transition-colors ${
                isCurrent
                  ? 'border-[#20262B] bg-[#20262B] text-white'
                  : isAnswered
                  ? 'border-[#BE5103]/40 bg-[#FFF4D8] text-[#B7410E]'
                  : 'border-[#E9E3D9] bg-white text-[#70777D] hover:text-[#20262B]'
              }`}
            >
              {idx + 1}
            </button>
          );
        })}
      </div>

      {/* Question Card */}
      <div className="rounded-lg border border-[#E9E3D9] bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E9E3D9] pb-3.5">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-semibold text-[#BE5103]">
                {currentQuestion.id}
              </span>
              <StatusBadge label={currentQuestion.type} />
              <StatusBadge label={currentQuestion.difficulty} />
              <span className="text-xs text-[#70777D] tabular-nums">
                {currentQuestion.marks || 2} Marks
              </span>
            </div>
            <h3 className="text-base font-semibold text-[#20262B]">{currentQuestion.title}</h3>
          </div>

          <button
            type="button"
            onClick={() => {}}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E9E3D9] bg-[#FAF8F4] px-2.5 py-1.5 text-xs font-medium text-[#70777D] hover:text-[#BE5103]"
            title="Bookmarking available once connected to backend"
          >
            <Bookmark className={`h-3.5 w-3.5 ${isBookmarked ? 'fill-current' : ''}`} />
            <span>Bookmark</span>
          </button>
        </div>

        <p className="mt-4 text-sm text-[#20262B] leading-relaxed">{currentQuestion.description}</p>

        {/* Circuit Diagram Display */}
        {currentQuestion.diagramUrl && (
          <div className="mt-4 overflow-hidden rounded-md border border-[#E9E3D9] bg-[#FAF8F4] p-3">
            <img
              src={currentQuestion.diagramUrl}
              alt={`Circuit diagram for ${currentQuestion.title}`}
              className="mx-auto max-h-64 w-auto object-contain"
            />
          </div>
        )}

        {/* Answer Input by Question Type */}
        <div className="mt-5">
          {currentQuestion.options && currentQuestion.options.length > 0 ? (
            <div className="space-y-2.5">
              {currentQuestion.options.map((opt, oIdx) => {
                const selected = userAns === opt;
                const letter = String.fromCharCode(65 + oIdx);
                return (
                  <label
                    key={opt}
                    className={`flex cursor-pointer items-center gap-3 rounded-md border px-4 py-3 text-sm transition-colors ${
                      selected
                        ? 'border-[#BE5103] bg-[#FFF4D8] text-[#20262B] font-medium'
                        : 'border-[#E9E3D9] bg-white text-[#20262B] hover:bg-[#FAF8F4]'
                    }`}
                  >
                    <input
                      type="radio"
                      name={`question-${currentQuestion.id}`}
                      value={opt}
                      checked={selected}
                      onChange={() => handleAnswerChange(currentQuestion.id, opt)}
                      className="sr-only"
                    />
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded border text-xs font-semibold ${
                        selected
                          ? 'border-[#BE5103] bg-[#BE5103] text-white'
                          : 'border-[#E9E3D9] bg-[#FAF8F4] text-[#70777D]'
                      }`}
                    >
                      {letter}
                    </span>
                    <span>{opt}</span>
                  </label>
                );
              })}
            </div>
          ) : currentQuestion.type === 'Short Answer' ? (
            <div>
              <label className="block text-xs font-medium text-[#70777D] mb-1.5">
                Your Concise Engineering Explanation
              </label>
              <textarea
                rows={4}
                value={userAns}
                onChange={(e) => handleAnswerChange(currentQuestion.id, e.target.value)}
                placeholder="Write your concise derivation or explanation..."
                className="w-full rounded-md border border-[#E9E3D9] bg-white p-3 text-sm text-[#20262B] focus:border-[#BE5103] focus:outline-none focus:ring-2 focus:ring-[#BE5103]/15"
              />
            </div>
          ) : (
            <div className="max-w-sm">
              <label className="block text-xs font-medium text-[#70777D] mb-1.5">
                Enter Numerical Value
              </label>
              <div className="flex items-center overflow-hidden rounded-md border border-[#E9E3D9] bg-white focus-within:border-[#BE5103] focus-within:ring-2 focus-within:ring-[#BE5103]/15">
                <input
                  type="text"
                  inputMode="decimal"
                  value={userAns}
                  onChange={(e) => handleAnswerChange(currentQuestion.id, e.target.value)}
                  placeholder="e.g. 12.5"
                  className="w-full px-3.5 py-2.5 text-sm font-mono text-[#20262B] focus:outline-none"
                />
                {currentQuestion.unit && (
                  <span className="border-l border-[#E9E3D9] bg-[#FAF8F4] px-3.5 py-2.5 text-xs font-semibold text-[#20262B]">
                    {currentQuestion.unit}
                  </span>
                )}
              </div>
              <p className="mt-1 text-[11px] text-[#70777D]">
                Standard engineering tolerance applied automatically.
              </p>
            </div>
          )}
        </div>

        {/* Practice Mode Immediate Solution Reveal */}
        {mode === 'Practice' && (
          <div className="mt-5 pt-4 border-t border-[#E9E3D9]">
            {!isPracticeChecked ? (
              <button
                type="button"
                onClick={() => handleCheckSinglePractice(currentQuestion.id)}
                className="rounded-md border border-[#20262B] bg-white px-3.5 py-1.5 text-xs font-medium text-[#20262B] hover:bg-[#FAF8F4]"
              >
                Check Answer &amp; View Solution
              </button>
            ) : (
              <div
                className={`rounded-md border p-4 text-xs space-y-2 ${
                  isSingleCorrect
                    ? 'border-[#BE5103]/30 bg-[#FFF4D8] text-[#BE5103]'
                    : 'border-[#E9E3D9] bg-[#FAF8F4] text-[#20262B]'
                }`}
              >
                <div className="flex items-center justify-between font-semibold">
                  <span>
                    {isSingleCorrect
                      ? 'Correct Answer!'
                      : `Expected Answer: ${currentQuestion.correctAnswer} ${currentQuestion.unit || ''}`}
                  </span>
                </div>
                <p className="text-[#20262B] leading-relaxed">{currentQuestion.explanation}</p>
                {currentQuestion.solutionSteps?.length > 0 && (
                  <ol className="list-decimal pl-4 space-y-1 text-[#20262B]">
                    {currentQuestion.solutionSteps.map((step, sIdx) => (
                      <li key={sIdx}>{step}</li>
                    ))}
                  </ol>
                )}
              </div>
            )}
          </div>
        )}

        {/* Navigation Footer */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#E9E3D9] pt-4">
          <button
            type="button"
            disabled={currentIndex === 0}
            onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E9E3D9] bg-white px-3.5 py-2 text-xs font-semibold text-[#20262B] hover:bg-[#FAF8F4] disabled:opacity-45"
          >
            <ChevronLeft className="h-4 w-4" />
            Previous
          </button>

          <div className="flex items-center gap-2.5">
            {currentIndex < questions.length - 1 && (
              <button
                type="button"
                onClick={() => setCurrentIndex((i) => Math.min(questions.length - 1, i + 1))}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#20262B] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#313940]"
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </button>
            )}
            <button
              type="button"
              onClick={handleSubmitAll}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#BE5103] px-4 py-2 text-xs font-semibold text-white hover:bg-[#B7410E]"
            >
              <Send className="h-3.5 w-3.5" />
              Submit {mode}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
