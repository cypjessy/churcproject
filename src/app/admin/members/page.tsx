
'use client';

import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, Timestamp } from 'firebase/firestore';
import { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Users, Mail, Phone, Clock, UserSquare2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface Member {
  id: string;
  name: string;
  email: string;
  phone: string;
  gender: 'male' | 'female' | 'other';
  category: 'kid' | 'youth' | 'parent';
  attendanceType: 'online' | 'physical';
  registrationType: 'individual' | 'family';
  familyHead?: string;
  relationshipToHead?: string;
  createdAt: Timestamp;
}

export default function MembersPage() {
  const firestore = useFirestore();

  const membersQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'members'), orderBy('createdAt', 'desc'));
  }, [firestore]);

  const { data: members, isLoading, error } = useCollection<Member>(membersQuery);

  const men = useMemo(() => members?.filter(m => m.category === 'parent' && m.gender === 'male') || [], [members]);
  const women = useMemo(() => members?.filter(m => m.category === 'parent' && m.gender === 'female') || [], [members]);
  const youth = useMemo(() => members?.filter(m => m.category === 'youth') || [], [members]);
  const kids = useMemo(() => members?.filter(m => m.category === 'kid') || [], [members]);

  const families = useMemo(() => {
    if (!members) return [];
    
    const familyRegistrants = members.filter(m => m.registrationType === 'family');
    const familyMembers = members.filter(m => !!m.familyHead);

    return familyRegistrants.map(head => {
        const membersOfFamily = familyMembers.filter(m => m.familyHead === head.name);
        return {
            head,
            members: membersOfFamily,
        };
    }).filter(f => f !== null) as { head: Member; members: Member[] }[];
  }, [members]);


  const formatDate = (timestamp: Timestamp | undefined) => {
    if (!timestamp) return 'N/A';
    return new Date(timestamp.seconds * 1000).toLocaleDateString();
  };

  const renderMembersTable = (data: Member[] | undefined | null, title: string) => {
    if (isLoading) {
        return (
             <div className="space-y-2 mt-4">
                {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
             </div>
        )
    }

    if (!data || data.length === 0) {
      return (
         <div className="text-center py-10 border-2 border-dashed rounded-lg mt-4">
            <Users className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-white">No Members Found</h3>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">No members match the "{title}" category.</p>
        </div>
      )
    }

    return (
        <div className="w-full overflow-x-auto">
            <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead className="hidden md:table-cell"><Mail className="inline-block mr-1 h-4 w-4" />Email</TableHead>
                    <TableHead className="hidden md:table-cell"><Phone className="inline-block mr-1 h-4 w-4" />Phone</TableHead>
                    <TableHead className="hidden sm:table-cell">Attendance</TableHead>
                    <TableHead className="hidden lg:table-cell"><Clock className="inline-block mr-1 h-4 w-4" />Registered</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.map((member) => (
                    <TableRow key={member.id}>
                      <TableCell className="font-medium">
                        <div className="font-medium">{member.name}</div>
                        <div className="text-muted-foreground md:hidden text-sm mt-1">{member.email}</div>
                        <div className="text-muted-foreground md:hidden text-sm">{member.phone}</div>
                      </TableCell>
                      <TableCell className="hidden md:table-cell">{member.email}</TableCell>
                      <TableCell className="hidden md:table-cell">{member.phone}</TableCell>
                      <TableCell className="hidden sm:table-cell">
                          <Badge variant={member.attendanceType === 'physical' ? 'default' : 'secondary'} className="capitalize">{member.attendanceType}</Badge>
                      </TableCell>
                      <TableCell className="hidden lg:table-cell">{formatDate(member.createdAt)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
        </div>
    )
  }

  const renderFamilyTable = (familyData: { head: Member, members: Member[] }[] | undefined) => {
     if (isLoading) {
        return (
             <div className="space-y-4 mt-4">
                {[...Array(2)].map((_, i) => <Skeleton key={i} className="h-14 w-full" />)}
             </div>
        )
    }
    if (!familyData || familyData.length === 0) {
      return (
        <div className="text-center py-10 border-2 border-dashed rounded-lg mt-4">
            <Users className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-white">No Families Found</h3>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">No members have registered as a family unit.</p>
        </div>
      )
    }

    return (
      <Accordion type="single" collapsible className="w-full space-y-4 mt-4">
          {familyData.map(({head, members}) => (
              <AccordionItem value={head.id} key={head.id} className="border rounded-lg bg-slate-50">
                  <AccordionTrigger className="p-4 md:p-6 hover:no-underline">
                      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-4 text-left">
                          <UserSquare2 className="w-8 h-8 text-primary flex-shrink-0"/>
                          <div>
                              <p className="text-lg sm:text-xl font-semibold">{head.name}'s Family</p>
                              <p className="text-xs sm:text-sm text-muted-foreground">
                                  Registered on {formatDate(head.createdAt)} | Contact: {head.phone}
                              </p>
                          </div>
                      </div>
                  </AccordionTrigger>
                  <AccordionContent className="px-4 md:px-6 pb-6">
                       <div className="w-full overflow-x-auto">
                           <Table>
                              <TableHeader>
                                  <TableRow>
                                      <TableHead>Member Name</TableHead>
                                      <TableHead>Relationship</TableHead>
                                      <TableHead className="hidden sm:table-cell">Category</TableHead>
                                      <TableHead className="hidden sm:table-cell">Gender</TableHead>
                                  </TableRow>
                              </TableHeader>
                              <TableBody>
                                  {/* Always include the head in the list */}
                                  <TableRow>
                                      <TableCell>{head.name}</TableCell>
                                      <TableCell>Primary</TableCell>
                                      <TableCell className="capitalize hidden sm:table-cell">{head.category}</TableCell>
                                      <TableCell className="capitalize hidden sm:table-cell">{head.gender}</TableCell>
                                  </TableRow>
                                  {members.map((member, index) => (
                                      <TableRow key={index}>
                                          <TableCell>{member.name}</TableCell>
                                          <TableCell>{member.relationshipToHead}</TableCell>
                                          <TableCell className="capitalize hidden sm:table-cell">{member.category}</TableCell>
                                          <TableCell className="capitalize hidden sm:table-cell">{member.gender}</TableCell>
                                      </TableRow>
                                  ))}
                              </TableBody>
                           </Table>
                       </div>
                  </AccordionContent>
              </AccordionItem>
          ))}
      </Accordion>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Church Members</CardTitle>
        <CardDescription>A list of all users who have registered through the website, organized by category.</CardDescription>
      </CardHeader>
      <CardContent>
         {error && (
          <Alert variant="destructive">
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{error.message}</AlertDescription>
          </Alert>
        )}
        
        {(!members && isLoading) && (
             <div className="space-y-2">
                <Skeleton className="h-10 w-full max-w-sm" />
                <Skeleton className="h-48 w-full" />
            </div>
        )}
        
        {members && (
            <Tabs defaultValue="men">
                <TabsList className="grid w-full grid-cols-2 sm:grid-cols-3 md:grid-cols-5 h-auto">
                    <TabsTrigger value="men">Men</TabsTrigger>
                    <TabsTrigger value="women">Women</TabsTrigger>
                    <TabsTrigger value="youth">Youth</TabsTrigger>
                    <TabsTrigger value="kids">Kids</TabsTrigger>
                    <TabsTrigger value="families">Families</TabsTrigger>
                </TabsList>
                <TabsContent value="men">{renderMembersTable(men, "Men")}</TabsContent>
                <TabsContent value="women">{renderMembersTable(women, "Women")}</TabsContent>
                <TabsContent value="youth">{renderMembersTable(youth, "Youth")}</TabsContent>
                <TabsContent value="kids">{renderMembersTable(kids, "Kids")}</TabsContent>
                <TabsContent value="families">{renderFamilyTable(families)}</TabsContent>
            </Tabs>
        )}

        {(members && members.length === 0 && !isLoading) && (
          <div className="text-center py-10 border-2 border-dashed rounded-lg">
            <Users className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-white">No Members Found</h3>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">New member registrations will appear here.</p>
          </div>
        )}
        
      </CardContent>
    </Card>
  );
}
