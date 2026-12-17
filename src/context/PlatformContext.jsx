import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  getInitialPlatformState,
  prepareApiMutation,
  prepareLoginRequest,
} from '../services/platformService';

const PlatformContext = createContext(null);

export function PlatformProvider({ children }) {
  // Pure in-memory temporary frontend state; initialized empty (except structural subject & session blocks).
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

  const activeRole = authenticatedUser?.role || previewRole;

  const signIn = ({ email, role, rememberMe }) => {
    return prepareLoginRequest({ email, role, rememberMe });
  };

  const enterWorkspacePreview = (role) => {
    setAuthenticatedUser(null);
    setPreviewRole(role);
  };

  const exitWorkspace = () => {
    setAuthenticatedUser(null);
    setPreviewRole(null);
  };

  const submitBackendAction = ({ resource, method = 'POST', payload }) => {
    return prepareApiMutation({ resource, method, payload });
  };

  const toggleThemeMode = () => {
    setThemeMode((prev) => (prev === 'light' ? 'dark-ready' : 'light'));
  };

  // ================= TEMPORARY IN-MEMORY UI STATE ACTIONS (NO PERSISTENCE) =================

  // 1. Faculty Activity Authoring (Temporary UI state)
  const addTempActivity = (activity) => {
    const created = {
      ...activity,
      id: `temp-act-${Date.now()}`,
      code: activity.code || `ACT-${String(state.activities.length + 1).padStart(2, '0')}`,
      updatedAt: 'Temporary UI session',
    };
    setState((prev) => ({
      ...prev,
      activities: [...prev.activities, created].sort(
        (a, b) => Number(a.order || 0) - Number(b.order || 0)
      ),
    }));
    return created;
  };

  const updateTempActivity = (activityId, updates) => {
    setState((prev) => ({
      ...prev,
      activities: prev.activities
        .map((a) => (a.id === activityId ? { ...a, ...updates } : a))
        .sort((a, b) => Number(a.order || 0) - Number(b.order || 0)),
    }));
  };

  const deleteTempActivity = (activityId) => {
    setState((prev) => ({
      ...prev,
      activities: prev.activities.filter((a) => a.id !== activityId),
    }));
  };

  // 2. Faculty Question Bank Row Actions (Temporary UI state)
  const addTempQuestion = (question) => {
    const created = {
      ...question,
      id: `Q-${101 + state.questions.length}`,
      updatedAt: 'Temporary UI session',
    };
    setState((prev) => ({
      ...prev,
      questions: [created, ...prev.questions],
    }));
    return created;
  };

  const updateTempQuestion = (questionId, updates) => {
    setState((prev) => ({
      ...prev,
      questions: prev.questions.map((q) =>
        q.id === questionId ? { ...q, ...updates, updatedAt: 'Temporary UI session' } : q
      ),
    }));
  };

  const duplicateTempQuestion = (questionId) => {
    const source = state.questions.find((q) => q.id === questionId);
    if (!source) return null;
    const copy = {
      ...source,
      id: `Q-${101 + state.questions.length}`,
      title: `Copy of ${source.title}`,
      status: 'draft',
      updatedAt: 'Temporary UI session',
    };
    setState((prev) => ({
      ...prev,
      questions: [copy, ...prev.questions],
    }));
    return copy;
  };

  const deleteTempQuestion = (questionId) => {
    setState((prev) => ({
      ...prev,
      questions: prev.questions.filter((q) => q.id !== questionId),
    }));
  };

  // 3. Faculty Quiz Scheduling (Temporary UI state)
  const addTempQuiz = (quiz) => {
    const created = {
      ...quiz,
      id: `temp-quiz-${Date.now()}`,
    };
    setState((prev) => ({
      ...prev,
      quizzes: [created, ...prev.quizzes],
    }));
    return created;
  };

  const updateTempQuiz = (quizId, updates) => {
    setState((prev) => ({
      ...prev,
      quizzes: prev.quizzes.map((q) => (q.id === quizId ? { ...q, ...updates } : q)),
    }));
  };

  // 4. Admin User Management & CSV Bulk Import (Temporary UI state)
  const updateTempUser = (userId, updates) => {
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === userId ? { ...u, ...updates } : u)),
    }));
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
    return mapped;
  };

  // 5. Admin Content Moderation (Temporary UI state)
  const updateTempModerationItem = (itemId, updates) => {
    setState((prev) => ({
      ...prev,
      contentFlags: prev.contentFlags.map((item) =>
        item.id === itemId ? { ...item, ...updates } : item
      ),
    }));
  };

  const removeTempModerationItem = (itemId) => {
    setState((prev) => ({
      ...prev,
      contentFlags: prev.contentFlags.filter((item) => item.id !== itemId),
    }));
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
