
'use client';

import React, { useMemo } from 'react';
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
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
    <Card className="bg-slate-900/50 border-slate-700/50">
      <CardHeader>
        <CardTitle className="text-white">Member Growth</CardTitle>
        <CardDescription className="text-slate-400">New member registrations over the last 6 months.</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
            <div className="h-[300px] w-full flex items-center justify-center">
                <Skeleton className="h-full w-full bg-slate-800" />
            </div>
        ) : (
            <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsla(var(--border), 0.5)" />
                <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} allowDecimals={false}/>
                <Tooltip 
                    cursor={{ fill: 'hsla(var(--primary), 0.1)' }}
                    contentStyle={{ 
                        background: 'hsl(var(--popover))',
                        border: '1px solid hsl(var(--border))',
                        color: 'hsl(var(--foreground))',
                        borderRadius: '0.5rem'
                    }} 
                />
                <Bar dataKey="total" name="New Members" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
            </BarChart>
            </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}
