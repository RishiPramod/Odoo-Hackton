'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import Layout from '@/components/Layout';
import { stockApi, StockData } from '@/lib/stock';
import { warehouseApi } from '@/lib/warehouses';
import { Warehouse } from '@/types';

export default function StockPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [stockData, setStockData] = useState<StockData[]>([]);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<{ productId: string; locationId: string } | null>(null);
  const [editValues, setEditValues] = useState({ quantity: '', freeToUse: '' });
  const [addingStock, setAddingStock] = useState<{ productId: string } | null>(null);
  const [addStockValues, setAddStockValues] = useState({ locationId: '', quantity: '', freeToUse: '' });

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
      return;
    }

    if (user) {
      loadData();
    }
  }, [user, authLoading, router]);

  const loadData = async () => {
    try {
      const [stockRes, warehousesRes] = await Promise.all([
        stockApi.getAll(),
        warehouseApi.getAll(),
      ]);

      if (stockRes.success && stockRes.data) {
        setStockData(stockRes.data);
      }
      if (warehousesRes.success && warehousesRes.data) {
        setWarehouses(warehousesRes.data);
      }
    } catch (error) {
      console.error('Failed to load stock:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (productId: string, locationId: string) => {
    const stock = stockData.find((s) => s.productId === productId);
    const locationStock = stock?.stock.find((s) => s.locationId === locationId);
    setEditing({ productId, locationId });
    setEditValues({
      quantity: locationStock?.quantity.toString() || '0',
      freeToUse: locationStock?.freeToUse.toString() || '0',
    });
  };

  const handleSave = async () => {
    if (!editing) return;

    try {
      await stockApi.update({
        productId: editing.productId,
        locationId: editing.locationId,
        quantity: parseInt(editValues.quantity),
        freeToUse: parseInt(editValues.freeToUse),
      });
      setEditing(null);
      loadData();
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to update stock');
    }
  };

  const handleCancel = () => {
    setEditing(null);
    setEditValues({ quantity: '', freeToUse: '' });
  };

  const handleAddStock = (productId: string) => {
    setAddingStock({ productId });
    setAddStockValues({ locationId: '', quantity: '', freeToUse: '' });
  };

  const handleSaveNewStock = async () => {
    if (!addingStock || !addStockValues.locationId || !addStockValues.quantity) {
      alert('Please select a location and enter quantity');
      return;
    }

    try {
      await stockApi.update({
        productId: addingStock.productId,
        locationId: addStockValues.locationId,
        quantity: parseInt(addStockValues.quantity),
        freeToUse: parseInt(addStockValues.freeToUse || addStockValues.quantity),
      });
      setAddingStock(null);
      setAddStockValues({ locationId: '', quantity: '', freeToUse: '' });
      loadData();
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to add stock');
    }
  };

  const handleCancelAddStock = () => {
    setAddingStock(null);
    setAddStockValues({ locationId: '', quantity: '', freeToUse: '' });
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

  return (
    <Layout>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-primary">Stock</h1>
        <p className="text-white text-sm">
          User must be able to update the stock from here.
        </p>

        <div className="border border-primary rounded-lg overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-primary">
                <th className="px-4 py-3 text-left text-white">Product</th>
                <th className="px-4 py-3 text-left text-white">per unit cost</th>
                <th className="px-4 py-3 text-left text-white">On hand</th>
                <th className="px-4 py-3 text-left text-white">free to Use</th>
                <th className="px-4 py-3 text-left text-white">Location</th>
                <th className="px-4 py-3 text-left text-white">Actions</th>
              </tr>
            </thead>
            <tbody>
              {stockData.map((stock) => {
                if (stock.stock.length === 0) {
                  return (
                    <>
                      <tr key={stock.productId} className="border-b border-primary/30">
                        <td className="px-4 py-3 text-white">{stock.productName}</td>
                        <td className="px-4 py-3 text-white">{stock.perUnitCost} Rs</td>
                        <td className="px-4 py-3 text-white">0</td>
                        <td className="px-4 py-3 text-white">0</td>
                        <td className="px-4 py-3 text-white">-</td>
                        <td className="px-4 py-3">
                          {addingStock?.productId === stock.productId ? (
                            <div className="flex gap-2">
                              <button
                                onClick={handleSaveNewStock}
                                className="text-green-500 hover:underline"
                              >
                                Save
                              </button>
                              <button
                                onClick={handleCancelAddStock}
                                className="text-red-500 hover:underline"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => handleAddStock(stock.productId)}
                              className="text-primary hover:underline"
                            >
                              Add Stock
                            </button>
                          )}
                        </td>
                      </tr>
                      {addingStock?.productId === stock.productId && (
                        <tr className="border-b border-primary/30 bg-background-secondary">
                          <td colSpan={6} className="px-4 py-3">
                            <div className="flex gap-4 items-center">
                              <div className="flex-1">
                                <label className="block text-white text-sm mb-1">Location</label>
                                <select
                                  value={addStockValues.locationId}
                                  onChange={(e) =>
                                    setAddStockValues({ ...addStockValues, locationId: e.target.value })
                                  }
                                  className="w-full px-3 py-2 bg-background border border-primary text-white rounded"
                                >
                                  <option value="">Select Location</option>
                                  {warehouses.map((wh) => (
                                    <optgroup key={wh._id} label={wh.name}>
                                      <option value={wh._id}>{wh.name} (Main)</option>
                                      {wh.locations?.map((loc) => (
                                        <option key={loc._id} value={loc._id}>
                                          {wh.name} - {loc.name}
                                        </option>
                                      ))}
                                    </optgroup>
                                  ))}
                                </select>
                              </div>
                              <div>
                                <label className="block text-white text-sm mb-1">On Hand</label>
                                <input
                                  type="number"
                                  value={addStockValues.quantity}
                                  onChange={(e) =>
                                    setAddStockValues({ ...addStockValues, quantity: e.target.value })
                                  }
                                  className="w-24 px-3 py-2 bg-background border border-primary text-white rounded"
                                  placeholder="0"
                                />
                              </div>
                              <div>
                                <label className="block text-white text-sm mb-1">Free to Use</label>
                                <input
                                  type="number"
                                  value={addStockValues.freeToUse}
                                  onChange={(e) =>
                                    setAddStockValues({ ...addStockValues, freeToUse: e.target.value })
                                  }
                                  className="w-24 px-3 py-2 bg-background border border-primary text-white rounded"
                                  placeholder="0"
                                />
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </>
                  );
                }

                return stock.stock.map((locationStock, idx) => (
                  <tr key={`${stock.productId}-${locationStock.locationId}`} className="border-b border-primary/30">
                    {idx === 0 && (
                      <>
                        <td rowSpan={stock.stock.length} className="px-4 py-3 text-white">
                          {stock.productName}
                        </td>
                        <td rowSpan={stock.stock.length} className="px-4 py-3 text-white">
                          {stock.perUnitCost} Rs
                        </td>
                      </>
                    )}
                    <td className="px-4 py-3 text-white">
                      {editing?.productId === stock.productId &&
                      editing?.locationId === locationStock.locationId ? (
                        <input
                          type="number"
                          value={editValues.quantity}
                          onChange={(e) =>
                            setEditValues({ ...editValues, quantity: e.target.value })
                          }
                          className="w-20 px-2 py-1 bg-background-secondary border border-primary text-white rounded"
                        />
                      ) : (
                        locationStock.quantity
                      )}
                    </td>
                    <td className="px-4 py-3 text-white">
                      {editing?.productId === stock.productId &&
                      editing?.locationId === locationStock.locationId ? (
                        <input
                          type="number"
                          value={editValues.freeToUse}
                          onChange={(e) =>
                            setEditValues({ ...editValues, freeToUse: e.target.value })
                          }
                          className="w-20 px-2 py-1 bg-background-secondary border border-primary text-white rounded"
                        />
                      ) : (
                        locationStock.freeToUse
                      )}
                    </td>
                    <td className="px-4 py-3 text-white">
                      {getLocationName(locationStock.locationId)}
                    </td>
                    <td className="px-4 py-3">
                      {editing?.productId === stock.productId &&
                      editing?.locationId === locationStock.locationId ? (
                        <div className="flex gap-2">
                          <button
                            onClick={handleSave}
                            className="text-green-500 hover:underline"
                          >
                            Save
                          </button>
                          <button
                            onClick={handleCancel}
                            className="text-red-500 hover:underline"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => handleEdit(stock.productId, locationStock.locationId)}
                          className="text-primary hover:underline"
                        >
                          Edit
                        </button>
                      )}
                    </td>
                  </tr>
                ));
              })}
            </tbody>
          </table>
        </div>
      </div>
    </Layout>
  );
}

