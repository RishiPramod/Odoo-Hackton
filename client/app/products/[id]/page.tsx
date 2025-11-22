'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import Layout from '@/components/Layout';
import { productApi } from '@/lib/products';
import { warehouseApi } from '@/lib/warehouses';
import { Product, Warehouse } from '@/types';
import Link from 'next/link';

export default function ProductDetailPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;
  const { user, loading: authLoading } = useAuth();
  const [product, setProduct] = useState<Product | null>(null);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    sku: '',
    category: '',
    unitOfMeasure: '',
    reorderLevel: '',
    perUnitCost: '',
  });

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
      return;
    }

    if (user) {
      loadData();
    }
  }, [user, authLoading, router, id]);

  const loadData = async () => {
    try {
      const [productRes, warehousesRes] = await Promise.all([
        productApi.getById(id),
        warehouseApi.getAll(),
      ]);

      if (productRes.success && productRes.data) {
        setProduct(productRes.data);
        setFormData({
          name: productRes.data.name,
          sku: productRes.data.sku,
          category: productRes.data.category,
          unitOfMeasure: productRes.data.unitOfMeasure,
          reorderLevel: productRes.data.reorderLevel?.toString() || '',
          perUnitCost: productRes.data.perUnitCost?.toString() || '',
        });
      }
      if (warehousesRes.success && warehousesRes.data) {
        setWarehouses(warehousesRes.data);
      }
    } catch (error) {
      console.error('Failed to load product:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const productData = {
        name: formData.name,
        sku: formData.sku,
        category: formData.category,
        unitOfMeasure: formData.unitOfMeasure,
        reorderLevel: formData.reorderLevel ? parseInt(formData.reorderLevel) : undefined,
        perUnitCost: formData.perUnitCost ? parseFloat(formData.perUnitCost) : undefined,
      };

      await productApi.update(id, productData);
      setEditing(false);
      loadData();
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to update product');
    }
  };

  const getLocationName = (locationId: string) => {
    for (const wh of warehouses) {
      const location = wh.locations?.find((l) => l._id === locationId);
      if (location) return `${wh.name} - ${location.name}`;
      if (wh._id === locationId) return wh.name;
    }
    return locationId;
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

  if (!product) {
    return (
      <Layout>
        <div className="flex flex-col items-center justify-center min-h-[400px]">
          <p className="text-white text-xl mb-4">Product not found</p>
          <Link href="/products" className="text-primary hover:underline">
            Back to Products
          </Link>
        </div>
      </Layout>
    );
  }

  const totalStock = product.stock?.reduce((sum, s) => sum + s.quantity, 0) || 0;
  const totalFreeToUse = product.stock?.reduce((sum, s) => sum + s.freeToUse, 0) || 0;

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-4">
            <Link href="/products" className="text-primary hover:underline">
              ← Back
            </Link>
            <h1 className="text-3xl font-bold text-primary">Product Details</h1>
          </div>
          {!editing && (
            <button
              onClick={() => setEditing(true)}
              className="px-4 py-2 border-2 border-primary text-primary hover:bg-primary hover:text-white transition-colors"
            >
              Edit
            </button>
          )}
        </div>

        {editing ? (
          <form onSubmit={handleSubmit} className="border border-primary rounded-lg p-6 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-white mb-2">Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-2 bg-background-secondary border border-primary text-white rounded"
                  required
                />
              </div>
              <div>
                <label className="block text-white mb-2">SKU</label>
                <input
                  type="text"
                  value={formData.sku}
                  onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                  className="w-full px-4 py-2 bg-background-secondary border border-primary text-white rounded"
                  required
                />
              </div>
              <div>
                <label className="block text-white mb-2">Category</label>
                <input
                  type="text"
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full px-4 py-2 bg-background-secondary border border-primary text-white rounded"
                  required
                />
              </div>
              <div>
                <label className="block text-white mb-2">Unit of Measure</label>
                <input
                  type="text"
                  value={formData.unitOfMeasure}
                  onChange={(e) => setFormData({ ...formData, unitOfMeasure: e.target.value })}
                  className="w-full px-4 py-2 bg-background-secondary border border-primary text-white rounded"
                  required
                />
              </div>
              <div>
                <label className="block text-white mb-2">Reorder Level</label>
                <input
                  type="number"
                  value={formData.reorderLevel}
                  onChange={(e) => setFormData({ ...formData, reorderLevel: e.target.value })}
                  className="w-full px-4 py-2 bg-background-secondary border border-primary text-white rounded"
                />
              </div>
              <div>
                <label className="block text-white mb-2">Per Unit Cost</label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.perUnitCost}
                  onChange={(e) => setFormData({ ...formData, perUnitCost: e.target.value })}
                  className="w-full px-4 py-2 bg-background-secondary border border-primary text-white rounded"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                className="px-6 py-2 border-2 border-primary text-primary hover:bg-primary hover:text-white transition-colors"
              >
                Save
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditing(false);
                  setFormData({
                    name: product.name,
                    sku: product.sku,
                    category: product.category,
                    unitOfMeasure: product.unitOfMeasure,
                    reorderLevel: product.reorderLevel?.toString() || '',
                    perUnitCost: product.perUnitCost?.toString() || '',
                  });
                }}
                className="px-6 py-2 border-2 border-primary text-primary hover:bg-primary hover:text-white transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <div className="border border-primary rounded-lg p-6 space-y-6">
            <div className="grid grid-cols-2 gap-6">
              <div>
                <h3 className="text-lg font-semibold text-primary mb-2">Basic Information</h3>
                <div className="space-y-2">
                  <div>
                    <span className="text-white opacity-75">Name:</span>
                    <span className="text-white ml-2">{product.name}</span>
                  </div>
                  <div>
                    <span className="text-white opacity-75">SKU:</span>
                    <span className="text-white ml-2">{product.sku}</span>
                  </div>
                  <div>
                    <span className="text-white opacity-75">Category:</span>
                    <span className="text-white ml-2">{product.category}</span>
                  </div>
                  <div>
                    <span className="text-white opacity-75">Unit of Measure:</span>
                    <span className="text-white ml-2">{product.unitOfMeasure}</span>
                  </div>
                  {product.reorderLevel !== undefined && (
                    <div>
                      <span className="text-white opacity-75">Reorder Level:</span>
                      <span className="text-white ml-2">{product.reorderLevel}</span>
                    </div>
                  )}
                  {product.perUnitCost !== undefined && (
                    <div>
                      <span className="text-white opacity-75">Per Unit Cost:</span>
                      <span className="text-white ml-2">{product.perUnitCost} Rs</span>
                    </div>
                  )}
                </div>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-primary mb-2">Stock Summary</h3>
                <div className="space-y-2">
                  <div>
                    <span className="text-white opacity-75">Total On Hand:</span>
                    <span className="text-white ml-2 font-semibold">{totalStock}</span>
                  </div>
                  <div>
                    <span className="text-white opacity-75">Total Free to Use:</span>
                    <span className="text-white ml-2 font-semibold">{totalFreeToUse}</span>
                  </div>
                </div>
              </div>
            </div>

            {product.stock && product.stock.length > 0 && (
              <div>
                <h3 className="text-lg font-semibold text-primary mb-4">Stock per Location</h3>
                <div className="border border-primary rounded-lg overflow-hidden">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-primary">
                        <th className="px-4 py-3 text-left text-white">Location</th>
                        <th className="px-4 py-3 text-left text-white">On Hand</th>
                        <th className="px-4 py-3 text-left text-white">Free to Use</th>
                      </tr>
                    </thead>
                    <tbody>
                      {product.stock.map((stock, index) => (
                        <tr key={index} className="border-b border-primary/30">
                          <td className="px-4 py-3 text-white">
                            {getLocationName(stock.locationId)}
                          </td>
                          <td className="px-4 py-3 text-white">{stock.quantity}</td>
                          <td className="px-4 py-3 text-white">{stock.freeToUse}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </Layout>
  );
}

