import React from 'react';
import {
  BarChart3,
  BookOpen,
  Calculator,
  ClipboardCheck,
  Cpu,
  FileQuestion,
  History,
  Layers,
  LayoutDashboard,
  Sigma,
  User,
} from 'lucide-react';
import { PortalShell } from './PortalShell';

export function StudentLayout() {
  const navSections = [
    {
      label: 'Learning Workspace',
      items: [
        { to: '/student', label: 'Overview', icon: LayoutDashboard, end: true },
        { to: '/student/learning', label: 'My Learning', icon: BookOpen },
        { to: '/student/sessions', label: 'Practice Sessions', icon: Layers },
      ],
    },
    {
      label: 'Practice & Study',
      items: [
        { to: '/student/questions', label: 'Practice Questions', icon: FileQuestion },
        { to: '/student/numericals', label: 'Numerical Problems', icon: Calculator },
        { to: '/student/formulas', label: 'Formula Library', icon: Sigma },
        { to: '/student/diagrams', label: 'Circuit Diagrams', icon: Cpu },
        { to: '/student/assessments', label: 'Quizzes & Assessments', icon: ClipboardCheck },
      ],
    },
    {
      label: 'Progress & Account',
      items: [
        { to: '/student/progress', label: 'My Progress', icon: BarChart3 },
        { to: '/student/history', label: 'Learning History', icon: History },
        { to: '/student/profile', label: 'My Profile', icon: User },
      ],
    },
  ];

  return <PortalShell portalLabel="Student Portal" navSections={navSections} accent="orange" />;
}
