
'use client';

import React, { useMemo, useState, useCallback, useEffect } from 'react';
import { AppointmentsTable } from '@/app/admin/appointments/appointments-table';
import { useAdmin } from '@/contexts/admin-context';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent } from '@/components/ui/card';
import {
  CalendarClock,
  Clock,
  CheckCircle,
  XCircle,
  ChevronDown,
  Repeat,
  Inbox,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useMediaQuery } from '@/hooks/use-media-query';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useFirestore, useCollection } from '@/firebase';
import { collection, query, orderBy, limit, startAfter, getDocs, DocumentData } from 'firebase/firestore';

const statConfigs = {
  totalAppointments: { 
    label: 'Total Requests', 
    icon: CalendarClock, 
    gradient: 'from-blue-500 to-cyan-500'
  },
  pendingAppointments: { 
    label: 'Pending', 
    icon: Clock, 
    gradient: 'from-amber-500 to-yellow-500'
  },
  confirmedAppointments: { 
    label: 'Confirmed', 
    icon: CheckCircle, 
    gradient: 'from-green-500 to-emerald-500'
  },
  rescheduledAppointments: {
    label: 'Rescheduled',
    icon: Repeat,
    gradient: 'from-blue-500 to-indigo-500'
  },
  cancelledAppointments: { 
    label: 'Cancelled', 
    icon: XCircle, 
    gradient: 'from-red-500 to-rose-500'
  },
};

const filterCategories = [
    { value: 'all', label: 'All Requests', icon: Inbox },
    { value: 'pending', label: 'Pending', icon: Clock },
    { value: 'confirmed', label: 'Confirmed', icon: CheckCircle },
    { value: 'rescheduled', label: 'Rescheduled', icon: Repeat },
    { value: 'cancelled', label: 'Cancelled', icon: XCircle },
];

const StatCard = ({ title, value, icon: Icon, gradient, isLoading }: { title: string, value: number, icon: React.ElementType, gradient: string, isLoading: boolean }) => {
    if (isLoading) {
        return (
            <Card className="bg-card">
                <CardContent className="pt-6">
                    <Skeleton className="h-24" />
                </CardContent>
            </Card>
        )
    }

    return (
      <Card className="bg-card border-border transition-all duration-200 hover:scale-105 hover:shadow-lg">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">
                {title}
              </p>
              <p className="text-2xl font-bold text-foreground mt-1">
                {value}
              </p>
            </div>
            <div className={`p-3 rounded-xl bg-gradient-to-br ${gradient}`}>
              <Icon className="h-6 w-6 text-white" />
            </div>
          </div>
        </CardContent>
      </Card>
    );
};

const PAGE_SIZE = 20;

export default function AppointmentsPage() {
  const { stats, isDataLoading: isStatsLoading } = useAdmin();
  const [activeTab, setActiveTab] = useState('all');
  const isMobile = useMediaQuery("(max-width: 768px)");
  const firestore = useFirestore();

  const [appointments, setAppointments] = useState<DocumentData[]>([]);
  const [lastDoc, setLastDoc] = useState<DocumentData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasMore, setHasMore] = useState(true);

  const buildQuery = useCallback(() => {
    if (!firestore) return null;
    let q = query(collection(firestore, 'appointments'), orderBy('createdAt', 'desc'));
    return q;
  }, [firestore]);

  const fetchAppointments = useCallback(async (isInitial = false) => {
    const q = buildQuery();
    if (!q) return;

    setIsLoading(true);
    try {
      const queryWithPagination = lastDoc && !isInitial
        ? query(q, startAfter(lastDoc), limit(PAGE_SIZE))
        : query(q, limit(PAGE_SIZE));

      const snapshot = await getDocs(queryWithPagination);
      const newAppointments = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

      setAppointments(prev => isInitial ? newAppointments : [...prev, ...newAppointments]);
      setLastDoc(snapshot.docs[snapshot.docs.length - 1]);
      setHasMore(newAppointments.length === PAGE_SIZE);
    } catch (error) {
      console.error("Error fetching appointments: ", error);
    } finally {
      setIsLoading(false);
    }
  }, [buildQuery, lastDoc]);

  useEffect(() => {
    fetchAppointments(true);
  }, [buildQuery]);


  const filteredAppointments = useMemo(() => {
    if (activeTab === 'all') {
      return appointments;
    }
    return appointments.filter(appt => appt.status === activeTab);
  }, [appointments, activeTab]);

  const statItems = ['totalAppointments', 'pendingAppointments', 'confirmedAppointments', 'rescheduledAppointments', 'cancelledAppointments'];

  const renderCategoryFilters = () => {
    if (isMobile) {
        const activeCategory = filterCategories.find(c => c.value === activeTab);
        return (
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="outline" className="w-full justify-between">
                       <div className="flex items-center gap-2">
                           {activeCategory && <activeCategory.icon className="h-4 w-4" />}
                           {activeCategory?.label || 'Select Status'}
                       </div>
                       <ChevronDown className="h-4 w-4" />
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-[--radix-dropdown-menu-trigger-width]">
                    {filterCategories.map(({ value, label, icon: Icon }) => (
                         <DropdownMenuItem key={value} onSelect={() => setActiveTab(value)}>
                            <Icon className="mr-2 h-4 w-4" />
                            {label}
                        </DropdownMenuItem>
                    ))}
                </DropdownMenuContent>
            </DropdownMenu>
        )
    }

    return (
         <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList>
                {filterCategories.map(({ value, label, icon: Icon }) => (
                    <TabsTrigger key={value} value={value}>
                        <Icon className="mr-2 h-4 w-4" />
                        {label}
                    </TabsTrigger>
                ))}
            </TabsList>
        </Tabs>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">
          Appointments
        </h1>
        <p className="text-muted-foreground mt-2">
          View and manage all user-submitted appointment requests.
        </p>
      </div>

      <section className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {statItems.map(statKey => {
            const config = statConfigs[statKey as keyof typeof statConfigs];
            if (!config) return null;
            const value = stats[statKey as keyof typeof stats];
            
            return (
                <StatCard 
                    key={statKey}
                    title={config.label}
                    value={value}
                    icon={config.icon}
                    gradient={config.gradient}
                    isLoading={isStatsLoading}
                />
            )
        })}
      </section>

      <div className="mb-6">
          {renderCategoryFilters()}
      </div>
      
      <AppointmentsTable data={filteredAppointments} isLoading={isLoading && appointments.length === 0} />
       {hasMore && !isLoading && (
        <div className="text-center mt-6">
          <Button onClick={() => fetchAppointments()} variant="outline">
            Load More
          </Button>
        </div>
      )}
    </div>
  );
}
