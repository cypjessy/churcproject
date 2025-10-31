
'use client';

import React from 'react';
import { ClipboardList } from 'lucide-react';
import { UsherTeam } from '@/components/admin/ushering/usher-team';
import { LeaderHighlight } from '@/components/admin/departments/leader-highlight';

export default function UsheringPage() {
    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                <ClipboardList className="h-8 w-8 text-primary" />
                <div>
                    <h1 className="text-3xl font-bold text-foreground">Ushering Department</h1>
                    <p className="text-muted-foreground mt-1">Manage all members of the ushering department.</p>
                </div>
            </div>
            <LeaderHighlight departmentId="ushering" />
            <UsherTeam />
        </div>
    )
}
