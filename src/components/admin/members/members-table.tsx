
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
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import type { DocumentData } from 'firebase/firestore';
import { formatDetailedDate } from '@/lib/date-utils';
import { Button } from '@/components/ui/button';
import { ArrowUpDown, ChevronDown, ChevronRight, Users, Edit, MoreVertical } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Checkbox } from '@/components/ui/checkbox';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';


interface MembersTableProps {
  data: DocumentData[];
  onRefresh: () => void;
}

type SortKey = 'createdAt' | 'name' | 'category' | 'attendanceType' | 'isActive';


export function MembersTable({ data, onRefresh }: MembersTableProps) {
  const [sortKey, setSortKey] = useState<SortKey>('createdAt');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const [openCollapsibles, setOpenCollapsibles] = useState<Record<string, boolean>>({});

  const toggleCollapsible = (memberId: string) => {
    setOpenCollapsibles(prev => ({ ...prev, [memberId]: !prev[memberId] }));
  };

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortKey(key);
      setSortDirection('desc');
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
    const primaryMembers = data.filter(m => m.isPrimary !== false);

    return primaryMembers.sort((a, b) => {
      const aValue = a[sortKey];
      const bValue = b[sortKey];

      if (sortKey === 'createdAt') {
        const aDate = aValue?.toDate ? aValue.toDate() : new Date(0);
        const bDate = bValue?.toDate ? bValue.toDate() : new Date(0);
        return sortDirection === 'asc' ? aDate.getTime() - bDate.getTime() : bDate.getTime() - aDate.getTime();
      }
      
      if (aValue < bValue) return sortDirection === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });
  }, [data, sortKey, sortDirection]);


  const getFamilyMembers = (primaryMemberName: string) => {
    return data.filter(m => m.familyHead === primaryMemberName && m.isPrimary === false);
  };

  const renderMemberRow = (member: DocumentData) => {
    const isFamily = member.registrationType === 'family' && member.isPrimary;
    const familyMembers = isFamily ? getFamilyMembers(member.name) : [];
    const isOpen = !!openCollapsibles[member.id];

    return (
      <tbody className="border-b" key={member.id}>
        <Collapsible asChild open={isOpen} onOpenChange={() => isFamily && toggleCollapsible(member.id)}>
          <TableRow className={cn(isOpen && "bg-muted/50")}>
             <TableCell className="font-medium">
                <CollapsibleTrigger asChild disabled={!isFamily}>
                   <div className={cn("flex items-center gap-2 w-full text-left", isFamily && "cursor-pointer")}>
                     {isFamily ? (
                       isOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />
                     ) : (
                       <div className="w-4"></div> /* Spacer for alignment */
                     )}
                     <span>{member.name}</span>
                     {isFamily && <Badge variant="outline" className="ml-2">{familyMembers.length + 1} members</Badge>}
                   </div>
                </CollapsibleTrigger>
            </TableCell>
            <TableCell>{member.email}</TableCell>
            <TableCell>{member.phone}</TableCell>
            <TableCell className="capitalize">{member.gender}</TableCell>
            <TableCell>
              <Badge variant={getCategoryVariant(member.category)} className="capitalize">
                {member.category}
              </Badge>
            </TableCell>
            <TableCell className="capitalize">{member.attendanceType}</TableCell>
             <TableCell>
              <Badge variant={member.isActive ? 'default' : 'destructive'} className="capitalize">
                {member.isActive ? 'Active' : 'Inactive'}
              </Badge>
            </TableCell>
            <TableCell>{formatDetailedDate(member.createdAt)}</TableCell>
            <TableCell>
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                            <MoreVertical className="h-4 w-4" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                        <DropdownMenuItem>
                            <Edit className="mr-2 h-4 w-4" />
                            Edit Member
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </TableCell>
          </TableRow>
        </Collapsible>
        {isFamily && familyMembers.length > 0 && (
          <CollapsibleContent asChild>
            <TableRow className="bg-slate-50/5 dark:bg-slate-800/30">
              <TableCell colSpan={9} className="p-0">
                <div className="p-4 pl-16">
                  <h4 className="font-semibold mb-2 flex items-center gap-2"><Users className="h-4 w-4" /> Family Members</h4>
                  <ul className="space-y-2 list-disc list-inside">
                    {familyMembers.map(fm => (
                      <li key={fm.id} className="text-sm text-muted-foreground">
                        <span className="font-medium text-foreground">{fm.name}</span>
                        {' '}({fm.relationshipToHead || 'member'}) - <span className="capitalize">{fm.category}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </TableCell>
            </TableRow>
          </CollapsibleContent>
        )}
      </tbody>
    )
  }

  return (
    <Card className="bg-white/10 backdrop-blur-lg border border-white/20">
      <CardContent>
          <Table>
              <TableHeader>
                  <TableRow>
                  <TableHead>
                      <Button variant="ghost" onClick={() => handleSort('name')}>
                      Name <ArrowUpDown className="ml-2 h-4 w-4" />
                      </Button>
                  </TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Gender</TableHead>
                  <TableHead>
                      <Button variant="ghost" onClick={() => handleSort('category')}>
                      Category <ArrowUpDown className="ml-2 h-4 w-4" />
                      </Button>
                  </TableHead>
                  <TableHead>
                      <Button variant="ghost" onClick={() => handleSort('attendanceType')}>
                      Attendance <ArrowUpDown className="ml-2 h-4 w-4" />
                      </Button>
                  </TableHead>
                  <TableHead>
                      <Button variant="ghost" onClick={() => handleSort('isActive')}>
                      Status <ArrowUpDown className="ml-2 h-4 w-4" />
                      </Button>
                  </TableHead>
                  <TableHead>
                      <Button variant="ghost" onClick={() => handleSort('createdAt')}>
                      Registered On <ArrowUpDown className="ml-2 h-4 w-4" />
                      </Button>
                  </TableHead>
                  <TableHead>Actions</TableHead>
                  </TableRow>
              </TableHeader>
              
              {sortedData.map((member) => renderMemberRow(member))}
              
          </Table>
      </CardContent>
    </Card>
  );
}
