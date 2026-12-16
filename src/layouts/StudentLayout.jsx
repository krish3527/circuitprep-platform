import React from 'react';
import {
  BarChart3,
  BookOpen,
  Bookmark,
  ClipboardCheck,
  Database,
  Layers,
  LayoutDashboard,
  User,
} from 'lucide-react';
import { PortalShell } from './PortalShell';
import { usePlatform } from '../context/PlatformContext';

export function StudentLayout() {
  const { studentProgress } = usePlatform();
  const bookmarkCount = studentProgress?.bookmarkedQuestionIds?.length || 0;

  const navSections = [
    {
      label: 'Learning',
      items: [
        { to: '/student', label: 'Overview', icon: LayoutDashboard, end: true },
        { to: '/student/subjects', label: 'My Subjects', icon: BookOpen },
        { to: '/student/sessions', label: 'Practice Sessions', icon: Layers },
      ],
    },
    {
      label: 'Practice & Tests',
      items: [
        { to: '/student/questions', label: 'Question Bank', icon: Database },
        { to: '/student/assessments', label: 'Assessments', icon: ClipboardCheck },
        {
          to: '/student/bookmarks',
          label: 'My Bookmarks',
          icon: Bookmark,
          badge: bookmarkCount > 0 ? bookmarkCount : undefined,
        },
      ],
    },
    {
      label: 'Account & Insights',
      items: [
        { to: '/student/performance', label: 'Performance', icon: BarChart3 },
        { to: '/student/profile', label: 'My Profile', icon: User },
      ],
    },
  ];

  return <PortalShell portalLabel="Student Portal" navSections={navSections} />;
}
