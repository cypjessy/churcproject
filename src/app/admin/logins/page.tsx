
'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useFirestore, useAuth } from '@/firebase';
import { collection, addDoc, serverTimestamp, getDocs, doc, deleteDoc, updateDoc } from 'firebase/firestore';
import { createUserWithEmailAndPassword, getAuth, deleteUser as deleteFirebaseAuthUser, updateEmail, sendPasswordResetEmail } from 'firebase/auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { Loader2, UserPlus, Mail, Lock, ChevronDown, Trash2, Edit, Send } from 'lucide-react';
import { format } from 'date-fns';

const loginSchema = z.object({
  email: z.string().email({ message: 'Please enter a valid email.' }),
  password: z.string().min(6, { message: 'Password must be at least 6 characters.' }),
});

type LoginFormValues = z.infer<typeof loginSchema>;

type UserRecord = {
  uid: string;
  email: string | null;
  creationTime: string | null;
  lastSignInTime: string | null;
};

export default function LoginsPage() {
  const { toast } = useToast();
  const auth = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [expandedUids, setExpandedUids] = useState<Set<string>>(new Set());

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const fetchUsers = async () => {
    setIsLoading(true);
    try {
        // This is a placeholder. In a real app, you'd use a Cloud Function to list users.
        // For now, we'll just add the current logged in user if they exist.
        if (auth?.currentUser) {
            const { uid, email, metadata } = auth.currentUser;
            const creationTime = metadata.creationTime ? format(new Date(metadata.creationTime), 'PPP p') : 'N/A';
            const lastSignInTime = metadata.lastSignInTime ? format(new Date(metadata.lastSignInTime), 'PPP p') : 'N/A';
            setUsers([{ uid, email, creationTime, lastSignInTime }]);
        } else {
            setUsers([]);
        }
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Error fetching users', description: error.message });
    }
    setIsLoading(false);
  };

  useEffect(() => {
    fetchUsers();
  }, [auth]);

  const onSubmit = async (values: LoginFormValues) => {
    if (!auth) {
      toast({ variant: 'destructive', title: 'Authentication service not available.' });
      return;
    }
    setIsSubmitting(true);
    try {
      await createUserWithEmailAndPassword(auth, values.email, values.password);
      toast({ title: 'User Created', description: `Login for ${values.email} has been created.` });
      form.reset();
      fetchUsers();
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Error creating user', description: error.message });
    } finally {
      setIsSubmitting(false);
    }
  };
  
  const toggleExpand = (uid: string) => {
    setExpandedUids(prev => {
        const newSet = new Set(prev);
        if (newSet.has(uid)) {
            newSet.delete(uid);
        } else {
            newSet.add(uid);
        }
        return newSet;
    });
  };

  const handleDeleteUser = async (uid: string) => {
     toast({ variant: 'destructive', title: 'Not Implemented', description: 'User deletion must be handled via a secure backend function.' });
  };
  
  const handlePasswordReset = async (email: string) => {
    if (!auth || !email) return;
    try {
        await sendPasswordResetEmail(auth, email);
        toast({ title: 'Password Reset Sent', description: `An email has been sent to ${email}.` });
    } catch (error: any) {
        toast({ variant: 'destructive', title: 'Error', description: error.message });
    }
  }

  return (
    <div className="space-y-8">
      <Card>
        <CardHeader>
          <CardTitle>Create New Admin Login</CardTitle>
          <CardDescription>Add a new user who can access this admin dashboard.</CardDescription>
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
          <CardTitle>Manage Logins</CardTitle>
          <CardDescription>List of all registered admin users.</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center items-center h-24">
              <Loader2 className="h-8 w-8 animate-spin" />
            </div>
          ) : users.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">No admin users found.</p>
          ) : (
            <div className="space-y-2">
                {users.map((user) => (
                    <div key={user.uid} className="border rounded-lg overflow-hidden">
                        <div className="flex items-center justify-between p-4 cursor-pointer hover:bg-accent" onClick={() => toggleExpand(user.uid)}>
                            <p className="font-semibold">{user.email}</p>
                            <div className="flex items-center gap-4">
                                <span className="text-sm text-muted-foreground hidden md:inline">UID: {user.uid}</span>
                                <ChevronDown className={`transition-transform ${expandedUids.has(user.uid) ? 'rotate-180' : ''}`} />
                            </div>
                        </div>
                        {expandedUids.has(user.uid) && (
                            <div className="p-4 border-t bg-background/50 space-y-3">
                                <p><strong className="text-muted-foreground">Created:</strong> {user.creationTime}</p>
                                <p><strong className="text-muted-foreground">Last Sign In:</strong> {user.lastSignInTime}</p>
                                <div className="flex gap-2 pt-2">
                                     <Button variant="outline" size="sm" onClick={() => user.email && handlePasswordReset(user.email)}>
                                        <Send className="mr-2 h-4 w-4"/>
                                        Send Password Reset
                                    </Button>
                                    <Button variant="destructive" size="sm" onClick={() => handleDeleteUser(user.uid)}>
                                        <Trash2 className="mr-2 h-4 w-4"/>
                                        Delete User
                                    </Button>
                                </div>
                            </div>
                        )}
                    </div>
                ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
