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
import { ArrowUpDown } from 'lucide-react';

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
    return {
      all: data.length,
      men: data.filter(m => m.gender === 'male').length,
      women: data.filter(m => m.gender === 'female').length,
      youth: data.filter(m => m.category === 'youth').length,
      kids: data.filter(m => m.category === 'kid').length,
      families: data.filter(m => m.registrationType === 'family' && m.isPrimary).length,
    };
  }, [data]);

  const filteredAndSortedData = useMemo(() => {
    let categoryFilteredData = data;
    
    switch(activeTab) {
      case 'men':
        categoryFilteredData = data.filter(m => m.gender === 'male');
        break;
      case 'women':
        categoryFilteredData = data.filter(m => m.gender === 'female');
        break;
      case 'youth':
        categoryFilteredData = data.filter(m => m.category === 'youth');
        break;
      case 'kids':
        categoryFilteredData = data.filter(m => m.category === 'kid');
        break;
      case 'families':
        categoryFilteredData = data.filter(m => m.registrationType === 'family' && m.isPrimary);
        break;
      default: // 'all'
        categoryFilteredData = data;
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
        <TabsList>
            {tabs.map(tab => (
                 <TabsTrigger key={tab.value} value={tab.value}>
                    {tab.label}
                    <Badge variant="secondary" className="ml-2">{categoryCounts[tab.value]}</Badge>
                </TabsTrigger>
            ))}
        </TabsList>
    )
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>All Members</CardTitle>
          <div className="w-full max-w-sm">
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
                    filteredAndSortedData.map((member) => (
                        <TableRow key={member.id}>
                        <TableCell className="font-medium">{member.name}</TableCell>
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
                    ))
                    )}
                </TableBody>
                </Table>
            </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
