'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import Layout from '@/components/Layout';
import { moveHistoryApi } from '@/lib/moveHistory';
import { StockLedger } from '@/types';

export default function MoveHistoryPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [history, setHistory] = useState<StockLedger[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    operationType: '',
    startDate: '',
    endDate: '',
  });

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
      return;
    }

    if (user) {
      loadHistory();
    }
  }, [user, authLoading, router, filters]);

  const loadHistory = async () => {
    try {
      const response = await moveHistoryApi.getAll({
        operationType: filters.operationType || undefined,
        startDate: filters.startDate || undefined,
        endDate: filters.endDate || undefined,
      });
      if (response.success && response.data) {
        setHistory(response.data);
      }
    } catch (error) {
      console.error('Failed to load move history:', error);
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
        <h1 className="text-3xl font-bold text-primary">Move History</h1>

        <div className="flex gap-4">
          <select
            value={filters.operationType}
            onChange={(e) => setFilters({ ...filters, operationType: e.target.value })}
            className="px-4 py-2 bg-background-secondary border border-primary text-white rounded"
          >
            <option value="">All Operations</option>
            <option value="Receipt">Receipt</option>
            <option value="Delivery">Delivery</option>
            <option value="Transfer">Transfer</option>
            <option value="Adjustment">Adjustment</option>
          </select>
          <input
            type="date"
            value={filters.startDate}
            onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
            className="px-4 py-2 bg-background-secondary border border-primary text-white rounded"
            placeholder="Start Date"
          />
          <input
            type="date"
            value={filters.endDate}
            onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
            className="px-4 py-2 bg-background-secondary border border-primary text-white rounded"
            placeholder="End Date"
          />
        </div>

        <div className="border border-primary rounded-lg overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-primary">
                <th className="px-4 py-3 text-left text-white">Date</th>
                <th className="px-4 py-3 text-left text-white">Operation</th>
                <th className="px-4 py-3 text-left text-white">Reference</th>
                <th className="px-4 py-3 text-left text-white">Product</th>
                <th className="px-4 py-3 text-left text-white">Location</th>
                <th className="px-4 py-3 text-left text-white">Quantity</th>
              </tr>
            </thead>
            <tbody>
              {history.map((entry) => (
                <tr key={entry._id} className="border-b border-primary/30">
                  <td className="px-4 py-3 text-white">
                    {new Date(entry.date).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3 text-white">{entry.operationType}</td>
                  <td className="px-4 py-3 text-white">{entry.reference}</td>
                  <td className="px-4 py-3 text-white">{entry.productId}</td>
                  <td className="px-4 py-3 text-white">{entry.locationId}</td>
                  <td className={`px-4 py-3 ${entry.quantity >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                    {entry.quantity > 0 ? '+' : ''}{entry.quantity}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Layout>
  );
}

