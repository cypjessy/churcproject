
'use client';

import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';

export function PredictiveInsights({ data }: { data: any }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Predictive Insights</CardTitle>
      </CardHeader>
      <CardContent>
        <p>Predictive insights will be shown here.</p>
        <pre className="mt-2 text-xs bg-slate-100 dark:bg-slate-800 p-2 rounded">
          {JSON.stringify(data, null, 2)}
        </pre>
      </CardContent>
    </Card>
  );
}
