import React from 'react';
import { motion } from 'framer-motion';
import { EmptyCircuitIllustration } from '../circuit/CircuitVisuals';

export function EmptyState({
  icon: Icon,
  illustration = 'circuit',
  title,
  description,
  action,
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#E9E3D9] bg-white px-6 py-10 text-center"
    >
      <div className="mb-3">
        {illustration ? (
          <EmptyCircuitIllustration variant={illustration} />
        ) : (
          Icon && (
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#E9E3D9] bg-[#FAF8F4] text-[#BE5103]">
              <Icon className="h-5 w-5" strokeWidth={1.75} />
            </div>
          )
        )}
      </div>
      <h3 className="text-sm font-semibold text-[#20262B]">{title}</h3>
      {description && (
        <p className="mt-1.5 max-w-md text-xs text-[#70777D] leading-relaxed">{description}</p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </motion.div>
  );
}
