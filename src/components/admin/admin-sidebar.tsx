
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
  { name: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard, badge: null },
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
    <aside className="w-64 shrink-0 flex-col bg-[#1e1e2f] text-white hidden lg:flex">
      <div className="flex h-16 shrink-0 items-center px-6 mb-8">
          <h1 className="text-2xl font-bold text-white mt-5">
            MyBrand
          </h1>
      </div>
      
      <nav className="flex flex-1 flex-col px-4">
        <ul className="flex-1 space-y-2">
            {navigation.map((item) => {
                // Handle both /admin and /admin/dashboard as active for the dashboard link
                const isActive = item.href === '/admin/dashboard' 
                  ? (pathname === '/admin' || pathname === '/admin/dashboard')
                  : pathname.startsWith(item.href);

                const badgeCount = item.badge ? stats[item.badge as keyof typeof stats] : 0;
                
                return (
                <li key={item.name}>
                    <Link
                    href={item.href}
                    className={cn(
                        'group flex items-center gap-x-3 rounded-md p-3 text-base font-medium transition-colors',
                        isActive
                        ? 'bg-purple-600/80 text-white'
                        : 'text-gray-300 hover:text-white hover:bg-white/10'
                    )}
                    >
                    <item.icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                    <span className="flex-1">{item.name}</span>
                    {badgeCount > 0 && (
                        <Badge 
                        variant={isActive ? "default" : "secondary"}
                        className="px-2 py-0.5 text-xs bg-red-500 text-white"
                        >
                        {badgeCount}
                        </Badge>
                    )}
                    </Link>
                </li>
                );
            })}
        </ul>
        <div className="mt-auto mb-4">
            <Button 
            variant="ghost" 
            className="w-full justify-start text-gray-300 hover:bg-white/10 hover:text-white"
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
