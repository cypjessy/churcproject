
'use client';

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useAdmin } from '@/contexts/admin-context';
import { Timestamp } from 'firebase/firestore';
import { formatDistanceToNow } from 'date-fns';
import { ScrollArea } from '@/components/ui/scroll-area';
import { UserPlus } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

interface ActivityItem {
  type: 'member';
  description: string;
  time: string;
  icon: React.ElementType;
}

export function RecentActivity() {
  const { members, isLoading } = useAdmin();

  const combinedActivity = React.useMemo(() => {
    const memberActivities = (members || []).map((member: any) => ({
      type: 'member' as const,
      description: `${member.name} registered.`,
      time: member.createdAt ? formatDistanceToNow(member.createdAt.toDate(), { addSuffix: true }) : 'unknown',
      timestamp: member.createdAt as Timestamp,
      icon: UserPlus,
    }));

    return [...memberActivities]
      .filter(item => item.timestamp)
      .sort((a, b) => b.timestamp.toMillis() - a.timestamp.toMillis())
      .slice(0, 15);
  }, [members]);

  return (
    <Card className="bg-white shadow-sm">
      <CardHeader>
        <CardTitle className="text-gray-800">Recent Activity</CardTitle>
        <CardDescription className="text-gray-500">A live feed of recent church-wide activities.</CardDescription>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-80 pr-4">
          <div className="space-y-4">
            {isLoading && (
              [...Array(5)].map((_, i) => (
                <div key={i} className="flex items-center space-x-4">
                  <Skeleton className="h-8 w-8 rounded-full bg-gray-200" />
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-48 bg-gray-200" />
                    <Skeleton className="h-3 w-24 bg-gray-200" />
                  </div>
                </div>
              ))
            )}
            {!isLoading && combinedActivity.map((item, index) => (
              <div key={index} className="flex items-center">
                <div className="bg-gray-100 p-2 rounded-full mr-4">
                  <item.icon className="h-5 w-5 text-gray-500" />
                </div>
                <div className="flex-grow">
                  <p className="text-sm text-gray-800">{item.description}</p>
                  <p className="text-xs text-gray-500">{item.time}</p>
                </div>
              </div>
            ))}
             {!isLoading && combinedActivity.length === 0 && (
                <div className="text-center text-gray-500 py-10">
                    <p>No recent activity to show.</p>
                </div>
             )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
