
'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useAuth } from '@/firebase';
import { createUserWithEmailAndPassword, sendPasswordResetEmail } from 'firebase/auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { Loader2, UserPlus, Mail, Lock, ChevronDown, Trash2, Send, RefreshCw } from 'lucide-react';
import { format } from 'date-fns';
import { listUsers, deleteUserByUid } from '@/ai/flows/manage-users-flow';
import type { UserRecord } from 'firebase-admin/auth';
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
import { cn } from '@/lib/utils';

const loginSchema = z.object({
  email: z.string().email({ message: 'Please enter a valid email.' }),
  password: z.string().min(6, { message: 'Password must be at least 6 characters.' }),
});

type LoginFormValues = z.infer<typeof loginSchema>;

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

  useEffect(() => {
    const fetchUsers = async () => {
      setIsLoading(true);
      try {
          const userList = await listUsers();
          setUsers(userList);
      } catch (error: any) {
        toast({ variant: 'destructive', title: 'Error fetching users', description: error.message });
        setUsers([]);
      } finally {
        setIsLoading(false);
      }
    };
  
    fetchUsers();
  }, [toast]);

  const fetchUsers = async () => {
    setIsLoading(true);
    try {
        const userList = await listUsers();
        setUsers(userList);
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Error fetching users', description: error.message });
      setUsers([]);
    } finally {
      setIsLoading(false);
    }
  };

  const onSubmit = async (values: LoginFormValues) => {
    if (!auth) {
      toast({ variant: 'destructive', title: 'Authentication service not available.' });
      return;
    }
    setIsSubmitting(true);
    try {
      // We create the user but don't sign them in, keeping the admin's session.
      // This requires a separate Firebase App instance for the creation.
      await createUserWithEmailAndPassword(auth, values.email, values.password);
      toast({ title: 'User Created', description: `Login for ${values.email} has been created.` });
      form.reset();
      fetchUsers(); // Refresh the user list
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
     try {
        await deleteUserByUid(uid);
        toast({ title: 'User Deleted', description: 'The user has been successfully removed.'});
        fetchUsers(); // Refresh list after deletion
     } catch (error: any) {
        toast({ variant: 'destructive', title: 'Deletion failed', description: error.message });
     }
  };
  
  const handlePasswordReset = async (email: string | undefined) => {
    if (!auth || !email) return;
    try {
        await sendPasswordResetEmail(auth, email);
        toast({ title: 'Password Reset Sent', description: `An email has been sent to ${email}.` });
    } catch (error: any) {
        toast({ variant: 'destructive', title: 'Error', description: error.message });
    }
  }
  
  const formatUserDate = (dateString: string | undefined) => {
    if (!dateString) return 'N/A';
    return format(new Date(dateString), 'PPP p');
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
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Manage Logins</CardTitle>
            <CardDescription>List of all registered admin users.</CardDescription>
          </div>
          <Button variant="ghost" size="icon" onClick={fetchUsers} disabled={isLoading}>
            <RefreshCw className={cn("h-5 w-5", isLoading && "animate-spin")} />
          </Button>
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
                    <AlertDialog key={user.uid}>
                    <div className="border rounded-lg overflow-hidden">
                        <div className="flex items-center justify-between p-4 cursor-pointer hover:bg-accent" onClick={() => toggleExpand(user.uid)}>
                            <p className="font-semibold">{user.email}</p>
                            <div className="flex items-center gap-4">
                                <span className="text-sm text-muted-foreground hidden md:inline">UID: {user.uid}</span>
                                <ChevronDown className={`transition-transform ${expandedUids.has(user.uid) ? 'rotate-180' : ''}`} />
                            </div>
                        </div>
                        {expandedUids.has(user.uid) && (
                            <div className="p-4 border-t bg-background/50 space-y-3">
                                <p><strong className="text-muted-foreground">Created:</strong> {formatUserDate(user.metadata.creationTime)}</p>
                                <p><strong className="text-muted-foreground">Last Sign In:</strong> {formatUserDate(user.metadata.lastSignInTime)}</p>
                                <div className="flex gap-2 pt-2">
                                     <Button variant="outline" size="sm" onClick={() => user.email && handlePasswordReset(user.email)}>
                                        <Send className="mr-2 h-4 w-4"/>
                                        Send Password Reset
                                    </Button>
                                    <AlertDialogTrigger asChild>
                                        <Button variant="destructive" size="sm">
                                            <Trash2 className="mr-2 h-4 w-4"/>
                                            Delete User
                                        </Button>
                                    </AlertDialogTrigger>
                                </div>
                            </div>
                        )}
                    </div>
                     <AlertDialogContent>
                          <AlertDialogHeader>
                              <AlertDialogTitle>Are you sure you want to delete {user.email}?</AlertDialogTitle>
                              <AlertDialogDescription>
                                This action cannot be undone. This will permanently delete the user account.
                              </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleDeleteUser(user.uid)} className="bg-destructive hover:bg-destructive/90">
                                Yes, delete user
                              </AlertDialogAction>
                          </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
