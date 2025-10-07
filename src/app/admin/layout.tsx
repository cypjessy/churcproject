
'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Home, Users, Calendar, MessageSquare, LogOut, PersonStanding, Briefcase } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { useUser, useAuth } from '@/firebase';
import { useRouter } from 'next/navigation';
import { signOut } from 'firebase/auth';
import { useToast } from '@/hooks/use-toast';
import { useMediaQuery } from '@/hooks/use-media-query';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';

function SidebarContent({ onSignOut, onLinkClick }: { onSignOut: () => void; onLinkClick: () => void; }) {
  const links = [
    { name: "Dashboard", icon: Home, href: "/admin" },
    { name: "Appointments", icon: Briefcase, href: "/admin/appointments" },
    { name: "Visits", icon: PersonStanding, href: "/admin/visits" },
    { name: "Events", icon: Calendar, href: "/admin/events" },
    { name: "Members", icon: Users, href: "/admin/members" },
    { name: "Main Site", icon: Home, href: "/" },
  ];

  return (
    <div className="flex flex-col h-full">
      <Link href="/admin" className="text-2xl font-bold text-white tracking-wide px-4 pt-6 pb-8 flex items-center gap-2 flex-shrink-0">
        ✨
        <span>Studio Panel</span>
      </Link>
      
      <ScrollArea className="flex-grow">
        <nav className="px-4 space-y-2">
          {links.map(({ name, icon: Icon, href }) => (
            <Link
              key={name}
              href={href}
              onClick={onLinkClick}
              className="flex items-center space-x-3 p-3 rounded-xl text-white/90 hover:bg-white/20 transition-all"
            >
              <Icon className="h-5 w-5" />
              <span className="font-medium">{name}</span>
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
  const { toast } = useToast();
  const isDesktop = useMediaQuery('(min-width: 768px)');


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

  if (isDesktop) {
    return (
      <div className="min-h-screen">
        <div className="fixed top-0 left-0 h-full w-72 bg-white/10 backdrop-blur-lg border-r border-white/20 shadow-2xl z-40">
           <SidebarContent onSignOut={handleSignOut} onLinkClick={() => {}} />
        </div>
        <main className="md:pl-72">
          <div className="container mx-auto p-4 sm:p-6 lg:p-8">
            {children}
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen">
      <div className="fixed top-0 left-0 w-full bg-gradient-to-r from-indigo-600/60 to-purple-700/60 backdrop-blur-md border-b border-white/20 flex justify-between items-center px-4 py-3 z-50">
        <Link href="/admin" className="text-lg font-bold text-white tracking-wide">✨ Studio Panel</Link>
        <Button variant="ghost" size="icon" onClick={() => setIsSidebarOpen(!isSidebarOpen)}>
          {isSidebarOpen ? <X className="h-6 w-6 text-white" /> : <Menu className="h-6 w-6 text-white" />}
        </Button>
      </div>

      <AnimatePresence>
        {isSidebarOpen && (
          <motion.div
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="fixed top-0 left-0 h-full w-72 bg-white/10 backdrop-blur-lg border-r border-white/20 shadow-2xl z-40"
          >
             <div className="pt-16 h-full">
                <SidebarContent onSignOut={handleSignOut} onLinkClick={() => setIsSidebarOpen(false)} />
             </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="pt-16" />

      <main className="container mx-auto p-4 sm:p-6 lg:p-8">
          {children}
      </main>
    </div>
  );
}
