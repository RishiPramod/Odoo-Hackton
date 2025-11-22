'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import Layout from '@/components/Layout';
import { deliveryApi } from '@/lib/deliveries';
import { Delivery } from '@/types';

export default function DeliveriesPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [deliveries, setDeliveries] = useState<Delivery[]>([]);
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
      loadDeliveries();
    }
  }, [user, authLoading, router, statusFilter, search]);

  const loadDeliveries = async () => {
    try {
      const response = await deliveryApi.getAll({
        status: statusFilter || undefined,
        search: search || undefined,
      });
      if (response.success && response.data) {
        setDeliveries(response.data);
      }
    } catch (error) {
      console.error('Failed to load deliveries:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (deliveryId: string, newStatus: 'Draft' | 'Waiting' | 'Ready' | 'Done') => {
    try {
      const delivery = deliveries.find((d) => d._id === deliveryId);
      if (!delivery) return;

      // Determine the action based on status transition
      if (delivery.status === 'Waiting' && newStatus === 'Ready') {
        await deliveryApi.moveToReady(deliveryId);
      } else if (delivery.status === 'Ready' && newStatus === 'Done') {
        await deliveryApi.validate(deliveryId);
      } else {
        // For other transitions, just update the status
        await deliveryApi.update(deliveryId, { status: newStatus });
      }

      // Reload deliveries to reflect the change
      await loadDeliveries();
    } catch (error: any) {
      console.error('Failed to update status:', error);
      alert(error.response?.data?.message || 'Failed to update delivery status');
    }
  };

  const handleDragStart = (e: React.DragEvent, deliveryId: string) => {
    e.dataTransfer.setData('deliveryId', deliveryId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e: React.DragEvent, targetStatus: 'Draft' | 'Waiting' | 'Ready' | 'Done') => {
    e.preventDefault();
    const deliveryId = e.dataTransfer.getData('deliveryId');
    if (deliveryId) {
      handleStatusChange(deliveryId, targetStatus);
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
    Draft: deliveries.filter((d) => d.status === 'Draft'),
    Waiting: deliveries.filter((d) => d.status === 'Waiting'),
    Ready: deliveries.filter((d) => d.status === 'Ready'),
    Done: deliveries.filter((d) => d.status === 'Done'),
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-4">
            <Link
              href="/operations/deliveries/new"
              className="px-4 py-2 border-2 border-primary text-primary hover:bg-primary hover:text-white transition-colors"
            >
              NEW
            </Link>
            <h1 className="text-3xl font-bold text-primary">Delivery</h1>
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
            <option value="Waiting">Waiting</option>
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
                {deliveries.map((delivery) => (
                  <tr key={delivery._id} className="border-b border-primary/30">
                    <td className="px-4 py-3 text-white">{delivery.reference}</td>
                    <td className="px-4 py-3 text-white">{delivery.from}</td>
                    <td className="px-4 py-3 text-white">{delivery.to}</td>
                    <td className="px-4 py-3 text-white">{delivery.contact}</td>
                    <td className="px-4 py-3 text-white">
                      {delivery.scheduleDate
                        ? new Date(delivery.scheduleDate).toLocaleDateString()
                        : '-'}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2 py-1 rounded text-xs ${
                          delivery.status === 'Done'
                            ? 'bg-green-500'
                            : delivery.status === 'Ready'
                            ? 'bg-yellow-500'
                            : delivery.status === 'Waiting'
                            ? 'bg-red-500'
                            : 'bg-gray-500'
                        }`}
                      >
                        {delivery.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <Link
                        href={`/operations/deliveries/${delivery._id}`}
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
          <div className="grid grid-cols-4 gap-4">
            {Object.entries(groupedByStatus).map(([status, statusDeliveries]) => (
              <div
                key={status}
                className="border border-primary rounded-lg p-4 min-h-[400px]"
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, status as 'Draft' | 'Waiting' | 'Ready' | 'Done')}
              >
                <h3 className="text-lg font-semibold text-primary mb-4">{status}</h3>
                <div className="space-y-2">
                  {statusDeliveries.map((delivery) => (
                    <div
                      key={delivery._id}
                      draggable
                      onDragStart={(e) => handleDragStart(e, delivery._id!)}
                      className="border border-primary rounded p-3 hover:bg-primary/10 transition-colors cursor-move"
                    >
                      <Link
                        href={`/operations/deliveries/${delivery._id}`}
                        className="block"
                        onClick={(e) => {
                          // Prevent navigation when dragging
                          if (e.defaultPrevented) return;
                        }}
                      >
                        <p className="text-white font-semibold">{delivery.reference}</p>
                        <p className="text-white text-sm">{delivery.contact}</p>
                      </Link>
                    </div>
                  ))}
                  {statusDeliveries.length === 0 && (
                    <div className="text-white/50 text-sm text-center py-8">
                      Drop deliveries here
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

