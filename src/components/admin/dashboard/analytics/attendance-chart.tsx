
'use client';

import React from 'react';
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid, Legend } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ChartContainer, type ChartConfig } from '@/components/ui/chart';

const chartConfig = {
  physical: {
    label: 'Physical',
    color: 'hsl(var(--primary))',
  },
  online: {
    label: 'Online',
    color: 'hsl(var(--secondary))',
  },
} satisfies ChartConfig;


export function AttendanceChart({ data }: { data: any[] }) {
  return (
    <Card className="bg-slate-900/50 border-slate-700/50 h-full">
      <CardHeader>
        <CardTitle className="text-white">Attendance Trends</CardTitle>
        <CardDescription className="text-slate-400">Physical vs. Online attendance over the last 6 months.</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height={300}>
            <BarChart data={data} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsla(var(--border), 0.5)" />
                <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} />
                <Tooltip 
                    cursor={{ fill: 'hsla(var(--primary), 0.1)' }}
                    contentStyle={{ 
                        background: 'hsl(var(--popover))',
                        border: '1px solid hsl(var(--border))',
                        color: 'hsl(var(--foreground))',
                        borderRadius: '0.5rem'
                    }} 
                />
                <Legend wrapperStyle={{ fontSize: '0.8rem', color: 'hsl(var(--muted-foreground))' }} />
                <Bar dataKey="physical" name="Physical" fill="var(--color-physical)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="online" name="Online" fill="var(--color-online)" radius={[4, 4, 0, 0]} />
            </BarChart>
            </ResponsiveContainer>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
