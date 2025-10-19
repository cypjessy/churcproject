'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useAdmin } from '@/contexts/admin-context';
import { useFirestore } from '@/firebase';
import { collection, addDoc, serverTimestamp, query, where, getDocs } from 'firebase/firestore';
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
import { Loader2, PlusCircle, Trash2, Calendar as CalendarIcon, Check, ChevronsUpDown, AlertTriangle } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { SERVICE_TIMES } from '@/lib/placeholder-data';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import { format, startOfWeek, addDays, isBefore } from 'date-fns';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem } from "@/components/ui/command";
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';

const assignmentSchema = z.object({
  service: z.string().min(1, 'Please select a service.'),
  usherIds: z.array(z.string()).min(1, 'Please assign at least one usher.'),
});

const createScheduleSchema = z.object({
  weekStartDate: z.date({
    required_error: 'A start date for the week is required.',
  }).min(new Date(), 'Start date cannot be in the past'),
  assignments: z.array(assignmentSchema).min(1, 'At least one assignment is required'),
});

type CreateScheduleFormValues = z.infer<typeof createScheduleSchema>;

interface CreateScheduleSheetProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onSuccess?: () => void;
}

interface ConfirmationDialogProps {
  isOpen: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  weekStartDate: Date;
  assignments: any[];
  ushers: any[];
  isSubmitting: boolean;
}

