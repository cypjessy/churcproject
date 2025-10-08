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
      <SheetContent className="w-full sm:max-w-xl">
        <SheetHeader>
          <SheetTitle>Members of: {homeChurch.groupName}</SheetTitle>
          <SheetDescription>
            A detailed list of all members in this home church group.
          </SheetDescription>
        </SheetHeader>
        <div className="py-4">
          <div className="max-h-[calc(100vh-8rem)] overflow-y-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Gender</TableHead>
                  <TableHead>Category</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {homeChurch.members && homeChurch.members.length > 0 ? (
                  homeChurch.members.map((member: any, index: number) => (
                    <TableRow key={index}>
                      <TableCell className="font-medium">{member.name}</TableCell>
                      <TableCell>{member.phone}</TableCell>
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
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
