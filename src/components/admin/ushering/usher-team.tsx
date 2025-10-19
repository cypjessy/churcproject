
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
            <div className="space-y-4">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
            </div>
        ) : ushers && ushers.length > 0 ? (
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
                        {ushers.map(usher => (
                            <TableRow key={usher.id}>
                                <TableCell className="font-medium">{usher.name}</TableCell>
                                <TableCell className="hidden sm:table-cell">{usher.phone}</TableCell>
                                <TableCell className="hidden md:table-cell capitalize">
                                    <Badge variant={usher.status === 'married' ? 'default' : 'secondary'} className="gap-1.5 pl-1.5">
                                        <Heart className="h-3 w-3" />
                                        {usher.status}
                                    </Badge>
                                </TableCell>
                                <TableCell className="hidden md:table-cell capitalize">
                                     <Badge variant={usher.category === 'adult' ? 'outline' : 'default'} className="gap-1.5 pl-1.5">
                                         <Briefcase className="h-3 w-3" />
                                         {usher.category}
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
                                                <AlertDialogTitle>Remove {usher.name}?</AlertDialogTitle>
                                                <AlertDialogDescription>
                                                    Are you sure you want to remove {usher.name} from the ushering team?
                                                </AlertDialogDescription>
                                            </AlertDialogHeader>
                                            <AlertDialogFooter>
                                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                <AlertDialogAction
                                                    onClick={() => handleDelete(usher.id, usher.name)}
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
