import React, { useState } from 'react';
import { ArrowLeft, ClipboardCheck, Clock, Play } from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { StatusBadge } from '../../components/common/StatusBadge';
import { EmptyState } from '../../components/common/EmptyState';
import { QuestionSolver } from '../../components/student/QuestionSolver';
import { usePlatform } from '../../context/PlatformContext';

export function StudentAssessments() {
  const { assessments, sessions, questions } = usePlatform();
  const [activeAssessment, setActiveAssessment] = useState(null);

  const publishedAssessments = assessments.filter((a) => a.status === 'published');

  if (activeAssessment) {
    const assessmentQuestions = questions.filter(
      (q) => activeAssessment.questionIds.includes(q.id) && q.status === 'published'
    );

    return (
      <div>
        <button
          type="button"
          onClick={() => setActiveAssessment(null)}
          className="mb-4 inline-flex items-center gap-1.5 text-xs font-medium text-[#687586] hover:text-[#14283F]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Assessments
        </button>

        <PageHeader
          title={activeAssessment.title}
          description={`Timed Online Assessment · ${activeAssessment.durationMinutes} minutes · ${activeAssessment.totalMarks} marks`}
          badge={<StatusBadge label="Test Mode" variant="in-progress" />}
        />

        <QuestionSolver
          title={activeAssessment.title}
          questions={assessmentQuestions}
          initialMode="Test"
          durationMinutes={activeAssessment.durationMinutes}
        />
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Assessments"
        description="Attempt timed diagnostic quizzes and session-level practical tests."
      />

      {publishedAssessments.length === 0 ? (
        <EmptyState
          icon={ClipboardCheck}
          title="No assessment attempts yet."
          description="Published assessments from your course faculty will appear here."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {publishedAssessments.map((asmt) => {
            const ses = sessions.find((s) => s.id === asmt.sessionId);
            return (
              <div
                key={asmt.id}
                className="flex flex-col justify-between rounded-lg border border-[#E5E9EF] bg-white p-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded bg-[#14283F] px-2 py-0.5 text-[11px] font-semibold text-white">
                      {ses?.code || 'Assessment'}
                    </span>
                    <StatusBadge label="Available" variant="published" />
                  </div>
                  <h2 className="mt-3 text-sm font-semibold text-[#14283F] leading-snug">
                    {asmt.title}
                  </h2>
                  <div className="mt-3 space-y-1.5 text-xs text-[#687586] tabular-nums">
                    <div className="flex items-center gap-2">
                      <Clock className="h-3.5 w-3.5 text-[#16866A]" />
                      <span>Duration: {asmt.durationMinutes} mins</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <ClipboardCheck className="h-3.5 w-3.5 text-[#14283F]" />
                      <span>
                        {asmt.questionIds.length} Questions · {asmt.totalMarks} Marks
                      </span>
                    </div>
                    <div>Due Date: {asmt.dueDate}</div>
                  </div>
                </div>

                <div className="mt-5 border-t border-[#E5E9EF] pt-3.5 flex items-center justify-between">
                  <span className="text-[11px] text-[#687586] tabular-nums">
                    Avg Score: {asmt.avgScorePercent}%
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveAssessment(asmt)}
                    className="inline-flex items-center gap-1.5 rounded-md bg-[#16866A] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#126D56]"
                  >
                    <Play className="h-3.5 w-3.5" />
                    Start Test
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
