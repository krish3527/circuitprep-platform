import { INITIAL_SUBJECTS } from '../data/subjects';
import { INITIAL_SESSIONS } from '../data/sessions';
import { INITIAL_ACTIVITIES } from '../data/activities';
import { INITIAL_QUESTIONS } from '../data/mockQuestions';
import { INITIAL_USERS } from '../data/mockUsers';
import {
  INITIAL_ASSESSMENTS,
  INITIAL_STUDENT_PROGRESS,
  INITIAL_ADMIN_LOGS,
  INITIAL_CONTENT_FLAGS,
} from '../data/mockAssessments';

const STORAGE_KEY = 'circuitprep_platform_state_v2';
const AUTH_KEY = 'circuitprep_auth_session_v2';

export const DEFAULT_SYSTEM_SETTINGS = {
  institutionName: '',
  academicYear: '',
  enforceSrmEmail: true,
  allowedDomain: '@srmist.edu.in',
  allowPracticeWithoutTimer: true,
  requireFacultyReviewBeforePublish: false,
  platformNotice: '',
};

export function getInitialPlatformState() {
  return {
    subjects: INITIAL_SUBJECTS,
    sessions: INITIAL_SESSIONS,
    activities: INITIAL_ACTIVITIES,
    questions: INITIAL_QUESTIONS,
    users: INITIAL_USERS,
    assessments: INITIAL_ASSESSMENTS,
    studentProgress: INITIAL_STUDENT_PROGRESS,
    adminLogs: INITIAL_ADMIN_LOGS,
    contentFlags: INITIAL_CONTENT_FLAGS,
    systemSettings: DEFAULT_SYSTEM_SETTINGS,
  };
}

export function loadPlatformState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getInitialPlatformState();
    const parsed = JSON.parse(raw);
    const seed = getInitialPlatformState();
    return {
      ...seed,
      ...parsed,
      systemSettings: { ...seed.systemSettings, ...(parsed.systemSettings || {}) },
      studentProgress: { ...seed.studentProgress, ...(parsed.studentProgress || {}) },
    };
  } catch {
    return getInitialPlatformState();
  }
}

export function savePlatformState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in restricted environments
  }
}

export function resetPlatformStorage() {
  const seed = getInitialPlatformState();
  savePlatformState(seed);
  return seed;
}

export function loadAuthSession() {
  try {
    const raw = localStorage.getItem(AUTH_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function saveAuthSession(user) {
  try {
    if (!user) {
      localStorage.removeItem(AUTH_KEY);
    } else {
      localStorage.setItem(AUTH_KEY, JSON.stringify(user));
    }
  } catch {
    // Ignore storage quota errors
  }
}

/**
 * Frontend demo authentication boundary for previewing Student, Faculty, and Admin portals.
 * Replace this function with a real backend API call when integrating authentication.
 */
export function submitLoginRequest({ email, role }) {
  const normalized = email.trim().toLowerCase();
  const localPart = normalized.split('@')[0] || role;
  const displayName = localPart
    .replace(/[._-]+/g, ' ')
    .split(' ')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');

  return {
    authenticated: true,
    user: {
      id: `session-${role}-${Date.now()}`,
      name: displayName || `${role.charAt(0).toUpperCase() + role.slice(1)} User`,
      email: normalized,
      role,
      department: 'Department of EEE',
      regNumber: '',
      section: '',
      designation: '',
      status: 'active',
    },
  };
}
