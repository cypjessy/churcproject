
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
import { Separator } from '@/components/ui/separator';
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

// 🔹 Badge count hook
function useBadgeCounts() {
  const firestore = useFirestore();
  const unreadChatsQuery = useMemo(() => firestore ? query(collection(firestore, 'chats'), where('read', '==', false)) : null, [firestore]);
  const pendingAppointmentsQuery = useMemo(() => firestore ? query(collection(firestore, 'appointments'), where('status', '==', 'pending')) : null, [firestore]);
  const unreadVisitsQuery = useMemo(() => firestore ? query(collection(firestore, 'visits'), where('read', '==', false)) : null, [firestore]);

  const { data: unreadChats, isLoading: loadingChats, error: errorChats } = useCollection(unreadChatsQuery);
  const { data: pendingAppointments, isLoading: loadingAppointments, error: errorAppointments } = useCollection(pendingAppointmentsQuery);
  const { data: unreadVisits, isLoading: loadingVisits, error: errorVisits } = useCollection(unreadVisitsQuery);

  return {
    counts: {
      chat: unreadChats?.length ?? 0,
      appointments: pendingAppointments?.length ?? 0,
      visits: unreadVisits?.length ?? 0,
    },
    isLoading: loadingChats || loadingAppointments || loadingVisits,
    error: errorChats || errorAppointments || errorVisits,
  };
}

// 🔹 Memoized SidebarContent
const SidebarContent = React.memo(function SidebarContent({
  onSignOut,
  onLinkClick,
}: {
  onSignOut: () => void;
  onLinkClick?: () => void;
}) {
  const pathname = usePathname();
  const { counts, isLoading: isLoadingBadges, error: badgeError } = useBadgeCounts();


  const links = useMemo(() => [
    { name: "Dashboard", icon: LayoutDashboard, page: "dashboard" },
    { name: "AI Assistant", icon: Bot, page: "chat", badgeCount: () => counts.chat },
    { name: "Sermons", icon: Clapperboard, page: "sermons" },
    { name: "Home Churches", icon: Home, page: "home-churches" },
    { name: "Appointments", icon: CalendarClock, page: "appointments", badgeCount: () => counts.appointments },
    { name: "Planned Visits", icon: UserCheck, page: "visits", badgeCount: () => counts.visits },
    { name: "Members", icon: Users, page: "members" },
    { name: "Events", icon: CalendarPlus, page: "events" },
  ], [counts]);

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
            {links.map(({ name, icon: Icon, page, badgeCount }) => {
              const count = badgeCount ? badgeCount() : 0;
              const pageKey = page as keyof typeof PAGE_ROUTES;
              
              return (
                <Link
                  key={name}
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
                  {isLoadingBadges ? (
                    <Skeleton className="h-5 w-5 rounded-full" />
                  ) : badgeError ? (
                    <Tooltip>
                      <TooltipTrigger>
                        <AlertCircle className="h-5 w-5 text-red-500" />
                      </TooltipTrigger>
                      <TooltipContent>Error loading</TooltipContent>
                    </Tooltip>
                  ) : count > 0 && (
                    <Badge className="bg-primary text-white h-6 w-6 flex items-center justify-center">{count}</Badge>
                  )}
                </Link>
              );
            })}
          </TooltipProvider>
        </nav>
      </ScrollArea>

      <div className="p-4 border-t border-gray-700">
        <button
          onClick={onSignOut}
          className="flex items-center w-full py-3 px-4 rounded-lg text-gray-400 hover:bg-red-500 hover:text-white"
        >
          <LogOut className="h-5 w-5 mr-3" />
          Logout
        </button>
      </div>
    </div>
  );
});
SidebarContent.displayName = "SidebarContent";

// 🔹 Sidebar state hook
function useSidebar() {
  const [isOpen, setIsOpen] = useState(false);
  const open = useCallback(() => setIsOpen(true), []);
  const close = useCallback(() => setIsOpen(false), []);
  const toggle = useCallback(() => setIsOpen((p) => !p), []);
  return { isOpen, open, close, toggle };
}

// 🔹 Main Layout
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { isOpen, toggle, close } = useSidebar();
  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const auth = useAuth();
  const { toast } = useToast();
  const { counts, isLoading, error } = useBadgeCounts();
  const totalNotifications = counts.chat + counts.appointments + counts.visits;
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

  const handleLinkClick = useCallback(() => {
    if (!isDesktop) {
      close();
    }
  }, [isDesktop, close]);

  useEffect(() => {
    if (!isUserLoading && !user) router.push('/');
  }, [isUserLoading, user, router]);

  if (isUserLoading || !user)
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-900">
        <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );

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
                  onLinkClick={handleLinkClick}
                />
              </motion.div>
            </>
          )}
        </AnimatePresence>
      )}

      {isDesktop && (
        <div className="w-64 h-full flex-shrink-0">
          <SidebarContent
            onSignOut={handleSignOut}
          />
        </div>
      )}

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="flex justify-between items-center p-4 bg-white dark:bg-gray-800 border-b dark:border-gray-700 shadow-sm">
          <div className="flex items-center">
            {!isDesktop && (
              <button onClick={toggle} className="text-gray-500 dark:text-gray-300">
                <Menu className="h-6 w-6" />
              </button>
            )}
            <h2 className="ml-4 text-xl font-semibold text-gray-800 dark:text-white capitalize">
              {pathname.split('/').pop()?.replace(/-/g, ' ') || 'Dashboard'}
            </h2>
          </div>
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="ghost" size="icon" className="relative">
                <Bell className="h-6 w-6" />
                {totalNotifications > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-primary"></span>
                  </span>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80 mr-4">
              {isLoading ? (
                <Skeleton className="h-10 w-full" />
              ) : (
                <>
                  {totalNotifications === 0 ? (
                    <p className="text-center text-sm text-muted-foreground py-4">No new notifications</p>
                  ) : (
                    <div className="space-y-2">
                      {counts.chat > 0 && <p>{counts.chat} unread chat(s)</p>}
                      {counts.appointments > 0 && <p>{counts.appointments} pending appointment(s)</p>}
                      {counts.visits > 0 && <p>{counts.visits} planned visit(s)</p>}
                    </div>
                  )}
                </>
              )}
            </PopoverContent>
          </Popover>
        </header>

        <main className="flex-1 overflow-y-auto px-6 py-6">{children}</main>
      </div>
    </div>
  );
}

    