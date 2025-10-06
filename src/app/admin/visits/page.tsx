
'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { PersonStanding } from 'lucide-react';

export default function VisitsPage() {
  const cardClassName = "bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl shadow-xl";

  return (
    <Card className={cardClassName}>
      <CardHeader>
        <CardTitle>Manage Visits</CardTitle>
        <CardDescription>Review and manage planned visits from users.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="text-center py-10 border-2 border-dashed rounded-lg">
          <PersonStanding className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-white">No Visits Found</h3>
          <p className="mt-1 text-sm text-gray-400">This feature is under construction. New visit logs will appear here.</p>
        </div>
      </CardContent>
    </Card>
  );
}
