import React from 'react';
import { ClipboardList } from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { EmptyState } from '../../components/common/EmptyState';
import { usePlatform } from '../../context/PlatformContext';

export function FacultyAssessments() {
  const { assessments } = usePlatform();

  return (
    <div>
      <PageHeader
        eyebrow="Evaluation Scheduling"
        title="Assessments"
        description="Configure timed practical assessments and monitor submission windows."
      />
      {assessments.length === 0 ? (
        <EmptyState
          illustration="waveform"
          icon={ClipboardList}
          title="No assessments scheduled yet"
          description="Create timed assessments once practice questions are published via the backend."
        />
      ) : null}
    </div>
  );
}
