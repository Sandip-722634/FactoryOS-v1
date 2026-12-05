
import {
  Activity,
  BrainCircuit,
  Disc3,
  DollarSign,
  Factory,
  Gauge,
  LayoutDashboard,
  Settings,
  Wrench,
  Zap,
} from 'lucide-react';

import type { LucideIcon } from 'lucide-react';
import type { User } from '../../services/authApi';

export type UserRole = User['role'];

export interface NavItem {
  label: string;
  to: string;
  icon: LucideIcon;
  allowedRoles: UserRole[];
}

const ALL_ROLES: UserRole[] = [
  'Admin',
  'Operator',
  'Viewer',
];

const OPERATIONS_ROLES: UserRole[] = [
  'Admin',
  'Operator',
];

export const NAV_ITEMS: NavItem[] = [
  {
    label: 'Overview',
    to: '/',
    icon: LayoutDashboard,
    allowedRoles: ALL_ROLES,
  },
  {
    label: 'Machine Monitoring',
    to: '/machines',
    icon: Activity,
    allowedRoles: ALL_ROLES,
  },
  {
    label: 'AI Predictive Maintenance',
    to: '/predictive-maintenance',
    icon: BrainCircuit,
    allowedRoles: OPERATIONS_ROLES,
  },
  {
    label: 'Bearing Intelligence',
    to: '/bearing-intelligence',
    icon: Disc3,
    allowedRoles: OPERATIONS_ROLES,
  },
  {
    label: 'Compressor Intelligence',
    to: '/compressor-intelligence',
    icon: Gauge,
    allowedRoles: ALL_ROLES,
  },
  {
    label: 'Energy Analytics',
    to: '/energy-analytics',
    icon: Zap,
    allowedRoles: ALL_ROLES,
  },
  {
    label: 'Production Intelligence',
    to: '/production-intelligence',
    icon: Factory,
    allowedRoles: ALL_ROLES,
  },
  {
    label: 'Maintenance Management',
    to: '/maintenance',
    icon: Wrench,
    allowedRoles: OPERATIONS_ROLES,
  },
  {
    label: 'ROI & Business Analytics',
    to: '/roi-analytics',
    icon: DollarSign,
    allowedRoles: ALL_ROLES,
  },
  {
    label: 'Settings',
    to: '/settings',
    icon: Settings,
    allowedRoles: ALL_ROLES,
  },
];

export function getNavigationForRole(
  role: UserRole | undefined,
): NavItem[] {
  if (!role) {
    return [];
  }

  return NAV_ITEMS.filter((item) =>
    item.allowedRoles.includes(role),
  );
}
