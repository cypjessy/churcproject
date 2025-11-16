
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
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { AppointmentActions } from '@/components/admin/appointments/appointment-actions';
import type { DocumentData } from 'firebase/firestore';
import { formatDetailedDate } from '@/lib/date-utils';
import { Button } from '@/components/ui/button';
import { ArrowUpDown, User, ChevronLeft, ChevronRight, Phone, Calendar, MessageSquare, Clock, Repeat } from 'lucide-react';
import { useMediaQuery } from '@/hooks/use-media-query';
import { cn } from '@/lib/utils';
import { useAdmin } from '@/contexts/admin-context';
import { Skeleton } from '@/components/ui/skeleton';

interface AppointmentsTableProps {
  filteredAppointments: DocumentData[];
  isLoading: boolean;
}

type SortKey = 'createdAt' | 'status';

const ROWS_PER_PAGE = 10;

const getStatusVariant = (status: string) => {
    switch (status) {
      case 'confirmed': return 'default';
      case 'cancelled': return 'destructive';
      case 'rescheduled': return 'outline';
      case 'pending': return 'secondary';
      default: return 'outline';
    }
};

const AppointmentCard = ({ appointment }: { appointment: DocumentData }) => {
  const appointmentDetails = [
      { icon: Phone, label: "Phone", value: appointment.phone },
      { icon: Clock, label: "Requested", value: appointment.requestedDate },
      { icon: appointment.status === 'rescheduled' ? Repeat : MessageSquare, label: appointment.status === 'rescheduled' ? "Rescheduled to" : "Reason", value: appointment.status === 'rescheduled' ? appointment.rescheduledDate : appointment.reason, truncate: true },
      { icon: Calendar, label: "Submitted", value: formatDetailedDate(appointment.createdAt) },
  ];

  return (
    <Card className="mb-4 bg-card border-border transition-shadow hover:shadow-lg">
      <CardContent className="p-4">
        <div className="flex justify-between items-start mb-4">
          <div className="font-bold text-lg text-card-foreground flex items-center gap-3">
            <div className="p-2 bg-accent rounded-full">
                <User className="h-4 w-4 text-muted-foreground" />
            </div>
            {appointment.name}
          </div>
          <AppointmentActions appointmentId={appointment.id} currentStatus={appointment.status} />
        </div>
        <div className="space-y-3 border-t border-border pt-3">
          {appointmentDetails.map(detail => (
            detail.value && <div key={detail.label} className="flex items-center text-sm">
                <detail.icon className="h-4 w-4 mr-3 text-muted-foreground" />
                <span className="w-24 text-muted-foreground">{detail.label}</span>
                <span className={cn("text-foreground", detail.truncate && "truncate")}>{detail.value}</span>
            </div>
          ))}
            <div className="flex items-center text-sm">
                <div className="h-4 w-4 mr-3" />
                <span className="w-24 text-muted-foreground">Status</span>
                 <Badge variant={getStatusVariant(appointment.status)} className="capitalize">
                    {appointment.status}
                 </Badge>
            </div>
        </div>
      </CardContent>
    </Card>
  );
};


export function AppointmentsTable({ filteredAppointments, isLoading }: AppointmentsTableProps) {
  const [sortKey, setSortKey] = useState<SortKey>('createdAt');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const isMobile = useMediaQuery("(max-width: 768px)");

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortKey(key);
      setSortDirection('desc');
    }
    setCurrentPage(1);
  };

  const sortedData = useMemo(() => {
    return [...(filteredAppointments || [])].sort((a, b) => {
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
  }, [filteredAppointments, sortKey, sortDirection]);

  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * ROWS_PER_PAGE;
    const endIndex = startIndex + ROWS_PER_PAGE;
    return sortedData.slice(startIndex, endIndex);
  }, [sortedData, currentPage]);
  
  const totalPages = Math.ceil(sortedData.length / ROWS_PER_PAGE);
  
  if (isLoading) {
    return (
       <div className="space-y-4">
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    )
  }

  const renderPagination = () => (
    <CardFooter className="flex items-center justify-between border-t border-border pt-4 bg-transparent px-0 sm:px-6">
        <span className="text-sm text-muted-foreground">
            Page {currentPage} of {totalPages}
        </span>
        <div className="flex items-center gap-2">
            <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
            >
                <ChevronLeft className="h-4 w-4" />
                Previous
            </Button>
            <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
            >
                Next
                <ChevronRight className="h-4 w-4" />
            </Button>
        </div>
    </CardFooter>
  );

  const renderCardsView = () => (
     <Card className="bg-transparent border-0 shadow-none">
        <CardContent className="p-0 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {paginatedData.length > 0 ? paginatedData.map((appointment) => (
                <AppointmentCard key={appointment.id} appointment={appointment} />
            )) : (
                 <div className="text-center py-10 text-muted-foreground col-span-full">
                    No appointments found for this filter.
                </div>
            )}
        </CardContent>
        {totalPages > 1 && renderPagination()}
    </Card>
  )

  return renderCardsView();
}
