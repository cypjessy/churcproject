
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
  Settings,
  Home,
  BarChart2
} from 'lucide-react';
import { useAdmin } from '@/contexts/admin-context';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';

const navigation = [
  { 
    name: 'Dashboard', 
    href: '/admin', 
    icon: LayoutDashboard,
    badge: null
  },
  { 
    name: 'Home Churches', 
    href: '/admin/home-churches', 
    icon: Home,
    badge: null
  },
  { 
    name: 'Appointments', 
    href: '/admin/appointments', 
    icon: CalendarClock,
    badge: 'pendingAppointments'
  },
  { 
    name: 'Planned Visits', 
    href: '/admin/visits', 
    icon: UserCheck,
    badge: 'unreadVisits'
  },
  { 
    name: 'Members', 
    href: '/admin/members', 
    icon: Users,
    badge: null
  },
  { 
    name: 'Events', 
    href: '/admin/events', 
    icon: Calendar,
    badge: null
  },
  { 
    name: 'Sermons', 
    href: '/admin/sermons', 
    icon: Clapperboard,
    badge: null
  },
];

const secondaryNavigation = [
]

export function AdminSidebar() {
  const pathname = usePathname();
  const { stats, signOut } = useAdmin();
  const router = useRouter();

  const handleBackToSite = async () => {
    await signOut();
    router.push('/');
  };

  return (
    <div className="flex grow flex-col gap-y-5 overflow-y-auto bg-background border-r border-border px-6 pb-4">
      {/* Header */}
      <div className="flex h-16 shrink-0 items-center gap-x-3">
          <div className="p-2 bg-primary rounded-lg">
            <Church className="h-6 w-6 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-foreground">
              Church Portal
            </h1>
            <p className="text-xs text-muted-foreground">Admin Dashboard</p>
          </div>
      </div>

      {/* Navigation */}
      <nav className="flex flex-1 flex-col">
        <ul role="list" className="flex flex-1 flex-col gap-y-7">
            <li>
                <ul role="list" className="-mx-2 space-y-1">
                    {navigation.map((item) => {
                        const isActive = pathname === item.href;
                        const badgeCount = item.badge ? stats[item.badge as keyof typeof stats] : 0;
                        
                        return (
                        <li key={item.name}>
                            <Link
                            href={item.href}
                            className={cn(
                                isActive
                                ? 'bg-accent text-accent-foreground'
                                : 'text-muted-foreground hover:text-foreground hover:bg-accent',
                                'group flex gap-x-3 rounded-md p-2 text-sm leading-6 font-semibold'
                            )}
                            >
                            <item.icon className="h-6 w-6 shrink-0" aria-hidden="true" />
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
            </li>

             {secondaryNavigation.length > 0 && (
              <li>
                <div className="text-xs font-semibold leading-6 text-muted-foreground">Your teams</div>
                <ul role="list" className="-mx-2 mt-2 space-y-1">
                  {secondaryNavigation.map((team) => (
                    <li key={team.name}>
                      <a
                        href={team.href}
                        className={cn(
                          pathname === team.href
                            ? 'bg-gray-50 text-indigo-600'
                            : 'text-gray-700 hover:text-indigo-600 hover:bg-gray-50',
                          'group flex gap-x-3 rounded-md p-2 text-sm leading-6 font-semibold'
                        )}
                      >
                        <span
                          className={cn(
                            pathname === team.href
                              ? 'text-indigo-600 border-indigo-600'
                              : 'text-gray-400 border-gray-200 group-hover:border-indigo-600 group-hover:text-indigo-600',
                            'flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border text-[0.625rem] font-medium bg-white'
                          )}
                        >
                          {team.name.charAt(0)}
                        </span>
                        <span className="truncate">{team.name}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </li>
            )}

            <li className="mt-auto">
                <Button 
                variant="ghost" 
                className="w-full justify-start text-muted-foreground hover:bg-accent"
                onClick={handleBackToSite}
                >
                <LogOut className="h-6 w-6 mr-2" />
                Sign Out
                </Button>
            </li>
        </ul>
      </nav>
    </div>
  );
}
