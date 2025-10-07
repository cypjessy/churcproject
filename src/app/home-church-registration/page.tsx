
'use client';

import { useState } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useFirestore } from '@/firebase';
import { collection, serverTimestamp } from 'firebase/firestore';
import { addDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Loader2, User, Home, PlusCircle, Trash2, CheckCircle, Users, Phone, MapPin, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

const memberSchema = z.object({
  name: z.string().min(1, 'Member name is required.'),
  phone: z.string().min(1, 'Phone number is required.'),
  gender: z.enum(['male', 'female', 'other'], { required_error: 'Gender is required' }),
  category: z.enum(['kid', 'youth', 'parent'], { required_error: 'Category is required' }),
});

const homeChurchSchema = z.object({
  groupName: z.string().min(1, 'Home church name is required.'),
  leaderName: z.string().min(1, 'Leader name is required.'),
  location: z.string().min(1, 'Location is required.'),
  members: z.array(memberSchema).min(1, 'Please add at least one member.'),
});

type HomeChurchFormValues = z.infer<typeof homeChurchSchema>;

const MAX_MEMBERS = 50;

export default function HomeChurchRegisterPage() {
  const { toast } = useToast();
  const firestore = useFirestore();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const form = useForm<HomeChurchFormValues>({
    resolver: zodResolver(homeChurchSchema),
    defaultValues: {
      groupName: '',
      leaderName: '',
      location: '',
      members: [{ name: '', phone: '', gender: 'male', category: 'parent' }],
    },
    mode: 'onChange',
  });
  
  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "members"
  });

  const onSubmit = async (values: HomeChurchFormValues) => {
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
      const homeChurchesColRef = collection(firestore, 'homeChurches');
      await addDocumentNonBlocking(homeChurchesColRef, {
        ...values,
        createdAt: serverTimestamp(),
      });
      
      setIsSubmitted(true);
      toast({
        title: 'Registration Successful!',
        description: `The "${values.groupName}" home church has been registered.`,
      });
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

  if (!firestore) {
    return (
      <div className="min-h-screen flex items-center justify-center py-24 px-4 bg-gray-900">
        <Card className="w-full max-w-3xl shadow-2xl bg-slate-900/50">
          <CardContent className="p-8">
            <div className="text-center space-y-4">
              <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
              <h3 className="text-xl font-semibold">Initializing Registration</h3>
              <p className="text-muted-foreground">Please wait a moment...</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center py-24 px-4 bg-gray-900">
      <Card className="w-full max-w-4xl shadow-2xl bg-slate-900/50 border border-white/10 relative">
         <Link href="/" passHref>
            <Button variant="ghost" size="icon" className="absolute top-4 left-4 z-10 text-white">
                <ArrowLeft className="h-6 w-6" />
                <span className="sr-only">Back to Home</span>
            </Button>
        </Link>
        <CardHeader className="text-center pt-16">
          <CardTitle className="text-3xl font-extrabold">
            Home Church Registration
          </CardTitle>
          <CardDescription>
            Register your home church group to get connected.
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
                Thank you for registering your home church. We're excited to have your group as part of our community.
              </p>
              <div className="space-x-4 pt-4">
                <Button asChild>
                  <Link href="/">Return to Home</Link>
                </Button>
                <Button variant="outline" onClick={() => { setIsSubmitted(false); form.reset(); }}>
                  Register Another Group
                </Button>
              </div>
            </div>
          ) : (
            <Form {...form}>
              <form 
                onSubmit={form.handleSubmit(onSubmit)} 
                className="space-y-8"
              >
                <div className="space-y-6">
                  <h3 className="text-lg font-medium border-b border-white/10 pb-2">Group Details</h3>
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                        control={form.control}
                        name="groupName"
                        render={({ field }) => (
                        <FormItem>
                            <FormLabel>Home Church Name</FormLabel>
                            <FormControl>
                            <div className="relative">
                                <Home className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <Input placeholder="e.g., The Pioneers" {...field} className="pl-9" />
                            </div>
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                        )}
                    />
                     <FormField
                        control={form.control}
                        name="leaderName"
                        render={({ field }) => (
                        <FormItem>
                            <FormLabel>Leader's Name</FormLabel>
                            <FormControl>
                            <div className="relative">
                                <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <Input placeholder="e.g., Jane Smith" {...field} className="pl-9" />
                            </div>
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                        )}
                    />
                   </div>
                   <FormField
                      control={form.control}
                      name="location"
                      render={({ field }) => (
                      <FormItem>
                          <FormLabel>Home Church Location</FormLabel>
                          <FormControl>
                          <div className="relative">
                              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                              <Input placeholder="e.g., Langa Langa Estate" {...field} className="pl-9" />
                          </div>
                          </FormControl>
                          <FormMessage />
                      </FormItem>
                      )}
                  />
                </div>

                <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <h3 className="text-lg font-medium border-b border-white/10 pb-2">Group Members</h3>
                      <span className="text-sm text-muted-foreground">
                        {fields.length} / {MAX_MEMBERS} members
                      </span>
                    </div>
                    
                    {fields.map((field, index) => (
                      <div key={field.id} className="space-y-4 p-4 border rounded-lg bg-slate-800/50">
                        <div className="flex justify-between items-center">
                          <p className="font-semibold">Member {index + 1}</p>
                           <Button 
                            type="button" 
                            variant="destructive" 
                            size="icon" 
                            onClick={() => remove(index)}
                            aria-label={`Remove member ${index + 1}`}
                            className="flex-shrink-0"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <FormField
                                control={form.control}
                                name={`members.${index}.name`}
                                render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Member Name</FormLabel>
                                    <FormControl>
                                    <div className="relative">
                                        <Users className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                        <Input placeholder={`Member ${index + 1} Name`} {...field} className="pl-9" />
                                    </div>
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name={`members.${index}.phone`}
                                render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Phone Number</FormLabel>
                                    <FormControl>
                                    <div className="relative">
                                        <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                        <Input placeholder={`Phone Number`} {...field} className="pl-9" />
                                    </div>
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                                )}
                            />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                             <FormField
                              control={form.control}
                              name={`members.${index}.gender`}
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
                              name={`members.${index}.category`}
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
                      onClick={() => append({ name: '', phone: '', gender: 'male', category: 'parent' })}
                      disabled={fields.length >= MAX_MEMBERS}
                      className="w-full"
                    >
                      <PlusCircle className="mr-2 h-4 w-4" />
                      Add Member
                      {fields.length >= MAX_MEMBERS && ` (Maximum ${MAX_MEMBERS})`}
                    </Button>
                  </div>
                
                <Button 
                  type="submit" 
                  disabled={isSubmitting || !form.formState.isValid}
                  className="w-full"
                  size="lg"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Registering Group...
                    </>
                  ) : (
                    <>
                      <User className="mr-2 h-4 w-4" />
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
