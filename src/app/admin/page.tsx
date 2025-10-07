
'use client';

import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, Timestamp, where, limit, getDocs, writeBatch } from 'firebase/firestore';
import Link from 'next/link';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle as AlertDialogTitle } from '@/components/ui/alert';
import { 
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { 
  MessageSquare, 
  Clock, 
  ArrowRight, 
  UserPlus, 
  Users, 
  CalendarCheck, 
  CalendarPlus, 
  PersonStanding, 
  Baby,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Home,
  User,
  Phone,
  MapPin,
  Trash2,
  Loader2,
  Search,
  UserCheck,
  Tv
} from 'lucide-react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { useMemo, useCallback, useState } from 'react';
import { formatDetailedDate, formatMessageDate } from '@/lib/date-utils';
import { EmptyChatState } from '@/components/empty-chat-state';
import { useToast } from '@/hooks/use-toast';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';

interface Chat {
  id: string;
  startTime: Timestamp;
  firstMessage: string;
  read: boolean;
  status: 'active' | 'resolved';
}

interface Appointment {
  id: string;
  status: 'pending' | 'confirmed' | 'cancelled';
  createdAt: Timestamp;
  name: string;
}

interface Event {
  id: string;
  title: string;
  date: string;
  status: 'upcoming' | 'ongoing' | 'completed';
}

interface Member {
  id: string;
  name: string;
  gender: 'male' | 'female' | 'other';
  category: 'kid' | 'youth' | 'parent';
  createdAt: Timestamp;
  registrationType: 'individual' | 'family';
  attendanceType: 'online' | 'physical';
}

interface HomeChurchMember {
    name: string;
    phone: string;
    gender: 'male' | 'female' | 'other';
    category: 'kid' | 'youth' | 'parent';
}

interface HomeChurch {
  id: string;
  groupName: string;
  leaderName: string;
  location: string;
  members: HomeChurchMember[];
  createdAt: Timestamp;
}

interface Visit {
    id: string;
    read: boolean;
}

interface DashboardStats {
  totalMembers: number;
  menCount: number;
  womenCount: number;
  kidsCount: number;
  youthCount: number;
  pendingAppointments: number;
  totalVisits: number;
  unreadVisits: number;
  totalEvents: number;
  upcomingEvents: number;
  unreadChats: number;
  recentMembers: number;
  familyRegistrations: number;
  totalHomeChurches: number;
  physicalMembers: number;
  onlineMembers: number;
}

interface GroupStats {
    men: number;
    women: number;
    youth: number;
    kids: number;
}

const FemaleIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <circle cx="12" cy="7" r="4" />
    <path d="M5 22v-5l-1-1v-4h14v4l-1 1v5" />
  </svg>
);

const YouthIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d="M17 10c.7-.7 1.69 0 2.5 0a2.5 2.5 0 0 0 0-5" />
    <path d="M5.5 6.5V5a1 1 0 0 1 1-1h1a1 1 0 0 0 0-2h-1a3 3 0 0 0-3 3v1" />
    <path d="M2 10s0-3.5 1-4" />
    <path d="M22 10s0-3.5-1-4" />
    <path d="M5 22v-5l-1-1v-4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v4l-1 1v5" />
    <path d="M15 22v-5l-1-1v-4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v4l-1 1v5" />
  </svg>
);

