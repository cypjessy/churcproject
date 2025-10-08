
'use client';

import { useState } from 'react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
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
import { Button } from '@/components/ui/button';
import { MoreHorizontal, Archive, Trash2, Loader2, ListX } from 'lucide-react';
import { useFirestore } from '@/firebase';
import { doc, updateDoc, writeBatch, collection } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';

interface ChatActionsProps {
  chatIds: string[];
  isDeleteAll?: boolean;
}

export function ChatActions({ chatIds, isDeleteAll = false }: ChatActionsProps) {
  const firestore = useFirestore();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const handleArchive = async () => {
    if (!firestore) return;
    setIsLoading(true);

    const batch = writeBatch(firestore);
    chatIds.forEach(id => {
      const chatRef = doc(firestore, 'chats', id);
      batch.update(chatRef, { archived: true });
    });
    
    try {
      await batch.commit();
      toast({
        title: 'Chat Archived',
        description: 'The conversation has been moved to the archive.',
      });
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Archive Failed',
        description: error.message,
      });
    } finally {
        setIsLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!firestore) return;
    setIsLoading(true);

    const batch = writeBatch(firestore);
    chatIds.forEach(id => {
        const chatRef = doc(firestore, 'chats', id);
        batch.delete(chatRef);
        // Note: Subcollections (messages) are not deleted automatically with this client-side approach.
        // A Cloud Function would be needed for full cleanup.
    });

    try {
      await batch.commit();
      toast({
        title: chatIds.length > 1 ? 'Chats Deleted' : 'Chat Deleted',
        description: 'The conversation(s) have been permanently removed.',
      });
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Delete Failed',
        description: error.message,
      });
    } finally {
        setIsLoading(false);
    }
  };


  if (isDeleteAll) {
    if (chatIds.length === 0) return null;
    
    return (
        <AlertDialog>
            <AlertDialogTrigger asChild>
                <Button variant="destructive" size="sm">
                    <ListX className="mr-2 h-4 w-4" />
                    Delete All
                </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Delete All Conversations?</AlertDialogTitle>
                    <AlertDialogDescription>
                        This will permanently delete all {chatIds.length} conversations. This action cannot be undone.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleDelete} className="bg-destructive hover:bg-destructive/90">
                        {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Yes, Delete All'}
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    )
  }

  return (
    <AlertDialog>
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
          <DropdownMenuItem onClick={handleArchive}>
            <Archive className="mr-2 h-4 w-4" />
            <span>Archive</span>
          </DropdownMenuItem>
          <AlertDialogTrigger asChild>
            <DropdownMenuItem className="text-red-500 focus:text-red-600">
              <Trash2 className="mr-2 h-4 w-4" />
              <span>Delete</span>
            </DropdownMenuItem>
          </AlertDialogTrigger>
        </DropdownMenuContent>
      </DropdownMenu>

       <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete this conversation.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive hover:bg-destructive/90">
                {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Yes, delete'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
    </AlertDialog>
  );
}
