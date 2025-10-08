
'use client';

import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth, useFirestore, useUser } from '@/firebase';
import { signOut as firebaseSignOut, User } from 'firebase/auth';
import { collection, query, where, onSnapshot, DocumentData } from 'firebase/firestore';
import { useMediaQuery } from '@/hooks/use-media-query';
import { Loader2 } from 'lucide-react';

interface AdminStats {
  totalMembers: number;
  men: number;
  women: number;
  youth: number;
  kids: number;
  physicalAttendance: number;
  onlineAttendance: number;
  pendingAppointments: number;
  unreadChats: number;
  unreadVisits: number;
  upcomingEvents: number;
  homeChurches: number;
}

interface AdminContextType {
  user: User | null;
  isLoading: boolean;
  isUserLoading: boolean;
  stats: AdminStats;
  members: DocumentData[];
  chats: DocumentData[];
  homeChurches: DocumentData[];
  appointments: DocumentData[];
  visits: DocumentData[];
  events: DocumentData[];
  sermons: DocumentData[];
  signOut: () => Promise<void>;
  isSidebarOpen: boolean;
  setSidebarOpen: (isOpen: boolean) => void;
  toggleSidebar: () => void;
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
  pendingAppointments: 0,
  unreadChats: 0,
  unreadVisits: 0,
  upcomingEvents: 0,
  homeChurches: 0,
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

  // Add state for raw data
  const [members, setMembers] = useState<DocumentData[]>([]);
  const [chats, setChats] = useState<DocumentData[]>([]);
  const [homeChurches, setHomeChurches] = useState<DocumentData[]>([]);
  const [appointments, setAppointments] = useState<DocumentData[]>([]);
  const [visits, setVisits] = useState<DocumentData[]>([]);
  const [events, setEvents] = useState<DocumentData[]>([]);
  const [sermons, setSermons] = useState<DocumentData[]>([]);
  
  // Auth state listener for redirection
  useEffect(() => {
    if (!isAuthLoading && !user && pathname !== '/admin/login') {
      router.push('/admin/login');
    }
  }, [user, isAuthLoading, pathname, router]);

  useEffect(() => {
    setSidebarOpen(isDesktop);
  }, [isDesktop]);

  const toggleSidebar = () => {
    setSidebarOpen(prev => !prev);
  };
  
  // Real-time stats listener
  useEffect(() => {
    if (!firestore || !user) {
        if(!isAuthLoading) setIsDataLoading(false);
        return;
    };

    setIsDataLoading(true);

    const membersQuery = query(collection(firestore, 'members'));
    const appointmentsQuery = query(collection(firestore, 'appointments'));
    const chatsQuery = query(collection(firestore, 'chats'));
    const visitsQuery = query(collection(firestore, 'visits'));
    const eventsQuery = query(collection(firestore, 'events'));
    const homeChurchesQuery = query(collection(firestore, 'homeChurches'));
    const sermonsQuery = query(collection(firestore, 'sermons'));


    const unsubMembers = onSnapshot(membersQuery, snapshot => {
      const memberDocs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setMembers(memberDocs); // Store raw member data
      setStats(prev => ({
        ...prev,
        totalMembers: memberDocs.length,
        men: memberDocs.filter(m => m.gender === 'male').length,
        women: memberDocs.filter(m => m.gender === 'female').length,
        youth: memberDocs.filter(m => m.category === 'youth').length,
        kids: memberDocs.filter(m => m.category === 'kid').length,
        physicalAttendance: memberDocs.filter(m => m.attendanceType === 'physical').length,
        onlineAttendance: memberDocs.filter(m => m.attendanceType === 'online').length,
      }));
    });

    const unsubAppointments = onSnapshot(appointmentsQuery, snapshot => {
        const appointmentDocs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setAppointments(appointmentDocs);
        const pending = appointmentDocs.filter(doc => doc.status === 'pending').length;
        setStats(prev => ({ ...prev, pendingAppointments: pending }));
    });
    
    const unsubChats = onSnapshot(chatsQuery, snapshot => {
        const chatDocs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setChats(chatDocs); // Store raw chat data
        const unread = chatDocs.filter(doc => !doc.read).length;
        setStats(prev => ({ ...prev, unreadChats: unread }));
    });

    const unsubVisits = onSnapshot(visitsQuery, snapshot => {
        const visitDocs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setVisits(visitDocs);
        const unread = visitDocs.filter(doc => !doc.read).length;
        setStats(prev => ({ ...prev, unreadVisits: unread }));
    });

    const unsubEvents = onSnapshot(eventsQuery, snapshot => {
        const eventDocs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setEvents(eventDocs);
        const today = new Date();
        today.setHours(0,0,0,0);
        const upcoming = eventDocs.filter(doc => new Date(doc.date) >= today).length;
        setStats(prev => ({ ...prev, upcomingEvents: upcoming }));
    });

    const unsubHomeChurches = onSnapshot(homeChurchesQuery, snapshot => {
        const homeChurchDocs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setHomeChurches(homeChurchDocs);
        setStats(prev => ({...prev, homeChurches: snapshot.size}));
    });

    const unsubSermons = onSnapshot(sermonsQuery, snapshot => {
        const sermonDocs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setSermons(sermonDocs);
    });

    // Mark data as loaded once all initial snapshots are likely processed
    Promise.all([
        new Promise(res => onSnapshot(membersQuery, res)),
        new Promise(res => onSnapshot(appointmentsQuery, res)),
        new Promise(res => onSnapshot(chatsQuery, res)),
        new Promise(res => onSnapshot(visitsQuery, res)),
        new Promise(res => onSnapshot(eventsQuery, res)),
        new Promise(res => onSnapshot(homeChurchesQuery, res)),
        new Promise(res => onSnapshot(sermonsQuery, res)),
    ]).then(() => setIsDataLoading(false));


    return () => {
      unsubMembers();
      unsubAppointments();
      unsubChats();
      unsubVisits();
      unsubEvents();
      unsubHomeChurches();
      unsubSermons();
    };
  }, [firestore, user, isAuthLoading]);

  const handleSignOut = async () => {
    if (!auth) return;
    try {
      await firebaseSignOut(auth);
      router.push('/admin/login');
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  const isLoading = isAuthLoading || (!!user && isDataLoading);
  const isUserLoading = isAuthLoading;

  const value = {
    user,
    isLoading,
    isUserLoading,
    stats,
    members,
    chats,
    homeChurches,
    appointments,
    visits,
    events,
    sermons,
    signOut: handleSignOut,
    isSidebarOpen,
    setSidebarOpen,
    toggleSidebar,
  };
  
  if (!user && pathname.startsWith('/admin') && pathname !== '/admin/login') {
    return (
         <div className="min-h-screen flex items-center justify-center bg-slate-100 dark:bg-slate-950">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
    )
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
