'use client';

import { useState } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import {
  LayoutDashboard,
  BarChart3,
  AlertTriangle,
  Zap,
  Settings,
  HelpCircle,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const NAV_ITEMS = [
  { icon: LayoutDashboard, label: 'Dashboard', href: '/', id: 'dashboard' },
  { icon: BarChart3, label: 'Analytics', href: '/analytics', id: 'analytics' },
  { icon: AlertTriangle, label: 'Incidents', href: '/incidents', id: 'incidents' },
  { icon: Zap, label: 'Alerts', href: '/alerts', id: 'alerts' },
  { icon: Settings, label: 'Settings', href: '/settings', id: 'settings' },
];

interface LeftSidebarProps {
  collapsed?: boolean;
  onCollapse?: (collapsed: boolean) => void;
}

export function LeftSidebar({ collapsed = false, onCollapse }: LeftSidebarProps) {
  const [isCollapsed, setIsCollapsed] = useState(collapsed);
  const pathname = usePathname();

  const handleToggle = () => {
    const newState = !isCollapsed;
    setIsCollapsed(newState);
    onCollapse?.(newState);
  };

  return (
    <div
      className={cn(
        'glass border-r border-slate-700/50 h-screen flex flex-col transition-all duration-300',
        isCollapsed ? 'w-20' : 'w-64'
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-6 border-b border-slate-700/50">
        {!isCollapsed && (
          <div className="flex flex-col">
            <span className="text-lg font-bold bg-gradient-to-r from-emerald-400 to-blue-400 bg-clip-text text-transparent">
              NeuroOps
            </span>
            <span className="text-xs text-muted-foreground">AI Dashboard</span>
          </div>
        )}
        <button
          onClick={handleToggle}
          className="p-1.5 hover:bg-slate-700/30 rounded-lg transition-colors"
        >
          {isCollapsed ? (
            <ChevronRight className="w-4 h-4 text-muted-foreground" />
          ) : (
            <ChevronLeft className="w-4 h-4 text-muted-foreground" />
          )}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href || (item.href === '/' && pathname === '/');
          return (
            <Link
              key={item.id}
              href={item.href}
              className={cn(
                'w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200',
                isActive
                  ? 'bg-emerald-500/20 border border-emerald-500/30 text-emerald-400'
                  : 'text-muted-foreground hover:bg-slate-700/20 border border-transparent'
              )}
            >
              <Icon className="w-5 h-5 flex-shrink-0" />
              {!isCollapsed && <span className="text-sm font-medium">{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-slate-700/50 space-y-2">
        <button
          className={cn(
            'w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200',
            'text-muted-foreground hover:bg-slate-700/20 border border-transparent'
          )}
        >
          <HelpCircle className="w-5 h-5 flex-shrink-0" />
          {!isCollapsed && <span className="text-sm font-medium">Help</span>}
        </button>
        <div className={cn('text-xs text-muted-foreground/50 px-4', isCollapsed && 'text-center')}>
          {!isCollapsed && 'v1.0.0'}
        </div>
      </div>
    </div>
  );
}
