import {
  CalendarDays,
  LayoutDashboard,
  MessageSquareText,
  Settings,
  Users,
  type LucideIcon,
} from 'lucide-react';

export type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
};

/** Primary navigation — shared by the desktop sidebar and mobile tab bar. */
export const NAV_ITEMS: NavItem[] = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/calendar', label: 'Calendar', icon: CalendarDays },
  { href: '/clients', label: 'Clients', icon: Users },
  { href: '/messages', label: 'Messages', icon: MessageSquareText },
  { href: '/settings/salon', label: 'Settings', icon: Settings },
];
