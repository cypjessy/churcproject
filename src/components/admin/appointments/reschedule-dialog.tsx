
'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useFirestore, useUser } from '@/firebase';
import { doc, updateDoc } from 'firebase/firestore';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { Loader2, CalendarClock } from 'lucide-react';
import { logActivity } from '@/lib/logging';

const rescheduleSchema = z.object({
  rescheduledDate: z.string().min(1, 'Please suggest a new date and time.'),
  message: z.string().optional(),
});

type RescheduleFormValues = z.infer<typeof rescheduleSchema>;

interface RescheduleDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  appointmentId: string;
}

export function RescheduleDialog({ isOpen, onOpenChange, appointmentId }: RescheduleDialogProps) {
  const { toast } = useToast();
  const firestore = useFirestore();
  const { user } = useUser();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<RescheduleFormValues>({
    resolver: zodResolver(rescheduleSchema),
    defaultValues: {
      rescheduledDate: '',
      message: '',
    },
  });

  const onSubmit = async (values: RescheduleFormValues) => {
    if (!firestore || !appointmentId || !user) return;

    setIsSubmitting(true);
    const appointmentRef = doc(firestore, 'appointments', appointmentId);
    
    try {
      await updateDoc(appointmentRef, {
        status: 'rescheduled',
        rescheduledDate: values.rescheduledDate,
        rescheduleMessage: values.message,
      });

      await logActivity(firestore, {
        type: 'appointment',
        action: 'update',
        description: `Appointment ${appointmentId} was rescheduled.`,
        userId: user.uid,
        details: { appointmentId, newDate: values.rescheduledDate }
      });
      
      toast({
        title: 'Appointment Rescheduled',
        description: 'The new date has been saved and the status updated.',
      });
      form.reset();
      onOpenChange(false);
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Update Failed',
        description: error.message || 'Could not reschedule the appointment.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Reschedule Appointment</DialogTitle>
          <DialogDescription>
            Propose a new date and time for this appointment. The user will be notified of the change when they check the status.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 py-4">
            <FormField
              control={form.control}
              name="rescheduledDate"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>New Proposed Date & Time</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Next Friday at 10 AM" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="message"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Optional Message for User</FormLabel>
                  <FormControl>
                    <Textarea placeholder="e.g., The pastor is unavailable at the requested time, but is free at this new time." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter className="pt-4">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                   <>
                    <CalendarClock className="mr-2 h-4 w-4" />
                    Confirm Reschedule
                  </>
                )}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
