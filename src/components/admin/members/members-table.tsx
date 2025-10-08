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
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { DocumentData } from 'firebase/firestore';
import { formatDetailedDate } from '@/lib/date-utils';
import { Button } from '@/components/ui/button';
import { ArrowUpDown, ChevronDown, ChevronRight, Users } from 'lucide-react';
import { cn } from '@/lib/utils';

interface MembersTableProps {
  data: DocumentData[];
}

type SortKey = 'createdAt' | 'name' | 'category' | 'attendanceType';
type MemberCategory = 'all' | 'men' | 'women' | 'youth' | 'kids' | 'families';


export function MembersTable({ data }: MembersTableProps) {
  const [sortKey, setSortKey] = useState<SortKey>('createdAt');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const [filter, setFilter] = useState('');
  const [activeTab, setActiveTab] = useState<MemberCategory>('all');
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
  
  const categoryCounts = useMemo(() => {
    const allMembers = data.filter(m => m.isPrimary !== false);
    return {
      all: allMembers.length,
      men: allMembers.filter(m => m.gender === 'male').length,
      women: allMembers.filter(m => m.gender === 'female').length,
      youth: allMembers.filter(m => m.category === 'youth').length,
      kids: allMembers.filter(m => m.category === 'kid').length,
      families: allMembers.filter(m => m.registrationType === 'family' && m.isPrimary).length,
    };
  }, [data]);
  

  const filteredAndSortedData = useMemo(() => {
    const primaryMembers = data.filter(m => m.isPrimary !== false);
    
    let categoryFilteredData = primaryMembers;
    
    switch(activeTab) {
      case 'men':
        categoryFilteredData = primaryMembers.filter(m => m.gender === 'male');
        break;
      case 'women':
        categoryFilteredData = primaryMembers.filter(m => m.gender === 'female');
        break;
      case 'youth':
        categoryFilteredData = primaryMembers.filter(m => m.category === 'youth');
        break;
      case 'kids':
        categoryFilteredData = primaryMembers.filter(m => m.category === 'kid');
        break;
      case 'families':
        categoryFilteredData = primaryMembers.filter(m => m.registrationType === 'family' && m.isPrimary);
        break;
      default: // 'all'
        categoryFilteredData = primaryMembers;
    }
    
    const searchFiltered = categoryFilteredData.filter(member =>
      member.name.toLowerCase().includes(filter.toLowerCase()) ||
      (member.email && member.email.toLowerCase().includes(filter.toLowerCase())) ||
      (member.phone && member.phone.includes(filter))
    );

    return searchFiltered.sort((a, b) => {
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
  }, [data, filter, sortKey, sortDirection, activeTab]);

  const renderTabs = () => {
    const tabs: { value: MemberCategory, label: string }[] = [
        { value: 'all', label: 'All Members' },
        { value: 'men', label: 'Men' },
        { value: 'women', label: 'Women' },
        { value: 'youth', label: 'Youth' },
        { value: 'kids', label: 'Kids' },
        { value: 'families', label: 'Families' },
    ];
    return (
        <TabsList className="grid w-full grid-cols-3 sm:grid-cols-6">
            {tabs.map(tab => (
                 <TabsTrigger key={tab.value} value={tab.value}>
                    {tab.label}
                    <Badge variant="secondary" className="ml-2">{categoryCounts[tab.value]}</Badge>
                </TabsTrigger>
            ))}
        </TabsList>
    )
  }

  const getFamilyMembers = (primaryMemberName: string) => {
    return data.filter(m => m.familyHead === primaryMemberName && m.isPrimary === false);
  };

  const renderMemberRow = (member: DocumentData) => {
    const isFamily = activeTab === 'families' && member.registrationType === 'family' && member.isPrimary;
    const familyMembers = isFamily ? getFamilyMembers(member.name) : [];
    const isOpen = !!openCollapsibles[member.id];

    return (
        <Collapsible asChild key={member.id} open={isOpen} onOpenChange={() => toggleCollapsible(member.id)}>
        <>
            <TableRow className={cn("cursor-pointer", isOpen && "bg-muted/50")}>
                <TableCell className="font-medium">
                    <div className="flex items-center">
                    {isFamily ? (
                        <CollapsibleTrigger asChild>
                            <Button variant="ghost" size="sm" className="-ml-3">
                                {isOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                                <span className="sr-only">Toggle family members</span>
                            </Button>
                        </CollapsibleTrigger>
                    ) : (
                        <div className="w-8"></div>
                    )}
                    <span>{member.name}</span>
                    {isFamily && <Badge variant="outline" className="ml-2">{familyMembers.length + 1} members</Badge>}
                    </div>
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
                <TableCell>{formatDetailedDate(member.createdAt)}</TableCell>
            </TableRow>
            {isFamily && (
                <CollapsibleContent asChild>
                    <tr className="bg-slate-50 dark:bg-slate-800/50">
                        <td colSpan={7} className="p-0">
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
                        </td>
                    </tr>
                </CollapsibleContent>
            )}
        </>
        </Collapsible>
    )
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <CardTitle>All Members</CardTitle>
          <div className="w-full sm:max-w-sm">
            <Input
              placeholder="Filter by name, email, or phone..."
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="w-full"
            />
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as MemberCategory)}>
            {renderTabs()}
            <TabsContent value={activeTab} className="mt-4">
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
                            <Button variant="ghost" onClick={() => handleSort('createdAt')}>
                            Registered On <ArrowUpDown className="ml-2 h-4 w-4" />
                            </Button>
                        </TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {filteredAndSortedData.length === 0 ? (
                        <TableRow>
                            <TableCell colSpan={7} className="h-24 text-center">
                            No members found matching your criteria.
                            </TableCell>
                        </TableRow>
                        ) : (
                            filteredAndSortedData.map((member) => renderMemberRow(member))
                        )}
                    </TableBody>
                </Table>
            </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}