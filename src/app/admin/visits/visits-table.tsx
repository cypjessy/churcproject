
'use client';

import React, { useState, useMemo } from 'react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { VisitActions } from './visit-actions';
import type { DocumentData } from 'firebase/firestore';
import { formatDetailedDate } from '@/lib/date-utils';
import { Button } from '@/components/ui/button';
import { User, ChevronLeft, ChevronRight, Phone, Calendar, Users as UsersIcon } from 'lucide-react';

interface VisitsTableProps {
  data: DocumentData[];
}

const ROWS_PER_PAGE = 12;

const VisitCard = ({ visit }: { visit: DocumentData }) => {
    const getVisitStatusVariant = (status: string) => {
        switch (status) {
            case 'completed': return 'default';
            case 'cancelled': return 'destructive';
            case 'planned':
            default: return 'secondary';
        }
    };
    
    const visitDetails = [
      { icon: Phone, label: "Phone", value: visit.phone },
      { icon: Calendar, label: "Visit Date", value: visit.visitDate },
      { icon: UsersIcon, label: "Visitors", value: visit.visitorCount },
      { icon: Calendar, label: "Submitted", value: formatDetailedDate(visit.createdAt) },
  ];

  return (
    <Card className="mb-4 bg-card border-border transition-shadow hover:shadow-lg">
      <CardContent className="p-4">
        <div className="flex justify-between items-start mb-4">
          <div className="font-bold text-lg text-card-foreground flex items-center gap-3">
            <div className="p-2 bg-accent rounded-full">
                <User className="h-4 w-4 text-muted-foreground" />
            </div>
            {visit.name}
          </div>
          <VisitActions visitId={visit.id} isRead={visit.read} currentStatus={visit.status} />
        </div>
        <div className="space-y-3 border-t border-border pt-3">
          {visitDetails.map(detail => (
            <div key={detail.label} className="flex items-center text-sm">
                <detail.icon className="h-4 w-4 mr-3 text-muted-foreground" />
                <span className="w-24 text-muted-foreground">{detail.label}</span>
                <span className="text-foreground">{detail.value}</span>
            </div>
          ))}
            <div className="flex items-center text-sm">
                <div className="h-4 w-4 mr-3" />
                <span className="w-24 text-muted-foreground">Status</span>
                 <Badge variant={getVisitStatusVariant(visit.status)} className="capitalize">
                    {visit.status || 'Planned'}
                 </Badge>
                 {!visit.read && (
                    <Badge variant='outline' className="ml-2 border-primary text-primary">New</Badge>
                )}
            </div>
        </div>
      </CardContent>
    </Card>
  );
};


export function VisitsTable({ data }: VisitsTableProps) {
  const [currentPage, setCurrentPage] = useState(1);

  const sortedData = useMemo(() => {
    if (!data) return [];
    return [...data].sort((a, b) => {
        const aDate = a.createdAt?.toDate ? a.createdAt.toDate() : new Date(0);
        const bDate = b.createdAt?.toDate ? b.createdAt.toDate() : new Date(0);
        return bDate.getTime() - aDate.getTime();
    });
  }, [data]);

  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * ROWS_PER_PAGE;
    const endIndex = startIndex + ROWS_PER_PAGE;
    return sortedData.slice(startIndex, endIndex);
  }, [sortedData, currentPage]);
  
  const totalPages = Math.ceil(sortedData.length / ROWS_PER_PAGE);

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
  
  return (
     <Card className="bg-transparent border-0 shadow-none">
        <CardContent className="p-0 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {paginatedData.length > 0 ? paginatedData.map((visit) => (
                <VisitCard key={visit.id} visit={visit} />
            )) : (
                 <div className="text-center py-10 text-muted-foreground col-span-full">
                    No visits found.
                </div>
            )}
        </CardContent>
        {totalPages > 1 && renderPagination()}
    </Card>
  )
}
