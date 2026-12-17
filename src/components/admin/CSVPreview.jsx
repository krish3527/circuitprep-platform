import React from 'react';
import { AlertCircle, CheckCircle2 } from 'lucide-react';

export function CSVPreview({ rows = [] }) {
  if (rows.length === 0) return null;

  const validCount = rows.filter((r) => r.errors.length === 0).length;
  const errorCount = rows.length - validCount;

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-bold text-[#20262B]">
          CSV Row Preview ({rows.length} parsed)
        </span>
        <div className="flex items-center gap-3">
          <span className="font-semibold text-[#069494]">{validCount} valid</span>
          {errorCount > 0 && (
            <span className="font-semibold text-[#B7410E]">{errorCount} with errors</span>
          )}
        </div>
      </div>

      <div className="max-h-52 overflow-auto border border-[#E9E3D9] bg-white">
        <table className="w-full text-left border-collapse text-[11px]">
          <thead>
            <tr className="border-b border-[#E9E3D9] bg-[#FAF8F4] font-bold uppercase text-[#70777D]">
              <th className="py-2 pl-3 pr-2">Row</th>
              <th className="py-2 px-2">Name</th>
              <th className="py-2 px-2">Email</th>
              <th className="py-2 px-2">Role</th>
              <th className="py-2 pl-2 pr-3">Validation</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E9E3D9]">
            {rows.map((row) => {
              const hasErrors = row.errors.length > 0;
              return (
                <tr key={row.rowNumber} className={hasErrors ? 'bg-[#FFF4D8]/60' : ''}>
                  <td className="py-2 pl-3 pr-2 font-mono text-[#70777D]">{row.rowNumber}</td>
                  <td className="py-2 px-2 font-medium text-[#20262B]">{row.name || '—'}</td>
                  <td className="py-2 px-2 font-mono text-[#20262B]">{row.email || '—'}</td>
                  <td className="py-2 px-2 capitalize">{row.role || '—'}</td>
                  <td className="py-2 pl-2 pr-3">
                    {hasErrors ? (
                      <span className="inline-flex items-center gap-1 font-medium text-[#B7410E]">
                        <AlertCircle className="h-3 w-3 shrink-0" />
                        {row.errors.join(' ')}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 font-medium text-[#069494]">
                        <CheckCircle2 className="h-3 w-3 shrink-0" />
                        Valid
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
