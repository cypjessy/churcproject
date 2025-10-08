
'use client';

import React, { useMemo, useState } from 'react';
import { AppointmentsTable } from '@/components/admin/appointments/appointments-table';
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
  Star
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useMediaQuery } from '@/hooks/use-media-query';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Inbox } from 'lucide-react';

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
  importantAppointments: {
    label: 'Priority',
    icon: Star,
    gradient: 'from-fuchsia-500 to-purple-600'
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
    { value: 'all', label: 'All Requests', icon: CalendarClock, color: 'bg-slate-700' },
    { value: 'pending', label: 'Pending', icon: Clock, color: 'bg-amber-600' },
    { value: 'priority', label: 'Priority', icon: Star, color: 'bg-fuchsia-600' },
    { value: 'confirmed', label: 'Confirmed', icon: CheckCircle, color: 'bg-green-600' },
    { value: 'rescheduled', label: 'Rescheduled', icon: Repeat, color: 'bg-blue-600' },
    { value: 'cancelled', label: 'Cancelled', icon: XCircle, color: 'bg-red-600' },
];

const StatCard = ({ title, value, icon: Icon, gradient, isLoading }: { title: string, value: number, icon: React.ElementType, gradient: string, isLoading: boolean }) => {
    if (isLoading) {
        return (
            <Card className="bg-white/10 backdrop-blur-lg border border-white/20">
                <CardContent className="pt-6">
                    <Skeleton className="h-24" />
                </CardContent>
            </Card>
        )
    }

    return (
      <Card className="bg-white/10 backdrop-blur-lg border border-white/20 hover:shadow-lg transition-all duration-200 hover:scale-105">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-300 dark:text-slate-400">
                {title}
              </p>
              <p className="text-2xl font-bold text-white dark:text-white mt-1">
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


export default function AppointmentsPage() {
  const { appointments, isLoading, stats, refetchMembers } = useAdmin();
  const [activeTab, setActiveTab] = useState('all');
  const isMobile = useMediaQuery("(max-width: 768px)");

  const { filteredAppointments, importantAppointments } = useMemo(() => {
    const important = appointments.filter(appt => appt.isImportant);
    let filtered;
    if (activeTab === 'all') {
      filtered = appointments;
    } else if (activeTab === 'priority') {
      filtered = important;
    } else {
      filtered = appointments.filter(appt => appt.status === activeTab);
    }
    return { filteredAppointments: filtered, importantAppointments: important };
  }, [appointments, activeTab]);

  const statItems = ['totalAppointments', 'pendingAppointments', 'importantAppointments', 'confirmedAppointments', 'rescheduledAppointments', 'cancelledAppointments'];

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
                <TabsTrigger value="all">
                    <Inbox className="mr-2 h-4 w-4" />
                    All Requests
                </TabsTrigger>
                <TabsTrigger value="priority">
                    <Star className="mr-2 h-4 w-4" />
                    Priority
                    {importantAppointments.length > 0 && <span className="ml-2 bg-yellow-400 text-black text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">{importantAppointments.length}</span>}
                </TabsTrigger>
                 <TabsTrigger value="pending">
                    <Clock className="mr-2 h-4 w-4" />
                    Pending
                </TabsTrigger>
                 <TabsTrigger value="confirmed">
                    <CheckCircle className="mr-2 h-4 w-4" />
                    Confirmed
                </TabsTrigger>
                <TabsTrigger value="rescheduled">
                    <Repeat className="mr-2 h-4 w-4" />
                    Rescheduled
                </TabsTrigger>
                <TabsTrigger value="cancelled">
                    <XCircle className="mr-2 h-4 w-4" />
                    Cancelled
                </TabsTrigger>
            </TabsList>
        </Tabs>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 dark:from-white dark:to-slate-300 bg-clip-text text-transparent">
          Appointments
        </h1>
        <p className="text-slate-600 dark:text-slate-400 mt-2">
          View and manage all user-submitted appointment requests.
        </p>
      </div>

      <section className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {statItems.map(statKey => {
            const config = statConfigs[statKey as keyof typeof statConfigs];
            if (!config) return null;
            let value = 0;
            if (statKey === 'importantAppointments') {
              value = stats.importantAppointments;
            } else {
              value = stats[statKey as keyof typeof stats];
            }
            
            return (
                <StatCard 
                    key={statKey}
                    title={config.label}
                    value={value}
                    icon={config.icon}
                    gradient={config.gradient}
                    isLoading={isLoading}
                />
            )
        })}
      </section>

      <div className="mb-6">
          {renderCategoryFilters()}
      </div>
      
      {isLoading && !appointments.length ? (
        <div className="space-y-4">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      ) : (
        <AppointmentsTable data={filteredAppointments} onRefresh={refetchMembers} />
      )}
    </div>
  );
}
