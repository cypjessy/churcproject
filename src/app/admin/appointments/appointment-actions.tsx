
'use client';

import { useState } from 'react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { MoreHorizontal, CheckCircle, XCircle, CalendarClock, Trash2 } from 'lucide-react';
import { useFirestore, useUser } from '@/firebase';
import { doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { RescheduleDialog } from './reschedule-dialog';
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
import { logActivity } from '@/lib/logging';

interface AppointmentActionsProps {
  appointmentId: string;
  currentStatus: 'pending' | 'confirmed' | 'cancelled' | 'rescheduled';
}

export function AppointmentActions({ appointmentId, currentStatus }: AppointmentActionsProps) {
  const firestore = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();
  const [isRescheduleOpen, setRescheduleOpen] = useState(false);

  const handleUpdateStatus = async (newStatus: 'confirmed' | 'cancelled') => {
    if (!firestore || !user) return;

    const appointmentRef = doc(firestore, 'appointments', appointmentId);
    try {
      await updateDoc(appointmentRef, { status: newStatus });

      await logActivity(firestore, {
        type: 'appointment',
        action: 'update',
        description: `Appointment ${appointmentId} status changed to ${newStatus}.`,
        userId: user.uid,
        details: { appointmentId, newStatus }
      });

      toast({
        title: 'Status Updated',
        description: `Appointment has been marked as ${newStatus}.`,
      });
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Update Failed',
        description: error.message || 'Could not update the appointment status.',
      });
    }
  };

  const handleDelete = async () => {
    if (!firestore || !user) return;

    const appointmentRef = doc(firestore, 'appointments', appointmentId);
    try {
      await deleteDoc(appointmentRef);

      await logActivity(firestore, {
          type: 'appointment',
          action: 'delete',
          description: `Appointment ${appointmentId} was deleted.`,
          userId: user.uid,
          details: { appointmentId }
      });

      toast({
        title: 'Appointment Deleted',
        description: 'The appointment has been permanently removed.',
      });
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Deletion Failed',
        description: error.message || 'Could not delete the appointment.',
      });
    }
  };

  return (
    <>
      <RescheduleDialog 
        isOpen={isRescheduleOpen} 
        onOpenChange={setRescheduleOpen} 
        appointmentId={appointmentId} 
      />
      <AlertDialog>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0">
              <span className="sr-only">Open menu</span>
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Actions</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => handleUpdateStatus('confirmed')}
              disabled={currentStatus === 'confirmed'}
            >
              <CheckCircle className="mr-2 h-4 w-4 text-green-500" />
              Confirm
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => setRescheduleOpen(true)}>
              <CalendarClock className="mr-2 h-4 w-4 text-blue-500" />
              Reschedule
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => handleUpdateStatus('cancelled')}
              disabled={currentStatus === 'cancelled'}
            >
              <XCircle className="mr-2 h-4 w-4 text-orange-500" />
              Cancel
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <AlertDialogTrigger asChild>
              <DropdownMenuItem className="text-red-500 focus:text-red-600">
                <Trash2 className="mr-2 h-4 w-4" />
                Delete
              </DropdownMenuItem>
            </AlertDialogTrigger>
          </DropdownMenuContent>
        </DropdownMenu>

        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete this appointment request from the database.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive hover:bg-destructive/90">
              Yes, delete appointment
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
