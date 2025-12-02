
'use client';

import * as React from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { X, LogOut, CalendarCheck, Shield, BookOpen, Camera, DownloadCloud } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { ScrollArea } from '@/components/ui/scroll-area';
import { User } from 'firebase/auth';

interface MainSidebarProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  user: User | null;
  onAdminClick: (e: React.MouseEvent) => void;
  onSignOut: () => void;
  onBookAppointmentClick: (e: React.MouseEvent) => void;
}

const mainSiteLinks = [
  { href: '/register', label: 'Register' },
  { href: '/home-church-registration', label: 'Home Church Registration' },
  { href: 'https://drive.google.com/drive/folders/1fsoSuHJXyhF-a5L6G5y8Q1daGJx2-1DV?usp=drive_link', label: 'Photo Gallery', isExternal: true, icon: Camera },
  { href: 'https://drmarkkblg.blogspot.com/', label: 'Blog', isExternal: true, icon: BookOpen },
];

export function MainSidebar({ 
    isOpen, 
    setIsOpen, 
    user, 
    onAdminClick, 
    onSignOut, 
    onBookAppointmentClick 
}: MainSidebarProps) {
  const [installPrompt, setInstallPrompt] = React.useState<any>(null);

  React.useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!installPrompt) {
      return;
    }
    installPrompt.prompt();
    const { outcome } = await installPrompt.userChoice;
    if (outcome === 'accepted') {
      console.log('User accepted the A2HS prompt');
    } else {
      console.log('User dismissed the A2HS prompt');
    }
    setInstallPrompt(null); // The prompt can only be used once
    setIsOpen(false);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 bg-black/70 z-30"
          />
          <motion.div
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="fixed top-0 left-0 h-full w-80 bg-slate-900/90 backdrop-blur-xl border-r border-white/10 shadow-2xl z-40"
          >
            <div className="flex flex-col h-full p-6">
              <div className="flex justify-between items-center mb-8 flex-shrink-0">
                <h2 className="text-xl font-bold text-white">Navigation</h2>
                <Button variant="ghost" size="icon" onClick={() => setIsOpen(false)}>
                  <X className="h-5 w-5 text-white" />
                </Button>
              </div>

              <ScrollArea className="flex-grow">
                <nav className="flex flex-col space-y-2">
                  <a href="#" onClick={onBookAppointmentClick} className="flex items-center space-x-3 p-3 rounded-lg text-white/90 bg-primary/10 hover:bg-primary/20 transition-all font-medium">
                      <CalendarCheck className="h-5 w-5 text-primary" />
                      <span>Book an Appointment</span>
                  </a>
                  {mainSiteLinks.map(({ label, href, isExternal, icon: Icon }) => (
                    <Link
                      key={label}
                      href={href}
                      target={isExternal ? '_blank' : '_self'}
                      rel={isExternal ? 'noopener noreferrer' : ''}
                      onClick={() => setIsOpen(false)}
                      className="flex items-center space-x-3 p-3 rounded-lg text-slate-300 hover:bg-white/10 hover:text-white transition-all"
                    >
                      {Icon && <Icon className="h-5 w-5" />}
                      <span>{label}</span>
                    </Link>
                  ))}
                  <a
                      href="#"
                      onClick={onAdminClick}
                      className="flex items-center space-x-3 p-3 rounded-lg text-slate-300 hover:bg-white/10 hover:text-white transition-all"
                    >
                      <Shield className="h-5 w-5" />
                      <span>Admin Panel</span>
                    </a>
                </nav>
              </ScrollArea>

              <div className="mt-auto flex-shrink-0 pt-6 border-t border-white/10 space-y-2">
                {installPrompt && (
                   <button onClick={handleInstallClick} className="flex w-full items-center space-x-3 p-3 rounded-lg text-yellow-300 bg-yellow-500/10 hover:bg-yellow-500/20 transition-all">
                      <DownloadCloud className="h-5 w-5" />
                      <span className="font-medium">Download App</span>
                    </button>
                )}
                {user && (
                    <button onClick={onSignOut} className="flex w-full items-center space-x-3 p-3 rounded-lg text-red-400 hover:bg-red-500/20 transition-all">
                      <LogOut className="h-5 w-5" />
                      <span className="font-medium">Sign Out</span>
                    </button>
                )}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
