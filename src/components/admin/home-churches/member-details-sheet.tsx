
'use client';

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from '@/components/ui/sheet';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import type { DocumentData } from 'firebase/firestore';
import { ScrollArea } from '@/components/ui/scroll-area';
import { User } from 'lucide-react';

interface MemberDetailsSheetProps {
  isOpen: boolean;
  onClose: () => void;
  homeChurch: DocumentData;
}

export function MemberDetailsSheet({ isOpen, onClose, homeChurch }: MemberDetailsSheetProps) {
  const getCategoryVariant = (category: string) => {
    switch (category) {
      case 'kid': return 'default';
      case 'youth': return 'secondary';
      case 'parent': return 'outline';
      default: return 'secondary';
    }
  };

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent className="w-full sm:max-w-xl flex flex-col">
        <SheetHeader>
          <SheetTitle>Members of: {homeChurch.groupName}</SheetTitle>
          <SheetDescription>
            A detailed list of all members in this home church group.
          </SheetDescription>
        </SheetHeader>
        <div className="flex-grow py-4 overflow-hidden">
          <ScrollArea className="h-full">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead className="hidden sm:table-cell">Phone</TableHead>
                  <TableHead>Gender</TableHead>
                  <TableHead>Category</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {homeChurch.members && homeChurch.members.length > 0 ? (
                  homeChurch.members.map((member: any, index: number) => (
                    <TableRow key={index}>
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-3">
                           <div className="p-2 bg-slate-700/50 rounded-full">
                             <User className="h-4 w-4 text-slate-300" />
                           </div>
                           <div>
                                <div className="font-bold">{member.name}</div>
                                <div className="text-xs text-muted-foreground sm:hidden">{member.phone}</div>
                           </div>
                        </div>
                      </TableCell>
                      <TableCell className="hidden sm:table-cell">{member.phone}</TableCell>
                      <TableCell className="capitalize">{member.gender}</TableCell>
                      <TableCell>
                        <Badge variant={getCategoryVariant(member.category)} className="capitalize">
                          {member.category}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={4} className="h-24 text-center">
                      This group has no members listed.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </ScrollArea>
        </div>
      </SheetContent>
    </Sheet>
  );
}
