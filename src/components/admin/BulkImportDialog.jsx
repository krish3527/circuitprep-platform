import React, { useState } from 'react';
import { AlertCircle, FileSpreadsheet, Upload, X } from 'lucide-react';
import { validateSrmEmail } from '../../utils/validation';
import { CSVPreview } from './CSVPreview';
import { ConfirmDialog } from '../common/ConfirmDialog';

const ALLOWED_ROLES = ['student', 'faculty', 'admin'];

function parseCsvText(text) {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length === 0) return { rows: [], parseError: 'The selected CSV file is empty.' };

  const firstCols = lines[0].split(',').map((c) => c.trim().toLowerCase());
  const hasHeader = firstCols.includes('email') || firstCols.includes('name');
  const dataLines = hasHeader ? lines.slice(1) : lines;

  if (dataLines.length === 0) {
    return { rows: [], parseError: 'CSV contains only a header row and no user records.' };
  }

  const rows = dataLines.map((line, index) => {
    const cols = line.split(',').map((c) => c.trim());
    const name = cols[0] || '';
    const email = (cols[1] || '').toLowerCase();
    const role = (cols[2] || 'student').toLowerCase();
    const department = cols[3] || 'Department of EEE';
    const identifier = cols[4] || '';

    const errors = [];
    if (!name) errors.push('Missing name.');
    const emailCheck = validateSrmEmail(email);
    if (!emailCheck.valid) errors.push(emailCheck.message);
    if (!ALLOWED_ROLES.includes(role)) {
      errors.push('Role must be student, faculty, or admin.');
    }

    return {
      rowNumber: index + (hasHeader ? 2 : 1),
      name,
      email,
      role,
      department,
      identifier,
      errors,
    };
  });

  return { rows, parseError: '' };
}

export function BulkImportDialog({ open, onClose, onConfirmImport }) {
  const [dragActive, setDragActive] = useState(false);
  const [fileInfo, setFileInfo] = useState(null);
  const [parsedRows, setParsedRows] = useState([]);
  const [parseError, setParseError] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);

  if (!open) return null;

  const processFile = (file) => {
    if (!file) return;
    setParseError('');
    if (!file.name.toLowerCase().endsWith('.csv') && file.type !== 'text/csv') {
      setParseError('Please select a valid .csv file.');
      setFileInfo(null);
      setParsedRows([]);
      return;
    }

    const kb = Math.max(1, Math.round(file.size / 1024));
    setFileInfo({ name: file.name, size: `${kb} KB` });

    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      const result = parseCsvText(content);
      setParsedRows(result.rows);
      setParseError(result.parseError);
    };
    reader.readAsText(file);
  };

  const validRows = parsedRows.filter((r) => r.errors.length === 0);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#20262B]/55 p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto border border-[#E9E3D9] bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-[#E9E3D9] bg-[#FAF8F4] px-6 py-4">
          <div className="flex items-center gap-2">
            <FileSpreadsheet className="h-4 w-4 text-[#069494]" />
            <h3 className="text-sm font-bold text-[#20262B]">Bulk Import University Users (CSV)</h3>
          </div>
          <button type="button" onClick={onClose} aria-label="Close dialog">
            <X className="h-4 w-4 text-[#70777D]" />
          </button>
        </div>

        <div className="p-6 space-y-5 text-xs">
          {/* Format Instructions */}
          <div className="border border-[#E9E3D9] bg-[#FAF8F4] p-3.5 space-y-1">
            <div className="font-bold text-[#20262B]">CSV Format Requirements</div>
            <p className="text-[#70777D]">
              Columns:{' '}
              <code className="font-mono text-[#BE5103]">
                name,email,role,department,identifier
              </code>
            </p>
            <p className="text-[#70777D]">
              All emails must end with <code className="font-mono">@srmist.edu.in</code> and
              roles must be <code className="font-mono">student</code>,{' '}
              <code className="font-mono">faculty</code>, or{' '}
              <code className="font-mono">admin</code>.
            </p>
          </div>

          {/* Drag and Drop Area */}
          <label
            onDragOver={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragActive(false);
              processFile(e.dataTransfer.files?.[0]);
            }}
            className={`flex cursor-pointer flex-col items-center justify-center rounded-md border-2 border-dashed px-6 py-8 text-center transition-colors ${
              dragActive
                ? 'border-[#BE5103] bg-[#FFF4D8]/60'
                : 'border-[#E9E3D9] bg-[#FAF8F4] hover:border-[#069494]'
            }`}
          >
            <Upload className="h-6 w-6 text-[#069494]" />
            <span className="mt-2 font-semibold text-[#20262B]">
              Drag and drop a CSV file here, or click to browse
            </span>
            <span className="mt-0.5 text-[11px] text-[#70777D]">Accepted format: .csv</span>
            <input
              type="file"
              accept=".csv,text/csv"
              onChange={(e) => processFile(e.target.files?.[0])}
              className="sr-only"
            />
          </label>

          {fileInfo && (
            <div className="flex items-center justify-between border border-[#E9E3D9] bg-white px-4 py-2.5">
              <span className="font-semibold text-[#20262B]">{fileInfo.name}</span>
              <span className="font-mono text-[#70777D]">{fileInfo.size}</span>
            </div>
          )}

          {parseError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-md border border-[#B7410E]/35 bg-[#FFF4D8] px-3.5 py-2.5 font-semibold text-[#B7410E]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{parseError}</span>
            </div>
          )}

          <CSVPreview rows={parsedRows} />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E9E3D9] bg-[#FAF8F4] px-6 py-3">
          <span className="text-[11px] text-[#70777D]">
            Frontend CSV validation preview only; no database accounts are created.
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-md border border-[#E9E3D9] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#20262B]"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={validRows.length === 0}
              onClick={() => setConfirmOpen(true)}
              className="rounded-md bg-[#BE5103] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#B7410E] disabled:opacity-45"
            >
              Import Valid Rows ({validRows.length})
            </button>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="Confirm Frontend Bulk Import Preview?"
        message={`Load ${validRows.length} validated user row(s) from "${fileInfo?.name}" into temporary frontend UI state?`}
        confirmLabel="Confirm Import"
        onCancel={() => setConfirmOpen(false)}
        onConfirm={() => {
          setConfirmOpen(false);
          onConfirmImport(validRows, fileInfo?.name);
        }}
      />
    </div>
  );
}
