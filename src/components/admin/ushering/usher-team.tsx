
'use client';

import React from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PlusCircle } from 'lucide-react';
import { useAdmin } from '@/contexts/admin-context';

export function UsherTeam() {
  const { setAddUsherSheetOpen } = useAdmin();
  return (
    <Card>
        <CardHeader className="flex flex-row items-center justify-between">
            <div>
                <CardTitle>Ushering Team</CardTitle>
                <CardDescription>Manage all members of the ushering department.</CardDescription>
            </div>
            <Button onClick={() => setAddUsherSheetOpen(true)}>
                <PlusCircle className="mr-2 h-4 w-4" />
                Add Usher
            </Button>
        </CardHeader>
      <CardContent>
        <p className="text-muted-foreground text-center py-10">No ushers have been added yet.</p>
      </CardContent>
    </Card>
  );
}
