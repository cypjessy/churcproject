
'use client';

import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { useAdmin } from '@/contexts/admin-context';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { collection, query, orderBy, limit, startAfter, getDocs, DocumentData } from 'firebase/firestore';
import { useFirestore } from '@/firebase';
import { HandCoins, Wallet, PlusCircle, Settings } from 'lucide-react';
import { GivingsTable } from '@/components/admin/givings/givings-table';
import { ManageGivingTypesDialog } from '@/components/admin/givings/manage-giving-types-dialog';
import { RecordGivingDialog } from '@/components/admin/givings/record-giving-dialog';
import type { Giving } from '@/contexts/admin-context';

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

const PAGE_SIZE = 20;

export default function GivingsPage() {
    const { givingTypes, isDataLoading: isAdminDataLoading } = useAdmin();
    const [isManageTypesOpen, setManageTypesOpen] = useState(false);
    const [isRecordGivingOpen, setRecordGivingOpen] = useState(false);
    const firestore = useFirestore();

    const [givings, setGivings] = useState<DocumentData[]>([]);
    const [lastDoc, setLastDoc] = useState<DocumentData | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [hasMore, setHasMore] = useState(true);

    const fetchGivings = useCallback(async (isInitial = false) => {
        if (!firestore) return;

        setIsLoading(true);
        try {
            let q = query(collection(firestore, 'givings'), orderBy('date', 'desc'));
            const queryWithPagination = lastDoc && !isInitial
                ? query(q, startAfter(lastDoc), limit(PAGE_SIZE))
                : query(q, limit(PAGE_SIZE));
            
            const snapshot = await getDocs(queryWithPagination);
            const newGivings = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

            setGivings(prev => isInitial ? newGivings : [...prev, ...newGivings]);
            setLastDoc(snapshot.docs[snapshot.docs.length - 1]);
            setHasMore(newGivings.length === PAGE_SIZE);

        } catch (error) {
            console.error("Error fetching givings: ", error);
        } finally {
            setIsLoading(false);
        }
    }, [firestore, lastDoc]);

    useEffect(() => {
        fetchGivings(true);
    }, [firestore]); // Note: fetchGivings is not in deps array to avoid re-fetching on `lastDoc` change
    
    const handleGivingRecorded = () => {
        fetchGivings(true);
    }

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'KES' }).format(amount);
    }

    const givingStats = useMemo(() => {
        const totalGivings = givings.reduce((sum, g) => sum + g.amount, 0);

        const typeTotals = givingTypes.map(type => {
            const total = givings
                .filter(g => g.givingType === type.name)
                .reduce((sum, g) => sum + g.amount, 0);
            return { name: type.name, total };
        });

        return [
            { name: 'Total Givings', total: totalGivings },
            ...typeTotals
        ];
    }, [givings, givingTypes]);

    return (
        <div className="space-y-6">
            <ManageGivingTypesDialog isOpen={isManageTypesOpen} onOpenChange={setManageTypesOpen} />
            <RecordGivingDialog isOpen={isRecordGivingOpen} onOpenChange={setRecordGivingOpen} onGivingRecorded={handleGivingRecorded} />

            <div className="flex justify-between items-start flex-wrap gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-foreground">Givings & Tithes</h1>
                    <p className="text-muted-foreground mt-2">Record and manage all member contributions.</p>
                </div>
                <div className="flex gap-2">
                     <Button variant="outline" onClick={() => setManageTypesOpen(true)}>
                        <Settings className="mr-2 h-4 w-4" />
                        Manage Types
                    </Button>
                    <Button onClick={() => setRecordGivingOpen(true)}>
                        <PlusCircle className="mr-2 h-4 w-4" />
                        Record Giving
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                 {givingStats.map(stat => (
                    <StatCard 
                        key={stat.name}
                        title={stat.name} 
                        value={formatCurrency(stat.total)} 
                        icon={stat.name === 'Total Givings' ? Wallet : HandCoins} 
                        isLoading={isLoading || isAdminDataLoading} 
                    />
                ))}
            </div>

            <GivingsTable data={givings as Giving[]} isLoading={isLoading && givings.length === 0} />
             {hasMore && !isLoading && (
                <div className="text-center mt-6">
                    <Button onClick={() => fetchGivings()} variant="outline">Load More</Button>
                </div>
            )}
        </div>
    );
}
