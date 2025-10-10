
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
    <div className="flex flex-col sm:flex-row justify-between sm:items-center p-4 bg-transparent gap-4">
        <div>
            <h1 className="text-2xl font-bold">Dashboard</h1>
            <p className="text-sm text-muted-foreground">Last updated: {format(lastUpdated, "PPP p")}</p>
        </div>
        <div className="flex gap-2">
            <Button variant={activeView === 'overview' ? 'default' : 'outline'} onClick={() => onViewChange('overview')} className="flex-grow sm:flex-grow-0">Overview</Button>
            <Button variant={activeView === 'analytics' ? 'default' : 'outline'} onClick={() => onViewChange('analytics')} className="flex-grow sm:flex-grow-0">Analytics</Button>
            <Button variant={activeView === 'operations' ? 'default' : 'outline'} onClick={() => onViewChange('operations')} className="flex-grow sm:flex-grow-0">Operations</Button>
        </div>
    </div>
  );
}
