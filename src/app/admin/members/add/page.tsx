
'use client';

import { useState, useEffect } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useFirestore, useUser } from '@/firebase';
import { collection, addDoc, serverTimestamp, runTransaction, doc, writeBatch, updateDoc } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useToast } from '@/hooks/use-toast';
import { Loader2, UserPlus, Mail, Phone, User, Briefcase, ArrowLeft, PlusCircle, Trash2, Home } from 'lucide-react';
import { logActivity } from '@/lib/logging';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useRouter } from 'next/navigation';
import { useAdmin } from '@/contexts/admin-context';

const familyMemberSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  phone: z.string().optional(),
  email: z.string().email('Invalid email').optional().or(z.literal('')),
  occupation: z.string().optional(),
  relationship: z.string().min(1, 'Relationship is required'),
  gender: z.enum(['male', 'female', 'other'], { required_error: 'Gender is required' }),
  category: z.enum(['kid', 'youth', 'parent'], { required_error: 'Category is required' }),
});

const memberSchema = z.object({
  name: z.string().min(1, 'Name is required.').optional(),
  email: z.string().email('Please enter a valid email.').optional().or(z.literal('')),
  phone: z.string().min(1, 'Phone number is required.').optional(),
  occupation: z.string().optional(),
  gender: z.enum(['male', 'female', 'other']).optional(),
  category: z.enum(['kid', 'youth', 'parent']).optional(),
  attendanceType: z.enum(['online', 'physical']).optional(),
  registrationType: z.enum(['individual', 'family'], { required_error: 'Please select registration type' }),
  familyId: z.string().optional(),
  familyMembers: z.array(familyMemberSchema).optional(),
}).refine((data) => {
  // If we are adding to an existing family, we don't need head of household details
  if (data.familyId) return true;
  // If creating a new family or individual, the main details are required
  return !!data.name && !!data.phone && !!data.gender && !!data.category && !!data.attendanceType;
}, {
  message: 'Primary contact details are required when creating a new registration.',
  path: ['name'],
}).refine((data) => {
  if (data.registrationType === 'family' && (!data.familyMembers || data.familyMembers.length === 0)) {
    return false;
  }
  return true;
}, {
  message: 'Please add at least one family member for family registration.',
  path: ['familyMembers'],
});


type MemberFormValues = z.infer<typeof memberSchema>;

