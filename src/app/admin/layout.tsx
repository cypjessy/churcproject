
'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Home, Users, Calendar, LogOut, Briefcase, LayoutDashboard, Bot, CalendarClock, UserCheck, CalendarPlus, Church, Bell, AlertCircle, Clapperboard } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { useUser, useAuth, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { usePathname, useRouter } from 'next/navigation';
import { signOut, User as FirebaseUser } from 'firebase/auth';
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


// Define types for better TypeScript support
type PageType = 
  | 'dashboard' 
  | 'chat' 
  | 'members' 
  | 'appointments' 
  | 'visits' 
  | 'events'
  | 'sermons'
  | 'home-churches';

const PAGE_ROUTES: Record<PageType, string> = {
  dashboard: '/admin',
  chat: '/admin/chats',
  members: '/admin/members',
  appointments: '/admin/appointments',
  visits: '/admin/visits',
  events: '/admin/events',
  sermons: '/admin/sermons',
  'home-churches': '/admin/home-churches'
} as const;


interface SidebarLink {
  name: string;
  icon: React.ElementType;
  page: PageType;
  badgeCount?: () => number;
  hasNotification?: () => boolean;
}

interface BadgeCounts {
  chat: number;
  appointments: number;
  visits: number;
}

interface SidebarContentProps {
  onLinkClick: (page: PageType | string) => void;
  onSignOut: () => void;
  badgeCounts: BadgeCounts;
  isLoadingBadges: boolean;
  badgeError: Error | null;
}

// Custom hook for badge counts, now exposing loading and error states
function useBadgeCounts() {
  const firestore = useFirestore();
  
  const unreadChatsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'chats'), where('read', '==', false));
  }, [firestore]);
  
  const pendingAppointmentsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'appointments'), where('status', '==', 'pending'));
  }, [firestore]);
  
  const unreadVisitsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'visits'), where('read', '==', false));
  }, [firestore]);
  
  const { data: unreadChats, isLoading: loadingChats, error: errorChats } = useCollection(unreadChatsQuery);
  const { data: pendingAppointments, isLoading: loadingAppointments, error: errorAppointments } = useCollection(pendingAppointmentsQuery);
  const { data: unreadVisits, isLoading: loadingVisits, error: errorVisits } = useCollection(unreadVisitsQuery);
  
  const counts = useMemo(() => ({
    chat: unreadChats?.length || 0,
    appointments: pendingAppointments?.length || 0,
    visits: unreadVisits?.length || 0,
  }), [unreadChats, pendingAppointments, unreadVisits]);

  return {
    counts,
    isLoading: loadingChats || loadingAppointments || loadingVisits,
    error: errorChats || errorAppointments || errorVisits
  };
}

