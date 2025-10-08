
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
import { ArrowUpDown, Edit, MoreVertical } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { EditMemberSheet } from './edit-member-sheet';


interface MembersTableProps {
  data: DocumentData[];
  onRefresh: () => void;
}

type SortKey = 'createdAt' | 'name' | 'category' | 'attendanceType';


export function MembersTable({ data, onRefresh }: MembersTableProps) {
  const [sortKey, setSortKey] = useState<SortKey>('createdAt');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const [isEditSheetOpen, setIsEditSheetOpen] = useState(false);
  const [selectedMember, setSelectedMember] = useState<DocumentData | null>(null);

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

  return (
    <>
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
                {sortedData.map((member) => (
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
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
      <EditMemberSheet 
        isOpen={isEditSheetOpen}
        onOpenChange={setIsEditSheetOpen}
        member={selectedMember}
        onMemberUpdate={onRefresh}
      />
    </>
  );
}
