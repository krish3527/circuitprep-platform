import React from 'react';
import {
  BookOpen,
  Briefcase,
  Database,
  GraduationCap,
  KeyRound,
  Layers,
  LayoutDashboard,
  Settings,
  User,
  Users,
} from 'lucide-react';
import { PortalShell } from './PortalShell';

export function AdminLayout() {
  const navSections = [
    {
      label: 'Overview',
      items: [{ to: '/admin', label: 'Admin Overview', icon: LayoutDashboard, end: true }],
    },
    {
      label: 'Directory',
      items: [
        { to: '/admin/users', label: 'User Management', icon: Users },
        { to: '/admin/students', label: 'Student Management', icon: GraduationCap },
        { to: '/admin/faculty', label: 'Faculty Management', icon: Briefcase },
      ],
    },
    {
      label: 'Catalog & Content',
      items: [
        { to: '/admin/subjects', label: 'Subject Management', icon: BookOpen },
        { to: '/admin/sessions', label: 'Session Management', icon: Layers },
        { to: '/admin/content', label: 'Content Management', icon: Database },
      ],
    },
    {
      label: 'Governance',
      items: [
        { to: '/admin/roles', label: 'Role Management', icon: KeyRound },
        { to: '/admin/settings', label: 'Platform Settings', icon: Settings },
        { to: '/admin/profile', label: 'Profile', icon: User },
      ],
    },
  ];

  return <PortalShell portalLabel="Admin Portal" navSections={navSections} accent="orange" />;
}
