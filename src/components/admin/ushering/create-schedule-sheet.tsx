'use client';

import React, { useState } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useAdmin } from '@/contexts/admin-context';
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
import { Loader2, PlusCircle, Trash2, Calendar as CalendarIcon, Check, ChevronsUpDown } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { SERVICE_TIMES } from '@/lib/placeholder-data';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem } from "@/components/ui/command";

const assignmentSchema = z.object({
  service: z.string().min(1, 'Please select a service.'),
  usherIds: z.array(z.string()).min(1, 'Please assign at least one usher.'),
});

const createScheduleSchema = z.object({
  weekStartDate: z.date({ required_error: 'A start date for the week is required.' }),
  assignments: z.array(assignmentSchema),
});

type CreateScheduleFormValues = z.infer<typeof createScheduleSchema>;

interface CreateScheduleSheetProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

export function CreateScheduleSheet({ isOpen, onOpenChange }: CreateScheduleSheetProps) {
  const { toast } = useToast();
  const firestore = useFirestore();
  const { ushers } = useAdmin();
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
    if (!firestore) return;

    // A schedule should have at least one assignment
    if(values.assignments.length === 0){
      toast({
        title: 'Empty Schedule',
        description: 'Please add at least one service assignment.',
        variant: 'destructive',
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const schedulesRef = collection(firestore, 'usherSchedules');
      const assignmentsWithNames = values.assignments.map(assignment => ({
        ...assignment,
        ushers: assignment.usherIds.map(id => {
          const usher = ushers.find(u => u.id === id);
          return { usherId: id, usherName: usher?.name || 'Unknown' };
        }),
      }));

      await addDoc(schedulesRef, {
        weekStartDate: values.weekStartDate,
        assignments: assignmentsWithNames,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      toast({
        title: 'Schedule Created!',
        description: `Ushering schedule for the week of ${format(values.weekStartDate, 'PPP')} has been created.`,
      });

      handleClose();
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Error', description: error.message });
    } finally {
      setIsSubmitting(false);
    }
  };
  
  const formId = React.useId();

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] flex flex-col">
        {/* Fixed Header */}
        <DialogHeader className="flex-shrink-0 border-b pb-4">
          <DialogTitle>Create New Usher Schedule</DialogTitle>
          <DialogDescription>
            Assign ushers to services for a specific week.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form id={formId} onSubmit={form.handleSubmit(onSubmit)} className="flex-grow overflow-hidden flex flex-col">
            {/* Scrollable Middle Section */}
            <ScrollArea className="flex-grow pr-6 -mr-6">
                <div className="space-y-6 py-6 p-1">
                    {/* Week Start Date */}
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
                                  variant={"outline"}
                                  className={cn(
                                    'w-full pl-3 text-left font-normal',
                                    !field.value && 'text-muted-foreground'
                                  )}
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

                    {/* Service Assignments */}
                    <div className="space-y-4">
                      <h3 className="text-md font-medium">Service Assignments</h3>

                      {fields.map((field, index) => (
                        <div key={field.id} className="space-y-4 p-4 border rounded-lg relative">
                          {/* Service Field */}
                          <FormField
                            control={form.control}
                            name={`assignments.${index}.service`}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Service</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                  <FormControl>
                                    <SelectTrigger>
                                      <SelectValue placeholder="Select a service..." />
                                    </SelectTrigger>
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

                          {/* Assign Ushers */}
                          <FormField
                            control={form.control}
                            name={`assignments.${index}.usherIds`}
                            render={({ field }) => (
                              <FormItem className="flex flex-col">
                                <FormLabel>Assign Ushers</FormLabel>
                                <Popover>
                                  <PopoverTrigger asChild>
                                    <FormControl>
                                      <Button
                                        variant="outline"
                                        role="combobox"
                                        className={cn(
                                          "w-full justify-between",
                                          !field.value?.length && "text-muted-foreground"
                                        )}
                                      >
                                        {field.value?.length > 0
                                          ? `${field.value.length} usher(s) selected`
                                          : "Select ushers..."}
                                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                      </Button>
                                    </FormControl>
                                  </PopoverTrigger>
                                  <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
                                    <Command>
                                      <CommandInput placeholder="Search ushers..." />
                                      <CommandEmpty>No ushers found.</CommandEmpty>
                                      <CommandGroup>
                                        {ushers.map(usher => (
                                          <CommandItem
                                            value={usher.name}
                                            key={usher.id}
                                            onSelect={() => {
                                              const newValues = field.value?.includes(usher.id)
                                                ? field.value.filter(id => id !== usher.id)
                                                : [...(field.value || []), usher.id];
                                              field.onChange(newValues);
                                            }}
                                          >
                                            <Check
                                              className={cn(
                                                "mr-2 h-4 w-4",
                                                field.value?.includes(usher.id)
                                                  ? "opacity-100"
                                                  : "opacity-0"
                                              )}
                                            />
                                            {usher.name}
                                          </CommandItem>
                                        ))}
                                      </CommandGroup>
                                    </Command>
                                  </PopoverContent>
                                </Popover>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <Button
                            type="button"
                            variant="destructive"
                            size="icon"
                            onClick={() => remove(index)}
                            className="absolute top-3 right-3 h-7 w-7"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}

                      <Button
                        type="button"
                        variant="outline"
                        className="w-full"
                        onClick={() => append({ service: '', usherIds: [] })}
                      >
                        <PlusCircle className="mr-2 h-4 w-4" /> Add Service Assignment
                      </Button>
                    </div>
                </div>
            </ScrollArea>
          </form>
        </Form>
        {/* Fixed Footer */}
        <DialogFooter className="flex-shrink-0 border-t pt-4 gap-2">
          <Button type="button" variant="outline" onClick={handleClose}>
            Cancel
          </Button>
          <Button type="submit" form={formId} disabled={isSubmitting}>
            {isSubmitting ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <PlusCircle className="mr-2 h-4 w-4" />
            )}
            Create Schedule
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