function SidebarContent({ onLinkClick, onSignOut, badgeCounts, isLoadingBadges, badgeError }: SidebarContentProps) {
  const pathname = usePathname();
  const activePage = useMemo(() => {
    const route = Object.entries(PAGE_ROUTES).find(([, value]) => pathname.startsWith(value) && (value.length > 6 || pathname === value));
    return route ? route[0] as PageType : 'dashboard';
  }, [pathname]);

  const totalNotifications = useMemo(() => badgeCounts.chat + badgeCounts.appointments + badgeCounts.visits, [badgeCounts]);

  const links: SidebarLink[] = useMemo(() => [
    { name: "Dashboard", icon: LayoutDashboard, page: "dashboard", hasNotification: () => totalNotifications > 0 },
    { name: "AI Assistant", icon: Bot, page: "chat" },
    { name: "Home Churches", icon: Home, page: "home-churches" },
    { name: "Appointments", icon: CalendarClock, page: "appointments", badgeCount: () => badgeCounts.appointments },
    { name: "Planned Visits", icon: UserCheck, page: "visits", badgeCount: () => badgeCounts.visits },
    { name: "Members", icon: Users, page: "members" },
    { name: "Events", icon: CalendarPlus, page: "events" },
    { name: "Sermons", icon: Clapperboard, page: "sermons" },
  ], [totalNotifications, badgeCounts]);

  return (
    <div className="flex flex-col h-full bg-gray-800 dark:bg-gray-900 text-white">
      <div className="p-4 flex-shrink-0">
        <div className="flex items-center space-x-3 px-2">
            <Church className="h-8 w-8 text-primary" />
            <h1 className="text-2xl font-bold">Admin Panel</h1>
        </div>
      </div>

      <ScrollArea className="flex-grow mt-4">
        <nav className="px-4">
          <TooltipProvider delayDuration={0}>
          {links.map(({ name, icon: Icon, page, badgeCount, hasNotification }) => {
            const count = badgeCount ? badgeCount() : 0;
            const showNotification = hasNotification ? hasNotification() : false;

            return (
                <Link
                  key={name}
                  href={PAGE_ROUTES[page]}
                  onClick={() => onLinkClick(page)}
                  className={cn(
                    "sidebar-link flex items-center justify-between py-3 px-4 rounded-lg transition-colors duration-200",
                    activePage === page 
                      ? "bg-gray-700 text-white border-l-4 border-primary"
                      : "hover:bg-gray-700/50"
                  )}
                  aria-current={activePage === page ? 'page' : undefined}
                >
                  <div className="flex items-center">
                    <Icon className="h-5 w-5 mr-3 flex-shrink-0" />
                    <span className="whitespace-nowrap">{name}</span>
                  </div>
                  {isLoadingBadges && (badgeCount || hasNotification) && <Skeleton className="h-5 w-5 rounded-full" />}
                  {!isLoadingBadges && badgeError && (badgeCount || hasNotification) &&(
                    <Tooltip>
                      <TooltipTrigger>
                        <AlertCircle className="h-5 w-5 text-red-500" />
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Error loading count</p>
                      </TooltipContent>
                    </Tooltip>
                  )}
                  {!isLoadingBadges && !badgeError && (
                    <>
                      {count > 0 && (
                        <Badge className="bg-primary text-primary-foreground h-6 w-6 flex items-center justify-center p-0 min-w-6">
                          {count}
                        </Badge>
                      )}
                      {showNotification && count === 0 && page === 'dashboard' && (
                        <span className="relative flex h-3 w-3">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-3 w-3 bg-primary"></span>
                        </span>
                      )}
                    </>
                  )}
                </Link>
            );
          })}
          </TooltipProvider>
        </nav>
      </ScrollArea>

      <div className="p-4 flex-shrink-0">
        <Separator className="my-2 bg-gray-700" />
        <Link
          href="/"
          onClick={() => onLinkClick('/')}
          className="flex items-center w-full py-3 px-4 rounded-lg transition-colors duration-200 text-gray-400 hover:bg-gray-700/50"
          aria-label="Return to main site"
        >
          <Home className="h-5 w-5 mr-3 flex-shrink-0" />
          <span className="whitespace-nowrap">Return to Site</span>
        </Link>
        <button 
          onClick={onSignOut} 
          className="flex items-center w-full py-3 px-4 rounded-lg transition-colors duration-200 text-gray-400 hover:bg-red-500 hover:text-white"
          aria-label="Sign out"
        >
            <LogOut className="h-5 w-5 mr-3 flex-shrink-0" />
            <span className="whitespace-nowrap">Logout</span>
        </button>
      </div>
    </div>
  );
}

// Memoized sidebar content
const MemoizedSidebarContent = React.memo(SidebarContent);

const UserAvatar = React.memo(({ user }: { user: FirebaseUser }) => (
  <div className="relative">
    <img 
      className="h-10 w-10 rounded-full object-cover" 
      src={user.photoURL || `https://placehold.co/100x100/f6ad55/4a5568?text=${user.email?.[0]?.toUpperCase() || 'A'}`} 
      alt="Admin profile photo" 
    />
    <span className="absolute right-0 bottom-0 h-3 w-3 bg-green-500 border-2 border-white dark:border-gray-800 rounded-full"></span>
  </div>
));
UserAvatar.displayName = 'UserAvatar';

