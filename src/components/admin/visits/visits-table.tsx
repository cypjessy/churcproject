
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

type SortKey = 'createdAt' | 'visitDate';

export function VisitsTable({ data }: VisitsTableProps) {
  const [sortKey, setSortKey] = useState<SortKey>('createdAt');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  const getStatusVariant = (read: boolean) => {
    return read ? 'secondary' : 'default';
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
      
      let aDate, bDate;
      
      if (sortKey === 'createdAt') {
        aDate = aValue?.toDate ? aValue.toDate() : new Date(0);
        bDate = bValue?.toDate ? bValue.toDate() : new Date(0);
      } else { // visitDate is a string 'Month Day, Year'
        aDate = new Date(aValue);
        bDate = new Date(bValue);
      }
      
      return sortDirection === 'asc' ? aDate.getTime() - bDate.getTime() : bDate.getTime() - aDate.getTime();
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
                <TableHead className="hidden lg:table-cell">
                    <Button variant="ghost" onClick={() => handleSort('createdAt')}>
                    Submitted
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                    </Button>
                </TableHead>
                <TableHead>Status</TableHead>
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
                    <TableCell className="hidden lg:table-cell">{formatDetailedDate(visit.createdAt)}</TableCell>
                    <TableCell>
                        <Badge variant={getStatusVariant(visit.read)} className="capitalize">
                        {visit.read ? 'Read' : 'Unread'}
                        </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                        <VisitActions visitId={visit.id} isRead={visit.read} />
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
