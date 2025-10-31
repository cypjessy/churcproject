
'use client';

import React from 'react';
import { Users } from 'lucide-react';
import { YouthTeam } from '@/components/admin/youth/youth-team';
import { LeaderHighlight } from '@/components/admin/departments/leader-highlight';

export default function YouthPage() {
    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                <Users className="h-8 w-8 text-primary" />
                <div>
                    <h1 className="text-3xl font-bold text-foreground">Youth Department</h1>
                    <p className="text-muted-foreground mt-1">Manage all members of the youth department.</p>
                </div>
            </div>
            <LeaderHighlight departmentId="youth" />
            <YouthTeam />
        </div>
    )
}
