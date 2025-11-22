import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { ProductModel } from '../models/Product';
import { StockLedgerModel } from '../models/StockLedger';
import { ApiResponse, Product } from '../../../shared/types';

export async function getStock(req: AuthRequest, res: Response): Promise<void> {
  try {
    const products = await ProductModel.findAll();

    const stockData = products.map((product) => {
      const totalOnHand = product.stock?.reduce((sum, s) => sum + s.quantity, 0) || 0;
      const totalFreeToUse = product.stock?.reduce((sum, s) => sum + s.freeToUse, 0) || 0;

      return {
        productId: product._id,
        productName: product.name,
        sku: product.sku,
        perUnitCost: product.perUnitCost || 0,
        onHand: totalOnHand,
        freeToUse: totalFreeToUse,
        stock: product.stock || [],
      };
    });

    const response: ApiResponse<typeof stockData> = {
      success: true,
      data: stockData,
    };
    res.status(200).json(response);
  } catch (error) {
    console.error('Get stock error:', error);
    const response: ApiResponse<null> = {
      success: false,
      message: 'Failed to get stock',
    };
    res.status(500).json(response);
  }
}

export async function updateStock(req: AuthRequest, res: Response): Promise<void> {
  try {
    if (!req.user) {
      const response: ApiResponse<null> = {
        success: false,
        message: 'User not authenticated',
      };
      res.status(401).json(response);
      return;
    }

    const { productId, locationId, quantity, freeToUse } = req.body;

    if (!productId || !locationId || quantity === undefined) {
      const response: ApiResponse<null> = {
        success: false,
        message: 'Product ID, location ID, and quantity are required',
      };
      res.status(400).json(response);
      return;
    }

    const product = await ProductModel.findById(productId);
    if (!product) {
      const response: ApiResponse<null> = {
        success: false,
        message: 'Product not found',
      };
      res.status(404).json(response);
      return;
    }

    const stock = product.stock || [];
    const locationStock = stock.find((s) => s.locationId === locationId);

    if (locationStock) {
      locationStock.quantity = quantity;
      locationStock.freeToUse = freeToUse !== undefined ? freeToUse : quantity;
    } else {
      stock.push({
        locationId,
        quantity,
        freeToUse: freeToUse !== undefined ? freeToUse : quantity,
      });
    }

    await ProductModel.update(productId, { stock });

    // Log to stock ledger as adjustment
    await StockLedgerModel.create({
      productId,
      locationId,
      quantity: quantity - (locationStock?.quantity || 0),
      operationType: 'Adjustment',
      reference: `MANUAL-${Date.now()}`,
      date: new Date(),
      userId: req.user.userId,
    });

    const updatedProduct = await ProductModel.findById(productId);

    const response: ApiResponse<Product> = {
      success: true,
      data: updatedProduct!,
      message: 'Stock updated successfully',
    };
    res.status(200).json(response);
  } catch (error) {
    console.error('Update stock error:', error);
    const response: ApiResponse<null> = {
      success: false,
      message: 'Failed to update stock',
    };
    res.status(500).json(response);
  }
}

