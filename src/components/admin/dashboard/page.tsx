
// app/admin/page.tsx - Dashboard
'use client';

import React from 'react';
import { DashboardStats } from '@/components/admin/dashboard/dashboard-stats';
import { GrowthChart } from '@/components/admin/dashboard/growth-chart';
import { RecentActivity } from '@/components/admin/dashboard/recent-activity';
import { QuickActions } from '@/components/admin/dashboard/quick-actions';
import { useRouter } from 'next/navigation';
import { useAdmin } from '@/contexts/admin-context';

export default function DashboardRedirect() {
    const router = useRouter();
    const { isLoading, user } = useAdmin();

    React.useEffect(() => {
        if (!isLoading && user) {
            router.replace('/admin/dashboard');
        }
    }, [isLoading, user, router]);

    return null; // Or a loading spinner
}
