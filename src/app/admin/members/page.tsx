
'use client';

import React, { useState, useMemo, useCallback, useRef } from 'react';
import {
  Users,
  User,
  Baby,
  Home,
  ChevronDown,
  ChevronRight,
  FileDown,
  Upload,
  PlusCircle,
  Search,
  RefreshCw,
  Loader2,
  UserPlus
} from 'lucide-react';
import { useAdmin } from '@/contexts/admin-context';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { MembersTable } from '@/components/admin/members/members-table';
import { Badge } from '@/components/ui/badge';
import { useMediaQuery } from '@/hooks/use-media-query';
import { useFirestore } from '@/firebase';
import { useToast } from '@/hooks/use-toast';
import { writeBatch, collection, serverTimestamp, doc } from 'firebase/firestore';
import Papa from 'papaparse';
import * as z from 'zod';
import { FamilyCard } from '@/components/admin/members/family-card';
import { useRouter } from 'next/navigation';


// --- PAGE SPECIFIC COMPONENTS ---

const statConfigs = {
  totalMembers: { 
    label: 'Total Members', 
    icon: Users, 
    gradient: 'from-blue-500 to-cyan-500'
  },
  men: { 
    label: 'Men', 
    icon: User, 
    gradient: 'from-blue-500 to-indigo-500'
  },
  women: { 
    label: 'Women', 
    icon: User, 
    gradient: 'from-pink-500 to-rose-500'
  },
  youth: { 
    label: 'Youth', 
    icon: Users,
    gradient: 'from-green-500 to-emerald-500'
  },
  kids: { 
    label: 'Kids', 
    icon: Baby, 
    gradient: 'from-amber-500 to-orange-500'
  },
  totalFamilies: {
    label: 'Total Families',
    icon: Home,
    gradient: 'from-teal-500 to-cyan-500'
  }
};


const StatCard = ({ title, value, icon: Icon, gradient, isLoading }: { title: string, value: number, icon: React.ElementType, gradient: string, isLoading: boolean }) => {
    if (isLoading) {
        return (
            <Card>
                <CardContent className="pt-6">
                    <Skeleton className="h-24" />
                </CardContent>
            </Card>
        )
    }

    return (
      <Card className="bg-card border-border transition-all duration-200 hover:scale-105 hover:shadow-lg">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">
                {title}
              </p>
              <p className="text-2xl font-bold text-foreground mt-1">
                {value}
              </p>
            </div>
            <div className={`p-3 rounded-xl bg-gradient-to-br ${gradient}`}>
              <Icon className="h-6 w-6 text-white" />
            </div>
          </div>
        </CardContent>
      </Card>
    );
};

const filterCategories = [
    { value: 'all', label: 'All Members', icon: Users, color: 'bg-slate-700' },
    { value: 'families', label: 'Families', icon: Home, color: 'bg-purple-600' },
    { value: 'men', label: 'Men', icon: User, color: 'bg-blue-600' },
    { value: 'women', label: 'Women', icon: User, color: 'bg-pink-600' },
    { value: 'youth', label: 'Youth', icon: Users, color: 'bg-green-600' },
    { value: 'kids', label: 'Kids', icon: Baby, color: 'bg-amber-600' },
];

// Zod schema for validating imported member data
const importMemberSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  phone: z.string().min(1, 'Phone is required'),
  email: z.string().email('Invalid email'),
  gender: z.enum(['male', 'female', 'other']),
  category: z.enum(['kid', 'youth', 'parent']),
  attendanceType: z.enum(['online', 'physical']),
});

