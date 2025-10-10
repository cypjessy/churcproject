
'use client';

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useAdmin } from '@/contexts/admin-context';
import { Timestamp } from 'firebase/firestore';
import { formatDistanceToNow } from 'date-fns';
import { ScrollArea } from '@/components/ui/scroll-area';
import { UserPlus, CalendarPlus, Home } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

interface ActivityItem {
  id: string;
  type: 'member' | 'event' | 'homeChurch';
  description: string;
  time: string;
  timestamp: Timestamp;
  icon: React.ElementType;
}

export function RecentActivity() {
  const { members, events, homeChurches, isLoading } = useAdmin();

  const combinedActivity = React.useMemo(() => {
    const memberActivities = (members || []).map((item: any) => ({
      id: item.id,
      type: 'member' as const,
      description: `${item.name} registered as a new member.`,
      time: item.createdAt ? formatDistanceToNow(item.createdAt.toDate(), { addSuffix: true }) : 'unknown',
      timestamp: item.createdAt as Timestamp,
      icon: UserPlus,
    }));

    const eventActivities = (events || []).map((item: any) => ({
        id: item.id,
        type: 'event' as const,
        description: `New event created: "${item.title}".`,
        time: item.createdAt ? formatDistanceToNow(item.createdAt.toDate(), { addSuffix: true }) : 'unknown',
        timestamp: item.createdAt as Timestamp,
        icon: CalendarPlus,
    }));

    const homeChurchActivities = (homeChurches || []).map((item: any) => ({
        id: item.id,
        type: 'homeChurch' as const,
        description: `New group registered: "${item.groupName}".`,
        time: item.createdAt ? formatDistanceToNow(item.createdAt.toDate(), { addSuffix: true }) : 'unknown',
        timestamp: item.createdAt as Timestamp,
        icon: Home,
    }));

    return [...memberActivities, ...eventActivities, ...homeChurchActivities]
      .filter(item => item.timestamp)
      .sort((a, b) => b.timestamp.toMillis() - a.timestamp.toMillis())
      .slice(0, 20);
  }, [members, events, homeChurches]);

  return (
    <Card className="h-[450px] flex flex-col bg-slate-900/50 border-slate-700/50">
      <CardHeader>
        <CardTitle className="text-white">Recent Activity</CardTitle>
        <CardDescription className="text-slate-400">A live feed of recent church-wide activities.</CardDescription>
      </CardHeader>
      <CardContent className="flex-grow overflow-hidden">
        <ScrollArea className="h-full pr-4 -mr-4">
          <div className="space-y-6">
            {isLoading && (
              [...Array(5)].map((_, i) => (
                <div key={i} className="flex items-center space-x-4">
                  <Skeleton className="h-10 w-10 rounded-full bg-slate-700" />
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-48 bg-slate-700" />
                    <Skeleton className="h-3 w-24 bg-slate-700" />
                  </div>
                </div>
              ))
            )}
            {!isLoading && combinedActivity.map((item) => (
              <div key={item.type + item.id} className="flex items-center">
                <div className="bg-slate-800 p-3 rounded-full mr-4">
                  <item.icon className="h-5 w-5 text-slate-400" />
                </div>
                <div className="flex-grow">
                  <p className="text-sm text-slate-200">{item.description}</p>
                  <p className="text-xs text-slate-500">{item.time}</p>
                </div>
              </div>
            ))}
             {!isLoading && combinedActivity.length === 0 && (
                <div className="text-center text-slate-500 pt-10">
                    <p>No recent activity to show.</p>
                </div>
             )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
