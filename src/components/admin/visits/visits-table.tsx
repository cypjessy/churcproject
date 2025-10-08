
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
import { VisitActions } from './visit-actions';
import type { DocumentData } from 'firebase/firestore';
import { formatDetailedDate } from '@/lib/date-utils';
import { Button } from '@/components/ui/button';
import { ArrowUpDown, User } from 'lucide-react';

interface VisitsTableProps {
  data: DocumentData[];
}

type SortKey = 'createdAt' | 'visitDate' | 'status';

export function VisitsTable({ data }: VisitsTableProps) {
  const [sortKey, setSortKey] = useState<SortKey>('createdAt');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  const getReadStatusVariant = (read: boolean) => {
    return read ? 'secondary' : 'default';
  };

  const getVisitStatusVariant = (status: string) => {
    switch (status) {
      case 'completed':
        return 'default'; // Or a success variant if you add one
      case 'cancelled':
        return 'destructive';
      case 'planned':
      default:
        return 'secondary';
    }
  };

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortKey(key);
      setSortDirection('desc');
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
      
      if (sortKey === 'visitDate') {
        const aDate = new Date(aValue);
        const bDate = new Date(bValue);
        return sortDirection === 'asc' ? aDate.getTime() - bDate.getTime() : bDate.getTime() - aDate.getTime();
      }

      // For status sorting
      if (aValue < bValue) return sortDirection === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });
  }, [data, sortKey, sortDirection]);

  return (
    <Card className="bg-white/10 backdrop-blur-lg border border-white/20">
      <CardContent className="p-0">
        <div className="overflow-x-auto">
            <Table>
            <TableHeader>
                <TableRow>
                <TableHead>Name</TableHead>
                <TableHead className="hidden sm:table-cell">Phone</TableHead>
                <TableHead>
                    <Button variant="ghost" onClick={() => handleSort('visitDate')}>
                    Visit Date
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                    </Button>
                </TableHead>
                <TableHead className="hidden md:table-cell text-center">Visitor Count</TableHead>
                <TableHead>
                    <Button variant="ghost" onClick={() => handleSort('status')}>
                    Status
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                    </Button>
                </TableHead>
                <TableHead className="text-right">Actions</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {sortedData.length === 0 ? (
                <TableRow>
                    <TableCell colSpan={7} className="h-24 text-center">
                    No planned visits found.
                    </TableCell>
                </TableRow>
                ) : (
                sortedData.map((visit) => (
                    <TableRow key={visit.id} className={!visit.read ? 'bg-blue-900/20' : ''}>
                    <TableCell className="font-medium">
                        <div className="flex items-center gap-3">
                           <div className="p-2 bg-slate-700/50 rounded-full">
                             <User className="h-4 w-4 text-slate-300" />
                           </div>
                           <div>
                            <div className="font-bold">{visit.name}</div>
                            <div className="text-xs text-muted-foreground sm:hidden">{visit.phone}</div>
                           </div>
                        </div>
                    </TableCell>
                    <TableCell className="hidden sm:table-cell">{visit.phone}</TableCell>
                    <TableCell>{visit.visitDate}</TableCell>
                    <TableCell className="hidden md:table-cell text-center">{visit.visitorCount}</TableCell>
                    <TableCell>
                        <Badge variant={getVisitStatusVariant(visit.status)} className="capitalize">
                        {visit.status || 'Planned'}
                        </Badge>
                         {!visit.read && (
                            <Badge variant='outline' className="ml-2 border-blue-400 text-blue-400">New</Badge>
                        )}
                    </TableCell>
                    <TableCell className="text-right">
                        <VisitActions visitId={visit.id} isRead={visit.read} currentStatus={visit.status} />
                    </TableCell>
                    </TableRow>
                ))
                )}
            </TableBody>
            </Table>
        </div>
      </CardContent>
    </Card>
  );
}
