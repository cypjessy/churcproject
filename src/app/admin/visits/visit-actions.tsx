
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
import { MoreHorizontal, CheckCircle, XCircle } from 'lucide-react';
import { useFirestore, useUser } from '@/firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { logActivity } from '@/lib/logging';

interface VisitActionsProps {
  visitId: string;
  isRead: boolean;
  currentStatus: 'planned' | 'completed' | 'cancelled';
}

export function VisitActions({ visitId, isRead, currentStatus }: VisitActionsProps) {
  const firestore = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();

  const handleUpdateStatus = async (newStatus: 'completed' | 'cancelled' | 'read') => {
    if (!firestore || !user) return;

    const visitRef = doc(firestore, 'visits', visitId);
    try {
      let updateData: { status?: string; read?: boolean } = {};
      let successMessage = '';
      let logDescription = '';

      if (newStatus === 'read') {
        updateData.read = true;
        successMessage = 'Visit has been marked as read.';
        logDescription = `Visit ${visitId} was marked as read.`;
      } else {
        updateData.status = newStatus;
        successMessage = `Visit has been marked as ${newStatus}.`;
        logDescription = `Visit ${visitId} status updated to ${newStatus}.`;
      }
      
      await updateDoc(visitRef, updateData);
      
      await logActivity(firestore, {
        type: 'visit',
        action: 'update',
        description: logDescription,
        userId: user.uid,
        details: { visitId, updateData }
      });

      toast({
        title: 'Visit Updated',
        description: successMessage,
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
          onClick={() => handleUpdateStatus('read')}
          disabled={isRead}
        >
          <CheckCircle className="mr-2 h-4 w-4 text-blue-500" />
          Mark as Read
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={() => handleUpdateStatus('completed')}
          disabled={currentStatus === 'completed'}
        >
          <CheckCircle className="mr-2 h-4 w-4 text-green-500" />
          Mark as Completed
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => handleUpdateStatus('cancelled')}
          disabled={currentStatus === 'cancelled'}
        >
          <XCircle className="mr-2 h-4 w-4 text-red-500" />
          Cancel Visit
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
