
'use client';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Copy } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface GivingModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

// TODO: Replace with actual payment details
const PAYBILL_NUMBER = '000000';
const ACCOUNT_NUMBER = '123456789';

export function GivingModal({ open, onOpenChange }: GivingModalProps) {
  const { toast } = useToast();

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: 'Copied to clipboard!',
      description: `${text} has been copied.`,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Ways to Give</DialogTitle>
          <DialogDescription>
            Your generous gift helps us continue our mission. Here’s how you can give via M-Pesa.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="space-y-2">
            <h4 className="font-semibold">M-Pesa Paybill</h4>
            <ol className="list-decimal list-inside space-y-1 text-sm text-muted-foreground">
                <li>Go to M-PESA on your phone</li>
                <li>Select Lipa na M-PESA option</li>
                <li>Select Pay Bill option</li>
                <li>Enter Business no. <strong>{PAYBILL_NUMBER}</strong></li>
                <li>Enter Account no. <strong>{ACCOUNT_NUMBER}</strong></li>
                <li>Enter the amount you wish to give</li>
                <li>Enter your M-PESA PIN and Send</li>
            </ol>
          </div>
          <div className="flex items-center space-x-2">
            <div className="grid flex-1 gap-2">
                <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-muted-foreground">Paybill:</span>
                    <span className="font-mono text-lg">{PAYBILL_NUMBER}</span>
                </div>
            </div>
            <Button variant="outline" size="icon" onClick={() => handleCopy(PAYBILL_NUMBER)}>
              <Copy className="h-4 w-4" />
            </Button>
          </div>
          <div className="flex items-center space-x-2">
            <div className="grid flex-1 gap-2">
                <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-muted-foreground">Account:</span>
                    <span className="font-mono text-lg">{ACCOUNT_NUMBER}</span>
                </div>
            </div>
            <Button variant="outline" size="icon" onClick={() => handleCopy(ACCOUNT_NUMBER)}>
              <Copy className="h-4 w-4" />
            </Button>
          </div>
        </div>
        <DialogFooter>
          <Button onClick={() => onOpenChange(false)}>Close</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
