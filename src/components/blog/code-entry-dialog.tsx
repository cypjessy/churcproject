
"use client";

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { KeyRound, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface CodeEntryDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onCorrectCode: () => void;
}

const SPECIAL_CODE = '555333';

export function CodeEntryDialog({ isOpen, onOpenChange, onCorrectCode }: CodeEntryDialogProps) {
  const [code, setCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleVerify = () => {
    setIsLoading(true);

    // Simulate verification
    setTimeout(() => {
      if (code === SPECIAL_CODE) {
        toast({ title: 'Access Granted', description: 'Edit mode enabled.' });
        onCorrectCode();
        onOpenChange(false); // Close dialog on success
      } else {
        toast({
          variant: 'destructive',
          title: 'Access Denied',
          description: 'The code you entered is incorrect.',
        });
      }
      setIsLoading(false);
      setCode(''); // Clear input after attempt
    }, 500);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Enter Access Code</DialogTitle>
          <DialogDescription>
            Please enter the special code to enable page editing.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4">
          <div className="relative">
            <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              id="access-code"
              placeholder="••••••••••••"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="pl-9"
              onKeyDown={(e) => e.key === 'Enter' && handleVerify()}
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={handleVerify} disabled={isLoading}>
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Verifying...
              </>
            ) : (
              'Unlock'
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
