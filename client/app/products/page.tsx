'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import Layout from '@/components/Layout';
import { productApi } from '@/lib/products';
import { Product } from '@/types';
import Link from 'next/link';

export default function ProductsPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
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
      loadProducts();
    }
  }, [user, authLoading, router]);

  const loadProducts = async () => {
    try {
      const response = await productApi.getAll();
      if (response.success && response.data) {
        setProducts(response.data);
      }
    } catch (error) {
      console.error('Failed to load products:', error);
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
        stock: [],
      };

      if (editingProduct) {
        await productApi.update(editingProduct._id!, productData);
      } else {
        await productApi.create(productData);
      }

      setShowForm(false);
      setEditingProduct(null);
      setFormData({
        name: '',
        sku: '',
        category: '',
        unitOfMeasure: '',
        reorderLevel: '',
        perUnitCost: '',
      });
      loadProducts();
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to save product');
    }
  };

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      sku: product.sku,
      category: product.category,
      unitOfMeasure: product.unitOfMeasure,
      reorderLevel: product.reorderLevel?.toString() || '',
      perUnitCost: product.perUnitCost?.toString() || '',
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
          <h1 className="text-3xl font-bold text-primary">Products</h1>
          <button
            onClick={() => {
              setShowForm(!showForm);
              if (showForm) {
                setEditingProduct(null);
                setFormData({
                  name: '',
                  sku: '',
                  category: '',
                  unitOfMeasure: '',
                  reorderLevel: '',
                  perUnitCost: '',
                });
              }
            }}
            className="px-4 py-2 border-2 border-primary text-primary hover:bg-primary hover:text-white transition-colors"
          >
            {showForm ? 'Cancel' : 'New Product'}
          </button>
        </div>

        {showForm && (
          <div className="border border-primary rounded-lg p-6">
            <h2 className="text-xl font-semibold text-primary mb-4">
              {editingProduct ? 'Edit Product' : 'Create Product'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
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
              <button
                type="submit"
                className="px-6 py-2 border-2 border-primary text-primary hover:bg-primary hover:text-white transition-colors"
              >
                {editingProduct ? 'Update' : 'Create'}
              </button>
            </form>
          </div>
        )}

        <div className="border border-primary rounded-lg overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-primary">
                <th className="px-4 py-3 text-left text-white">Product</th>
                <th className="px-4 py-3 text-left text-white">SKU</th>
                <th className="px-4 py-3 text-left text-white">Category</th>
                <th className="px-4 py-3 text-left text-white">Unit</th>
                <th className="px-4 py-3 text-left text-white">Stock</th>
                <th className="px-4 py-3 text-left text-white">Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => {
                const totalStock = product.stock?.reduce((sum, s) => sum + s.quantity, 0) || 0;
                return (
                  <tr key={product._id} className="border-b border-primary/30">
                    <td className="px-4 py-3 text-white">{product.name}</td>
                    <td className="px-4 py-3 text-white">{product.sku}</td>
                    <td className="px-4 py-3 text-white">{product.category}</td>
                    <td className="px-4 py-3 text-white">{product.unitOfMeasure}</td>
                    <td className="px-4 py-3 text-white">{totalStock}</td>
                    <td className="px-4 py-3">
                      <Link
                        href={`/products/${product._id}`}
                        className="text-primary hover:underline mr-4"
                      >
                        View
                      </Link>
                      <button
                        onClick={() => handleEdit(product)}
                        className="text-primary hover:underline"
                      >
                        Edit
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </Layout>
  );
}

