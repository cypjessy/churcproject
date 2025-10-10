
// app/admin/page.tsx - Dashboard
'use client';

import React from 'react';
import { DashboardStats } from '@/components/admin/dashboard/dashboard-stats';
import { GrowthChart } from '@/components/admin/dashboard/growth-chart';
import { RecentActivity } from '@/components/admin/dashboard/recent-activity';
import { QuickActions } from '@/components/admin/dashboard/quick-actions';

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">
            Dashboard
          </h1>
          <p className="text-muted-foreground mt-2">
            Welcome to your church management command center
          </p>
        </div>
      </div>
      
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
