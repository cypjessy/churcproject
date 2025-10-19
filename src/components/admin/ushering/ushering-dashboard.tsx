
'use client';

import React from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Users, Calendar, MessageSquare, CheckSquare } from 'lucide-react';
import { useAdmin } from '@/contexts/admin-context';
import { Skeleton } from '@/components/ui/skeleton';

export function UsheringDashboard() {
  const { ushers, usherSchedules, isLoading } = useAdmin();

  if (isLoading) {
    return (
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-32" />)}
      </div>
    )
  }

  const nextSunday = new Date();
  nextSunday.setDate(nextSunday.getDate() + (7 - nextSunday.getDay()) % 7);
  
  const thisWeekSchedule = usherSchedules?.find(s => {
    const startDate = s.weekStartDate.toDate();
    return startDate.getDate() === nextSunday.getDate() &&
           startDate.getMonth() === nextSunday.getMonth() &&
           startDate.getFullYear() === nextSunday.getFullYear();
  });

  const ushersOnDuty = thisWeekSchedule ? thisWeekSchedule.assignments.reduce((acc, curr) => acc + curr.ushers.length, 0) : 0;

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Ushers</CardTitle>
          <Users className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{ushers?.length || 0}</div>
          <p className="text-xs text-muted-foreground">active members</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Ushers on Duty (This Week)</CardTitle>
          <CheckSquare className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{ushersOnDuty}</div>
          <p className="text-xs text-muted-foreground">assignments for this week</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Upcoming Schedules</CardTitle>
          <Calendar className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{usherSchedules?.length || 0}</div>
          <p className="text-xs text-muted-foreground">schedules ready</p>
        </CardContent>
      </Card>
       <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Coming Soon</CardTitle>
          <MessageSquare className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">Announcements</div>
          <p className="text-xs text-muted-foreground">feature coming soon</p>
        </CardContent>
      </Card>
    </div>
  );
}
