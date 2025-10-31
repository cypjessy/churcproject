
'use client';

import React from 'react';
import { Trash2 } from 'lucide-react';
import { SanctuaryKeepersTeam } from '@/components/admin/sanctuary-keepers/sanctuary-keepers-team';
import { LeaderHighlight } from '@/components/admin/departments/leader-highlight';

export default function SanctuaryKeepersPage() {
    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                <Trash2 className="h-8 w-8 text-primary" />
                <div>
                    <h1 className="text-3xl font-bold text-foreground">Sanctuary Keepers</h1>
                    <p className="text-muted-foreground mt-1">Manage all members of the sanctuary keeping department.</p>
                </div>
            </div>
            <LeaderHighlight departmentId="sanctuary-keepers" />
            <SanctuaryKeepersTeam />
        </div>
    )
}
