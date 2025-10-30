
'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import { format } from 'date-fns';
import { motion } from 'framer-motion';

interface DashboardHeaderProps {
  activeView: 'overview' | 'analytics' | 'operations';
  onViewChange: (view: 'overview' | 'analytics' | 'operations') => void;
  lastUpdated: Date;
}

const views = ['overview', 'analytics', 'operations'];

export function DashboardHeader({ activeView, onViewChange, lastUpdated }: DashboardHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row justify-between sm:items-center p-4 bg-transparent gap-4">
        <div>
            <h1 className="text-2xl font-bold">Dashboard</h1>
            <p className="text-sm text-muted-foreground">Last updated: {format(lastUpdated, "PPP p")}</p>
        </div>
        <div className="flex gap-2 p-1 rounded-full bg-muted/50 border border-border">
          {views.map((view) => (
            <Button
              key={view}
              variant={activeView === view ? 'secondary' : 'ghost'}
              onClick={() => onViewChange(view as 'overview' | 'analytics' | 'operations')}
              className="capitalize rounded-full flex-grow sm:flex-grow-0 relative px-4 py-1.5 h-auto"
            >
              {activeView === view && (
                <motion.div
                  layoutId="active-tab-indicator"
                  className="absolute inset-0 bg-primary rounded-full z-0"
                  transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                />
              )}
              <span className="relative z-10">{view}</span>
            </Button>
          ))}
        </div>
    </div>
  );
}
