'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import Layout from '@/components/Layout';
import { warehouseApi } from '@/lib/warehouses';
import { Warehouse } from '@/types';

export default function WarehouseSettingsPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingWarehouse, setEditingWarehouse] = useState<Warehouse | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    shortCode: '',
    address: '',
  });

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
      return;
    }

    if (user) {
      loadWarehouses();
    }
  }, [user, authLoading, router]);

  const loadWarehouses = async () => {
    try {
      const response = await warehouseApi.getAll();
      if (response.success && response.data) {
        setWarehouses(response.data);
      }
    } catch (error) {
      console.error('Failed to load warehouses:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const warehouseData = {
        name: formData.name,
        shortCode: formData.shortCode,
        address: formData.address,
        locations: [],
      };

      if (editingWarehouse) {
        await warehouseApi.update(editingWarehouse._id!, warehouseData);
      } else {
        await warehouseApi.create(warehouseData);
      }

      setShowForm(false);
      setEditingWarehouse(null);
      setFormData({
        name: '',
        shortCode: '',
        address: '',
      });
      loadWarehouses();
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to save warehouse');
    }
  };

  const handleEdit = (warehouse: Warehouse) => {
    setEditingWarehouse(warehouse);
    setFormData({
      name: warehouse.name,
      shortCode: warehouse.shortCode,
      address: warehouse.address,
    });
    setShowForm(true);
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
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold text-primary">Warehouse</h1>
          <button
            onClick={() => {
              setShowForm(!showForm);
              if (showForm) {
                setEditingWarehouse(null);
                setFormData({
                  name: '',
                  shortCode: '',
                  address: '',
                });
              }
            }}
            className="px-4 py-2 border-2 border-primary text-primary hover:bg-primary hover:text-white transition-colors"
          >
            {showForm ? 'Cancel' : 'New Warehouse'}
          </button>
        </div>

        {showForm && (
          <div className="border border-primary rounded-lg p-6">
            <h2 className="text-xl font-semibold text-primary mb-4">
              {editingWarehouse ? 'Edit Warehouse' : 'Create Warehouse'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-white mb-2">Name:</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-2 bg-background-secondary border-b-2 border-primary text-white focus:outline-none"
                  required
                />
              </div>
              <div>
                <label className="block text-white mb-2">Short Code:</label>
                <input
                  type="text"
                  value={formData.shortCode}
                  onChange={(e) => setFormData({ ...formData, shortCode: e.target.value })}
                  className="w-full px-4 py-2 bg-background-secondary border-b-2 border-primary text-white focus:outline-none"
                  required
                />
              </div>
              <div>
                <label className="block text-white mb-2">Address:</label>
                <input
                  type="text"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  className="w-full px-4 py-2 bg-background-secondary border-b-2 border-primary text-white focus:outline-none"
                  required
                />
              </div>
              <button
                type="submit"
                className="px-6 py-2 border-2 border-primary text-primary hover:bg-primary hover:text-white transition-colors"
              >
                {editingWarehouse ? 'Update' : 'Create'}
              </button>
            </form>
          </div>
        )}

        <div className="border border-primary rounded-lg overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-primary">
                <th className="px-4 py-3 text-left text-white">Name</th>
                <th className="px-4 py-3 text-left text-white">Short Code</th>
                <th className="px-4 py-3 text-left text-white">Address</th>
                <th className="px-4 py-3 text-left text-white">Actions</th>
              </tr>
            </thead>
            <tbody>
              {warehouses.map((warehouse) => (
                <tr key={warehouse._id} className="border-b border-primary/30">
                  <td className="px-4 py-3 text-white">{warehouse.name}</td>
                  <td className="px-4 py-3 text-white">{warehouse.shortCode}</td>
                  <td className="px-4 py-3 text-white">{warehouse.address}</td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => handleEdit(warehouse)}
                      className="text-primary hover:underline mr-4"
                    >
                      Edit
                    </button>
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

