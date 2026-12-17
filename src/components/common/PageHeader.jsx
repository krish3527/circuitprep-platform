import React from 'react';
import { WaveformDivider } from '../circuit/CircuitVisuals';

export function PageHeader({ title, description, actions, badge, eyebrow }) {
  return (
    <div className="mb-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          {eyebrow && (
            <p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-[#069494]">
              {eyebrow}
            </p>
          )}
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-[#20262B]">{title}</h1>
            {badge}
          </div>
          {description && (
            <p className="mt-1 text-sm text-[#70777D] max-w-2xl leading-relaxed">{description}</p>
          )}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
      </div>
      <WaveformDivider className="mt-3" />
    </div>
  );
}
