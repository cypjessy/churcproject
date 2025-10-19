
'use client';

import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PlusCircle, Calendar, Users, Trash2 } from 'lucide-react';
import { useAdmin } from '@/contexts/admin-context';
import { Skeleton } from '@/components/ui/skeleton';
import { CreateScheduleSheet } from './create-schedule-sheet';
import { format } from 'date-fns';
import { useFirestore } from '@/firebase';
import { doc, deleteDoc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

export function UsherSchedules() {
    const { usherSchedules, isLoading } = useAdmin();
    const [isSheetOpen, setSheetOpen] = useState(false);
    const firestore = useFirestore();
    const { toast } = useToast();

    const handleDelete = async (id: string) => {
        if (!firestore) return;
        try {
            await deleteDoc(doc(firestore, 'usherSchedules', id));
            toast({ title: 'Schedule Deleted', description: 'The schedule has been removed.' });
        } catch (error: any) {
            toast({ title: 'Error', description: error.message, variant: 'destructive' });
        }
    };

    const sortedSchedules = React.useMemo(() => {
        if (!usherSchedules) return [];
        return [...usherSchedules].sort((a, b) => {
            const dateA = a.weekStartDate?.toDate ? a.weekStartDate.toDate() : new Date(a.weekStartDate);
            const dateB = b.weekStartDate?.toDate ? b.weekStartDate.toDate() : new Date(b.weekStartDate);
            return dateB.getTime() - dateA.getTime();
        });
    }, [usherSchedules]);

    return (
        <>
        <CreateScheduleSheet isOpen={isSheetOpen} onOpenChange={setSheetOpen} />
        <Card>
            <CardHeader className="flex flex-row items-center justify-between">
                <div>
                    <CardTitle>Weekly Schedules</CardTitle>
                    <CardDescription>Create and manage ushering schedules for all services.</CardDescription>
                </div>
                <Button onClick={() => setSheetOpen(true)}>
                    <PlusCircle className="mr-2 h-4 w-4" />
                    New Schedule
                </Button>
            </CardHeader>
            <CardContent>
                {isLoading ? (
                    <div className="space-y-4">
                        <Skeleton className="h-24 w-full" />
                        <Skeleton className="h-24 w-full" />
                    </div>
                ) : sortedSchedules.length > 0 ? (
                    <div className="space-y-4">
                        {sortedSchedules.map(schedule => (
                            <Card key={schedule.id} className="bg-card border">
                                <CardHeader className="flex flex-row justify-between items-center pb-2">
                                     <CardTitle className="text-lg">
                                        Week of {format(schedule.weekStartDate.toDate ? schedule.weekStartDate.toDate() : new Date(schedule.weekStartDate), 'MMMM do, yyyy')}
                                    </CardTitle>
                                    <AlertDialog>
                                        <AlertDialogTrigger asChild>
                                            <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive">
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </AlertDialogTrigger>
                                        <AlertDialogContent>
                                            <AlertDialogHeader>
                                                <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                                <AlertDialogDescription>This will permanently delete this schedule.</AlertDialogDescription>
                                            </AlertDialogHeader>
                                            <AlertDialogFooter>
                                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                <AlertDialogAction onClick={() => handleDelete(schedule.id)} className="bg-destructive hover:bg-destructive/90">
                                                    Delete
                                                </AlertDialogAction>
                                            </AlertDialogFooter>
                                        </AlertDialogContent>
                                    </AlertDialog>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-4">
                                        {schedule.assignments.map((assignment: any, index: number) => (
                                            <div key={index} className="p-3 bg-background rounded-lg border">
                                                <p className="font-semibold text-foreground">{assignment.service}</p>
                                                <div className="flex items-center gap-2 mt-2 text-sm text-muted-foreground flex-wrap">
                                                    <Users className="h-4 w-4" />
                                                    {assignment.ushers?.length > 0 ? (
                                                        assignment.ushers.map((u: any) => u.usherName).join(', ')
                                                    ) : (
                                                        <span>No ushers assigned</span>
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                ) : (
                    <div className="text-muted-foreground text-center py-10">No schedules have been created yet.</div>
                )}
            </CardContent>
        </Card>
        </>
    );
}
