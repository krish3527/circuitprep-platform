import React from 'react';
import { Calculator, Cpu, History, Sigma } from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { EmptyState } from '../../components/common/EmptyState';
import { usePlatform } from '../../context/PlatformContext';

export function StudentNumericals() {
  const { questions } = usePlatform();
  const numericals = questions.filter(
    (q) => q.status === 'published' && q.type === 'Numerical'
  );

  return (
    <div>
      <PageHeader
        eyebrow="Engineering Calculations"
        title="Numerical Problems"
        description="Solve quantitative circuit analysis problems with engineering unit verification."
      />
      {numericals.length === 0 ? (
        <EmptyState
          illustration="circuit"
          icon={Calculator}
          title="No numerical problems published yet"
          description="Quantitative problems with SI unit checks and step-by-step derivations will appear here once published by faculty."
        />
      ) : null}
    </div>
  );
}

export function StudentFormulas() {
  const { sessions, formulas } = usePlatform();

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Reference Sheet"
        title="Formula Library"
        description="Essential circuit laws, network theorem equations, and AC phasor identities organized by session."
      />

      {formulas.length === 0 ? (
        <div className="space-y-4">
          <EmptyState
            illustration="waveform"
            icon={Sigma}
            title="Formula library awaiting faculty entries"
            description="Formulas and derivations added to sessions S4–S5, S9–S10, and S14–S15 will automatically index here."
          />
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {sessions.map((ses) => (
              <div
                key={ses.id}
                className="rounded-xl border border-[#E9E3D9] bg-white p-4 text-xs"
              >
                <span className="rounded bg-[#FFF4D8] px-2 py-0.5 font-bold text-[#BE5103]">
                  {ses.code}
                </span>
                <div className="mt-2 font-semibold text-[#20262B]">{ses.title}</div>
                <p className="mt-1 text-[#70777D]">0 formulas indexed</p>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}

export function StudentDiagrams() {
  const { diagrams } = usePlatform();

  return (
    <div>
      <PageHeader
        eyebrow="Visual Schematics"
        title="Circuit Diagrams"
        description="Inspect uploaded circuit schematics and solve diagram-based network analysis problems."
      />
      {diagrams.length === 0 ? (
        <EmptyState
          illustration="circuit"
          icon={Cpu}
          title="No circuit diagrams uploaded yet"
          description="Circuit schematics uploaded by EEE faculty will appear here for interactive inspection."
        />
      ) : null}
    </div>
  );
}

export function StudentHistory() {
  const { studentProgress } = usePlatform();
  const attempts = studentProgress?.recentAttempts || [];

  return (
    <div>
      <PageHeader
        eyebrow="Activity Log"
        title="Learning History"
        description="Chronological record of completed practice runs, quizzes, and assessment reviews."
      />
      {attempts.length === 0 ? (
        <EmptyState
          illustration="waveform"
          icon={History}
          title="No learning history recorded yet"
          description="Your completed practice sessions and assessment scores will be logged here once you begin solving."
        />
      ) : null}
    </div>
  );
}
