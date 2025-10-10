
'use client';

import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Users, Briefcase } from 'lucide-react';

export function ResourceAllocation({ data }: { data: { volunteers?: number; budgetUtilization?: number } }) {
  const volunteerGoal = 50; // Example goal
  const volunteerProgress = data?.volunteers ? (data.volunteers / volunteerGoal) * 100 : 0;
  const budgetProgress = data?.budgetUtilization || 0;

  const resources = [
    {
      label: 'Active Volunteers',
      value: `${data?.volunteers || 0} / ${volunteerGoal}`,
      progress: volunteerProgress,
      icon: Users,
      color: 'bg-cyan-500'
    },
    {
      label: 'Budget Utilization',
      value: `${budgetProgress}%`,
      progress: budgetProgress,
      icon: Briefcase,
      color: 'bg-violet-500'
    },
  ];

  return (
    <Card className="h-full bg-slate-900/50 border-slate-700/50">
      <CardHeader>
        <CardTitle className="text-white">Resource Allocation</CardTitle>
      </CardHeader>
      <CardContent className="space-y-8">
        {resources.map((resource) => (
          <div key={resource.label}>
            <div className="flex justify-between items-center mb-2">
              <div className="flex items-center gap-2">
                <resource.icon className="h-4 w-4 text-slate-400" />
                <span className="text-sm font-medium text-slate-300">{resource.label}</span>
              </div>
              <span className="text-sm font-bold text-white">{resource.value}</span>
            </div>
            <Progress value={resource.progress} indicatorClassName={resource.color} />
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
