
'use client';

import { useState, useCallback, useMemo } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useFirestore } from '@/firebase';
import { collection, serverTimestamp, writeBatch, doc } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from '@/hooks/use-toast';
import { Loader2, UserPlus, Mail, Phone, PlusCircle, Trash2, CheckCircle, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

// Enhanced validation schemas
const phoneSchema = z.string()
  .min(1, 'Phone number is required')
  .min(10, 'Phone number must be at least 10 digits')
  .max(15, 'Phone number is too long')
  .regex(/^\+?[\d\s-()]+$/, 'Please enter a valid phone number');

const nameSchema = z.string()
  .min(1, 'Name is required')
  .max(100, 'Name is too long')
  .regex(/^[a-zA-Z\s\-']+$/, 'Name can only contain letters, spaces, hyphens, and apostrophes');

const familyMemberSchema = z.object({
  name: nameSchema,
  relationship: z.string().min(1, 'Relationship is required').max(50, 'Relationship is too long'),
  gender: z.enum(['male', 'female', 'other'], { required_error: 'Gender is required' }),
  category: z.enum(['kid', 'youth', 'parent'], { required_error: 'Please select a category' }),
});

const memberSchema = z.object({
  name: nameSchema,
  phone: phoneSchema,
  email: z.string().email('Please enter a valid email address').max(100, 'Email is too long'),
  gender: z.enum(['male', 'female', 'other'], { required_error: 'Gender is required' }),
  category: z.enum(['kid', 'youth', 'parent'], { required_error: 'Please select a category' }),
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

  const form = useForm<MemberFormValues>({
    resolver: zodResolver(memberSchema),
    defaultValues: {
      name: '',
      phone: '',
      email: '',
      gender: 'male',
      category: 'parent',
      attendanceType: 'physical',
      registrationType: 'individual',
      familyMembers: [],
    },
    mode: 'onChange',
  });
  
  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "familyMembers"
  });

  const registrationType = form.watch('registrationType');

  // Custom error handler
  const handleFirebaseError = useCallback((error: any) => {
    console.error('Firebase error:', error);
    
    let message = 'Could not complete registration. Please try again.';
    
    if (error.code === 'permission-denied') {
      message = 'Registration is currently unavailable. Please contact support.';
    } else if (error.code === 'unavailable') {
      message = 'Network error. Please check your connection and try again.';
    } else if (error.code === 'resource-exhausted') {
      message = 'Service temporarily unavailable. Please try again in a few moments.';
    }
    
    toast({
      variant: 'destructive',
      title: 'Registration Failed',
      description: message,
    });
  }, [toast]);

  // Memoized event handlers
  const handleAddFamilyMember = useCallback(() => {
    if (fields.length >= MAX_FAMILY_MEMBERS) return;
    append({ 
      name: '', 
      relationship: '', 
      gender: 'male', 
      category: 'parent' 
    });
  }, [append, fields.length]);

  const handleRemoveFamilyMember = useCallback((index: number) => {
    remove(index);
  }, [remove]);

  const handleReset = useCallback(() => {
    setIsSubmitted(false);
    form.reset();
  }, [form]);

  const onSubmit = async (values: MemberFormValues) => {
    if (!firestore) {
      toast({
        variant: 'destructive',
        title: 'Initialization Error',
        description: 'Registration service is not available. Please refresh the page.',
      });
      return;
    }

    setIsSubmitting(true);
    
    try {
      const batch = writeBatch(firestore);
      const membersColRef = collection(firestore, 'members');

      // Add the primary registrant
      const primaryMemberRef = doc(membersColRef);
      batch.set(primaryMemberRef, {
        name: values.name.trim(),
        phone: values.phone.trim(),
        email: values.email.trim().toLowerCase(),
        gender: values.gender,
        category: values.category,
        attendanceType: values.attendanceType,
        registrationType: values.registrationType,
        isPrimary: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      
      // Add family members if registration type is 'family' and values.familyMembers
      if (values.registrationType === 'family' && values.familyMembers) {
        values.familyMembers.forEach(member => {
          const familyMemberRef = doc(membersColRef);
          batch.set(familyMemberRef, {
            name: member.name.trim(),
            phone: values.phone.trim(),
            email: values.email.trim().toLowerCase(),
            gender: member.gender,
            category: member.category,
            attendanceType: values.attendanceType,
            registrationType: 'individual',
            relationshipToHead: member.relationship.trim(),
            familyHead: values.name.trim(),
            isPrimary: false,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        });
      }

      await batch.commit();
      
      setIsSubmitted(true);
      toast({
        title: 'Registration Successful!',
        description: 'Welcome to our community! You will receive a confirmation email shortly.',
        variant: 'default',
      });
    } catch (error: any) {
      handleFirebaseError(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Memoized computed values
  const isFormValid = useMemo(() => {
    return form.formState.isValid;
  }, [form.formState.isValid]);

  const totalFamilyMembers = useMemo(() => {
    return registrationType === 'family' ? fields.length + 1 : 1;
  }, [registrationType, fields.length]);

  // Show loading state while Firestore initializes
  if (!firestore) {
    return (
      <div className="min-h-screen flex items-center justify-center py-24 px-4 bg-gray-900">
        <Card className="w-full max-w-3xl shadow-2xl bg-slate-900/50">
          <CardContent className="p-8">
            <div className="text-center space-y-4">
              <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
              <h3 className="text-xl font-semibold">Initializing Registration</h3>
              <p className="text-muted-foreground">Please wait while we set up the registration form...</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center py-24 px-4 bg-gray-900">
      <Card className="w-full max-w-3xl shadow-2xl bg-slate-900/50 border border-white/10 relative">
        <Link href="/" passHref>
            <Button variant="ghost" size="icon" className="absolute top-4 left-4 z-10 text-white">
                <ArrowLeft className="h-6 w-6" />
                <span className="sr-only">Back to Home</span>
            </Button>
        </Link>
        <CardHeader className="text-center pt-16">
          <CardTitle className="text-3xl font-extrabold" id="registration-title">
            Join Our Community
          </CardTitle>
          <CardDescription id="registration-description">
            Register to stay connected with church updates and events.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isSubmitted ? (
            <div className="text-center p-8 space-y-6">
              <div className="w-16 h-16 bg-green-900/50 rounded-full flex items-center justify-center mx-auto border border-green-400">
                <CheckCircle className="w-8 h-8 text-green-400" />
              </div>
              <h3 className="text-2xl font-bold text-green-400">Registration Successful!</h3>
              <p className="text-muted-foreground max-w-md mx-auto">
                Thank you for joining our community. We're excited to have you and your family with us. 
                You'll receive a confirmation email shortly.
              </p>
              <div className="space-x-4 pt-4">
                <Button asChild>
                  <Link href="/">Return to Home</Link>
                </Button>
                <Button variant="outline" onClick={handleReset}>
                  Register Another Person
                </Button>
              </div>
            </div>
          ) : (
            <Form {...form}>
              <form 
                onSubmit={form.handleSubmit(onSubmit)} 
                className="space-y-8"
                aria-labelledby="registration-title"
                aria-describedby="registration-description"
              >
                {/* Personal Details */}
                <div className="space-y-6">
                  <h3 className="text-lg font-medium border-b border-white/10 pb-2">Your Details (Primary Contact)</h3>
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Full Name</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <UserPlus className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input 
                              placeholder="e.g., John Doe" 
                              {...field} 
                              className="pl-9" 
                              aria-describedby="name-help"
                            />
                          </div>
                        </FormControl>
                        <div id="name-help" className="text-xs text-muted-foreground mt-1">
                          Enter your full legal name
                        </div>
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
                              <Input 
                                type="email" 
                                placeholder="e.g., john.doe@example.com" 
                                {...field} 
                                className="pl-9" 
                              />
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
                              <Input 
                                placeholder="e.g., +254 712 345 678" 
                                {...field} 
                                className="pl-9"
                                aria-describedby="phone-help"
                              />
                            </div>
                          </FormControl>
                          <div id="phone-help" className="text-xs text-muted-foreground mt-1">
                            Include country code
                          </div>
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
                              <FormControl>
                                <RadioGroupItem value="male" />
                              </FormControl>
                              <FormLabel className="font-normal">Male</FormLabel>
                            </FormItem>
                            <FormItem className="flex items-center space-x-3 space-y-0">
                              <FormControl>
                                <RadioGroupItem value="female" />
                              </FormControl>
                              <FormLabel className="font-normal">Female</FormLabel>
                            </FormItem>
                            <FormItem className="flex items-center space-x-3 space-y-0">
                              <FormControl>
                                <RadioGroupItem value="other" />
                              </FormControl>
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
                  <h3 className="text-lg font-medium border-b border-white/10 pb-2">Registration Information</h3>
                  <FormField 
                    control={form.control} 
                    name="category" 
                    render={({ field }) => (
                      <FormItem className="space-y-3">
                        <FormLabel>Which category best describes you?</FormLabel>
                        <FormControl>
                          <RadioGroup 
                            onValueChange={field.onChange} 
                            defaultValue={field.value} 
                            className="flex flex-col md:flex-row space-y-2 md:space-y-0 md:space-x-4"
                          >
                            <FormItem className="flex items-center space-x-3 space-y-0">
                              <FormControl>
                                <RadioGroupItem value="kid" />
                              </FormControl>
                              <FormLabel className="font-normal">Kid (Under 13)</FormLabel>
                            </FormItem>
                            <FormItem className="flex items-center space-x-3 space-y-0">
                              <FormControl>
                                <RadioGroupItem value="youth" />
                              </FormControl>
                              <FormLabel className="font-normal">Youth (13-18)</FormLabel>
                            </FormItem>
                            <FormItem className="flex items-center space-x-3 space-y-0">
                              <FormControl>
                                <RadioGroupItem value="parent" />
                              </FormControl>
                              <FormLabel className="font-normal">Adult / Parent</FormLabel>
                            </FormItem>
                          </RadioGroup>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )} 
                  />
                  <FormField 
                    control={form.control} 
                    name="attendanceType" 
                    render={({ field }) => (
                      <FormItem className="space-y-3">
                        <FormLabel>How will you primarily attend?</FormLabel>
                        <FormControl>
                          <RadioGroup 
                            onValueChange={field.onChange} 
                            defaultValue={field.value} 
                            className="flex space-x-4"
                          >
                            <FormItem className="flex items-center space-x-3 space-y-0">
                              <FormControl>
                                <RadioGroupItem value="physical" />
                              </FormControl>
                              <FormLabel className="font-normal">Physically</FormLabel>
                            </FormItem>
                            <FormItem className="flex items-center space-x-3 space-y-0">
                              <FormControl>
                                <RadioGroupItem value="online" />
                              </FormControl>
                              <FormLabel className="font-normal">Online</FormLabel>
                            </FormItem>
                          </RadioGroup>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )} 
                  />
                  <FormField 
                    control={form.control} 
                    name="registrationType" 
                    render={({ field }) => (
                      <FormItem className="space-y-3">
                        <FormLabel>Are you registering as an individual or a family?</FormLabel>
                        <FormControl>
                          <RadioGroup 
                            onValueChange={field.onChange} 
                            defaultValue={field.value} 
                            className="flex space-x-4"
                          >
                            <FormItem className="flex items-center space-x-3 space-y-0">
                              <FormControl>
                                <RadioGroupItem value="individual" />
                              </FormControl>
                              <FormLabel className="font-normal">Individual</FormLabel>
                            </FormItem>
                            <FormItem className="flex items-center space-x-3 space-y-0">
                              <FormControl>
                                <RadioGroupItem value="family" />
                              </FormControl>
                              <FormLabel className="font-normal">Full Family</FormLabel>
                            </FormItem>
                          </RadioGroup>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )} 
                  />
                </div>

                {/* Family Members Section */}
                {registrationType === 'family' && (
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <h3 className="text-lg font-medium border-b border-white/10 pb-2">Family Members</h3>
                      <span className="text-sm text-muted-foreground">
                        {fields.length} / {MAX_FAMILY_MEMBERS} members
                      </span>
                    </div>
                    
                    {fields.map((field, index) => (
                      <div key={field.id} className="space-y-4 p-4 border rounded-lg bg-slate-800/50">
                        <div className="flex justify-between items-center">
                          <p className="font-semibold">Family Member {index + 1}</p>
                          <Button 
                            type="button" 
                            variant="destructive" 
                            size="icon" 
                            onClick={() => handleRemoveFamilyMember(index)}
                            aria-label={`Remove family member ${index + 1}`}
                          >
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
                                <FormControl>
                                  <Input 
                                    placeholder="Family Member's Name" 
                                    {...field} 
                                  />
                                </FormControl>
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
                                <FormControl>
                                  <Input 
                                    placeholder="e.g., Spouse, Child, Relative" 
                                    {...field} 
                                  />
                                </FormControl>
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
                    
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={handleAddFamilyMember}
                      disabled={fields.length >= MAX_FAMILY_MEMBERS}
                      className="w-full"
                    >
                      <PlusCircle className="mr-2 h-4 w-4" />
                      Add Family Member
                      {fields.length >= MAX_FAMILY_MEMBERS && ` (Maximum ${MAX_FAMILY_MEMBERS})`}
                    </Button>
                    
                    {fields.length > 0 && (
                      <div className="p-3 bg-blue-900/50 rounded-lg">
                        <p className="text-sm text-blue-300 text-center">
                          Total members being registered: <strong>{totalFamilyMembers}</strong> 
                          (including primary contact)
                        </p>
                      </div>
                    )}
                  </div>
                )}
                
                <Button 
                  type="submit" 
                  disabled={isSubmitting || !isFormValid}
                  className="w-full"
                  size="lg"
                >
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
                
                <div className="text-center">
                  <p className="text-sm text-muted-foreground">
                    By registering, you agree to our{' '}
                    <Link href="/privacy" className="text-primary hover:underline">
                      Privacy Policy
                    </Link>
                  </p>
                </div>
              </form>
            </Form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
