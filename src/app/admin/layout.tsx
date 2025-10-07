'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, LogOut, Home, Bot, CalendarClock, UserCheck, CalendarPlus, LayoutDashboard, Users, Church, Bell, AlertCircle, Clapperboard } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { useUser, useAuth, useFirestore, useCollection } from '@/firebase';
import { usePathname, useRouter } from 'next/navigation';
import { signOut } from 'firebase/auth';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { collection, query, where } from 'firebase/firestore';
import { Skeleton } from '@/components/ui/skeleton';
import { Tooltip, TooltipProvider, TooltipTrigger, TooltipContent } from '@/components/ui/tooltip';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useMediaQuery } from '@/hooks/use-media-query';
import { ScrollArea } from '@/components/ui/scroll-area';
import { PopupNotification } from '@/components/PopupNotification';
import { useAdminNotifications } from '@/hooks/use-admin-notifications';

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
  
  const unreadChatsQuery = useMemo(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'chats'), where('read', '==', false));
  }, [firestore]);
  
  const pendingAppointmentsQuery = useMemo(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'appointments'), where('status', '==', 'pending'));
  }, [firestore]);
  
  const unreadVisitsQuery = useMemo(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'visits'), where('read', '==', false));
  }, [firestore]);

  const { data: unreadChats } = useCollection(unreadChatsQuery);
  const { data: pendingAppointments } = useCollection(pendingAppointmentsQuery);
  const { data: unreadVisits } = useCollection(unreadVisitsQuery);

  return useMemo(() => ({
    chat: unreadChats?.length ?? 0,
    appointments: pendingAppointments?.length ?? 0,
    visits: unreadVisits?.length ?? 0,
  }), [unreadChats, pendingAppointments, unreadVisits]);
}


const SidebarContent = React.memo(function SidebarContent({
  onSignOut,
  onLinkClick,
}: {
  onSignOut: () => void;
  onLinkClick?: () => void;
}) {
  const pathname = usePathname();
  const badgeCounts = useBadgeCounts();

  const links = useMemo(() => [
    { name: "Dashboard", icon: LayoutDashboard, page: "dashboard" },
    { name: "AI Assistant", icon: Bot, page: "chat", badge: badgeCounts.chat },
    { name: "Sermons", icon: Clapperboard, page: "sermons" },
    { name: "Home Churches", icon: Home, page: "home-churches" },
    { name: "Appointments", icon: CalendarClock, page: "appointments", badge: badgeCounts.appointments },
    { name: "Planned Visits", icon: UserCheck, page: "visits", badge: badgeCounts.visits },
    { name: "Members", icon: Users, page: "members" },
    { name: "Events", icon: CalendarPlus, page: "events" },
  ], [badgeCounts]);

  const activePage = useMemo(() => {
    const route = Object.entries(PAGE_ROUTES).find(([, value]) => pathname.startsWith(value) && value !== '/admin');
    if (route) return route[0];
    if (pathname === '/admin') return 'dashboard';
    return '';
  }, [pathname]);

  return (
    <div className="flex flex-col h-full bg-gray-800 dark:bg-gray-900 text-white">
      <div className="p-4 flex-shrink-0 flex items-center space-x-3">
        <Church className="h-8 w-8 text-primary" />
        <h1 className="text-2xl font-bold">Admin Panel</h1>
      </div>

      <ScrollArea className="flex-grow mt-4">
        <nav className="px-4">
          <TooltipProvider delayDuration={0}>
            {links.map(({ name, icon: Icon, page, badge }) => {
              const pageKey = page as keyof typeof PAGE_ROUTES;
              
              return (
                 <Tooltip key={name}>
                   <TooltipTrigger asChild>
                      <Link
                        href={PAGE_ROUTES[pageKey]}
                        onClick={onLinkClick}
                        className={cn(
                          "flex items-center justify-between py-3 px-4 rounded-lg transition-colors duration-200",
                          activePage === page ? "bg-gray-700 text-white border-l-4 border-primary" : "hover:bg-gray-700/50"
                        )}
                      >
                        <div className="flex items-center">
                          <Icon className="h-5 w-5 mr-3" />
                          <span>{name}</span>
                        </div>
                        {badge !== undefined && badge > 0 && (
                           <Badge className="bg-primary text-primary-foreground">{badge}</Badge>
                        )}
                      </Link>
                   </TooltipTrigger>
                   <TooltipContent side="right" className="lg:hidden">
                      <p>{name}</p>
                   </TooltipContent>
                 </Tooltip>
              );
            })}
          </TooltipProvider>
        </nav>
      </ScrollArea>

      <div className="p-4 border-t border-gray-700">
        <button
          onClick={onSignOut}
          className="flex items-center w-full py-3 px-4 rounded-lg text-gray-400 hover:bg-red-500 hover:text-white transition-colors"
        >
          <LogOut className="h-5 w-5 mr-3" />
          Logout
        </button>
      </div>
    </div>
  );
});

