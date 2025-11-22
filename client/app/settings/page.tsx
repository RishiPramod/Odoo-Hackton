'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import Layout from '@/components/Layout';
import Link from 'next/link';

export default function SettingsPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  if (authLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-[400px]">
          <p className="text-white">Loading...</p>
        </div>
      </Layout>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <Layout>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-primary">Settings</h1>
        <div className="space-y-4">
          <Link
            href="/settings/warehouse"
            className="block border-2 border-primary rounded-lg p-4 hover:bg-primary hover:text-white transition-colors"
          >
            <h2 className="text-xl font-semibold">Warehouse</h2>
            <p className="text-sm">Manage warehouses and locations</p>
          </Link>
        </div>
      </div>
    </Layout>
  );
}

