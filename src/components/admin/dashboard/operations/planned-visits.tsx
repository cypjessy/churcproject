
'use client';

import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { UserCheck } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Badge } from '@/components/ui/badge';

export function PlannedVisits({ visits }: { visits: any[] }) {
  const router = useRouter();

  return (
    <Card className="bg-slate-900/50 border-slate-700/50">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-white">Upcoming Visits</CardTitle>
        <Button variant="ghost" onClick={() => router.push('/admin/visits')}>View All</Button>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {visits.length > 0 ? (
            visits.filter(v => !v.read).map(visit => (
              <div key={visit.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-3 rounded-lg bg-slate-800/70 gap-2">
                 <div className="flex items-center gap-3">
                    <UserCheck className="h-5 w-5 text-slate-400 shrink-0" />
                    <div className="overflow-hidden">
                        <p className="font-semibold text-slate-200 truncate">{visit.name} (+{visit.visitorCount - 1})</p>
                        <p className="text-xs text-slate-500 truncate">Planned for: {visit.visitDate}</p>
                    </div>
                </div>
                <Badge variant="outline" className="border-blue-500/50 text-blue-400 self-end sm:self-center">New</Badge>
              </div>
            ))
          ) : (
            <p className="text-center text-slate-500 py-8">No new planned visits.</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
