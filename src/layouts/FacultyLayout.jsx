import React from 'react';
import {
  BarChart3,
  BookOpen,
  Calculator,
  CheckCircle2,
  ClipboardList,
  Cpu,
  Database,
  FileEdit,
  FilePlus2,
  FolderUp,
  HelpCircle,
  Layers,
  LayoutDashboard,
  PlusCircle,
  User,
} from 'lucide-react';
import { PortalShell } from './PortalShell';

export function FacultyLayout() {
  const navSections = [
    {
      label: 'Course Management',
      items: [
        { to: '/faculty', label: 'Faculty Overview', icon: LayoutDashboard, end: true },
        { to: '/faculty/subjects', label: 'Manage Subjects', icon: BookOpen },
        { to: '/faculty/sessions', label: 'Manage Practice Sessions', icon: Layers },
        { to: '/faculty/activities', label: 'Manage Activities', icon: FilePlus2 },
      ],
    },
    {
      label: 'Content Authoring',
      items: [
        { to: '/faculty/questions', label: 'Question Bank', icon: Database },
        { to: '/faculty/questions/new', label: 'Add New Question', icon: PlusCircle },
        { to: '/faculty/numericals', label: 'Numerical Problems', icon: Calculator },
        { to: '/faculty/materials', label: 'Upload Study Materials', icon: FolderUp },
        { to: '/faculty/diagrams', label: 'Upload Circuit Diagrams', icon: Cpu },
      ],
    },
    {
      label: 'Quizzes & Status',
      items: [
        { to: '/faculty/quizzes', label: 'Manage Quizzes', icon: HelpCircle },
        { to: '/faculty/assessments', label: 'Assessments', icon: ClipboardList },
        { to: '/faculty/published', label: 'Published Content', icon: CheckCircle2 },
        { to: '/faculty/drafts', label: 'Draft Content', icon: FileEdit },
      ],
    },
    {
      label: 'Insights & Profile',
      items: [
        { to: '/faculty/performance', label: 'Student Performance', icon: BarChart3 },
        { to: '/faculty/profile', label: 'Profile', icon: User },
      ],
    },
  ];

  return <PortalShell portalLabel="Faculty Portal" navSections={navSections} accent="teal" />;
}
