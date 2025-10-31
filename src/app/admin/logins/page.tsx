
'use client';

import React, { useState, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useAuth, useFirestore, useCollection, useUser } from '@/firebase';
import { getAuth, createUserWithEmailAndPassword } from 'firebase/auth';
import { initializeApp } from 'firebase/app';
import { firebaseConfig } from '@/firebase/config';
import { addDoc, collection, query, orderBy, serverTimestamp } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Mail, Lock, UserPlus, RefreshCw, Trash2, ShieldCheck, Calendar, Briefcase, User } from 'lucide-react';
import { formatDetailedDate } from '@/lib/date-utils';
import { cn } from '@/lib/utils';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { logActivity } from '@/lib/logging';

const createUserSchema = z.object({
  name: z.string().min(1, 'Name is required.'),
  email: z.string().email({ message: 'Please enter a valid email address.' }),
  password: z.string().min(6, { message: 'Password must be at least 6 characters long.' }),
  role: z.enum(['superadmin', 'leader'], { required_error: 'Role is required.'}),
  department: z.string().optional(),
}).refine(data => data.role !== 'leader' || !!data.department, {
    message: "Department is required for leaders.",
    path: ["department"],
});

type CreateUserFormValues = z.infer<typeof createUserSchema>;

const departments = [
    { id: 'ushering', name: 'Ushering' },
    { id: 'security', name: 'Security' },
    { id: 'choir', name: 'Choir' },
    { id: 'sanctuary-keepers', name: 'Sanctuary Keepers' },
    { id: 'teens', name: 'Teens' },
    { id: 'sunday-school', name: 'Sunday School' },
    { id: 'protocols', name: 'Protocols' },
]

const LoginCard = ({ login }: { login: any }) => (
    <Card className="bg-card border transition-shadow hover:shadow-md">
        <CardContent className="p-4">
            <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                    <div className="bg-accent p-3 rounded-full">
                        <User className="h-5 w-5 text-muted-foreground" />
                    </div>
                    <div>
                        <p className="font-bold text-lg text-foreground">{login.name}</p>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Mail className="h-3 w-3" />
                            <span>{login.email}</span>
                        </div>
                    </div>
                </div>
                 <AlertDialog>
                    <AlertDialogTrigger asChild>
                        <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive flex-shrink-0 -mt-1">
                            <Trash2 className="h-4 w-4" />
                        </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                            <AlertDialogTitle>Heads Up: Manual Deletion Required</AlertDialogTitle>
                            <AlertDialogDescription>
                                For security reasons, deleting admin users must be done from the official Firebase Console. This action cannot be performed from the app.
                                <br/><br/>
                                You will be redirected to Firebase to complete this action.
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={() => window.open('https://console.firebase.google.com/', '_blank')}>
                                Continue to Firebase
                            </AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
            </div>
             <div className="flex items-center gap-2 flex-wrap pt-3 border-t border-border">
                <Badge variant={login.role === 'superadmin' ? 'default' : 'secondary'} className="gap-1.5 pl-1.5 capitalize">
                    <ShieldCheck className="h-3 w-3" />
                    {login.role}
                </Badge>
                 {login.department && (
                    <Badge variant="outline" className="gap-1.5 pl-1.5 capitalize">
                        <Briefcase className="h-3 w-3" />
                        {login.department}
                    </Badge>
                 )}
            </div>
        </CardContent>
    </Card>
);