export default function AddMemberPage() {
  const { toast } = useToast();
  const firestore = useFirestore();
  const { user: adminUser, families } = useAdmin();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();

  const form = useForm<MemberFormValues>({
    resolver: zodResolver(memberSchema),
    defaultValues: {
      attendanceType: 'physical',
      registrationType: 'individual',
      familyMembers: [],
    }
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "familyMembers"
  });

  const registrationType = form.watch('registrationType');
  const familyId = form.watch('familyId');

  useEffect(() => {
    if (familyId) {
        form.setValue('registrationType', 'family');
    }
  }, [familyId, form]);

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
                transaction.set(counterRef, { lastNumber: 0 });
            }

            let finalFamilyId = values.familyId;
            let membersToAdd = values.familyMembers ? [...values.familyMembers] : [];
            let headOfHouseholdId = null;

            if (!finalFamilyId) { // Creating a new individual or family
                 const primaryMemberRef = doc(collection(firestore, 'members'));
                 headOfHouseholdId = primaryMemberRef.id;

                 if (values.registrationType === 'family') {
                    const familyRef = doc(collection(firestore, 'families'));
                    finalFamilyId = familyRef.id;
                    transaction.set(familyRef, {
                        familyName: `${values.name} Household`,
                        headOfHouseholdId: primaryMemberRef.id,
                        primaryPhoneNumber: values.phone,
                        createdAt: serverTimestamp(),
                    });
                 }

                 transaction.set(primaryMemberRef, {
                    name: values.name,
                    phone: values.phone,
                    email: values.email,
                    occupation: values.occupation,
                    gender: values.gender,
                    category: values.category,
                    attendanceType: values.attendanceType,
                    memberNumber: nextMemberNumber,
                    familyId: finalFamilyId,
                    familyRole: values.registrationType === 'family' ? 'head' : null,
                    createdAt: serverTimestamp(),
                    updatedAt: serverTimestamp(),
                });
                
                await logActivity(firestore, {
                    type: 'member',
                    action: 'create',
                    description: `New member ${values.name} was registered with number ${nextMemberNumber}.`,
                    userId: adminUser.uid,
                    details: { memberId: primaryMemberRef.id, name: values.name }
                });

                nextMemberNumber++;
            }
            

            if (values.registrationType === 'family' && membersToAdd.length > 0) {
                for (const member of membersToAdd) {
                    const familyMemberRef = doc(collection(firestore, 'members'));
                    transaction.set(familyMemberRef, {
                        ...member,
                        memberNumber: nextMemberNumber,
                        familyId: finalFamilyId,
                        familyRole: member.relationship.toLowerCase(),
                        attendanceType: values.attendanceType,
                        createdAt: serverTimestamp(),
                        updatedAt: serverTimestamp(),
                    });
                    nextMemberNumber++;
                }
            }

            transaction.update(counterRef, { lastNumber: nextMemberNumber - 1 });
        });

      toast({
        title: 'Member(s) Added!',
        description: `The new member(s) have been successfully added.`,
      });

      router.push('/admin/members');

    } catch (error: any) {
      console.error("Registration Error:", error);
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
                    <CardDescription>Fill in the details for the new church member or family.</CardDescription>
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
                
                 <FormField
                  control={form.control}
                  name="registrationType"
                  render={({ field }) => (
                    <FormItem className="space-y-3">
                      <FormLabel>Registration Type</FormLabel>
                      <FormControl>
                        <RadioGroup
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                          className="flex space-x-4"
                          disabled={!!familyId}
                        >
                          <FormItem className="flex items-center space-x-3 space-y-0">
                            <FormControl><RadioGroupItem value="individual" /></FormControl>
                            <FormLabel className="font-normal">Individual</FormLabel>
                          </FormItem>
                          <FormItem className="flex items-center space-x-3 space-y-0">
                            <FormControl><RadioGroupItem value="family" /></FormControl>
                            <FormLabel className="font-normal">Family</FormLabel>
                          </FormItem>
                        </RadioGroup>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {registrationType === 'family' && (
                    <FormField
                    control={form.control}
                    name="familyId"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Add to Existing Family (Optional)</FormLabel>
                             <Select onValueChange={field.onChange} value={field.value}>
                                <FormControl>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Or select an existing family..." />
                                    </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                    <SelectItem value="new-family">Create a new family</SelectItem>
                                    {families.map(family => (
                                        <SelectItem key={family.id} value={family.id}>{family.familyName}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <FormMessage />
                        </FormItem>
                    )}
                    />
                )}

                {(!familyId || familyId === 'new-family') && (
                     <div className="space-y-4 p-4 border rounded-lg bg-background/50">
                        <h3 className="text-lg font-medium border-b pb-2">
                        {registrationType === 'family' ? 'Primary Contact (Head of Household)' : 'Member Details'}
                        </h3>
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
                    </div>
                )}
                
                {registrationType === 'family' && (
                  <div className="space-y-4">
                    <h3 className="text-lg font-medium border-b pb-2">Family Members</h3>
                    {fields.map((field, index) => (
                      <div key={field.id} className="space-y-4 p-4 border rounded-lg bg-background/30 relative">
                        <Button type="button" variant="destructive" size="icon" onClick={() => remove(index)} className="absolute top-2 right-2 h-7 w-7"><Trash2 className="h-4 w-4" /></Button>
                        <FormField control={form.control} name={`familyMembers.${index}.name`} render={({ field }) => (
                          <FormItem><FormLabel>Full Name</FormLabel><FormControl><Input placeholder="Family Member's Name" {...field} /></FormControl><FormMessage /></FormItem>
                        )} />
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <FormField control={form.control} name={`familyMembers.${index}.relationship`} render={({ field }) => (
                                <FormItem><FormLabel>Relationship</FormLabel><FormControl><Input placeholder="e.g., Spouse, Child" {...field} /></FormControl><FormMessage /></FormItem>
                            )} />
                            <FormField control={form.control} name={`familyMembers.${index}.phone`} render={({ field }) => (
                                <FormItem><FormLabel>Phone (Optional)</FormLabel><FormControl><Input placeholder="Defaults to primary's phone" {...field} /></FormControl><FormMessage /></FormItem>
                            )} />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                             <FormField control={form.control} name={`familyMembers.${index}.gender`} render={({ field }) => (
                                <FormItem><FormLabel>Gender</FormLabel><Select onValueChange={field.onChange} value={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Select gender" /></SelectTrigger></FormControl><SelectContent><SelectItem value="male">Male</SelectItem><SelectItem value="female">Female</SelectItem><SelectItem value="other">Other</SelectItem></SelectContent></Select><FormMessage /></FormItem>
                            )} />
                            <FormField control={form.control} name={`familyMembers.${index}.category`} render={({ field }) => (
                                <FormItem><FormLabel>Category</FormLabel><Select onValueChange={field.onChange} value={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger></FormControl><SelectContent><SelectItem value="parent">Parent/Adult</SelectItem><SelectItem value="youth">Youth</SelectItem><SelectItem value="kid">Kid</SelectItem></SelectContent></Select><FormMessage /></FormItem>
                            )} />
                        </div>
                      </div>
                    ))}
                    <Button type="button" variant="outline" onClick={() => append({ name: '', relationship: '', gender: 'male', category: 'parent' })}>
                      <PlusCircle className="mr-2 h-4 w-4" /> Add Family Member
                    </Button>
                    <FormMessage>{form.formState.errors.familyMembers?.message}</FormMessage>
                  </div>
                )}

                <div className="flex justify-end pt-4">
                  <Button type="submit" disabled={isSubmitting} size="lg">
                    {isSubmitting ? (
                      <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...</>
                    ) : (
                      <><UserPlus className="mr-2 h-4 w-4" /> Save {registrationType === 'family' ? 'Family' : 'Member'}</>
                    )}
                  </Button>
                </div>
              </form>
            </Form>
        </CardContent>
    </Card>
  );
}
