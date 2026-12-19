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

export const TOKEN_STORAGE_KEY = 'circuitprep_access_token';

export const API_CONFIG = {
  baseUrl: import.meta.env.VITE_API_BASE_URL || '/api/v1',
  endpoints: {
    login: '/auth/login',
    me: '/auth/me',
    logout: '/auth/logout',
    forgotPassword: '/auth/forgot-password',
    subjects: '/subjects',
    sessions: '/sessions',
    activities: '/activities',
    questions: '/questions',
    materials: '/materials',
    diagrams: '/diagrams',
    formulas: '/formulas',
    quizzes: '/quizzes',
    assessments: '/assessments',
    users: '/users',
    bulkImportUsers: '/users/bulk-import-json',
    progress: '/progress',
    attempts: '/attempts',
    contentFlags: '/content-flags',
    audit: '/audit',
    notifications: '/notifications',
    settings: '/system/settings',
  },
};

export const DEFAULT_SYSTEM_SETTINGS = {
  institutionName: 'SRM Institute of Science and Technology',
  department: 'Department of Electrical and Electronics Engineering',
  allowedDomain: '@srmist.edu.in',
  enforceSrmEmail: true,
  themeMode: 'light',
};

export function getInitialPlatformState() {
  return {
    subjects: INITIAL_SUBJECTS,
    sessions: INITIAL_SESSIONS,
    activities: INITIAL_ACTIVITIES,
    questions: INITIAL_QUESTIONS,
    materials: [],
    diagrams: [],
    quizzes: [],
    formulas: [],
    users: INITIAL_USERS,
    assessments: INITIAL_ASSESSMENTS,
    notifications: [],
    studentProgress: INITIAL_STUDENT_PROGRESS,
    adminLogs: INITIAL_ADMIN_LOGS,
    contentFlags: INITIAL_CONTENT_FLAGS,
    systemSettings: DEFAULT_SYSTEM_SETTINGS,
  };
}

export function getStoredToken() {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

export function setStoredToken(token) {
  try {
    if (token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

export async function apiRequest(path, { method = 'GET', body = null, token = null } = {}) {
  const authToken = token || getStoredToken();
  const headers = {};
  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`;
  }
  const init = { method, headers };
  if (body !== null && body !== undefined) {
    if (body instanceof FormData) {
      init.body = body;
    } else {
      headers['Content-Type'] = 'application/json';
      init.body = JSON.stringify(body);
    }
  }

  const res = await fetch(`${API_CONFIG.baseUrl}${path}`, init);
  if (res.status === 204) return null;

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const detail =
      typeof data?.detail === 'string'
        ? data.detail
        : Array.isArray(data?.detail)
          ? data.detail.map((d) => d.msg).join(', ')
          : `Request failed (${res.status})`;
    throw new Error(detail);
  }
  return data;
}

export async function loginWithApi({ email, password, role, rememberMe }) {
  const normalized = email.trim().toLowerCase();
  try {
    const data = await apiRequest(API_CONFIG.endpoints.login, {
      method: 'POST',
      body: {
        email: normalized,
        password,
        role,
        remember_me: Boolean(rememberMe),
      },
    });
    setStoredToken(data.access_token);
    return {
      authenticated: true,
      user: data.user,
      token: data.access_token,
      message: 'Signed in successfully.',
    };
  } catch (err) {
    return {
      authenticated: false,
      message: err.message || 'Unable to sign in.',
    };
  }
}

export async function fetchHydratedPlatformData(user, token) {
  const safeGet = async (path, fallback) => {
    try {
      return await apiRequest(path, { token });
    } catch {
      return fallback;
    }
  };

  const [
    subjects,
    sessions,
    activities,
    questions,
    materials,
    diagrams,
    formulas,
    quizzes,
    assessments,
    notifications,
    systemSettings,
  ] = await Promise.all([
    safeGet(API_CONFIG.endpoints.subjects, INITIAL_SUBJECTS),
    safeGet(API_CONFIG.endpoints.sessions, INITIAL_SESSIONS),
    safeGet(
      `${API_CONFIG.endpoints.activities}${user?.role !== 'student' ? '?include_drafts=true' : ''}`,
      INITIAL_ACTIVITIES
    ),
    safeGet(API_CONFIG.endpoints.questions, INITIAL_QUESTIONS),
    safeGet(API_CONFIG.endpoints.materials, []),
    safeGet(API_CONFIG.endpoints.diagrams, []),
    safeGet(API_CONFIG.endpoints.formulas, []),
    safeGet(API_CONFIG.endpoints.quizzes, []),
    safeGet(API_CONFIG.endpoints.assessments, INITIAL_ASSESSMENTS),
    safeGet(API_CONFIG.endpoints.notifications, []),
    safeGet(API_CONFIG.endpoints.settings, DEFAULT_SYSTEM_SETTINGS),
  ]);

  let studentProgress = INITIAL_STUDENT_PROGRESS;
  let users = INITIAL_USERS;
  let adminLogs = INITIAL_ADMIN_LOGS;
  let contentFlags = INITIAL_CONTENT_FLAGS;

  if (user?.role === 'student') {
    studentProgress = await safeGet(API_CONFIG.endpoints.progress, INITIAL_STUDENT_PROGRESS);
  }
  if (user?.role === 'admin') {
    [users, adminLogs, contentFlags] = await Promise.all([
      safeGet(API_CONFIG.endpoints.users, INITIAL_USERS),
      safeGet(API_CONFIG.endpoints.audit, INITIAL_ADMIN_LOGS),
      safeGet(API_CONFIG.endpoints.contentFlags, INITIAL_CONTENT_FLAGS),
    ]);
  } else if (user?.role === 'faculty') {
    contentFlags = await safeGet(API_CONFIG.endpoints.contentFlags, INITIAL_CONTENT_FLAGS);
  }

  return {
    subjects,
    sessions,
    activities,
    questions,
    materials,
    diagrams,
    formulas,
    quizzes,
    assessments,
    notifications,
    systemSettings,
    studentProgress,
    users,
    adminLogs,
    contentFlags,
  };
}

export function prepareLoginRequest({ email, role, rememberMe }) {
  const normalized = email.trim().toLowerCase();
  const roleLabel =
    role === 'faculty' ? 'Faculty' : role === 'admin' ? 'Admin' : 'Student';

  return {
    authenticated: false,
    pendingBackend: true,
    endpoint: `POST ${API_CONFIG.baseUrl}${API_CONFIG.endpoints.login}`,
    payload: {
      email: normalized,
      role,
      remember_me: Boolean(rememberMe),
    },
    message: `Official SRM email (${normalized}) validated for ${roleLabel} portal.`,
  };
}

export function prepareApiMutation({ resource, method = 'POST', payload }) {
  const endpointPath = API_CONFIG.endpoints[resource] || `/${resource}`;
  return {
    persisted: false,
    pendingBackend: true,
    endpoint: `${method} ${API_CONFIG.baseUrl}${endpointPath}`,
    payload,
    message: `Validated for backend submission (${method} ${API_CONFIG.baseUrl}${endpointPath}).`,
  };
}
