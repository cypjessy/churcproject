
'use client';

import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Home, Users, Calendar, LogOut, Briefcase, LayoutDashboard, Bot, CalendarClock, UserCheck, CalendarPlus, Church, Bell } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { useUser, useAuth, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { usePathname, useRouter } from 'next/navigation';
import { signOut } from 'firebase/auth';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { collection, query, where, onSnapshot } from 'firebase/firestore';

function SidebarContent({
  onLinkClick,
  onSignOut,
}: {
  onLinkClick: (page: string) => void;
  onSignOut: () => void;
}) {
  const pathname = usePathname();
  const activePage = useMemo(() => {
    if (pathname.startsWith('/admin/chats')) return 'chat';
    if (pathname.startsWith('/admin/members')) return 'members';
    if (pathname.startsWith('/admin/appointments')) return 'appointments';
    if (pathname.startsWith('/admin/visits')) return 'visits';
    if (pathname.startsWith('/admin/events')) return 'events';
    if (pathname.startsWith('/admin/home-churches')) return 'home-churches';
    if (pathname === '/admin') return 'dashboard';
    return '';
  }, [pathname]);

  const links = [
    { name: "Dashboard", icon: LayoutDashboard, href: "/admin", page: "dashboard" },
    { name: "AI Assistant", icon: Bot, href: "/admin/chats", page: "chat" },
    { name: "Home Churches", icon: Home, href: "/admin/home-churches", page: "home-churches" },
    { name: "Appointments", icon: CalendarClock, href: "/admin/appointments", page: "appointments" },
    { name: "Planned Visits", icon: UserCheck, href: "/admin/visits", page: "visits" },
    { name: "Members", icon: Users, href: "/admin/members", page: "members" },
    { name: "Events", icon: CalendarPlus, href: "/admin/events", page: "events" },
  ];

  const firestore = useFirestore();

  const unreadChatsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'chats'), where('read', '==', false));
  }, [firestore]);
  const { data: unreadChats } = useCollection(unreadChatsQuery);

  const pendingAppointmentsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'appointments'), where('status', '==', 'pending'));
  }, [firestore]);
  const { data: pendingAppointments } = useCollection(pendingAppointmentsQuery);
  
  const unreadVisitsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'visits'), where('read', '==', false));
  }, [firestore]);
  const { data: unreadVisits } = useCollection(unreadVisitsQuery);

  const getBadgeCount = (page: string) => {
    switch (page) {
      case 'chat':
        return unreadChats?.length || 0;
      case 'appointments':
        return pendingAppointments?.length || 0;
      case 'visits':
        return unreadVisits?.length || 0;
      default:
        return 0;
    }
  };


  return (
    <div className="flex flex-col h-full bg-gray-800 dark:bg-gray-900 text-white p-4">
      <div className="flex items-center space-x-3 px-2">
        <Church className="h-8 w-8 text-primary flex-shrink-0" />
        <h1 className="text-2xl font-bold whitespace-nowrap">Admin Panel</h1>
      </div>

      <nav className="mt-8 flex-grow overflow-y-auto">
        {links.map(({ name, icon: Icon, href, page }) => {
           const badgeCount = getBadgeCount(page);
           return (
              <Link
                key={name}
                href={href}
                onClick={() => onLinkClick(page)}
                className={cn(
                  "sidebar-link flex items-center justify-between py-3 px-4 rounded-lg transition-colors duration-200 hover:bg-gray-700",
                  activePage === page && "bg-gray-700 text-white"
                )}
              >
                <div className="flex items-center">
                  <Icon className="h-5 w-5 mr-3 flex-shrink-0" />
                  <span className="whitespace-nowrap">{name}</span>
                </div>
                {badgeCount > 0 && (
                  <Badge className="bg-primary text-primary-foreground h-6 w-6 flex items-center justify-center p-0">{badgeCount}</Badge>
                )}
              </Link>
           );
        })}
      </nav>
      <div className="flex-shrink-0">
        <button 
          onClick={onSignOut} 
          className="flex items-center w-full py-3 px-4 rounded-lg transition-colors duration-200 text-gray-400 hover:bg-red-500 hover:text-white"
        >
            <LogOut className="h-5 w-5 mr-3 flex-shrink-0" />
            <span className="whitespace-nowrap">Logout</span>
        </button>
      </div>
    </div>
  );
}


export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const pathname = usePathname();
  const auth = useAuth();
  const { toast } = useToast();

  const pageTitle = useMemo(() => {
    const link = [
        { name: "Dashboard", page: "/admin" },
        { name: "AI Assistant", page: "/admin/chats" },
        { name: "Home Churches", page: "/admin/home-churches" },
        { name: "Appointments", page: "/admin/appointments" },
        { name: "Planned Visits", page: "/admin/visits" },
        { name: "Members", page: "/admin/members" },
        { name: "Events", page: "/admin/events" },
    ].find(l => pathname.startsWith(l.page));
    return link ? link.name : 'Admin';
  }, [pathname]);


  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/');
    }
  }, [user, isUserLoading, router]);

  useEffect(() => {
    if (user && sessionStorage.getItem('login_success') === 'true') {
      toast({
        title: 'Login Successful',
        description: `Welcome back, ${user.email}!`,
      });
      sessionStorage.removeItem('login_success');
    }
  }, [user, toast]);

  const handleSignOut = async () => {
    if (!auth) return;
    await signOut(auth);
    router.push('/');
  };
  
  const handleLinkClick = () => {
    setIsSidebarOpen(false);
  }

  if (isUserLoading) {
    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-900 text-white">
            <div className="flex flex-col items-center">
                <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                <p className="mt-4 text-lg text-gray-300">Loading Admin Dashboard...</p>
            </div>
        </div>
    );
  }

  if (!user) {
    return null; // Redirect is handled by effect
  }

  return (
    <div className="flex h-screen bg-gray-100 dark:bg-gray-900 overflow-hidden">
      <AnimatePresence>
        {isSidebarOpen && (
           <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="fixed inset-0 bg-black/60 z-30"
              onClick={() => setIsSidebarOpen(false)}
            />
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="fixed top-0 left-0 h-full w-64 z-40"
            >
              <SidebarContent 
                onSignOut={handleSignOut} 
                onLinkClick={handleLinkClick} 
              />
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="flex justify-between items-center p-4 bg-white dark:bg-gray-800 border-b dark:border-gray-700 shadow-sm flex-shrink-0">
            <div className="flex items-center">
                <button onClick={() => setIsSidebarOpen(true)} className="text-gray-500 dark:text-gray-300 focus:outline-none">
                    <Menu className="h-6 w-6" />
                </button>
                <h2 className="text-2xl font-semibold text-gray-800 dark:text-white ml-4">{pageTitle}</h2>
            </div>
            <div className="flex items-center space-x-4">
                <button className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-white">
                    <Badge className="relative">
                        <Bell className="h-6 w-6" />
                        <span className="absolute -top-1 -right-1 flex h-3 w-3">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-3 w-3 bg-primary"></span>
                        </span>
                    </Badge>
                </button>
                <div className="relative">
                    <img className="h-10 w-10 rounded-full object-cover" src="https://placehold.co/100x100/f6ad55/4a5568?text=A" alt="Admin profile photo" />
                    <span className="absolute right-0 bottom-0 h-3 w-3 bg-green-500 border-2 border-white dark:border-gray-800 rounded-full"></span>
                </div>
            </div>
        </header>
        
        <main className="flex-1 overflow-y-auto p-6">
            {children}
        </main>
      </div>
    </div>
  );
}
