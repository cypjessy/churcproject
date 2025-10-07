
'use client';

import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { useMemo, useState } from 'react';
import { collection, query, orderBy, Timestamp } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Input } from '@/components/ui/input';
import { Users, User, Clock, Home, Phone, MapPin, PersonStanding, Baby, Search } from 'lucide-react';
import { formatDetailedDate } from '@/lib/date-utils';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';

const FemaleIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <circle cx="12" cy="7" r="4" />
    <path d="M5 22v-5l-1-1v-4h14v4l-1 1v5" />
  </svg>
);

const YouthIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d="M17 10c.7-.7 1.69 0 2.5 0a2.5 2.5 0 0 0 0-5" />
    <path d="M5.5 6.5V5a1 1 0 0 1 1-1h1a1 1 0 0 0 0-2h-1a3 3 0 0 0-3 3v1" />
    <path d="M2 10s0-3.5 1-4" />
    <path d="M22 10s0-3.5-1-4" />
    <path d="M5 22v-5l-1-1v-4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v4l-1 1v5" />
    <path d="M15 22v-5l-1-1v-4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v4l-1 1v5" />
  </svg>
);


interface HomeChurchMember {
    name: string;
    phone: string;
    gender: 'male' | 'female' | 'other';
    category: 'kid' | 'youth' | 'parent';
}

interface HomeChurch {
  id: string;
  groupName: string;
  leaderName: string;
  location: string;
  members: HomeChurchMember[];
  createdAt: Timestamp;
}

interface GroupStats {
    men: number;
    women: number;
    youth: number;
    kids: number;
}

