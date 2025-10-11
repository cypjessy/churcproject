
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAdmin } from '@/contexts/admin-context';
import ChurchLoader from '@/components/ChurchLoader';

export default function AdminRootPage() {
  const router = useRouter();
  const { isLoading } = useAdmin();

  useEffect(() => {
    // Redirect to the dashboard page once context is ready.
    if (!isLoading) {
      router.replace('/admin/dashboard');
    }
  }, [isLoading, router]);

  // Display a loader while the admin context initializes and redirect occurs.
  return <ChurchLoader message="Loading Command Center..." />;
}
