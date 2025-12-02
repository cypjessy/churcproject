
'use client';

import React, { useState, useMemo } from 'react';
import { useAdmin } from '@/contexts/admin-context';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { ContactList } from '@/components/admin/contacts/contact-list';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { User, Users, Home, Handshake, CalendarCheck, UserCheck, Briefcase } from 'lucide-react';
import type { Member } from '@/contexts/admin-context';

export default function ContactsPage() {
  const { members, departments, homeChurches, newConverts, appointments, visits, isLoading } = useAdmin();
  const [activeFilter, setActiveFilter] = useState('all');

  const filterOptions = useMemo(() => [
    { value: 'all', label: 'All Members', icon: Users, source: members },
    { value: 'men', label: 'Men', icon: User, source: members.filter(m => m.gender === 'male') },
    { value: 'women', label: 'Women', icon: User, source: members.filter(m => m.gender === 'female') },
    ...departments.map(d => ({
        value: `dept:${d.id}`,
        label: d.name,
        icon: Briefcase,
        source: members.filter(m => m.department === d.id)
    })),
    ...homeChurches.map(hc => ({
        value: `hc:${hc.id}`,
        label: hc.groupName,
        icon: Home,
        source: members.filter(m => m.department === `homechurch:${hc.id}`)
    })),
    { value: 'new-converts', label: 'New Converts', icon: Handshake, source: newConverts },
    { value: 'appointments', label: 'Appointments', icon: CalendarCheck, source: appointments },
    { value: 'planned-visits', label: 'Planned Visits', icon: UserCheck, source: visits },
  ], [members, departments, homeChurches, newConverts, appointments, visits]);

  const activeData = useMemo(() => {
    const selectedFilter = filterOptions.find(f => f.value === activeFilter);
    return selectedFilter ? selectedFilter.source : [];
  }, [activeFilter, filterOptions]);

  const activeLabel = useMemo(() => {
    const selectedFilter = filterOptions.find(f => f.value === activeFilter);
    return selectedFilter ? selectedFilter.label : 'All Members';
  }, [activeFilter, filterOptions]);

  return (
    <div className="space-y-8">
       <div className="flex justify-between items-start flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Contacts</h1>
          <p className="text-muted-foreground mt-2">
            A directory of all registered member contacts, organized by group.
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
            <CardTitle>Contact Groups</CardTitle>
            <CardDescription>Select a group to view its contacts.</CardDescription>
            <ScrollArea className="w-full whitespace-nowrap">
                 <Tabs value={activeFilter} onValueChange={setActiveFilter} className="w-max">
                    <TabsList>
                        {filterOptions.map(filter => (
                            <TabsTrigger key={filter.value} value={filter.value}>
                                <filter.icon className="mr-2 h-4 w-4" />
                                {filter.label} ({filter.source.length})
                            </TabsTrigger>
                        ))}
                    </TabsList>
                </Tabs>
            </ScrollArea>
        </CardHeader>
        <CardContent>
            {isLoading ? (
                <div className="space-y-2">
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-12 w-full" />
                </div>
            ) : (
                <ContactList data={activeData} title={activeLabel} />
            )}
        </CardContent>
      </Card>
    </div>
  );
}
