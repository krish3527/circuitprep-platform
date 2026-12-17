import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { PlatformProvider } from './context/PlatformContext';
import { ProtectedRoute } from './routes/ProtectedRoute';

import { LoginPage } from './pages/auth/LoginPage';
import { ProfilePage } from './pages/common/ProfilePage';

import { StudentLayout } from './layouts/StudentLayout';
import { StudentOverview } from './pages/student/StudentOverview';
import { StudentLearning } from './pages/student/StudentLearning';
import { StudentSessions } from './pages/student/StudentSessions';
import { StudentActivityDetail } from './pages/student/StudentActivityDetail';
import { StudentQuestionBank } from './pages/student/StudentQuestionBank';
import {
  StudentDiagrams,
  StudentFormulas,
  StudentHistory,
  StudentNumericals,
} from './pages/student/StudentWorkspacePages';
import { StudentAssessments } from './pages/student/StudentAssessments';
import { StudentPerformance } from './pages/student/StudentPerformance';

import { FacultyLayout } from './layouts/FacultyLayout';
import { FacultyOverview } from './pages/faculty/FacultyOverview';
import { FacultySubjects } from './pages/faculty/FacultySubjects';
import { FacultySessions } from './pages/faculty/FacultySessions';
import { FacultyActivities } from './pages/faculty/FacultyActivities';
import { FacultyQuestionBank } from './pages/faculty/FacultyQuestionBank';
import { FacultyQuestionEditor } from './pages/faculty/FacultyQuestionEditor';
import {
  FacultyCircuitDiagrams,
  FacultyStudyMaterials,
} from './pages/faculty/FacultyUploadPages';
import { FacultyQuizzes } from './pages/faculty/FacultyQuizzes';
import { FacultyAssessments } from './pages/faculty/FacultyAssessments';
import { FacultyStudentPerformance } from './pages/faculty/FacultyStudentPerformance';

import { AdminLayout } from './layouts/AdminLayout';
import { AdminOverview } from './pages/admin/AdminOverview';
import { AdminUsers } from './pages/admin/AdminUsers';
import { AdminSubjects } from './pages/admin/AdminSubjects';
import { AdminContentOversight } from './pages/admin/AdminContentOversight';
import { AdminRoles } from './pages/admin/AdminRoles';
import { AdminSettings } from './pages/admin/AdminSettings';

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <PlatformProvider>
        <BrowserRouter>
          <Routes>
          {/* Login Entry Screen */}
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
            <Route path="learning" element={<StudentLearning />} />
            <Route path="sessions" element={<StudentSessions />} />
            <Route path="activities/:activityId" element={<StudentActivityDetail />} />
            <Route path="questions" element={<StudentQuestionBank />} />
            <Route path="numericals" element={<StudentNumericals />} />
            <Route path="formulas" element={<StudentFormulas />} />
            <Route path="diagrams" element={<StudentDiagrams />} />
            <Route path="assessments" element={<StudentAssessments />} />
            <Route path="progress" element={<StudentPerformance />} />
            <Route path="history" element={<StudentHistory />} />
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
            <Route path="activities" element={<FacultyActivities />} />
            <Route path="questions" element={<FacultyQuestionBank basePath="/faculty" />} />
            <Route path="questions/new" element={<FacultyQuestionEditor basePath="/faculty" />} />
            <Route
              path="questions/:questionId/edit"
              element={<FacultyQuestionEditor basePath="/faculty" />}
            />
            <Route
              path="numericals"
              element={
                <FacultyQuestionBank
                  basePath="/faculty"
                  presetType="Numerical"
                  pageTitle="Numerical Problems"
                  pageDescription="Manage quantitative problems with SI unit and tolerance configuration."
                />
              }
            />
            <Route path="materials" element={<FacultyStudyMaterials />} />
            <Route path="diagrams" element={<FacultyCircuitDiagrams />} />
            <Route path="quizzes" element={<FacultyQuizzes />} />
            <Route path="assessments" element={<FacultyAssessments />} />
            <Route
              path="published"
              element={
                <FacultyQuestionBank
                  basePath="/faculty"
                  presetStatus="published"
                  pageTitle="Published Content"
                  pageDescription="Questions currently published and visible to EEE students."
                />
              }
            />
            <Route
              path="drafts"
              element={
                <FacultyQuestionBank
                  basePath="/faculty"
                  presetStatus="draft"
                  pageTitle="Draft Content"
                  pageDescription="Unpublished draft questions awaiting faculty review."
                />
              }
            />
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
            <Route path="content" element={<AdminContentOversight />} />
            <Route path="roles" element={<AdminRoles />} />
            <Route path="settings" element={<AdminSettings />} />
            <Route path="profile" element={<ProfilePage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </PlatformProvider>
    </MotionConfig>
  );
}
