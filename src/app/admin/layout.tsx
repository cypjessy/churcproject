
'use client';

import React from 'react';
import { AdminProvider } from '@/contexts/admin-context';
import AdminLayoutClient from '@/components/admin/admin-layout-client';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AdminProvider>
      <AdminLayoutClient>{children}</AdminLayoutClient>
    </AdminProvider>
  );
}
