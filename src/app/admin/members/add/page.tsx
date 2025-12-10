'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useFirestore, useUser } from '@/firebase';
import { collection, addDoc, serverTimestamp, runTransaction, doc } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useToast } from '@/hooks/use-toast';
import { Loader2, UserPlus, Mail, Phone, User, Briefcase, ArrowLeft } from 'lucide-react';
import { logActivity } from '@/lib/logging';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useRouter } from 'next/navigation';

const memberSchema = z.object({
  name: z.string().min(1, 'Name is required.'),
  email: z.string().email('Please enter a valid email.'),
  phone: z.string().min(1, 'Phone number is required.'),
  occupation: z.string().optional(),
  gender: z.enum(['male', 'female', 'other'], { required_error: 'Gender is required.'}),
  category: z.enum(['kid', 'youth', 'parent'], { required_error: 'Category is required.'}),
  attendanceType: z.enum(['online', 'physical'], { required_error: 'Attendance type is required.'}),
});

type MemberFormValues = z.infer<typeof memberSchema>;

export default function AddMemberPage() {
  const { toast } = useToast();
  const firestore = useFirestore();
  const { user: adminUser } = useUser();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();

  const form = useForm<MemberFormValues>({
    resolver: zodResolver(memberSchema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      occupation: '',
    }
  });

  const onSubmit = async (values: MemberFormValues) => {
    if (!firestore || !adminUser) {
      toast({ variant: 'destructive', title: 'Error', description: 'Could not add member.' });
      return;
    }

    setIsSubmitting(true);
    
    try {
        await runTransaction(firestore, async (transaction) => {
            const counterRef = doc(firestore, 'counters', 'memberCounter');
            const counterDoc = await transaction.get(counterRef);

            let nextMemberNumber = 1;
            if (counterDoc.exists() && counterDoc.data().lastNumber) {
                nextMemberNumber = counterDoc.data().lastNumber + 1;
            } else {
                // To be safe, if counter doesn't exist, we can set it up.
                transaction.set(counterRef, { lastNumber: 0 });
            }
            
            const newMemberRef = doc(collection(firestore, 'members'));
            transaction.set(newMemberRef, {
                ...values,
                memberNumber: nextMemberNumber,
                familyId: null,
                familyRole: null,
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
            });

            await logActivity(firestore, {
                type: 'member',
                action: 'create',
                description: `New member ${values.name} was registered with number ${nextMemberNumber}.`,
                userId: adminUser.uid,
                details: { memberId: newMemberRef.id, name: values.name }
            });

            transaction.update(counterRef, { lastNumber: nextMemberNumber });
        });

      toast({
        title: 'Member Added!',
        description: `${values.name} has been successfully added to the member list.`,
      });

      router.push('/admin/members');

    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Save Failed',
        description: error.message || 'Could not save new member.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card>
        <CardHeader>
            <div className="flex items-center justify-between">
                <div>
                    <CardTitle>Add New Member</CardTitle>
                    <CardDescription>Fill in the details for the new church member.</CardDescription>
                </div>
                <Button variant="outline" onClick={() => router.back()}>
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back
                </Button>
            </div>
        </CardHeader>
        <CardContent>
             <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField control={form.control} name="name" render={({ field }) => (
                        <FormItem><FormLabel>Full Name</FormLabel><FormControl><div className="relative"><User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" /><Input placeholder="Member's full name" {...field} className="pl-9" /></div></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={form.control} name="phone" render={({ field }) => (
                        <FormItem><FormLabel>Phone Number</FormLabel><FormControl><div className="relative"><Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" /><Input placeholder="+254 7XX XXX XXX" {...field} className="pl-9" /></div></FormControl><FormMessage /></FormItem>
                    )} />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField control={form.control} name="email" render={({ field }) => (
                        <FormItem><FormLabel>Email Address</FormLabel><FormControl><div className="relative"><Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" /><Input type="email" placeholder="member@example.com" {...field} className="pl-9" /></div></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={form.control} name="occupation" render={({ field }) => (
                        <FormItem><FormLabel>Occupation (Optional)</FormLabel><FormControl><div className="relative"><Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" /><Input placeholder="e.g., Teacher, Engineer" {...field} className="pl-9" /></div></FormControl><FormMessage /></FormItem>
                    )} />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField control={form.control} name="gender" render={({ field }) => (
                        <FormItem><FormLabel>Gender</FormLabel><Select onValueChange={field.onChange} value={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Select gender" /></SelectTrigger></FormControl><SelectContent><SelectItem value="male">Male</SelectItem><SelectItem value="female">Female</SelectItem><SelectItem value="other">Other</SelectItem></SelectContent></Select><FormMessage /></FormItem>
                    )} />
                    <FormField control={form.control} name="category" render={({ field }) => (
                        <FormItem><FormLabel>Category</FormLabel><Select onValueChange={field.onChange} value={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger></FormControl><SelectContent><SelectItem value="parent">Parent/Adult</SelectItem><SelectItem value="youth">Youth</SelectItem><SelectItem value="kid">Kid</SelectItem></SelectContent></Select><FormMessage /></FormItem>
                    )} />
                </div>
                <FormField control={form.control} name="attendanceType" render={({ field }) => (
                    <FormItem className="space-y-3"><FormLabel>Primary Attendance</FormLabel><FormControl><RadioGroup onValueChange={field.onChange} value={field.value} className="flex space-x-4"><FormItem className="flex items-center space-x-3 space-y-0"><FormControl><RadioGroupItem value="physical" /></FormControl><FormLabel className="font-normal">Physical</FormLabel></FormItem><FormItem className="flex items-center space-x-3 space-y-0"><FormControl><RadioGroupItem value="online" /></FormControl><FormLabel className="font-normal">Online</FormLabel></FormItem></RadioGroup></FormControl><FormMessage /></FormItem>
                )} />
                <div className="flex justify-end pt-4">
                  <Button type="submit" disabled={isSubmitting} size="lg">
                    {isSubmitting ? (
                      <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...</>
                    ) : (
                      <><UserPlus className="mr-2 h-4 w-4" /> Save Member</>
                    )}
                  </Button>
                </div>
              </form>
            </Form>
        </CardContent>
    </Card>
  );
}
