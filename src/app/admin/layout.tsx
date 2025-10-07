
'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, Bell } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useUser, useAuth } from '@/firebase';
import { usePathname, useRouter } from 'next/navigation';
import { signOut } from 'firebase/auth';
import { useToast } from '@/hooks/use-toast';
import { useMediaQuery } from '@/hooks/use-media-query';
import { PopupNotification } from '@/components/PopupNotification';
import { useAdminNotifications } from '@/hooks/use-admin-notifications';
import { SidebarProvider, useSidebar } from '@/context/AdminSidebarContext';
import { AdminSidebar } from '@/components/layout/AdminSidebar';

function AdminLayoutContent({ children }: { children: React.ReactNode }) {
  const { isOpen, toggle, close } = useSidebar();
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

      {/* Mobile Sidebar */}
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
                <AdminSidebar onSignOut={handleSignOut} />
              </motion.div>
            </>
          )}
        </AnimatePresence>
      )}

      {/* Desktop Sidebar */}
      {isDesktop && (
        <div className="w-64 h-full flex-shrink-0">
          <AdminSidebar onSignOut={handleSignOut} />
        </div>
      )}

      {/* Main Content */}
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

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider>
      <AdminLayoutContent>{children}</AdminLayoutContent>
    </SidebarProvider>
  );
}
