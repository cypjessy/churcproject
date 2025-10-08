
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
import { Card, CardContent } from '@/components/ui/card';
import type { DocumentData } from 'firebase/firestore';
import { formatDetailedDate } from '@/lib/date-utils';
import { Button } from '@/components/ui/button';
import { ArrowUpDown, Edit, MoreVertical, Mail, Phone, Calendar, User, Users } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { EditMemberSheet } from './edit-member-sheet';
import { useMediaQuery } from '@/hooks/use-media-query';
import { cn } from '@/lib/utils';

interface MembersTableProps {
  data: DocumentData[];
  onRefresh: () => void;
}

type SortKey = 'createdAt' | 'name' | 'category' | 'attendanceType';

const MemberCard = ({ member, onEditClick }: { member: DocumentData, onEditClick: (member: DocumentData) => void }) => {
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
    <Card className="mb-4">
      <CardContent className="p-4">
        <div className="flex justify-between items-start mb-4">
          <div className="font-bold text-lg text-white">{member.name}</div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8 -mt-2 -mr-2">
                <MoreVertical className="h-4 w-4" />
                <span className="sr-only">Member Actions</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => onEditClick(member)}>
                <Edit className="mr-2 h-4 w-4" />
                Edit Member
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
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


export function MembersTable({ data, onRefresh }: MembersTableProps) {
  const [sortKey, setSortKey] = useState<SortKey>('createdAt');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const [isEditSheetOpen, setIsEditSheetOpen] = useState(false);
  const [selectedMember, setSelectedMember] = useState<DocumentData | null>(null);
  const isMobile = useMediaQuery("(max-width: 768px)");

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortKey(key);
      setSortDirection('desc');
    }
  };

  const handleEditClick = (member: DocumentData) => {
    setSelectedMember(member);
    setIsEditSheetOpen(true);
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
  
  const renderMobileView = () => (
    <div>
        {sortedData.map((member) => (
            <MemberCard key={member.id} member={member} onEditClick={handleEditClick} />
        ))}
    </div>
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
                {sortedData.length > 0 ? sortedData.map((member) => (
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
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreVertical className="h-4 w-4" />
                            <span className="sr-only">Member Actions</span>
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent>
                          <DropdownMenuItem onClick={() => handleEditClick(member)}>
                            <Edit className="mr-2 h-4 w-4" />
                            Edit Member
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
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
      </Card>
  )

  return (
    <>
      {isMobile ? renderMobileView() : renderDesktopView()}
      <EditMemberSheet 
        isOpen={isEditSheetOpen}
        onOpenChange={setIsEditSheetOpen}
        member={selectedMember}
        onMemberUpdate={onRefresh}
      />
    </>
  );
}

