'use client';

import React, { createContext, useContext, ReactNode } from 'react';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';

// Define types for our data
interface Member { id: string; [key: string]: any; }
interface Appointment { id: string; [key: string]: any; }
interface Chat { id: string; [key: string]: any; }
interface Visit { id: string; [key: string]: any; }
interface Sermon { id: string; [key: string]: any; }
interface HomeChurch { id: string; [key: string]: any; }

interface RealTimeContextType {
  members: Member[] | null;
  appointments: Appointment[] | null;
  chats: Chat[] | null;
  visits: Visit[] | null;
  sermons: Sermon[] | null;
  homeChurches: HomeChurch[] | null;
  isLoading: boolean;
  error: Error | null;
}

const RealTimeContext = createContext<RealTimeContextType | undefined>(undefined);

export function RealTimeProvider({ children }: { children: ReactNode }) {
  const firestore = useFirestore();

  // Memoize queries
  const membersQuery = useMemoFirebase(() => firestore ? query(collection(firestore, 'members'), orderBy('createdAt', 'desc')) : null, [firestore]);
  const appointmentsQuery = useMemoFirebase(() => firestore ? query(collection(firestore, 'appointments'), orderBy('createdAt', 'desc')) : null, [firestore]);
  const chatsQuery = useMemoFirebase(() => firestore ? query(collection(firestore, 'chats'), orderBy('startTime', 'desc')) : null, [firestore]);
  const visitsQuery = useMemoFirebase(() => firestore ? query(collection(firestore, 'visits'), orderBy('createdAt', 'desc')) : null, [firestore]);
  const sermonsQuery = useMemoFirebase(() => firestore ? query(collection(firestore, 'sermons'), orderBy('date', 'desc')) : null, [firestore]);
  const homeChurchesQuery = useMemoFirebase(() => firestore ? query(collection(firestore, 'homeChurches'), orderBy('createdAt', 'desc')) : null, [firestore]);

  // Fetch collections
  const { data: members, isLoading: loadingMembers, error: membersError } = useCollection<Member>(membersQuery);
  const { data: appointments, isLoading: loadingAppointments, error: appointmentsError } = useCollection<Appointment>(appointmentsQuery);
  const { data: chats, isLoading: loadingChats, error: chatsError } = useCollection<Chat>(chatsQuery);
  const { data: visits, isLoading: loadingVisits, error: visitsError } = useCollection<Visit>(visitsQuery);
  const { data: sermons, isLoading: loadingSermons, error: sermonsError } = useCollection<Sermon>(sermonsQuery);
  const { data: homeChurches, isLoading: loadingHomeChurches, error: homeChurchesError } = useCollection<HomeChurch>(homeChurchesQuery);

  const isLoading = loadingMembers || loadingAppointments || loadingChats || loadingVisits || loadingSermons || loadingHomeChurches;
  const error = membersError || appointmentsError || chatsError || visitsError || sermonsError || homeChurchesError;

  const value = {
    members,
    appointments,
    chats,
    visits,
    sermons,
    homeChurches,
    isLoading,
    error,
  };

  return <RealTimeContext.Provider value={value}>{children}</RealTimeContext.Provider>;
}

export function useRealTimeData() {
  const context = useContext(RealTimeContext);
  if (context === undefined) {
    throw new Error('useRealTimeData must be used within a RealTimeProvider');
  }
  return context;
}
