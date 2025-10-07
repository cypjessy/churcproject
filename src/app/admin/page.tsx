
'use client';

import { useMemo, useCallback } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Users, UserCheck, Calendar, Home, User, Baby, PersonStanding, Tv, Clock, Bot, CheckCircle, XCircle, Clapperboard, Menu } from 'lucide-react';
import { useFirestore, useCollection } from '@/firebase';
import { collection, query, where, Timestamp, orderBy, limit } from 'firebase/firestore';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { formatDetailedDate } from '@/lib/date-utils';
import { AdminSidebar } from '@/components/layout/AdminSidebar';
import { useSidebar } from '@/context/AdminSidebarContext';
import { useMediaQuery } from '@/hooks/use-media-query';
import { AnimatePresence, motion } from 'framer-motion';
import { signOut } from 'firebase/auth';
import { useAuth } from '@/firebase';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';

const iconColorClasses = {
    orange: 'bg-orange-100 dark:bg-orange-500/20 text-orange-500 dark:text-orange-400',
    blue: 'bg-blue-100 dark:bg-blue-500/20 text-blue-500 dark:text-blue-400',
    green: 'bg-green-100 dark:bg-green-500/20 text-green-500 dark:text-green-400',
    purple: 'bg-purple-100 dark:bg-purple-500/20 text-purple-500 dark:text-purple-400',
    pink: 'bg-pink-100 dark:bg-pink-500/20 text-pink-500 dark:text-pink-400',
    teal: 'bg-teal-100 dark:bg-teal-500/20 text-teal-500 dark:text-teal-400',
    red: 'bg-red-100 dark:bg-red-500/20 text-red-500 dark:text-red-400',
    yellow: 'bg-yellow-100 dark:bg-yellow-500/20 text-yellow-500 dark:text-yellow-400',
}

function StatCard({ title, value, icon: Icon, color = 'orange', isLoading }: { title: string, value: string | number, icon: React.ElementType, color?: keyof typeof iconColorClasses, isLoading?: boolean }) {
  return (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg hover:shadow-xl transition-shadow duration-300">
      {isLoading ? (
        <div className="flex items-center justify-between">
          <div>
            <Skeleton className="h-4 w-24 mb-2" />
            <Skeleton className="h-8 w-16" />
          </div>
          <Skeleton className="h-12 w-12 rounded-full" />
        </div>
      ) : (
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{title}</p>
            <p className="text-3xl font-bold text-gray-800 dark:text-white">{value}</p>
          </div>
          <div className={`${iconColorClasses[color]} p-3 rounded-full`}>
            <Icon className="h-6 w-6" />
          </div>
        </div>
      )}
    </div>
  );
}

const getStatusInfo = (status: 'pending' | 'confirmed' | 'cancelled') => {
    switch (status) {
      case 'confirmed':
        return { icon: CheckCircle, className: 'bg-green-600 text-white' };
      case 'cancelled':
        return { icon: XCircle, className: 'bg-red-600 text-white' };
      case 'pending':
      default:
        return { icon: Clock, className: 'bg-yellow-500 text-black' };
    }
};

interface Appointment {
  id: string;
  name: string;
  reason: string;
  requestedDate: string;
  status: 'pending' | 'confirmed' | 'cancelled';
  createdAt: Timestamp;
}

function RecentAppointmentsCard({ appointments, isLoading }: { appointments: Appointment[] | null, isLoading: boolean}) {
  return (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold text-gray-700 dark:text-white">Recent Appointments</h3>
        <Button asChild variant="ghost" size="sm">
            <Link href="/admin/appointments">View All</Link>
        </Button>
      </div>
      <div className="space-y-4">
        {isLoading && (
          <>
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
          </>
        )}
        {!isLoading && appointments?.length === 0 && (
          <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-4">No recent appointment requests.</p>
        )}
        {appointments?.map((appointment) => {
            const statusInfo = getStatusInfo(appointment.status);
            const StatusIcon = statusInfo.icon;
            return (
              <div key={appointment.id} className="flex items-start justify-between space-x-4">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate dark:text-white">
                    {appointment.name}
                  </p>
                  <p className="text-sm text-gray-500 truncate dark:text-gray-400">
                    {appointment.reason}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    {formatDetailedDate(appointment.createdAt)}
                  </p>
                </div>
                <div className="flex-shrink-0">
                  <Badge variant={appointment.status === 'pending' ? 'secondary' : appointment.status === 'confirmed' ? 'default' : 'destructive'}
                      className={cn('capitalize w-28 justify-center', statusInfo.className)}
                  >
                      <StatusIcon className="mr-2 h-4 w-4" />
                      {appointment.status}
                  </Badge>
                </div>
              </div>
            )
        })}
      </div>
    </div>
  );
}

