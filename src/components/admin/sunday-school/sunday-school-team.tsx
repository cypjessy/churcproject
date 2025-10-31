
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
import { doc, updateDoc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import type { SundaySchoolMember } from '@/contexts/admin-context';

const MemberCard = ({ member, onDelete }: { member: SundaySchoolMember, onDelete: (id: string, name: string) => void }) => {
    return (
        <Card className="bg-card border transition-shadow hover:shadow-md">
            <CardContent className="p-4">
                <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3 overflow-hidden">
                        <div className="bg-accent p-3 rounded-full shrink-0">
                            <User className="h-5 w-5 text-muted-foreground" />
                        </div>
                        <div className="overflow-hidden">
                            <p className="font-bold text-lg text-foreground truncate">{member.name}</p>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                <Phone className="h-3 w-3 shrink-0" />
                                <span className="truncate">{member.phone}</span>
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
                                <AlertDialogTitle>Remove {member.name}?</AlertDialogTitle>
                                <AlertDialogDescription>
                                    Are you sure you want to remove {member.name} from the department? This will mark them as unassigned, not delete their member record.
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
                 <div className="flex items-center gap-2 flex-wrap pt-3 border-t border-border">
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

export function SundaySchoolTeam() {
  const { members, isLoading, setAddSundaySchoolMemberDialogOpen } = useAdmin();
  const firestore = useFirestore();
  const { toast } = useToast();

  const sundaySchoolMembers = members.filter(m => m.department === 'sunday-school');

  const handleRemove = async (memberId: string, memberName: string) => {
    if (!firestore) return;
    try {
        const memberRef = doc(firestore, 'members', memberId);
        await updateDoc(memberRef, { department: null });
        toast({ title: "Member Removed", description: `${memberName} has been removed from the department.` });
    } catch (error: any) {
        toast({ title: 'Error', description: error.message, variant: 'destructive' });
    }
  };

  return (
    <Card>
        <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex-grow">
                <CardTitle>Sunday School Team</CardTitle>
                <CardDescription>Manage all members of the Sunday School department.</CardDescription>
            </div>
            <Button onClick={() => setAddSundaySchoolMemberDialogOpen(true)} className="w-full sm:w-auto">
                <PlusCircle className="mr-2 h-4 w-4" />
                Add Member
            </Button>
        </CardHeader>
      <CardContent>
        {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-36 w-full" />)}
            </div>
        ) : sundaySchoolMembers && sundaySchoolMembers.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {sundaySchoolMembers.map(member => (
                    <MemberCard key={member.id} member={member as SundaySchoolMember} onDelete={handleRemove} />
                ))}
            </div>
        ) : (
            <div className="text-muted-foreground text-center py-10 flex flex-col items-center gap-4">
                <User className="h-12 w-12" />
                <p>No Sunday School members have been added yet.</p>
                <Button variant="secondary" onClick={() => setAddSundaySchoolMemberDialogOpen(true)}>
                    <PlusCircle className="mr-2 h-4 w-4" /> Add First Member
                </Button>
            </div>
        )}
      </CardContent>
    </Card>
  );
}
