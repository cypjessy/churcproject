
'use client';

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { MoreHorizontal, CheckCircle } from 'lucide-react';
import { useFirestore } from '@/firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';

interface VisitActionsProps {
  visitId: string;
  isRead: boolean;
}

export function VisitActions({ visitId, isRead }: VisitActionsProps) {
  const firestore = useFirestore();
  const { toast } = useToast();

  const handleMarkAsRead = async () => {
    if (!firestore) return;

    const visitRef = doc(firestore, 'visits', visitId);
    try {
      await updateDoc(visitRef, { read: true });
      toast({
        title: 'Visit Updated',
        description: `Visit has been marked as read.`,
      });
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Update Failed',
        description: error.message || 'Could not update the visit status.',
      });
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="h-8 w-8 p-0">
          <span className="sr-only">Open menu</span>
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>Actions</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={handleMarkAsRead}
          disabled={isRead}
        >
          <CheckCircle className="mr-2 h-4 w-4 text-green-500" />
          Mark as Read
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
