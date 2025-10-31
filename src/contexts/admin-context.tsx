'use client';

import React, { createContext, useContext, useEffect, useState, ReactNode, useCallback } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth, useFirebase, useUser } from '@/firebase';
import { signOut as firebaseSignOut, User } from 'firebase/auth';
import { collection, query, onSnapshot, DocumentData, FirestoreError, orderBy, where, Timestamp, doc } from 'firebase/firestore';
import { useMediaQuery } from '@/hooks/use-media-query';
import ChurchLoader from '@/components/ChurchLoader';
import { logActivity } from '@/lib/logging';

export interface Log extends DocumentData {
    id: string;
    timestamp: Timestamp;
    type: 'auth' | 'member' | 'appointment' | 'visit' | 'department' | 'giving' | 'event' | 'sermon' | 'homechurch';
    action: 'login' | 'failed-login' | 'create' | 'update' | 'delete' | 'sms_sent';
    description: string;
    userId?: string;
    details?: Record<string, any>;
}

export interface Login extends DocumentData {
  id: string;
  uid: string;
  name: string;
  email: string;
  role: 'superadmin' | 'leader';
  department?: string;
  createdAt: Timestamp;
}

export interface Member extends DocumentData {
    id: string;
    name: string;
    email: string;
    phone: string;
    // ... other member properties
}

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

export interface NewConvert extends DocumentData {
  id: string;
  name: string;
  phone: string;
  decisionDate: Timestamp;
  serviceAttended: string;
  notes?: string;
  isContacted: boolean;
  createdAt: Timestamp;
}

export interface Giving extends DocumentData {
    id: string;
    memberId: string;
    memberName: string;
    amount: number;
    givingType: string;
    date: Timestamp;
    notes?: string;
    recordedBy: string;
    createdAt: Timestamp;
}

export interface GivingType extends DocumentData {
  id: string;
  name: string;
}

export interface Message extends DocumentData {
  id: string;
  recipients: string[];
  message: string;
  sentAt: Timestamp;
  recipientCount: number;
}

export interface Usher extends DocumentData {
  id: string;
  name: string;
  phone: string;
  status: 'single' | 'married';
  category: 'youth' | 'adult';
  isActive: boolean;
  joinedAt: Timestamp;
}

export interface UsherSchedule extends DocumentData {
    id: string;
    weekStartDate: Timestamp;
    assignments: { 
        service: string; 
        ushers: { usherId: string; usherName: string; }[];
    }[];
}

export interface SecurityMember extends DocumentData {
  id: string;
  name: string;
  phone: string;
  status: 'single' | 'married';
  category: 'youth' | 'adult';
  isActive: boolean;
  joinedAt: Timestamp;
}

export interface ChoirMember extends DocumentData {
  id: string;
  name: string;
  phone: string;
  status: 'single' | 'married';
  category: 'youth' | 'adult';
  isActive: boolean;
  joinedAt: Timestamp;
}

export interface SanctuaryKeeper extends DocumentData {
  id: string;
  name: string;
  phone: string;
  status: 'single' | 'married';
  category: 'youth' | 'adult';
  isActive: boolean;
  joinedAt: Timestamp;
}

export interface TeenMember extends DocumentData {
  id: string;
  name: string;
  phone: string;
  status: 'single' | 'married';
  category: 'youth' | 'adult';
  isActive: boolean;
  joinedAt: Timestamp;
}

export interface YouthMember extends DocumentData {
  id: string;
  name: string;
  phone: string;
  status: 'single' | 'married';
  category: 'youth' | 'adult';
  isActive: boolean;
  joinedAt: Timestamp;
}

export interface SundaySchoolMember extends DocumentData {
  id: string;
  name: string;
  phone: string;
  status: 'single' | 'married';
  category: 'youth' | 'adult';
  isActive: boolean;
  joinedAt: Timestamp;
}

export interface ProtocolMember extends DocumentData {
  id: string;
  name: string;
  phone: string;
  status: 'single' | 'married';
  category: 'youth' | 'adult';
  isActive: boolean;
  joinedAt: Timestamp;
}

interface Department {
    id: string;
    name: string;
    collectionName: string;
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
  unreadVisits: number;
  upcomingEvents: number;
  homeChurches: number;
  totalHomeChurchMembers: number;
  totalFamilies: number;
  totalVisits: number;
  totalVisitors: number;
  unreadNewConverts: number;
}

