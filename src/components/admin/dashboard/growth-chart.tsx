
'use client';

import React, { useMemo } from 'react';
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useAdmin } from '@/contexts/admin-context';
import { Timestamp } from 'firebase/firestore';
import { Skeleton } from '@/components/ui/skeleton';

interface Member {
  createdAt: Timestamp;
}

export function GrowthChart() {
  const { members, isLoading } = useAdmin();

  const chartData = useMemo(() => {
    if (!members) return [];

    const monthCounts = new Map<string, number>();
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
    sixMonthsAgo.setDate(1);

    // Initialize the last 6 months
    for (let i = 0; i < 6; i++) {
      const date = new Date(sixMonthsAgo.getFullYear(), sixMonthsAgo.getMonth() + i, 1);
      const monthKey = date.toLocaleString('default', { month: 'short' });
      monthCounts.set(monthKey, 0);
    }
    
    (members as Member[]).forEach(member => {
      if (member.createdAt) {
        const registrationDate = member.createdAt.toDate();
        if (registrationDate >= sixMonthsAgo) {
          const monthKey = registrationDate.toLocaleString('default', { month: 'short' });
          monthCounts.set(monthKey, (monthCounts.get(monthKey) || 0) + 1);
        }
      }
    });

    return Array.from(monthCounts.entries()).map(([name, total]) => ({ name, total }));
  }, [members]);

  return (
    <Card className="bg-white/10 backdrop-blur-lg border border-white/20 shadow-md">
      <CardHeader>
        <CardTitle>Member Growth</CardTitle>
        <CardDescription>New member registrations over the last 6 months.</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
            <div className="h-[300px] w-full flex items-center justify-center">
                <Skeleton className="h-full w-full" />
            </div>
        ) : (
            <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData}>
                <XAxis dataKey="name" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} allowDecimals={false}/>
                <Tooltip 
                    cursor={{ fill: 'rgba(128,128,128,0.1)' }}
                    contentStyle={{ 
                        background: 'rgba(50,50,50,0.8)',
                        backdropFilter: 'blur(10px)',
                        border: '1px solid rgba(255,255,255,0.2)',
                        color: '#fff',
                        borderRadius: '0.5rem'
                    }} 
                />
                <Bar dataKey="total" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
            </BarChart>
            </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}
