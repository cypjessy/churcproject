
'use client';

import React from 'react';
import { Card, CardContent } from '@/components/ui/card';

export function LiveMetrics({ data }: { data: any }) {
  return (
    <Card className="mt-4">
      <CardContent className="p-4">
        <h3 className="text-lg font-semibold mb-2">Live Metrics</h3>
        <pre className="text-xs bg-slate-100 dark:bg-slate-800 p-2 rounded">
            {JSON.stringify(data, null, 2)}
        </pre>
      </CardContent>
    </Card>
  );
}
