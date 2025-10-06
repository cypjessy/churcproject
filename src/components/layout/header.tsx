'use client';

import * as React from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { NAV_LINKS } from '@/lib/placeholder-data';
import { FaCross } from 'react-icons/fa';
import { Menu, X, LogOut } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { useUser, useAuth } from '@/firebase';
import { AdminLoginDialog } from '@/components/admin-login-dialog';
import { signOut } from 'firebase/auth';
import { useRouter } from 'next/navigation';


export function Header() {
  const [isOpen, setIsOpen] = React.useState(false);
  const [scrolled, setScrolled] = React.useState(false);
  const { user } = useUser();
  const auth = useAuth();
  const router = useRouter();
  const [isLoginDialogOpen, setIsLoginDialogOpen] = React.useState(false);

  React.useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleAdminClick = (e: React.MouseEvent) => {
    if (!user) {
      e.preventDefault();
      setIsLoginDialogOpen(true);
    }
    setIsOpen(false);
  };

  const handleSignOut = async () => {
    if (!auth) return;
    await signOut(auth);
    setIsOpen(false);
    router.push('/');
  };

  const mainSiteLinks = [
      ...NAV_LINKS,
      { href: '/register', label: 'Register' },
      { href: '#giving', label: 'Give' },
  ];

  return (
    <>
      <AdminLoginDialog open={isLoginDialogOpen} onOpenChange={setIsLoginDialogOpen} />
      <header
        className={cn(
          'fixed w-full top-0 z-50 transition-all duration-300',
          scrolled ? 'bg-gradient-to-r from-indigo-600/60 to-purple-700/60 backdrop-blur-md border-b border-white/20' : 'bg-transparent border-b-transparent'
        )}
      >
        <div className="container mx-auto px-6 py-3">
          <div className="flex items-center justify-between">
             <Link href="#home" className="text-lg font-bold text-white tracking-wide flex items-center gap-2">
                <FaCross />
                <span>Dr Mark Keitany</span>
             </Link>
            <Button variant="ghost" size="icon" onClick={() => setIsOpen(!isOpen)}>
              {isOpen ? <X className="h-6 w-6 text-white" /> : <Menu className="h-6 w-6 text-white" />}
            </Button>
          </div>
        </div>
      </header>

       {/* Sidebar Drawer */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 120, damping: 20 }}
            className="fixed top-0 right-0 h-full w-72 bg-white/10 backdrop-blur-lg border-l border-white/20 shadow-2xl z-40"
          >
            <div className="flex flex-col h-full p-6 space-y-8">
              <div className="flex justify-between items-center pt-16">
                <h2 className="text-xl font-bold text-white">Menu</h2>
                <Button variant="ghost" size="icon" onClick={() => setIsOpen(false)}>
                  <X className="h-5 w-5 text-white" />
                </Button>
              </div>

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
                 <Link
                    href="/admin"
                    onClick={handleAdminClick}
                    className="flex items-center space-x-3 p-3 rounded-xl text-white/90 hover:bg-white/20 transition-all"
                  >
                    <span>Admin Panel</span>
                  </Link>
              </nav>

              <div className="mt-auto">
                {user && (
                    <button onClick={handleSignOut} className="flex w-full items-center space-x-3 p-3 rounded-xl text-red-400 hover:bg-red-500/20 transition-all">
                      <LogOut className="h-5 w-5" />
                      <span className="font-medium">Logout</span>
                    </button>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}