export default function HomeChurchesPage() {
  const firestore = useFirestore();
  const [searchTerm, setSearchTerm] = useState('');

  const homeChurchesQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'homeChurches'), orderBy('createdAt', 'desc'));
  }, [firestore]);

  const { data: homeChurches, isLoading, error } = useCollection<HomeChurch>(homeChurchesQuery);

  const filteredHomeChurches = useMemo(() => {
    if (!homeChurches) return [];
    if (!searchTerm) return homeChurches;

    const lowercasedFilter = searchTerm.toLowerCase();
    return homeChurches.filter((group) => {
      return (
        group.groupName.toLowerCase().includes(lowercasedFilter) ||
        group.leaderName.toLowerCase().includes(lowercasedFilter) ||
        group.location.toLowerCase().includes(lowercasedFilter)
      );
    });
  }, [homeChurches, searchTerm]);

  const getGroupStats = (members: HomeChurchMember[]): GroupStats => {
    return members.reduce<GroupStats>((acc, member) => {
        if (member.category === 'parent') {
            if (member.gender === 'male') acc.men++;
            else if (member.gender === 'female') acc.women++;
        } else if (member.category === 'youth') {
            acc.youth++;
        } else if (member.category === 'kid') {
            acc.kids++;
        }
        return acc;
    }, { men: 0, women: 0, youth: 0, kids: 0 });
  };
  
  const cardClassName = "bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl shadow-xl flex flex-col";

  const statCardClassName = "bg-slate-900/50 p-3 rounded-lg flex items-center gap-3 transition-colors";

  return (
    <Card className={cardClassName}>
      <CardHeader>
        <CardTitle>Home Church Registrations</CardTitle>
        <CardDescription>A list of all registered home church groups and their member demographics.</CardDescription>
        <div className="relative mt-4">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search by group name, leader, or location..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9"
            />
        </div>
      </CardHeader>
      <CardContent>
        {isLoading && (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-40 w-full" />)}
          </div>
        )}

        {error && (
          <Alert variant="destructive">
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{error.message}</AlertDescription>
          </Alert>
        )}

        {filteredHomeChurches && filteredHomeChurches.length === 0 && !isLoading && (
          <div className="text-center py-10 border-2 border-dashed rounded-lg">
            <Home className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-white">
              {searchTerm ? 'No Matching Home Churches' : 'No Home Churches Found'}
            </h3>
            <p className="mt-1 text-sm text-gray-400">
              {searchTerm ? 'Try adjusting your search terms.' : 'New home church registrations will appear here.'}
            </p>
          </div>
        )}
        
        {filteredHomeChurches && (
             <Accordion type="single" collapsible className="w-full space-y-4">
                {filteredHomeChurches.map((group) => {
                    const stats = getGroupStats(group.members);
                    return (
                        <AccordionItem value={group.id} key={group.id} className="border-none rounded-xl bg-slate-800/50 shadow-lg">
                            <AccordionTrigger className="p-4 hover:no-underline rounded-t-xl">
                                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-4 text-left w-full">
                                    <Home className="w-8 h-8 text-primary flex-shrink-0"/>
                                    <div className="flex-1">
                                        <p className="text-lg sm:text-xl font-semibold text-white">{group.groupName}</p>
                                        <div className="text-xs sm:text-sm text-gray-300 flex flex-wrap gap-x-4 gap-y-1">
                                          <span>Leader: {group.leaderName}</span>
                                          <span className="flex items-center"><MapPin className="mr-1.5 h-3 w-3" />{group.location}</span>
                                          <span className="flex items-center"><Users className="mr-1.5 h-3 w-3" />{group.members.length} Members Total</span>
                                        </div>
                                    </div>
                                </div>
                            </AccordionTrigger>
                            <AccordionContent className="px-4 md:px-6 pb-6 space-y-4">
                                
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                     <div className={statCardClassName}>
                                        <PersonStanding className="h-6 w-6 text-blue-400" />
                                        <div>
                                            <div className="text-2xl font-bold">{stats.men}</div>
                                            <div className="text-xs text-muted-foreground">Men</div>
                                        </div>
                                    </div>
                                    <div className={statCardClassName}>
                                        <FemaleIcon className="h-6 w-6 text-pink-400" />
                                        <div>
                                            <div className="text-2xl font-bold">{stats.women}</div>
                                            <div className="text-xs text-muted-foreground">Women</div>
                                        </div>
                                    </div>
                                     <div className={statCardClassName}>
                                        <YouthIcon className="h-6 w-6 text-green-400" />
                                        <div>
                                            <div className="text-2xl font-bold">{stats.youth}</div>
                                            <div className="text-xs text-muted-foreground">Youth</div>
                                        </div>
                                    </div>
                                     <div className={statCardClassName}>
                                        <Baby className="h-6 w-6 text-yellow-400" />
                                        <div>
                                            <div className="text-2xl font-bold">{stats.kids}</div>
                                            <div className="text-xs text-muted-foreground">Kids</div>
                                        </div>
                                    </div>
                                </div>

                                 <div className="w-full overflow-x-auto">
                                    <h4 className="font-semibold mb-2">Member List</h4>
                                    <ul className="space-y-2">
                                        {group.members.map((member, index) => (
                                            <li key={index} className="grid grid-cols-1 sm:grid-cols-3 items-start gap-2 sm:gap-3 p-3 bg-black/20 rounded-md">
                                                <div className="flex items-center gap-3">
                                                    <User className="w-4 h-4 text-primary/80 flex-shrink-0" />
                                                    <span className="font-medium">{member.name}</span>
                                                </div>
                                                <div className="flex items-center gap-3 pl-7 sm:pl-0">
                                                    <Phone className="w-4 h-4 text-primary/80 flex-shrink-0" />
                                                    <span className="text-gray-300">{member.phone}</span>
                                                </div>
                                                <div className="flex items-center gap-2 pl-7 sm:pl-0">
                                                    <Badge variant="outline" className="capitalize">{member.gender}</Badge>
                                                    <Badge variant="secondary" className="capitalize">{member.category}</Badge>
                                                </div>
                                            </li>
                                        ))}
                                    </ul>
                                    <p className="text-xs text-muted-foreground pt-4 mt-4 border-t border-white/10 flex items-center">
                                        <Clock className="mr-1.5 h-3 w-3" /> Registered on: {formatDetailedDate(group.createdAt)}
                                    </p>
                                 </div>
                            </AccordionContent>
                        </AccordionItem>
                    );
                })}
            </Accordion>
        )}
      </CardContent>
    </Card>
  );
}
