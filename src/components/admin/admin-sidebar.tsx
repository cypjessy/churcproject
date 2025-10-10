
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
} from 'lucide-react';
import { useAdmin } from '@/contexts/admin-context';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

const navigation = [
  { name: 'Dashboard', href: '/admin', icon: LayoutDashboard, badge: null },
  { name: 'Home Churches', href: '/admin/home-churches', icon: Home, badge: null },
  { name: 'Appointments', href: '/admin/appointments', icon: CalendarClock, badge: 'pendingAppointments' },
  { name: 'Planned Visits', href: '/admin/visits', icon: UserCheck, badge: 'unreadVisits' },
  { name: 'Members', href: '/admin/members', icon: Users, badge: null },
  { name: 'Events', href: '/admin/events', icon: Calendar, badge: null },
  { name: 'Sermons', href: '/admin/sermons', icon: Clapperboard, badge: null },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const { stats, signOut } = useAdmin();
  const router = useRouter();

  const handleBackToSite = async () => {
    await signOut();
    router.push('/');
  };

  return (
    <aside className="w-64 shrink-0 flex-col bg-background border-r border-border hidden lg:flex">
      <div className="flex h-16 shrink-0 items-center gap-x-3 border-b border-border px-6">
          <div className="p-2 bg-primary rounded-lg">
            <Church className="h-6 w-6 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-foreground">
              Church Portal
            </h1>
            <p className="text-xs text-muted-foreground">MyBrand</p>
          </div>
      </div>
      
      <nav className="flex flex-1 flex-col p-4">
        <ul className="flex-1 space-y-1">
            {navigation.map((item) => {
                const isActive = pathname === item.href;
                const badgeCount = item.badge ? stats[item.badge as keyof typeof stats] : 0;
                
                return (
                <li key={item.name}>
                    <Link
                    href={item.href}
                    className={cn(
                        'group flex items-center gap-x-3 rounded-md p-3 text-sm font-semibold transition-colors',
                        isActive
                        ? 'bg-accent text-accent-foreground'
                        : 'text-muted-foreground hover:text-foreground hover:bg-accent'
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
            className="w-full justify-start text-muted-foreground hover:bg-accent"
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