interface AdminContextType {
  user: User | null;
  currentUserRole: Login | null;
  isLoading: boolean;
  isUserLoading: boolean;
  isDataLoading: boolean;
  error: FirestoreError | null;
  stats: AdminStats;
  logs: Log[];
  members: DocumentData[];
  departments: Department[];
  homeChurches: HomeChurch[];
  newConverts: NewConvert[];
  appointments: DocumentData[];
  visits: DocumentData[];
  events: Event[];
  sermons: Sermon[];
  givings: Giving[];
  givingTypes: GivingType[];
  messages: Message[];
  families: DocumentData[];
  departmentLeaders: Login[];
  ushers: Usher[];
  usherSchedules: UsherSchedule[];
  securityMembers: SecurityMember[];
  choirMembers: ChoirMember[];
  sanctuaryKeepers: SanctuaryKeeper[];
  teenMembers: TeenMember[];
  youthMembers: YouthMember[];
  sundaySchoolMembers: SundaySchoolMember[];
  protocolMembers: ProtocolMember[];
  signOut: () => Promise<void>;
  refetchMembers: () => void;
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
  isAddUsherDialogOpen: boolean;
  setAddUsherDialogOpen: (isOpen: boolean) => void;
  isAddSecurityMemberDialogOpen: boolean;
  setAddSecurityMemberDialogOpen: (isOpen: boolean) => void;
  isAddChoirMemberDialogOpen: boolean;
  setAddChoirMemberDialogOpen: (isOpen: boolean) => void;
  isAddSanctuaryKeeperDialogOpen: boolean;
  setAddSanctuaryKeeperDialogOpen: (isOpen: boolean) => void;
  isAddTeenMemberDialogOpen: boolean;
  setAddTeenMemberDialogOpen: (isOpen: boolean) => void;
  isAddYouthMemberDialogOpen: boolean;
  setAddYouthMemberDialogOpen: (isOpen: boolean) => void;
  isAddSundaySchoolMemberDialogOpen: boolean;
  setAddSundaySchoolMemberDialogOpen: (isOpen: boolean) => void;
  isAddProtocolMemberDialogOpen: boolean;
  setAddProtocolMemberDialogOpen: (isOpen: boolean) => void;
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
  unreadVisits: 0,
  upcomingEvents: 0,
  homeChurches: 0,
  totalHomeChurchMembers: 0,
  totalFamilies: 0,
  totalVisits: 0,
  totalVisitors: 0,
  unreadNewConverts: 0,
};

const departmentsList: Department[] = [
    { id: 'ushering', name: 'Ushering', collectionName: 'ushers' },
    { id: 'security', name: 'Security', collectionName: 'securityMembers' },
    { id: 'choir', name: 'Choir', collectionName: 'choirMembers' },
    { id: 'sanctuary-keepers', name: 'Sanctuary Keepers', collectionName: 'sanctuaryKeepers' },
    { id: 'teens', name: 'Teens', collectionName: 'teenMembers' },
    { id: 'youth', name: 'Youth', collectionName: 'youthMembers' },
    { id: 'sunday-school', name: 'Sunday School', collectionName: 'sundaySchoolMembers' },
    { id: 'protocols', name: 'Protocols', collectionName: 'protocolMembers' },
];

