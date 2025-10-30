
'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Users, Briefcase } from 'lucide-react';
import { motion } from 'framer-motion';

export function MinistrySnapshot({ data }: { data: { volunteers?: number; budgetUtilization?: number } }) {
  const router = useRouter();
  const volunteerGoal = 50; // Example goal
  const volunteerProgress = data?.volunteers ? (data.volunteers / volunteerGoal) * 100 : 0;
  const impactProgress = data?.budgetUtilization || 0; // Re-using the same data field for a different label

  const resources = [
    {
      label: 'Serving Members',
      value: `${data?.volunteers || 0} / ${volunteerGoal}`,
      progress: volunteerProgress,
      icon: Users,
      color: 'bg-cyan-500'
    },
    {
      label: 'Community Impact',
      value: `${impactProgress}%`,
      progress: impactProgress,
      icon: Briefcase,
      color: 'bg-violet-500'
    },
  ];

  const handleCardClick = () => {
    router.push('/admin/members');
  };

  return (
    <motion.div
        whileHover={{ scale: 1.02, boxShadow: '0px 10px 30px -5px rgba(0, 0, 0, 0.3)' }}
        transition={{ type: 'spring', stiffness: 400, damping: 17 }}
        onClick={handleCardClick}
        className="cursor-pointer h-full"
    >
        <Card className="h-full bg-slate-900/50 border-slate-700/50 transition-all duration-300 hover:border-slate-600 hover:shadow-2xl hover:shadow-primary/20">
        <CardHeader>
            <CardTitle className="text-white">Ministry Snapshot</CardTitle>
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
    </motion.div>
  );
}
