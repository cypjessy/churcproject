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
import { AppointmentActions } from './appointment-actions';
import type { DocumentData } from 'firebase/firestore';
import { formatDetailedDate } from '@/lib/date-utils';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { ArrowUpDown } from 'lucide-react';

interface AppointmentsTableProps {
  data: DocumentData[];
}

type SortKey = 'createdAt' | 'status';

export function AppointmentsTable({ data }: AppointmentsTableProps) {
  const [sortKey, setSortKey] = useState<SortKey>('createdAt');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  const getStatusVariant = (status: string) => {
    switch (status) {
      case 'confirmed':
        return 'default';
      case 'cancelled':
        return 'destructive';
      case 'pending':
        return 'secondary';
      default:
        return 'outline';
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
                <TableHead className="hidden md:table-cell">Reason</TableHead>
                <TableHead className="hidden lg:table-cell">Requested Date</TableHead>
                <TableHead>
                    <Button variant="ghost" onClick={() => handleSort('createdAt')}>
                    Submitted
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                    </Button>
                </TableHead>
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
                    No appointment requests found.
                    </TableCell>
                </TableRow>
                ) : (
                sortedData.map((appointment) => (
                    <TableRow key={appointment.id}>
                    <TableCell className="font-medium">
                        <div className="font-bold">{appointment.name}</div>
                        <div className="text-xs text-muted-foreground sm:hidden">{appointment.phone}</div>
                    </TableCell>
                    <TableCell className="hidden sm:table-cell">{appointment.phone}</TableCell>
                    <TableCell className="hidden md:table-cell max-w-[200px] truncate">{appointment.reason}</TableCell>
                    <TableCell className="hidden lg:table-cell">{appointment.requestedDate}</TableCell>
                    <TableCell className="hidden md:table-cell">{formatDetailedDate(appointment.createdAt)}</TableCell>
                    <TableCell>
                        <Badge variant={getStatusVariant(appointment.status)} className="capitalize">
                        {appointment.status}
                        </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                        <AppointmentActions appointmentId={appointment.id} currentStatus={appointment.status} />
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
