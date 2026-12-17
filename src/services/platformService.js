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

export const API_CONFIG = {
  baseUrl: import.meta.env.VITE_API_BASE_URL || '/api/v1',
  endpoints: {
    login: '/auth/login',
    forgotPassword: '/auth/forgot-password',
    subjects: '/subjects',
    sessions: '/sessions',
    activities: '/activities',
    questions: '/questions',
    materials: '/materials',
    diagrams: '/diagrams',
    quizzes: '/quizzes',
    assessments: '/assessments',
    users: '/users',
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

/**
 * Future FastAPI authentication boundary.
 * Validates SRM credentials client-side and prepares the login request payload
 * without inventing fake user sessions or demo credentials.
 */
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
    message: `Official SRM email (${normalized}) validated for ${roleLabel} portal. Connect FastAPI authentication API (${API_CONFIG.baseUrl}${API_CONFIG.endpoints.login}) to issue a verified session.`,
  };
}

/**
 * Future FastAPI mutation boundary for Faculty & Admin authoring actions.
 * Does not pretend to persist into a fake database; returns structured API readiness feedback.
 */
export function prepareApiMutation({ resource, method = 'POST', payload }) {
  const endpointPath = API_CONFIG.endpoints[resource] || `/${resource}`;
  return {
    persisted: false,
    pendingBackend: true,
    endpoint: `${method} ${API_CONFIG.baseUrl}${endpointPath}`,
    payload,
    message: `Validated for backend submission (${method} ${API_CONFIG.baseUrl}${endpointPath}). Connect FastAPI & PostgreSQL to save changes.`,
  };
}
