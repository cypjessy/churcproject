
'use client';

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useAdmin } from '@/contexts/admin-context';
import { Timestamp } from 'firebase/firestore';
import { formatDistanceToNow } from 'date-fns';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Bot, UserPlus } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

interface ActivityItem {
  type: 'member' | 'chat';
  description: string;
  time: string;
  icon: React.ElementType;
}

export function RecentActivity() {
  const { members, chats, isLoading } = useAdmin();

  const combinedActivity = React.useMemo(() => {
    const memberActivities = (members || []).map((member: any) => ({
      type: 'member' as const,
      description: `${member.name} registered.`,
      time: member.createdAt ? formatDistanceToNow(member.createdAt.toDate(), { addSuffix: true }) : 'unknown',
      timestamp: member.createdAt as Timestamp,
      icon: UserPlus,
    }));

    const chatActivities = (chats || []).map((chat: any) => ({
      type: 'chat' as const,
      description: `New chat started: "${chat.firstMessage?.substring(0, 30)}..."`,
      time: chat.startTime ? formatDistanceToNow(chat.startTime.toDate(), { addSuffix: true }) : 'unknown',
      timestamp: chat.startTime as Timestamp,
      icon: Bot,
    }));

    return [...memberActivities, ...chatActivities]
      .filter(item => item.timestamp)
      .sort((a, b) => b.timestamp.toMillis() - a.timestamp.toMillis())
      .slice(0, 15);
  }, [members, chats]);

  return (
    <Card className="bg-white/10 backdrop-blur-lg border border-white/20 shadow-md">
      <CardHeader>
        <CardTitle>Recent Activity</CardTitle>
        <CardDescription>A live feed of recent church-wide activities.</CardDescription>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-80 pr-4">
          <div className="space-y-4">
            {isLoading && (
              [...Array(5)].map((_, i) => (
                <div key={i} className="flex items-center space-x-4">
                  <Skeleton className="h-8 w-8 rounded-full" />
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-48" />
                    <Skeleton className="h-3 w-24" />
                  </div>
                </div>
              ))
            )}
            {!isLoading && combinedActivity.map((item, index) => (
              <div key={index} className="flex items-center">
                <div className="bg-slate-100/10 dark:bg-slate-800/50 p-2 rounded-full mr-4">
                  <item.icon className="h-5 w-5 text-slate-400" />
                </div>
                <div className="flex-grow">
                  <p className="text-sm text-slate-200 dark:text-slate-200">{item.description}</p>
                  <p className="text-xs text-slate-400 dark:text-slate-400">{item.time}</p>
                </div>
              </div>
            ))}
             {!isLoading && combinedActivity.length === 0 && (
                <div className="text-center text-slate-500 py-10">
                    <p>No recent activity to show.</p>
                </div>
             )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
