import React from 'react';
import {
  BarChart3,
  BookOpen,
  ClipboardList,
  Database,
  FolderOpen,
  Layers,
  LayoutDashboard,
  ListChecks,
  PlusCircle,
  User,
} from 'lucide-react';
import { PortalShell } from './PortalShell';
import { usePlatform } from '../context/PlatformContext';

export function FacultyLayout() {
  const { questions } = usePlatform();
  const draftCount = questions.filter((q) => q.status === 'draft').length;

  const navSections = [
    {
      label: 'Course Structure',
      items: [
        { to: '/faculty', label: 'Overview', icon: LayoutDashboard, end: true },
        { to: '/faculty/subjects', label: 'My Subjects', icon: BookOpen },
        { to: '/faculty/sessions', label: 'Practice Sessions', icon: Layers },
        { to: '/faculty/activities', label: 'Manage Activities', icon: ListChecks },
      ],
    },
    {
      label: 'Questions & Content',
      items: [
        {
          to: '/faculty/questions',
          label: 'Question Bank',
          icon: Database,
          badge: draftCount > 0 ? draftCount : undefined,
        },
        { to: '/faculty/questions/new', label: 'Add Questions', icon: PlusCircle },
        { to: '/faculty/assessments', label: 'Assessments', icon: ClipboardList },
        { to: '/faculty/resources', label: 'Learning Resources', icon: FolderOpen },
      ],
    },
    {
      label: 'Analytics & Profile',
      items: [
        { to: '/faculty/performance', label: 'Student Performance', icon: BarChart3 },
        { to: '/faculty/profile', label: 'Profile', icon: User },
      ],
    },
  ];

  return <PortalShell portalLabel="Faculty Portal" navSections={navSections} />;
}
