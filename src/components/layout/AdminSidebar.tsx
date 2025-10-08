
'use client';

import React, { useMemo, useCallback, useState } from 'react';
import { LogOut, LayoutDashboard, Bot, Clapperboard, Home, CalendarClock, UserCheck, Users, CalendarPlus, Church, ChevronDown, BookOpen, Handshake, MessageSquare } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { collection, query, where } from 'firebase/firestore';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useCollection, useFirestore, useAuth } from '@/firebase';
import { useSidebar } from '@/context/AdminSidebarContext';
import { useMediaQuery } from '@/hooks/use-media-query';
import { cn } from '@/lib/utils';
import { signOut } from 'firebase/auth';
import { useToast } from '@/hooks/use-toast';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"

const PAGE_ROUTES = {
  dashboard: '/admin',
  chats: '/admin/chats',
  members: '/admin/members',
  appointments: '/admin/appointments',
  visits: '/admin/visits',
  events: '/admin/events',
  sermons: '/admin/sermons',
  'home-churches': '/admin/home-churches',
} as const;

function useBadgeCounts() {
  const firestore = useFirestore();

  const unreadChatsQuery = useMemo(() => 
    firestore ? query(collection(firestore, 'chats'), where('read', '==', false)) : null, 
    [firestore]
  );
  const { data: unreadChats } = useCollection(unreadChatsQuery);
  
  const pendingAppointmentsQuery = useMemo(() => 
    firestore ? query(collection(firestore, 'appointments'), where('status', '==', 'pending')) : null, 
    [firestore]
  );
  const { data: pendingAppointments } = useCollection(pendingAppointmentsQuery);

  const unreadVisitsQuery = useMemo(() => 
    firestore ? query(collection(firestore, 'visits'), where('read', '==', false)) : null, 
    [firestore]
  );
  const { data: unreadVisits } = useCollection(unreadVisitsQuery);

  return useMemo(() => ({
    chats: unreadChats?.length || 0,
    appointments: pendingAppointments?.length || 0,
    visits: unreadVisits?.length || 0,
  }), [unreadChats, pendingAppointments, unreadVisits]);
}


export const AdminSidebar = React.memo(function AdminSidebar() {
  const currentPath = usePathname();
  const counts = useBadgeCounts();
  const { close: closeSidebar } = useSidebar();
  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const auth = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const handleSignOut = async () => {
    if (!auth) return;
    try {
      await signOut(auth);
      router.push('/');
      toast({ title: 'Logged out successfully.' });
    } catch {
      toast({ title: 'Error signing out', variant: 'destructive' });
    }
  };

  const handleLinkClick = useCallback(() => {
    if (!isDesktop) {
      closeSidebar();
    }
  }, [isDesktop, closeSidebar]);

  const activePage = useMemo(() => {
    const sortedRoutes = Object.entries(PAGE_ROUTES).sort(([, a], [, b]) => b.length - a.length);
    const route = sortedRoutes.find(([, value]) => currentPath.startsWith(value));
    return route ? route[0] : '';
  }, [currentPath]);


  const navSections = useMemo(() => [
    { 
        title: "Content", 
        icon: BookOpen,
        defaultOpen: ['sermons', 'events'].includes(activePage),
        links: [
            { name: "Sermons", icon: Clapperboard, page: "sermons", badgeCount: 0 },
            { name: "Events", icon: CalendarPlus, page: "events", badgeCount: 0 },
        ]
    },
    { 
        title: "Community", 
        icon: Handshake,
        defaultOpen: ['members', 'home-churches', 'visits', 'appointments'].includes(activePage),
        links: [
            { name: "Members", icon: Users, page: "members", badgeCount: 0 },
            { name: "Home Churches", icon: Home, page: "home-churches", badgeCount: 0 },
            { name: "Planned Visits", icon: UserCheck, page: "visits", badgeCount: counts.visits },
            { name: "Appointments", icon: CalendarClock, page: "appointments", badgeCount: counts.appointments },
        ]
    },
    { 
        title: "Engagement", 
        icon: MessageSquare,
        defaultOpen: ['chats'].includes(activePage),
        links: [
            { name: "AI Assistant", icon: Bot, page: "chats", badgeCount: counts.chats },
        ]
    },
  ], [counts, activePage]);


  return (
    <div className="flex flex-col h-full bg-gray-800 dark:bg-gray-900 text-white">
      <div className="p-4 flex-shrink-0 flex items-center space-x-3 border-b border-gray-700">
        <Church className="h-8 w-8 text-primary" />
        <h1 className="text-2xl font-bold">Admin Panel</h1>
      </div>

      <ScrollArea className="flex-grow mt-4">
        <nav className="px-4 space-y-1">
            <Link
                href={PAGE_ROUTES['dashboard']}
                onClick={handleLinkClick}
                className={cn(
                    "flex items-center justify-between py-2.5 px-4 rounded-lg transition-colors duration-200 text-gray-300 mb-4",
                    activePage === 'dashboard' 
                        ? "bg-primary/10 text-primary font-semibold border-l-4 border-primary" 
                        : "hover:bg-gray-700/50 hover:text-white"
                )}
                >
                <div className="flex items-center">
                    <LayoutDashboard className="h-5 w-5 mr-3" />
                    <span>Dashboard</span>
                </div>
            </Link>

            {navSections.map((section) => (
                <Collapsible key={section.title} defaultOpen={section.defaultOpen}>
                    <CollapsibleTrigger className="w-full">
                        <div className="flex items-center w-full py-2.5 px-4 rounded-lg text-gray-400 hover:bg-gray-700/50 hover:text-white transition-colors">
                            <section.icon className="h-5 w-5 mr-3" />
                            <span className="font-semibold">{section.title}</span>
                            <ChevronDown className="h-4 w-4 ml-auto transition-transform [&[data-state=open]]:rotate-180" />
                        </div>
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                        <div className="pl-6 pt-1 pb-2 space-y-1">
                            {section.links.map(({ name, icon: Icon, page, badgeCount }) => {
                                const pageKey = page as keyof typeof PAGE_ROUTES;
                                
                                return (
                                    <Link
                                    key={name}
                                    href={PAGE_ROUTES[pageKey]}
                                    onClick={handleLinkClick}
                                    className={cn(
                                        "flex items-center justify-between py-2.5 px-4 rounded-lg transition-colors duration-200 text-gray-300",
                                        activePage === page 
                                            ? "bg-primary/10 text-primary font-semibold" 
                                            : "hover:bg-gray-700/50 hover:text-white"
                                    )}
                                    >
                                    <div className="flex items-center">
                                        <Icon className="h-5 w-5 mr-3" />
                                        <span>{name}</span>
                                    </div>
                                    {badgeCount > 0 && (
                                        <Badge className="bg-primary text-primary-foreground h-6 w-6 flex items-center justify-center p-0">
                                        {badgeCount}
                                        </Badge>
                                    )}
                                    </Link>
                                );
                                })}
                        </div>
                    </CollapsibleContent>
                </Collapsible>
            ))}
        </nav>
      </ScrollArea>

      <div className="p-4 mt-auto border-t border-gray-700">
        <button
          onClick={handleSignOut}
          className="flex items-center w-full py-3 px-4 rounded-lg text-gray-400 hover:bg-red-900/50 hover:text-white transition-colors"
        >
          <LogOut className="h-5 w-5 mr-3" />
          Logout
        </button>
      </div>
    </div>
  );
});
