
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAdmin } from '@/contexts/admin-context';
import ChurchLoader from '@/components/ChurchLoader';

export default function AdminRootPage() {
  const router = useRouter();
  const { isLoading, currentUserRole } = useAdmin();

  useEffect(() => {
    // We only perform the redirect logic once the main loading (auth + role check) is complete.
    if (!isLoading) {
      if (currentUserRole?.role === 'superadmin') {
        router.replace('/admin/dashboard');
      } else if (currentUserRole?.role === 'leader' && currentUserRole.department) {
        const departmentPath = currentUserRole.department.replace(/\s+/g, '-').toLowerCase();
        router.replace(`/admin/${departmentPath}`);
      } else if (currentUserRole) {
        // Fallback for any other authenticated role without a specific redirect logic.
        router.replace('/admin/dashboard');
      } else {
        // If there's no role and no user, we might be in an unauthenticated state.
        // The AdminProvider's own effect will handle redirecting to home '/'.
        // This avoids a flash of the loader on the admin root before redirecting out.
      }
    }
  }, [isLoading, currentUserRole, router]);

  // Display a loader ONLY while the initial role check is happening.
  // Once `isLoading` is false, the `useEffect` above will handle the redirect.
  if (isLoading) {
    return <ChurchLoader message="Loading Command Center..." />;
  }

  // Render nothing while redirecting to avoid flashing content.
  // The user should be redirected by the useEffect before this is visible for long.
  return null;
}
