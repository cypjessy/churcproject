
'use client';

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Timestamp } from 'firebase/firestore';
import { formatDistanceToNow } from 'date-fns';
import { ScrollArea } from '@/components/ui/scroll-area';
import { UserPlus, CalendarPlus, Home } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { motion } from 'framer-motion';

interface ActivityItem {
  id: string;
  type: 'member' | 'event' | 'homeChurch';
  description: string;
  time: string;
  timestamp: Timestamp;
  icon: React.ElementType;
}

export function RecentActivity({ data }: { data: ActivityItem[] }) {

  return (
    <Card className="h-[450px] flex flex-col bg-slate-900/50 border-slate-700/50">
      <CardHeader>
        <CardTitle className="text-white">Recent Activity</CardTitle>
        <CardDescription className="text-slate-400">A live feed of recent church-wide activities.</CardDescription>
      </CardHeader>
      <CardContent className="flex-grow overflow-hidden">
        <ScrollArea className="h-full pr-4 -mr-4">
          <div className="space-y-6">
            {!data ? (
              [...Array(5)].map((_, i) => (
                <div key={i} className="flex items-center space-x-4">
                  <Skeleton className="h-10 w-10 rounded-full bg-slate-700" />
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-48 bg-slate-700" />
                    <Skeleton className="h-3 w-24 bg-slate-700" />
                  </div>
                </div>
              ))
            ) : data.length > 0 ? (
                data.map((item, index) => (
                    <motion.div
                        key={`${item.type}-${item.id}`}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.5, delay: index * 0.1 }}
                        className="flex items-center"
                    >
                        <div className="bg-slate-800 p-3 rounded-full mr-4 shrink-0">
                          <item.icon className="h-5 w-5 text-slate-400" />
                        </div>
                        <div className="flex-grow overflow-hidden">
                          <p className="text-sm text-slate-200 truncate">{item.description}</p>
                          <p className="text-xs text-slate-500">{item.time}</p>
                        </div>
                    </motion.div>
                ))
            ) : (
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
