
'use client';

import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ClipboardList, Users, Calendar, MessageSquare, Settings } from 'lucide-react';
import { UsheringDashboard } from '@/components/admin/ushering/ushering-dashboard';
import { UsherTeam } from '@/components/admin/ushering/usher-team';
import { UsherSchedules } from '@/components/admin/ushering/usher-schedules';
import { UsherAnnouncements } from '@/components/admin/ushering/usher-announcements';

export default function UsheringPage() {
    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <ClipboardList className="h-8 w-8 text-primary" />
                <div>
                    <h1 className="text-3xl font-bold text-foreground">Ushering Department</h1>
                    <p className="text-muted-foreground mt-1">Manage team members, schedules, and announcements.</p>
                </div>
            </div>

            <Tabs defaultValue="dashboard" className="w-full">
                <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4">
                    <TabsTrigger value="dashboard">
                        <ClipboardList className="mr-2 h-4 w-4" />
                        Dashboard
                    </TabsTrigger>
                    <TabsTrigger value="team">
                        <Users className="mr-2 h-4 w-4" />
                        Team
                    </TabsTrigger>
                    <TabsTrigger value="schedules">
                        <Calendar className="mr-2 h-4 w-4" />
                        Schedules
                    </TabsTrigger>
                    <TabsTrigger value="announcements">
                        <MessageSquare className="mr-2 h-4 w-4" />
                        Announcements
                    </TabsTrigger>
                </TabsList>
                <TabsContent value="dashboard" className="mt-6">
                    <UsheringDashboard />
                </TabsContent>
                <TabsContent value="team" className="mt-6">
                    <UsherTeam />
                </TabsContent>
                <TabsContent value="schedules" className="mt-6">
                    <UsherSchedules />
                </TabsContent>
                <TabsContent value="announcements" className="mt-6">
                    <UsherAnnouncements />
                </TabsContent>
            </Tabs>
        </div>
    )
}
