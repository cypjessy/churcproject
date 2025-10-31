
'use client';

import React from 'react';
import { BookOpen } from 'lucide-react';
import { SundaySchoolTeam } from '@/components/admin/sunday-school/sunday-school-team';
import { LeaderHighlight } from '@/components/admin/departments/leader-highlight';

export default function SundaySchoolPage() {
    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                <BookOpen className="h-8 w-8 text-primary" />
                <div>
                    <h1 className="text-3xl font-bold text-foreground">Sunday School Department</h1>
                    <p className="text-muted-foreground mt-1">Manage all members of the Sunday School department.</p>
                </div>
            </div>
            <LeaderHighlight departmentId="sunday-school" />
            <SundaySchoolTeam />
        </div>
    )
}
