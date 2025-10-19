'use client';

import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Shield, Users } from 'lucide-react';

export default function SecurityPage() {
    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <Shield className="h-8 w-8 text-primary" />
                <div>
                    <h1 className="text-3xl font-bold text-foreground">Security Department</h1>
                    <p className="text-muted-foreground mt-1">Manage security team members and view department information.</p>
                </div>
            </div>

             <Tabs defaultValue="dashboard" className="w-full">
                <TabsList className="grid w-full grid-cols-1 sm:grid-cols-2">
                    <TabsTrigger value="dashboard">
                        <Shield className="mr-2 h-4 w-4" />
                        Dashboard
                    </TabsTrigger>
                    <TabsTrigger value="team">
                        <Users className="mr-2 h-4 w-4" />
                        Team
                    </TabsTrigger>
                </TabsList>
                <TabsContent value="dashboard" className="mt-6">
                   <div className="text-center py-16 text-muted-foreground">
                        <p>Security dashboard coming soon.</p>
                   </div>
                </TabsContent>
                <TabsContent value="team" className="mt-6">
                    <div className="text-center py-16 text-muted-foreground">
                        <p>Security team management coming soon.</p>
                   </div>
                </TabsContent>
            </Tabs>
        </div>
    )
}
