
'use client';

import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Lightbulb, TrendingUp, TrendingDown } from 'lucide-react';
import { motion } from 'framer-motion';

export function PredictiveInsights({ data }: { data: any[] }) {
  return (
    <Card className="h-full bg-card border-border">
      <CardHeader className="flex flex-row items-center gap-3">
        <Lightbulb className="h-6 w-6 text-yellow-400" />
        <CardTitle>Predictive Insights</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {data && data.length > 0 ? (
            data.map((insight, index) => {
              const isPositive = insight.type === 'positive';
              return (
                <motion.div
                  key={insight.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.2 }}
                  className="flex items-start gap-4 p-4 rounded-lg bg-accent"
                >
                  <div className={`mt-1 h-5 w-5 flex-shrink-0 ${isPositive ? 'text-green-400' : 'text-red-400'}`}>
                    {isPositive ? <TrendingUp /> : <TrendingDown />}
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {insight.text}
                  </p>
                </motion.div>
              );
            })
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <p>No insights available yet. Check back later as more data is collected.</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
