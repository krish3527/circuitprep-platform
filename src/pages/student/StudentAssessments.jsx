import React from 'react';
import { ClipboardCheck } from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { EmptyState } from '../../components/common/EmptyState';
import { usePlatform } from '../../context/PlatformContext';

export function StudentAssessments() {
  const { assessments } = usePlatform();
  const published = assessments.filter((a) => a.status === 'published');

  return (
    <div>
      <PageHeader
        eyebrow="Evaluations"
        title="Quizzes & Assessments"
        description="Attempt timed quizzes and session-level practical tests published by course faculty."
      />

      {published.length === 0 ? (
        <EmptyState
          illustration="waveform"
          icon={ClipboardCheck}
          title="No quizzes or assessments published yet"
          description="Timed quizzes and practical assessments will appear here when scheduled by EEE faculty."
        />
      ) : null}
    </div>
  );
}
