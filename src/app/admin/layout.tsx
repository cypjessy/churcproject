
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

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const auth = useAuth();
  const { toast } = useToast();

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

  const links = [
    { name: "Dashboard", icon: Home, href: "/admin" },
    { name: "Appointments", icon: Briefcase, href: "/admin/appointments" },
    { name: "Visits", icon: PersonStanding, href: "/admin/visits" },
    { name: "Events", icon: Calendar, href: "/admin/events" },
    { name: "Members", icon: Users, href: "/admin/members" },
    { name: "Chats", icon: MessageSquare, href: "/admin" }, // Assuming chats are on dashboard
    { name: "Main Site", icon: Home, href: "/" },
  ];

  if (isUserLoading) {
    return (
        <div className="flex items-center justify-center min-h-screen">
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
    <div className="relative min-h-screen">
      {/* Top Bar (Mobile + Desktop) */}
      <div className="fixed top-0 left-0 w-full bg-gradient-to-r from-indigo-600/60 to-purple-700/60 backdrop-blur-md border-b border-white/20 flex justify-between items-center px-4 py-3 z-50">
        <Link href="/admin" className="text-lg font-bold text-white tracking-wide">✨ Studio Panel</Link>
        <Button variant="ghost" size="icon" onClick={() => setIsOpen(!isOpen)}>
          {isOpen ? <X className="h-6 w-6 text-white" /> : <Menu className="h-6 w-6 text-white" />}
        </Button>
      </div>

      {/* Sidebar Drawer */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "spring", stiffness: 120, damping: 20 }}
            className="fixed top-0 left-0 h-full w-72 bg-white/10 backdrop-blur-lg border-r border-white/20 shadow-2xl z-40"
          >
            <div className="flex flex-col h-full p-6 space-y-8">
              <div className="flex justify-between items-center pt-16">
                <h2 className="text-xl font-bold text-white">Menu</h2>
                <Button variant="ghost" size="icon" onClick={() => setIsOpen(false)}>
                  <X className="h-5 w-5 text-white" />
                </Button>
              </div>

              <nav className="flex flex-col space-y-2">
                {links.map(({ name, icon: Icon, href }) => (
                  <Link
                    key={name}
                    href={href}
                    onClick={() => setIsOpen(false)}
                    className="flex items-center space-x-3 p-3 rounded-xl text-white/90 hover:bg-white/20 transition-all"
                  >
                    <Icon className="h-5 w-5" />
                    <span className="font-medium">{name}</span>
                  </Link>
                ))}
              </nav>

              <div className="mt-auto">
                <button onClick={handleSignOut} className="flex w-full items-center space-x-3 p-3 rounded-xl text-red-400 hover:bg-red-500/20 transition-all">
                  <LogOut className="h-5 w-5" />
                  <span className="font-medium">Logout</span>
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Spacer for fixed top bar */}
      <div className="pt-16" />

      {/* Main Content */}
      <main className="container mx-auto p-4 sm:p-6 lg:p-8">
          {children}
      </main>
    </div>
  );
}
