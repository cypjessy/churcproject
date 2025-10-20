
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAdmin } from '@/contexts/admin-context';
import ChurchLoader from '@/components/ChurchLoader';

export default function AdminRootPage() {
  const router = useRouter();
  const { isLoading, currentUserRole } = useAdmin();

  useEffect(() => {
    if (!isLoading) {
      if (currentUserRole?.role === 'superadmin') {
        router.replace('/admin/dashboard');
      } else if (currentUserRole?.role === 'leader' && currentUserRole.department) {
        const departmentPath = currentUserRole.department.replace(/\s+/g, '-').toLowerCase();
        router.replace(`/admin/${departmentPath}`);
      } else if (currentUserRole?.role === 'gallery') {
        router.replace('/admin/gallery');
      } else if (currentUserRole) {
        router.replace('/admin/dashboard');
      }
    }
  }, [isLoading, currentUserRole, router]);

  if (isLoading) {
    return <ChurchLoader message="Loading Command Center..." />;
  }

  return null;
}

    