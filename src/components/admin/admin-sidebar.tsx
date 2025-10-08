'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { 
  LayoutDashboard, 
  Bot, 
  Church, 
  CalendarClock, 
  UserCheck, 
  Users, 
  Calendar,
  Clapperboard,
  LogOut,
  Settings,
  Home,
  ArrowLeft,
  Star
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
    name: 'AI Assistant', 
    href: '/admin/chats', 
    icon: Bot,
    badge: 'unreadChats'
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
    { name: 'Settings', href: '/admin/settings', icon: Settings },
]

export function AdminSidebar() {
  const pathname = usePathname();
  const { stats, signOut } = useAdmin();

  const totalPriorityItems = stats.importantAppointments + stats.importantChats;

  return (
    <div className="flex flex-col h-full bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-r border-slate-200 dark:border-slate-700">
      {/* Header */}
      <div className="flex items-center justify-between p-6 border-b border-slate-200 dark:border-slate-700">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl">
            <Church className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Church Portal
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">Admin Dashboard</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <ScrollArea className="flex-1 px-4 py-6">
        <nav className="space-y-1">
          {totalPriorityItems > 0 && (
              <Link
                href="/admin"
                className="group flex items-center justify-between px-3 py-3 rounded-xl transition-all duration-200 bg-yellow-400/20 text-yellow-300 border border-yellow-500/50 shadow-sm mb-4 hover:scale-105"
              >
                <div className="flex items-center space-x-3">
                  <Star className='h-5 w-5 text-yellow-400' />
                  <span className="font-semibold">Priority Items</span>
                </div>
                
                <Badge 
                    variant={"default"}
                    className="px-2 py-1 text-xs min-w-[20px] justify-center bg-yellow-400 text-black"
                  >
                    {totalPriorityItems}
                  </Badge>
              </Link>
          )}

          {navigation.map((item) => {
            const isActive = pathname === item.href;
            const badgeCount = item.badge ? stats[item.badge as keyof typeof stats] : 0;
            
            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  'group flex items-center justify-between px-3 py-3 rounded-xl text-sm font-medium transition-all duration-200 hover:scale-105',
                  isActive
                    ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-white'
                )}
              >
                <div className="flex items-center space-x-3">
                  <item.icon className={cn(
                    'h-5 w-5 transition-colors',
                    isActive ? 'text-blue-600' : 'text-slate-400 group-hover:text-slate-600'
                  )} />
                  <span>{item.name}</span>
                </div>
                
                {badgeCount > 0 && (
                  <Badge 
                    variant={isActive ? "default" : "secondary"}
                    className={cn(
                      "px-2 py-1 text-xs min-w-[20px] justify-center",
                      isActive && "bg-white text-blue-600"
                    )}
                  >
                    {badgeCount}
                  </Badge>
                )}
              </Link>
            );
          })}

          <div className="pt-4">
              <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider px-3 py-2">
                Configuration
              </div>
              {secondaryNavigation.map((item) => {
                const isActive = pathname === item.href;
                return (
                     <Link
                        key={item.name}
                        href={item.href}
                        className={cn(
                        'group flex items-center justify-between px-3 py-3 rounded-xl text-sm font-medium transition-all duration-200 hover:scale-105',
                        isActive
                            ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 shadow-sm'
                            : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-white'
                        )}
                    >
                        <div className="flex items-center space-x-3">
                        <item.icon className={cn(
                            'h-5 w-5 transition-colors',
                            isActive ? 'text-blue-600' : 'text-slate-400 group-hover:text-slate-600'
                        )} />
                        <span>{item.name}</span>
                        </div>
                    </Link>
                )
              })}
          </div>
        </nav>
      </ScrollArea>

      {/* Footer */}
      <div className="p-4 border-t border-slate-200 dark:border-slate-700 space-y-2">
        <Button variant="ghost" size="sm" className="w-full justify-start text-slate-600 dark:text-slate-300 transition-transform hover:scale-105" asChild>
          <Link href="/">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Main Site
          </Link>
        </Button>
        <Button 
          variant="ghost" 
          size="sm" 
          className="w-full justify-start text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20 transition-transform hover:scale-105"
          onClick={signOut}
        >
          <LogOut className="h-4 w-4 mr-2" />
          Sign Out
        </Button>
      </div>
    </div>
  );
}