function useSidebar() {
  const [isOpen, setIsOpen] = useState(false);
  const close = useCallback(() => setIsOpen(false), []);
  const toggle = useCallback(() => setIsOpen((p) => !p), []);
  return { isOpen, close, toggle };
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { isOpen, close, toggle } = useSidebar();
  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const auth = useAuth();
  const { toast } = useToast();
  const { notification, closeNotification } = useAdminNotifications();
  const pathname = usePathname();

  const handleSignOut = useCallback(async () => {
    if (!auth) return;
    try {
      await signOut(auth);
      router.push('/');
      toast({ title: 'Logged out successfully.' });
    } catch {
      toast({ title: 'Error signing out', variant: 'destructive' });
    }
  }, [auth, router, toast]);

  const onLinkClick = useCallback(() => {
    if (!isDesktop) {
      close();
    }
  }, [isDesktop, close]);

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/');
    }
  }, [isUserLoading, user, router]);

  if (isUserLoading || !user) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-900">
        <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-100 dark:bg-gray-900 overflow-hidden">
      <PopupNotification
        show={notification.show}
        onClose={closeNotification}
        title={notification.title}
        description={notification.description}
        icon={notification.icon}
      />

      {!isDesktop && (
        <AnimatePresence>
          {isOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/60 z-30 lg:hidden"
                onClick={close}
              />
              <motion.div
                initial={{ x: '-100%' }}
                animate={{ x: 0 }}
                exit={{ x: '-100%' }}
                transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                className="fixed top-0 left-0 h-full w-64 z-40 lg:hidden"
              >
                <SidebarContent
                  onSignOut={handleSignOut}
                  onLinkClick={onLinkClick}
                />
              </motion.div>
            </>
          )}
        </AnimatePresence>
      )}

      {isDesktop && (
        <div className="w-64 h-full flex-shrink-0">
          <SidebarContent onSignOut={handleSignOut} />
        </div>
      )}

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="flex justify-between items-center p-4 bg-white dark:bg-gray-800 border-b dark:border-gray-700 shadow-sm">
          <div className="flex items-center">
            {!isDesktop && (
              <button 
                onClick={toggle} 
                className="text-gray-500 dark:text-gray-300 p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md transition-colors"
              >
                <Menu className="h-6 w-6" />
              </button>
            )}
            <h2 className="ml-4 text-xl font-semibold text-gray-800 dark:text-white capitalize">
              {pathname.split('/').pop()?.replace(/-/g, ' ') || 'Dashboard'}
            </h2>
          </div>
          
          <Button variant="ghost" size="icon" className="relative">
            <Bell className="h-6 w-6" />
          </Button>
        </header>

        <main className="flex-1 overflow-y-auto px-6 py-6 bg-gray-50 dark:bg-gray-900">
          {children}
        </main>
      </div>
    </div>
  );
}
