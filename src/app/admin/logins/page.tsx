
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
import { addDoc, collection, serverTimestamp, getDocs, where, deleteDoc, doc } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Loader2, UserPlus, ShieldCheck, Briefcase, User, Mail, Lock, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { logActivity } from '@/lib/logging';
import { Input } from '@/components/ui/input';
import CreatableSelect from 'react-select/creatable';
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";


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

const LoginCard = ({ login, onDelete }: { login: any, onDelete: (loginId: string, name: string) => void }) => (
    <Card className="bg-card border transition-shadow hover:shadow-md">
        <CardContent className="p-4">
            <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3 overflow-hidden">
                    <div className="bg-accent p-3 rounded-full shrink-0">
                        <User className="h-5 w-5 text-muted-foreground" />
                    </div>
                    <div className="overflow-hidden">
                        <p className="font-bold text-lg text-foreground truncate">{login.name}</p>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Mail className="h-3 w-3" />
                            <span className="truncate">{login.email}</span>
                        </div>
                    </div>
                </div>
                 <AlertDialog>
                    <AlertDialogTrigger asChild>
                        <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive shrink-0">
                            <Trash2 className="h-4 w-4" />
                        </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                            <AlertDialogTitle>Delete Login for {login.name}?</AlertDialogTitle>
                            <AlertDialogDescription>
                                This will revoke their admin privileges. It will NOT delete their main member record. This action cannot be undone.
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                                onClick={() => onDelete(login.id, login.name)}
                                className="bg-destructive hover:bg-destructive/90"
                            >
                                Delete Login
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

const LoginsGrid = ({ logins, onDelete }: { logins: any[], onDelete: (id: string, name: string) => void }) => {
    if (logins.length === 0) {
        return (
            <div className="text-muted-foreground text-center py-10 flex flex-col items-center gap-4">
                <ShieldCheck className="h-12 w-12" />
                <p>No logins found for this role.</p>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {logins.map((login: any) => (
                <LoginCard key={login.id} login={login} onDelete={onDelete} />
            ))}
        </div>
    );
}

export default function LoginsPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();
  const { user: adminUser, members, logins: allLogins, isDataLoading: isLoading } = useAdmin();
  const firestore = useFirestore();
  
  const form = useForm<CreateLoginFormValues>({
    resolver: zodResolver(createLoginSchema),
    defaultValues: { role: 'leader' },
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
    form.setValue('name', option.value);
    if (option.email) {
      form.setValue('email', option.email);
    }
  };
  
  const handleDeleteLogin = async (loginId: string, name: string) => {
    if (!firestore || !adminUser) return;
    try {
        await deleteDoc(doc(firestore, 'logins', loginId));
        await logActivity(firestore, {
            type: 'auth',
            action: 'delete',
            description: `Admin login for ${name} was deleted.`,
            userId: adminUser.uid,
            details: { deletedLoginId: loginId }
        });
        toast({ title: "Login Deleted", description: `The admin login for ${name} has been revoked.`});
    } catch (e: any) {
        toast({ variant: "destructive", title: "Deletion Failed", description: e.message });
    }
  }


  const onSubmit = async (values: CreateLoginFormValues) => {
    if (!firestore || !adminUser) {
      toast({ variant: 'destructive', title: 'Error', description: 'Required services are not available.' });
      return;
    }

    setIsSubmitting(true);
    
    // Use a separate Firebase app instance to create the user to avoid logging out the current admin
    const tempAppName = `temp-user-creation-${Date.now()}`;
    const tempApp = initializeApp(firebaseConfig, tempAppName);
    const tempAuth = getAuth(tempApp);

    try {
      const userCredential = await createUserWithEmailAndPassword(tempAuth, values.email, values.password);
      const user = userCredential.user;

      await updateProfile(user, { displayName: values.name });

      const loginsColRef = collection(firestore, 'logins');
      await addDoc(loginsColRef, {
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
          details: { role: values.role, department: values.department }
      });

      toast({ 
        title: 'Admin Login Created', 
        description: `Login created for ${user.email}.`,
      });

      form.reset({ role: 'leader', password: '', email: '', name: '' });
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
  
  const { leaders, gallery, superAdmins } = useMemo(() => {
    if (!allLogins) return { leaders: [], gallery: [], superAdmins: [] };
    return {
        leaders: allLogins.filter(l => l.role === 'leader'),
        gallery: allLogins.filter(l => l.role === 'gallery'),
        superAdmins: allLogins.filter(l => l.role === 'superadmin'),
    };
  }, [allLogins]);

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
    <div className="space-y-8">
      <Card>
        <CardHeader>
          <CardTitle>Create New Admin Login</CardTitle>
          <CardDescription>Create a specialized login with a specific role.</CardDescription>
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
                                    <CreatableSelect
                                        isClearable
                                        options={memberOptions}
                                        onChange={(option) => handleMemberSelect(option)}
                                        onCreateOption={(inputValue) => form.setValue('name', inputValue)}
                                        value={memberOptions.find(o => o.value === field.value)}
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
                                    defaultValue={field.value}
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
                </CardContent>
                <CardFooter>
                    <Button type="submit" disabled={isSubmitting}>
                        {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <UserPlus className="mr-2 h-4 w-4" />}
                        Create Admin Login
                    </Button>
                </CardFooter>
            </form>
        </Form>
      </Card>
      
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Specialized Logins</CardTitle>
            <CardDescription>List of accounts with special administrative roles.</CardDescription>
          </div>
        </CardHeader>
        <CardContent>
            {isLoading ? (
                <div className="text-center py-10">
                    <Loader2 className="mx-auto h-6 w-6 animate-spin text-muted-foreground" />
                </div>
            ) : (
                <Tabs defaultValue="leaders">
                    <TabsList className="grid w-full grid-cols-3">
                        <TabsTrigger value="leaders">Department Leaders ({leaders.length})</TabsTrigger>
                        <TabsTrigger value="gallery">Gallery Managers ({gallery.length})</TabsTrigger>
                        <TabsTrigger value="superadmins">Super Admins ({superAdmins.length})</TabsTrigger>
                    </TabsList>
                    <TabsContent value="leaders" className="pt-4">
                        <LoginsGrid logins={leaders} onDelete={handleDeleteLogin} />
                    </TabsContent>
                    <TabsContent value="gallery" className="pt-4">
                        <LoginsGrid logins={gallery} onDelete={handleDeleteLogin} />
                    </TabsContent>
                    <TabsContent value="superadmins" className="pt-4">
                        <LoginsGrid logins={superAdmins} onDelete={handleDeleteLogin} />
                    </TabsContent>
                </Tabs>
            )}
        </CardContent>
      </Card>
    </div>
  );
}
