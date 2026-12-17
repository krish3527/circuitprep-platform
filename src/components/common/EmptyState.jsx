import React from 'react';
import { EmptyCircuitIllustration } from '../circuit/CircuitVisuals';

const EMPTY_PRESETS = {
  'no-questions': {
    illustration: 'circuit',
    title: 'No questions available',
    description:
      'Your question bank is currently empty. Add a question or wait for backend sync.',
  },
  'no-activities': {
    illustration: 'circuit',
    title: 'No activities available',
    description:
      'No practical activities have been added to this session block yet.',
  },
  'no-assessments': {
    illustration: 'waveform',
    title: 'No assessments available',
    description:
      'Quizzes and assessments will appear here once scheduled or loaded from the backend.',
  },
  'no-users': {
    illustration: 'users',
    title: 'No users available',
    description:
      'Registered university accounts will appear here once synchronized with the backend directory.',
  },
  'no-moderation': {
    illustration: 'users',
    title: 'No moderation items available',
    description:
      'Submitted content reviews and moderation flags will appear here when present.',
  },
  'no-search': {
    illustration: 'waveform',
    title: 'No search results',
    description:
      'No records matched your current search term or filter combination.',
  },
};

export function EmptyState({
  preset,
  icon: Icon,
  illustration = 'circuit',
  title,
  description,
  action,
  borderless = false,
}) {
  const resolved = preset ? EMPTY_PRESETS[preset] : null;
  const finalTitle = title || resolved?.title || 'No records available';
  const finalDescription = description ?? resolved?.description ?? '';
  const finalIllustration = resolved?.illustration || illustration;

  return (
    <div
      className={`flex flex-col items-center justify-center px-6 py-9 text-center ${
        borderless ? '' : 'rounded-lg border border-dashed border-[#E9E3D9] bg-white'
      }`}
    >
      <div className="mb-3">
        {finalIllustration ? (
          <EmptyCircuitIllustration variant={finalIllustration} />
        ) : (
          Icon && (
            <div className="flex h-10 w-10 items-center justify-center rounded-md border border-[#E9E3D9] bg-[#FAF8F4] text-[#BE5103]">
              <Icon className="h-5 w-5" strokeWidth={1.75} />
            </div>
          )
        )}
      </div>
      <h3 className="text-sm font-semibold text-[#20262B]">{finalTitle}</h3>
      {finalDescription && (
        <p className="mt-1.5 max-w-md text-xs text-[#70777D] leading-relaxed">
          {finalDescription}
        </p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
