
'use client';

import React, { useMemo } from 'react';
import { useAdmin } from '@/contexts/admin-context';
import { useCollection, useFirestore } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { FileText, Calendar, User, GitBranch } from 'lucide-react';
import { formatDetailedDate } from '@/lib/date-utils';
import type { Log } from '@/contexts/admin-context';

const getLogIcon = (type: string) => {
    switch (type) {
        case 'auth': return User;
        case 'member': return User;
        case 'appointment': return Calendar;
        case 'department': return GitBranch;
        default: return FileText;
    }
};

const getLogActionVariant = (action: string) => {
    switch(action) {
        case 'create': return 'default';
        case 'update': return 'secondary';
        case 'delete': return 'destructive';
        case 'login': return 'outline';
        case 'sms_sent': return 'secondary';
        default: return 'outline';
    }
}

export default function LogsPage() {
    const firestore = useFirestore();
    const logsQuery = useMemo(() => {
        if (!firestore) return null;
        return query(collection(firestore, 'logs'), orderBy('timestamp', 'desc'));
    }, [firestore]);

    const { data: logs, isLoading } = useCollection<Log>(logsQuery);

    return (
        <div className="space-y-6">
        <div>
            <h1 className="text-3xl font-bold text-foreground">Activity Logs</h1>
            <p className="text-muted-foreground mt-2">
            A chronological history of important system events and admin actions.
            </p>
        </div>

        <Card>
            <CardHeader>
                <CardTitle>All Activities</CardTitle>
                <CardDescription>All recorded events are shown here, with the most recent at the top.</CardDescription>
            </CardHeader>
            <CardContent>
            {isLoading ? (
                <div className="space-y-4">
                {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-20 w-full" />)}
                </div>
            ) : logs && logs.length > 0 ? (
                <div className="space-y-3 max-h-[70vh] overflow-y-auto pr-2">
                {logs.map((log) => {
                    const LogIcon = getLogIcon(log.type);
                    return (
                        <div key={log.id} className="border p-4 rounded-lg bg-background flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                            <div className="flex items-center gap-4">
                                <div className="bg-accent p-3 rounded-full">
                                    <LogIcon className="h-5 w-5 text-muted-foreground" />
                                </div>
                                <div>
                                    <p className="text-foreground font-medium">{log.description}</p>
                                    <div className="text-xs text-muted-foreground flex items-center gap-2 mt-1">
                                        <Calendar className="h-3 w-3" />
                                        <span>{formatDetailedDate(log.timestamp)}</span>
                                        {log.userId && (
                                            <>
                                                <span className="mx-1">|</span>
                                                <User className="h-3 w-3" />
                                                <span>{log.userId}</span>
                                            </>
                                        )}
                                    </div>
                                </div>
                            </div>
                            <div className="flex justify-end sm:justify-normal gap-2">
                                <Badge variant="outline" className="capitalize">{log.type}</Badge>
                                <Badge variant={getLogActionVariant(log.action)} className="capitalize">{log.action}</Badge>
                            </div>
                        </div>
                    );
                })}
                </div>
            ) : (
                <div className="text-muted-foreground text-center py-10 flex flex-col items-center gap-4">
                <FileText className="h-12 w-12" />
                <p>No activity logs found yet.</p>
                </div>
            )}
            </CardContent>
        </Card>
        </div>
    );
}

