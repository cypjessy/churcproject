
'use client';

import React from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PlusCircle } from 'lucide-react';

export function UsherSchedules() {
  return (
    <Card>
        <CardHeader className="flex flex-row items-center justify-between">
            <div>
                <CardTitle>Weekly Schedules</CardTitle>
                <CardDescription>Create and manage ushering schedules for all services.</CardDescription>
            </div>
            <Button>
                <PlusCircle className="mr-2 h-4 w-4" />
                New Schedule
            </Button>
        </CardHeader>
      <CardContent>
        <p className="text-muted-foreground text-center py-10">No schedules have been created yet.</p>
      </CardContent>
    </Card>
  );
}
