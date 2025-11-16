
'use client';

import React, { useState, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useFirestore, useUser } from '@/firebase';
import { useAdmin } from '@/contexts/admin-context';
import { getAuth, createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { initializeApp } from 'firebase/app';
import { firebaseConfig } from '@/firebase/config';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { Loader2, UserPlus, Mail, Lock } from 'lucide-react';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { logActivity } from '@/lib/logging';
import { Input } from '@/components/ui/input';
import CreatableSelect from 'react-select/creatable';

const createLoginSchema = z.object({
  name: z.string().min(1, 'Name is required.'),
  email: z.string().email('Please enter a valid email address.'),
  password: z.string().min(6, 'Password must be at least 6 characters.'),
  role: z.enum(['superadmin', 'leader', 'gallery'], { required_error: 'Role is required.' }),
  department: z.string().optional(),
}).refine(data => data.role !== 'leader' || !!data.department, {
    message: "Department is required for leaders.",
    path: ["department"],
}).refine(data => data.role !== 'gallery' || data.department === 'gallery', {
    message: "Department must be 'Gallery' for the Gallery role.",
    path: ["department"],
});

type CreateLoginFormValues = z.infer<typeof createLoginSchema>;

const departments = [
    { id: 'ushering', name: 'Ushering' },
    { id: 'security', name: 'Security' },
    { id: 'choir', name: 'Choir' },
    { id: 'sanctuary-keepers', name: 'Sanctuary Keepers' },
    { id: 'teens', name: 'Teens' },
    { id: 'youth', name: 'Youth' },
    { id: 'sunday-school', name: 'Sunday School' },
    { id: 'protocols', name: 'Protocols' },
    { id: 'gallery', name: 'Gallery' },
];

interface CreateLoginDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreateLoginDialog({ isOpen, onOpenChange }: CreateLoginDialogProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();
  const { user: adminUser, members, logins: allLogins } = useAdmin();
  const firestore = useFirestore();

  const form = useForm<CreateLoginFormValues>({
    resolver: zodResolver(createLoginSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      role: 'leader',
      department: undefined,
    },
  });

  const role = form.watch('role');

  const memberOptions = useMemo(() => {
    if (!members || !allLogins) return [];
    const loginEmails = new Set(allLogins.map(l => l.email));
    return members
        .filter(member => member.email && !loginEmails.has(member.email))
        .map(member => ({
            value: member.name,
            label: member.name,
            email: member.email,
        }));
  }, [members, allLogins]);

  const handleMemberSelect = (option: any) => {
    if (option) {
        form.setValue('name', option.value);
        if (option.email) {
            form.setValue('email', option.email);
        }
    } else {
        form.setValue('name', '');
        form.setValue('email', '');
    }
  };

  const handleClose = () => {
    form.reset({
      name: '',
      email: '',
      password: '',
      role: 'leader',
      department: undefined,
    });
    onOpenChange(false);
  };

  const onSubmit = async (values: CreateLoginFormValues) => {
    if (!firestore || !adminUser) {
      toast({ variant: 'destructive', title: 'Error', description: 'Required services are not available.' });
      return;
    }

    setIsSubmitting(true);
    
    const tempAppName = `temp-user-creation-${Date.now()}`;
    const tempApp = initializeApp(firebaseConfig, tempAppName);
    const tempAuth = getAuth(tempApp);

    try {
      const userCredential = await createUserWithEmailAndPassword(tempAuth, values.email, values.password);
      const user = userCredential.user;
      await updateProfile(user, { displayName: values.name });

      await addDoc(collection(firestore, 'logins'), {
        uid: user.uid,
        name: values.name,
        email: user.email,
        role: values.role,
        department: values.role === 'leader' || values.role === 'gallery' ? values.department : null,
        createdAt: serverTimestamp(),
      });
      
      await logActivity(firestore, {
          type: 'auth',
          action: 'create',
          description: `Admin login for ${values.name} (${values.email}) was created.`,
          userId: adminUser.uid,
          details: { role: values.role, department: values.department || null }
      });

      toast({ 
        title: 'Admin Login Created', 
        description: `Login created for ${user.email}.`,
      });

      handleClose();
    } catch (error: any) {
       let errorMessage = error.message;
        if (error.code === 'auth/email-already-in-use') {
            errorMessage = 'This email address is already in use by another account in Firebase Authentication.';
        }
      toast({ variant: 'destructive', title: 'Creation Failed', description: errorMessage, duration: 10000 });
    } finally {
      setIsSubmitting(false);
    }
  };

  const reactSelectStyles = {
    control: (provided: any) => ({ ...provided, background: 'hsl(var(--input))', borderColor: 'hsl(var(--border))' }),
    menu: (provided: any) => ({...provided, background: 'hsl(var(--popover))', borderColor: 'hsl(var(--border))'}),
    option: (provided: any, state: any) => ({
      ...provided,
      background: state.isFocused ? 'hsl(var(--accent))' : 'hsl(var(--popover))',
      color: 'hsl(var(--popover-foreground))',
    }),
    singleValue: (provided: any) => ({...provided, color: 'hsl(var(--foreground))'}),
    input: (provided: any) => ({ ...provided, color: 'hsl(var(--foreground))' }),
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create New Admin Login</DialogTitle>
          <DialogDescription>Create a specialized login with a specific role.</DialogDescription>
        </DialogHeader>
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)}>
                <div className="space-y-6 py-4">
                     <FormField
                        control={form.control}
                        name="name"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Full Name</FormLabel>
                                <FormControl>
                                    <CreatableSelect
                                        isClearable
                                        options={memberOptions}
                                        onChange={(option) => handleMemberSelect(option)}
                                        onCreateOption={(inputValue) => form.setValue('name', inputValue)}
                                        value={field.value ? { value: field.value, label: field.value } : null}
                                        styles={reactSelectStyles}
                                        placeholder="Type name or select existing member..."
                                    />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                     <FormField
                        control={form.control}
                        name="email"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Email Address</FormLabel>
                            <FormControl>
                                <div className="relative">
                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <Input type="email" placeholder="user@example.com" {...field} className="pl-9" />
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
                                <Input type="password" placeholder="Min. 6 characters" {...field} className="pl-9" />
                                </div>
                            </FormControl>
                            <FormMessage />
                            </FormItem>
                        )}
                    />
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <FormField
                            control={form.control}
                            name="role"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>Role</FormLabel>
                                <Select 
                                    onValueChange={(value) => {
                                        field.onChange(value);
                                        if (value === 'gallery') {
                                            form.setValue('department', 'gallery');
                                        } else if (form.getValues('department') === 'gallery') {
                                            form.setValue('department', undefined);
                                        }
                                    }} 
                                    value={field.value}
                                >
                                    <FormControl>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select a role" />
                                        </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                        <SelectItem value="superadmin">Super Admin</SelectItem>
                                        <SelectItem value="leader">Department Leader</SelectItem>
                                        <SelectItem value="gallery">Gallery Manager</SelectItem>
                                    </SelectContent>
                                </Select>
                                <FormMessage />
                                </FormItem>
                            )}
                        />
                        {(role === 'leader' || role === 'gallery') && (
                             <FormField
                                control={form.control}
                                name="department"
                                render={({ field }) => (
                                    <FormItem>
                                    <FormLabel>Department</FormLabel>
                                    <Select onValueChange={field.onChange} value={field.value} disabled={role === 'gallery'}>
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
                </div>
                <DialogFooter>
                    <Button variant="outline" type="button" onClick={handleClose}>Cancel</Button>
                    <Button type="submit" disabled={isSubmitting}>
                        {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <UserPlus className="mr-2 h-4 w-4" />}
                        Create Admin Login
                    </Button>
                </DialogFooter>
            </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
