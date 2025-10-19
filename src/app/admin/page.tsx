
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAdmin } from '@/contexts/admin-context';
import ChurchLoader from '@/components/ChurchLoader';

export default function AdminRootPage() {
  const router = useRouter();
  const { isLoading, currentUserRole } = useAdmin();

  useEffect(() => {
    if (!isLoading && currentUserRole) {
      if (currentUserRole.role === 'leader') {
        const departmentPath = currentUserRole.department?.replace(/\s+/g, '-').toLowerCase();
        if (departmentPath) {
          router.replace(`/admin/${departmentPath}`);
        } else {
          // Fallback if department is not set for a leader, though this shouldn't happen with current UI
          router.replace('/admin/dashboard'); 
        }
      } else {
        router.replace('/admin/dashboard');
      }
    }
  }, [isLoading, currentUserRole, router]);

  // Display a loader while context initializes and redirect occurs.
  return <ChurchLoader message="Loading Command Center..." />;
}
