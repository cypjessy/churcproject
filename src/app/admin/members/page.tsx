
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
  Loader2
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
      <Card className="bg-white/10 backdrop-blur-lg border border-white/20 hover:shadow-lg transition-all duration-200 hover:scale-105">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-300 dark:text-slate-400">
                {title}
              </p>
              <p className="text-2xl font-bold text-white dark:text-white mt-1">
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

const FamilyCard = ({ family, members, isExpanded, onToggle }: { family: any, members: any[], isExpanded: boolean, onToggle: () => void }) => {
  const head = members.find(m => m.id === family.headOfHouseholdId) || members[0];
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
    <Card className="mb-4 !p-0 overflow-hidden">
      <div
        className="flex flex-col sm:flex-row justify-between sm:items-center p-4 cursor-pointer hover:bg-white/10 transition-colors"
        onClick={onToggle}
      >
        <div className="flex items-center gap-4">
          {isExpanded ? <ChevronDown className="h-5 w-5 text-white flex-shrink-0" /> : <ChevronRight className="h-5 w-5 text-white flex-shrink-0" />}
          <div>
            <h4 className="font-bold text-white">{familyName}</h4>
            <p className="text-sm text-slate-300">
              {head ? `Head: ${head.name}` : 'No head assigned'} • {members.length} member{members.length > 1 ? 's' : ''}
            </p>
          </div>
        </div>
        <div className="text-left sm:text-right mt-2 sm:mt-0">
          <p className="text-sm text-slate-200">{head?.phone || family.primaryPhoneNumber}</p>
        </div>
      </div>
      {isExpanded && (
        <div className="border-t border-white/10 p-4 bg-black/20">
          <h4 className="font-medium text-white mb-3">Family Members</h4>
          <ul className="space-y-2">
            {members.map(member => (
              <li key={member.id} className="flex flex-col sm:flex-row justify-between sm:items-center text-slate-200 p-2 rounded-md hover:bg-white/5">
                <div className="flex items-center gap-3 mb-2 sm:mb-0">
                    <div className={`h-8 w-8 rounded-full flex items-center justify-center ${
                        member.gender === 'male'
                            ? 'bg-blue-100/10 text-blue-300'
                            : 'bg-pink-100/10 text-pink-300'
                    }`}>
                        <User className="h-4 w-4" />
                    </div>
                    <div>
                        <span className="font-semibold">{member.name}</span>
                        <span className="text-xs text-slate-400 ml-2">({member.familyRole || 'Member'})</span>
                    </div>
                </div>
                <div className="flex items-center gap-4">
                    <Badge variant={getCategoryVariant(member.category)} className="capitalize">
                      {member.category}
                    </Badge>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Card>
  );
};

const filterCategories = [
    { value: 'all', label: 'All Members', icon: Users, color: 'bg-slate-700' },
    { value: 'men', label: 'Men', icon: User, color: 'bg-blue-600' },
    { value: 'women', label: 'Women', icon: User, color: 'bg-pink-600' },
    { value: 'youth', label: 'Youth', icon: Users, color: 'bg-green-600' },
    { value: 'kids', label: 'Kids', icon: Baby, color: 'bg-amber-600' },
    { value: 'families', label: 'Families', icon: Home, color: 'bg-purple-600' },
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
  const { members, families: allFamilies, isLoading, refetchMembers, stats, setAddMemberSheetOpen } = useAdmin();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [familySearchTerm, setFamilySearchTerm] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);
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
    const lowercasedFilter = searchTerm.toLowerCase();
    return categoryFilteredMembers.filter(member =>
      (member.name && member.name.toLowerCase().includes(lowercasedFilter)) ||
      (member.email && member.email.toLowerCase().includes(lowercasedFilter)) ||
      (member.phone && member.phone.toLowerCase().includes(lowercasedFilter))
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
  
  const handleRefresh = async () => {
    setIsRefreshing(true);
    await refetchMembers();
    setTimeout(() => setIsRefreshing(false), 500);
  };
  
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
            await refetchMembers();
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
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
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
                  members={family.members}
                  isExpanded={expandedFamilies.has(family.id)}
                  onToggle={() => toggleFamilyExpansion(family.id)}
              />
            ))
          ) : (
            <Card>
                <CardContent className="pt-6 text-center text-slate-400 py-10">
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
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <Input
                            placeholder="Filter by name, email, or phone..."
                            className="pl-10 w-full"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <div className="flex items-center gap-4 w-full sm:w-auto">
                        <Button variant="outline" onClick={handleRefresh} disabled={isRefreshing} className="w-full sm:w-auto">
                            <RefreshCw className={`mr-2 h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} /> Refresh
                        </Button>
                        <div className="text-sm text-slate-400 whitespace-nowrap">
                            Showing {searchedMembers.length} results
                        </div>
                    </div>
                </div>
            </CardContent>
        </Card>
        <MembersTable data={searchedMembers} onRefresh={handleRefresh} />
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
            {filterCategories.map(({ value, label, icon: Icon, color }) => (
                <Button 
                    key={value}
                    onClick={() => setActiveTab(value)}
                    variant={activeTab === value ? 'default' : 'secondary'}
                    className={`rounded-full px-4 py-2 text-sm transition-all duration-200 ${
                        activeTab === value ? `${color} text-white shadow-md scale-105` : 'bg-slate-700/50 text-slate-300 hover:bg-slate-600/50'
                    }`}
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
          <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">Church Members</h1>
          <p className="text-slate-400 mt-1">View, search, and manage all registered members by categories.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline">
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
          <Button variant="outline" onClick={handleImportClick} disabled={isImporting}>
            {isImporting ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Upload className="mr-2 h-4 w-4" />
            )}
            Import
          </Button>

          <Button onClick={() => setAddMemberSheetOpen(true)}><PlusCircle className="mr-2 h-4 w-4" /> Add Member</Button>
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
