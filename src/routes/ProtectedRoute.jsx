import React from 'react';
import { Navigate } from 'react-router-dom';
import { usePlatform } from '../context/PlatformContext';

const ROLE_HOME = {
  student: '/student',
  faculty: '/faculty',
  admin: '/admin',
};

export function ProtectedRoute({ allowedRoles, children }) {
  const { currentUser } = usePlatform();

  if (!currentUser) {
    const fallbackPortal = allowedRoles?.[0] || 'student';
    return <Navigate to={`/login/${fallbackPortal}`} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(currentUser.role)) {
    return <Navigate to={ROLE_HOME[currentUser.role] || '/login'} replace />;
  }

  return children;
}
