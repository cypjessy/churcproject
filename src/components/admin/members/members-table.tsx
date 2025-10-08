
'use client';

import React, { useState, useMemo } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import type { DocumentData } from 'firebase/firestore';
import { formatDetailedDate } from '@/lib/date-utils';
import { Button } from '@/components/ui/button';
import { ArrowUpDown, Edit, MoreVertical, Mail, Phone, Calendar, User, Users, ChevronLeft, ChevronRight, Trash2 } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { EditMemberSheet } from './edit-member-sheet';
import { useMediaQuery } from '@/hooks/use-media-query';
import { cn } from '@/lib/utils';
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

interface MembersTableProps {
  data: DocumentData[];
}

type SortKey = 'name' | 'category' | 'attendanceType' | 'createdAt';

const ROWS_PER_PAGE = 10;

const MemberCard = ({ member, onEditClick, onDeleteClick }: { member: DocumentData, onEditClick: (member: DocumentData) => void, onDeleteClick: (memberId: string) => void }) => {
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
      { icon: User, label: "Gender", value: member.gender, isCapitalized: true },
      { icon: Users, label: "Category", value: member.category, isBadge: true },
      { icon: Users, label: "Attendance", value: member.attendanceType, isCapitalized: true },
      { icon: Calendar, label: "Registered On", value: formatDetailedDate(member.createdAt) },
  ];

  return (
    <Card className="mb-4 transition-transform hover:scale-[1.02] bg-slate-800/50 border-white/10">
      <CardContent className="p-4">
        <div className="flex justify-between items-start mb-4">
          <div className="font-bold text-lg text-white">{member.name}</div>
          <AlertDialog>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8 -mt-2 -mr-2 transition-transform hover:scale-105">
                  <MoreVertical className="h-4 w-4" />
                  <span className="sr-only">Member Actions</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem onClick={() => onEditClick(member)}>
                  <Edit className="mr-2 h-4 w-4" />
                  Edit Member
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <AlertDialogTrigger asChild>
                  <DropdownMenuItem className="text-red-500 focus:text-red-600">
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete Member
                  </DropdownMenuItem>
                </AlertDialogTrigger>
              </DropdownMenuContent>
            </DropdownMenu>
            <AlertDialogContent>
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
        <div className="space-y-3">
          {memberDetails.map(detail => (
            <div key={detail.label} className="flex items-center text-sm">
                <detail.icon className="h-4 w-4 mr-3 text-slate-400" />
                <span className="w-24 text-slate-400">{detail.label}</span>
                {detail.isBadge ? (
                     <Badge variant={getCategoryVariant(detail.value)} className="capitalize">
                        {detail.value}
                    </Badge>
                ) : (
                    <span className={cn("text-slate-200", detail.isCapitalized && 'capitalize')}>{detail.value}</span>
                )}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};


export function MembersTable({ data }: MembersTableProps) {
  const [sortKey, setSortKey] = useState<SortKey>('createdAt');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const [isEditSheetOpen, setIsEditSheetOpen] = useState(false);
  const [selectedMember, setSelectedMember] = useState<DocumentData | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const isMobile = useMediaQuery("(max-width: 768px)");
  const firestore = useFirestore();
  const { toast } = useToast();
  const { refetchMembers } = useAdmin();

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortKey(key);
      setSortDirection('desc');
    }
    setCurrentPage(1);
  };

  const handleEditClick = (member: DocumentData) => {
    setSelectedMember(member);
    setIsEditSheetOpen(true);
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


  const getCategoryVariant = (category: string) => {
    switch (category) {
      case 'parent':
        return 'default';
      case 'youth':
        return 'secondary';
      case 'kid':
        return 'outline';
      default:
        return 'secondary';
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
    <CardFooter className="flex items-center justify-between border-t border-white/10 pt-4">
        <span className="text-sm text-slate-400">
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

  const renderMobileView = () => (
    <Card className="bg-transparent border-0 shadow-none">
        <CardContent className="p-0">
            {paginatedData.length > 0 ? paginatedData.map((member) => (
                <MemberCard key={member.id} member={member} onEditClick={handleEditClick} onDeleteClick={handleDeleteClick} />
            )) : (
                 <div className="text-center py-10 text-slate-400">
                    No members found.
                </div>
            )}
        </CardContent>
        {totalPages > 1 && renderPagination()}
    </Card>
  );

  const renderDesktopView = () => (
     <Card className="bg-white/10 backdrop-blur-lg border border-white/20">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>
                    <Button variant="ghost" onClick={() => handleSort('name')}>
                      Name <ArrowUpDown className="ml-2 h-4 w-4" />
                    </Button>
                  </TableHead>
                  <TableHead className="hidden md:table-cell">Email</TableHead>
                  <TableHead className="hidden lg:table-cell">Phone</TableHead>
                  <TableHead className="hidden xl:table-cell">Gender</TableHead>
                  <TableHead>
                    <Button variant="ghost" onClick={() => handleSort('category')}>
                      Category <ArrowUpDown className="ml-2 h-4 w-4" />
                    </Button>
                  </TableHead>
                  <TableHead className="hidden md:table-cell">
                    <Button variant="ghost" onClick={() => handleSort('attendanceType')}>
                      Attendance <ArrowUpDown className="ml-2 h-4 w-4" />
                    </Button>
                  </TableHead>
                  <TableHead className="hidden xl:table-cell">
                    <Button variant="ghost" onClick={() => handleSort('createdAt')}>
                      Registered On <ArrowUpDown className="ml-2 h-4 w-4" />
                    </Button>
                  </TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedData.length > 0 ? paginatedData.map((member) => (
                  <TableRow key={member.id}>
                    <TableCell className="font-medium">
                      <div className="text-white">{member.name}</div>
                      <div className="text-xs text-slate-400 md:hidden">{member.email || member.phone}</div>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">{member.email}</TableCell>
                    <TableCell className="hidden lg:table-cell">{member.phone}</TableCell>
                    <TableCell className="hidden xl:table-cell capitalize">{member.gender}</TableCell>
                    <TableCell>
                      <Badge variant={getCategoryVariant(member.category)} className="capitalize">
                        {member.category}
                      </Badge>
                    </TableCell>
                    <TableCell className="hidden md:table-cell capitalize">{member.attendanceType}</TableCell>
                    <TableCell className="hidden xl:table-cell">{formatDetailedDate(member.createdAt)}</TableCell>
                    <TableCell>
                       <AlertDialog>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="transition-transform hover:scale-105">
                                <MoreVertical className="h-4 w-4" />
                                <span className="sr-only">Member Actions</span>
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent>
                              <DropdownMenuItem onClick={() => handleEditClick(member)}>
                                <Edit className="mr-2 h-4 w-4" />
                                Edit Member
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <AlertDialogTrigger asChild>
                                  <DropdownMenuItem className="text-red-500 focus:text-red-600">
                                      <Trash2 className="mr-2 h-4 w-4" />
                                      Delete
                                  </DropdownMenuItem>
                              </AlertDialogTrigger>
                            </DropdownMenuContent>
                          </DropdownMenu>
                          <AlertDialogContent>
                              <AlertDialogHeader>
                                  <AlertDialogTitle>Delete {member.name}?</AlertDialogTitle>
                                  <AlertDialogDescription>
                                  This action cannot be undone. This will permanently delete this member's record.
                                  </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction onClick={() => handleDeleteClick(member.id)} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction>
                              </AlertDialogFooter>
                          </AlertDialogContent>
                      </AlertDialog>
                    </TableCell>
                  </TableRow>
                )) : (
                     <TableRow>
                        <TableCell colSpan={8} className="h-24 text-center">
                            No members found for this filter.
                        </TableCell>
                    </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
        {totalPages > 1 && renderPagination()}
      </Card>
  )

  return (
    <>
      {isMobile ? renderMobileView() : renderDesktopView()}
      <EditMemberSheet 
        isOpen={isEditSheetOpen}
        onOpenChange={setIsEditSheetOpen}
        member={selectedMember}
      />
    </>
  );
}
