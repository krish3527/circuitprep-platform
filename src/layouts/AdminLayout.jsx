import React from 'react';
import {
  BookOpen,
  Briefcase,
  ClipboardList,
  Database,
  GraduationCap,
  Layers,
  LayoutDashboard,
  ListChecks,
  Settings,
  ShieldAlert,
  User,
  Users,
} from 'lucide-react';
import { PortalShell } from './PortalShell';
import { usePlatform } from '../context/PlatformContext';

export function AdminLayout() {
  const { contentFlags } = usePlatform();
  const pendingFlags = contentFlags.filter((f) => f.status === 'pending').length;

  const navSections = [
    {
      label: 'Overview',
      items: [{ to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true }],
    },
    {
      label: 'User Directory',
      items: [
        { to: '/admin/users', label: 'User Management', icon: Users },
        { to: '/admin/students', label: 'Student Management', icon: GraduationCap },
        { to: '/admin/faculty', label: 'Faculty Management', icon: Briefcase },
      ],
    },
    {
      label: 'Academic Catalog',
      items: [
        { to: '/admin/subjects', label: 'Subject Management', icon: BookOpen },
        { to: '/admin/sessions', label: 'Practice Session Mgmt', icon: Layers },
        { to: '/admin/activities', label: 'Activity Management', icon: ListChecks },
        { to: '/admin/questions', label: 'Question Bank', icon: Database },
      ],
    },
    {
      label: 'Governance',
      items: [
        {
          to: '/admin/content',
          label: 'Content Management',
          icon: ShieldAlert,
          badge: pendingFlags > 0 ? pendingFlags : undefined,
        },
        { to: '/admin/assessments', label: 'Assessment Management', icon: ClipboardList },
        { to: '/admin/settings', label: 'System Settings', icon: Settings },
        { to: '/admin/profile', label: 'Profile', icon: User },
      ],
    },
  ];

  return <PortalShell portalLabel="Admin Portal" navSections={navSections} />;
}
