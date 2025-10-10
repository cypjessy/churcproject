
// app/admin/dashboard/page.tsx
'use client';

import React from 'react';
import { DashboardStats } from '@/components/admin/dashboard/dashboard-stats';
import { GrowthChart } from '@/components/admin/dashboard/growth-chart';
import { RecentActivity } from '@/components/admin/dashboard/recent-activity';
import { QuickActions } from '@/components/admin/dashboard/quick-actions';

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      {/* This h1 and p are removed as per the new design where the header contains the welcome message */}
      
      {/* Stats Grid */}
      <DashboardStats />

      {/* Charts and Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <GrowthChart />
        <RecentActivity />
      </div>

      {/* Quick Actions */}
      <QuickActions />
    </div>
  );
}
