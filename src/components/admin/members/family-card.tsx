
'use client';

import React, { useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { ChevronDown, Home, User, Phone } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import type { DocumentData } from 'firebase/firestore';
import { useAdmin } from '@/contexts/admin-context';
import Link from 'next/link';
import { cn } from '@/lib/utils';

interface FamilyCardProps {
  family: DocumentData;
  isExpanded: boolean;
  onToggle: () => void;
}

export function FamilyCard({ family, isExpanded, onToggle }: FamilyCardProps) {
  const { members: allMembers } = useAdmin();

  const familyMembers = useMemo(() => {
    return allMembers.filter(m => m.familyId === family.id);
  }, [allMembers, family.id]);

  const head = useMemo(() => {
    return familyMembers.find(m => m.id === family.headOfHouseholdId) || familyMembers[0];
  }, [familyMembers, family.headOfHouseholdId]);
  
  const familyName = family.familyName || (head ? `${head.name.split(' ').pop()} Household` : 'Unknown Family');

  const getCategoryVariant = (category: string) => {
    switch (category) {
      case 'parent': return 'default';
      case 'youth': return 'secondary';
      case 'kid': return 'outline';
      default: return 'secondary';
    }
  };

  return (
    <Collapsible
        open={isExpanded}
        onOpenChange={onToggle}
        className="mb-4"
    >
        <Card className="bg-card border-border overflow-hidden transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl hover:shadow-primary/20">
            <div className="flex justify-between items-center p-4">
                 <div className="flex items-center gap-4 flex-grow">
                    <div className="p-3 bg-accent rounded-full">
                        <Home className="h-5 w-5 text-muted-foreground" />
                    </div>
                    <div>
                        <h4 className="font-bold text-foreground text-lg">{familyName}</h4>
                        <p className="text-sm text-muted-foreground">{familyMembers.length} Members</p>
                    </div>
                </div>
                 <CollapsibleTrigger asChild>
                    <div className="flex items-center gap-2">
                        <div className="hidden md:flex items-center gap-2 text-sm text-foreground">
                            <User className="h-4 w-4 text-muted-foreground" />
                            <span>Head: {head ? head.name : 'N/A'}</span>
                        </div>
                        <Button variant="ghost" size="icon" className="transition-transform duration-200" style={{ transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)'}}>
                        <ChevronDown className="h-5 w-5" />
                        </Button>
                    </div>
                 </CollapsibleTrigger>
            </div>
            
            <CollapsibleContent>
                <div className="border-t border-border bg-background/50 p-4">
                <h4 className="font-medium text-foreground mb-3 text-md border-b border-border pb-2">Family Members</h4>
                <div className="space-y-2">
                    {familyMembers.length > 0 ? (
                    familyMembers.map((member: any) => (
                        <div key={member.id} className="flex flex-col sm:flex-row justify-between sm:items-center p-3 rounded-lg hover:bg-accent">
                        <div className="flex items-center gap-3">
                            <div className={`h-8 w-8 rounded-full flex items-center justify-center ${
                            member.gender === 'male' ? 'bg-blue-500/20 text-blue-400' : 'bg-pink-500/20 text-pink-400'
                            }`}>
                            <User className="h-4 w-4" />
                            </div>
                            <div>
                            <Link href={`/admin/members/${member.id}`} className="font-semibold text-foreground hover:underline">{member.name}</Link>
                            <p className="text-xs text-muted-foreground capitalize">{member.familyRole || 'Member'}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-4 mt-2 sm:mt-0">
                            <p className="hidden sm:flex items-center gap-2 text-sm text-foreground">
                            <Phone className="h-4 w-4 text-muted-foreground" />
                            {member.phone}
                            </p>
                            <Badge variant={getCategoryVariant(member.category)} className="capitalize">
                            {member.category}
                            </Badge>
                        </div>
                        </div>
                    ))
                    ) : (
                    <p className="text-center text-muted-foreground py-4">This family has no members listed.</p>
                    )}
                </div>
                </div>
            </CollapsibleContent>
        </Card>
    </Collapsible>
  );
}
