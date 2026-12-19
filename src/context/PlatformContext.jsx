import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  API_CONFIG,
  apiRequest,
  fetchHydratedPlatformData,
  getInitialPlatformState,
  getStoredToken,
  loginWithApi,
  prepareApiMutation,
  setStoredToken,
} from '../services/platformService';

const PlatformContext = createContext(null);

export function PlatformProvider({ children }) {
  const [state, setState] = useState(() => getInitialPlatformState());
  const [authenticatedUser, setAuthenticatedUser] = useState(null);
  const [previewRole, setPreviewRole] = useState(null); // 'student' | 'faculty' | 'admin' | null
  const [themeMode, setThemeMode] = useState('light');

  useEffect(() => {
    const root = document.documentElement;
    if (themeMode === 'dark-ready') {
      root.classList.add('dark-ready');
    } else {
      root.classList.remove('dark-ready');
    }
  }, [themeMode]);

  // Restore existing JWT session on reload
  useEffect(() => {
    const token = getStoredToken();
    if (!token) return;
    let active = true;
    (async () => {
      try {
        const user = await apiRequest(API_CONFIG.endpoints.me, { token });
        const hydrated = await fetchHydratedPlatformData(user, token);
        if (!active) return;
        setAuthenticatedUser(user);
        setPreviewRole(null);
        setState((prev) => ({ ...prev, ...hydrated }));
      } catch {
        setStoredToken('');
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const activeRole = authenticatedUser?.role || previewRole;

  const signIn = async ({ email, password, role, rememberMe }) => {
    const res = await loginWithApi({ email, password, role, rememberMe });
    if (res.authenticated && res.user) {
      setAuthenticatedUser(res.user);
      setPreviewRole(null);
      const hydrated = await fetchHydratedPlatformData(res.user, res.token);
      setState((prev) => ({ ...prev, ...hydrated }));
    }
    return res;
  };

  const enterWorkspacePreview = (role) => {
    setStoredToken('');
    setAuthenticatedUser(null);
    setPreviewRole(role);
  };

  const exitWorkspace = () => {
    if (authenticatedUser) {
      apiRequest(API_CONFIG.endpoints.logout, { method: 'POST' }).catch(() => {});
    }
    setStoredToken('');
    setAuthenticatedUser(null);
    setPreviewRole(null);
    setState(getInitialPlatformState());
  };

  const submitBackendAction = ({ resource, method = 'POST', payload }) => {
    if (authenticatedUser) {
      const endpointPath = API_CONFIG.endpoints[resource] || `/${resource}`;
      apiRequest(endpointPath, { method, body: payload }).catch(() => {});
    }
    return prepareApiMutation({ resource, method, payload });
  };

  const toggleThemeMode = () => {
    setThemeMode((prev) => (prev === 'light' ? 'dark-ready' : 'light'));
  };

  // ================= STATE ACTIONS (Persisted to FastAPI when authenticated) =================

  // 1. Faculty Activity Authoring
  const addTempActivity = (activity) => {
    const created = {
      ...activity,
      id: `temp-act-${Date.now()}`,
      code: activity.code || `ACT-${String(state.activities.length + 1).padStart(2, '0')}`,
      updatedAt: authenticatedUser ? 'Saved' : 'Temporary UI session',
    };
    setState((prev) => ({
      ...prev,
      activities: [...prev.activities, created].sort(
        (a, b) => Number(a.order || 0) - Number(b.order || 0)
      ),
    }));
    if (authenticatedUser) {
      apiRequest(API_CONFIG.endpoints.activities, { method: 'POST', body: activity })
        .then((saved) => {
          setState((prev) => ({
            ...prev,
            activities: prev.activities.map((a) => (a.id === created.id ? saved : a)),
          }));
        })
        .catch(() => {});
    }
    return created;
  };

  const updateTempActivity = (activityId, updates) => {
    setState((prev) => ({
      ...prev,
      activities: prev.activities
        .map((a) => (a.id === activityId ? { ...a, ...updates } : a))
        .sort((a, b) => Number(a.order || 0) - Number(b.order || 0)),
    }));
    if (authenticatedUser && !String(activityId).startsWith('temp-')) {
      apiRequest(`${API_CONFIG.endpoints.activities}/${activityId}`, {
        method: 'PATCH',
        body: updates,
      }).catch(() => {});
    }
  };

  const deleteTempActivity = (activityId) => {
    setState((prev) => ({
      ...prev,
      activities: prev.activities.filter((a) => a.id !== activityId),
    }));
    if (authenticatedUser && !String(activityId).startsWith('temp-')) {
      apiRequest(`${API_CONFIG.endpoints.activities}/${activityId}`, {
        method: 'DELETE',
      }).catch(() => {});
    }
  };

  // 2. Faculty Question Bank Row Actions
  const addTempQuestion = (question) => {
    const created = {
      ...question,
      id: `Q-${101 + state.questions.length}`,
      updatedAt: authenticatedUser ? 'Saved' : 'Temporary UI session',
    };
    setState((prev) => ({
      ...prev,
      questions: [created, ...prev.questions],
    }));
    if (authenticatedUser) {
      apiRequest(API_CONFIG.endpoints.questions, { method: 'POST', body: question })
        .then((saved) => {
          setState((prev) => ({
            ...prev,
            questions: prev.questions.map((q) => (q.id === created.id ? saved : q)),
          }));
        })
        .catch(() => {});
    }
    return created;
  };

  const updateTempQuestion = (questionId, updates) => {
    setState((prev) => ({
      ...prev,
      questions: prev.questions.map((q) =>
        q.id === questionId ? { ...q, ...updates, updatedAt: 'Saved' } : q
      ),
    }));
    if (authenticatedUser && !String(questionId).startsWith('Q-')) {
      apiRequest(`${API_CONFIG.endpoints.questions}/${questionId}`, {
        method: 'PATCH',
        body: updates,
      }).catch(() => {});
    }
  };

  const duplicateTempQuestion = (questionId) => {
    const source = state.questions.find((q) => q.id === questionId);
    if (!source) return null;
    const copy = {
      ...source,
      id: `Q-${101 + state.questions.length}`,
      title: `Copy of ${source.title}`,
      status: 'draft',
      updatedAt: authenticatedUser ? 'Saved' : 'Temporary UI session',
    };
    setState((prev) => ({
      ...prev,
      questions: [copy, ...prev.questions],
    }));
    if (authenticatedUser && !String(questionId).startsWith('Q-')) {
      apiRequest(`${API_CONFIG.endpoints.questions}/${questionId}/duplicate`, {
        method: 'POST',
      })
        .then((saved) => {
          setState((prev) => ({
            ...prev,
            questions: prev.questions.map((q) => (q.id === copy.id ? saved : q)),
          }));
        })
        .catch(() => {});
    }
    return copy;
  };

  const deleteTempQuestion = (questionId) => {
    setState((prev) => ({
      ...prev,
      questions: prev.questions.filter((q) => q.id !== questionId),
    }));
    if (authenticatedUser && !String(questionId).startsWith('Q-')) {
      apiRequest(`${API_CONFIG.endpoints.questions}/${questionId}`, {
        method: 'DELETE',
      }).catch(() => {});
    }
  };

  // 3. Faculty Quiz Scheduling
  const addTempQuiz = (quiz) => {
    const created = {
      ...quiz,
      id: `temp-quiz-${Date.now()}`,
    };
    setState((prev) => ({
      ...prev,
      quizzes: [created, ...prev.quizzes],
    }));
    if (authenticatedUser) {
      apiRequest(API_CONFIG.endpoints.quizzes, { method: 'POST', body: quiz })
        .then((saved) => {
          setState((prev) => ({
            ...prev,
            quizzes: prev.quizzes.map((q) => (q.id === created.id ? saved : q)),
          }));
        })
        .catch(() => {});
    }
    return created;
  };

  const updateTempQuiz = (quizId, updates) => {
    setState((prev) => ({
      ...prev,
      quizzes: prev.quizzes.map((q) => (q.id === quizId ? { ...q, ...updates } : q)),
    }));
    if (authenticatedUser && !String(quizId).startsWith('temp-')) {
      apiRequest(`${API_CONFIG.endpoints.quizzes}/${quizId}`, {
        method: 'PATCH',
        body: updates,
      }).catch(() => {});
    }
  };

  // 4. Admin User Management & CSV Bulk Import
  const updateTempUser = (userId, updates) => {
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === userId ? { ...u, ...updates } : u)),
    }));
    if (authenticatedUser && !String(userId).startsWith('temp-')) {
      apiRequest(`${API_CONFIG.endpoints.users}/${userId}`, {
        method: 'PATCH',
        body: updates,
      }).catch(() => {});
    }
  };

  const bulkImportTempUsers = (importedRows) => {
    const mapped = importedRows.map((row, idx) => ({
      id: `temp-usr-${Date.now()}-${idx}`,
      name: row.name,
      email: row.email,
      role: row.role,
      department: row.department,
      identifier: row.identifier,
      status: 'active',
    }));
    setState((prev) => ({
      ...prev,
      users: [...mapped, ...prev.users],
    }));
    if (authenticatedUser) {
      apiRequest(API_CONFIG.endpoints.bulkImportUsers, {
        method: 'POST',
        body: { rows: importedRows },
      })
        .then((savedUsers) => {
          if (Array.isArray(savedUsers)) {
            setState((prev) => ({
              ...prev,
              users: [
                ...savedUsers,
                ...prev.users.filter((u) => !String(u.id).startsWith('temp-usr-')),
              ],
            }));
          }
        })
        .catch(() => {});
    }
    return mapped;
  };

  // 5. Admin Content Moderation
  const updateTempModerationItem = (itemId, updates) => {
    setState((prev) => ({
      ...prev,
      contentFlags: prev.contentFlags.map((item) =>
        item.id === itemId ? { ...item, ...updates } : item
      ),
    }));
    if (authenticatedUser) {
      const actionMap = {
        published: 'approve',
        approved: 'approve',
        draft: 'unpublish',
        unpublished: 'unpublish',
        resolved: 'resolve',
      };
      const action = actionMap[updates?.status] || 'resolve';
      apiRequest(`${API_CONFIG.endpoints.contentFlags}/${itemId}/moderate`, {
        method: 'POST',
        body: { action, reviewNotes: updates?.reviewNotes || '' },
      }).catch(() => {});
    }
  };

  const removeTempModerationItem = (itemId) => {
    setState((prev) => ({
      ...prev,
      contentFlags: prev.contentFlags.filter((item) => item.id !== itemId),
    }));
    if (authenticatedUser) {
      apiRequest(`${API_CONFIG.endpoints.contentFlags}/${itemId}/moderate`, {
        method: 'POST',
        body: { action: 'remove', reviewNotes: '' },
      }).catch(() => {});
    }
  };

  const value = useMemo(
    () => ({
      ...state,
      authenticatedUser,
      previewRole,
      activeRole,
      isPreviewMode: Boolean(!authenticatedUser && previewRole),
      themeMode,
      toggleThemeMode,
      signIn,
      enterWorkspacePreview,
      exitWorkspace,
      submitBackendAction,
      addTempActivity,
      updateTempActivity,
      deleteTempActivity,
      addTempQuestion,
      updateTempQuestion,
      duplicateTempQuestion,
      deleteTempQuestion,
      addTempQuiz,
      updateTempQuiz,
      updateTempUser,
      bulkImportTempUsers,
      updateTempModerationItem,
      removeTempModerationItem,
    }),
    [state, authenticatedUser, previewRole, activeRole, themeMode]
  );

  return <PlatformContext.Provider value={value}>{children}</PlatformContext.Provider>;
}

export function usePlatform() {
  const ctx = useContext(PlatformContext);
  if (!ctx) {
    throw new Error('usePlatform must be used within a PlatformProvider');
  }
  return ctx;
}
