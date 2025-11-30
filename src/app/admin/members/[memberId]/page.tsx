
'use client';

import React, { useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAdmin } from '@/contexts/admin-context';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, User, Mail, Phone, Wallet, HandCoins, Users, Briefcase, Heart, Home, Wifi, VenetianMask, Hash } from 'lucide-react';
import { GivingsTable } from '@/components/admin/givings/givings-table';
import type { Member, Giving } from '@/contexts/admin-context';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

const StatCard = ({ title, value, icon: Icon, isLoading }: { title: string; value: string; icon: React.ElementType; isLoading: boolean; }) => {
    if (isLoading) {
        return (
            <Card>
                <CardContent className="pt-6">
                    <Skeleton className="h-24" />
                </CardContent>
            </Card>
        );
    }
    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{title}</CardTitle>
                <Icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">{value}</div>
            </CardContent>
        </Card>
    );
};


export default function MemberProfilePage() {
    const router = useRouter();
    const params = useParams();
    const { memberId } = params;
    const { members, givings, families, isLoading } = useAdmin();

    const member = useMemo(() => {
        return members.find(m => m.id === memberId) as Member | undefined;
    }, [members, memberId]);

    const memberGivings = useMemo(() => {
        if (!member) return [];
        return givings.filter(g => g.memberId === member.id) as Giving[];
    }, [givings, member]);

    const familyInfo = useMemo(() => {
        if (!member || !member.familyId) return null;
        
        const family = families.find(f => f.id === member.familyId);
        if (!family) return null;

        const familyMembers = members.filter(m => m.familyId === member.familyId && m.id !== member.id);
        return {
            ...family,
            members: familyMembers
        };

    }, [member, families, members]);

    const memberStats = useMemo(() => {
        const totalGivings = memberGivings.reduce((sum, g) => sum + g.amount, 0);
        const totalTithe = memberGivings.filter(g => g.givingType === 'Tithe').reduce((sum, g) => sum + g.amount, 0);
        const totalOffering = memberGivings.filter(g => g.givingType === 'Offering').reduce((sum, g) => sum + g.amount, 0);
        return { totalGivings, totalTithe, totalOffering };
    }, [memberGivings]);

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'KES' }).format(amount);
    }

    const memberDetails = [
      { icon: Hash, label: "Member #", value: member?.memberNumber },
      { icon: Mail, label: "Email", value: member?.email },
      { icon: Phone, label: "Phone", value: member?.phone },
      { icon: Briefcase, label: "Occupation", value: member?.occupation },
      { icon: Heart, label: "Gender", value: member?.gender, isCapitalized: true },
      { icon: Users, label: "Category", value: member?.category, isCapitalized: true },
      { icon: member?.attendanceType === 'online' ? Wifi : Home, label: "Attendance", value: member?.attendanceType, isCapitalized: true },
    ];


    if (isLoading) {
        return (
            <div className="space-y-6">
                <Skeleton className="h-10 w-24" />
                <Skeleton className="h-48 w-full" />
                <div className="grid gap-4 md:grid-cols-3">
                    <Skeleton className="h-28 w-full" />
                    <Skeleton className="h-28 w-full" />
                    <Skeleton className="h-28 w-full" />
                </div>
                <Skeleton className="h-96 w-full" />
            </div>
        )
    }

    if (!member) {
        return (
            <div className="text-center">
                <h2 className="text-2xl font-bold">Member not found</h2>
                <p className="text-muted-foreground">The requested member could not be found.</p>
                <Button onClick={() => router.push('/admin/members')} className="mt-4">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to Members
                </Button>
            </div>
        )
    }

    return (
        <div className="space-y-6">
             <Button variant="outline" onClick={() => router.push('/admin/members')}>
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to All Members
            </Button>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-3xl flex items-center gap-3">
                                <User className="h-8 w-8" />
                                {member.name}
                            </CardTitle>
                            <CardDescription>Member Profile & Giving History</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-3 border-t pt-6 grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-3">
                            {memberDetails.map(detail => detail.value && (
                                <div key={detail.label} className="flex items-center text-muted-foreground">
                                    <detail.icon className="mr-3 h-4 w-4" />
                                    <span className="text-foreground font-medium mr-2">{detail.label}:</span>
                                    <span className={cn("text-foreground", detail.isCapitalized && 'capitalize')}>{detail.value}</span>
                                </div>
                            ))}
                        </CardContent>
                    </Card>

                    {familyInfo && (
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-2xl flex items-center gap-3">
                                    <Users className="h-6 w-6" />
                                    Family Unit: {familyInfo.familyName}
                                </CardTitle>
                                <CardDescription>Other members registered in this household.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                {familyInfo.members.length > 0 ? (
                                    <div className="space-y-2">
                                        {familyInfo.members.map(famMember => (
                                            <Link key={famMember.id} href={`/admin/members/${famMember.id}`}>
                                                <div className="flex items-center justify-between p-3 rounded-md hover:bg-accent">
                                                    <div className="flex items-center gap-3">
                                                        <User className="h-4 w-4 text-muted-foreground"/>
                                                        <span className="font-medium text-foreground">{famMember.name}</span>
                                                    </div>
                                                    <Badge variant="secondary" className="capitalize">{famMember.familyRole || 'Member'}</Badge>
                                                </div>
                                            </Link>
                                        ))}
                                    </div>
                                ): (
                                    <p className="text-muted-foreground text-sm">No other family members are linked to this household.</p>
                                )}
                            </CardContent>
                        </Card>
                    )}
                </div>

                <div className="space-y-6">
                    <StatCard title="Total Giving" value={formatCurrency(memberStats.totalGivings)} icon={Wallet} isLoading={isLoading} />
                    <StatCard title="Total Tithe" value={formatCurrency(memberStats.totalTithe)} icon={HandCoins} isLoading={isLoading} />
                    <StatCard title="Total Offering" value={formatCurrency(memberStats.totalOffering)} icon={HandCoins} isLoading={isLoading} />
                </div>
            </div>

            <GivingsTable data={memberGivings} isLoading={isLoading} />
        </div>
    )
}
