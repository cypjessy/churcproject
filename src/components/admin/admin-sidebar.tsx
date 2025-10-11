'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { 
  LayoutDashboard, 
  Church, 
  CalendarClock, 
  UserCheck, 
  Users, 
  Calendar,
  Clapperboard,
  LogOut,
  Home,
  UserCog,
} from 'lucide-react';
import { useAdmin } from '@/contexts/admin-context';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

const navigation = [
  { name: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard, badge: null },
  { name: 'Home Churches', href: '/admin/home-churches', icon: Home, badge: null },
  { name: 'Appointments', href: '/admin/appointments', icon: CalendarClock, badge: 'pendingAppointments' },
  { name: 'Planned Visits', href: '/admin/visits', icon: UserCheck, badge: 'unreadVisits' },
  { name: 'Members', href: '/admin/members', icon: Users, badge: null },
  { name: 'Events', href: '/admin/events', icon: Calendar, badge: null },
  { name: 'Sermons', href: '/admin/sermons', icon: Clapperboard, badge: null },
  { name: 'Logins', href: '/admin/logins', icon: UserCog, badge: null },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const { stats, signOut, isSidebarOpen, setSidebarOpen } = useAdmin();
  const router = useRouter();

  const handleLinkClick = () => {
    // Close sidebar on navigation in mobile view
    if (window.innerWidth < 1024) {
      setSidebarOpen(false);
    }
  };

  const handleBackToSite = async () => {
    await signOut();
  };

  return (
    <aside className={cn(
        "fixed inset-y-0 left-0 z-40 w-64 flex flex-col bg-background border-r border-border transition-transform duration-300 ease-in-out lg:sticky lg:translate-x-0 lg:h-screen",
        isSidebarOpen ? "translate-x-0" : "-translate-x-full"
    )}>
      <div className="flex h-16 shrink-0 items-center px-6 border-b border-border">
          <h1 className="text-2xl font-bold text-foreground">
            MOD Church
          </h1>
      </div>
      
      <nav className="flex flex-1 flex-col px-4 py-4">
        <ul className="flex-1 space-y-1">
            {navigation.map((item) => {
                const isActive = item.href === '/admin/dashboard' 
                  ? (pathname === '/admin' || pathname === '/admin/dashboard')
                  : pathname.startsWith(item.href);

                const badgeCount = item.badge ? stats[item.badge as keyof typeof stats] : 0;
                
                return (
                <li key={item.name}>
                    <Link
                    href={item.href}
                    onClick={handleLinkClick}
                    className={cn(
                        'group flex items-center gap-x-3 rounded-md p-3 text-sm font-medium transition-colors',
                        isActive
                        ? 'bg-primary text-primary-foreground'
                        : 'text-foreground hover:bg-muted/50'
                    )}
                    >
                    <item.icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                    <span className="flex-1">{item.name}</span>
                    {badgeCount > 0 && (
                        <Badge 
                        variant={isActive ? "default" : "secondary"}
                        className="px-2 py-0.5 text-xs"
                        >
                        {badgeCount}
                        </Badge>
                    )}
                    </Link>
                </li>
                );
            })}
        </ul>
        <div className="mt-auto">
            <Button 
            variant="ghost" 
            className="w-full justify-start text-muted-foreground hover:bg-muted hover:text-foreground"
            onClick={handleBackToSite}
            >
            <LogOut className="h-5 w-5 mr-3" />
            Sign Out
            </Button>
        </div>
      </nav>
    </aside>
  );
}
