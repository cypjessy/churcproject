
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
  Shield,
  ClipboardList,
} from 'lucide-react';
import { useAdmin } from '@/contexts/admin-context';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

const navigation = [
  { name: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard, badge: null },
  { name: 'Ushers', href: '/admin/ushering', icon: ClipboardList, badge: null },
  { name: 'Home Churches', href: '/admin/home-churches', icon: Home, badge: null },
  { name: 'Appointments', href: '/admin/appointments', icon: CalendarClock, badge: 'pendingAppointments' as const },
  { name: 'Planned Visits', href: '/admin/visits', icon: UserCheck, badge: 'unreadVisits' as const },
  { name: 'Members', href: '/admin/members', icon: Users, badge: null },
  { name: 'Events', href: '/admin/events', icon: Calendar, badge: null },
  { name: 'Sermons', href: '/admin/sermons', icon: Clapperboard, badge: null },
  { name: 'Logins', href: '/admin/logins', icon: Shield, badge: null },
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
        "fixed inset-y-0 left-0 z-40 w-64 flex flex-col bg-background/80 backdrop-blur-lg border-r border-white/10 transition-transform duration-300 ease-in-out lg:translate-x-0",
        isSidebarOpen ? "translate-x-0" : "-translate-x-full"
    )}>
      <div className="flex h-20 shrink-0 items-center gap-3 px-6">
          <Church className="h-7 w-7 text-primary" />
          <h1 className="text-2xl font-bold text-white">
            MOD Church
          </h1>
      </div>
      
      <nav className="flex flex-1 flex-col px-4 py-4">
        <ul className="flex-1 space-y-1">
            {navigation.map((item) => {
                const isActive = (item.href === '/admin/dashboard' || item.href === '/admin')
                  ? (pathname === '/admin' || pathname === '/admin/dashboard')
                  : pathname.startsWith(item.href);

                const badgeCount = item.badge && stats ? stats[item.badge] : 0;
                
                return (
                <li key={item.name}>
                    <Link
                    href={item.href}
                    onClick={handleLinkClick}
                    className={cn(
                        'group flex items-center gap-x-3 rounded-lg p-3 text-sm font-medium transition-all duration-200',
                        isActive
                        ? 'bg-primary/10 text-primary shadow-[0_0_15px_rgba(124,58,237,0.5)]'
                        : 'text-slate-300 hover:bg-white/5 hover:text-white'
                    )}
                    >
                    <item.icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                    <span className="flex-1">{item.name}</span>
                    {badgeCount > 0 && (
                        <Badge 
                        variant={isActive ? "default" : "secondary"}
                        className="bg-primary/80 text-white"
                        >
                        {badgeCount}
                        </Badge>
                    )}
                    </Link>
                </li>
                );
            })}
        </ul>
        <div className="mt-auto px-2 pb-2">
            <Button 
            variant="ghost" 
            className="w-full justify-start text-red-400 hover:bg-red-500/10 hover:text-red-300"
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
