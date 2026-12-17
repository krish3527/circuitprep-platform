import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  getInitialPlatformState,
  prepareApiMutation,
  prepareLoginRequest,
} from '../services/platformService';

const PlatformContext = createContext(null);

export function PlatformProvider({ children }) {
  const [state] = useState(() => getInitialPlatformState());
  const [authenticatedUser, setAuthenticatedUser] = useState(null);
  const [previewRole, setPreviewRole] = useState(null); // 'student' | 'faculty' | 'admin' | null
  const [themeMode, setThemeMode] = useState('light'); // 'light' | 'dark-ready'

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
