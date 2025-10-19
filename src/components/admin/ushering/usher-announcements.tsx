
'use client';

import React from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PlusCircle } from 'lucide-react';

export function UsherAnnouncements() {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
            <div>
                <CardTitle>Announcements</CardTitle>
                <CardDescription>Post and manage announcements for the ushering team.</CardDescription>
            </div>
            <Button>
                <PlusCircle className="mr-2 h-4 w-4" />
                New Announcement
            </Button>
        </CardHeader>
      <CardContent>
        <p className="text-muted-foreground text-center py-10">No announcements have been posted yet.</p>
      </CardContent>
    </Card>
  );
}
