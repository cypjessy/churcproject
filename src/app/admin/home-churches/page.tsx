
'use client';

import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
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
import { Users, User, Clock, Home, Phone, MapPin } from 'lucide-react';
import { formatDetailedDate } from '@/lib/date-utils';
import { Badge } from '@/components/ui/badge';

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

export default function HomeChurchesPage() {
  const firestore = useFirestore();

  const homeChurchesQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'homeChurches'), orderBy('createdAt', 'desc'));
  }, [firestore]);

  const { data: homeChurches, isLoading, error } = useCollection<HomeChurch>(homeChurchesQuery);
  
  const cardClassName = "bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl shadow-xl";

  return (
    <Card className={cardClassName}>
      <CardHeader>
        <CardTitle>Home Church Registrations</CardTitle>
        <CardDescription>A list of all registered home church groups.</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading && (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-24 w-full" />)}
          </div>
        )}

        {error && (
          <Alert variant="destructive">
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{error.message}</AlertDescription>
          </Alert>
        )}

        {homeChurches && homeChurches.length === 0 && !isLoading && (
          <div className="text-center py-10 border-2 border-dashed rounded-lg">
            <Home className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-white">No Home Churches Found</h3>
            <p className="mt-1 text-sm text-gray-400">New home church registrations will appear here.</p>
          </div>
        )}
        
        {homeChurches && (
             <Accordion type="single" collapsible className="w-full space-y-4">
                {homeChurches.map((group) => (
                    <AccordionItem value={group.id} key={group.id} className="border-none rounded-xl bg-slate-800/50 shadow-lg">
                        <AccordionTrigger className="p-4 hover:no-underline rounded-t-xl">
                            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-4 text-left">
                                <Home className="w-8 h-8 text-primary flex-shrink-0"/>
                                <div>
                                    <p className="text-lg sm:text-xl font-semibold text-white">{group.groupName}</p>
                                    <div className="text-xs sm:text-sm text-gray-300 flex flex-wrap gap-x-4 gap-y-1">
                                      <span>Leader: {group.leaderName}</span>
                                      <span className="flex items-center"><MapPin className="mr-1.5 h-3 w-3" />{group.location}</span>
                                      <span>{group.members.length} Members</span>
                                    </div>
                                </div>
                            </div>
                        </AccordionTrigger>
                        <AccordionContent className="px-4 md:px-6 pb-6">
                             <div className="w-full overflow-x-auto">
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
                ))}
            </Accordion>
        )}
      </CardContent>
    </Card>
  );
}
