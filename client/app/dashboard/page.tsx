'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import Layout from '@/components/Layout';
import KPICard from '@/components/KPICard';
import OperationWidget from '@/components/OperationWidget';
import { dashboardApi } from '@/lib/dashboard';
import { DashboardKPIs, DashboardFilters } from '@/lib/dashboard';

export default function DashboardPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [kpis, setKPIs] = useState<DashboardKPIs | null>(null);
  const [filters, setFilters] = useState<DashboardFilters | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
      return;
    }

    if (user) {
      loadDashboard();
    }
  }, [user, authLoading, router]);

  const loadDashboard = async () => {
    try {
      const [kpisResponse, filtersResponse] = await Promise.all([
        dashboardApi.getKPIs(),
        dashboardApi.getFilters(),
      ]);

      if (kpisResponse.success && kpisResponse.data) {
        setKPIs(kpisResponse.data);
      }
      if (filtersResponse.success && filtersResponse.data) {
        setFilters(filtersResponse.data);
      }
    } catch (error) {
      console.error('Failed to load dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  if (authLoading || loading) {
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
        <h1 className="text-3xl font-bold text-primary">Dashboard</h1>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {kpis && (
            <>
              <KPICard
                title="Total Products in Stock"
                value={kpis.totalProducts}
                color="primary"
              />
              <KPICard
                title="Low Stock Items"
                value={kpis.lowStockItems}
                color="yellow"
              />
              <KPICard
                title="Out of Stock Items"
                value={kpis.outOfStockItems}
                color="red"
              />
              <KPICard
                title="Pending Receipts"
                value={kpis.pendingReceipts}
                color="primary"
              />
              <KPICard
                title="Pending Deliveries"
                value={kpis.pendingDeliveries}
                color="primary"
              />
              <KPICard
                title="Scheduled Transfers"
                value={kpis.scheduledTransfers}
                color="green"
              />
            </>
          )}
        </div>

        {/* Operation Widgets */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <OperationWidget
            title="Receipt"
            toReceive={kpis?.pendingReceipts}
            late={1}
            operations={6}
          />
          <OperationWidget
            title="Delivery"
            toDeliver={kpis?.pendingDeliveries}
            late={1}
            waiting={2}
            operations={6}
          />
        </div>

        {/* Filters Section */}
        {filters && (
          <div className="border border-primary rounded-lg p-4">
            <h2 className="text-xl font-semibold text-primary mb-4">Dynamic Filters</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-white mb-2">Document Type</label>
                <select className="w-full px-4 py-2 bg-background-secondary border border-primary text-white rounded">
                  <option value="">All</option>
                  {filters.documentTypes.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-white mb-2">Status</label>
                <select className="w-full px-4 py-2 bg-background-secondary border border-primary text-white rounded">
                  <option value="">All</option>
                </select>
              </div>
              <div>
                <label className="block text-white mb-2">Warehouse</label>
                <select className="w-full px-4 py-2 bg-background-secondary border border-primary text-white rounded">
                  <option value="">All</option>
                  {filters.warehouses.map((wh) => (
                    <option key={wh.id} value={wh.id}>
                      {wh.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-white mb-2">Category</label>
                <select className="w-full px-4 py-2 bg-background-secondary border border-primary text-white rounded">
                  <option value="">All</option>
                  {filters.categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}

