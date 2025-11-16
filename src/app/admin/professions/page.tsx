
'use client';

import React, { useMemo, useState } from 'react';
import { useAdmin } from '@/contexts/admin-context';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent } from '@/components/ui/card';
import { Briefcase, User, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';

const ProfessionCard = ({ member }: { member: any }) => (
    <Card className="bg-card border-border">
        <CardContent className="p-4 flex items-center gap-4">
            <div className="p-3 bg-accent rounded-full">
                <User className="h-5 w-5 text-muted-foreground" />
            </div>
            <div>
                <p className="font-bold text-foreground">{member.name}</p>
                <p className="text-sm text-muted-foreground flex items-center gap-2">
                    <Briefcase className="h-4 w-4" />
                    {member.occupation}
                </p>
            </div>
        </CardContent>
    </Card>
);

export default function ProfessionsPage() {
    const { members, isLoading } = useAdmin();
    const [searchTerm, setSearchTerm] = useState('');

    const professionalMembers = useMemo(() => {
        if (!members) return [];
        let filtered = members.filter(m => m.occupation && m.occupation.trim() !== '');

        if (searchTerm) {
            const lowercasedFilter = searchTerm.toLowerCase();
            filtered = filtered.filter(member =>
                member.name.toLowerCase().includes(lowercasedFilter) ||
                member.occupation.toLowerCase().includes(lowercasedFilter)
            );
        }

        return filtered.sort((a, b) => a.name.localeCompare(b.name));
    }, [members, searchTerm]);

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-foreground">Member Professions</h1>
                <p className="text-muted-foreground mt-2">
                    A directory of professions and skills within the congregation.
                </p>
            </div>

             <Card>
                <CardContent className="pt-6">
                    <div className="relative w-full max-w-sm">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="Search by name or profession..."
                            className="pl-10"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </CardContent>
            </Card>

            {isLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-24 w-full" />)}
                </div>
            ) : professionalMembers.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {professionalMembers.map(member => (
                        <ProfessionCard key={member.id} member={member} />
                    ))}
                </div>
            ) : (
                <Card>
                    <CardContent className="pt-6 text-center text-muted-foreground py-10">
                        <Briefcase className="h-12 w-12 mx-auto mb-4" />
                        <p>No members with listed professions found.</p>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
