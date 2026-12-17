import React from 'react';
import { Navigate } from 'react-router-dom';
import { usePlatform } from '../context/PlatformContext';

const ROLE_HOME = {
  student: '/student',
  faculty: '/faculty',
  admin: '/admin',
};

export function ProtectedRoute({ allowedRoles, children }) {
  const { activeRole } = usePlatform();

  if (!activeRole) {
    const targetPortal = allowedRoles?.[0] || 'student';
    return <Navigate to={`/login/${targetPortal}`} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(activeRole)) {
    return <Navigate to={ROLE_HOME[activeRole] || '/login'} replace />;
  }

  return children;
}
