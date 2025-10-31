
'use client';

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { formatDistanceToNow } from 'date-fns';
import { ScrollArea } from '@/components/ui/scroll-area';
import { UserPlus, CalendarPlus, Home, FileText } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { motion } from 'framer-motion';
import { useAdmin } from '@/contexts/admin-context';
import { useMemo } from 'react';

const iconMapping: { [key: string]: React.ElementType } = {
  member: UserPlus,
  event: CalendarPlus,
  homechurch: Home,
  default: FileText,
};

export function RecentActivity() {
  const { logs, isDataLoading } = useAdmin();

  const recentLogs = useMemo(() => {
    if (!logs) return [];
    return logs
      .slice(0, 20)
      .map((item: any) => ({
        ...item,
        time: item.timestamp ? formatDistanceToNow(item.timestamp.toDate(), { addSuffix: true }) : 'unknown',
        icon: iconMapping[item.type] || iconMapping.default,
      }));
  }, [logs]);

  return (
    <Card className="h-[450px] flex flex-col bg-card border-border">
      <CardHeader>
        <CardTitle>Recent Activity</CardTitle>
        <CardDescription>A live feed of recent church-wide activities.</CardDescription>
      </CardHeader>
      <CardContent className="flex-grow overflow-hidden">
        <ScrollArea className="h-full pr-4 -mr-4">
          <div className="space-y-6">
            {isDataLoading ? (
              [...Array(5)].map((_, i) => (
                <div key={i} className="flex items-center space-x-4">
                  <Skeleton className="h-10 w-10 rounded-full" />
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-48" />
                    <Skeleton className="h-3 w-24" />
                  </div>
                </div>
              ))
            ) : recentLogs.length > 0 ? (
                recentLogs.map((item, index) => (
                    <motion.div
                        key={`${item.type}-${item.id}`}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.5, delay: index * 0.1 }}
                        className="flex items-center"
                    >
                        <div className="bg-accent p-3 rounded-full mr-4 shrink-0">
                          <item.icon className="h-5 w-5 text-muted-foreground" />
                        </div>
                        <div className="flex-grow overflow-hidden">
                          <p className="text-sm text-foreground truncate">{item.description}</p>
                          <p className="text-xs text-muted-foreground">{item.time}</p>
                        </div>
                    </motion.div>
                ))
            ) : (
                <div className="text-center text-muted-foreground pt-10">
                    <p>No recent activity to show.</p>
                </div>
            )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
