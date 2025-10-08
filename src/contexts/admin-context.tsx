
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
  totalMembers: number;
  men: number;
  women: number;
  youth: number;
  kids: number;
  physicalAttendance: number;
  onlineAttendance: number;
  upcomingEvents: number;
  homeChurches: number;
}

interface AdminContextType {
  isSidebarOpen: boolean;
  setSidebarOpen: (isOpen: boolean) => void;
  toggleSidebar: () => void;
  stats: AdminStats;
  signOut: () => void;
  user: User | null;
  isUserLoading: boolean;
  isLoading: boolean; // For data loading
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

  const stats = useMemo<AdminStats>(() => {
    const members = realTimeData.members || [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return {
      unreadChats: realTimeData.chats?.filter(chat => !chat.read).length || 0,
      pendingAppointments: realTimeData.appointments?.filter(appt => appt.status === 'pending').length || 0,
      unreadVisits: realTimeData.visits?.filter(visit => !visit.read).length || 0,
      totalMembers: members.length,
      men: members.filter(m => m.gender === 'male').length,
      women: members.filter(m => m.gender === 'female').length,
      youth: members.filter(m => m.category === 'youth').length,
      kids: members.filter(m => m.category === 'kid').length,
      physicalAttendance: members.filter(m => m.attendanceType === 'physical').length,
      onlineAttendance: members.filter(m => m.attendanceType === 'online').length,
      upcomingEvents: realTimeData.events?.filter(event => new Date(event.date) >= today).length || 0,
      homeChurches: realTimeData.homeChurches?.length || 0,
    };
  }, [realTimeData]);

  const value = {
    isSidebarOpen,
    setSidebarOpen,
    toggleSidebar,
    stats,
    signOut,
    user,
    isUserLoading,
    isLoading: realTimeData.isLoading,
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
