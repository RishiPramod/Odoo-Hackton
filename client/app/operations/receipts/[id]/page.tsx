'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import Layout from '@/components/Layout';
import { receiptApi } from '@/lib/receipts';
import { productApi } from '@/lib/products';
import { warehouseApi } from '@/lib/warehouses';
import { Receipt, Product, Warehouse } from '@/types';

export default function ReceiptFormPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;
  const isNew = id === 'new';
  const { user, loading: authLoading } = useAuth();
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState<Product[]>([]);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [formData, setFormData] = useState({
    from: '',
    to: '',
    contact: '',
    scheduleDate: '',
    responsible: user?.loginId || '',
    products: [] as Array<{ productId: string; quantity: number }>,
  });
  const [newProduct, setNewProduct] = useState({ productId: '', quantity: '' });
  const [receipt, setReceipt] = useState<Receipt | null>(null);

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
      const [productsRes, warehousesRes] = await Promise.all([
        productApi.getAll(),
        warehouseApi.getAll(),
      ]);

      if (productsRes.success && productsRes.data) {
        setProducts(productsRes.data);
      }
      if (warehousesRes.success && warehousesRes.data) {
        setWarehouses(warehousesRes.data);
      }

      if (!isNew) {
        const receiptRes = await receiptApi.getById(id);
        if (receiptRes.success && receiptRes.data) {
          setReceipt(receiptRes.data);
          setFormData({
            from: receiptRes.data.from,
            to: receiptRes.data.to,
            contact: receiptRes.data.contact,
            scheduleDate: receiptRes.data.scheduleDate
              ? new Date(receiptRes.data.scheduleDate).toISOString().split('T')[0]
              : '',
            responsible: receiptRes.data.responsible,
            products: receiptRes.data.products,
          });
        }
      }
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const receiptData = {
        ...formData,
        scheduleDate: formData.scheduleDate ? new Date(formData.scheduleDate).toISOString() : undefined,
        status: 'Draft' as const,
        products: formData.products.filter((p) => p.productId && p.quantity > 0),
      } as any;

      if (isNew) {
        await receiptApi.create(receiptData);
      } else {
        await receiptApi.update(id, receiptData);
      }

      router.push('/operations/receipts');
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to save receipt');
    }
  };

  const handleAddProduct = () => {
    if (newProduct.productId && newProduct.quantity) {
      setFormData({
        ...formData,
        products: [
          ...formData.products,
          {
            productId: newProduct.productId,
            quantity: parseInt(newProduct.quantity),
          },
        ],
      });
      setNewProduct({ productId: '', quantity: '' });
    }
  };

  const handleRemoveProduct = (index: number) => {
    setFormData({
      ...formData,
      products: formData.products.filter((_, i) => i !== index),
    });
  };

  const handleAction = async (action: 'ready' | 'validate') => {
    if (!receipt) return;

    try {
      if (action === 'ready') {
        await receiptApi.moveToReady(receipt._id!);
      } else {
        await receiptApi.validate(receipt._id!);
      }
      router.push('/operations/receipts');
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to perform action');
    }
  };

  const handlePrint = () => {
    if (!receipt) return;
    
    // Create a new window for printing
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('Please allow popups to print the receipt');
      return;
    }

    // Get product details for the print view
    const productDetails = receipt.products.map((p) => {
      const product = products.find((prod) => prod._id === p.productId);
      return {
        name: product?.name || 'Unknown',
        sku: product?.sku || p.productId,
        quantity: p.quantity,
      };
    });

    const warehouse = warehouses.find((w) => w._id === receipt.to);
    const warehouseName = warehouse?.name || receipt.to;

    // Create print content
    const printContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Receipt ${receipt.reference}</title>
          <style>
            body {
              font-family: Arial, sans-serif;
              padding: 20px;
              max-width: 800px;
              margin: 0 auto;
            }
            .header {
              text-align: center;
              border-bottom: 2px solid #000;
              padding-bottom: 20px;
              margin-bottom: 20px;
            }
            .header h1 {
              margin: 0;
              color: #ff1493;
            }
            .info {
              margin-bottom: 20px;
            }
            .info-row {
              display: flex;
              justify-content: space-between;
              padding: 8px 0;
              border-bottom: 1px solid #eee;
            }
            .info-label {
              font-weight: bold;
            }
            table {
              width: 100%;
              border-collapse: collapse;
              margin: 20px 0;
            }
            th, td {
              border: 1px solid #ddd;
              padding: 12px;
              text-align: left;
            }
            th {
              background-color: #ff1493;
              color: white;
            }
            .footer {
              margin-top: 30px;
              text-align: center;
              font-size: 12px;
              color: #666;
            }
            @media print {
              body { margin: 0; }
              .no-print { display: none; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>StockMaster IMS</h1>
            <h2>Receipt Document</h2>
          </div>
          
          <div class="info">
            <div class="info-row">
              <span class="info-label">Reference:</span>
              <span>${receipt.reference}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Status:</span>
              <span>${receipt.status}</span>
            </div>
            <div class="info-row">
              <span class="info-label">From:</span>
              <span>${receipt.from}</span>
            </div>
            <div class="info-row">
              <span class="info-label">To (Warehouse):</span>
              <span>${warehouseName}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Contact:</span>
              <span>${receipt.contact}</span>
            </div>
            ${receipt.scheduleDate ? `
            <div class="info-row">
              <span class="info-label">Schedule Date:</span>
              <span>${new Date(receipt.scheduleDate).toLocaleDateString()}</span>
            </div>
            ` : ''}
            <div class="info-row">
              <span class="info-label">Responsible:</span>
              <span>${receipt.responsible}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Date:</span>
              <span>${new Date().toLocaleString()}</span>
            </div>
          </div>

          <table>
            <thead>
              <tr>
                <th>SKU</th>
                <th>Product Name</th>
                <th>Quantity</th>
              </tr>
            </thead>
            <tbody>
              ${productDetails.map((p) => `
                <tr>
                  <td>${p.sku}</td>
                  <td>${p.name}</td>
                  <td>${p.quantity}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>

          <div class="footer">
            <p>Generated by StockMaster IMS</p>
            <p>${new Date().toLocaleString()}</p>
          </div>
        </body>
      </html>
    `;

    printWindow.document.write(printContent);
    printWindow.document.close();
    
    // Wait for content to load, then print
    printWindow.onload = () => {
      setTimeout(() => {
        printWindow.print();
        // Optionally close after printing
        // printWindow.close();
      }, 250);
    };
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
          <h1 className="text-3xl font-bold text-primary">Receipt</h1>
          <div className="flex gap-2">
            {receipt && (
              <>
                {receipt.status === 'Draft' && (
                  <button
                    onClick={() => handleAction('ready')}
                    className="px-4 py-2 border-2 border-primary text-primary hover:bg-primary hover:text-white transition-colors"
                  >
                    TODO (Move to Ready)
                  </button>
                )}
                {receipt.status === 'Ready' && (
                  <button
                    onClick={() => handleAction('validate')}
                    className="px-4 py-2 border-2 border-primary text-primary hover:bg-primary hover:text-white transition-colors"
                  >
                    Validate
                  </button>
                )}
                <button
                  onClick={handlePrint}
                  className="px-4 py-2 border-2 border-primary text-primary hover:bg-primary hover:text-white transition-colors"
                >
                  Print
                </button>
              </>
            )}
            <button
              onClick={() => router.push('/operations/receipts')}
              className="px-4 py-2 border-2 border-primary text-primary hover:bg-primary hover:text-white transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>

        {receipt && (
          <div className="flex gap-4 items-center">
            <span className="text-white">Status:</span>
            <div className="flex gap-2">
              <span
                className={`px-3 py-1 rounded ${
                  receipt.status === 'Draft' ? 'bg-gray-500' : 'text-gray-500'
                }`}
              >
                Draft
              </span>
              <span className="text-primary">→</span>
              <span
                className={`px-3 py-1 rounded ${
                  receipt.status === 'Ready' ? 'bg-yellow-500' : 'text-gray-500'
                }`}
              >
                Ready
              </span>
              <span className="text-primary">→</span>
              <span
                className={`px-3 py-1 rounded ${
                  receipt.status === 'Done' ? 'bg-green-500' : 'text-gray-500'
                }`}
              >
                Done
              </span>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6 border border-primary rounded-lg p-6">
          {receipt && (
            <div>
              <label className="block text-white mb-2">Reference</label>
              <input
                type="text"
                value={receipt.reference}
                disabled
                className="w-full px-4 py-2 bg-background-secondary border border-primary text-white rounded"
              />
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-white mb-2">Receive From</label>
              <input
                type="text"
                value={formData.from}
                onChange={(e) => setFormData({ ...formData, from: e.target.value })}
                className="w-full px-4 py-2 bg-background-secondary border-b-2 border-primary text-white focus:outline-none"
                required
              />
            </div>
            <div>
              <label className="block text-white mb-2">To (Warehouse Location)</label>
              <select
                value={formData.to}
                onChange={(e) => setFormData({ ...formData, to: e.target.value })}
                className="w-full px-4 py-2 bg-background-secondary border-b-2 border-primary text-white focus:outline-none"
                required
              >
                <option value="">Select Warehouse</option>
                {warehouses.map((wh) => (
                  <option key={wh._id} value={wh._id}>
                    {wh.name} ({wh.shortCode})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-white mb-2">Schedule Date</label>
              <input
                type="date"
                value={formData.scheduleDate}
                onChange={(e) => setFormData({ ...formData, scheduleDate: e.target.value })}
                className="w-full px-4 py-2 bg-background-secondary border-b-2 border-primary text-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-white mb-2">Responsible</label>
              <input
                type="text"
                value={formData.responsible}
                onChange={(e) => setFormData({ ...formData, responsible: e.target.value })}
                className="w-full px-4 py-2 bg-background-secondary border-b-2 border-primary text-white focus:outline-none"
                required
              />
            </div>
            <div>
              <label className="block text-white mb-2">Contact</label>
              <input
                type="text"
                value={formData.contact}
                onChange={(e) => setFormData({ ...formData, contact: e.target.value })}
                className="w-full px-4 py-2 bg-background-secondary border-b-2 border-primary text-white focus:outline-none"
                required
              />
            </div>
          </div>

          <div>
            <h3 className="text-xl font-semibold text-primary mb-4">Products</h3>
            <div className="space-y-2 mb-4">
              {formData.products.map((product, index) => {
                const productDetails = products.find((p) => p._id === product.productId);
                return (
                  <div key={index} className="flex items-center gap-4 border border-primary rounded p-2">
                    <span className="text-white flex-1">
                      [{productDetails?.sku || product.productId}] {productDetails?.name || 'Unknown'}
                    </span>
                    <span className="text-white">Quantity: {product.quantity}</span>
                    {!receipt || receipt.status === 'Draft' ? (
                      <button
                        type="button"
                        onClick={() => handleRemoveProduct(index)}
                        className="text-red-500 hover:underline"
                      >
                        Remove
                      </button>
                    ) : null}
                  </div>
                );
              })}
            </div>

            {(!receipt || receipt.status === 'Draft') && (
              <div className="flex gap-2">
                <select
                  value={newProduct.productId}
                  onChange={(e) => setNewProduct({ ...newProduct, productId: e.target.value })}
                  className="flex-1 px-4 py-2 bg-background-secondary border border-primary text-white rounded"
                >
                  <option value="">Select Product</option>
                  {products.map((p) => (
                    <option key={p._id} value={p._id}>
                      [{p.sku}] {p.name}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  placeholder="Quantity"
                  value={newProduct.quantity}
                  onChange={(e) => setNewProduct({ ...newProduct, quantity: e.target.value })}
                  className="w-32 px-4 py-2 bg-background-secondary border border-primary text-white rounded"
                />
                <button
                  type="button"
                  onClick={handleAddProduct}
                  className="px-4 py-2 border-2 border-primary text-primary hover:bg-primary hover:text-white transition-colors"
                >
                  Add Product
                </button>
              </div>
            )}
          </div>

          {(!receipt || receipt.status === 'Draft') && (
            <button
              type="submit"
              className="px-6 py-2 border-2 border-primary text-primary hover:bg-primary hover:text-white transition-colors"
            >
              {isNew ? 'Create' : 'Update'} Receipt
            </button>
          )}
        </form>
      </div>
    </Layout>
  );
}

