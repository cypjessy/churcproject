'use client';

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useRealTimeData } from '@/contexts/realtime-context';
import { Users, CalendarClock, Bot, UserCheck } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

const statItems = [
  {
    title: 'Total Members',
    icon: Users,
    getValue: (data: any) => data.members?.length ?? 0,
    color: 'from-blue-500 to-blue-400',
  },
  {
    title: 'Pending Appointments',
    icon: CalendarClock,
    getValue: (data: any) => data.appointments?.filter((a: any) => a.status === 'pending').length ?? 0,
    color: 'from-amber-500 to-amber-400',
  },
  {
    title: 'Unread Chats',
    icon: Bot,
    getValue: (data: any) => data.chats?.filter((c: any) => !c.read).length ?? 0,
    color: 'from-purple-500 to-purple-400',
  },
  {
    title: 'New Visits',
    icon: UserCheck,
    getValue: (data: any) => data.visits?.filter((v: any) => !v.read).length ?? 0,
    color: 'from-green-500 to-green-400',
  },
];

export function DashboardStats() {
  const realTimeData = useRealTimeData();

  if (realTimeData.isLoading) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[...Array(4)].map((_, i) => (
          <Skeleton key={i} className="h-28 rounded-xl" />
        ))}
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {statItems.map((item) => (
        <Card key={item.title} className="bg-white dark:bg-slate-900 shadow-md">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-slate-500 dark:text-slate-400">
              {item.title}
            </CardTitle>
            <item.icon className="h-5 w-5 text-slate-400" />
          </CardHeader>
          <CardContent>
            <div className={`text-3xl font-bold bg-gradient-to-r ${item.color} bg-clip-text text-transparent`}>
              {item.getValue(realTimeData)}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
