
'use client';

import React, { useState, useMemo } from 'react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import type { DocumentData } from 'firebase/firestore';
import { formatDetailedDate } from '@/lib/date-utils';
import { Button } from '@/components/ui/button';
import { ArrowUpDown, Edit, MoreVertical, Mail, Phone, Calendar, User, Users, ChevronLeft, ChevronRight, Trash2, Eye, Briefcase, Hash } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { EditMemberSheet } from './edit-member-sheet';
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
} from "@/components/ui/alert-dialog";
import { useFirestore } from '@/firebase';
import { doc, deleteDoc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { useAdmin } from '@/contexts/admin-context';
import { cn } from '@/lib/utils';
import { useRouter } from 'next/navigation';

interface MembersTableProps {
  data: DocumentData[];
}

type SortKey = 'name' | 'category' | 'attendanceType' | 'createdAt' | 'memberNumber';

const ROWS_PER_PAGE = 12;

const MemberCard = ({ member, onEditClick, onDeleteClick, onViewProfileClick }: { member: DocumentData, onEditClick: (member: DocumentData) => void, onDeleteClick: (memberId: string) => void, onViewProfileClick: (memberId: string) => void }) => {
  const getCategoryVariant = (category: string) => {
    switch (category) {
      case 'parent': return 'default';
      case 'youth': return 'secondary';
      case 'kid': return 'outline';
      default: return 'secondary';
    }
  };

  const memberDetails = [
      { icon: Mail, label: "Email", value: member.email },
      { icon: Phone, label: "Phone", value: member.phone },
      { icon: Briefcase, label: "Occupation", value: member.occupation },
      { icon: User, label: "Gender", value: member.gender, isCapitalized: true },
      { icon: Users, label: "Category", value: member.category, isBadge: true },
      { icon: Users, label: "Attendance", value: member.attendanceType, isCapitalized: true },
      { icon: Calendar, label: "Registered On", value: formatDetailedDate(member.createdAt) },
  ];

  return (
    <Card className="mb-4 transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl hover:shadow-primary/20 bg-card border-border">
      <CardContent className="p-4 relative">
        <div 
          onClick={() => onViewProfileClick(member.id)}
          className="absolute inset-0 z-0 cursor-pointer"
        />
        <div className="flex justify-between items-start mb-4 relative z-10">
          <div className="font-bold text-lg text-card-foreground flex items-center gap-2">
            <span>{member.name}</span>
            {member.memberNumber && <Badge variant="secondary">#{member.memberNumber}</Badge>}
          </div>
          <AlertDialog>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-8 w-8 -mt-2 -mr-2"
                  onClick={(e) => e.stopPropagation()}
                >
                  <MoreVertical className="h-4 w-4" />
                  <span className="sr-only">Member Actions</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent onClick={(e) => e.stopPropagation()}>
                <DropdownMenuItem onClick={() => onViewProfileClick(member.id)}>
                  <Eye className="mr-2 h-4 w-4" />
                  View Profile
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onEditClick(member)}>
                  <Edit className="mr-2 h-4 w-4" />
                  Edit Member
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <AlertDialogTrigger asChild>
                  <DropdownMenuItem className="text-destructive focus:text-destructive">
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete Member
                  </DropdownMenuItem>
                </AlertDialogTrigger>
              </DropdownMenuContent>
            </DropdownMenu>
            <AlertDialogContent onClick={(e) => e.stopPropagation()}>
              <AlertDialogHeader>
                <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                <AlertDialogDescription>
                  This will permanently delete {member.name}'s record. This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={() => onDeleteClick(member.id)} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
        <div className="space-y-3 relative z-10">
          {memberDetails.map(detail => (
            detail.value && <div key={detail.label} className="flex items-center text-sm">
                <detail.icon className="h-4 w-4 mr-3 text-muted-foreground" />
                <span className="w-24 text-muted-foreground">{detail.label}</span>
                {detail.isBadge ? (
                     <Badge variant={getCategoryVariant(detail.value)} className="capitalize">
                        {detail.value}
                    </Badge>
                ) : (
                    <span className={cn("text-foreground", detail.isCapitalized && 'capitalize')}>{detail.value}</span>
                )}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};


export function MembersTable({ data }: MembersTableProps) {
  const [sortKey, setSortKey] = useState<SortKey>('memberNumber');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [isEditSheetOpen, setIsEditSheetOpen] = useState(false);
  const [selectedMember, setSelectedMember] = useState<DocumentData | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const firestore = useFirestore();
  const { toast } = useToast();
  const { refetchMembers } = useAdmin();
  const router = useRouter();

  const handleEditClick = (member: DocumentData) => {
    setSelectedMember(member);
    setIsEditSheetOpen(true);
  };

  const handleViewProfileClick = (memberId: string) => {
    router.push(`/admin/members/${memberId}`);
  };
  
  const handleDeleteClick = async (memberId: string) => {
    if (!firestore) return;
    const memberRef = doc(firestore, 'members', memberId);
    try {
      await deleteDoc(memberRef);
      toast({ title: "Member Deleted", description: "The member has been removed successfully." });
      refetchMembers();
    } catch (error: any) {
      toast({ title: "Error Deleting Member", description: error.message, variant: "destructive" });
    }
  };
  
  const sortedData = useMemo(() => {
    return [...data].sort((a, b) => {
      const aValue = a[sortKey];
      const bValue = b[sortKey];

      if (sortKey === 'createdAt') {
        const aDate = aValue?.toDate ? aValue.toDate() : new Date(0);
        const bDate = bValue?.toDate ? bValue.toDate() : new Date(0);
        return sortDirection === 'asc' ? aDate.getTime() - bDate.getTime() : bDate.getTime() - aDate.getTime();
      }

      if(sortKey === 'memberNumber') {
          const aNum = aValue || 0;
          const bNum = bValue || 0;
          return sortDirection === 'asc' ? aNum - bNum : bNum - aNum;
      }
      
      const aVal = aValue || '';
      const bVal = bValue || '';

      if (aVal < bVal) return sortDirection === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });
  }, [data, sortKey, sortDirection]);

  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * ROWS_PER_PAGE;
    const endIndex = startIndex + ROWS_PER_PAGE;
    return sortedData.slice(startIndex, endIndex);
  }, [sortedData, currentPage]);
  
  const totalPages = Math.ceil(sortedData.length / ROWS_PER_PAGE);

  const renderPagination = () => (
    <CardFooter className="flex items-center justify-between border-t border-border pt-4">
        <span className="text-sm text-muted-foreground">
            Page {currentPage} of {totalPages}
        </span>
        <div className="flex items-center gap-2">
            <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
            >
                <ChevronLeft className="h-4 w-4" />
                Previous
            </Button>
            <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
            >
                Next
                <ChevronRight className="h-4 w-4" />
            </Button>
        </div>
    </CardFooter>
  );

  return (
    <>
      <Card className="bg-transparent border-0 shadow-none">
        <CardContent className="p-0 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {paginatedData.length > 0 ? paginatedData.map((member) => (
                <MemberCard 
                    key={member.id} 
                    member={member} 
                    onEditClick={handleEditClick} 
                    onDeleteClick={handleDeleteClick}
                    onViewProfileClick={handleViewProfileClick}
                />
            )) : (
                 <div className="text-center py-10 text-muted-foreground col-span-full">
                    No members found.
                </div>
            )}
        </CardContent>
        {totalPages > 1 && renderPagination()}
      </Card>

      <EditMemberSheet 
        isOpen={isEditSheetOpen}
        onOpenChange={setIsEditSheetOpen}
        member={selectedMember}
      />
    </>
  );
}
