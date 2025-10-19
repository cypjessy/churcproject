
'use client';

import React from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PlusCircle, User, Trash2, Heart, Briefcase, Phone } from 'lucide-react';
import { useAdmin } from '@/contexts/admin-context';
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
import { useFirestore } from '@/firebase';
import { doc, deleteDoc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import type { Usher } from '@/contexts/admin-context';

const MemberCard = ({ member, onDelete }: { member: Usher, onDelete: (id: string, name: string) => void }) => {
    return (
        <Card className="bg-card border transition-shadow hover:shadow-md">
            <CardContent className="p-4">
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                        <div className="bg-accent p-3 rounded-full">
                            <User className="h-5 w-5 text-muted-foreground" />
                        </div>
                        <div>
                            <p className="font-bold text-lg text-foreground">{member.name}</p>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                <Phone className="h-3 w-3" />
                                <span>{member.phone}</span>
                            </div>
                        </div>
                    </div>
                     <AlertDialog>
                        <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive">
                                <Trash2 className="h-4 w-4" />
                            </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                            <AlertDialogHeader>
                                <AlertDialogTitle>Remove {member.name}?</AlertDialogTitle>
                                <AlertDialogDescription>
                                    Are you sure you want to remove {member.name} from the ushering team?
                                </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction
                                    onClick={() => onDelete(member.id, member.name)}
                                    className="bg-destructive hover:bg-destructive/90"
                                >
                                    Remove
                                </AlertDialogAction>
                            </AlertDialogFooter>
                        </AlertDialogContent>
                    </AlertDialog>
                </div>
                 <div className="flex items-center gap-4 pt-3 border-t border-border">
                    <Badge variant={member.status === 'married' ? 'default' : 'secondary'} className="gap-1.5 pl-1.5 capitalize">
                        <Heart className="h-3 w-3" />
                        {member.status}
                    </Badge>
                     <Badge variant={member.category === 'adult' ? 'outline' : 'default'} className="gap-1.5 pl-1.5 capitalize">
                        <Briefcase className="h-3 w-3" />
                        {member.category}
                    </Badge>
                </div>
            </CardContent>
        </Card>
    )
}

export function UsherTeam() {
  const { ushers, isLoading, setAddUsherDialogOpen } = useAdmin();
  const firestore = useFirestore();
  const { toast } = useToast();

  const handleDelete = async (usherId: string, usherName: string) => {
    if (!firestore) return;
    try {
        await deleteDoc(doc(firestore, 'ushers', usherId));
        toast({ title: "Usher Removed", description: `${usherName} has been removed from the department.` });
    } catch (error: any) {
        toast({ title: 'Error', description: error.message, variant: 'destructive' });
    }
  };

  return (
    <Card>
        <CardHeader className="flex flex-row items-center justify-between">
            <div>
                <CardTitle>Ushering Team</CardTitle>
                <CardDescription>Manage all members of the ushering department.</CardDescription>
            </div>
            <Button onClick={() => setAddUsherDialogOpen(true)}>
                <PlusCircle className="mr-2 h-4 w-4" />
                Add Usher
            </Button>
        </CardHeader>
      <CardContent>
        {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-28 w-full" />)}
            </div>
        ) : ushers && ushers.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {ushers.map(usher => (
                    <MemberCard key={usher.id} member={usher} onDelete={handleDelete} />
                ))}
            </div>
        ) : (
            <div className="text-muted-foreground text-center py-10 flex flex-col items-center gap-4">
                <User className="h-12 w-12" />
                <p>No ushers have been added yet.</p>
                <Button variant="secondary" onClick={() => setAddUsherDialogOpen(true)}>
                    <PlusCircle className="mr-2 h-4 w-4" /> Add First Usher
                </Button>
            </div>
        )}
      </CardContent>
    </Card>
  );
}