function DashboardContent() {
    const firestore = useFirestore();

  // --- Data Fetching ---
  const membersQuery = useMemo(() => !firestore ? null : query(collection(firestore, 'members')), [firestore]);
  const { data: members, isLoading: loadingMembers } = useCollection(membersQuery);

  const appointmentsQuery = useMemo(() => !firestore ? null : 
    query(collection(firestore, 'appointments'), orderBy('createdAt', 'desc'), limit(5)), 
  [firestore]);
  const { data: recentAppointments, isLoading: loadingRecentAppointments } = useCollection<Appointment>(appointmentsQuery);

  const allAppointmentsQuery = useMemo(() => !firestore ? null : query(collection(firestore, 'appointments')), [firestore]);
  const { data: allAppointments, isLoading: loadingAllAppointments } = useCollection(allAppointmentsQuery);
  
  const visitsQuery = useMemo(() => !firestore ? null : query(collection(firestore, 'visits')), [firestore]);
  const { data: visits, isLoading: loadingVisits } = useCollection(visitsQuery);
  
  const eventsQuery = useMemo(() => !firestore ? null : query(collection(firestore, 'events')), [firestore]);
  const { data: events, isLoading: loadingEvents } = useCollection(eventsQuery);

  const homeChurchesQuery = useMemo(() => !firestore ? null : query(collection(firestore, 'homeChurches')), [firestore]);
  const { data: homeChurches, isLoading: loadingHomeChurches } = useCollection(homeChurchesQuery);

  const unreadChatsQuery = useMemo(() => !firestore ? null : query(collection(firestore, 'chats'), where('read', '==', false)), [firestore]);
  const { data: unreadChats, isLoading: loadingUnreadChats } = useCollection(unreadChatsQuery);
  
  const sermonsQuery = useMemo(() => !firestore ? null : query(collection(firestore, 'sermons')), [firestore]);
  const { data: sermons, isLoading: loadingSermons } = useCollection(sermonsQuery);
  

  // --- Memoized Statistics ---
  const stats = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return {
      totalMembers: members?.length ?? 0,
      men: members?.filter(m => m.gender === 'male' && m.category === 'parent').length ?? 0,
      women: members?.filter(m => m.gender === 'female' && m.category === 'parent').length ?? 0,
      youth: members?.filter(m => m.category === 'youth').length ?? 0,
      kids: members?.filter(m => m.category === 'kid').length ?? 0,
      onlineMembers: members?.filter(m => m.attendanceType === 'online').length ?? 0,
      physicalMembers: members?.filter(m => m.attendanceType === 'physical').length ?? 0,
      pendingAppointments: allAppointments?.filter(a => a.status === 'pending').length ?? 0,
      newVisits: visits?.length ?? 0,
      upcomingEvents: events?.filter(e => {
        try { return new Date(e.date) >= today; } catch { return false; }
      }).length ?? 0,
      homeChurches: homeChurches?.length ?? 0,
      unreadChats: unreadChats?.length ?? 0,
      totalSermons: sermons?.length ?? 0,
    };
  }, [members, allAppointments, visits, events, homeChurches, unreadChats, sermons]);
  
  const membershipData = useMemo(() => {
    if (!members) return [];

    const memberCountsByMonth: { [key: string]: number } = {};
    const monthLabels: string[] = [];
    const today = new Date();

    // Initialize the last 7 months
    for (let i = 6; i >= 0; i--) {
        const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
        const monthKey = d.toLocaleString('default', { month: 'short', year: '2-digit' });
        memberCountsByMonth[monthKey] = 0;
        monthLabels.push(monthKey);
    }

    members.forEach(member => {
        if (member.createdAt && member.createdAt.toDate) {
            const registrationDate = member.createdAt.toDate();
            const monthKey = registrationDate.toLocaleString('default', { month: 'short', year: '2-digit' });
            
            if (memberCountsByMonth.hasOwnProperty(monthKey)) {
                memberCountsByMonth[monthKey]++;
            }
        }
    });

    return monthLabels.map(label => ({
        name: label,
        "New Members": memberCountsByMonth[label] || 0,
    }));
  }, [members]);


  const isLoading = loadingMembers || loadingRecentAppointments || loadingAllAppointments || loadingVisits || loadingEvents || loadingHomeChurches || loadingUnreadChats || loadingSermons;

  return (
    <div className="space-y-6">
       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Total Members" value={stats.totalMembers} icon={Users} color="orange" isLoading={isLoading} />
        <StatCard title="Total Sermons" value={stats.totalSermons} icon={Clapperboard} color="blue" isLoading={isLoading} />
        <StatCard title="Men" value={stats.men} icon={User} color="blue" isLoading={isLoading} />
        <StatCard title="Women" value={stats.women} icon={User} color="pink" isLoading={isLoading} />
        <StatCard title="Youth" value={stats.youth} icon={PersonStanding} color="teal" isLoading={isLoading} />
        <StatCard title="Kids" value={stats.kids} icon={Baby} color="yellow" isLoading={isLoading} />
        <StatCard title="Physical Members" value={stats.physicalMembers} icon={UserCheck} color="green" isLoading={isLoading} />
        <StatCard title="Online Members" value={stats.onlineMembers} icon={Tv} color="blue" isLoading={isLoading} />
        <StatCard title="Pending Appointments" value={stats.pendingAppointments} icon={Clock} color="red" isLoading={isLoading} />
        <StatCard title="Unread Chats" value={stats.unreadChats} icon={Bot} color="purple" isLoading={isLoading} />
        <StatCard title="New Visits Planned" value={stats.newVisits} icon={UserCheck} color="orange" isLoading={isLoading} />
        <StatCard title="Upcoming Events" value={stats.upcomingEvents} icon={Calendar} color="green" isLoading={isLoading} />
        <StatCard title="Home Churches" value={stats.homeChurches} icon={Home} color="purple" isLoading={isLoading} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg">
          <h3 className="text-lg font-semibold text-gray-700 dark:text-white">Membership Growth</h3>
          <div className="h-72 mt-4">
            {isLoading ? (
                <div className="flex items-center justify-center h-full">
                    <Skeleton className="h-full w-full" />
                </div>
            ) : (
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={membershipData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(200, 200, 200, 0.2)" />
                        <XAxis dataKey="name" tick={{ fill: '#a0aec0' }} />
                        <YAxis tick={{ fill: '#a0aec0' }} allowDecimals={false} />
                        <Tooltip 
                            contentStyle={{ 
                                backgroundColor: '#2d3748', 
                                borderColor: '#4a5568',
                                color: '#ffffff'
                            }}
                            itemStyle={{ color: '#f6ad55' }}
                        />
                        <Line type="monotone" dataKey="New Members" stroke="#f6ad55" strokeWidth={2} fill="rgba(246, 173, 85, 0.2)" dot={{ r: 4 }} activeDot={{ r: 8 }} />
                    </LineChart>
                </ResponsiveContainer>
            )}
          </div>
        </div>

        <RecentAppointmentsCard appointments={recentAppointments} isLoading={isLoading} />
      </div>
    </div>
  );
}


export default function AdminDashboardPage() {
    const { isOpen, toggle, close } = useSidebar();
    const isDesktop = useMediaQuery('(min-width: 1024px)');
    const auth = useAuth();
    const { toast } = useToast();
    const router = useRouter();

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

    return (
        <div className="flex h-full">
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
            <div className="flex-1">
                 {!isDesktop && (
                    <button 
                        onClick={toggle}
                        className="text-gray-500 dark:text-gray-300 p-1 mb-4 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md transition-colors"
                    >
                        <Menu className="h-6 w-6" />
                    </button>
                )}
                <DashboardContent />
            </div>
        </div>
    )
}
