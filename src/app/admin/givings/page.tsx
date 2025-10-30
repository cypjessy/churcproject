
'use client';

import React, { useState, useMemo } from 'react';
import { useAdmin } from '@/contexts/admin-context';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useFirestore } from '@/firebase';
import { collection, addDoc, serverTimestamp, Timestamp } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { HandCoins, Loader2, Calendar as CalendarIcon, Wallet, User, PlusCircle, Check, Settings } from 'lucide-react';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { Textarea } from '@/components/ui/textarea';
import { GivingsTable } from '@/components/admin/givings/givings-table';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { ManageGivingTypesDialog } from '@/components/admin/givings/manage-giving-types-dialog';

const givingSchema = z.object({
  memberId: z.string().min(1, 'Please select a member.'),
  amount: z.coerce.number().min(1, 'Amount must be greater than 0.'),
  givingType: z.string().min(1, 'Please select a giving type.'),
  date: z.date({ required_error: 'A date is required.' }),
  notes: z.string().optional(),
});

type GivingFormValues = z.infer<typeof givingSchema>;

const StatCard = ({ title, value, icon: Icon, isLoading }: { title: string; value: string; icon: React.ElementType; isLoading: boolean; }) => {
    if (isLoading) {
        return (
            <Card>
                <CardContent className="pt-6">
                    <Skeleton className="h-24" />
                </CardContent>
            </Card>
        );
    }
    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{title}</CardTitle>
                <Icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">{value}</div>
            </CardContent>
        </Card>
    );
};

export default function GivingsPage() {
    const { members, givings, givingTypes, stats, isLoading, user } = useAdmin();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isManageTypesOpen, setManageTypesOpen] = useState(false);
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
            form.reset({ date: new Date(), amount: 0, notes: '' });
        } catch (error: any) {
            toast({ variant: 'destructive', title: 'Error', description: error.message });
        } finally {
            setIsSubmitting(false);
        }
    };
    
    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'KES' }).format(amount);
    }

    const givingStats = useMemo(() => {
        const calculateTotalForType = (type: string) => 
            givings.filter(g => g.givingType === type).reduce((sum, g) => sum + g.amount, 0);

        const totalGivings = givings.reduce((sum, g) => sum + g.amount, 0);
        const totalTithe = calculateTotalForType('Tithe');
        const totalOffering = calculateTotalForType('Offering');
        const totalOracleTv = calculateTotalForType('Oracle TV');
        
        const otherTypes = givingTypes
            .filter(type => !['Tithe', 'Offering', 'Oracle TV'].includes(type.name))
            .map(type => ({
                name: type.name,
                total: calculateTotalForType(type.name),
            }));

        return [
            { name: 'Total Givings', total: totalGivings },
            { name: 'Tithe', total: totalTithe },
            { name: 'Offering', total: totalOffering },
            { name: 'Oracle TV', total: totalOracleTv },
            ...otherTypes,
        ];
    }, [givings, givingTypes]);

    return (
        <div className="space-y-6">
            <ManageGivingTypesDialog isOpen={isManageTypesOpen} onOpenChange={setManageTypesOpen} />
            <div className="flex justify-between items-start">
                <div>
                    <h1 className="text-3xl font-bold text-foreground">Givings & Tithes</h1>
                    <p className="text-muted-foreground mt-2">Record and manage all member contributions.</p>
                </div>
                <Button variant="outline" onClick={() => setManageTypesOpen(true)}>
                    <Settings className="mr-2 h-4 w-4" />
                    Manage Types
                </Button>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                 {givingStats.map(stat => (
                    <StatCard 
                        key={stat.name}
                        title={stat.name} 
                        value={formatCurrency(stat.total)} 
                        icon={stat.name === 'Total Givings' ? Wallet : HandCoins} 
                        isLoading={isLoading} 
                    />
                ))}
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Record a New Giving</CardTitle>
                    <CardDescription>Fill out the form below to add a new contribution record.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Form {...form}>
                        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <FormField
                                    control={form.control}
                                    name="memberId"
                                    render={({ field }) => (
                                        <FormItem className="flex flex-col">
                                            <FormLabel>Member</FormLabel>
                                            <Popover>
                                                <PopoverTrigger asChild>
                                                    <FormControl>
                                                        <Button variant="outline" role="combobox" className={cn("w-full justify-between", !field.value && "text-muted-foreground")}>
                                                            {field.value ? members.find((m) => m.id === field.value)?.name : "Select member"}
                                                            <User className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                                        </Button>
                                                    </FormControl>
                                                </PopoverTrigger>
                                                <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
                                                    <Command>
                                                        <CommandInput placeholder="Search member..." />
                                                        <CommandList>
                                                            <CommandEmpty>No member found.</CommandEmpty>
                                                            <CommandGroup>
                                                                {members.map((member) => (
                                                                    <CommandItem
                                                                        value={member.name}
                                                                        key={member.id}
                                                                        onSelect={() => form.setValue("memberId", member.id)}
                                                                    >
                                                                        <Check className={cn("mr-2 h-4 w-4", member.id === field.value ? "opacity-100" : "opacity-0")} />
                                                                        {member.name}
                                                                    </CommandItem>
                                                                ))}
                                                            </CommandGroup>
                                                        </CommandList>
                                                    </Command>
                                                </PopoverContent>
                                            </Popover>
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
                                            <Select onValueChange={field.onChange} defaultValue={field.value}>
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
                            <div className="flex justify-end">
                                <Button type="submit" disabled={isSubmitting}>
                                    {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <PlusCircle className="mr-2 h-4 w-4" />}
                                    Record Giving
                                </Button>
                            </div>
                        </form>
                    </Form>
                </CardContent>
            </Card>

            <GivingsTable data={givings} isLoading={isLoading} />
        </div>
    );
}