// Custom Hook for Sidebar State
function useSidebar() {
  const [isOpen, setIsOpen] = useState(false);
  
  const open = useCallback(() => setIsOpen(true), []);
  const close = useCallback(() => setIsOpen(false), []);
  const toggle = useCallback(() => setIsOpen(prev => !prev), []);
  
  // Close sidebar on escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [close]);
  
  return { isOpen, open, close, toggle };
}

function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isOpen: isSidebarOpen, toggle: toggleSidebar, close: closeSidebar } = useSidebar();
  const isDesktop = useMediaQuery('(min-width: 1024px)');

  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const pathname = usePathname();
  const auth = useAuth();
  const { toast } = useToast();
  
  const { counts: badgeCounts, isLoading: isLoadingBadges, error: badgeError } = useBadgeCounts();
  const totalNotifications = useMemo(() => badgeCounts.chat + badgeCounts.appointments + badgeCounts.visits, [badgeCounts]);

  const { notification, closeNotification } = useAdminNotifications();

  const links: SidebarLink[] = useMemo(() => [
    { name: "Dashboard", icon: LayoutDashboard, page: "dashboard", hasNotification: () => totalNotifications > 0 },
    { name: "AI Assistant", icon: Bot, page: "chat" },
    { name: "Home Churches", icon: Home, page: "home-churches" },
    { name: "Appointments", icon: CalendarClock, page: "appointments", badgeCount: () => badgeCounts.appointments },
    { name: "Planned Visits", icon: UserCheck, page: "visits", badgeCount: () => badgeCounts.visits },
    { name: "Members", icon: Users, page: "members" },
    { name: "Events", icon: CalendarPlus, page: "events" },
    { name: "Sermons", icon: Clapperboard, page: "sermons" },
  ], [totalNotifications, badgeCounts]);

  const pageTitle = useMemo(() => {
    const segments = pathname.split('/').filter(Boolean);
    const pageKey = Object.entries(PAGE_ROUTES).find(([, value]) => pathname === value)?.[0];
    const link = Object.values(links).flat().find(l => l.page === pageKey);
    if(link) return link.name;
    if (segments.length < 2) return 'Dashboard';
    const lastSegment = segments[segments.length - 1];
    return lastSegment.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  }, [pathname, links]);

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/');
    }
  }, [user, isUserLoading, router]);

  const handleSignOut = async () => {
    if (!auth) return;
    try {
      await signOut(auth);
      router.push('/');
      toast({ title: 'Logged out successfully.' });
    } catch (error) {
      toast({
        title: 'Error signing out',
        description: 'There was a problem. Please try again.',
        variant: 'destructive',
      });
    }
  };
  
  const handleLinkClick = useCallback(() => {
    if (!isDesktop) {
        closeSidebar();
    }
  }, [isDesktop, closeSidebar]);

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

       {/* Sidebar for mobile (drawer) */}
      {!isDesktop && (
        <AnimatePresence>
            {isSidebarOpen && (
            <>
                <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="fixed inset-0 bg-black/60 z-30 lg:hidden"
                onClick={closeSidebar}
                />
                <motion.div
                initial={{ x: "-100%" }}
                animate={{ x: 0 }}
                exit={{ x: "-100%" }}
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
                className="fixed top-0 left-0 h-full w-64 z-40 lg:hidden"
                >
                <MemoizedSidebarContent 
                    onSignOut={handleSignOut} 
                    onLinkClick={handleLinkClick}
                    badgeCounts={badgeCounts}
                    isLoadingBadges={isLoadingBadges}
                    badgeError={badgeError}
                />
                </motion.div>
            </>
            )}
        </AnimatePresence>
      )}

      {/* Sidebar for desktop (permanent) */}
      {isDesktop && (
          <div className="w-64 h-full flex-shrink-0">
             <MemoizedSidebarContent 
                onSignOut={handleSignOut} 
                onLinkClick={handleLinkClick}
                badgeCounts={badgeCounts}
                isLoadingBadges={isLoadingBadges}
                badgeError={badgeError}
              />
          </div>
      )}

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="flex justify-between items-center p-4 bg-white dark:bg-gray-800 border-b dark:border-gray-700 shadow-sm flex-shrink-0">
            <div className="flex items-center">
                {!isDesktop && (
                    <button 
                    id="menu-button"
                    onClick={toggleSidebar} 
                    className="text-gray-500 dark:text-gray-300 focus:outline-none"
                    aria-label="Open menu"
                    >
                        <Menu className="h-6 w-6" />
                    </button>
                )}
                <h2 className="text-2xl font-semibold text-gray-800 dark:text-white ml-4">{pageTitle}</h2>
            </div>
            <div className="flex items-center space-x-4">
                <Popover>
                    <PopoverTrigger asChild>
                        <Button variant="ghost" size="icon" className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-white relative">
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
                        <div className="grid gap-4">
                            <div className="space-y-2">
                                <h4 className="font-medium leading-none">Notifications</h4>
                                <p className="text-sm text-muted-foreground">
                                You have {totalNotifications} new notification{totalNotifications !== 1 ? 's' : ''}.
                                </p>
                            </div>
                             <div className="grid gap-2">
                                {isLoadingBadges ? <Skeleton className="h-10 w-full" /> : (
                                    <>
                                        {badgeCounts.chat > 0 && (
                                            <Link href={PAGE_ROUTES.chat} className="flex items-center space-x-3 rounded-md p-2 hover:bg-accent">
                                                <Bot className="h-5 w-5 text-primary" />
                                                <div className="flex-1">
                                                    <p className="text-sm font-medium">{badgeCounts.chat} Unread Chat{badgeCounts.chat > 1 ? 's' : ''}</p>
                                                    <p className="text-xs text-muted-foreground">Review new AI conversations.</p>
                                                </div>
                                            </Link>
                                        )}
                                        {badgeCounts.appointments > 0 && (
                                            <Link href={PAGE_ROUTES.appointments} className="flex items-center space-x-3 rounded-md p-2 hover:bg-accent">
                                                <CalendarClock className="h-5 w-5 text-primary" />
                                                <div className="flex-1">
                                                    <p className="text-sm font-medium">{badgeCounts.appointments} Pending Appointment{badgeCounts.appointments > 1 ? 's' : ''}</p>
                                                    <p className="text-xs text-muted-foreground">Review new appointment requests.</p>
                                                </div>
                                            </Link>
                                        )}
                                        {badgeCounts.visits > 0 && (
                                            <Link href={PAGE_ROUTES.visits} className="flex items-center space-x-3 rounded-md p-2 hover:bg-accent">
                                                <UserCheck className="h-5 w-5 text-primary" />
                                                <div className="flex-1">
                                                    <p className="text-sm font-medium">{badgeCounts.visits} New Planned Visit{badgeCounts.visits > 1 ? 's' : ''}</p>
                                                    <p className="text-xs text-muted-foreground">Check new visitor details.</p>
                                                </div>
                                            </Link>
                                        )}
                                        {totalNotifications === 0 && (
                                             <p className="text-sm text-center text-muted-foreground py-4">No new notifications</p>
                                        )}
                                    </>
                                )}
                             </div>
                        </div>
                    </PopoverContent>
                </Popover>
                <UserAvatar user={user} />
            </div>
        </header>
        
        <main className="flex-1 overflow-y-auto px-6 py-6" id="main-content">
          <div>
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}

export default AdminLayout;

    
