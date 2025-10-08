'use client';

import React, { createContext, useContext, useState, ReactNode, useEffect, useMemo, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { signOut as firebaseSignOut, User } from 'firebase/auth';
import { useAuth, useUser } from '@/firebase';
import { useMediaQuery } from '@/hooks/use-media-query';
import { useRealTimeData } from '@/contexts/realtime-context';

interface AdminStats {
  unreadChats: number;
  pendingAppointments: number;
  unreadVisits: number;
}

interface AdminContextType {
  isSidebarOpen: boolean;
  setSidebarOpen: (isOpen: boolean) => void;
  toggleSidebar: () => void;
  stats: AdminStats;
  signOut: () => void;
  user: User | null;
  isUserLoading: boolean;
}

const AdminContext = createContext<AdminContextType | undefined>(undefined);

export function AdminProvider({ children }: { children: ReactNode }) {
  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const [isSidebarOpen, setSidebarOpen] = useState(true);
  const auth = useAuth();
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const realTimeData = useRealTimeData();

  useEffect(() => {
    setSidebarOpen(isDesktop);
  }, [isDesktop]);

  const toggleSidebar = () => {
    setSidebarOpen(prev => !prev);
  };
  
  const signOut = useCallback(async () => {
    if (auth) {
      await firebaseSignOut(auth);
      router.push('/');
    }
  }, [auth, router]);

  const stats = useMemo<AdminStats>(() => ({
    unreadChats: realTimeData.chats?.filter(chat => !chat.read).length || 0,
    pendingAppointments: realTimeData.appointments?.filter(appt => appt.status === 'pending').length || 0,
    unreadVisits: realTimeData.visits?.filter(visit => !visit.read).length || 0,
  }), [realTimeData]);

  const value = {
    isSidebarOpen,
    setSidebarOpen,
    toggleSidebar,
    stats,
    signOut,
    user,
    isUserLoading,
  };

  return <AdminContext.Provider value={value}>{children}</AdminContext.Provider>;
}

export function useAdmin() {
  const context = useContext(AdminContext);
  if (context === undefined) {
    throw new Error('useAdmin must be used within an AdminProvider');
  }
  return context;
}
