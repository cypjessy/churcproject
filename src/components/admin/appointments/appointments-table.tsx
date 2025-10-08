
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
import { AppointmentActions } from './appointment-actions';
import type { DocumentData } from 'firebase/firestore';
import { formatDetailedDate } from '@/lib/date-utils';
import { Button } from '@/components/ui/button';
import { ArrowUpDown, User, ChevronLeft, ChevronRight, Phone, Calendar, MessageSquare, Clock, Repeat, Star } from 'lucide-react';
import { useMediaQuery } from '@/hooks/use-media-query';
import { cn } from '@/lib/utils';

interface AppointmentsTableProps {
  data: DocumentData[];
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
    <Card className="mb-4 bg-slate-800/50 border-white/10 transition-transform hover:scale-[1.02]">
      <CardContent className="p-4">
        <div className="flex justify-between items-start mb-4">
          <div className="font-bold text-lg text-white flex items-center gap-3">
            <div className="p-2 bg-slate-700/50 rounded-full">
                {appointment.isImportant ? <Star className="h-4 w-4 text-yellow-400" /> : <User className="h-4 w-4 text-slate-300" />}
            </div>
            {appointment.name}
          </div>
          <AppointmentActions appointmentId={appointment.id} currentStatus={appointment.status} />
        </div>
        <div className="space-y-3 border-t border-white/10 pt-3">
          {appointmentDetails.map(detail => (
            <div key={detail.label} className="flex items-center text-sm">
                <detail.icon className="h-4 w-4 mr-3 text-slate-400" />
                <span className="w-24 text-slate-400">{detail.label}</span>
                <span className={cn("text-slate-200", detail.truncate && "truncate")}>{detail.value}</span>
            </div>
          ))}
            <div className="flex items-center text-sm">
                <div className="h-4 w-4 mr-3" />
                <span className="w-24 text-slate-400">Status</span>
                 <Badge variant={getStatusVariant(appointment.status)} className="capitalize">
                    {appointment.status}
                 </Badge>
            </div>
        </div>
      </CardContent>
    </Card>
  );
};


export function AppointmentsTable({ data }: AppointmentsTableProps) {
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

  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * ROWS_PER_PAGE;
    const endIndex = startIndex + ROWS_PER_PAGE;
    return sortedData.slice(startIndex, endIndex);
  }, [sortedData, currentPage]);
  
  const totalPages = Math.ceil(sortedData.length / ROWS_PER_PAGE);

  const renderPagination = () => (
    <CardFooter className="flex items-center justify-between border-t border-white/10 pt-4 bg-transparent px-0 sm:px-6">
        <span className="text-sm text-slate-400">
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

  const renderMobileView = () => (
     <Card className="bg-transparent border-0 shadow-none">
        <CardContent className="p-0">
            {paginatedData.length > 0 ? paginatedData.map((appointment) => (
                <AppointmentCard key={appointment.id} appointment={appointment} />
            )) : (
                 <div className="text-center py-10 text-slate-400">
                    No appointments found for this filter.
                </div>
            )}
        </CardContent>
        {totalPages > 1 && renderPagination()}
    </Card>
  )

  const renderDesktopView = () => (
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
              {paginatedData.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="h-24 text-center">
                    No appointment requests found for this filter.
                  </TableCell>
                </TableRow>
              ) : (
                paginatedData.map((appointment) => (
                  <TableRow key={appointment.id}>
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-slate-700/50 rounded-full">
                            {appointment.isImportant ? <Star className="h-4 w-4 text-yellow-400" /> : <User className="h-4 w-4 text-slate-300" />}
                        </div>
                        <div>
                          <div className="font-bold">{appointment.name}</div>
                          <div className="text-xs text-muted-foreground sm:hidden">{appointment.phone}</div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="hidden sm:table-cell">{appointment.phone}</TableCell>
                    <TableCell className="hidden md:table-cell max-w-[200px] truncate">
                        {appointment.status === 'rescheduled' ? (
                            <span className="text-blue-400">Rescheduled: {appointment.rescheduledDate}</span>
                        ) : (
                            appointment.reason
                        )}
                    </TableCell>
                    <TableCell className="hidden lg:table-cell">{appointment.requestedDate}</TableCell>
                    <TableCell>{formatDetailedDate(appointment.createdAt)}</TableCell>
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
      {totalPages > 1 && renderPagination()}
    </Card>
  )

  return (
    <>
      {isMobile ? renderMobileView() : renderDesktopView()}
    </>
  );
}
