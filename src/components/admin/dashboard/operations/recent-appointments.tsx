'use client';

import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Clock, User } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Badge } from '@/components/ui/badge';
import { formatDistanceToNow } from 'date-fns';

export function RecentAppointments({ appointments }: { appointments: any[] }) {
  const router = useRouter();

  return (
    <Card className="bg-slate-900/50 border-slate-700/50">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-white">Pending Appointments</CardTitle>
        <Button variant="ghost" onClick={() => router.push('/admin/appointments')}>View All</Button>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {appointments.length > 0 ? (
            appointments.filter(a => a.status === 'pending').map(appointment => (
              <div key={appointment.id} className="flex items-center justify-between p-3 rounded-lg bg-slate-800/70">
                <div className="flex items-center gap-3">
                    <User className="h-5 w-5 text-slate-400" />
                    <div>
                        <p className="font-semibold text-slate-200">{appointment.name}</p>
                        <p className="text-xs text-slate-500">Requested: {appointment.requestedDate}</p>
                    </div>
                </div>
                <div className="text-right">
                    <Badge variant="secondary" className="capitalize mb-1 bg-amber-500/10 text-amber-400">{appointment.status}</Badge>
                    <p className="text-xs text-slate-500">
                      {formatDistanceToNow(appointment.createdAt.toDate(), { addSuffix: true })}
                    </p>
                </div>
              </div>
            ))
          ) : (
            <p className="text-center text-slate-500 py-8">No pending appointments.</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