export default function LoginsPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();
  const { user: adminUser } = useUser();
  const firestore = useFirestore();

  const loginsQuery = useMemo(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'logins'), orderBy('createdAt', 'desc'));
  }, [firestore]);

  const { data: logins, isLoading, refetch } = useCollection(loginsQuery);
  
  const form = useForm<CreateUserFormValues>({
    resolver: zodResolver(createUserSchema),
    defaultValues: { email: '', password: '', role: 'leader', name: '' },
  });

  const role = form.watch('role');

  const onSubmit = async (values: CreateUserFormValues) => {
    if (!firestore || !adminUser) {
      toast({ variant: 'destructive', title: 'Error', description: 'Database service is not available or you are not authenticated.' });
      return;
    }

    setIsSubmitting(true);
    
    const tempAppName = `temp-user-creation-${Date.now()}`;
    const tempApp = initializeApp(firebaseConfig, tempAppName);
    const tempAuth = getAuth(tempApp);

    try {
      const userCredential = await createUserWithEmailAndPassword(tempAuth, values.email, values.password);
      const user = userCredential.user;

      const loginsColRef = collection(firestore, 'logins');
      await addDoc(loginsColRef, {
        uid: user.uid,
        name: values.name,
        email: user.email,
        role: values.role,
        department: values.role === 'leader' ? values.department : null,
        createdAt: serverTimestamp(),
      });
      
      await logActivity(firestore, {
          type: 'auth',
          action: 'create',
          description: `Admin user ${values.name} (${values.email}) was created.`,
          userId: adminUser.uid,
          details: { role: values.role, department: values.department }
      });

      toast({ title: 'Admin User Created', description: `Successfully created admin user: ${user.email}` });
      form.reset();
      refetch();
    } catch (error: any) {
       let errorMessage = error.message;
        if (error.code === 'auth/email-already-in-use') {
            errorMessage = 'This email address is already in use by another account.';
        }
      toast({ variant: 'destructive', title: 'Creation Failed', description: errorMessage });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      <Card>
        <CardHeader>
          <CardTitle>Create New Admin Login</CardTitle>
          <CardDescription>Create a new user with email and password who can access this admin panel.</CardDescription>
        </CardHeader>
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)}>
                <CardContent className="space-y-6">
                    <FormField
                        control={form.control}
                        name="name"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Full Name</FormLabel>
                            <FormControl>
                                <div className="relative">
                                <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <Input placeholder="e.g. Jane Doe" {...field} className="pl-9" />
                                </div>
                            </FormControl>
                            <FormMessage />
                            </FormItem>
                        )}
                    />
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <FormField
                            control={form.control}
                            name="email"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>Email</FormLabel>
                                <FormControl>
                                    <div className="relative">
                                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                    <Input placeholder="admin@example.com" {...field} className="pl-9" />
                                    </div>
                                </FormControl>
                                <FormMessage />
                                </FormItem>
                            )}
                        />
                         <FormField
                            control={form.control}
                            name="password"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>Password</FormLabel>
                                <FormControl>
                                    <div className="relative">
                                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                    <Input type="password" placeholder="••••••••" {...field} className="pl-9" />
                                    </div>
                                </FormControl>
                                <FormMessage />
                                </FormItem>
                            )}
                        />
                    </div>
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <FormField
                            control={form.control}
                            name="role"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>Role</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select a role" />
                                        </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                        <SelectItem value="superadmin">Super Admin</SelectItem>
                                        <SelectItem value="leader">Department Leader</SelectItem>
                                    </SelectContent>
                                </Select>
                                <FormMessage />
                                </FormItem>
                            )}
                        />
                        {role === 'leader' && (
                             <FormField
                                control={form.control}
                                name="department"
                                render={({ field }) => (
                                    <FormItem>
                                    <FormLabel>Department</FormLabel>
                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                        <FormControl>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select a department" />
                                            </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            {departments.map(dep => (
                                                <SelectItem key={dep.id} value={dep.id}>{dep.name}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                    </FormItem>
                                )}
                            />
                        )}
                    </div>
                </CardContent>
                <CardFooter>
                    <Button type="submit" disabled={isSubmitting}>
                        {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <UserPlus className="mr-2 h-4 w-4" />}
                        Create Admin
                    </Button>
                </CardFooter>
            </form>
        </Form>
      </Card>
      
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Specialized Logins</CardTitle>
            <CardDescription>List of department leaders and other specialized role accounts.</CardDescription>
          </div>
          <Button variant="ghost" size="icon" onClick={refetch} disabled={isLoading}>
            <RefreshCw className={cn("h-5 w-5", isLoading && "animate-spin")} />
          </Button>
        </CardHeader>
        <CardContent>
           {isLoading ? (
                <div className="text-center py-10">
                    <Loader2 className="mx-auto h-6 w-6 animate-spin text-muted-foreground" />
                </div>
            ) : logins && logins.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {logins.map((login) => (
                        <LoginCard key={login.id} login={login} />
                    ))}
                </div>
            ) : (
                 <div className="text-muted-foreground text-center py-10 flex flex-col items-center gap-4">
                    <ShieldCheck className="h-12 w-12" />
                    <p>No specialized logins found. Create one above to get started.</p>
                </div>
            )}
        </CardContent>
      </Card>
    </div>
  );
}
