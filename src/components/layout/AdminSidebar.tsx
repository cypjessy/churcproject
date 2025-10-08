
'use client';

import React, { useMemo, useCallback } from 'react';
import { LogOut, LayoutDashboard, Bot, Clapperboard, Home, CalendarClock, UserCheck, Users, CalendarPlus, Church } from 'lucide-react';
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

const PAGE_ROUTES = {
  dashboard: '/admin',
  chat: '/admin/chats',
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
    chat: unreadChats?.length || 0,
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

  const links = useMemo(() => [
    { name: "Dashboard", icon: LayoutDashboard, page: "dashboard", badgeCount: 0 },
    { name: "AI Assistant", icon: Bot, page: "chat", badgeCount: counts.chat },
    { name: "Sermons", icon: Clapperboard, page: "sermons", badgeCount: 0 },
    { name: "Home Churches", icon: Home, page: "home-churches", badgeCount: 0 },
    { name: "Appointments", icon: CalendarClock, page: "appointments", badgeCount: counts.appointments },
    { name: "Planned Visits", icon: UserCheck, page: "visits", badgeCount: counts.visits },
    { name: "Members", icon: Users, page: "members", badgeCount: 0 },
    { name: "Events", icon: CalendarPlus, page: "events", badgeCount: 0 },
  ], [counts]);

  const activePage = useMemo(() => {
    const sortedRoutes = Object.entries(PAGE_ROUTES).sort(([, a], [, b]) => b.length - a.length);
    const route = sortedRoutes.find(([, value]) => currentPath.startsWith(value));
    return route ? route[0] : '';
  }, [currentPath]);

  return (
    <div className="flex flex-col h-full bg-gray-800 dark:bg-gray-900 text-white">
      <div className="p-4 flex-shrink-0 flex items-center space-x-3">
        <Church className="h-8 w-8 text-primary" />
        <h1 className="text-2xl font-bold">Admin Panel</h1>
      </div>

      <ScrollArea className="flex-grow mt-4">
        <nav className="px-4 space-y-1">
            {links.map(({ name, icon: Icon, page, badgeCount }) => {
              const pageKey = page as keyof typeof PAGE_ROUTES;
              
              return (
                <Link
                  key={name}
                  href={PAGE_ROUTES[pageKey]}
                  onClick={handleLinkClick}
                  className={cn(
                    "flex items-center justify-between py-2.5 px-4 rounded-lg transition-colors duration-200 text-gray-300",
                    activePage === page 
                        ? "bg-primary/10 text-primary font-semibold border-l-4 border-primary" 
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