export default function AdminPage() {
  const firestore = useFirestore();
  const { toast } = useToast();
  const [isDeletingChats, setIsDeletingChats] = useState(false);
  const [homeChurchSearchTerm, setHomeChurchSearchTerm] = useState('');
  
  // Queries with limits for better performance
  const chatsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(
      collection(firestore, 'chats'), 
      orderBy('startTime', 'desc'),
      limit(50)
    );
  }, [firestore]);

  const appointmentsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(
      collection(firestore, 'appointments'),
      orderBy('createdAt', 'desc'),
      limit(100)
    );
  }, [firestore]);

  const eventsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(
      collection(firestore, 'events'),
      orderBy('date', 'asc'),
      limit(50)
    );
  }, [firestore]);

  const membersQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(
      collection(firestore, 'members'),
      orderBy('createdAt', 'desc'),
      limit(1000)
    );
  }, [firestore]);

  const homeChurchesQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'homeChurches'), orderBy('createdAt', 'desc'));
  }, [firestore]);

  const visitsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'visits'));
  }, [firestore]);

  // Data fetching
  const { data: chats, isLoading: isLoadingChats, error: chatsError, refetch: refetchChats } = useCollection<Chat>(chatsQuery);
  const { data: appointments, isLoading: isLoadingAppointments, error: appointmentsError } = useCollection<Appointment>(appointmentsQuery);
  const { data: events, isLoading: isLoadingEvents, error: eventsError } = useCollection<Event>(eventsQuery);
  const { data: members, isLoading: isLoadingMembers, error: membersError } = useCollection<Member>(membersQuery);
  const { data: homeChurches, isLoading: isLoadingHomeChurches, error: homeChurchesError } = useCollection<HomeChurch>(homeChurchesQuery);
  const { data: visits, isLoading: isLoadingVisits, error: visitsError } = useCollection<Visit>(visitsQuery);


  // Memoized statistics calculations
  const stats: DashboardStats = useMemo(() => {
    const now = new Date();
    const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    return {
      totalMembers: members?.length || 0,
      menCount: members?.filter(m => m.gender === 'male' && m.category === 'parent').length || 0,
      womenCount: members?.filter(m => m.gender === 'female' && m.category === 'parent').length || 0,
      kidsCount: members?.filter(m => m.category === 'kid').length || 0,
      youthCount: members?.filter(m => m.category === 'youth').length || 0,
      pendingAppointments: appointments?.filter(a => a.status === 'pending').length || 0,
      totalVisits: visits?.length || 0,
      unreadVisits: visits?.filter(v => !v.read).length || 0,
      totalEvents: events?.length || 0,
      upcomingEvents: events?.filter(e => e.date && new Date(e.date) > now).length || 0,
      unreadChats: chats?.filter(c => !c.read).length || 0,
      recentMembers: members?.filter(m => m.createdAt.toDate() > oneWeekAgo).length || 0,
      familyRegistrations: members?.filter(m => m.registrationType === 'family').length || 0,
      totalHomeChurches: homeChurches?.length || 0,
      physicalMembers: members?.filter(m => m.attendanceType === 'physical').length || 0,
      onlineMembers: members?.filter(m => m.attendanceType === 'online').length || 0,
    };
  }, [members, appointments, events, chats, homeChurches, visits]);
  
  const filteredHomeChurches = useMemo(() => {
    if (!homeChurches) return [];
    if (!homeChurchSearchTerm) return homeChurches;

    const lowercasedFilter = homeChurchSearchTerm.toLowerCase();
    return homeChurches.filter((group) => {
      return (
        group.groupName.toLowerCase().includes(lowercasedFilter) ||
        group.leaderName.toLowerCase().includes(lowercasedFilter) ||
        group.location.toLowerCase().includes(lowercasedFilter)
      );
    });
  }, [homeChurches, homeChurchSearchTerm]);

  const getGroupStats = (members: HomeChurchMember[]): GroupStats => {
    return members.reduce<GroupStats>((acc, member) => {
        if (member.category === 'parent') {
            if (member.gender === 'male') acc.men++;
            else if (member.gender === 'female') acc.women++;
        } else if (member.category === 'youth') {
            acc.youth++;
        } else if (member.category === 'kid') {
            acc.kids++;
        }
        return acc;
    }, { men: 0, women: 0, youth: 0, kids: 0 });
  };

  const handleClearAllChats = async () => {
    if (!firestore) return;
    setIsDeletingChats(true);
    toast({
      title: 'Deleting all chats...',
      description: 'This may take a few moments.',
    });

    try {
      const allChatsQuery = query(collection(firestore, 'chats'));
      const chatsSnapshot = await getDocs(allChatsQuery);
      const batchSize = 400; // Firestore batch limit is 500 writes
      let batch = writeBatch(firestore);
      let operationCount = 0;

      for (const chatDoc of chatsSnapshot.docs) {
        // Delete messages subcollection
        const messagesQuery = collection(firestore, 'chats', chatDoc.id, 'messages');
        const messagesSnapshot = await getDocs(messagesQuery);
        messagesSnapshot.forEach(msgDoc => {
          batch.delete(msgDoc.ref);
          operationCount++;
          if (operationCount >= batchSize) {
            batch.commit();
            batch = writeBatch(firestore);
            operationCount = 0;
          }
        });

        // Delete main chat document
        batch.delete(chatDoc.ref);
        operationCount++;
        if (operationCount >= batchSize) {
          await batch.commit();
          batch = writeBatch(firestore);
          operationCount = 0;
        }
      }

      if (operationCount > 0) {
        await batch.commit();
      }
      
      toast({
        title: 'Success!',
        description: 'All chat history has been permanently deleted.',
      });
      refetchChats(); // Refetch the chat data to update the UI
    } catch (error: any) {
      console.error("Error deleting all chats:", error);
      toast({
        variant: 'destructive',
        title: 'Deletion Failed',
        description: error.message || 'Could not delete all chats.',
      });
    } finally {
      setIsDeletingChats(false);
    }
  };


  // Error handling
  const hasError = chatsError || appointmentsError || eventsError || membersError || homeChurchesError;
  const isLoading = isLoadingAppointments || isLoadingEvents || isLoadingMembers || isLoadingHomeChurches || isLoadingVisits;

  // Recent data for quick overview
  const recentChats = useMemo(() => chats?.slice(0, 5) || [], [chats]);
  const recentAppointments = useMemo(() => 
    appointments?.filter(a => a.status === 'pending').slice(0, 3) || [], 
    [appointments]
  );

  const statCardClassName = "relative text-white p-5 rounded-2xl bg-gradient-to-br from-indigo-900/70 to-purple-900/50 backdrop-blur-sm overflow-hidden border border-white/20 shadow-lg hover:shadow-2xl transition-all hover:-translate-y-1 duration-300";
  const quickActionCardClassName = "bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl shadow-xl";
  const statCardClassNameInAccordion = "bg-slate-900/50 p-3 rounded-lg flex items-center gap-3 transition-colors";
  const bgImageStyle = { 
    backgroundImage: 'url(https://i.postimg.cc/sxhrKsnH/ben-white-W8-Qqn1-Pm-QH0-unsplash.jpg)',
    backgroundSize: 'cover',
    backgroundPosition: 'center'
  };


  return (
    <div className="space-y-8">
      <div className="pt-8 text-center">
        <h1 className="text-3xl font-bold">Admin Dashboard</h1>
        <p className="text-muted-foreground">An overview of your website's activity and statistics.</p>
      </div>

      {/* Error Display */}
      {hasError && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertDialogTitle>Error</AlertDialogTitle>
          <AlertDescription>
            There was an error loading some data. Please refresh the page.
            {chatsError && ` Chats: ${chatsError.message}`}
            {appointmentsError && ` Appointments: ${appointmentsError.message}`}
            {eventsError && ` Events: ${eventsError.message}`}
            {membersError && ` Members: ${membersError.message}`}
            {homeChurchesError && ` Home Churches: ${homeChurchesError.message}`}
            {visitsError && ` Visits: ${visitsError.message}`}
          </AlertDescription>
        </Alert>
      )}

      <Tabs defaultValue="dashboard" className="w-full">
        <TabsList className="grid w-full grid-cols-4 h-auto border-b border-white/10 rounded-none bg-transparent p-0">
          <TabsTrigger value="dashboard" className="relative h-auto border-b-2 border-transparent bg-transparent px-4 py-3 text-lg text-muted-foreground shadow-none data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:font-bold data-[state=active]:text-white">Overview</TabsTrigger>
          <TabsTrigger value="chats" className="relative h-auto border-b-2 border-transparent bg-transparent px-4 py-3 text-lg text-muted-foreground shadow-none data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:font-bold data-[state=active]:text-white">Chat Sessions</TabsTrigger>
          <TabsTrigger value="home-churches" className="relative h-auto border-b-2 border-transparent bg-transparent px-4 py-3 text-lg text-muted-foreground shadow-none data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:font-bold data-[state=active]:text-white">Home Churches</TabsTrigger>
          <TabsTrigger value="recent" className="relative h-auto border-b-2 border-transparent bg-transparent px-4 py-3 text-lg text-muted-foreground shadow-none data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:font-bold data-[state=active]:text-white">Recent Activity</TabsTrigger>
        </TabsList>
        
        <TabsContent value="dashboard" className="mt-6 space-y-8">
          {/* Stats Cards */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            <Card className={statCardClassName}>
              <div className="absolute inset-0 bg-black/10"/>
              <div className="relative">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 p-0">
                  <CardTitle className="text-sm font-medium">Total Members</CardTitle>
                  <Users className="h-4 w-4 text-gray-300" />
                </CardHeader>
                <CardContent className="p-0">
                  {isLoading ? <Skeleton className="h-8 w-1/4 bg-white/20" /> : (
                    <>
                      <div className="text-2xl font-bold">{stats.totalMembers}</div>
                      <p className="text-xs text-gray-300 flex items-center">
                        <TrendingUp className="h-3 w-3 mr-1 text-green-400" />
                        +{stats.recentMembers} this week
                      </p>
                    </>
                  )}
                </CardContent>
              </div>
            </Card>

            <Card className={statCardClassName}>
              <div className="absolute inset-0 bg-black/10"/>
              <div className="relative">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 p-0">
                  <CardTitle className="text-sm font-medium">Pending Appointments</CardTitle>
                  <CalendarCheck className="h-4 w-4 text-gray-300" />
                </CardHeader>
                <CardContent className="p-0">
                  {isLoading ? <Skeleton className="h-8 w-1/4 bg-white/20" /> : (
                    <>
                      <div className="text-2xl font-bold">{stats.pendingAppointments}</div>
                      <p className="text-xs text-gray-300">Need confirmation</p>
                    </>
                  )}
                </CardContent>
              </div>
            </Card>

            <Card className={statCardClassName}>
              <div className="absolute inset-0 bg-black/10"/>
              <div className="relative">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 p-0">
                  <CardTitle className="text-sm font-medium">Unread Chats</CardTitle>
                  <MessageSquare className="h-4 w-4 text-gray-300" />
                </CardHeader>
                <CardContent className="p-0">
                  {isLoadingChats ? <Skeleton className="h-8 w-1/4 bg-white/20" /> : (
                    <>
                      <div className="text-2xl font-bold">{stats.unreadChats}</div>
                      <p className="text-xs text-gray-300">New conversations</p>
                    </>
                  )}
                </CardContent>
              </div>
            </Card>
            
            <Card className={statCardClassName}>
              <div className="absolute inset-0 bg-black/10"/>
              <div className="relative">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 p-0">
                  <CardTitle className="text-sm font-medium">Planned Visits</CardTitle>
                  <PersonStanding className="h-4 w-4 text-gray-300" />
                </CardHeader>
                <CardContent className="p-0">
                  {isLoading ? <Skeleton className="h-8 w-1/4 bg-white/20" /> : (
                    <div className="text-2xl font-bold">{stats.totalVisits}</div>
                  )}
                  <p className="text-xs text-gray-300">Total visitors expected</p>
                </CardContent>
              </div>
            </Card>

            <Card className={statCardClassName}>
              <div className="absolute inset-0 bg-black/10"/>
              <div className="relative">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 p-0">
                  <CardTitle className="text-sm font-medium">Physical Attendance</CardTitle>
                  <UserCheck className="h-4 w-4 text-gray-300" />
                </CardHeader>
                <CardContent className="p-0">
                  {isLoading ? <Skeleton className="h-8 w-1/4 bg-white/20" /> : (
                    <div className="text-2xl font-bold">{stats.physicalMembers}</div>
                  )}
                  <p className="text-xs text-gray-300">Members attending in-person</p>
                </CardContent>
              </div>
            </Card>
            
            <Card className={statCardClassName}>
              <div className="absolute inset-0 bg-black/10"/>
              <div className="relative">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 p-0">
                  <CardTitle className="text-sm font-medium">Online Attendance</CardTitle>
                  <Tv className="h-4 w-4 text-gray-300" />
                </CardHeader>
                <CardContent className="p-0">
                  {isLoading ? <Skeleton className="h-8 w-1/4 bg-white/20" /> : (
                    <div className="text-2xl font-bold">{stats.onlineMembers}</div>
                  )}
                  <p className="text-xs text-gray-300">Members attending online</p>
                </CardContent>
              </div>
            </Card>

            <Card className={statCardClassName}>
              <div className="absolute inset-0 bg-black/10"/>
              <div className="relative">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 p-0">
                  <CardTitle className="text-sm font-medium">Men</CardTitle>
                  <PersonStanding className="h-4 w-4 text-gray-300" />
                </CardHeader>
                <CardContent className="p-0">
                  {isLoading ? <Skeleton className="h-8 w-1/4 bg-white/20" /> : (
                    <div className="text-2xl font-bold">{stats.menCount}</div>
                  )}
                  <p className="text-xs text-gray-300">Registered adult men</p>
                </CardContent>
              </div>
            </Card>

            <Card className={statCardClassName}>
              <div className="absolute inset-0 bg-black/10"/>
              <div className="relative">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 p-0">
                  <CardTitle className="text-sm font-medium">Women</CardTitle>
                  <FemaleIcon className="h-4 w-4 text-gray-300" />
                </CardHeader>
                <CardContent className="p-0">
                  {isLoading ? <Skeleton className="h-8 w-1/4 bg-white/20" /> : (
                    <div className="text-2xl font-bold">{stats.womenCount}</div>
                  )}
                  <p className="text-xs text-gray-300">Registered adult women</p>
                </CardContent>
              </div>
            </Card>

            <Card className={statCardClassName}>
              <div className="absolute inset-0 bg-black/10"/>
              <div className="relative">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 p-0">
                  <CardTitle className="text-sm font-medium">Kids &amp; Youth</CardTitle>
                  <Baby className="h-4 w-4 text-gray-300" />
                </CardHeader>
                <CardContent className="p-0">
                  {isLoading ? <Skeleton className="h-8 w-1/4 bg-white/20" /> : (
                    <>
                      <div className="text-2xl font-bold">{stats.kidsCount + stats.youthCount}</div>
                      <p className="text-xs text-gray-300">
                        {stats.kidsCount} kids, {stats.youthCount} youth
                      </p>
                    </>
                  )}
                </CardContent>
              </div>
            </Card>
            
            <Card className={statCardClassName}>
              <div className="absolute inset-0 bg-black/10"/>
              <div className="relative">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 p-0">
                  <CardTitle className="text-sm font-medium">Upcoming Events</CardTitle>
                  <CalendarPlus className="h-4 w-4 text-gray-300" />
                </CardHeader>
                <CardContent className="p-0">
                  {isLoading ? <Skeleton className="h-8 w-1/4 bg-white/20" /> : (
                    <>
                      <div className="text-2xl font-bold">{stats.upcomingEvents}</div>
                      <p className="text-xs text-gray-300">of {stats.totalEvents} total</p>
                    </>
                  )}
                </CardContent>
              </div>
            </Card>

            <Card className={statCardClassName}>
              <div className="absolute inset-0 bg-black/10"/>
              <div className="relative">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 p-0">
                  <CardTitle className="text-sm font-medium">Home Churches</CardTitle>
                  <Home className="h-4 w-4 text-gray-300" />
                </CardHeader>
                <CardContent className="p-0">
                  {isLoading ? <Skeleton className="h-8 w-1/4 bg-white/20" /> : (
                    <>
                      <div className="text-2xl font-bold">{stats.totalHomeChurches}</div>
                      <p className="text-xs text-gray-300">Registered groups</p>
                    </>
                  )}
                </CardContent>
              </div>
            </Card>
          </div>

          {/* Quick Actions & Recent Activity */}
          <div className="grid md:grid-cols-2 gap-8">
            {/* Quick Actions */}
            <Card className={quickActionCardClassName}>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
                <CardDescription>Manage your church operations</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button asChild className="w-full justify-start">
                  <Link href="/admin/appointments" className="flex justify-between items-center w-full">
                    <div className="flex items-center">
                      <UserPlus className="mr-2 h-4 w-4" />
                      Manage Appointments
                    </div>
                    {stats.pendingAppointments > 0 && (
                      <Badge variant="destructive">{stats.pendingAppointments}</Badge>
                    )}
                  </Link>
                </Button>
                <Button asChild variant="outline" className="w-full justify-start">
                  <Link href="/admin/visits" className="flex justify-between items-center w-full">
                    <div className="flex items-center">
                        <PersonStanding className="mr-2 h-4 w-4" />
                        Manage Visits
                    </div>
                     {stats.unreadVisits > 0 && (
                      <Badge variant="destructive">{stats.unreadVisits}</Badge>
                    )}
                  </Link>
                </Button>
                <Button asChild variant="outline" className="w-full justify-start">
                  <Link href="/admin/events">
                    <CalendarPlus className="mr-2 h-4 w-4" />
                    Manage Events
                  </Link>
                </Button>
                <Button asChild variant="outline" className="w-full justify-start">
                  <Link href="/admin/members">
                    <Users className="mr-2 h-4 w-4" />
                    View Members
                  </Link>
                </Button>
              </CardContent>
            </Card>

            {/* Recent Pending Appointments */}
            <Card className={quickActionCardClassName}>
              <CardHeader>
                <CardTitle>Recent Pending Appointments</CardTitle>
                <CardDescription>Appointments needing attention</CardDescription>
              </CardHeader>
              <CardContent>
                {isLoadingAppointments ? (
                  <div className="space-y-2">
                    {[...Array(3)].map((_, i) => (
                      <Skeleton key={i} className="h-12 w-full" />
                    ))}
                  </div>
                ) : recentAppointments.length === 0 ? (
                  <div className="text-center py-4 text-muted-foreground">
                    <CheckCircle className="mx-auto h-8 w-8 mb-2" />
                    No pending appointments
                  </div>
                ) : (
                  <div className="space-y-3">
                    {recentAppointments.map(appointment => (
                      <div key={appointment.id} className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex-1 min-w-0">
                          <p className="font-medium truncate">{appointment.name}</p>
                          <p className="text-sm text-muted-foreground">
                            {formatMessageDate(appointment.createdAt)}
                          </p>
                        </div>
                        <Badge variant="outline" className="ml-2">Pending</Badge>
                      </div>
                    ))}
                    {stats.pendingAppointments > 3 && (
                      <Button asChild variant="ghost" className="w-full">
                        <Link href="/admin/appointments">
                          View all {stats.pendingAppointments} pending
                          <ArrowRight className="ml-2 h-4 w-4" />
                        </Link>
                      </Button>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="chats">
          <Card className="relative overflow-hidden mt-6 border border-white/20" style={bgImageStyle}>
            <div className="absolute inset-0 bg-black/60"/>
            <div className="relative z-10 flex flex-col h-[calc(100vh-18rem)]">
              <CardHeader className='flex-shrink-0'>
                <div className="flex justify-between items-center">
                    <div>
                        <CardTitle>Recent Chat Sessions</CardTitle>
                        <div className="flex items-center gap-2">
                            <CardDescription>
                                Latest conversations with users
                            </CardDescription>
                            {stats.unreadChats > 0 && (
                                <Badge variant="destructive">
                                    {stats.unreadChats} unread
                                </Badge>
                            )}
                        </div>
                    </div>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="destructive" size="sm" disabled={isDeletingChats || (chats && chats.length === 0)}>
                            <Trash2 className="mr-2 h-4 w-4" />
                            Clear All
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                          <AlertDialogDescription>
                            This action cannot be undone. This will permanently delete all chat history, including all messages, from our servers.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction onClick={handleClearAllChats} disabled={isDeletingChats}>
                            {isDeletingChats && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Yes, delete all
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                </div>
              </CardHeader>
              <CardContent className="flex-grow overflow-hidden">
                <ScrollArea className='h-full pr-4 -mr-4'>
                    {isLoadingChats && (
                      <div className="space-y-4">
                        {[...Array(5)].map((_, i) => (
                          <Skeleton key={i} className="h-20 w-full" />
                        ))}
                      </div>
                    )}
                    {chatsError && (
                      <Alert variant="destructive">
                        <AlertDialogTitle>Error</AlertDialogTitle>
                        <AlertDescription>
                          Failed to load chats: {chatsError.message}
                        </AlertDescription>
                      </Alert>
                    )}
                    {chats && chats.length === 0 && !isLoadingChats && (
                      <EmptyChatState
                        title="No Chat Sessions"
                        description="Conversations will appear here once users start interacting with the chat assistant."
                        icon="archive"
                      />
                    )}
                    {chats && chats.length > 0 && (
                      <div className="space-y-4">
                        {chats.map(chat => (
                          <Link
                            href={`/admin/chats/${chat.id}`}
                            key={chat.id}
                            className="block p-4 bg-slate-800/50 border border-white/20 rounded-lg shadow-sm hover:bg-slate-800 transition-colors"
                          >
                            <div className="flex justify-between items-start mb-2">
                              <p className="font-medium line-clamp-2 flex-1 mr-2">
                                "{chat.firstMessage}"
                              </p>
                              <div className="flex items-center space-x-2 flex-shrink-0">
                                {!chat.read && (
                                  <Badge variant="default" className="bg-blue-600 animate-pulse">
                                    New
                                  </Badge>
                                )}
                                <Badge variant={chat.status === 'active' ? 'default' : 'outline'}>
                                  {chat.status}
                                </Badge>
                              </div>
                            </div>
                            <div className="flex items-center text-sm text-muted-foreground">
                              <Clock className="h-4 w-4 mr-1.5" />
                              <span>{formatDetailedDate(chat.startTime)}</span>
                            </div>
                          </Link>
                        ))}
                      </div>
                    )}
                </ScrollArea>
              </CardContent>
            </div>
          </Card>
        </TabsContent>
        
        <TabsContent value="home-churches">
          <Card className={`${quickActionCardClassName} mt-6 flex flex-col h-[calc(100vh-18rem)]`}>
            <CardHeader className='flex-shrink-0'>
              <CardTitle>Home Church Registrations</CardTitle>
              <CardDescription>A list of all registered home church groups.</CardDescription>
              <div className="relative mt-4">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Search by group name, leader, or location..."
                  value={homeChurchSearchTerm}
                  onChange={(e) => setHomeChurchSearchTerm(e.target.value)}
                  className="w-full pl-9"
                />
              </div>
            </CardHeader>
            <CardContent className="flex-grow overflow-hidden">
              <ScrollArea className='h-full pr-4 -mr-4'>
                {isLoadingHomeChurches && (
                  <div className="space-y-4">
                    {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-40 w-full" />)}
                  </div>
                )}

                {homeChurchesError && (
                  <Alert variant="destructive">
                    <AlertDialogTitle>Error</AlertDialogTitle>
                    <AlertDescription>{homeChurchesError.message}</AlertDescription>
                  </Alert>
                )}

                {filteredHomeChurches && filteredHomeChurches.length === 0 && !isLoadingHomeChurches && (
                  <div className="text-center py-10 border-2 border-dashed rounded-lg">
                    <Home className="mx-auto h-12 w-12 text-gray-400" />
                    <h3 className="mt-2 text-sm font-medium text-white">
                      {homeChurchSearchTerm ? 'No Matching Home Churches' : 'No Home Churches Found'}
                    </h3>
                    <p className="mt-1 text-sm text-gray-400">
                      {homeChurchSearchTerm ? 'Try adjusting your search terms.' : 'New home church registrations will appear here.'}
                    </p>
                  </div>
                )}
                
                {filteredHomeChurches && (
                    <Accordion type="single" collapsible className="w-full space-y-4">
                        {filteredHomeChurches.map((group) => {
                            const stats = getGroupStats(group.members);
                            return (
                            <AccordionItem value={group.id} key={group.id} className="border-none rounded-xl bg-slate-800/50 shadow-lg">
                                <AccordionTrigger className="p-4 hover:no-underline rounded-t-xl">
                                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-4 text-left w-full">
                                        <Home className="w-8 h-8 text-primary flex-shrink-0"/>
                                        <div className="flex-1">
                                            <p className="text-lg sm:text-xl font-semibold text-white">{group.groupName}</p>
                                            <div className="text-xs sm:text-sm text-gray-300 flex flex-wrap gap-x-4 gap-y-1">
                                              <span>Leader: {group.leaderName}</span>
                                              <span className="flex items-center"><MapPin className="mr-1.5 h-3 w-3" />{group.location}</span>
                                              <span className="flex items-center"><Users className="mr-1.5 h-3 w-3" />{group.members.length} Members Total</span>
                                            </div>
                                        </div>
                                    </div>
                                </AccordionTrigger>
                                <AccordionContent className="px-4 md:px-6 pb-6 space-y-4">
                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                      <div className={statCardClassNameInAccordion}>
                                          <PersonStanding className="h-6 w-6 text-blue-400" />
                                          <div>
                                              <div className="text-2xl font-bold">{stats.men}</div>
                                              <div className="text-xs text-muted-foreground">Men</div>
                                          </div>
                                      </div>
                                      <div className={statCardClassNameInAccordion}>
                                          <FemaleIcon className="h-6 w-6 text-pink-400" />
                                          <div>
                                              <div className="text-2xl font-bold">{stats.women}</div>
                                              <div className="text-xs text-muted-foreground">Women</div>
                                          </div>
                                      </div>
                                      <div className={statCardClassNameInAccordion}>
                                          <YouthIcon className="h-6 w-6 text-green-400" />
                                          <div>
                                              <div className="text-2xl font-bold">{stats.youth}</div>
                                              <div className="text-xs text-muted-foreground">Youth</div>
                                          </div>
                                      </div>
                                      <div className={statCardClassNameInAccordion}>
                                          <Baby className="h-6 w-6 text-yellow-400" />
                                          <div>
                                              <div className="text-2xl font-bold">{stats.kids}</div>
                                              <div className="text-xs text-muted-foreground">Kids</div>
                                          </div>
                                      </div>
                                  </div>
                                  <div className="w-full overflow-x-auto">
                                        <h4 className="font-semibold mb-2">Member List</h4>
                                        <ul className="space-y-2">
                                            {group.members.map((member, index) => (
                                                <li key={index} className="grid grid-cols-1 sm:grid-cols-3 items-start gap-2 sm:gap-3 p-3 bg-black/20 rounded-md">
                                                    <div className="flex items-center gap-3">
                                                        <User className="w-4 h-4 text-primary/80 flex-shrink-0" />
                                                        <span className="font-medium">{member.name}</span>
                                                    </div>
                                                    <div className="flex items-center gap-3 pl-7 sm:pl-0">
                                                        <Phone className="w-4 h-4 text-primary/80 flex-shrink-0" />
                                                        <span className="text-gray-300">{member.phone}</span>
                                                    </div>
                                                    <div className="flex items-center gap-2 pl-7 sm:pl-0">
                                                        <Badge variant="outline" className="capitalize">{member.gender}</Badge>
                                                        <Badge variant="secondary" className="capitalize">{member.category}</Badge>
                                                    </div>
                                                </li>
                                            ))}
                                        </ul>
                                        <p className="text-xs text-muted-foreground pt-4 mt-4 border-t border-white/10 flex items-center">
                                            <Clock className="mr-1.5 h-3 w-3" /> Registered on: {formatDetailedDate(group.createdAt)}
                                        </p>
                                    </div>
                                </AccordionContent>
                            </AccordionItem>
                        )})}
                    </Accordion>
                )}
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="recent">
          <div className="grid md:grid-cols-2 gap-8 mt-6">
            {/* Recent Members */}
            <Card className={quickActionCardClassName}>
              <CardHeader>
                <CardTitle>Recent Members</CardTitle>
                <CardDescription>New registrations this week</CardDescription>
              </CardHeader>
              <CardContent>
                {isLoadingMembers ? (
                  <div className="space-y-2">
                    {[...Array(5)].map((_, i) => (
                      <Skeleton key={i} className="h-12 w-full" />
                    ))}
                  </div>
                ) : stats.recentMembers === 0 ? (
                  <div className="text-center py-4 text-muted-foreground">
                    <Users className="mx-auto h-8 w-8 mb-2" />
                    No new members this week
                  </div>
                ) : (
                  <div className="space-y-3">
                    {members
                      ?.filter(m => m.createdAt.toDate() > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000))
                      .slice(0, 5)
                      .map(member => (
                        <div key={member.id} className="flex items-center justify-between p-3 border rounded-lg">
                          <div className="flex-1 min-w-0">
                            <p className="font-medium truncate">{member.name}</p>
                            <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                              <Badge variant="outline" className="capitalize">
                                {member.gender}
                              </Badge>
                              <Badge variant="outline" className="capitalize">
                                {member.category}
                              </Badge>
                            </div>
                          </div>
                          <p className="text-sm text-muted-foreground text-right">
                            {formatMessageDate(member.createdAt)}
                          </p>
                        </div>
                      ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* System Status */}
            <Card className={quickActionCardClassName}>
              <CardHeader>
                <CardTitle>System Status</CardTitle>
                <CardDescription>Service availability</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className={`w-3 h-3 rounded-full ${!hasError ? 'bg-green-500' : 'bg-red-500'}`} />
                    <span>Database Connection</span>
                  </div>
                  {!hasError ? <CheckCircle className="h-5 w-5 text-green-600" /> : <XCircle className="h-5 w-5 text-red-600" />}
                </div>
                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-3 h-3 rounded-full bg-green-500" />
                    <span>Chat Service</span>
                  </div>
                  <CheckCircle className="h-5 w-5 text-green-600" />
                </div>
                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-3 h-3 rounded-full bg-green-500" />
                    <span>Member Registration</span>
                  </div>
                  <CheckCircle className="h-5 w-5 text-green-600" />
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
