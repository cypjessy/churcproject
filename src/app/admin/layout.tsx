
'use client';

import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Home, Users, Calendar, MessageSquare, LogOut, PersonStanding, Briefcase } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { useUser, useAuth, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { useRouter } from 'next/navigation';
import { signOut } from 'firebase/auth';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { collection, query, where } from 'firebase/firestore';

function SidebarContent({
  onSignOut,
  onLinkClick,
  appointmentsCount,
  visitsCount,
}: {
  onSignOut: () => void;
  onLinkClick: () => void;
  appointmentsCount: number;
  visitsCount: number;
}) {
  const links = [
    { name: "Dashboard", icon: Home, href: "/admin", count: 0 },
    { name: "Appointments", icon: Briefcase, href: "/admin/appointments", count: appointmentsCount },
    { name: "Visits", icon: PersonStanding, href: "/admin/visits", count: visitsCount },
    { name: "Events", icon: Calendar, href: "/admin/events", count: 0 },
    { name: "Members", icon: Users, href: "/admin/members", count: 0 },
    { name: "Home Churches", icon: Home, href: "/admin/home-churches", count: 0 },
    { name: "Main Site", icon: Home, href: "/", count: 0 },
  ];

  return (
    <div className="flex flex-col h-full">
      <Link href="/admin" className="text-2xl font-bold text-white tracking-wide px-4 pt-6 pb-8 flex items-center gap-2 flex-shrink-0">
        ✨
        <span>Studio Panel</span>
      </Link>
      
      <ScrollArea className="flex-grow">
        <nav className="px-4 space-y-2">
          {links.map(({ name, icon: Icon, href, count }) => (
            <Link
              key={name}
              href={href}
              onClick={onLinkClick}
              className="flex items-center justify-between space-x-3 p-3 rounded-xl text-white/90 hover:bg-white/20 transition-all"
            >
              <div className="flex items-center space-x-3">
                <Icon className="h-5 w-5" />
                <span className="font-medium">{name}</span>
              </div>
              {count > 0 && (
                <Badge variant="destructive" className="flex-shrink-0">{count}</Badge>
              )}
            </Link>
          ))}
        </nav>
      </ScrollArea>

      <div className="p-4 mt-auto flex-shrink-0">
        <button onClick={onSignOut} className="flex w-full items-center space-x-3 p-3 rounded-xl text-red-400 hover:bg-red-500/20 transition-all">
          <LogOut className="h-5 w-5" />
          <span className="font-medium">Logout</span>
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
  const auth = useAuth();
  const firestore = useFirestore();
  const { toast } = useToast();

  const pendingAppointmentsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'appointments'), where('status', '==', 'pending'));
  }, [firestore]);

  const unreadVisitsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'visits'), where('read', '==', false));
  }, [firestore]);

  const { data: pendingAppointments } = useCollection(pendingAppointmentsQuery);
  const { data: unreadVisits } = useCollection(unreadVisitsQuery);
  
  const appointmentsCount = pendingAppointments?.length || 0;
  const visitsCount = unreadVisits?.length || 0;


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
    // The useEffect above will handle the redirect.
  };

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
    return null; // or a redirect component
  }

  return (
    <div className="min-h-screen flex flex-col">
      <div className="fixed top-0 left-0 w-full bg-gradient-to-r from-indigo-600/60 to-purple-700/60 backdrop-blur-md border-b border-white/20 flex justify-between items-center px-4 py-3 z-50">
        <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="text-white">
              {isSidebarOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </Button>
            <Link href="/admin" className="text-lg font-bold text-white tracking-wide">✨ Studio Panel</Link>
        </div>
      </div>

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
              className="fixed top-0 left-0 h-full w-72 bg-slate-900/90 backdrop-blur-lg border-r border-white/20 shadow-2xl z-40"
            >
              <SidebarContent 
                onSignOut={handleSignOut} 
                onLinkClick={() => setIsSidebarOpen(false)}
                appointmentsCount={appointmentsCount}
                visitsCount={visitsCount}
              />
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <main className="flex-grow pt-16">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 h-full">
            <div className="h-full py-4">
             {children}
            </div>
          </div>
      </main>
    </div>
  );
}
