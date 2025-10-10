
'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import { format } from 'date-fns';

interface DashboardHeaderProps {
  activeView: 'overview' | 'analytics' | 'operations';
  onViewChange: (view: 'overview' | 'analytics' | 'operations') => void;
  lastUpdated: Date;
}

export function DashboardHeader({ activeView, onViewChange, lastUpdated }: DashboardHeaderProps) {
  return (
    <div className="flex justify-between items-center p-4 bg-transparent">
        <div>
            <h1 className="text-2xl font-bold">Dashboard</h1>
            <p className="text-sm text-muted-foreground">Last updated: {format(lastUpdated, "PPP p")}</p>
        </div>
        <div className="flex gap-2">
            <Button variant={activeView === 'overview' ? 'default' : 'outline'} onClick={() => onViewChange('overview')}>Overview</Button>
            <Button variant={activeView === 'analytics' ? 'default' : 'outline'} onClick={() => onViewChange('analytics')}>Analytics</Button>
            <Button variant={activeView === 'operations' ? 'default' : 'outline'} onClick={() => onViewChange('operations')}>Operations</Button>
        </div>
    </div>
  );
}
