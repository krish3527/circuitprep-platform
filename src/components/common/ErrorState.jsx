import React from 'react';
import { AlertTriangle, Lock, RefreshCw, ServerCrash, WifiOff } from 'lucide-react';

const ERROR_PRESETS = {
  'api-failed': {
    icon: ServerCrash,
    title: 'Request Could Not Be Completed',
    description:
      'The server returned an unexpected response while processing your request. Please try again.',
  },
  'network-unavailable': {
    icon: WifiOff,
    title: 'Network Unavailable',
    description:
      'Unable to reach the CircuitPrep backend service. Check your connection and retry.',
  },
  'permission-denied': {
    icon: Lock,
    title: 'Permission Denied',
    description:
      'Your current academic role does not have access to this action or resource.',
  },
  'session-expired': {
    icon: AlertTriangle,
    title: 'Session Expired',
    description:
      'Your university sign-in session has expired. Please sign in again with your @srmist.edu.in account.',
  },
};

export function RetryButton({ onRetry, loading = false, label = 'Retry' }) {
  return (
    <button
      type="button"
      onClick={onRetry}
      disabled={loading}
      className="inline-flex items-center gap-1.5 rounded-md bg-[#BE5103] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#B7410E] disabled:opacity-60"
    >
      <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
      <span>{loading ? 'Retrying...' : label}</span>
    </button>
  );
}

export function ErrorState({
  variant = 'api-failed',
  title,
  description,
  onRetry,
  retrying = false,
  action,
}) {
  const preset = ERROR_PRESETS[variant] || ERROR_PRESETS['api-failed'];
  const Icon = preset.icon;

  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center rounded-lg border border-[#B7410E]/30 bg-white px-6 py-10 text-center"
    >
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-md border border-[#B7410E]/25 bg-[#FFF4D8] text-[#B7410E]">
        <Icon className="h-5 w-5" strokeWidth={1.8} />
      </div>
      <h3 className="text-sm font-bold text-[#20262B]">{title || preset.title}</h3>
      <p className="mt-1.5 max-w-md text-xs text-[#70777D] leading-relaxed">
        {description || preset.description}
      </p>
      {(onRetry || action) && (
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
          {onRetry && <RetryButton onRetry={onRetry} loading={retrying} />}
          {action}
        </div>
      )}
    </div>
  );
}
