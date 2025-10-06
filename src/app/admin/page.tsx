
'use client';

import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, Timestamp, where } from 'firebase/firestore';
import Link from 'next/link';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { MessageSquare, Clock, ArrowRight, UserPlus, Users, CalendarCheck, CalendarPlus, PersonStanding, Baby } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';


interface Chat {
  id: string;
  startTime: Timestamp;
  firstMessage: string;
  read: boolean;
}

interface Appointment {
  id: string;
  status: 'pending' | 'confirmed' | 'cancelled';
}

interface Event {
    id: string;
}

interface Member {
    id: string;
    gender: 'male' | 'female' | 'other';
    category: 'kid' | 'youth' | 'parent';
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

export default function AdminPage() {
  const firestore = useFirestore();
  
  const chatsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'chats'), orderBy('startTime', 'desc'));
  }, [firestore]);

  const appointmentsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'appointments'));
  }, [firestore]);

  const eventsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'events'));
  }, [firestore]);

  const membersQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'members'));
  }, [firestore]);


  const { data: chats, isLoading: isLoadingChats, error } = useCollection<Chat>(chatsQuery);
  const { data: appointments, isLoading: isLoadingAppointments } = useCollection<Appointment>(appointmentsQuery);
  const { data: events, isLoading: isLoadingEvents } = useCollection<Event>(eventsQuery);
  const { data: members, isLoading: isLoadingMembers } = useCollection<Member>(membersQuery);

  const pendingAppointments = appointments?.filter(a => a.status === 'pending').length || 0;
  const menCount = members?.filter(m => m.gender === 'male' && m.category === 'parent').length || 0;
  const womenCount = members?.filter(m => m.gender === 'female' && m.category === 'parent').length || 0;
  const kidsCount = members?.filter(m => m.category === 'kid' || m.category === 'youth').length || 0;


  const formatDate = (timestamp: Timestamp) => {
    if (!timestamp) return 'No date';
    return new Date(timestamp.seconds * 1000).toLocaleString();
  };

  const isLoading = isLoadingAppointments || isLoadingEvents || isLoadingMembers;

  const cardClassName = "bg-card/60 dark:bg-card/30 backdrop-blur-lg border-white/20";

  return (
    <div className="space-y-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold">Admin Dashboard</h1>
        <p className="text-muted-foreground">An overview of your website's activity.</p>
      </div>

      <Tabs defaultValue="dashboard" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="dashboard">Overview</TabsTrigger>
          <TabsTrigger value="chats">Chat Sessions</TabsTrigger>
        </TabsList>
        <TabsContent value="dashboard" className="mt-6 space-y-8">
          {/* Stats Cards */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            <Card className={cardClassName}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Members</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                {isLoading ? <Skeleton className="h-8 w-1/4" /> : <div className="text-2xl font-bold">{members?.length || 0}</div>}
                <p className="text-xs text-muted-foreground">Total registered members</p>
              </CardContent>
            </Card>
            <Card className={cardClassName}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Men</CardTitle>
                <PersonStanding className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                {isLoading ? <Skeleton className="h-8 w-1/4" /> : <div className="text-2xl font-bold">{menCount}</div>}
                <p className="text-xs text-muted-foreground">Registered adult men</p>
              </CardContent>
            </Card>
            <Card className={cardClassName}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Women</CardTitle>
                <FemaleIcon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                {isLoading ? <Skeleton className="h-8 w-1/4" /> : <div className="text-2xl font-bold">{womenCount}</div>}
                <p className="text-xs text-muted-foreground">Registered adult women</p>
              </CardContent>
            </Card>
            <Card className={cardClassName}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Kids & Youth</CardTitle>
                <Baby className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                {isLoading ? <Skeleton className="h-8 w-1/4" /> : <div className="text-2xl font-bold">{kidsCount}</div>}
                <p className="text-xs text-muted-foreground">Registered children and teens</p>
              </CardContent>
            </Card>
            <Card className={cardClassName}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Pending Appointments</CardTitle>
                <CalendarCheck className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
              {isLoading ? <Skeleton className="h-8 w-1/4" /> : <div className="text-2xl font-bold">{pendingAppointments}</div>}
                <p className="text-xs text-muted-foreground">Appointments needing confirmation</p>
              </CardContent>
            </Card>
            <Card className={cardClassName}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Upcoming Events</CardTitle>
                <CalendarPlus className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
              {isLoading ? <Skeleton className="h-8 w-1/4" /> : <div className="text-2xl font-bold">{events?.length || 0}</div>}
                <p className="text-xs text-muted-foreground">Total events scheduled</p>
              </CardContent>
            </Card>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <Card className={cardClassName}>
                <CardHeader>
                    <CardTitle>Manage Appointments</CardTitle>
                    <CardDescription>View and confirm user appointment requests.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Button asChild>
                        <Link href="/admin/appointments">
                            Go to Appointments <UserPlus className="ml-2 h-4 w-4" />
                        </Link>
                    </Button>
                </CardContent>
            </Card>
            <Card className={cardClassName}>
                <CardHeader>
                    <CardTitle>Manage Events</CardTitle>
                    <CardDescription>Add, edit, or remove church events.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Button asChild>
                        <Link href="/admin/events">
                            Go to Events <ArrowRight className="ml-2 h-4 w-4" />
                        </Link>
                    </Button>
                </CardContent>
            </Card>
            <Card className={cardClassName}>
                <CardHeader>
                    <CardTitle>Manage Members</CardTitle>
                    <CardDescription>View all registered church members.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Button asChild>
                        <Link href="/admin/members">
                            Go to Members <Users className="ml-2 h-4 w-4" />
                        </Link>
                    </Button>
                </CardContent>
            </Card>
          </div>
        </TabsContent>
        <TabsContent value="chats">
           <Card 
                className="bg-cover bg-center relative overflow-hidden rounded-lg border-white/20 mt-6"
                style={{ backgroundImage: 'url(https://i.postimg.cc/sgbHYtGg/pexels-minan1398-1406866.jpg)' }}
            >
                <div className="absolute inset-0 bg-black/50" />
                <div className="relative flex flex-col h-[calc(100vh-18rem)]">
                <CardHeader>
                    <CardTitle className="text-white">Recent Chat Sessions</CardTitle>
                    <CardDescription className="text-gray-300">Here are the latest chat conversations initiated by users.</CardDescription>
                </CardHeader>
                <CardContent className="flex-grow overflow-y-auto">
                    {isLoadingChats && (
                    <div className="space-y-4">
                        {[...Array(3)].map((_, i) => (
                        <Skeleton key={i} className="h-20 w-full bg-white/20" />
                        ))}
                    </div>
                    )}
                    {error && (
                    <Alert variant="destructive">
                        <AlertDescription>{error.message}</AlertDescription>
                    </Alert>
                    )}
                    {chats && chats.length === 0 && !isLoadingChats && (
                    <div className="text-center py-10 border-2 border-dashed rounded-lg border-gray-400">
                        <MessageSquare className="mx-auto h-12 w-12 text-gray-300" />
                        <h3 className="mt-2 text-sm font-medium text-white">No chat sessions</h3>
                        <p className="mt-1 text-sm text-gray-400">Conversations will appear here once users start interacting with the chat assistant.</p>
                    </div>
                    )}
                    {chats && chats.length > 0 && (
                    <div className="space-y-4">
                        {chats.map(chat => (
                        <Link
                            href={`/admin/chats/${chat.id}`}
                            key={chat.id}
                            className="block p-4 bg-white/10 dark:bg-gray-800/60 rounded-lg shadow hover:bg-white/20 dark:hover:bg-gray-700/70 transition-colors backdrop-blur-sm"
                        >
                            <div className="flex justify-between items-center">
                                <p className="font-semibold text-white truncate">"{chat.firstMessage}"</p>
                                {!chat.read && <Badge className="bg-primary animate-pulse">New</Badge>}
                            </div>
                            <div className="flex items-center text-sm text-gray-300 dark:text-gray-400 mt-2">
                            <Clock className="h-4 w-4 mr-1.5" />
                            <span>{formatDate(chat.startTime)}</span>
                            </div>
                        </Link>
                        ))}
                    </div>
                    )}
                </CardContent>
                </div>
            </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
