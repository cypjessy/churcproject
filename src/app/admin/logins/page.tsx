
'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useAuth, useFirestore, useCollection } from '@/firebase';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { addDoc, collection, query, orderBy, serverTimestamp, getDocs, where, writeBatch, doc } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Mail, Lock, UserPlus, RefreshCw, Trash2, ShieldCheck, Calendar } from 'lucide-react';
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
} from "@/components/ui/alert-dialog"

const createUserSchema = z.object({
  email: z.string().email({ message: 'Please enter a valid email address.' }),
  password: z.string().min(6, { message: 'Password must be at least 6 characters long.' }),
});

type CreateUserFormValues = z.infer<typeof createUserSchema>;

export default function LoginsPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();
  const auth = useAuth();
  const firestore = useFirestore();

  const loginsQuery = useMemo(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'logins'), orderBy('createdAt', 'desc'));
  }, [firestore]);

  const { data: logins, isLoading, refetch } = useCollection(loginsQuery);
  
  const form = useForm<CreateUserFormValues>({
    resolver: zodResolver(createUserSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (values: CreateUserFormValues) => {
    if (!auth || !firestore) {
      toast({ variant: 'destructive', title: 'Error', description: 'Authentication or database service is not available.' });
      return;
    }

    setIsSubmitting(true);
    try {
      // Create user in Firebase Auth
      const userCredential = await createUserWithEmailAndPassword(auth, values.email, values.password);
      const user = userCredential.user;

      // Add a record to our 'logins' collection
      const loginsColRef = collection(firestore, 'logins');
      await addDoc(loginsColRef, {
        uid: user.uid,
        email: user.email,
        createdAt: serverTimestamp(),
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

  const handleDelete = async (loginId: string, email: string) => {
    toast({ title: "Deletion Not Supported", description: `Please delete "${email}" from the Firebase Authentication console.`, variant: "destructive"});
  };

  return (
    <div className="space-y-8">
      <Card>
        <CardHeader>
          <CardTitle>Create New Admin Login</CardTitle>
          <CardDescription>Create a new user with email and password who can access this admin panel.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={form.handleSubmit(onSubmit)} className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
            <div className="space-y-2">
              <label htmlFor="email">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input id="email" type="email" placeholder="admin@example.com" {...form.register('email')} className="pl-9" />
              </div>
              {form.formState.errors.email && <p className="text-xs text-destructive mt-1">{form.formState.errors.email.message}</p>}
            </div>
            <div className="space-y-2">
              <label htmlFor="password">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input id="password" type="password" placeholder="••••••••" {...form.register('password')} className="pl-9" />
              </div>
              {form.formState.errors.password && <p className="text-xs text-destructive mt-1">{form.formState.errors.password.message}</p>}
            </div>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <UserPlus className="mr-2 h-4 w-4" />}
              Create Admin
            </Button>
          </form>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Admin Logins</CardTitle>
            <CardDescription>List of admin accounts created through this panel.</CardDescription>
          </div>
          <Button variant="ghost" size="icon" onClick={refetch} disabled={isLoading}>
            <RefreshCw className={cn("h-5 w-5", isLoading && "animate-spin")} />
          </Button>
        </CardHeader>
        <CardContent>
           <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Email</TableHead>
                  <TableHead className="hidden sm:table-cell">User ID (UID)</TableHead>
                  <TableHead className="hidden md:table-cell">Date Created</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={4} className="h-24 text-center">
                      <Loader2 className="mx-auto h-6 w-6 animate-spin text-muted-foreground" />
                    </TableCell>
                  </TableRow>
                ) : logins && logins.length > 0 ? (
                  logins.map((login) => (
                    <TableRow key={login.id}>
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2">
                            <ShieldCheck className="h-4 w-4 text-green-500" />
                            <span>{login.email}</span>
                        </div>
                      </TableCell>
                      <TableCell className="hidden sm:table-cell text-muted-foreground font-mono text-xs">{login.uid}</TableCell>
                      <TableCell className="hidden md:table-cell">
                          <div className="flex items-center gap-2">
                             <Calendar className="h-4 w-4 text-muted-foreground" />
                             <span>{formatDetailedDate(login.createdAt)}</span>
                          </div>
                      </TableCell>
                      <TableCell className="text-right">
                         <AlertDialog>
                              <AlertDialogTrigger asChild>
                                  <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive">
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
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={4} className="h-24 text-center">
                      No admin logins found. Create one above to get started.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
