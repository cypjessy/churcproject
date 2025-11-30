
'use client';

import React, { useState, useMemo } from 'react';
import { useAdmin } from '@/contexts/admin-context';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';
import { ContactsTable } from '@/components/admin/contacts/contacts-table';
import { Skeleton } from '@/components/ui/skeleton';

export default function ContactsPage() {
  const { members, isLoading } = useAdmin();
  const [searchTerm, setSearchTerm] = useState('');

  const filteredMembers = useMemo(() => {
    if (!members) return [];
    if (!searchTerm) return members;

    const lowercasedFilter = searchTerm.toLowerCase();
    return members.filter(member =>
      (member.name && member.name.toLowerCase().includes(lowercasedFilter)) ||
      (member.phone && member.phone.includes(lowercasedFilter))
    );
  }, [members, searchTerm]);

  return (
    <div className="space-y-8">
       <div className="flex justify-between items-start flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Contacts</h1>
          <p className="text-muted-foreground mt-2">
            A directory of all registered member contacts.
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
            <CardTitle>Member Directory</CardTitle>
            <CardDescription>Search and view all member contact information.</CardDescription>
        </CardHeader>
        <CardContent>
             <div className="flex flex-col sm:flex-row gap-4 justify-between items-center mb-6">
                <div className="relative w-full sm:max-w-xs">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Filter by name or phone..."
                        className="pl-10 w-full"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <div className="text-sm text-muted-foreground whitespace-nowrap">
                    Showing {filteredMembers.length} of {members.length} members
                </div>
            </div>

            {isLoading && members.length === 0 ? (
                <div className="space-y-2">
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-12 w-full" />
                </div>
            ) : (
                <ContactsTable data={filteredMembers} />
            )}
        </CardContent>
      </Card>
    </div>
  );
}
