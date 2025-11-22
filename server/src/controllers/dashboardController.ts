import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { ProductModel } from '../models/Product';
import { ReceiptModel } from '../models/Receipt';
import { DeliveryModel } from '../models/Delivery';
import { TransferModel } from '../models/Transfer';
import { WarehouseModel } from '../models/Warehouse';
import { ApiResponse, DashboardKPIs } from '../../../shared/types';

export async function getKPIs(req: AuthRequest, res: Response): Promise<void> {
  try {
    const products = await ProductModel.findAll();
    const receipts = await ReceiptModel.findAll();
    const deliveries = await DeliveryModel.findAll();
    const transfers = await TransferModel.findAll();

    const totalProducts = products.length;
    
    let lowStockItems = 0;
    let outOfStockItems = 0;
    
    products.forEach((product) => {
      const totalStock = product.stock?.reduce((sum, s) => sum + s.quantity, 0) || 0;
      const reorderLevel = product.reorderLevel || 0;
      
      if (totalStock === 0) {
        outOfStockItems++;
      } else if (totalStock <= reorderLevel) {
        lowStockItems++;
      }
    });

    const pendingReceipts = receipts.filter((r) => r.status === 'Draft' || r.status === 'Ready').length;
    const pendingDeliveries = deliveries.filter((d) => 
      d.status === 'Draft' || d.status === 'Waiting' || d.status === 'Ready'
    ).length;
    const scheduledTransfers = transfers.filter((t) => t.status === 'Scheduled').length;

    const kpis: DashboardKPIs = {
      totalProducts,
      lowStockItems,
      outOfStockItems,
      pendingReceipts,
      pendingDeliveries,
      scheduledTransfers,
    };

    const response: ApiResponse<DashboardKPIs> = {
      success: true,
      data: kpis,
    };
    res.status(200).json(response);
  } catch (error) {
    console.error('Get KPIs error:', error);
    const response: ApiResponse<null> = {
      success: false,
      message: 'Failed to get dashboard KPIs',
    };
    res.status(500).json(response);
  }
}

export async function getFilters(req: AuthRequest, res: Response): Promise<void> {
  try {
    const warehouses = await WarehouseModel.findAll();
    const products = await ProductModel.findAll();

    const categories = [...new Set(products.map((p) => p.category))];

    const filters = {
      documentTypes: ['Receipts', 'Delivery', 'Internal', 'Adjustments'],
      statuses: {
        Receipts: ['Draft', 'Ready', 'Done'],
        Delivery: ['Draft', 'Waiting', 'Ready', 'Done'],
        Internal: ['Draft', 'Scheduled', 'In Transit', 'Done'],
        Adjustments: ['Draft', 'Done'],
      },
      warehouses: warehouses.map((w) => ({
        id: w._id,
        name: w.name,
        shortCode: w.shortCode,
      })),
      categories: categories,
    };

    const response: ApiResponse<typeof filters> = {
      success: true,
      data: filters,
    };
    res.status(200).json(response);
  } catch (error) {
    console.error('Get filters error:', error);
    const response: ApiResponse<null> = {
      success: false,
      message: 'Failed to get filters',
    };
    res.status(500).json(response);
  }
}

