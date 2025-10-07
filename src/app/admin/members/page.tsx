
'use client';

import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, Timestamp } from 'firebase/firestore';
import { useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Users, Mail, Phone, Clock, UserSquare2, Tv, UserCheck, Search, Info } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { formatDetailedDate } from '@/lib/date-utils';
import { ScrollArea } from '@/components/ui/scroll-area';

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

const ITEMS_PER_PAGE = 5;

export default function MembersPage() {
  const firestore = useFirestore();
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const membersQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'members'), orderBy('createdAt', 'desc'));
  }, [firestore]);

  const { data: members, isLoading, error } = useCollection<Member>(membersQuery);

  const handleViewMember = (member: Member) => {
    setSelectedMember(member);
    setIsModalOpen(true);
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1); // Reset to first page on search
  };
  
  const filteredMembers = useMemo(() => {
    if (!members) return [];
    if (!searchTerm) return members; // Return all members if search is empty
    
    const lowercasedFilter = searchTerm.toLowerCase();
    return members.filter(member => 
      member.name.toLowerCase().includes(lowercasedFilter) ||
      member.email.toLowerCase().includes(lowercasedFilter) ||
      member.phone.toLowerCase().includes(lowercasedFilter)
    );
  }, [members, searchTerm]);


  const men = useMemo(() => members?.filter(m => m.category === 'parent' && m.gender === 'male') || [], [members]);
  const women = useMemo(() => members?.filter(m => m.category === 'parent' && m.gender === 'female') || [], [members]);
  const youth = useMemo(() => members?.filter(m => m.category === 'youth') || [], [members]);
  const kids = useMemo(() => members?.filter(m => m.category === 'kid') || [], [members]);

  const families = useMemo(() => {
    if (!members) return [];
    
    // Use original members list for family structure, not filtered list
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

  
  const renderMembersTable = (data: Member[] | undefined | null, title: string) => {
    const paginatedData = data?.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);
    const totalPages = Math.ceil((data?.length || 0) / ITEMS_PER_PAGE);

    if (isLoading) {
        return (
             <div className="space-y-2 mt-4">
                {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
             </div>
        )
    }

    if (!paginatedData || paginatedData.length === 0) {
      return (
         <div className="text-center py-10 border-2 border-dashed rounded-lg mt-4">
            <Users className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-white">
              {searchTerm ? 'No Matching Members Found' : `No Members in "${title}"`}
            </h3>
            <p className="mt-1 text-sm text-gray-400">
              {searchTerm ? 'Try adjusting your search term.' : 'New member registrations will appear here.'}
            </p>
        </div>
      )
    }

    return (
      <div className="mt-4">
        {/* Mobile View - Cards */}
        <div className="md:hidden space-y-4">
          {paginatedData.map(member => (
            <Card key={member.id} className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl shadow-xl p-4 hover:shadow-2xl transition-all duration-300 hover:scale-[1.02] text-white">
              <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-lg font-bold">{member.name}</h3>
                    <p className="flex items-center text-gray-200 text-sm"><Mail className="w-4 h-4 mr-2" /> {member.email}</p>
                  </div>
                  <Button variant="outline" size="sm" onClick={() => handleViewMember(member)}>View</Button>
              </div>
              <div className="mt-2 text-xs text-gray-300 space-y-1">
                 <p className="flex items-center text-gray-200"><Phone className="w-4 h-4 mr-2" /> {member.phone}</p>
                 <div className="flex items-center text-gray-200">
                     {member.attendanceType === 'physical' ? <UserCheck className="w-4 h-4 mr-2" /> : <Tv className="w-4 h-4 mr-2" />}
                     <Badge variant={member.attendanceType === 'physical' ? 'default' : 'secondary'} className="capitalize">{member.attendanceType}</Badge>
                 </div>
                 <p className="flex items-center text-gray-200"><Clock className="w-4 h-4 mr-2" /> Registered: {formatDetailedDate(member.createdAt)}</p>
              </div>
            </Card>
          ))}
        </div>

        {/* Desktop View - Table */}
        <div className="hidden md:block w-full overflow-x-auto">
            <table className="w-full border-separate border-spacing-y-2 text-sm">
                <thead>
                    <tr className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white">
                        <th className="rounded-l-xl p-3 text-left">Name</th>
                        <th className="p-3 text-left">Email</th>
                        <th className="p-3 text-left">Phone</th>
                        <th className="p-3 text-left">Attendance</th>
                        <th className="p-3 text-left">Registered</th>
                        <th className="rounded-r-xl p-3 text-left">Actions</th>
                    </tr>
                </thead>
                <tbody>
                  {paginatedData.map((member) => (
                    <tr key={member.id} className="bg-white/10 backdrop-blur-md hover:bg-white/20 transition rounded-xl">
                      <td className="p-3 font-semibold text-white">{member.name}</td>
                      <td className="p-3 text-gray-200">{member.email}</td>
                      <td className="p-3 text-gray-300">{member.phone}</td>
                      <td className="p-3 text-gray-300">
                          <Badge variant={member.attendanceType === 'physical' ? 'default' : 'secondary'} className="capitalize">{member.attendanceType}</Badge>
                      </td>
                      <td className="p-3 text-gray-300">{formatDetailedDate(member.createdAt)}</td>
                       <td className="p-3">
                          <Button variant="outline" size="sm" className="text-xs" onClick={() => handleViewMember(member)}>View</Button>
                        </td>
                    </tr>
                  ))}
                </tbody>
              </table>
        </div>
         {/* Pagination Controls */}
        {totalPages > 1 && (
            <div className="flex items-center justify-between mt-4">
              <Button
                variant="outline"
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
              >
                Previous
              </Button>
              <span className="text-sm text-muted-foreground">
                Page {currentPage} of {totalPages}
              </span>
              <Button
                variant="outline"
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
              >
                Next
              </Button>
            </div>
        )}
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
            <h3 className="mt-2 text-sm font-medium text-white">No Families Found</h3>
            <p className="mt-1 text-sm text-gray-400">No members have registered as a family unit.</p>
        </div>
      )
    }

    return (
      <Accordion type="single" collapsible className="w-full space-y-4 mt-4">
          {familyData.map(({head, members}) => (
              <AccordionItem value={head.id} key={head.id} className="border-none rounded-xl bg-white/10 backdrop-blur-md shadow-xl hover:shadow-2xl transition-all duration-300 text-white">
                  <AccordionTrigger className="p-4 md:p-6 hover:no-underline rounded-t-xl">
                      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-4 text-left">
                          <UserSquare2 className="w-8 h-8 text-primary flex-shrink-0"/>
                          <div>
                              <p className="text-lg sm:text-xl font-semibold">{head.name}'s Family</p>
                              <p className="text-xs sm:text-sm text-gray-300">
                                  Registered on {formatDetailedDate(head.createdAt)} | Contact: {head.phone}
                              </p>
                          </div>
                      </div>
                  </AccordionTrigger>
                  <AccordionContent className="px-4 md:px-6 pb-6">
                       <div className="w-full overflow-x-auto">
                           <table className="w-full border-separate border-spacing-y-2 text-sm">
                              <thead>
                                  <tr className="bg-gradient-to-r from-indigo-500/50 to-purple-600/50 text-white">
                                      <th className="rounded-l-xl p-3 text-left">Member Name</th>
                                      <th className="p-3 text-left">Relationship</th>
                                      <th className="hidden sm:table-cell p-3 text-left">Category</th>
                                      <th className="rounded-r-xl hidden sm:table-cell p-3 text-left">Gender</th>
                                  </tr>
                              </thead>
                              <tbody>
                                  {/* Always include the head in the list */}
                                  <tr className="bg-black/20 hover:bg-black/30 transition rounded-xl">
                                      <td className="p-3 rounded-l-xl">{head.name}</td>
                                      <td className="p-3">Primary</td>
                                      <td className="capitalize hidden sm:table-cell p-3">{head.category}</td>
                                      <td className="capitalize hidden sm:table-cell p-3 rounded-r-xl">{head.gender}</td>
                                  </tr>
                                  {members.map((member, index) => (
                                      <tr key={index} className="bg-black/20 hover:bg-black/30 transition rounded-xl">
                                          <td className="p-3 rounded-l-xl">{member.name}</td>
                                          <td className="p-3">{member.relationshipToHead}</td>
                                          <td className="capitalize hidden sm:table-cell p-3">{member.category}</td>
                                          <td className="capitalize hidden sm:table-cell p-3 rounded-r-xl">{member.gender}</td>
                                      </tr>
                                  ))}
                              </tbody>
                           </table>
                       </div>
                  </AccordionContent>
              </AccordionItem>
          ))}
      </Accordion>
    )
  }

  const cardClassName = "bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl shadow-xl flex flex-col h-[calc(100vh-10rem)]";

  return (
    <>
    <Card className={cardClassName}>
      <CardHeader className='flex-shrink-0'>
        <CardTitle>Church Members</CardTitle>
        <CardDescription>A list of all users who have registered through the website, organized by category.</CardDescription>
        <div className="relative mt-4">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search by name, email, or phone..."
              value={searchTerm}
              onChange={handleSearchChange}
              className="w-full pl-9"
            />
        </div>
      </CardHeader>
      <CardContent className="flex-grow flex flex-col overflow-hidden">
         {error && (
          <Alert variant="destructive" className="flex-shrink-0">
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{error.message}</AlertDescription>
          </Alert>
        )}
        
        {(!members && isLoading) && (
             <div className="space-y-2 flex-shrink-0">
                <Skeleton className="h-10 w-full max-w-sm" />
                <Skeleton className="h-48 w-full" />
            </div>
        )}
        
        {members && (
          <div className="flex-grow flex flex-col overflow-hidden">
            {searchTerm ? (
              <div className="flex-grow overflow-hidden relative">
                <ScrollArea className='absolute inset-0 pr-4 -mr-4'>
                  {renderMembersTable(filteredMembers, "Search Results")}
                </ScrollArea>
              </div>
            ) : (
                <Tabs defaultValue="men" onValueChange={() => setCurrentPage(1)} className="flex-grow flex flex-col overflow-hidden">
                    <TabsList className="h-auto w-full justify-start flex-wrap bg-transparent border-b border-white/20 rounded-none p-0 flex-shrink-0">
                        <TabsTrigger value="men" className="data-[state=active]:bg-white/10 data-[state=active]:text-white">Men ({men.length})</TabsTrigger>
                        <TabsTrigger value="women" className="data-[state=active]:bg-white/10 data-[state=active]:text-white">Women ({women.length})</TabsTrigger>
                        <TabsTrigger value="youth" className="data-[state=active]:bg-white/10 data-[state=active]:text-white">Youth ({youth.length})</TabsTrigger>
                        <TabsTrigger value="kids" className="data-[state=active]:bg-white/10 data-[state=active]:text-white">Kids ({kids.length})</TabsTrigger>
                        <TabsTrigger value="families" className="data-[state=active]:bg-white/10 data-[state=active]:text-white">Families ({families.length})</TabsTrigger>
                    </TabsList>
                    <div className="flex-grow overflow-hidden relative">
                      <ScrollArea className='absolute inset-0 pr-4 -mr-4'>
                        <TabsContent value="men">{renderMembersTable(men, "Men")}</TabsContent>
                        <TabsContent value="women">{renderMembersTable(women, "Women")}</TabsContent>
                        <TabsContent value="youth">{renderMembersTable(youth, "Youth")}</TabsContent>
                        <TabsContent value="kids">{renderMembersTable(kids, "Kids")}</TabsContent>
                      </ScrollArea>
                    </div>
                    <TabsContent value="families" className="flex-grow overflow-hidden relative">
                        <ScrollArea className='absolute inset-0 pr-4 -mr-4'>
                           {renderFamilyTable(families)}
                        </ScrollArea>
                    </TabsContent>
                </Tabs>
            )}
          </div>
        )}

        {(members && members.length === 0 && !isLoading) && (
          <div className="text-center py-10 border-2 border-dashed rounded-lg flex-shrink-0">
            <Users className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-white">No Members Found</h3>
            <p className="mt-1 text-sm text-gray-400">New member registrations will appear here.</p>
          </div>
        )}
        
      </CardContent>
    </Card>

    {selectedMember && (
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Member Details</DialogTitle>
              <DialogDescription>
                  Full information for {selectedMember.name}.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
                <div className="space-y-1">
                    <p className="text-sm font-medium text-muted-foreground">Name</p>
                    <p className="flex items-center"><UserSquare2 className="mr-2 h-4 w-4" /> {selectedMember.name}</p>
                </div>
                 <div className="space-y-1">
                    <p className="text-sm font-medium text-muted-foreground">Email</p>
                    <p className="flex items-center"><Mail className="mr-2 h-4 w-4" /> {selectedMember.email}</p>
                </div>
                 <div className="space-y-1">
                    <p className="text-sm font-medium text-muted-foreground">Phone</p>
                    <p className="flex items-center"><Phone className="mr-2 h-4 w-4" /> {selectedMember.phone}</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                        <p className="text-sm font-medium text-muted-foreground">Gender</p>
                        <p className="capitalize">{selectedMember.gender}</p>
                    </div>
                     <div className="space-y-1">
                        <p className="text-sm font-medium text-muted-foreground">Category</p>
                        <p className="capitalize">{selectedMember.category}</p>
                    </div>
                </div>
                 <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                        <p className="text-sm font-medium text-muted-foreground">Attendance</p>
                        <Badge variant={selectedMember.attendanceType === 'physical' ? 'default' : 'secondary'} className="capitalize">{selectedMember.attendanceType}</Badge>
                    </div>
                     <div className="space-y-1">
                        <p className="text-sm font-medium text-muted-foreground">Registration</p>
                        <p className="capitalize">{selectedMember.registrationType}</p>
                    </div>
                </div>
                 <div className="space-y-1 pt-2 border-t border-border">
                    <p className="text-sm font-medium text-muted-foreground">Registered On</p>
                    <p className="flex items-center text-xs"><Clock className="mr-2 h-4 w-4" /> {formatDetailedDate(selectedMember.createdAt)}</p>
                </div>
            </div>
          </DialogContent>
      </Dialog>
    )}
    </>
  );
}
