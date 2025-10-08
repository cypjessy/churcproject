'use client';

import React, { createContext, useContext, useEffect, useState, ReactNode, useCallback } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth, useFirestore, useUser } from '@/firebase';
import { signOut as firebaseSignOut, User } from 'firebase/auth';
import { collection, query, onSnapshot, DocumentData, FirestoreError, orderBy, where, Timestamp } from 'firebase/firestore';
import { useMediaQuery } from '@/hooks/use-media-query';
import ChurchLoader from '@/components/ChurchLoader';

export interface Sermon extends DocumentData {
  id: string;
  title: string;
  speaker: string;
  date: Timestamp;
  videoUrl: string;
}

export interface Event extends DocumentData {
    id: string;
    title: string;
    date: Timestamp;
    time: string;
    location: string;
}

export interface HomeChurch extends DocumentData {
  id: string;
  groupName: string;
  leaderName: string;
  location: string;
  members: { name: string; phone: string; gender: string; category: string; }[];
}

interface AdminStats {
  totalMembers: number;
  men: number;
  women: number;
  youth: number;
  kids: number;
  physicalAttendance: number;
  onlineAttendance: number;
  totalAppointments: number;
  pendingAppointments: number;
  confirmedAppointments: number;
  cancelledAppointments: number;
  rescheduledAppointments: number;
  importantAppointments: number;
  unreadChats: number;
  importantChats: number;
  unreadVisits: number;
  upcomingEvents: number;
  homeChurches: number;
  totalHomeChurchMembers: number;
  totalFamilies: number;
  totalVisits: number;
  totalVisitors: number;
}

interface AdminContextType {
  user: User | null;
  isLoading: boolean;
  isUserLoading: boolean;
  error: FirestoreError | null;
  stats: AdminStats;
  members: DocumentData[];
  chats: DocumentData[];
  homeChurches: HomeChurch[];
  appointments: DocumentData[];
  visits: DocumentData[];
  events: Event[];
  sermons: Sermon[];
  families: DocumentData[];
  signOut: () => Promise<void>;
  refetchMembers: () => Promise<void>;
  isSidebarOpen: boolean;
  setSidebarOpen: (isOpen: boolean) => void;
  toggleSidebar: () => void;
  // Sheet states
  isAddMemberSheetOpen: boolean;
  setAddMemberSheetOpen: (isOpen: boolean) => void;
  isCreateEventSheetOpen: boolean;
  setCreateEventSheetOpen: (isOpen: boolean) => void;
  isUploadSermonSheetOpen: boolean;
  setUploadSermonSheetOpen: (isOpen: boolean) => void;
  isAddHomeChurchSheetOpen: boolean;
  setAddHomeChurchSheetOpen: (isOpen: boolean) => void;
  isEditHomeChurchSheetOpen: boolean;
  setEditHomeChurchSheetOpen: (isOpen: boolean) => void;
  selectedHomeChurch: HomeChurch | null;
  setSelectedHomeChurch: (church: HomeChurch | null) => void;
  isEditSermonSheetOpen: boolean;
  setEditSermonSheetOpen: (isOpen: boolean) => void;
  selectedSermon: Sermon | null;
  setSelectedSermon: (sermon: Sermon | null) => void;
  isEditEventSheetOpen: boolean;
  setEditEventSheetOpen: (isOpen: boolean) => void;
  selectedEvent: Event | null;
  setSelectedEvent: (event: Event | null) => void;
}

const AdminContext = createContext<AdminContextType | undefined>(undefined);

const defaultStats: AdminStats = {
  totalMembers: 0,
  men: 0,
  women: 0,
  youth: 0,
  kids: 0,
  physicalAttendance: 0,
  onlineAttendance: 0,
  totalAppointments: 0,
  pendingAppointments: 0,
  confirmedAppointments: 0,
  cancelledAppointments: 0,
  rescheduledAppointments: 0,
  importantAppointments: 0,
  unreadChats: 0,
  importantChats: 0,
  unreadVisits: 0,
  upcomingEvents: 0,
  homeChurches: 0,
  totalHomeChurchMembers: 0,
  totalFamilies: 0,
  totalVisits: 0,
  totalVisitors: 0,
};

