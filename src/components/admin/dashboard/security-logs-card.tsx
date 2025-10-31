
'use client';

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { FileText, ShieldCheck, AlertTriangle } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useAdmin } from '@/contexts/admin-context';
import { useMemo } from 'react';
import { cn } from '@/lib/utils';

export function SecurityLogsCard() {
  const { logs, isDataLoading } = useAdmin();

  const securityData = useMemo(() => {
    if (isDataLoading) {
      return null;
    }
    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    
    const recentAuthLogs = logs.filter(log => 
        log.type === 'auth' && 
        (log.action === 'login' || log.action === 'failed-login')
    );
    
    const successfulLogins = recentAuthLogs.filter(log => 
        log.action === 'login' && 
        log.timestamp && 
        log.timestamp.toDate() >= twentyFourHoursAgo
    );
    
    const failedLoginsLast24h = recentAuthLogs.filter(log => 
        log.action === 'failed-login' && 
        log.timestamp && 
        log.timestamp.toDate() >= twentyFourHoursAgo
    );

    const recentFailedLogins = logs.filter(log => 
        log.type === 'auth' && log.action === 'failed-login'
    ).slice(0, 10);

    return {
      successfulLogins,
      failedLoginsLast24h,
      recentFailedLogins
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

  const { successfulLogins, failedLoginsLast24h, recentFailedLogins } = securityData;

  return (
    <Card className="bg-card border-border h-full flex flex-col">
      <CardHeader>
        <CardTitle>Security Overview</CardTitle>
        <CardDescription>Recent login activity and security events.</CardDescription>
      </CardHeader>
      <CardContent className="flex-grow flex flex-col overflow-hidden">
        <div className="grid grid-cols-2 gap-4 mb-4">
            <div className="bg-accent p-4 rounded-lg">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <ShieldCheck className="h-4 w-4" />
                    <span>Successful Logins (24h)</span>
                </div>
                <p className="text-2xl font-bold mt-1">{successfulLogins?.length || 0}</p>
            </div>
            <div className="bg-destructive/10 border border-destructive/20 p-4 rounded-lg">
                <div className="flex items-center gap-2 text-sm text-destructive">
                    <AlertTriangle className="h-4 w-4" />
                    <span>Failed Logins (24h)</span>
                </div>
                 <p className="text-2xl font-bold mt-1 text-destructive">{failedLoginsLast24h.length}</p>
            </div>
        </div>

        <h4 className="text-sm font-medium text-muted-foreground mb-2">Recent Failed Login Attempts</h4>
        <ScrollArea className="flex-grow pr-4 -mr-4 h-48">
          <div className="space-y-4">
            {recentFailedLogins && recentFailedLogins.length > 0 ? (
              recentFailedLogins.map((log) => (
                  <div key={log.id} className="flex items-center gap-3 p-2 rounded-md bg-destructive/10">
                    <AlertTriangle className="h-4 w-4 text-destructive flex-shrink-0" />
                    <div className="flex-grow overflow-hidden">
                      <p className="text-sm font-medium truncate text-destructive">{log.description}</p>
                      <p className="text-xs text-muted-foreground">
                        {log.timestamp ? formatDistanceToNow(log.timestamp.toDate(), { addSuffix: true }) : 'a while ago'}
                      </p>
                    </div>
                  </div>
                )
              )
            ) : (
              <div className="text-center text-sm text-muted-foreground py-8">
                No failed login attempts recently.
              </div>
            )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}