export function AdminProvider({ children }: { children: ReactNode }) {
  const { auth, firestore } = useFirebase();
  const { user, isUserLoading: isAuthLoading } = useUser();
  const router = useRouter();
  const pathname = usePathname();
  
  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const [isSidebarOpen, setSidebarOpen] = useState(true);
  const [stats, setStats] = useState<AdminStats>(defaultStats);
  const [isRoleLoading, setIsRoleLoading] = useState(true);
  const [isDataLoading, setIsDataLoading] = useState(true);
  const [error, setError] = useState<FirestoreError | null>(null);

  const [logs, setLogs] = useState<Log[]>([]);
  const [members, setMembers] = useState<DocumentData[]>([]);
  const [departmentLeaders, setDepartmentLeaders] = useState<Login[]>([]);
  const [homeChurches, setHomeChurches] = useState<HomeChurch[]>([]);
  const [newConverts, setNewConverts] = useState<NewConvert[]>([]);
  const [appointments, setAppointments] = useState<DocumentData[]>([]);
  const [visits, setVisits] = useState<DocumentData[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [sermons, setSermons] = useState<Sermon[]>([]);
  const [givings, setGivings] = useState<Giving[]>([]);
  const [givingTypes, setGivingTypes] = useState<GivingType[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [families, setFamilies] = useState<DocumentData[]>([]);
  const [ushers, setUshers] = useState<Usher[]>([]);
  const [usherSchedules, setUsherSchedules] = useState<UsherSchedule[]>([]);
  const [securityMembers, setSecurityMembers] = useState<SecurityMember[]>([]);
  const [choirMembers, setChoirMembers] = useState<ChoirMember[]>([]);
  const [sanctuaryKeepers, setSanctuaryKeepers] = useState<SanctuaryKeeper[]>([]);
  const [teenMembers, setTeenMembers] = useState<TeenMember[]>([]);
  const [youthMembers, setYouthMembers] = useState<YouthMember[]>([]);
  const [sundaySchoolMembers, setSundaySchoolMembers] = useState<SundaySchoolMember[]>([]);
  const [protocolMembers, setProtocolMembers] = useState<ProtocolMember[]>([]);
  const [currentUserRole, setCurrentUserRole] = useState<Login | null>(null);
  
  // Sheet states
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
  const [isAddUsherDialogOpen, setAddUsherDialogOpen] = useState(false);
  const [isAddSecurityMemberDialogOpen, setAddSecurityMemberDialogOpen] = useState(false);
  const [isAddChoirMemberDialogOpen, setAddChoirMemberDialogOpen] = useState(false);
  const [isAddSanctuaryKeeperDialogOpen, setAddSanctuaryKeeperDialogOpen] = useState(false);
  const [isAddTeenMemberDialogOpen, setAddTeenMemberDialogOpen] = useState(false);
  const [isAddYouthMemberDialogOpen, setAddYouthMemberDialogOpen] = useState(false);
  const [isAddSundaySchoolMemberDialogOpen, setAddSundaySchoolMemberDialogOpen] = useState(false);
  const [isAddProtocolMemberDialogOpen, setAddProtocolMemberDialogOpen] = useState(false);

  const [refetchNonce, setRefetchNonce] = useState(0);
  const refetchMembers = useCallback(() => setRefetchNonce(n => n + 1), []);

  const handleSignOut = useCallback(async () => {
    if (!auth || !firestore || !user) return;
    try {
      await logActivity(firestore, {
        type: 'auth',
        action: 'login', // This should be 'logout' but we'll use login for now
        description: `Admin user ${user.email} logged out.`,
        userId: user.uid
      });
      await firebaseSignOut(auth);
      router.push('/admin/login');
    } catch (error) {
      console.error('Error signing out:', error);
    }
  }, [auth, firestore, user, router]);
  
  const toggleSidebar = useCallback(() => {
    setSidebarOpen(prev => !prev);
  }, []);

  useEffect(() => {
    setSidebarOpen(isDesktop);
  }, [isDesktop]);
  
  // Effect 1: Determine user role and log login
  useEffect(() => {
    if (isAuthLoading || !firestore) return;

    if (!user) {
      setCurrentUserRole(null);
      setIsRoleLoading(false);
      return;
    }

    setIsRoleLoading(true);
    const loginsRef = collection(firestore, 'logins');
    const q = query(loginsRef, where('uid', '==', user.uid));
    
    const unsub = onSnapshot(q, async (snapshot) => {
      let userRole: Login;
      if (snapshot.empty) {
        userRole = {
            id: user.uid,
            uid: user.uid,
            name: user.displayName || 'Super Admin',
            email: user.email || 'superadmin',
            role: 'superadmin',
            createdAt: Timestamp.now(),
        };
      } else {
        userRole = { id: snapshot.docs[0].id, ...snapshot.docs[0].data() } as Login;
      }
      setCurrentUserRole(userRole);

      // Log the login activity
      await logActivity(firestore, {
        type: 'auth',
        action: 'login',
        description: `Admin user ${userRole.email} logged in.`,
        userId: user.uid
      });

      setIsRoleLoading(false);
    }, (err) => {
      console.error("Error fetching user role:", err);
      setError(err);
      setIsRoleLoading(false);
    });

    return () => unsub();
  }, [user, firestore, isAuthLoading]);

  // Effect 2: Fetch all other data once user role is determined
  useEffect(() => {
    if (isRoleLoading || !currentUserRole || !firestore) {
        if (!isRoleLoading) setIsDataLoading(false);
        return;
    }

    setIsDataLoading(true);
    setError(null);

    const collections = [
      { name: 'logs', setState: setLogs, queryBuilder: (ref: any) => query(ref, orderBy('timestamp', 'desc')), calculateStats: () => {} },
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
      { name: 'newConverts', setState: setNewConverts, queryBuilder: (ref: any) => query(ref), calculateStats: (docs: DocumentData[]) => {
          setStats(prev => ({...prev, unreadNewConverts: docs.filter(d => !d.isContacted).length}));
      }},
      { name: 'sermons', setState: setSermons, queryBuilder: (ref: any) => query(ref, orderBy('date', 'desc')), calculateStats: () => {} },
      { name: 'givings', setState: setGivings, queryBuilder: (ref: any) => query(ref, orderBy('date', 'desc')), calculateStats: () => {} },
      { name: 'givingTypes', setState: setGivingTypes, queryBuilder: (ref: any) => query(ref, orderBy('name', 'asc')), calculateStats: () => {} },
      { name: 'messages', setState: setMessages, queryBuilder: (ref: any) => query(ref, orderBy('sentAt', 'desc')), calculateStats: () => {} },
      { name: 'families', setState: setFamilies, queryBuilder: (ref: any) => query(ref), calculateStats: (docs: DocumentData[]) => setStats(prev => ({...prev, totalFamilies: docs.length})) },
      { name: 'logins', setState: setDepartmentLeaders, queryBuilder: (ref: any) => query(ref, where('role', '==', 'leader')), calculateStats: () => {} },
      { name: 'ushers', setState: setUshers, queryBuilder: (ref: any) => query(ref), calculateStats: () => {} },
      { name: 'usherSchedules', setState: setUsherSchedules, queryBuilder: (ref: any) => query(ref), calculateStats: () => {} },
      { name: 'securityMembers', setState: setSecurityMembers, queryBuilder: (ref: any) => query(ref), calculateStats: () => {} },
      { name: 'choirMembers', setState: setChoirMembers, queryBuilder: (ref: any) => query(ref), calculateStats: () => {} },
      { name: 'sanctuaryKeepers', setState: setSanctuaryKeepers, queryBuilder: (ref: any) => query(ref), calculateStats: () => {} },
      { name: 'teenMembers', setState: setTeenMembers, queryBuilder: (ref: any) => query(ref), calculateStats: () => {} },
      { name: 'youthMembers', setState: setYouthMembers, queryBuilder: (ref: any) => query(ref), calculateStats: () => {} },
      { name: 'sundaySchoolMembers', setState: setSundaySchoolMembers, queryBuilder: (ref: any) => query(ref), calculateStats: () => {} },
      { name: 'protocolMembers', setState: setProtocolMembers, queryBuilder: (ref: any) => query(ref), calculateStats: () => {} },
    ];

    const unsubs = collections.map(({ name, setState, queryBuilder, calculateStats }) => {
      const collectionRef = collection(firestore, name);
      const q = queryBuilder(collectionRef);
      return onSnapshot(q, 
        (snapshot) => {
          const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
          setState(docs as any);
          if (calculateStats) calculateStats(docs);
        },
        (err) => {
          console.error(`Error fetching ${name}:`, err);
          setError(err);
        }
      );
    });

    setIsDataLoading(false);

    return () => {
      unsubs.forEach(unsub => unsub());
    };
  }, [isRoleLoading, currentUserRole, firestore, refetchNonce]);

  const isLoading = isAuthLoading || isRoleLoading;

  const value: AdminContextType = {
    user,
    currentUserRole,
    isLoading,
    isUserLoading: isAuthLoading,
    isDataLoading,
    error,
    stats,
    logs,
    members,
    departments: departmentsList,
    homeChurches,
    newConverts,
    appointments,
    visits,
    events,
    sermons,
    givings,
    givingTypes,
    messages,
    families,
    departmentLeaders,
    ushers,
    usherSchedules,
    securityMembers,
    choirMembers,
    sanctuaryKeepers,
    teenMembers,
    youthMembers,
    sundaySchoolMembers,
    protocolMembers,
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
    isAddUsherDialogOpen,
    setAddUsherDialogOpen,
    isAddSecurityMemberDialogOpen,
    setAddSecurityMemberDialogOpen,
    isAddChoirMemberDialogOpen,
    setAddChoirMemberDialogOpen,
    isAddSanctuaryKeeperDialogOpen,
    setAddSanctuaryKeeperDialogOpen,
    isAddTeenMemberDialogOpen,
    setAddTeenMemberDialogOpen,
    isAddYouthMemberDialogOpen,
    setAddYouthMemberDialogOpen,
    isAddSundaySchoolMemberDialogOpen,
    setAddSundaySchoolMemberDialogOpen,
    isAddProtocolMemberDialogOpen,
    setAddProtocolMemberDialogOpen,
  };
  
  const isLoginPage = pathname === '/admin/login';
  
  if (isAuthLoading && !isLoginPage) {
    return <ChurchLoader message="Authenticating..." />;
  }

  // No loader on login page
  if (isLoading && !isLoginPage) {
    return <ChurchLoader message="Verifying permissions..." />;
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
