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
import { MoreHorizontal, CheckCircle, XCircle, CalendarClock } from 'lucide-react';
import { useFirestore } from '@/firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { RescheduleDialog } from './reschedule-dialog';

interface AppointmentActionsProps {
  appointmentId: string;
  currentStatus: 'pending' | 'confirmed' | 'cancelled' | 'rescheduled';
}

export function AppointmentActions({ appointmentId, currentStatus }: AppointmentActionsProps) {
  const firestore = useFirestore();
  const { toast } = useToast();
  const [isRescheduleOpen, setRescheduleOpen] = useState(false);

  const handleUpdateStatus = async (newStatus: 'confirmed' | 'cancelled') => {
    if (!firestore) return;

    const appointmentRef = doc(firestore, 'appointments', appointmentId);
    try {
      await updateDoc(appointmentRef, { status: newStatus });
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

  return (
    <>
      <RescheduleDialog 
        isOpen={isRescheduleOpen} 
        onOpenChange={setRescheduleOpen} 
        appointmentId={appointmentId} 
      />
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
            className="text-red-500 focus:text-red-600"
          >
            <XCircle className="mr-2 h-4 w-4" />
            Cancel
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
}

    