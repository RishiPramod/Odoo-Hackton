'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import Layout from '@/components/Layout';
import { receiptApi } from '@/lib/receipts';
import { Receipt } from '@/types';

export default function ReceiptsPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [receipts, setReceipts] = useState<Receipt[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'list' | 'kanban'>('list');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
      return;
    }

    if (user) {
      loadReceipts();
    }
  }, [user, authLoading, router, statusFilter, search]);

  const loadReceipts = async () => {
    try {
      const response = await receiptApi.getAll({
        status: statusFilter || undefined,
        search: search || undefined,
      });
      if (response.success && response.data) {
        setReceipts(response.data);
      }
    } catch (error) {
      console.error('Failed to load receipts:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (receiptId: string, newStatus: 'Draft' | 'Ready' | 'Done') => {
    try {
      const receipt = receipts.find((r) => r._id === receiptId);
      if (!receipt) return;

      // Determine the action based on status transition
      if (receipt.status === 'Draft' && newStatus === 'Ready') {
        await receiptApi.moveToReady(receiptId);
      } else if (receipt.status === 'Ready' && newStatus === 'Done') {
        await receiptApi.validate(receiptId);
      } else {
        // For other transitions, just update the status
        await receiptApi.update(receiptId, { status: newStatus });
      }

      // Reload receipts to reflect the change
      await loadReceipts();
    } catch (error: any) {
      console.error('Failed to update status:', error);
      alert(error.response?.data?.message || 'Failed to update receipt status');
    }
  };

  const handleDragStart = (e: React.DragEvent, receiptId: string) => {
    e.dataTransfer.setData('receiptId', receiptId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e: React.DragEvent, targetStatus: 'Draft' | 'Ready' | 'Done') => {
    e.preventDefault();
    const receiptId = e.dataTransfer.getData('receiptId');
    if (receiptId) {
      handleStatusChange(receiptId, targetStatus);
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

  const groupedByStatus = {
    Draft: receipts.filter((r) => r.status === 'Draft'),
    Ready: receipts.filter((r) => r.status === 'Ready'),
    Done: receipts.filter((r) => r.status === 'Done'),
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-4">
            <Link
              href="/operations/receipts/new"
              className="px-4 py-2 border-2 border-primary text-primary hover:bg-primary hover:text-white transition-colors"
            >
              NEW
            </Link>
            <h1 className="text-3xl font-bold text-primary">Receipts</h1>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setViewMode('list')}
              className={`w-8 h-8 border border-primary rounded flex items-center justify-center ${
                viewMode === 'list' ? 'bg-primary text-white' : 'text-primary'
              }`}
            >
              ☰
            </button>
            <button
              onClick={() => setViewMode('kanban')}
              className={`w-8 h-8 border border-primary rounded flex items-center justify-center ${
                viewMode === 'kanban' ? 'bg-primary text-white' : 'text-primary'
              }`}
            >
              ▦
            </button>
          </div>
        </div>

        <div className="flex gap-4">
          <input
            type="text"
            placeholder="Search by reference or contact..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 px-4 py-2 bg-background-secondary border border-primary text-white rounded"
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2 bg-background-secondary border border-primary text-white rounded"
          >
            <option value="">All Status</option>
            <option value="Draft">Draft</option>
            <option value="Ready">Ready</option>
            <option value="Done">Done</option>
          </select>
        </div>

        {viewMode === 'list' ? (
          <div className="border border-primary rounded-lg overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-primary">
                  <th className="px-4 py-3 text-left text-white">Reference</th>
                  <th className="px-4 py-3 text-left text-white">From</th>
                  <th className="px-4 py-3 text-left text-white">To</th>
                  <th className="px-4 py-3 text-left text-white">Contact</th>
                  <th className="px-4 py-3 text-left text-white">Schedule Date</th>
                  <th className="px-4 py-3 text-left text-white">Status</th>
                  <th className="px-4 py-3 text-left text-white">Actions</th>
                </tr>
              </thead>
              <tbody>
                {receipts.map((receipt) => (
                  <tr key={receipt._id} className="border-b border-primary/30">
                    <td className="px-4 py-3 text-white">{receipt.reference}</td>
                    <td className="px-4 py-3 text-white">{receipt.from}</td>
                    <td className="px-4 py-3 text-white">{receipt.to}</td>
                    <td className="px-4 py-3 text-white">{receipt.contact}</td>
                    <td className="px-4 py-3 text-white">
                      {receipt.scheduleDate
                        ? new Date(receipt.scheduleDate).toLocaleDateString()
                        : '-'}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2 py-1 rounded text-xs ${
                          receipt.status === 'Done'
                            ? 'bg-green-500'
                            : receipt.status === 'Ready'
                            ? 'bg-yellow-500'
                            : 'bg-gray-500'
                        }`}
                      >
                        {receipt.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <Link
                        href={`/operations/receipts/${receipt._id}`}
                        className="text-primary hover:underline"
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-4">
            {Object.entries(groupedByStatus).map(([status, statusReceipts]) => (
              <div
                key={status}
                className="border border-primary rounded-lg p-4 min-h-[400px]"
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, status as 'Draft' | 'Ready' | 'Done')}
              >
                <h3 className="text-lg font-semibold text-primary mb-4">{status}</h3>
                <div className="space-y-2">
                  {statusReceipts.map((receipt) => (
                    <div
                      key={receipt._id}
                      draggable
                      onDragStart={(e) => handleDragStart(e, receipt._id!)}
                      className="border border-primary rounded p-3 hover:bg-primary/10 transition-colors cursor-move"
                    >
                      <Link
                        href={`/operations/receipts/${receipt._id}`}
                        className="block"
                        onClick={(e) => {
                          // Prevent navigation when dragging
                          if (e.defaultPrevented) return;
                        }}
                      >
                        <p className="text-white font-semibold">{receipt.reference}</p>
                        <p className="text-white text-sm">{receipt.contact}</p>
                      </Link>
                    </div>
                  ))}
                  {statusReceipts.length === 0 && (
                    <div className="text-white/50 text-sm text-center py-8">
                      Drop receipts here
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}

