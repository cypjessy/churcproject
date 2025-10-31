
'use client';

import React from 'react';
import { ClipboardCheck } from 'lucide-react';
import { ProtocolTeam } from '@/components/admin/protocols/protocol-team';
import { LeaderHighlight } from '@/components/admin/departments/leader-highlight';

export default function ProtocolsPage() {
    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                <ClipboardCheck className="h-8 w-8 text-primary" />
                <div>
                    <h1 className="text-3xl font-bold text-foreground">Protocols Department</h1>
                    <p className="text-muted-foreground mt-1">Manage all members of the protocols department.</p>
                </div>
            </div>
            <LeaderHighlight departmentId="protocols" />
            <ProtocolTeam />
        </div>
    )
}
