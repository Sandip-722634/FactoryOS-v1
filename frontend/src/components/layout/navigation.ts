import {
  Activity,
  BrainCircuit,
  Disc3,
  DollarSign,
  Factory,
  LayoutDashboard,
  Settings,
  Wrench,
  Zap,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export interface NavItem {
  label: string;
  to: string;
  icon: LucideIcon;
}

export const NAV_ITEMS: NavItem[] = [
  { label: 'Overview', to: '/', icon: LayoutDashboard },
  { label: 'Machine Monitoring', to: '/machines', icon: Activity },
  {
    label: 'AI Predictive Maintenance',
    to: '/predictive-maintenance',
    icon: BrainCircuit,
  },
  { label: 'Bearing Intelligence', to: '/bearing-intelligence', icon: Disc3 },
  { label: 'Energy Analytics', to: '/energy-analytics', icon: Zap },
  {
    label: 'Production Intelligence',
    to: '/production-intelligence',
    icon: Factory,
  },
  { label: 'Maintenance Management', to: '/maintenance', icon: Wrench },
  {
    label: 'ROI & Business Analytics',
    to: '/roi-analytics',
    icon: DollarSign,
  },
  { label: 'Settings', to: '/settings', icon: Settings },
];
