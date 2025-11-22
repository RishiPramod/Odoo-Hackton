'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import Layout from '@/components/Layout';
import Link from 'next/link';

export default function OperationsPage() {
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
        <h1 className="text-3xl font-bold text-primary">Operations</h1>
        <p className="text-white">Operation can be perform Submenu:</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Link
            href="/operations/receipts"
            className="border-2 border-primary rounded-lg p-6 hover:bg-primary hover:text-white transition-colors"
          >
            <h2 className="text-2xl font-semibold mb-2">1. Receipt</h2>
            <p className="text-sm">Manage incoming stock</p>
          </Link>
          <Link
            href="/operations/deliveries"
            className="border-2 border-primary rounded-lg p-6 hover:bg-primary hover:text-white transition-colors"
          >
            <h2 className="text-2xl font-semibold mb-2">2. Delivery</h2>
            <p className="text-sm">Manage outgoing stock</p>
          </Link>
        </div>
      </div>
    </Layout>
  );
}

