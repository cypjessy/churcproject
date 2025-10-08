
'use client';

import React from 'react';
import { VisitsTable } from '@/components/admin/visits/visits-table';
import { useAdmin } from '@/contexts/admin-context';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent } from '@/components/ui/card';
import { Eye, CalendarDays, MailOpen } from 'lucide-react';

const StatCard = ({ title, value, icon: Icon, gradient, isLoading }: { title: string, value: number, icon: React.ElementType, gradient: string, isLoading: boolean }) => {
    if (isLoading) {
        return (
            <Card>
                <CardContent className="pt-6">
                    <Skeleton className="h-24" />
                </CardContent>
            </Card>
        )
    }

    return (
      <Card className="bg-white/10 backdrop-blur-lg border border-white/20 hover:shadow-lg transition-all duration-200 hover:scale-105">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-300 dark:text-slate-400">
                {title}
              </p>
              <p className="text-2xl font-bold text-white dark:text-white mt-1">
                {value}
              </p>
            </div>
            <div className={`p-3 rounded-xl bg-gradient-to-br ${gradient}`}>
              <Icon className="h-6 w-6 text-white" />
            </div>
          </div>
        </CardContent>
      </Card>
    );
};

export default function VisitsPage() {
  const { visits, stats, isLoading } = useAdmin();

  const statItems = [
    {
        key: 'totalVisits',
        label: 'Total Visits',
        icon: Eye,
        gradient: 'from-blue-500 to-cyan-500'
    },
    {
        key: 'visitsThisMonth',
        label: 'Visits This Month',
        icon: CalendarDays,
        gradient: 'from-purple-500 to-violet-500'
    },
    {
        key: 'unreadVisits',
        label: 'Unread Visits',
        icon: MailOpen,
        gradient: 'from-amber-500 to-orange-500'
    }
  ];

  const renderSkeleton = () => (
     <Card className="bg-white/10 backdrop-blur-lg border border-white/20">
        <div className="p-6">
            <div className="space-y-4">
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-48 w-full" />
            </div>
        </div>
     </Card>
  );

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold bg-gradient-to-r from-green-400 to-teal-400 bg-clip-text text-transparent">
          Planned Visits
        </h1>
        <p className="text-slate-400 mt-2">
          Review and manage all planned visits from new visitors.
        </p>
      </div>
      
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {statItems.map(item => (
            <StatCard 
                key={item.key}
                title={item.label}
                value={stats[item.key as keyof typeof stats]}
                icon={item.icon}
                gradient={item.gradient}
                isLoading={isLoading}
            />
        ))}
      </section>

      {isLoading && !visits.length ? renderSkeleton() : <VisitsTable data={visits} />}
    </div>
  );
}