function ConfirmationDialog({
  isOpen,
  onConfirm,
  onCancel,
  weekStartDate,
  assignments,
  ushers,
  isSubmitting
}: ConfirmationDialogProps) {
  const getUsherName = (id: string) => ushers.find(u => u.id === id)?.name || 'Unknown';

  return (
    <Dialog open={isOpen} onOpenChange={onCancel}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-amber-500" />
            Confirm Schedule Creation
          </DialogTitle>
          <DialogDescription>
            Please review the schedule before creating it for the week of {format(weekStartDate, 'PPP')}.
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="max-h-96 pr-4">
          <div className="space-y-4">
            {assignments.map((assignment, index) => (
              <div key={index} className="p-4 border rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-semibold text-lg">{assignment.service}</h4>
                  <Badge variant="secondary">
                    {assignment.usherIds.length} usher(s)
                  </Badge>
                </div>
                <div className="flex flex-wrap gap-2">
                  {assignment.usherIds.map(usherId => (
                    <Badge key={usherId} variant="outline">
                      {getUsherName(usherId)}
                    </Badge>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>

        <Alert className="bg-amber-50 border-amber-200">
          <AlertTriangle className="h-4 w-4 text-amber-600" />
          <AlertDescription className="text-amber-800">
            Once created, this schedule cannot be easily modified. Please verify all assignments are correct.
          </AlertDescription>
        </Alert>

        <DialogFooter className="gap-2">
          <Button type="button" variant="outline" onClick={onCancel} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button 
            type="button" 
            onClick={onConfirm} 
            disabled={isSubmitting}
            className="bg-amber-600 hover:bg-amber-700"
          >
            {isSubmitting ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <AlertTriangle className="mr-2 h-4 w-4" />
            )}
            Confirm & Create Schedule
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function CreateScheduleSheet({ isOpen, onOpenChange, onSuccess }: CreateScheduleSheetProps) {
  const { toast } = useToast();
  const firestore = useFirestore();
  const { ushers, isLoading: isLoadingUshers } = useAdmin();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [pendingValues, setPendingValues] = useState<CreateScheduleFormValues | null>(null);
  const [existingSchedules, setExistingSchedules] = useState<any[]>([]);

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

  const weekStartDate = form.watch('weekStartDate');
  const assignments = form.watch('assignments');

  // Check for existing schedules when weekStartDate changes
  useEffect(() => {
    const checkExistingSchedules = async () => {
      if (!firestore || !weekStartDate) return;

      try {
        const schedulesRef = collection(firestore, 'usherSchedules');
        const weekStart = startOfWeek(weekStartDate, { weekStartsOn: 0 });
        const weekEnd = addDays(weekStart, 6);
        
        const q = query(
          schedulesRef,
          where('weekStartDate', '>=', weekStart),
          where('weekStartDate', '<=', weekEnd)
        );
        
        const querySnapshot = await getDocs(q);
        setExistingSchedules(querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      } catch (error) {
        console.error('Error checking existing schedules:', error);
      }
    };

    checkExistingSchedules();
  }, [firestore, weekStartDate]);

  const hasExistingSchedule = existingSchedules.length > 0;

  // Filter active ushers
  const activeUshers = useMemo(() => {
    return ushers.filter(usher => usher.isActive !== false);
  }, [ushers]);

  const getSelectedUsherNames = (usherIds: string[]) => {
    return usherIds.map(id => 
      activeUshers.find(u => u.id === id)?.name || 'Unknown'
    ).join(', ');
  };

  const handleClose = () => {
    form.reset({
      weekStartDate: undefined,
      assignments: [],
    });
    form.clearErrors();
    setPendingValues(null);
    setShowConfirmation(false);
    setExistingSchedules([]);
    onOpenChange(false);
  };

  const checkForDuplicates = (assignments: any[]) => {
    const services = assignments.map(a => a.service);
    const uniqueServices = new Set(services);
    return services.length !== uniqueServices.size;
  };

  const handleSubmitWithConfirmation = (values: CreateScheduleFormValues) => {
    // Check for duplicate services
    if (checkForDuplicates(values.assignments)) {
      toast({
        title: 'Duplicate Service',
        description: 'Each service can only be assigned once per schedule.',
        variant: 'destructive',
      });
      return;
    }

    // Check if schedule already exists
    if (hasExistingSchedule) {
      toast({
        title: 'Schedule Exists',
        description: 'A schedule already exists for this week. Please choose a different week.',
        variant: 'destructive',
      });
      return;
    }

    setPendingValues(values);
    setShowConfirmation(true);
  };

  const confirmSubmission = async () => {
    if (!pendingValues || !firestore) return;

    setIsSubmitting(true);
    try {
      const schedulesRef = collection(firestore, 'usherSchedules');
      
      const assignmentsWithNames = pendingValues.assignments.map(assignment => ({
        ...assignment,
        ushers: assignment.usherIds.map(id => {
          const usher = activeUshers.find(u => u.id === id);
          return { 
            usherId: id, 
            usherName: usher?.name || 'Unknown',
            usherEmail: usher?.email || '' 
          };
        }),
      }));

      await addDoc(schedulesRef, {
        weekStartDate: pendingValues.weekStartDate,
        assignments: assignmentsWithNames,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        status: 'active',
      });

      toast({
        title: 'Schedule Created Successfully!',
        description: `Ushering schedule for the week of ${format(pendingValues.weekStartDate, 'PPP')} has been created.`,
      });

      if (onSuccess) {
        onSuccess();
      }
      
      handleClose();
    } catch (error: any) {
      console.error('Schedule creation error:', error);
      const errorMessage = error.code 
        ? `Database error: ${error.code}`
        : error.message || 'An unexpected error occurred while creating the schedule.';
      
      toast({ 
        variant: 'destructive', 
        title: 'Error Creating Schedule', 
        description: errorMessage 
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const cancelConfirmation = () => {
    setShowConfirmation(false);
    setPendingValues(null);
  };

  const formId = React.useId();

  return (
    <>
      <Dialog open={isOpen} onOpenChange={handleClose}>
        <DialogContent className="max-w-2xl max-h-[90vh] flex flex-col">
          {/* Fixed Header */}
          <DialogHeader className="flex-shrink-0 border-b pb-4">
            <DialogTitle>Create New Usher Schedule</DialogTitle>
            <DialogDescription>
              Assign ushers to services for a specific week. Schedule will be created for the entire week starting from the selected date.
            </DialogDescription>
          </DialogHeader>

          <Form {...form}>
            <form id={formId} onSubmit={form.handleSubmit(handleSubmitWithConfirmation)} className="flex-grow overflow-hidden flex flex-col">
              {/* Scrollable Middle Section */}
              <ScrollArea className="flex-grow pr-6 -mr-6">
                <div className="space-y-6 py-4 px-1">
                  {/* Existing Schedule Warning */}
                  {hasExistingSchedule && (
                    <Alert variant="destructive" className="mb-4">
                      <AlertTriangle className="h-4 w-4" />
                      <AlertDescription>
                        A schedule already exists for this week. Please choose a different week or edit the existing schedule.
                      </AlertDescription>
                    </Alert>
                  )}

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
                                  !field.value && 'text-muted-foreground',
                                  hasExistingSchedule && 'border-red-300 bg-red-50'
                                )}
                                disabled={isSubmitting}
                              >
                                {field.value ? (
                                  <span className={cn(hasExistingSchedule && 'text-red-600 font-medium')}>
                                    {format(field.value, 'PPP')}
                                  </span>
                                ) : (
                                  <span>Pick a start date</span>
                                )}
                                <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                              </Button>
                            </FormControl>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0" align="start">
                            <Calendar
                              mode="single"
                              selected={field.value}
                              onSelect={field.onChange}
                              disabled={(date) => isBefore(date, new Date())}
                              initialFocus
                            />
                          </PopoverContent>
                        </Popover>
                        {hasExistingSchedule && (
                          <p className="text-sm text-red-600 font-medium">
                            ⚠️ Schedule exists for this week
                          </p>
                        )}
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Service Assignments */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-md font-medium">Service Assignments</h3>
                      <Badge variant={fields.length > 0 ? "default" : "outline"}>
                        {fields.length} service(s)
                      </Badge>
                    </div>

                    {fields.length === 0 && (
                      <Alert className="bg-blue-50 border-blue-200">
                        <AlertDescription className="text-blue-800">
                          Click "Add Service Assignment" below to start assigning ushers to services.
                        </AlertDescription>
                      </Alert>
                    )}

                    {fields.map((field, index) => (
                      <div key={field.id} className="space-y-4 p-4 border rounded-lg relative bg-card">
                        {/* Service Field */}
                        <FormField
                          control={form.control}
                          name={`assignments.${index}.service`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Service</FormLabel>
                              <Select 
                                onValueChange={field.onChange} 
                                defaultValue={field.value}
                                disabled={isSubmitting}
                              >
                                <FormControl>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Select a service..." />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  {SERVICE_TIMES.map(service => (
                                    <SelectItem 
                                      key={service.name} 
                                      value={service.name}
                                    >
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
                                      disabled={isSubmitting || isLoadingUshers}
                                    >
                                      {field.value?.length > 0
                                        ? getSelectedUsherNames(field.value)
                                        : "Select ushers..."}
                                      <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                    </Button>
                                  </FormControl>
                                </PopoverTrigger>
                                <PopoverContent className="w-[--radix-popover-trigger-width] p-0 max-h-60">
                                  <Command>
                                    <CommandInput 
                                      placeholder="Search ushers..." 
                                      disabled={isLoadingUshers}
                                    />
                                    <CommandEmpty>
                                      {isLoadingUshers ? 'Loading ushers...' : 'No ushers found.'}
                                    </CommandEmpty>
                                    <CommandGroup className="overflow-y-auto">
                                      {activeUshers.map(usher => (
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
                                          {usher.email && (
                                            <span className="text-xs text-muted-foreground ml-2">
                                              ({usher.email})
                                            </span>
                                          )}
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
                          disabled={isSubmitting}
                          aria-label={`Remove service assignment ${index + 1}`}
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
                      disabled={isSubmitting}
                    >
                      <PlusCircle className="mr-2 h-4 w-4" /> 
                      Add Service Assignment
                    </Button>
                  </div>
                </div>
              </ScrollArea>
            </form>
          </Form>

          {/* Fixed Footer */}
          <DialogFooter className="flex-shrink-0 border-t pt-4 gap-2">
            <Button 
              type="button" 
              variant="outline" 
              onClick={handleClose}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button 
              type="submit" 
              form={formId} 
              disabled={isSubmitting || hasExistingSchedule || fields.length === 0}
            >
              {isSubmitting ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <PlusCircle className="mr-2 h-4 w-4" />
              )}
              Review & Create Schedule
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Confirmation Dialog */}
      <ConfirmationDialog
        isOpen={showConfirmation}
        onConfirm={confirmSubmission}
        onCancel={cancelConfirmation}
        weekStartDate={pendingValues?.weekStartDate || new Date()}
        assignments={pendingValues?.assignments || []}
        ushers={activeUshers}
        isSubmitting={isSubmitting}
      />
    </>
  );
}