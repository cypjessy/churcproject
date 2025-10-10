
'use client';

import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';

export function ResourceAllocation({ data }: { data: any }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Resource Allocation</CardTitle>
      </CardHeader>
      <CardContent>
        <p>Resource allocation details will be shown here.</p>
         <pre className="mt-2 text-xs bg-slate-100 dark:bg-slate-800 p-2 rounded">
          {JSON.stringify(data, null, 2)}
        </pre>
      </CardContent>
    </Card>
  );
}
