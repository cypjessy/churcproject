'use client';

import { useState } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useFirestore } from '@/firebase';
import { collection, serverTimestamp, writeBatch } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from '@/hooks/use-toast';
import { Loader2, UserPlus, Mail, Phone, PlusCircle, Trash2 } from 'lucide-react';
import Link from 'next/link';

const familyMemberSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  relationship: z.string().min(1, 'Relationship is required'),
  gender: z.enum(['male', 'female', 'other'], { required_error: 'Gender is required' }),
  category: z.enum(['kid', 'youth', 'parent'], { required_error: 'Please select a category' }),
});

const memberSchema = z.object({
  name: z.string().min(1, 'Full name is required'),
  phone: z.string().min(1, 'Phone number is required'),
  email: z.string().email('Please enter a valid email address'),
  gender: z.enum(['male', 'female', 'other'], { required_error: 'Gender is required' }),
  category: z.enum(['kid', 'youth', 'parent'], { required_error: 'Please select a category' }),
  attendanceType: z.enum(['online', 'physical'], { required_error: 'Please select attendance type' }),
  registrationType: z.enum(['individual', 'family'], { required_error: 'Please select registration type' }),
  familyMembers: z.array(familyMemberSchema).optional(),
});

type MemberFormValues = z.infer<typeof memberSchema>;

