
'use client';

import React, { useState, useMemo, useEffect } from 'react';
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
import { Badge } from '@/components/ui/badge';
import { logActivity } from '@/lib/logging';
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
import { CreateLoginDialog } from '@/components/admin/logins/create-login-dialog';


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
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { toast } = useToast();
  const { user: adminUser } = useUser();
  const { logins: allLogins, isLoading } = useAdmin();
  const firestore = useFirestore();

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
  
  const { leaders, gallery, superAdmins } = useMemo(() => {
    if (!allLogins) return { leaders: [], gallery: [], superAdmins: [] };
    return {
        leaders: allLogins.filter(l => l.role === 'leader'),
        gallery: allLogins.filter(l => l.role === 'gallery'),
        superAdmins: allLogins.filter(l => l.role === 'superadmin'),
    };
  }, [allLogins]);

  return (
    <div className="space-y-8">
      <CreateLoginDialog isOpen={isDialogOpen} onOpenChange={setIsDialogOpen} />
      
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Specialized Logins</CardTitle>
            <CardDescription>List of accounts with special administrative roles.</CardDescription>
          </div>
           <Button onClick={() => setIsDialogOpen(true)}>
            <UserPlus className="mr-2 h-4 w-4" />
            Create New Login
          </Button>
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
