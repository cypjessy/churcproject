
'use client';

import React, { useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAdmin } from '@/contexts/admin-context';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, User, Mail, Phone, Wallet, HandCoins } from 'lucide-react';
import { GivingsTable } from '@/components/admin/givings/givings-table';
import type { Member, Giving } from '@/contexts/admin-context';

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
    const { members, givings, isLoading } = useAdmin();

    const member = useMemo(() => {
        return members.find(m => m.id === memberId) as Member | undefined;
    }, [members, memberId]);

    const memberGivings = useMemo(() => {
        return givings.filter(g => g.memberId === memberId) as Giving[];
    }, [givings, memberId]);

    const memberStats = useMemo(() => {
        const totalGivings = memberGivings.reduce((sum, g) => sum + g.amount, 0);
        const totalTithe = memberGivings.filter(g => g.givingType === 'Tithe').reduce((sum, g) => sum + g.amount, 0);
        const totalOffering = memberGivings.filter(g => g.givingType === 'Offering').reduce((sum, g) => sum + g.amount, 0);
        return { totalGivings, totalTithe, totalOffering };
    }, [memberGivings]);

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'KES' }).format(amount);
    }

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
            <Card>
                <CardHeader>
                    <CardTitle className="text-3xl flex items-center gap-3">
                        <User className="h-8 w-8" />
                        {member.name}
                    </CardTitle>
                     <CardDescription>Member Profile & Giving History</CardDescription>
                </CardHeader>
                <CardContent className="space-y-2 border-t pt-6">
                     <div className="flex items-center text-muted-foreground">
                        <Mail className="mr-3 h-4 w-4" />
                        <span>{member.email}</span>
                    </div>
                    <div className="flex items-center text-muted-foreground">
                        <Phone className="mr-3 h-4 w-4" />
                        <span>{member.phone}</span>
                    </div>
                </CardContent>
            </Card>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                <StatCard title="Total Giving" value={formatCurrency(memberStats.totalGivings)} icon={Wallet} isLoading={isLoading} />
                <StatCard title="Total Tithe" value={formatCurrency(memberStats.totalTithe)} icon={HandCoins} isLoading={isLoading} />
                <StatCard title="Total Offering" value={formatCurrency(memberStats.totalOffering)} icon={HandCoins} isLoading={isLoading} />
            </div>

            <GivingsTable data={memberGivings} isLoading={isLoading} />
        </div>
    )
}
