'use client';

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { FileText, ShieldCheck, AlertTriangle } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useAdmin } from '@/contexts/admin-context';
import { useMemo } from 'react';

export function SecurityLogsCard() {
  const { logs, isDataLoading } = useAdmin();

  const securityData = useMemo(() => {
    if (isDataLoading) {
      return null;
    }
    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const recentLogs = logs.filter(log => log.timestamp && log.timestamp.toDate() >= twentyFourHoursAgo);
    
    const successfulLogins = recentLogs.filter(log => log.type === 'auth' && log.action === 'login');
    const failedLogins = recentLogs.filter(log => log.type === 'auth' && log.action === 'failed-login');

    return {
      logins: successfulLogins,
      failedLogins: failedLogins.length,
      risks: 0, // Placeholder for future risk detection
    };
  }, [logs, isDataLoading]);

  if (isDataLoading || !securityData) {
    return (
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle>Security Overview</CardTitle>
          <CardDescription>Recent login activity and security events.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[300px] w-full flex items-center justify-center">
            <Skeleton className="h-full w-full" />
          </div>
        </CardContent>
      </Card>
    );
  }

  const { logins, failedLogins, risks } = securityData;

  return (
    <Card className="bg-card border-border h-full flex flex-col">
      <CardHeader>
        <CardTitle>Security Overview</CardTitle>
        <CardDescription>Recent login activity and security events.</CardDescription>
      </CardHeader>
      <CardContent className="flex-grow flex flex-col">
        <div className="grid grid-cols-2 gap-4 mb-4">
            <div className="bg-accent p-4 rounded-lg">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <ShieldCheck className="h-4 w-4" />
                    <span>Successful Logins (24h)</span>
                </div>
                <p className="text-2xl font-bold mt-1">{logins?.length || 0}</p>
            </div>
            <div className="bg-destructive/10 border border-destructive/20 p-4 rounded-lg">
                <div className="flex items-center gap-2 text-sm text-destructive">
                    <AlertTriangle className="h-4 w-4" />
                    <span>Risks / Failed Logins</span>
                </div>
                 <p className="text-2xl font-bold mt-1 text-destructive">{failedLogins + risks}</p>
            </div>
        </div>

        <h4 className="text-sm font-medium text-muted-foreground mb-2">Recent Logins</h4>
        <ScrollArea className="flex-grow pr-4 -mr-4">
          <div className="space-y-4">
            {logins && logins.length > 0 ? (
              logins.slice(0, 5).map((log) => (
                <div key={log.id} className="flex items-center gap-3">
                  <FileText className="h-4 w-4 text-muted-foreground" />
                  <div className="flex-grow">
                    <p className="text-sm font-medium truncate">{log.description}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatDistanceToNow(log.timestamp.toDate(), { addSuffix: true })}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center text-sm text-muted-foreground py-8">
                No recent login activity.
              </div>
            )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
