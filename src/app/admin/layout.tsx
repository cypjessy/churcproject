
'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, Bell } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useUser, useAuth } from '@/firebase';
import { usePathname, useRouter } from 'next/navigation';
import { signOut } from 'firebase/auth';
import { useToast } from '@/hooks/use-toast';
import { PopupNotification } from '@/components/PopupNotification';
import { useAdminNotifications } from '@/hooks/use-admin-notifications';
import { SidebarProvider, useSidebar } from '@/context/AdminSidebarContext';
import { AdminSidebar } from '@/components/layout/AdminSidebar';
import { useMediaQuery } from '@/hooks/use-media-query';

function AdminLayoutContent({ children }: { children: React.ReactNode }) {
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const auth = useAuth();
  const { toast } = useToast();
  const { notification, closeNotification } = useAdminNotifications();
  const pathname = usePathname();
  const { isOpen, toggle, close: closeSidebar } = useSidebar();
  const isDesktop = useMediaQuery('(min-width: 1024px)');

  useEffect(() => {
    if (isDesktop) {
      closeSidebar();
    }
  }, [isDesktop, closeSidebar]);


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

       {/* Sidebar Drawer for Mobile */}
      <AnimatePresence>
        {isOpen && !isDesktop && (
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
      
      {/* Permanent Sidebar for Desktop */}
      <div className="hidden lg:block w-64 flex-shrink-0">
          <AdminSidebar onSignOut={handleSignOut} />
      </div>


      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="flex justify-between items-center p-4 bg-white dark:bg-gray-800 border-b dark:border-gray-700 shadow-sm">
          <div className="flex items-center">
             <Button variant="ghost" size="icon" onClick={toggle} className="lg:hidden">
                <Menu className="h-6 w-6" />
             </Button>
            <h2 className="ml-4 text-xl font-semibold text-gray-800 dark:text-white capitalize">
              {pathname.split('/').pop()?.replace(/-/g, ' ') || 'Dashboard'}
            </h2>
          </div>
          
          <div className="flex items-center gap-4">
             <Button variant="ghost" size="icon" className="relative">
                <Bell className="h-6 w-6" />
             </Button>
             <Button variant="outline" size="sm" onClick={handleSignOut}>
                Logout
             </Button>
          </div>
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
