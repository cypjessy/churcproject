'use client';

import React, { useState } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Eye, Users } from 'lucide-react';
import { MemberDetailsSheet } from './member-details-sheet';
import type { DocumentData } from 'firebase/firestore';
import { formatDetailedDate } from '@/lib/date-utils';

interface HomeChurchesTableProps {
  data: DocumentData[];
}

export function HomeChurchesTable({ data }: HomeChurchesTableProps) {
  const [selectedHomeChurch, setSelectedHomeChurch] = useState<DocumentData | null>(null);

  const handleViewMembers = (homeChurch: DocumentData) => {
    setSelectedHomeChurch(homeChurch);
  };

  const handleSheetClose = () => {
    setSelectedHomeChurch(null);
  }

  return (
    <>
      <Card className="bg-white/10 backdrop-blur-lg border border-white/20">
        <CardContent className="p-0">
            <div className="overflow-x-auto">
                <Table>
                    <TableHeader>
                    <TableRow>
                        <TableHead>Group Name</TableHead>
                        <TableHead className="hidden sm:table-cell">Leader</TableHead>
                        <TableHead className="hidden md:table-cell">Location</TableHead>
                        <TableHead className="text-center">Members</TableHead>
                        <TableHead className="hidden lg:table-cell">Registered On</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                    </TableHeader>
                    <TableBody>
                    {data.length === 0 ? (
                        <TableRow>
                        <TableCell colSpan={6} className="h-24 text-center">
                            No home churches found.
                        </TableCell>
                        </TableRow>
                    ) : (
                        data.map((homeChurch) => (
                        <TableRow key={homeChurch.id}>
                            <TableCell className="font-medium">
                            <div className="font-bold">{homeChurch.groupName}</div>
                            <div className="text-xs text-muted-foreground sm:hidden">{homeChurch.leaderName}</div>
                            </TableCell>
                            <TableCell className="hidden sm:table-cell">{homeChurch.leaderName}</TableCell>
                            <TableCell className="hidden md:table-cell">{homeChurch.location}</TableCell>
                            <TableCell className="text-center">
                            <div className="flex items-center justify-center gap-2">
                                <Users className="h-4 w-4 text-muted-foreground" />
                                <span>{homeChurch.members?.length || 0}</span>
                            </div>
                            </TableCell>
                            <TableCell className="hidden lg:table-cell">{homeChurch.createdAt ? formatDetailedDate(homeChurch.createdAt) : 'N/A'}</TableCell>
                            <TableCell className="text-right">
                            <Button variant="outline" size="sm" onClick={() => handleViewMembers(homeChurch)}>
                                <Eye className="mr-2 h-4 w-4" />
                                View
                            </Button>
                            </TableCell>
                        </TableRow>
                        ))
                    )}
                    </TableBody>
                </Table>
          </div>
        </CardContent>
      </Card>
      
      {selectedHomeChurch && (
        <MemberDetailsSheet
            isOpen={!!selectedHomeChurch}
            onClose={handleSheetClose}
            homeChurch={selectedHomeChurch}
        />
      )}
    </>
  );
}
