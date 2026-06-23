import {
  BarChart3,
  BookOpen,
  ClipboardList,
  FileUser,
  HelpCircle,
  LayoutDashboard,
  Settings,
  UserRound,
} from 'lucide-react';
import type { UserRole } from '@/types/auth';

export type NavigationItem = {
  title: string;
  href: string;
  icon: typeof LayoutDashboard;
  roles?: UserRole[];
};

export const appNavigation: NavigationItem[] = [
  { title: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { title: 'Profile', href: '/profile', icon: UserRound },
  { title: 'Interview Setup', href: '/interview/setup', icon: ClipboardList },
  { title: 'Placement Hub', href: '/content', icon: BookOpen },
  { title: 'Question Bank', href: '/questions', icon: HelpCircle, roles: ['CONTENT_ADMIN', 'COACH', 'PLACEMENT_OFFICER'] },
  { title: 'Practice Plan', href: '/practice-plan', icon: FileUser },
  { title: 'Reports', href: '/reports/latest', icon: BarChart3 },
  { title: 'Admin', href: '/admin', icon: Settings, roles: ['CONTENT_ADMIN'] },
];
