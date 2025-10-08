'use client';

import React from 'react';
import { AdminProvider } from '@/contexts/admin-context';
import { RealTimeProvider } from '@/contexts/realtime-context';
import AdminLayoutClient from '@/components/admin/admin-layout-client';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RealTimeProvider>
      <AdminProvider>
        <AdminLayoutClient>{children}</AdminLayoutClient>
      </AdminProvider>
    </RealTimeProvider>
  );
}
