
'use client';

import React, { useMemo, useState } from 'react';
import { useCollection, useFirestore } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { FileText, Calendar, User, GitBranch, ArrowRight, Shield, HandCoins, Home, MessageSquare, UserCheck, Eye } from 'lucide-react';
import { formatDetailedDate } from '@/lib/date-utils';
import type { Log } from '@/contexts/admin-context';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const logTypeConfig = {
    auth: { icon: Shield, label: 'Auth' },
    member: { icon: User, label: 'Members' },
    appointment: { icon: Calendar, label: 'Appointments' },
    visit: { icon: UserCheck, label: 'Visits' },
    department: { icon: GitBranch, label: 'Departments' },
    giving: { icon: HandCoins, label: 'Givings' },
    event: { icon: Calendar, label: 'Events' },
    sermon: { icon: Eye, label: 'Sermons' },
    homechurch: { icon: Home, label: 'Home Churches' },
    sms: { icon: MessageSquare, label: 'SMS' },
    default: { icon: FileText, label: 'General' },
};

const getLogIcon = (type: string) => {
    return (logTypeConfig[type as keyof typeof logTypeConfig] || logTypeConfig.default).icon;
};

const getLogActionVariant = (action: string) => {
    switch(action) {
        case 'create': return 'default';
        case 'update': return 'secondary';
        case 'delete': return 'destructive';
        case 'login':
        case 'sms_sent':
        default: return 'outline';
    }
}

const StatCard = ({ title, value, icon: Icon, isLoading }: { title: string, value: number, icon: React.ElementType, isLoading: boolean }) => (
    <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{title}</CardTitle>
            <Icon className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
            {isLoading ? <Skeleton className="h-8 w-1/2" /> : <div className="text-2xl font-bold">{value}</div>}
        </CardContent>
    </Card>
);

export default function LogsPage() {
    const firestore = useFirestore();
    const [activeTab, setActiveTab] = useState('all');

    const logsQuery = useMemo(() => {
        if (!firestore) return null;
        return query(collection(firestore, 'logs'), orderBy('timestamp', 'desc'));
    }, [firestore]);

    const { data: logs, isLoading } = useCollection<Log>(logsQuery);

    const logStats = useMemo(() => {
        if (!logs) return { total: 0, auth: 0, member: 0, appointment: 0, visit: 0 };
        return {
            total: logs.length,
            auth: logs.filter(log => log.type === 'auth').length,
            member: logs.filter(log => log.type === 'member').length,
            appointment: logs.filter(log => log.type === 'appointment').length,
            visit: logs.filter(log => log.type === 'visit').length,
        };
    }, [logs]);

    const filteredLogs = useMemo(() => {
        if (activeTab === 'all') return logs;
        return logs?.filter(log => log.type === activeTab);
    }, [logs, activeTab]);
    
    const filterTabs = ['all', 'auth', 'member', 'appointment', 'visit', 'department', 'giving', 'event', 'sermon', 'homechurch'];

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-foreground">Activity Logs</h1>
                <p className="text-muted-foreground mt-2">
                    A chronological history of important system events and admin actions.
                </p>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                <StatCard title="Total Logs" value={logStats.total} icon={FileText} isLoading={isLoading} />
                <StatCard title="Auth Events" value={logStats.auth} icon={Shield} isLoading={isLoading} />
                <StatCard title="Member Activity" value={logStats.member} icon={User} isLoading={isLoading} />
                <StatCard title="Appointments" value={logStats.appointment} icon={Calendar} isLoading={isLoading} />
                <StatCard title="Visits" value={logStats.visit} icon={UserCheck} isLoading={isLoading} />
            </div>

            <Card>
                <CardHeader>
                    <Tabs value={activeTab} onValueChange={setActiveTab}>
                        <TabsList className="h-auto flex-wrap justify-start">
                             {filterTabs.map(tab => (
                                <TabsTrigger key={tab} value={tab} className="capitalize">{tab}</TabsTrigger>
                            ))}
                        </TabsList>
                    </Tabs>
                </CardHeader>
                <CardContent>
                    {isLoading ? (
                        <div className="space-y-4">
                            {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-20 w-full" />)}
                        </div>
                    ) : filteredLogs && filteredLogs.length > 0 ? (
                        <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-2">
                            {filteredLogs.map((log) => {
                                const LogIcon = getLogIcon(log.type);
                                return (
                                    <div key={log.id} className="border p-4 rounded-lg bg-background flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                                        <div className="flex items-center gap-4">
                                            <div className="bg-accent p-3 rounded-full">
                                                <LogIcon className="h-5 w-5 text-muted-foreground" />
                                            </div>
                                            <div>
                                                <p className="text-foreground font-medium">{log.description}</p>
                                                <div className="text-xs text-muted-foreground flex items-center gap-2 mt-1 flex-wrap">
                                                    <Calendar className="h-3 w-3" />
                                                    <span>{formatDetailedDate(log.timestamp)}</span>
                                                    {log.userId && (
                                                        <>
                                                            <span className="mx-1">|</span>
                                                            <User className="h-3 w-3" />
                                                            <span className="truncate max-w-[100px] sm:max-w-[150px]">{log.userId}</span>
                                                        </>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex justify-end sm:justify-normal gap-2 shrink-0">
                                            <Badge variant="outline" className="capitalize">{(logTypeConfig[log.type as keyof typeof logTypeConfig] || logTypeConfig.default).label}</Badge>
                                            <Badge variant={getLogActionVariant(log.action)} className="capitalize">{log.action.replace('_', ' ')}</Badge>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="text-muted-foreground text-center py-10 flex flex-col items-center gap-4">
                            <FileText className="h-12 w-12" />
                            <p>No activity logs found for this filter.</p>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
