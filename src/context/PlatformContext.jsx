import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  loadAuthSession,
  loadPlatformState,
  resetPlatformStorage,
  saveAuthSession,
  savePlatformState,
  submitLoginRequest,
} from '../services/platformService';

const PlatformContext = createContext(null);

export function PlatformProvider({ children }) {
  const [state, setState] = useState(() => loadPlatformState());
  const [currentUser, setCurrentUser] = useState(() => loadAuthSession());

  useEffect(() => {
    savePlatformState(state);
  }, [state]);

  useEffect(() => {
    saveAuthSession(currentUser);
  }, [currentUser]);

  const appendLog = (prevState, action, severity = 'neutral', actorOverride = null) => {
    const actor = actorOverride || currentUser?.name || 'System';
    const role = currentUser?.role || 'system';
    const entry = {
      id: `log-${Date.now()}`,
      actor,
      role,
      action,
      timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
      severity,
    };
    return [entry, ...(prevState.adminLogs || [])].slice(0, 40);
  };

  /**
   * Backend authentication integration hook.
   * Currently returns backend-pending status without creating fake sessions.
   */
  const signIn = ({ email, password, role, rememberMe }) => {
    const result = submitLoginRequest({ email, password, role, rememberMe });
    if (result.authenticated && result.user) {
      setCurrentUser(result.user);
    }
    return result;
  };

  const logout = () => {
    setCurrentUser(null);
  };

  const updateCurrentUserProfile = (updates) => {
    if (!currentUser) return;
    const updated = { ...currentUser, ...updates };
    setCurrentUser(updated);
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === updated.id ? { ...u, ...updates } : u)),
    }));
  };

  // ---------- Question CRUD ----------
  const addQuestion = (questionInput) => {
    const today = new Date().toISOString().slice(0, 10);
    const nextNum = 101 + state.questions.length;
    const newQuestion = {
      ...questionInput,
      id: questionInput.id || `Q-${nextNum}`,
      createdBy: questionInput.createdBy || currentUser?.name || 'Faculty',
      updatedAt: today,
      attemptCount: questionInput.attemptCount ?? 0,
      incorrectRate: questionInput.incorrectRate ?? 0,
    };
    setState((prev) => ({
      ...prev,
      questions: [newQuestion, ...prev.questions],
      adminLogs: appendLog(
        prev,
        `${newQuestion.status === 'published' ? 'Published' : 'Saved draft'} question ${newQuestion.id} (${newQuestion.title})`
      ),
    }));
    return newQuestion;
  };

  const updateQuestion = (questionId, updates) => {
    const today = new Date().toISOString().slice(0, 10);
    setState((prev) => ({
      ...prev,
      questions: prev.questions.map((q) =>
        q.id === questionId ? { ...q, ...updates, updatedAt: today } : q
      ),
      adminLogs: appendLog(prev, `Updated question ${questionId}`),
    }));
  };

  const deleteQuestion = (questionId) => {
    setState((prev) => ({
      ...prev,
      questions: prev.questions.filter((q) => q.id !== questionId),
      adminLogs: appendLog(prev, `Deleted question ${questionId}`),
    }));
  };

  // ---------- Subject / Session / Activity CRUD ----------
  const addSubject = (subjectInput) => {
    const today = new Date().toISOString().slice(0, 10);
    const created = {
      ...subjectInput,
      id: `sub-${Date.now()}`,
      updatedAt: today,
    };
    setState((prev) => ({
      ...prev,
      subjects: [...prev.subjects, created],
      adminLogs: appendLog(prev, `Added subject ${created.code} — ${created.name}`),
    }));
    return created;
  };

  const updateSubject = (subjectId, updates) => {
    const today = new Date().toISOString().slice(0, 10);
    setState((prev) => ({
      ...prev,
      subjects: prev.subjects.map((s) =>
        s.id === subjectId ? { ...s, ...updates, updatedAt: today } : s
      ),
      adminLogs: appendLog(prev, `Updated subject ${subjectId}`),
    }));
  };

  const deleteSubject = (subjectId) => {
    setState((prev) => ({
      ...prev,
      subjects: prev.subjects.filter((s) => s.id !== subjectId),
      adminLogs: appendLog(prev, `Removed subject ${subjectId}`),
    }));
  };

  const addSession = (sessionInput) => {
    const created = {
      ...sessionInput,
      id: `ses-${Date.now()}`,
      order: state.sessions.length + 1,
    };
    setState((prev) => ({
      ...prev,
      sessions: [...prev.sessions, created],
      adminLogs: appendLog(prev, `Created practice session ${created.code} — ${created.title}`),
    }));
    return created;
  };

  const updateSession = (sessionId, updates) => {
    setState((prev) => ({
      ...prev,
      sessions: prev.sessions.map((s) => (s.id === sessionId ? { ...s, ...updates } : s)),
      adminLogs: appendLog(prev, `Updated practice session ${sessionId}`),
    }));
  };

  const addActivity = (activityInput) => {
    const created = {
      ...activityInput,
      id: `act-${Date.now()}`,
      code: activityInput.code || `ACT-${String(state.activities.length + 1).padStart(2, '0')}`,
      formulas: activityInput.formulas || [],
      resources: activityInput.resources || [],
    };
    setState((prev) => ({
      ...prev,
      activities: [...prev.activities, created],
      adminLogs: appendLog(prev, `Created practical activity ${created.code}: ${created.title}`),
    }));
    return created;
  };

  const updateActivity = (activityId, updates) => {
    setState((prev) => ({
      ...prev,
      activities: prev.activities.map((a) => (a.id === activityId ? { ...a, ...updates } : a)),
      adminLogs: appendLog(prev, `Updated activity ${activityId}`),
    }));
  };

  const addResourceToActivity = (activityId, resourceInput) => {
    const newRes = {
      ...resourceInput,
      id: `res-${Date.now()}`,
      uploadedBy: currentUser?.name || 'Faculty',
      updatedAt: new Date().toISOString().slice(0, 10),
    };
    setState((prev) => ({
      ...prev,
      activities: prev.activities.map((a) =>
        a.id === activityId ? { ...a, resources: [newRes, ...(a.resources || [])] } : a
      ),
      adminLogs: appendLog(prev, `Uploaded resource "${newRes.title}"`),
    }));
  };

  const removeResourceFromActivity = (activityId, resourceId) => {
    setState((prev) => ({
      ...prev,
      activities: prev.activities.map((a) =>
        a.id === activityId
          ? { ...a, resources: (a.resources || []).filter((r) => r.id !== resourceId) }
          : a
      ),
    }));
  };

  // ---------- Assessments ----------
  const addAssessment = (assessmentInput) => {
    const created = {
      ...assessmentInput,
      id: `asmt-${Date.now()}`,
      attemptsCount: 0,
      avgScorePercent: 0,
    };
    setState((prev) => ({
      ...prev,
      assessments: [created, ...prev.assessments],
      adminLogs: appendLog(prev, `Created assessment "${created.title}"`),
    }));
  };

  const updateAssessment = (assessmentId, updates) => {
    setState((prev) => ({
      ...prev,
      assessments: prev.assessments.map((a) =>
        a.id === assessmentId ? { ...a, ...updates } : a
      ),
    }));
  };

  // ---------- Student Progress ----------
  const toggleBookmark = (questionId) => {
    setState((prev) => {
      const current = prev.studentProgress.bookmarkedQuestionIds || [];
      const exists = current.includes(questionId);
      const next = exists ? current.filter((id) => id !== questionId) : [...current, questionId];
      return {
        ...prev,
        studentProgress: { ...prev.studentProgress, bookmarkedQuestionIds: next },
      };
    });
  };

  const recordPracticeAttempt = ({
    title,
    activityId,
    mode,
    score,
    maxScore,
    correct,
    total,
    timeTakenSec,
    questionIds = [],
  }) => {
    const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;
    const today = new Date().toISOString().slice(0, 10);
    const newAttempt = {
      id: `att-${Date.now()}`,
      title,
      activityId,
      mode,
      score,
      maxScore,
      correct,
      total,
      accuracy,
      timeTakenSec,
      date: today,
    };

    setState((prev) => {
      const sp = prev.studentProgress;
      const mergedAttempted = Array.from(
        new Set([...(sp.attemptedQuestionIds || []), ...questionIds])
      );
      const completed = sp.completedActivityIds || [];
      const inProgress = sp.inProgressActivityIds || [];
      const shouldComplete = activityId && accuracy >= 60 && !completed.includes(activityId);
      const nextCompleted = shouldComplete ? [...completed, activityId] : completed;
      const nextInProgress =
        activityId && !nextCompleted.includes(activityId) && !inProgress.includes(activityId)
          ? [...inProgress, activityId]
          : inProgress.filter((id) => !nextCompleted.includes(id));

      return {
        ...prev,
        studentProgress: {
          ...sp,
          attemptedQuestionIds: mergedAttempted,
          completedActivityIds: nextCompleted,
          inProgressActivityIds: nextInProgress,
          recentAttempts: [newAttempt, ...(sp.recentAttempts || [])],
          scoreHistory: [
            ...(sp.scoreHistory || []).slice(-6),
            {
              label: `Run ${(sp.recentAttempts?.length || 0) + 1}`,
              date: 'Today',
              score: accuracy,
              questions: mergedAttempted.length,
            },
          ],
        },
      };
    });
    return newAttempt;
  };

  // ---------- User & Admin Controls ----------
  const addUser = (userInput) => {
    const created = {
      ...userInput,
      id: `usr-${Date.now()}`,
      status: userInput.status || 'active',
      lastLogin: 'Never',
    };
    setState((prev) => ({
      ...prev,
      users: [created, ...prev.users],
      adminLogs: appendLog(prev, `Added ${created.role} user ${created.email}`),
    }));
    return created;
  };

  const updateUser = (userId, updates) => {
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === userId ? { ...u, ...updates } : u)),
      adminLogs: appendLog(prev, `Updated user ${userId} account details`),
    }));
  };

  const resolveContentFlag = (flagId, status) => {
    setState((prev) => ({
      ...prev,
      contentFlags: prev.contentFlags.map((f) => (f.id === flagId ? { ...f, status } : f)),
      adminLogs: appendLog(prev, `Marked content review flag ${flagId} as ${status}`),
    }));
  };

  const updateSystemSettings = (updates) => {
    setState((prev) => ({
      ...prev,
      systemSettings: { ...prev.systemSettings, ...updates },
      adminLogs: appendLog(prev, 'Updated platform system settings'),
    }));
  };

  const resetAllData = () => {
    const fresh = resetPlatformStorage();
    setState(fresh);
  };

  const value = useMemo(
    () => ({
      ...state,
      currentUser,
      signIn,
      logout,
      updateCurrentUserProfile,
      addQuestion,
      updateQuestion,
      deleteQuestion,
      addSubject,
      updateSubject,
      deleteSubject,
      addSession,
      updateSession,
      addActivity,
      updateActivity,
      addResourceToActivity,
      removeResourceFromActivity,
      addAssessment,
      updateAssessment,
      toggleBookmark,
      recordPracticeAttempt,
      addUser,
      updateUser,
      resolveContentFlag,
      updateSystemSettings,
      resetAllData,
    }),
    [state, currentUser]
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
