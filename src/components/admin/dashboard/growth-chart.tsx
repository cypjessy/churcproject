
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
    <Card className="bg-white shadow-sm">
      <CardHeader>
        <CardTitle className="text-gray-800">Member Growth</CardTitle>
        <CardDescription className="text-gray-500">New member registrations over the last 6 months.</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
            <div className="h-[300px] w-full flex items-center justify-center">
                <Skeleton className="h-full w-full bg-gray-200" />
            </div>
        ) : (
            <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                <XAxis dataKey="name" stroke="#6b7280" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#6b7280" fontSize={12} tickLine={false} axisLine={false} allowDecimals={false}/>
                <Tooltip 
                    cursor={{ fill: '#f3f4f6' }}
                    contentStyle={{ 
                        background: 'white',
                        border: '1px solid #e5e7eb',
                        color: 'black',
                        borderRadius: '0.5rem'
                    }} 
                />
                <Bar dataKey="total" fill="#4f46e5" radius={[4, 4, 0, 0]} />
            </BarChart>
            </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}
