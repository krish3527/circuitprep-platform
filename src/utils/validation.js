/**
 * Reusable SRMIST email validation and form helpers across all three portals.
 */

export const SRM_EMAIL_DOMAIN = '@srmist.edu.in';
export const INVALID_DOMAIN_MESSAGE =
  'Please use your official SRM university email address to continue.';

export function validateSrmEmail(email) {
  if (!email || typeof email !== 'string') {
    return { valid: false, message: 'Email address is required.' };
  }

  const normalized = email.trim().toLowerCase();
  const basicEmailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!basicEmailPattern.test(normalized)) {
    return { valid: false, message: 'Enter a valid university email address.' };
  }

  if (!normalized.endsWith(SRM_EMAIL_DOMAIN)) {
    return { valid: false, message: INVALID_DOMAIN_MESSAGE };
  }

  const localPart = normalized.slice(0, normalized.length - SRM_EMAIL_DOMAIN.length);
  if (!localPart || localPart.includes('@')) {
    return { valid: false, message: INVALID_DOMAIN_MESSAGE };
  }

  return { valid: true, normalized, message: '' };
}

export function validatePassword(password) {
  if (!password || password.length < 6) {
    return { valid: false, message: 'Password must be at least 6 characters.' };
  }
  return { valid: true, message: '' };
}

export function formatDuration(seconds) {
  const safe = Math.max(0, Math.floor(seconds || 0));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatShortDate(isoOrDate) {
  if (!isoOrDate) return '—';
  const d = new Date(isoOrDate);
  if (Number.isNaN(d.getTime())) return isoOrDate;
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}
