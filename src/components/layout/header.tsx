'use client';

import * as React from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Church, Menu, X, LogOut, CalendarCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { useUser, useAuth } from '@/firebase';
import { signOut } from 'firebase/auth';
import { useRouter } from 'next/navigation';
import { ScrollArea } from '@/components/ui/scroll-area';
import { AdminLoginDialog } from '@/components/admin/admin-login-dialog';

interface HeaderProps {
  onBookAppointmentClick: () => void;
}

export function Header({ onBookAppointmentClick }: HeaderProps) {
  const [isOpen, setIsOpen] = React.useState(false);
  const [isLoginDialogOpen, setLoginDialogOpen] = React.useState(false);
  const { user } = useUser();
  const auth = useAuth();
  const router = useRouter();

  const handleAdminClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (user) {
      router.push('/admin');
    } else {
      setLoginDialogOpen(true);
    }
    setIsOpen(false);
  };

  const handleSignOut = async () => {
    if (!auth) return;
    await signOut(auth);
    setIsOpen(false);
    router.push('/');
  };
  
  const handleBookAppointmentClick = (e: React.MouseEvent) => {
      e.preventDefault();
      onBookAppointmentClick();
      setIsOpen(false);
  }

  const mainSiteLinks = [
      { href: '/register', label: 'Register' },
      { href: '/home-church-registration', label: 'Home Church Registration' },
  ];

  return (
    <>
      <AdminLoginDialog
        open={isLoginDialogOpen}
        onOpenChange={setLoginDialogOpen}
      />
      <header
        className={cn(
          'fixed w-full top-0 z-50 transition-all duration-300 bg-transparent border-b-transparent'
        )}
      >
        <div className="container mx-auto px-6 py-3">
          <div className="flex items-center justify-between">
             <Link href="#home" className="text-lg font-bold text-white tracking-wide flex items-center gap-2">
                <Church />
                <span>Dr Mark Keitany</span>
             </Link>
            <Button variant="ghost" size="icon" onClick={() => setIsOpen(!isOpen)}>
              {isOpen ? <X className="h-6 w-6 text-white" /> : <Menu className="h-6 w-6 text-white" />}
            </Button>
          </div>
        </div>
      </header>

       {/* Floating Sidebar */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 bg-black/60 z-30"
            />
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 120, damping: 20 }}
              className="fixed top-0 left-0 h-full w-80 bg-slate-900/80 backdrop-blur-lg border-r border-white/20 shadow-2xl z-40"
            >
              <div className="flex flex-col h-full p-6">
                <div className="flex justify-between items-center mb-8 flex-shrink-0">
                  <h2 className="text-xl font-bold text-white">Tools</h2>
                  <Button variant="ghost" size="icon" onClick={() => setIsOpen(false)}>
                    <X className="h-5 w-5 text-white" />
                  </Button>
                </div>

                <ScrollArea className="flex-grow">
                  <nav className="flex flex-col space-y-2">
                    {mainSiteLinks.map(({ label, href }) => (
                      <Link
                        key={label}
                        href={href}
                        onClick={() => setIsOpen(false)}
                        className="flex items-center space-x-3 p-3 rounded-xl text-white/90 hover:bg-white/20 transition-all"
                      >
                        <span>{label}</span>
                      </Link>
                    ))}
                    <a href="#" onClick={handleBookAppointmentClick} className="flex items-center space-x-3 p-3 rounded-xl text-white/90 hover:bg-white/20 transition-all">
                        <CalendarCheck className="h-5 w-5" />
                        <span>Book Appointment</span>
                    </a>
                    <a
                        href="#"
                        onClick={handleAdminClick}
                        className="flex items-center space-x-3 p-3 rounded-xl text-white/90 hover:bg-white/20 transition-all"
                      >
                        <span>Admin Panel</span>
                      </a>
                  </nav>
                </ScrollArea>

                <div className="mt-auto flex-shrink-0 pt-4">
                  {user && (
                      <button onClick={handleSignOut} className="flex w-full items-center space-x-3 p-3 rounded-xl text-red-400 hover:bg-red-500/20 transition-all">
                        <LogOut className="h-5 w-5" />
                        <span className="font-medium">Logout</span>
                      </button>
                  )}
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
