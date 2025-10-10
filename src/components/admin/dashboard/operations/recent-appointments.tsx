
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
              <div key={appointment.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-3 rounded-lg bg-slate-800/70 gap-2">
                <div className="flex items-center gap-3">
                    <User className="h-5 w-5 text-slate-400 shrink-0" />
                    <div className="overflow-hidden">
                        <p className="font-semibold text-slate-200 truncate">{appointment.name}</p>
                        <p className="text-xs text-slate-500 truncate">Requested: {appointment.requestedDate}</p>
                    </div>
                </div>
                <div className="text-right self-end sm:self-center">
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
