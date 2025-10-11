
'use client';

import React, { useState, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useAuth, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { collection, addDoc, query, orderBy, deleteDoc, doc } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { Loader2, UserPlus, Mail, Lock, Trash2 } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatDetailedDate } from '@/lib/date-utils';
import { Skeleton } from '@/components/ui/skeleton';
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

const loginSchema = z.object({
  email: z.string().email({ message: 'Please enter a valid email.' }),
  password: z.string().min(6, { message: 'Password must be at least 6 characters.' }),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginsPage() {
  const { toast } = useToast();
  const auth = useAuth();
  const firestore = useFirestore();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loginsQuery = useMemoFirebase(() => {
      if (!firestore) return null;
      return query(collection(firestore, "logins"), orderBy("createdAt", "desc"));
  }, [firestore]);

  const { data: logins, isLoading: isLoadingLogins } = useCollection(loginsQuery);

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = async (values: LoginFormValues) => {
    if (!auth || !firestore) {
      toast({ variant: 'destructive', title: 'Authentication service not available.' });
      return;
    }
    setIsSubmitting(true);
    try {
      // NOTE: This creates a user in Firebase Auth.
      const userCredential = await createUserWithEmailAndPassword(auth, values.email, values.password);

      // Now, save a record in our Firestore `logins` collection
      await addDoc(collection(firestore, "logins"), {
        uid: userCredential.user.uid,
        email: values.email,
        createdAt: new Date(),
      });
      
      toast({ title: 'User Created', description: `Login for ${values.email} has been created and saved.` });
      form.reset();
    } catch (error: any) {
      let errorMessage = "An unknown error occurred.";
      if (error.code === 'auth/email-already-in-use') {
        errorMessage = 'This email address is already in use by another account.';
      } else if (error.message) {
        errorMessage = error.message;
      }
      toast({ variant: 'destructive', title: 'Error creating user', description: errorMessage });
    } finally {
      setIsSubmitting(false);
    }
  };
  
  const handleDeleteLogin = async (loginId: string) => {
    if (!firestore) return;
    try {
        await deleteDoc(doc(firestore, "logins", loginId));
        toast({ title: "Login record deleted" });
    } catch(e: any) {
        toast({ variant: 'destructive', title: "Error deleting record", description: e.message });
    }
    // Note: This only deletes the record from the list, not the actual user from Firebase Auth.
    // To delete the user, you must still go to the Firebase Console.
  }

  return (
    <div className="space-y-8">
      <Card>
        <CardHeader>
          <CardTitle>Create New Admin Login</CardTitle>
          <CardDescription>
            Add a new user who can access this admin dashboard. This will create a user in Firebase Authentication and add them to the list below.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid md:grid-cols-2 gap-4">
                <FormField control={form.control} name="email" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email Address</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input placeholder="new.admin@example.com" {...field} className="pl-9" />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="password" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Password</FormLabel>
                    <FormControl>
                       <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input type="password" placeholder="Min 6 characters" {...field} className="pl-9" />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Creating...</> : <><UserPlus className="mr-2 h-4 w-4" /> Create Login</>}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
            <CardTitle>Saved Admin Logins</CardTitle>
            <CardDescription>
                This is a list of admin logins created through this page. To permanently delete a user, you must do so from the Firebase Console.
            </CardDescription>
        </CardHeader>
        <CardContent>
            {isLoadingLogins ? (
                <div className="space-y-2">
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-full" />
                </div>
            ) : (
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Email</TableHead>
                            <TableHead>Created At</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {logins && logins.length > 0 ? logins.map((login) => (
                           <TableRow key={login.id}>
                                <TableCell className="font-medium">{login.email}</TableCell>
                                <TableCell>{formatDetailedDate(login.createdAt)}</TableCell>
                                <TableCell className="text-right">
                                     <AlertDialog>
                                        <AlertDialogTrigger asChild>
                                            <Button variant="ghost" size="icon">
                                                <Trash2 className="h-4 w-4 text-destructive" />
                                            </Button>
                                        </AlertDialogTrigger>
                                        <AlertDialogContent>
                                            <AlertDialogHeader>
                                                <AlertDialogTitle>Remove {login.email} from this list?</AlertDialogTitle>
                                                <AlertDialogDescription>
                                                    This will only remove the login from this list view. It will NOT delete the user from Firebase Authentication. You must do that from the Firebase Console.
                                                </AlertDialogDescription>
                                            </AlertDialogHeader>
                                            <AlertDialogFooter>
                                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                <AlertDialogAction
                                                    className="bg-destructive hover:bg-destructive/90"
                                                    onClick={() => handleDeleteLogin(login.id)}>
                                                    Remove from list
                                                </AlertDialogAction>
                                            </AlertDialogFooter>
                                        </AlertDialogContent>
                                    </AlertDialog>
                                </TableCell>
                           </TableRow>
                        )) : (
                            <TableRow>
                                <TableCell colSpan={3} className="h-24 text-center">
                                    No saved logins yet. Create one above.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            )}
        </CardContent>
      </Card>
    </div>
  );
}
