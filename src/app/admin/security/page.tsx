
'use client';

import React from 'react';
import { SecurityTeam } from '@/components/admin/security/security-team';
import { Shield } from 'lucide-react';
import { LeaderHighlight } from '@/components/admin/departments/leader-highlight';

export default function SecurityPage() {
    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                <Shield className="h-8 w-8 text-primary" />
                <div>
                    <h1 className="text-3xl font-bold text-foreground">Security Department</h1>
                    <p className="text-muted-foreground mt-1">Manage all members of the security department.</p>
                </div>
            </div>
            <LeaderHighlight departmentId="security" />
            <SecurityTeam />
        </div>
    )
}
