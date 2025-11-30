
'use client';

import { useState, useCallback, useMemo, useEffect } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useFirestore } from '@/firebase';
import { collection, serverTimestamp, writeBatch, doc, runTransaction } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from '@/hooks/use-toast';
import { Loader2, UserPlus, Mail, Phone, PlusCircle, Trash2, CheckCircle, ArrowLeft, Users, Briefcase } from 'lucide-react';
import Link from 'next/link';

// Enhanced validation schemas
const phoneSchema = z.string()
  .transform(val => val.replace(/\s/g, ''))
  .refine(val => /^\+254\d{9}$/.test(val), {
    message: 'Please enter a valid 10-digit number starting with 7 or 1 (e.g., +254 712 345678).',
  });

const nameSchema = z.string()
  .min(1, 'Name is required')
  .max(100, 'Name is too long')
  .regex(/^[a-zA-Z\s\-']+$/, 'Name can only contain letters, spaces, hyphens, and apostrophes');

const familyMemberSchema = z.object({
  name: nameSchema,
  phone: phoneSchema.optional().or(z.literal('')),
  email: z.string().email('Please enter a valid email address').max(100, 'Email is too long').optional().or(z.literal('')),
  occupation: z.string().optional(),
  relationship: z.string().min(1, 'Relationship is required').max(50, 'Relationship is too long'),
  gender: z.enum(['male', 'female', 'other'], { required_error: 'Gender is required' }),
  category: z.enum(['kid', 'youth', 'parent'], { required_error: 'Category is required' }),
});

const memberSchema = z.object({
  name: nameSchema,
  phone: phoneSchema,
  email: z.string().email('Please enter a valid email address').max(100, 'Email is too long').optional().or(z.literal('')),
  occupation: z.string().optional(),
  gender: z.enum(['male', 'female', 'other'], { required_error: 'Gender is required' }),
  category: z.enum(['kid', 'youth', 'parent'], { required_error: 'Category is required' }),
  attendanceType: z.enum(['online', 'physical'], { required_error: 'Please select attendance type' }),
  registrationType: z.enum(['individual', 'family'], { required_error: 'Please select registration type' }),
  familyMembers: z.array(familyMemberSchema).optional(),
}).refine((data) => {
  if (data.registrationType === 'family' && (!data.familyMembers || data.familyMembers.length === 0)) {
    return false;
  }
  return true;
}, {
  message: 'Please add at least one family member for family registration',
  path: ['familyMembers'],
});

type MemberFormValues = z.infer<typeof memberSchema>;

const MAX_FAMILY_MEMBERS = 10;

export default function RegisterPage() {
  const { toast } = useToast();
  const firestore = useFirestore();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [assignedMemberNumber, setAssignedMemberNumber] = useState<number | null>(null);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const form = useForm<MemberFormValues>({
    resolver: zodResolver(memberSchema),
    defaultValues: {
      name: '',
      phone: '+254',
      email: '',
      occupation: '',
      gender: undefined,
      category: undefined,
      attendanceType: 'physical',
      registrationType: 'individual',
      familyMembers: [],
    },
    mode: 'onChange',
  });
  
  const { fields, append, remove, control } = useFieldArray({
    control: form.control,
    name: "familyMembers"
  });

  const familyMembersValues = form.watch('familyMembers');
  const registrationType = form.watch('registrationType');

  const onInvalid = (errors: any) => {
    const firstError = Object.keys(errors)[0];
    if (firstError) {
      const el = document.getElementsByName(firstError)[0];
      el?.focus();
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const onSubmit = async (values: MemberFormValues) => {
    if (!firestore) {
      toast({ variant: 'destructive', title: 'Initialization Error' });
      return;
    }

    setIsSubmitting(true);
    
    try {
        const newMemberNumber = await runTransaction(firestore, async (transaction) => {
            const counterRef = doc(firestore, 'counters', 'memberCounter');
            const counterDoc = await transaction.get(counterRef);

            let nextNumber = 1;
            if (counterDoc.exists()) {
                nextNumber = (counterDoc.data().lastNumber || 0) + 1;
            } else {
                transaction.set(counterRef, { lastNumber: 0 });
            }

            const batch = writeBatch(firestore);
            const membersColRef = collection(firestore, 'members');
            const now = serverTimestamp();
            
            const primaryMemberRef = doc(membersColRef);
            
            let familyId = null;
            const sanitizedPhone = values.phone.replace(/\s/g, '');

            if (values.registrationType === 'family') {
                const familyRef = doc(collection(firestore, 'families'));
                familyId = familyRef.id;
                batch.set(familyRef, {
                    familyName: `${values.name.split(' ').pop()} Household`,
                    headOfHouseholdId: primaryMemberRef.id,
                    primaryPhoneNumber: sanitizedPhone,
                    createdAt: now,
                });
            }

            batch.set(primaryMemberRef, {
                memberNumber: nextNumber,
                name: values.name.trim(),
                phone: sanitizedPhone,
                email: values.email?.trim().toLowerCase() || null,
                occupation: values.occupation,
                gender: values.gender,
                category: values.category,
                attendanceType: values.attendanceType,
                familyId: familyId,
                familyRole: values.registrationType === 'family' ? 'head' : null,
                createdAt: now,
                updatedAt: now,
            });
            
            let familyMemberCounter = 0;
            if (values.registrationType === 'family' && values.familyMembers) {
                values.familyMembers.forEach((member) => {
                    familyMemberCounter++;
                    const familyMemberRef = doc(membersColRef);
                    batch.set(familyMemberRef, {
                        memberNumber: nextNumber + familyMemberCounter,
                        name: member.name.trim(),
                        phone: member.phone?.replace(/\s/g, '') || sanitizedPhone, 
                        email: member.email?.trim().toLowerCase() || null, 
                        occupation: member.category !== 'kid' ? member.occupation : null,
                        gender: member.gender,
                        category: member.category,
                        attendanceType: values.attendanceType,
                        familyId: familyId,
                        familyRole: member.relationship.trim().toLowerCase() === 'spouse' ? 'spouse' : 'child',
                        createdAt: now,
                        updatedAt: now,
                    });
                });
            }
            
            await batch.commit();

            transaction.set(counterRef, { lastNumber: nextNumber + familyMemberCounter }, { merge: true });

            return nextNumber;
        });

      setAssignedMemberNumber(newMemberNumber);
      setIsSubmitted(true);
      toast({
        title: 'Registration Successful!',
        description: `Welcome! Your member number is ${newMemberNumber}.`,
      });
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Registration Failed',
        description: error.message || 'Could not complete registration.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };
  
  const renderLoading = () => (
    <div className="text-center space-y-4 p-8">
        <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
        <h3 className="text-xl font-semibold">Initializing Registration</h3>
        <p className="text-muted-foreground">Please wait a moment...</p>
    </div>
  )

  const renderForm = () => (
    <>
      <CardHeader className="text-center pt-16">
          <CardTitle className="text-3xl font-extrabold" id="registration-title">
            Join Our Community
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isSubmitted ? (
            <div className="text-center p-8 space-y-6">
              <CheckCircle className="w-16 h-16 text-green-400 mx-auto" />
              <h3 className="text-2xl font-bold text-green-400">Registration Successful!</h3>
              {assignedMemberNumber && (
                <p className="text-lg text-white">Your Membership Number is: <strong className="text-xl text-yellow-400">#{assignedMemberNumber}</strong></p>
              )}
              <div className="space-x-4 pt-4">
                <Button asChild>
                  <Link href="/">Return to Home</Link>
                </Button>
                <Button variant="outline" onClick={() => { setIsSubmitted(false); setAssignedMemberNumber(null); form.reset(); }}>
                  Register Another
                </Button>
              </div>
            </div>
          ) : (
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit, onInvalid)} className="space-y-8">
                <div className="space-y-6">
                  <h3 className="text-lg font-medium border-b border-white/10 pb-2">Your Details (Primary Contact)</h3>
                  <FormField control={form.control} name="name" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Full Name</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., John Doe" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField control={form.control} name="email" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email Address (Optional)</FormLabel>
                        <FormControl><Input type="email" placeholder="e.g., john.doe@example.com" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField
                      control={form.control}
                      name="phone"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Phone Number</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="e.g., +254 712 345 678"
                              {...field}
                              onChange={(e) => {
                                if (!e.target.value.startsWith('+254')) {
                                  field.onChange('+254');
                                } else {
                                  field.onChange(e.target.value);
                                }
                              }}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField control={form.control} name="gender" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Gender</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl><SelectTrigger><SelectValue placeholder="Select gender" /></SelectTrigger></FormControl>
                          <SelectContent>
                            <SelectItem value="male">Male</SelectItem>
                            <SelectItem value="female">Female</SelectItem>
                            <SelectItem value="other">Other</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )} />
                     <FormField control={form.control} name="category" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Category</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl><SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger></FormControl>
                            <SelectContent>
                                <SelectItem value="parent">Parent/Adult</SelectItem>
                                <SelectItem value="youth">Youth</SelectItem>
                                <SelectItem value="kid">Kid</SelectItem>
                            </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )} />
                  </div>
                   <FormField control={form.control} name="occupation" render={({ field }) => (
                        <FormItem>
                            <FormLabel>Occupation (Optional)</FormLabel>
                            <FormControl>
                                <div className="relative">
                                <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <Input placeholder="e.g., Teacher, Engineer" {...field} className="pl-9" />
                                </div>
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )} />
                </div>

                <div className="space-y-6">
                  <h3 className="text-lg font-medium border-b border-white/10 pb-2">Registration Information</h3>
                  <FormField control={form.control} name="attendanceType" render={({ field }) => (
                    <FormItem className="space-y-3">
                      <FormLabel>How will you primarily attend?</FormLabel>
                      <FormControl>
                        <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex space-x-4">
                          <FormItem className="flex items-center space-x-3 space-y-0"><FormControl><RadioGroupItem value="physical" /></FormControl><FormLabel className="font-normal">Physically</FormLabel></FormItem>
                          <FormItem className="flex items-center space-x-3 space-y-0"><FormControl><RadioGroupItem value="online" /></FormControl><FormLabel className="font-normal">Online</FormLabel></FormItem>
                        </RadioGroup>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="registrationType" render={({ field }) => (
                    <FormItem className="space-y-3">
                      <FormLabel>Register as individual or family?</FormLabel>
                      <FormControl>
                        <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex space-x-4">
                          <FormItem className="flex items-center space-x-3 space-y-0"><FormControl><RadioGroupItem value="individual" /></FormControl><FormLabel className="font-normal">Individual</FormLabel></FormItem>
                          <FormItem className="flex items-center space-x-3 space-y-0"><FormControl><RadioGroupItem value="family" /></FormControl><FormLabel className="font-normal">Full Family</FormLabel></FormItem>
                        </RadioGroup>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                </div>

                {registrationType === 'family' && (
                  <div className="space-y-4">
                    <h3 className="text-lg font-medium border-b border-white/10 pb-2">Family Members</h3>
                    {fields.map((field, index) => (
                      <div key={field.id} className="space-y-4 p-4 border rounded-lg bg-slate-800/50 relative">
                        <Button type="button" variant="destructive" size="icon" onClick={() => remove(index)} className="absolute top-2 right-2 h-7 w-7"><Trash2 className="h-4 w-4" /></Button>
                        
                        <FormField control={control} name={`familyMembers.${index}.name`} render={({ field }) => (
                          <FormItem><FormLabel>Full Name</FormLabel><FormControl><Input placeholder="Member's Name" {...field} /></FormControl><FormMessage /></FormItem>
                        )} />

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <FormField control={control} name={`familyMembers.${index}.phone`} render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Phone (Optional)</FormLabel>
                                    <FormControl><Input type="tel" placeholder="Defaults to primary" {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )} />
                            <FormField control={control} name={`familyMembers.${index}.email`} render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Email (Optional)</FormLabel>
                                    <FormControl><Input type="email" placeholder="member@example.com" {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )} />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <FormField control={control} name={`familyMembers.${index}.relationship`} render={({ field }) => (
                            <FormItem><FormLabel>Relationship</FormLabel><FormControl><Input placeholder="e.g., Spouse, Child" {...field} /></FormControl><FormMessage /></FormItem>
                          )} />
                           <FormField control={control} name={`familyMembers.${index}.gender`} render={({ field }) => (
                            <FormItem><FormLabel>Gender</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Select gender" /></SelectTrigger></FormControl><SelectContent><SelectItem value="male">Male</SelectItem><SelectItem value="female">Female</SelectItem><SelectItem value="other">Other</SelectItem></SelectContent></Select><FormMessage /></FormItem>
                          )} />
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <FormField control={control} name={`familyMembers.${index}.category`} render={({ field }) => (
                            <FormItem>
                              <FormLabel>Category</FormLabel>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl><SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger></FormControl>
                                <SelectContent>
                                    <SelectItem value="parent">Parent/Adult</SelectItem>
                                    <SelectItem value="youth">Youth</SelectItem>
                                    <SelectItem value="kid">Kid</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )} />
                          
                          {familyMembersValues && familyMembersValues[index]?.category !== 'kid' && (
                             <FormField control={control} name={`familyMembers.${index}.occupation`} render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Occupation (Optional)</FormLabel>
                                    <FormControl><Input placeholder="e.g., Student, Doctor" {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )} />
                          )}
                        </div>
                      </div>
                    ))}
                    <Button type="button" variant="outline" onClick={() => append({ name: '', relationship: '', gender: 'male', category: 'parent', phone: '', email: '', occupation: '' })} disabled={fields.length >= MAX_FAMILY_MEMBERS} className="w-full">
                      <PlusCircle className="mr-2 h-4 w-4" /> Add Family Member
                    </Button>
                     <FormMessage>{form.formState.errors.familyMembers?.message}</FormMessage>
                  </div>
                )}
                
                <Button type="submit" disabled={isSubmitting} className="w-full" size="lg">
                  {isSubmitting ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Registering...</> : <><UserPlus className="mr-2 h-4 w-4" /> Complete Registration</>}
                </Button>
              </form>
            </Form>
          )}
        </CardContent>
    </>
  )


  return (
    <div className="min-h-screen flex items-center justify-center py-24 px-4 bg-gray-900">
      <Card className="w-full max-w-3xl shadow-2xl bg-slate-900/50 border border-white/10 relative">
        <Link href="/" passHref>
            <Button variant="ghost" size="icon" className="absolute top-4 left-4 z-10 text-white">
                <ArrowLeft className="h-6 w-6" />
                <span className="sr-only">Back to Home</span>
            </Button>
        </Link>
        {isClient && firestore ? renderForm() : renderLoading()}
      </Card>
    </div>
  );
}

    