export function AdminProvider({ children }: { children: ReactNode }) {
  const auth = useAuth();
  const firestore = useFirestore();
  const { user, isUserLoading: isAuthLoading } = useUser();
  const router = useRouter();
  const pathname = usePathname();
  
  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const [isSidebarOpen, setSidebarOpen] = useState(true);
  const [stats, setStats] = useState<AdminStats>(defaultStats);
  const [isDataLoading, setIsDataLoading] = useState(true);
  const [error, setError] = useState<FirestoreError | null>(null);
  const [refetchNonce, setRefetchNonce] = useState(0);

  const [members, setMembers] = useState<DocumentData[]>([]);
  const [chats, setChats] = useState<DocumentData[]>([]);
  const [homeChurches, setHomeChurches] = useState<HomeChurch[]>([]);
  const [appointments, setAppointments] = useState<DocumentData[]>([]);
  const [visits, setVisits] = useState<DocumentData[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [sermons, setSermons] = useState<Sermon[]>([]);
  const [families, setFamilies] = useState<DocumentData[]>([]);

  // State for sheets
  const [isAddMemberSheetOpen, setAddMemberSheetOpen] = useState(false);
  const [isCreateEventSheetOpen, setCreateEventSheetOpen] = useState(false);
  const [isUploadSermonSheetOpen, setUploadSermonSheetOpen] = useState(false);
  const [isAddHomeChurchSheetOpen, setAddHomeChurchSheetOpen] = useState(false);
  const [isEditHomeChurchSheetOpen, setEditHomeChurchSheetOpen] = useState(false);
  const [selectedHomeChurch, setSelectedHomeChurch] = useState<HomeChurch | null>(null);
  const [isEditSermonSheetOpen, setEditSermonSheetOpen] = useState(false);
  const [selectedSermon, setSelectedSermon] = useState<Sermon | null>(null);
  const [isEditEventSheetOpen, setEditEventSheetOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  
  useEffect(() => {
    if (!isAuthLoading && !user && pathname.startsWith('/admin') && pathname !== '/admin/login') {
      router.push('/');
    }
  }, [user, isAuthLoading, pathname, router]);

  useEffect(() => {
    setSidebarOpen(isDesktop);
  }, [isDesktop]);

  const toggleSidebar = () => {
    setSidebarOpen(prev => !prev);
  };

  const refetchMembers = useCallback(async () => {
    setRefetchNonce(prev => prev + 1);
  }, []);
  
  useEffect(() => {
    if (!firestore || !user) {
        if(!isAuthLoading) setIsDataLoading(false);
        return;
    };

    setIsDataLoading(true);
    setError(null);

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const sevenDaysAgoTimestamp = Timestamp.fromDate(sevenDaysAgo);

    const collections = [
      { name: 'members', setState: setMembers, queryBuilder: (ref: any) => query(ref), calculateStats: (docs: DocumentData[]) => {
          setStats(prev => ({
            ...prev,
            totalMembers: docs.length,
            men: docs.filter(m => m.gender === 'male').length,
            women: docs.filter(m => m.gender === 'female').length,
            youth: docs.filter(m => m.category === 'youth').length,
            kids: docs.filter(m => m.category === 'kid').length,
            physicalAttendance: docs.filter(m => m.attendanceType === 'physical').length,
            onlineAttendance: docs.filter(m => m.attendanceType === 'online').length,
          }));
      }},
      { name: 'appointments', setState: setAppointments, queryBuilder: (ref: any) => query(ref), calculateStats: (docs: DocumentData[]) => {
          setStats(prev => ({
              ...prev, 
              totalAppointments: docs.length,
              pendingAppointments: docs.filter(d => d.status === 'pending').length,
              confirmedAppointments: docs.filter(d => d.status === 'confirmed').length,
              cancelledAppointments: docs.filter(d => d.status === 'cancelled').length,
              rescheduledAppointments: docs.filter(d => d.status === 'rescheduled').length,
              importantAppointments: docs.filter(d => d.isImportant).length,
          }));
      }},
      { name: 'chats', setState: setChats, queryBuilder: (ref: any) => query(ref, where('startTime', '>=', sevenDaysAgoTimestamp), orderBy('startTime', 'desc')), calculateStats: (docs: DocumentData[]) => {
          const activeChats = docs.filter(d => !d.archived);
          setChats(activeChats);
          setStats(prev => ({
              ...prev, 
              unreadChats: activeChats.filter(d => !d.read).length,
              importantChats: activeChats.filter(d => d.isImportant).length
          }));
      }},
      { name: 'visits', setState: setVisits, queryBuilder: (ref: any) => query(ref), calculateStats: (docs: DocumentData[]) => {
          const totalVisitors = docs.reduce((sum, visit) => sum + (visit.visitorCount || 0), 0);
          setStats(prev => ({
              ...prev,
              totalVisits: docs.length,
              unreadVisits: docs.filter(d => !d.read).length,
              totalVisitors: totalVisitors,
          }));
      }},
      { name: 'events', setState: setEvents, queryBuilder: (ref: any) => query(ref), calculateStats: (docs: DocumentData[]) => {
          const today = new Date();
          today.setHours(0,0,0,0);
          const upcoming = docs.filter(d => {
            if (!d.date) return false;
            const eventDate = d.date.toDate ? d.date.toDate() : new Date(d.date);
            return eventDate >= today;
          }).length;
          setStats(prev => ({...prev, upcomingEvents: upcoming }));
      }},
      { name: 'homeChurches', setState: setHomeChurches, queryBuilder: (ref: any) => query(ref), calculateStats: (docs: DocumentData[]) => {
          const totalMembers = docs.reduce((sum, group) => sum + (group.members?.length || 0), 0);
          setStats(prev => ({
            ...prev, 
            homeChurches: docs.length,
            totalHomeChurchMembers: totalMembers,
          }));
      }},
      { name: 'sermons', setState: setSermons, queryBuilder: (ref: any) => query(ref, orderBy('date', 'desc')), calculateStats: () => {} },
      { name: 'families', setState: setFamilies, queryBuilder: (ref: any) => query(ref), calculateStats: (docs: DocumentData[]) => setStats(prev => ({...prev, totalFamilies: docs.length})) },
    ];

    const unsubs = collections.map(({ name, setState, queryBuilder, calculateStats }) => {
      const collectionRef = collection(firestore, name);
      const q = queryBuilder(collectionRef);
      return onSnapshot(q, 
        (snapshot) => {
          const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
          if (name === 'chats') {
            calculateStats(docs); // For chats, we filter *then* set state
          } else {
            setState(docs as any);
            calculateStats(docs);
          }
        },
        (err) => {
          console.error(`Error fetching ${name}:`, err);
          setError(err);
        }
      );
    });

    const timer = setTimeout(() => setIsDataLoading(false), 1500); // Simulate loading time

    return () => {
      unsubs.forEach(unsub => unsub());
      clearTimeout(timer);
    };
  }, [firestore, user, isAuthLoading, refetchNonce, router, pathname]);

  const handleSignOut = async () => {
    if (!auth) return;
    try {
      await firebaseSignOut(auth);
      router.push('/');
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  const isLoading = isAuthLoading || (!!user && isDataLoading);

  const value: AdminContextType = {
    user,
    isLoading,
    isUserLoading: isAuthLoading,
    error,
    stats,
    members,
    chats,
    homeChurches,
    appointments,
    visits,
    events,
    sermons,
    families,
    signOut: handleSignOut,
    refetchMembers,
    isSidebarOpen,
    setSidebarOpen,
    toggleSidebar,
    // Sheets
    isAddMemberSheetOpen,
    setAddMemberSheetOpen,
    isCreateEventSheetOpen,
    setCreateEventSheetOpen,
    isUploadSermonSheetOpen,
    setUploadSermonSheetOpen,
    isAddHomeChurchSheetOpen,
    setAddHomeChurchSheetOpen,
    isEditHomeChurchSheetOpen,
    setEditHomeChurchSheetOpen,
    selectedHomeChurch,
    setSelectedHomeChurch,
    isEditSermonSheetOpen,
    setEditSermonSheetOpen,
    selectedSermon,
    setSelectedSermon,
    isEditEventSheetOpen,
    setEditEventSheetOpen,
    selectedEvent,
    setSelectedEvent,
  };
  
  if (isAuthLoading) {
    return <ChurchLoader message="Authenticating..." />;
  }

  if (!user && pathname.startsWith('/admin')) {
     return <ChurchLoader message="Redirecting..." />;
  }

  return (
    <AdminContext.Provider value={value}>
      {children}
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  const context = useContext(AdminContext);
  if (context === undefined) {
    throw new Error('useAdmin must be used within an AdminProvider');
  }
  return context;
}
