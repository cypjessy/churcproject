
'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useFirestore, useUser } from '@/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Loader2, PlusCircle, Calendar as CalendarIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { Calendar } from '@/components/ui/calendar';
import { useAdmin } from '@/contexts/admin-context';
import { MemberSelect } from '@/components/admin/departments/member-select';

const givingSchema = z.object({
  memberId: z.string().min(1, 'Please select a member.'),
  amount: z.coerce.number().min(1, 'Amount must be greater than 0.'),
  givingType: z.string().min(1, 'Please select a giving type.'),
  date: z.date({ required_error: 'A date is required.' }),
  notes: z.string().optional(),
});

type GivingFormValues = z.infer<typeof givingSchema>;

interface RecordGivingDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onGivingRecorded: () => void;
}

export function RecordGivingDialog({ isOpen, onOpenChange, onGivingRecorded }: RecordGivingDialogProps) {
    const { members, givingTypes, user } = useAdmin();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const { toast } = useToast();
    const firestore = useFirestore();

    const form = useForm<GivingFormValues>({
        resolver: zodResolver(givingSchema),
        defaultValues: {
            date: new Date(),
            amount: 0,
            notes: '',
        }
    });

    const handleClose = () => {
        form.reset({ date: new Date(), amount: 0, notes: '', memberId: undefined, givingType: undefined });
        onOpenChange(false);
    }

    const onSubmit = async (values: GivingFormValues) => {
        if (!firestore || !user) {
            toast({ variant: 'destructive', title: 'Error', description: 'Could not record giving.' });
            return;
        }

        setIsSubmitting(true);
        try {
            const selectedMember = members.find(m => m.id === values.memberId);
            if (!selectedMember) {
                throw new Error("Selected member not found.");
            }
            
            await addDoc(collection(firestore, 'givings'), {
                ...values,
                memberName: selectedMember.name,
                recordedBy: user.uid,
                createdAt: serverTimestamp(),
            });
            toast({ title: 'Success', description: 'Giving recorded successfully.' });
            onGivingRecorded();
            handleClose();
        } catch (error: any) {
            toast({ variant: 'destructive', title: 'Error', description: error.message });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={handleClose}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Record a New Giving</DialogTitle>
                    <DialogDescription>Fill out the form below to add a new contribution record.</DialogDescription>
                </DialogHeader>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <FormField
                                control={form.control}
                                name="memberId"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Member</FormLabel>
                                            <MemberSelect
                                            availableMembers={members}
                                            selectedMemberId={field.value}
                                            onMemberSelect={field.onChange}
                                        />
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                                <FormField
                                control={form.control}
                                name="amount"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Amount (KES)</FormLabel>
                                        <FormControl>
                                            <Input type="number" placeholder="e.g., 5000" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <FormField
                                control={form.control}
                                name="givingType"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Giving Type</FormLabel>
                                        <Select onValueChange={field.onChange} value={field.value}>
                                            <FormControl>
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Select a type" />
                                                </SelectTrigger>
                                            </FormControl>
                                            <SelectContent>
                                                {givingTypes.map(type => (
                                                    <SelectItem key={type.id} value={type.name}>{type.name}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                                <FormField
                                control={form.control}
                                name="date"
                                render={({ field }) => (
                                    <FormItem className="flex flex-col">
                                        <FormLabel>Date of Giving</FormLabel>
                                        <Popover>
                                            <PopoverTrigger asChild>
                                                <FormControl>
                                                    <Button variant="outline" className={cn("pl-3 text-left font-normal", !field.value && "text-muted-foreground")}>
                                                        {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                                                        <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                                    </Button>
                                                </FormControl>
                                            </PopoverTrigger>
                                            <PopoverContent className="w-auto p-0" align="start">
                                                <Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus />
                                            </PopoverContent>
                                        </Popover>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>
                            <FormField
                            control={form.control}
                            name="notes"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Notes (Optional)</FormLabel>
                                    <FormControl>
                                        <Textarea placeholder="Any specific details about this contribution..." {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <DialogFooter className="flex justify-end">
                            <Button type="button" variant="outline" onClick={handleClose}>Cancel</Button>
                            <Button type="submit" disabled={isSubmitting}>
                                {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <PlusCircle className="mr-2 h-4 w-4" />}
                                Record Giving
                            </Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    );
}
