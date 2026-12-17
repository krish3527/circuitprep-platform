import React from 'react';
import { BarChart3 } from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { EmptyState } from '../../components/common/EmptyState';
import { usePlatform } from '../../context/PlatformContext';

export function FacultyStudentPerformance() {
  const { questions } = usePlatform();
  const hasAttempts = questions.some((q) => (q.attemptCount || 0) > 0);

  return (
    <div>
      <PageHeader
        eyebrow="Class Analytics"
        title="Student Performance"
        description="Activity-wise accuracy, participation counts, and topics needing reinforcement."
      />
      {!hasAttempts ? (
        <EmptyState
          illustration="waveform"
          icon={BarChart3}
          title="No student performance data yet"
          description="Class analytics charts and frequently missed question tables will appear once students complete published assessments."
        />
      ) : null}
    </div>
  );
}
