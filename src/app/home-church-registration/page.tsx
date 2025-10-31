
'use client';

import { useState, useMemo, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, addDoc, serverTimestamp, query, orderBy } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Loader2, User, Home, CheckCircle, Users, Phone, MapPin, ArrowLeft, Mail, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { Skeleton } from '@/components/ui/skeleton';
import type { HomeChurch } from '@/contexts/admin-context';

const memberSchema = z.object({
  homeChurchId: z.string().min(1, 'Please select a home church group.'),
  name: z.string().min(1, 'Your name is required.'),
  phone: z.string().min(10, 'A valid phone number is required.'),
  email: z.string().email('Please provide a valid email.'),
  gender: z.enum(['male', 'female', 'other'], { required_error: 'Gender is required' }),
  category: z.enum(['kid', 'youth', 'parent'], { required_error: 'Category is required' }),
});

type MemberFormValues = z.infer<typeof memberSchema>;


export default function HomeChurchJoinPage() {
  const { toast } = useToast();
  const firestore = useFirestore();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [selectedChurch, setSelectedChurch] = useState<HomeChurch | null>(null);
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  const homeChurchesQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'homeChurches'), orderBy('groupName'));
  }, [firestore]);

  const { data: homeChurches, isLoading: isLoadingChurches } = useCollection<HomeChurch>(homeChurchesQuery);

  const form = useForm<MemberFormValues>({
    resolver: zodResolver(memberSchema),
    defaultValues: {
        name: '',
        phone: '',
        email: '',
    },
    mode: 'onChange',
  });
  
  const handleSelectChurch = (church: HomeChurch) => {
      setSelectedChurch(church);
      form.setValue('homeChurchId', church.id);
  };
  
  const handleBackToList = () => {
      setSelectedChurch(null);
      form.reset();
  }

  const onSubmit = async (values: MemberFormValues) => {
    if (!firestore) return;
    setIsSubmitting(true);
    
    try {
      await addDoc(collection(firestore, 'members'), {
        name: values.name,
        phone: values.phone,
        email: values.email,
        gender: values.gender,
        category: values.category,
        department: `homechurch:${values.homeChurchId}`,
        attendanceType: 'physical', // Default or could be a form field
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      
      setIsSubmitted(true);
      toast({
        title: 'Registration Successful!',
        description: `You have successfully joined the "${selectedChurch?.groupName}" home church.`,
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

  const renderChurchList = () => {
    if (!hasMounted || isLoadingChurches) {
        return (
            <div className="space-y-4">
                <Skeleton className="h-20 w-full" />
                <Skeleton className="h-20 w-full" />
                <Skeleton className="h-20 w-full" />
            </div>
        )
    }

    if (!homeChurches || homeChurches.length === 0) {
        return <p className="text-center text-muted-foreground">No home churches are available to join at this time. Please check back later.</p>
    }

    return (
        <div className="space-y-4">
            {homeChurches.map(church => (
                <Card key={church.id} className="bg-slate-800/50 border-slate-700 hover:bg-slate-800 transition-colors cursor-pointer" onClick={() => handleSelectChurch(church)}>
                    <CardContent className="p-4 flex justify-between items-center">
                        <div>
                            <h3 className="font-bold text-lg text-foreground">{church.groupName}</h3>
                            <div className="flex items-center text-sm text-muted-foreground gap-4 mt-1">
                                <span className="flex items-center gap-1.5"><User className="h-3 w-3" /> {church.leaderName}</span>
                                <span className="flex items-center gap-1.5"><MapPin className="h-3 w-3" /> {church.location}</span>
                            </div>
                        </div>
                        <ChevronRight className="h-5 w-5 text-muted-foreground" />
                    </CardContent>
                </Card>
            ))}
        </div>
    )
  }
  
   if (isSubmitted) {
    return (
      <div className="min-h-screen flex items-center justify-center py-24 px-4 bg-gray-900">
        <Card className="w-full max-w-2xl shadow-2xl bg-slate-900/50 border border-white/10 relative">
            <CardContent>
                 <div className="text-center p-8 space-y-6">
                    <div className="w-16 h-16 bg-green-900/50 rounded-full flex items-center justify-center mx-auto border border-green-400">
                        <CheckCircle className="w-8 h-8 text-green-400" />
                    </div>
                    <h3 className="text-2xl font-bold text-green-400">Registration Successful!</h3>
                    <p className="text-muted-foreground max-w-md mx-auto">
                        Welcome! The home church leader will be in touch with you soon with more details.
                    </p>
                    <div className="space-x-4 pt-4">
                        <Button asChild>
                            <Link href="/">Return to Home</Link>
                        </Button>
                        <Button variant="outline" onClick={() => { setIsSubmitted(false); handleBackToList(); }}>
                            Join Another Group
                        </Button>
                    </div>
                </div>
            </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center py-24 px-4 bg-gray-900">
      <Card className="w-full max-w-2xl shadow-2xl bg-slate-900/50 border border-white/10 relative">
         <Link href="/" passHref>
            <Button variant="ghost" size="icon" className="absolute top-4 left-4 z-10 text-white">
                <ArrowLeft className="h-6 w-6" />
                <span className="sr-only">Back to Home</span>
            </Button>
        </Link>
        <CardHeader className="text-center pt-16">
          <CardTitle className="text-3xl font-extrabold">
            {selectedChurch ? `Join ${selectedChurch.groupName}` : 'Join a Home Church'}
          </CardTitle>
          <CardDescription>
            {selectedChurch ? 'Fill in your details below to become a member of this group.' : 'Find a group in your area and get connected with our church family.'}
          </CardDescription>
        </CardHeader>
        <CardContent>
            {selectedChurch ? (
                 <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                        <FormField control={form.control} name="name" render={({ field }) => (
                            <FormItem><FormLabel>Full Name</FormLabel><FormControl><Input placeholder="e.g., John Doe" {...field} /></FormControl><FormMessage /></FormItem>
                        )} />
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <FormField control={form.control} name="email" render={({ field }) => (
                                <FormItem><FormLabel>Email</FormLabel><FormControl><Input placeholder="e.g., john.doe@mail.com" {...field} /></FormControl><FormMessage /></FormItem>
                            )} />
                            <FormField control={form.control} name="phone" render={({ field }) => (
                                <FormItem><FormLabel>Phone</FormLabel><FormControl><Input placeholder="+2547..." {...field} /></FormControl><FormMessage /></FormItem>
                            )} />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <FormField control={form.control} name="gender" render={({ field }) => (
                                <FormItem><FormLabel>Gender</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Select gender" /></SelectTrigger></FormControl><SelectContent><SelectItem value="male">Male</SelectItem><SelectItem value="female">Female</SelectItem><SelectItem value="other">Other</SelectItem></SelectContent></Select><FormMessage /></FormItem>
                            )} />
                            <FormField control={form.control} name="category" render={({ field }) => (
                                <FormItem><FormLabel>Category</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger></FormControl><SelectContent><SelectItem value="parent">Parent/Adult</SelectItem><SelectItem value="youth">Youth</SelectItem><SelectItem value="kid">Kid</SelectItem></SelectContent></Select><FormMessage /></FormItem>
                            )} />
                        </div>
                        <div className="flex flex-col sm:flex-row gap-2 pt-4">
                             <Button type="button" variant="outline" onClick={handleBackToList}>Back to List</Button>
                             <Button type="submit" disabled={isSubmitting} className="flex-grow">
                                {isSubmitting ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Joining...</> : <><User className="mr-2 h-4 w-4" /> Join Group</>}
                            </Button>
                        </div>
                    </form>
                 </Form>
            ) : (
                renderChurchList()
            )}
        </CardContent>
      </Card>
    </div>
  );
}
