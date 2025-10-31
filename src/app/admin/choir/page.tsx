
'use client';

import React from 'react';
import { Music } from 'lucide-react';
import { ChoirTeam } from '@/components/admin/choir/choir-team';
import { LeaderHighlight } from '@/components/admin/departments/leader-highlight';

export default function ChoirPage() {
    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                <Music className="h-8 w-8 text-primary" />
                <div>
                    <h1 className="text-3xl font-bold text-foreground">Choir Department</h1>
                    <p className="text-muted-foreground mt-1">Manage all members of the choir department.</p>
                </div>
            </div>
            <LeaderHighlight departmentId="choir" />
            <ChoirTeam />
        </div>
    )
}