export default function RegisterPage() {
  const { toast } = useToast();
  const firestore = useFirestore();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const form = useForm<MemberFormValues>({
    resolver: zodResolver(memberSchema),
    defaultValues: {
      name: '',
      phone: '',
      email: '',
      familyMembers: [],
    },
  });
  
  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "familyMembers"
  });

  const registrationType = form.watch('registrationType');

  const onSubmit = async (values: MemberFormValues) => {
    if (!firestore) return;
    setIsSubmitting(true);
    
    try {
      const batch = writeBatch(firestore);
      const membersColRef = collection(firestore, 'members');

      // Add the primary registrant
      const primaryMemberRef = collection(firestore, 'members').doc();
      batch.set(primaryMemberRef, {
        name: values.name,
        phone: values.phone,
        email: values.email,
        gender: values.gender,
        category: values.category,
        attendanceType: values.attendanceType,
        registrationType: values.registrationType,
        createdAt: serverTimestamp(),
      });
      
      // Add family members if registration type is 'family'
      if (values.registrationType === 'family' && values.familyMembers) {
        values.familyMembers.forEach(member => {
          const familyMemberRef = collection(firestore, 'members').doc();
          batch.set(familyMemberRef, {
            name: member.name,
            phone: values.phone, // Use primary registrant's phone for the family
            email: values.email, // Use primary registrant's email for the family
            gender: member.gender,
            category: member.category,
            attendanceType: values.attendanceType,
            registrationType: 'individual', // Each family member is stored as an individual record
            relationshipToHead: member.relationship, // Store relationship
            familyHead: values.name, // Link back to the primary registrant
            createdAt: serverTimestamp(),
          });
        });
      }

      await batch.commit();
      
      setIsSubmitted(true);
      form.reset();
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Uh oh! Something went wrong.',
        description: error.message || 'Could not complete registration.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-gray-50 dark:bg-gray-900 min-h-screen flex items-center justify-center py-24 px-4">
      <Card className="w-full max-w-3xl shadow-2xl">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl font-extrabold">Join Our Community</CardTitle>
          <CardDescription>Register to stay connected with church updates and events.</CardDescription>
        </CardHeader>
        <CardContent>
          {isSubmitted ? (
            <div className="text-center p-8">
              <h3 className="text-2xl font-bold text-green-600 mb-4">Registration Successful!</h3>
              <p className="text-muted-foreground mb-6">Thank you for joining our community. We're excited to have you and your family with us.</p>
              <Button asChild>
                <Link href="/">Return to Home</Link>
              </Button>
            </div>
          ) : (
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                {/* Personal Details */}
                <div className="space-y-4">
                    <h3 className="text-lg font-medium border-b pb-2">Your Details (Primary Contact)</h3>
                     <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Full Name</FormLabel>
                          <FormControl>
                            <div className="relative">
                               <UserPlus className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                               <Input placeholder="e.g., John Doe" {...field} className="pl-9" />
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField
                          control={form.control}
                          name="email"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Email Address</FormLabel>
                              <FormControl>
                                <div className="relative">
                                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                    <Input type="email" placeholder="e.g., john.doe@example.com" {...field} className="pl-9" />
                                </div>
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="phone"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Phone Number</FormLabel>
                              <FormControl>
                                 <div className="relative">
                                     <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                     <Input placeholder="e.g., +254 7XX XXX XXX" {...field} className="pl-9"/>
                                 </div>
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                    </div>
                     <FormField
                        control={form.control}
                        name="gender"
                        render={({ field }) => (
                            <FormItem className="space-y-3">
                            <FormLabel>Gender</FormLabel>
                            <FormControl>
                                <RadioGroup
                                onValueChange={field.onChange}
                                defaultValue={field.value}
                                className="flex flex-col md:flex-row space-y-2 md:space-y-0 md:space-x-4"
                                >
                                <FormItem className="flex items-center space-x-3 space-y-0">
                                    <FormControl><RadioGroupItem value="male" /></FormControl>
                                    <FormLabel className="font-normal">Male</FormLabel>
                                </FormItem>
                                <FormItem className="flex items-center space-x-3 space-y-0">
                                    <FormControl><RadioGroupItem value="female" /></FormControl>
                                    <FormLabel className="font-normal">Female</FormLabel>
                                </FormItem>
                                <FormItem className="flex items-center space-x-3 space-y-0">
                                    <FormControl><RadioGroupItem value="other" /></FormControl>
                                    <FormLabel className="font-normal">Other</FormLabel>
                                </FormItem>
                                </RadioGroup>
                            </FormControl>
                            <FormMessage />
                            </FormItem>
                        )}
                        />
                </div>

                {/* Registration Details */}
                <div className="space-y-6">
                    <h3 className="text-lg font-medium border-b pb-2">Registration Information</h3>
                     <FormField control={form.control} name="category" render={({ field }) => (
                        <FormItem className="space-y-3">
                            <FormLabel>Which category best describes you?</FormLabel>
                            <FormControl>
                                <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex flex-col md:flex-row space-y-2 md:space-y-0 md:space-x-4">
                                    <FormItem className="flex items-center space-x-3 space-y-0"><FormControl><RadioGroupItem value="kid" /></FormControl><FormLabel className="font-normal">Kid (Under 13)</FormLabel></FormItem>
                                    <FormItem className="flex items-center space-x-3 space-y-0"><FormControl><RadioGroupItem value="youth" /></FormControl><FormLabel className="font-normal">Youth (13-18)</FormLabel></FormItem>
                                    <FormItem className="flex items-center space-x-3 space-y-0"><FormControl><RadioGroupItem value="parent" /></FormControl><FormLabel className="font-normal">Adult / Parent</FormLabel></FormItem>
                                </RadioGroup>
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )} />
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
                            <FormLabel>Are you registering as an individual or a family?</FormLabel>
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

                {/* Family Members Section */}
                {registrationType === 'family' && (
                    <div className="space-y-4">
                        <h3 className="text-lg font-medium border-b pb-2">Family Members</h3>
                        {fields.map((field, index) => (
                            <div key={field.id} className="space-y-4 p-4 border rounded-lg bg-gray-50">
                                <div className="flex justify-between items-center">
                                    <p className="font-semibold">Family Member {index + 1}</p>
                                    <Button type="button" variant="destructive" size="icon" onClick={() => remove(index)}>
                                        <Trash2 className="h-4 w-4" />
                                    </Button>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                     <FormField
                                        control={form.control}
                                        name={`familyMembers.${index}.name`}
                                        render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Full Name</FormLabel>
                                            <FormControl><Input placeholder="Family Member's Name" {...field} /></FormControl>
                                            <FormMessage />
                                        </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name={`familyMembers.${index}.relationship`}
                                        render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Relationship</FormLabel>
                                            <FormControl><Input placeholder="e.g., Spouse, Child, Relative" {...field} /></FormControl>
                                            <FormMessage />
                                        </FormItem>
                                        )}
                                    />
                                </div>
                                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                     <FormField
                                        control={form.control}
                                        name={`familyMembers.${index}.gender`}
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Gender</FormLabel>
                                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                    <FormControl>
                                                        <SelectTrigger>
                                                            <SelectValue placeholder="Select gender" />
                                                        </SelectTrigger>
                                                    </FormControl>
                                                    <SelectContent>
                                                        <SelectItem value="male">Male</SelectItem>
                                                        <SelectItem value="female">Female</SelectItem>
                                                        <SelectItem value="other">Other</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name={`familyMembers.${index}.category`}
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Category</FormLabel>
                                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                    <FormControl>
                                                        <SelectTrigger>
                                                            <SelectValue placeholder="Select category" />
                                                        </SelectTrigger>
                                                    </FormControl>
                                                    <SelectContent>
                                                        <SelectItem value="kid">Kid (Under 13)</SelectItem>
                                                        <SelectItem value="youth">Youth (13-18)</SelectItem>
                                                        <SelectItem value="parent">Adult / Parent</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                 </div>
                            </div>
                        ))}
                        <Button type="button" variant="outline" onClick={() => append({ name: '', relationship: '', gender: 'male', category: 'parent' })}>
                            <PlusCircle className="mr-2 h-4 w-4" />
                            Add Family Member
                        </Button>
                    </div>
                )}
                
                <Button type="submit" disabled={isSubmitting} className="w-full">
                  {isSubmitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Registering...
                    </>
                  ) : (
                    <>
                      <UserPlus className="mr-2 h-4 w-4" />
                      Complete Registration
                    </>
                  )}
                </Button>
              </form>
            </Form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
