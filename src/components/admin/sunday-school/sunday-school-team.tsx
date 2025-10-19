
'use client';

import React from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PlusCircle, User, Trash2, Heart, Briefcase } from 'lucide-react';
import { useAdmin } from '@/contexts/admin-context';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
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

export function SundaySchoolTeam() {
  const { sundaySchoolMembers, isLoading, setAddSundaySchoolMemberDialogOpen } = useAdmin();
  const firestore = useFirestore();
  const { toast } = useToast();

  const handleDelete = async (memberId: string, memberName: string) => {
    if (!firestore) return;
    try {
        await deleteDoc(doc(firestore, 'sundaySchoolMembers', memberId));
        toast({ title: "Member Removed", description: `${memberName} has been removed from the department.` });
    } catch (error: any) {
        toast({ title: 'Error', description: error.message, variant: 'destructive' });
    }
  };

  return (
    <Card>
        <CardHeader className="flex flex-row items-center justify-between">
            <div>
                <CardTitle>Sunday School Team</CardTitle>
                <CardDescription>Manage all members of the Sunday School department.</CardDescription>
            </div>
            <Button onClick={() => setAddSundaySchoolMemberDialogOpen(true)}>
                <PlusCircle className="mr-2 h-4 w-4" />
                Add Member
            </Button>
        </CardHeader>
      <CardContent>
        {isLoading ? (
            <div className="space-y-4">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
            </div>
        ) : sundaySchoolMembers && sundaySchoolMembers.length > 0 ? (
            <div className="border rounded-lg">
                 <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Name</TableHead>
                            <TableHead className="hidden sm:table-cell">Phone</TableHead>
                            <TableHead className="hidden md:table-cell">Status</TableHead>
                            <TableHead className="hidden md:table-cell">Category</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {sundaySchoolMembers.map(member => (
                            <TableRow key={member.id}>
                                <TableCell className="font-medium">{member.name}</TableCell>
                                <TableCell className="hidden sm:table-cell">{member.phone}</TableCell>
                                <TableCell className="hidden md:table-cell capitalize">
                                    <Badge variant={member.status === 'married' ? 'default' : 'secondary'} className="gap-1.5 pl-1.5">
                                        <Heart className="h-3 w-3" />
                                        {member.status}
                                    </Badge>
                                </TableCell>
                                <TableCell className="hidden md:table-cell capitalize">
                                     <Badge variant={member.category === 'adult' ? 'outline' : 'default'} className="gap-1.5 pl-1.5">
                                         <Briefcase className="h-3 w-3" />
                                         {member.category}
                                     </Badge>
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
                                                <AlertDialogTitle>Remove {member.name}?</AlertDialogTitle>
                                                <AlertDialogDescription>
                                                    Are you sure you want to remove {member.name} from the department?
                                                </AlertDialogDescription>
                                            </AlertDialogHeader>
                                            <AlertDialogFooter>
                                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                <AlertDialogAction
                                                    onClick={() => handleDelete(member.id, member.name)}
                                                    className="bg-destructive hover:bg-destructive/90"
                                                >
                                                    Remove
                                                </AlertDialogAction>
                                            </AlertDialogFooter>
                                        </AlertDialogContent>
                                    </AlertDialog>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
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
