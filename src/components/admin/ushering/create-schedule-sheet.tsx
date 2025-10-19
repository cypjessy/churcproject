'use client';

import { useState } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useFirestore } from '@/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useToast } from '@/hooks/use-toast';
import { Loader2, PlusCircle, Trash2, Calendar as CalendarIcon } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { SERVICE_TIMES } from '@/lib/placeholder-data';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';

const assignmentSchema = z.object({
    service: z.string().min(1, 'Please select a service.'),
    team: z.enum(['A', 'B', 'C', 'D'], { required_error: 'Please assign a team.'}),
});

const createScheduleSchema = z.object({
  weekStartDate: z.date({ required_error: 'A start date for the week is required.' }),
  assignments: z.array(assignmentSchema).min(1, 'Please add at least one service assignment.'),
});

type CreateScheduleFormValues = z.infer<typeof createScheduleSchema>;

interface CreateScheduleSheetProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

export function CreateScheduleSheet({ isOpen, onOpenChange }: CreateScheduleSheetProps) {
  const { toast } = useToast();
  const firestore = useFirestore();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<CreateScheduleFormValues>({
    resolver: zodResolver(createScheduleSchema),
    defaultValues: {
      assignments: [],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'assignments',
  });

  const handleClose = () => {
    form.reset({
        weekStartDate: undefined,
        assignments: [],
    });
    onOpenChange(false);
  };

  const onSubmit = async (values: CreateScheduleFormValues) => {
    if (!firestore) {
      toast({ variant: 'destructive', title: 'Error', description: 'Database service not available.' });
      return;
    }

    setIsSubmitting(true);
    try {
      const schedulesRef = collection(firestore, 'usherSchedules');
      await addDoc(schedulesRef, {
        ...values,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      
      toast({
        title: 'Schedule Created!',
        description: `The ushering schedule for the week of ${format(values.weekStartDate, 'PPP')} has been created.`,
      });
      
      handleClose();
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Something went wrong.',
        description: error.message || 'Could not create the schedule.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Create New Usher Schedule</DialogTitle>
          <DialogDescription>
            Assign teams to services for a specific week.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex-grow overflow-hidden flex flex-col">
            <ScrollArea className="flex-grow pr-6 -mr-6">
                <div className="space-y-6 py-4 p-1">
                    <FormField
                    control={form.control}
                    name="weekStartDate"
                    render={({ field }) => (
                        <FormItem className="flex flex-col">
                        <FormLabel>Week Start Date</FormLabel>
                        <Popover>
                            <PopoverTrigger asChild>
                            <FormControl>
                                <Button
                                variant={'outline'}
                                className={cn('w-full pl-3 text-left font-normal', !field.value && 'text-muted-foreground')}
                                >
                                {field.value ? format(field.value, 'PPP') : <span>Pick a start date</span>}
                                <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                </Button>
                            </FormControl>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0" align="start">
                            <Calendar
                                mode="single"
                                selected={field.value}
                                onSelect={field.onChange}
                                initialFocus
                            />
                            </PopoverContent>
                        </Popover>
                        <FormMessage />
                        </FormItem>
                    )}
                    />

                    <div className="space-y-4">
                        <h3 className="text-md font-medium">Service Assignments</h3>
                        {fields.map((field, index) => (
                           <div key={field.id} className="grid grid-cols-1 sm:grid-cols-[1fr_auto_auto] gap-2 items-end p-4 border rounded-lg">
                                <FormField
                                    control={form.control}
                                    name={`assignments.${index}.service`}
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Service</FormLabel>
                                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                <FormControl>
                                                    <SelectTrigger><SelectValue placeholder="Select a service..." /></SelectTrigger>
                                                </FormControl>
                                                <SelectContent>
                                                    {SERVICE_TIMES.map(service => (
                                                        <SelectItem key={service.name} value={service.name}>
                                                            {service.name} ({service.time})
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name={`assignments.${index}.team`}
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Team</FormLabel>
                                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                <FormControl>
                                                    <SelectTrigger><SelectValue placeholder="Team" /></SelectTrigger>
                                                </FormControl>
                                                <SelectContent>
                                                    <SelectItem value="A">Team A</SelectItem>
                                                    <SelectItem value="B">Team B</SelectItem>
                                                    <SelectItem value="C">Team C</SelectItem>
                                                    <SelectItem value="D">Team D</SelectItem>
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                               <Button type="button" variant="destructive" size="icon" onClick={() => remove(index)}>
                                   <Trash2 className="h-4 w-4" />
                               </Button>
                           </div>
                        ))}
                        <Button
                            type="button"
                            variant="outline"
                            className="w-full"
                            onClick={() => append({ service: '', team: 'A' })}
                        >
                            <PlusCircle className="mr-2 h-4 w-4" />
                            Add Service Assignment
                        </Button>
                         {form.formState.errors.assignments && (
                             <p className="text-sm font-medium text-destructive">
                                 {form.formState.errors.assignments.message}
                            </p>
                        )}
                    </div>
                </div>
            </ScrollArea>
            <DialogFooter className="pt-4 gap-2 flex-shrink-0">
              <Button type="button" variant="outline" onClick={handleClose}>Cancel</Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <PlusCircle className="mr-2 h-4 w-4" />
                )}
                Create Schedule
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
