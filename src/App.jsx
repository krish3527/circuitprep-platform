import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { PlatformProvider } from './context/PlatformContext';
import { ProtectedRoute } from './routes/ProtectedRoute';

import { LoginPage } from './pages/auth/LoginPage';
import { ProfilePage } from './pages/common/ProfilePage';

import { StudentLayout } from './layouts/StudentLayout';
import { StudentOverview } from './pages/student/StudentOverview';
import { StudentSubjects } from './pages/student/StudentSubjects';
import { StudentSessions } from './pages/student/StudentSessions';
import { StudentActivityDetail } from './pages/student/StudentActivityDetail';
import { StudentQuestionBank } from './pages/student/StudentQuestionBank';
import { StudentAssessments } from './pages/student/StudentAssessments';
import { StudentBookmarks } from './pages/student/StudentBookmarks';
import { StudentPerformance } from './pages/student/StudentPerformance';

import { FacultyLayout } from './layouts/FacultyLayout';
import { FacultyOverview } from './pages/faculty/FacultyOverview';
import { FacultySubjects } from './pages/faculty/FacultySubjects';
import { FacultySessions } from './pages/faculty/FacultySessions';
import { FacultyActivitiesManager } from './pages/faculty/FacultyActivitiesManager';
import { FacultyQuestionBank } from './pages/faculty/FacultyQuestionBank';
import { FacultyQuestionEditor } from './pages/faculty/FacultyQuestionEditor';
import { FacultyAssessments } from './pages/faculty/FacultyAssessments';
import { FacultyResources } from './pages/faculty/FacultyResources';
import { FacultyStudentPerformance } from './pages/faculty/FacultyStudentPerformance';

import { AdminLayout } from './layouts/AdminLayout';
import { AdminOverview } from './pages/admin/AdminOverview';
import { AdminUsers } from './pages/admin/AdminUsers';
import { AdminSubjects } from './pages/admin/AdminSubjects';
import { AdminContentOversight } from './pages/admin/AdminContentOversight';
import { AdminSettings } from './pages/admin/AdminSettings';

export default function App() {
  return (
    <PlatformProvider>
      <BrowserRouter>
        <Routes>
          {/* Login-First Entry Screen */}
          <Route path="/" element={<LoginPage defaultRole="student" />} />
          <Route path="/login" element={<LoginPage defaultRole="student" />} />
          <Route path="/login/student" element={<LoginPage defaultRole="student" />} />
          <Route path="/login/faculty" element={<LoginPage defaultRole="faculty" />} />
          <Route path="/login/admin" element={<LoginPage defaultRole="admin" />} />

          {/* Student Portal */}
          <Route
            path="/student"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <StudentLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<StudentOverview />} />
            <Route path="subjects" element={<StudentSubjects />} />
            <Route path="sessions" element={<StudentSessions />} />
            <Route path="activities/:activityId" element={<StudentActivityDetail />} />
            <Route path="questions" element={<StudentQuestionBank />} />
            <Route path="assessments" element={<StudentAssessments />} />
            <Route path="bookmarks" element={<StudentBookmarks />} />
            <Route path="performance" element={<StudentPerformance />} />
            <Route path="profile" element={<ProfilePage />} />
          </Route>

          {/* Faculty Portal */}
          <Route
            path="/faculty"
            element={
              <ProtectedRoute allowedRoles={['faculty']}>
                <FacultyLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<FacultyOverview />} />
            <Route path="subjects" element={<FacultySubjects />} />
            <Route path="sessions" element={<FacultySessions />} />
            <Route path="activities" element={<FacultyActivitiesManager />} />
            <Route path="questions" element={<FacultyQuestionBank basePath="/faculty" />} />
            <Route path="questions/new" element={<FacultyQuestionEditor basePath="/faculty" />} />
            <Route
              path="questions/:questionId/edit"
              element={<FacultyQuestionEditor basePath="/faculty" />}
            />
            <Route path="assessments" element={<FacultyAssessments />} />
            <Route path="resources" element={<FacultyResources />} />
            <Route path="performance" element={<FacultyStudentPerformance />} />
            <Route path="profile" element={<ProfilePage />} />
          </Route>

          {/* Admin Portal */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<AdminOverview />} />
            <Route path="users" element={<AdminUsers pageTitle="User Management" />} />
            <Route
              path="students"
              element={<AdminUsers lockedRole="student" pageTitle="Student Management" />}
            />
            <Route
              path="faculty"
              element={<AdminUsers lockedRole="faculty" pageTitle="Faculty Management" />}
            />
            <Route path="subjects" element={<AdminSubjects />} />
            <Route path="sessions" element={<FacultySessions />} />
            <Route path="activities" element={<FacultyActivitiesManager />} />
            <Route path="questions" element={<FacultyQuestionBank basePath="/admin" />} />
            <Route path="questions/new" element={<FacultyQuestionEditor basePath="/admin" />} />
            <Route
              path="questions/:questionId/edit"
              element={<FacultyQuestionEditor basePath="/admin" />}
            />
            <Route path="content" element={<AdminContentOversight />} />
            <Route path="assessments" element={<FacultyAssessments />} />
            <Route path="settings" element={<AdminSettings />} />
            <Route path="profile" element={<ProfilePage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </PlatformProvider>
  );
}
