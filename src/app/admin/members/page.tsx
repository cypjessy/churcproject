'use client';

import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, Timestamp } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Users, Mail, Phone, Clock, User, UserSquare2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface FamilyMember {
    name: string;
    relationship: string;
}

interface Member {
  id: string;
  name: string;
  email: string;
  phone: string;
  gender: 'male' | 'female' | 'other';
  category: 'kid' | 'youth' | 'parent';
  attendanceType: 'online' | 'physical';
  registrationType: 'individual' | 'family';
  familyMembers?: FamilyMember[];
  createdAt: Timestamp;
}

export default function MembersPage() {
  const firestore = useFirestore();

  const membersQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'members'), orderBy('createdAt', 'desc'));
  }, [firestore]);

  const { data: members, isLoading, error } = useCollection<Member>(membersQuery);

  const men = useMemoFirebase(() => members?.filter(m => m.category === 'parent' && m.gender === 'male'), [members]);
  const women = useMemoFirebase(() => members?.filter(m => m.category === 'parent' && m.gender === 'female'), [members]);
  const youth = useMemoFirebase(() => members?.filter(m => m.category === 'youth'), [members]);
  const kids = useMemoFirebase(() => members?.filter(m => m.category === 'kid'), [members]);
  const families = useMemoFirebase(() => members?.filter(m => m.registrationType === 'family'), [members]);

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
        <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead><Mail className="inline-block mr-1 h-4 w-4" />Email</TableHead>
                <TableHead><Phone className="inline-block mr-1 h-4 w-4" />Phone Number</TableHead>
                <TableHead>Attendance</TableHead>
                <TableHead><Clock className="inline-block mr-1 h-4 w-4" />Registered</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.map((member) => (
                <TableRow key={member.id}>
                  <TableCell className="font-medium">{member.name}</TableCell>
                  <TableCell>{member.email}</TableCell>
                  <TableCell>{member.phone}</TableCell>
                  <TableCell>
                      <Badge variant={member.attendanceType === 'physical' ? 'default' : 'secondary'} className="capitalize">{member.attendanceType}</Badge>
                  </TableCell>
                  <TableCell>{formatDate(member.createdAt)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
    )
  }

  const renderFamilyTable = (data: Member[] | undefined | null) => {
     if (isLoading) {
        return (
             <div className="space-y-4 mt-4">
                {[...Array(2)].map((_, i) => <Skeleton key={i} className="h-48 w-full" />)}
             </div>
        )
    }
    if (!data || data.length === 0) {
      return (
        <div className="text-center py-10 border-2 border-dashed rounded-lg mt-4">
            <Users className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-white">No Families Found</h3>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">No members have registered as a family unit.</p>
        </div>
      )
    }

    return (
        <div className="space-y-6">
            {data.map(familyHead => (
                <Card key={familyHead.id} className="bg-muted/40 dark:bg-muted/20">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-xl">
                            <UserSquare2 className="w-6 h-6 text-primary"/>
                            {familyHead.name}'s Family
                        </CardTitle>
                        <CardDescription>
                            Registered on {formatDate(familyHead.createdAt)} | Contact: {familyHead.phone}
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                         <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Member Name</TableHead>
                                    <TableHead>Relationship</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {familyHead.familyMembers?.map((member, index) => (
                                    <TableRow key={index}>
                                        <TableCell>{member.name}</TableCell>
                                        <TableCell>{member.relationship}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                         </Table>
                    </CardContent>
                </Card>
            ))}
        </div>
    )
  }

  return (
    <Card className="bg-card/60 dark:bg-card/30 backdrop-blur-lg border-white/20">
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
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-48 w-full" />
            </div>
        )}
        
        {members && (
            <Tabs defaultValue="men">
                <TabsList className="grid w-full grid-cols-5">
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

        {members && members.length === 0 && !isLoading && (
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

    