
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
import { ArrowUpDown } from 'lucide-react';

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
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Phone</TableHead>
              <TableHead>
                <Button variant="ghost" onClick={() => handleSort('visitDate')}>
                  Visit Date
                  <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
              </TableHead>
              <TableHead className="text-center">Visitor Count</TableHead>
              <TableHead>
                <Button variant="ghost" onClick={() => handleSort('createdAt')}>
                  Date Submitted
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
                <TableRow key={visit.id} className={!visit.read ? 'bg-blue-50/5 dark:bg-blue-900/10' : ''}>
                  <TableCell className="font-medium">{visit.name}</TableCell>
                  <TableCell>{visit.phone}</TableCell>
                  <TableCell>{visit.visitDate}</TableCell>
                  <TableCell className="text-center">{visit.visitorCount}</TableCell>
                  <TableCell>{formatDetailedDate(visit.createdAt)}</TableCell>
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
      </CardContent>
    </Card>
  );
}
