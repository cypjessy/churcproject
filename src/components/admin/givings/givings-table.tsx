
'use client';

import React, { useState, useMemo } from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ArrowUpDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { formatDetailedDate } from '@/lib/date-utils';
import type { Giving } from '@/contexts/admin-context';
import { Skeleton } from '@/components/ui/skeleton';

interface GivingsTableProps {
  data: Giving[];
  isLoading: boolean;
}

type SortKey = 'memberName' | 'amount' | 'givingType' | 'date';

const ROWS_PER_PAGE = 10;

export function GivingsTable({ data, isLoading }: GivingsTableProps) {
  const [sortKey, setSortKey] = useState<SortKey>('date');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const [currentPage, setCurrentPage] = useState(1);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDirection(prev => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDirection('desc');
    }
  };

  const sortedData = useMemo(() => {
    return [...data].sort((a, b) => {
      const aValue = a[sortKey];
      const bValue = b[sortKey];

      if (sortKey === 'date') {
        const aDate = aValue?.toDate ? aValue.toDate() : new Date(0);
        const bDate = bValue?.toDate ? bValue.toDate() : new Date(0);
        return sortDirection === 'asc' ? aDate.getTime() - bDate.getTime() : bDate.getTime() - aDate.getTime();
      }

      if (aValue < bValue) return sortDirection === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });
  }, [data, sortKey, sortDirection]);
  
  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * ROWS_PER_PAGE;
    return sortedData.slice(startIndex, startIndex + ROWS_PER_PAGE);
  }, [sortedData, currentPage]);
  
  const totalPages = Math.ceil(data.length / ROWS_PER_PAGE);

  const renderPagination = () => (
    <CardFooter className="flex items-center justify-between border-t pt-4">
        <span className="text-sm text-muted-foreground">
            Page {currentPage} of {totalPages}
        </span>
        <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1}>
                <ChevronLeft className="h-4 w-4" /> Previous
            </Button>
            <Button variant="outline" size="sm" onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages}>
                Next <ChevronRight className="h-4 w-4" />
            </Button>
        </div>
    </CardFooter>
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle>Giving Records</CardTitle>
        <CardDescription>A log of all recorded member contributions.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="border rounded-lg">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>
                    <Button variant="ghost" onClick={() => handleSort('memberName')}>Member <ArrowUpDown className="ml-2 h-4 w-4" /></Button>
                </TableHead>
                <TableHead className="text-right">
                     <Button variant="ghost" onClick={() => handleSort('amount')}>Amount <ArrowUpDown className="ml-2 h-4 w-4" /></Button>
                </TableHead>
                <TableHead>
                     <Button variant="ghost" onClick={() => handleSort('givingType')}>Type <ArrowUpDown className="ml-2 h-4 w-4" /></Button>
                </TableHead>
                <TableHead>
                     <Button variant="ghost" onClick={() => handleSort('date')}>Date <ArrowUpDown className="ml-2 h-4 w-4" /></Button>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                [...Array(5)].map((_, i) => (
                    <TableRow key={i}>
                        <TableCell colSpan={4}>
                            <Skeleton className="h-8 w-full" />
                        </TableCell>
                    </TableRow>
                ))
              ) : paginatedData.length > 0 ? (
                paginatedData.map((giving) => (
                  <TableRow key={giving.id}>
                    <TableCell className="font-medium">{giving.memberName}</TableCell>
                    <TableCell className="text-right">KES {giving.amount.toLocaleString()}</TableCell>
                    <TableCell><Badge variant="secondary">{giving.givingType}</Badge></TableCell>
                    <TableCell>{formatDetailedDate(giving.date)}</TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={4} className="h-24 text-center">No giving records found.</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
       {totalPages > 1 && renderPagination()}
    </Card>
  );
}