export default function ChurchMembersPage() {
  const { members, families: allFamilies, isLoading, stats, setAddToFamilyDialogOpen } = useAdmin();
  const firestore = useFirestore();
  const { toast } = useToast();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [familySearchTerm, setFamilySearchTerm] = useState('');
  const [isImporting, setIsImporting] = useState(false);
  const [expandedFamilies, setExpandedFamilies] = useState<Set<string>>(new Set());
  const isMobile = useMediaQuery("(max-width: 768px)");
  const fileInputRef = useRef<HTMLInputElement>(null);


  const categoryFilteredMembers = useMemo(() => {
    if (isLoading || !members) return [];
    
    switch (activeTab) {
      case 'men':
        return members.filter(m => m.gender === 'male');
      case 'women':
        return members.filter(m => m.gender === 'female');
      case 'youth':
        return members.filter(m => m.category === 'youth');
      case 'kids':
        return members.filter(m => m.category === 'kid');
      case 'all':
      default:
        return members;
    }
  }, [members, activeTab, isLoading]);

  const searchedMembers = useMemo(() => {
    if (!searchTerm) return categoryFilteredMembers;
    
    // Check if searching for a specific member number
    if (searchTerm.startsWith('#')) {
      const memberNumber = parseInt(searchTerm.substring(1), 10);
      if (!isNaN(memberNumber)) {
        return categoryFilteredMembers.filter(member => member.memberNumber === memberNumber);
      }
    }

    const lowercasedFilter = searchTerm.toLowerCase();
    return categoryFilteredMembers.filter(member =>
      (member.name && member.name.toLowerCase().includes(lowercasedFilter)) ||
      (member.email && member.email.toLowerCase().includes(lowercasedFilter)) ||
      (member.phone && member.phone.includes(searchTerm))
    );
  }, [categoryFilteredMembers, searchTerm]);

  const families = useMemo(() => {
    if (isLoading || !allFamilies || !members) return [];

    let familyData = allFamilies.map(family => ({
      ...family,
      members: members.filter(m => m.familyId === family.id)
    })).filter(family => family.members.length > 0);

    if (familySearchTerm) {
      const lowercasedFilter = familySearchTerm.toLowerCase();
      familyData = familyData.filter(family =>
        (family.familyName && family.familyName.toLowerCase().includes(lowercasedFilter)) ||
        family.members.some(m => m.name && m.name.toLowerCase().includes(lowercasedFilter))
      );
    }

    return familyData;
  }, [allFamilies, members, familySearchTerm, isLoading]);
  
  const toggleFamilyExpansion = (familyId: string) => {
    setExpandedFamilies(prev => {
      const newSet = new Set(prev);
      if (newSet.has(familyId)) {
        newSet.delete(familyId);
      } else {
        newSet.add(familyId);
      }
      return newSet;
    });
  };

  const handleExportCSV = () => {
    if (!members || members.length === 0) {
        toast({ title: "No data to export", variant: "destructive" });
        return;
    }
    const csv = Papa.unparse(members);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', 'members.csv');
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsImporting(true);
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: async (results) => {
        if (!firestore) {
          toast({ title: "Database not available", variant: "destructive" });
          setIsImporting(false);
          return;
        }

        const batch = writeBatch(firestore);
        const membersCollection = collection(firestore, 'members');
        let validRecords = 0;

        for (const record of results.data) {
          try {
            const validatedData = importMemberSchema.parse(record);
            const memberDocRef = doc(membersCollection);
            batch.set(memberDocRef, {
              ...validatedData,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
            validRecords++;
          } catch (e) {
            console.warn("Skipping invalid record:", record, e);
          }
        }

        if (validRecords > 0) {
          try {
            await batch.commit();
            toast({ title: "Import Successful", description: `${validRecords} members were successfully imported.` });
          } catch (e: any) {
            toast({ title: "Import Failed", description: e.message, variant: "destructive" });
          }
        } else {
          toast({ title: "Import Failed", description: "No valid member records found in the file.", variant: "destructive" });
        }
        
        setIsImporting(false);
        // Reset file input
        if(fileInputRef.current) fileInputRef.current.value = "";
      },
      error: (error) => {
        toast({ title: "Parsing Error", description: error.message, variant: "destructive" });
        setIsImporting(false);
      }
    });
  };

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="space-y-4 pt-6">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-96 w-full" />
        </div>
      );
    }

    if (activeTab === 'families') {
      return (
        <div className="pt-6">
          <Card className="mb-6">
              <CardContent className="pt-6">
                  <div className="relative w-full sm:w-auto flex-grow">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                          placeholder="Search by family name, member name..."
                          className="pl-10 w-full"
                          value={familySearchTerm}
                          onChange={(e) => setFamilySearchTerm(e.target.value)}
                      />
                  </div>
              </CardContent>
          </Card>
          {families.length > 0 ? (
            families.map((family) => (
              <FamilyCard
                  key={family.id}
                  family={family}
                  isExpanded={expandedFamilies.has(family.id)}
                  onToggle={() => toggleFamilyExpansion(family.id)}
              />
            ))
          ) : (
            <Card>
                <CardContent className="pt-6 text-center text-muted-foreground py-10">
                    No families found.
                </CardContent>
            </Card>
          )}
        </div>
      );
    }

    return (
      <div className="pt-6">
        <Card className="mb-6">
            <CardContent className="pt-6">
                <div className="flex flex-col sm:flex-row gap-4 justify-between items-center">
                    <div className="relative w-full sm:w-auto flex-grow">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="Search by name, email, or use # for member no."
                            className="pl-10 w-full"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <div className="text-sm text-muted-foreground whitespace-nowrap">
                        Showing {searchedMembers.length} results
                    </div>
                </div>
            </CardContent>
        </Card>
        <MembersTable data={searchedMembers} />
      </div>
    );
  };

  const statItems = ['totalMembers', 'men', 'women', 'youth', 'kids', 'totalFamilies'];

  const renderCategoryFilters = () => {
    if (isMobile) {
        const activeCategory = filterCategories.find(c => c.value === activeTab);
        return (
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="outline" className="w-full justify-between">
                       <div className="flex items-center gap-2">
                           {activeCategory && <activeCategory.icon className="h-4 w-4" />}
                           {activeCategory?.label || 'Select Category'}
                       </div>
                       <ChevronDown className="h-4 w-4" />
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-[--radix-dropdown-menu-trigger-width]">
                    {filterCategories.map(({ value, label, icon: Icon }) => (
                         <DropdownMenuItem key={value} onSelect={() => setActiveTab(value)}>
                            <Icon className="mr-2 h-4 w-4" />
                            {label}
                        </DropdownMenuItem>
                    ))}
                </DropdownMenuContent>
            </DropdownMenu>
        )
    }

    return (
         <div className="flex flex-wrap gap-3">
            {filterCategories.map(({ value, label, icon: Icon }) => (
                <Button 
                    key={value}
                    onClick={() => setActiveTab(value)}
                    variant={activeTab === value ? 'default' : 'secondary'}
                >
                    <Icon className="mr-2 h-4 w-4" />
                    {label}
                </Button>
            ))}
        </div>
    )
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row justify-between sm:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Church Members</h1>
          <p className="text-muted-foreground mt-1">View, search, and manage all registered members by categories.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="transition-transform hover:scale-105">
                <FileDown className="mr-2 h-4 w-4" /> Export
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={handleExportCSV}>Export as CSV</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileImport}
            className="hidden"
            accept=".csv"
          />
          <Button variant="outline" onClick={handleImportClick} disabled={isImporting} className="transition-transform hover:scale-105">
            {isImporting ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Upload className="mr-2 h-4 w-4" />
            )}
            Import
          </Button>

          <Button onClick={() => router.push('/admin/members/add')} className="transition-transform hover:scale-105 bg-gradient-to-r from-blue-500 to-blue-600 shadow-lg hover:shadow-blue-500/40"><UserPlus className="mr-2 h-4 w-4" /> Add New Member</Button>
          <Button onClick={() => setAddToFamilyDialogOpen(true)} className="transition-transform hover:scale-105 bg-gradient-to-r from-purple-500 to-purple-600 shadow-lg hover:shadow-purple-500/40"><Users className="mr-2 h-4 w-4" /> Add to Family</Button>

        </div>
      </header>

      <section className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4 mb-8">
        {statItems.map(statKey => {
            const config = statConfigs[statKey as keyof typeof statConfigs];
            const value = stats[statKey as keyof typeof stats];
            return (
                <StatCard 
                    key={statKey}
                    title={config.label}
                    value={value}
                    icon={config.icon}
                    gradient={config.gradient}
                    isLoading={isLoading}
                />
            )
        })}
      </section>

      <main>
        <div className="mb-6">
            {renderCategoryFilters()}
        </div>
        {renderContent()}
      </main>
    </div>
  );
}

    

    
