import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { ReceiptModel } from '../models/Receipt';
import { WarehouseModel } from '../models/Warehouse';
import { updateStockOnReceipt } from '../services/stockService';
import { ApiResponse, Receipt } from '../../../shared/types';
import { z } from 'zod';

const receiptSchema = z.object({
  from: z.string().min(1, 'From is required'),
  to: z.string().min(1, 'To is required'),
  contact: z.string().min(1, 'Contact is required'),
  scheduleDate: z.string().optional(),
  status: z.enum(['Draft', 'Ready', 'Done']).default('Draft'),
  responsible: z.string().min(1, 'Responsible is required'),
  products: z.array(z.object({
    productId: z.string(),
    quantity: z.number().positive(),
  })),
});

export async function getReceipts(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { status, search } = req.query;

    const filters: any = {};
    if (status) filters.status = status as string;
    if (search) filters.search = search as string;

    const receipts = await ReceiptModel.findAll(filters);

    const response: ApiResponse<Receipt[]> = {
      success: true,
      data: receipts,
    };
    res.status(200).json(response);
  } catch (error) {
    console.error('Get receipts error:', error);
    const response: ApiResponse<null> = {
      success: false,
      message: 'Failed to get receipts',
    };
    res.status(500).json(response);
  }
}

export async function getReceipt(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const receipt = await ReceiptModel.findById(id);

    if (!receipt) {
      const response: ApiResponse<null> = {
        success: false,
        message: 'Receipt not found',
      };
      res.status(404).json(response);
      return;
    }

    const response: ApiResponse<Receipt> = {
      success: true,
      data: receipt,
    };
    res.status(200).json(response);
  } catch (error) {
    console.error('Get receipt error:', error);
    const response: ApiResponse<null> = {
      success: false,
      message: 'Failed to get receipt',
    };
    res.status(500).json(response);
  }
}

export async function createReceipt(req: AuthRequest, res: Response): Promise<void> {
  try {
    if (!req.user) {
      const response: ApiResponse<null> = {
        success: false,
        message: 'User not authenticated',
      };
      res.status(401).json(response);
      return;
    }

    const validated = receiptSchema.parse(req.body);

    // Get warehouse to generate reference
    const warehouse = await WarehouseModel.findById(validated.to);
    if (!warehouse) {
      const response: ApiResponse<null> = {
        success: false,
        message: 'Warehouse not found',
      };
      res.status(404).json(response);
      return;
    }

    const reference = await ReceiptModel.getNextReference(warehouse.shortCode);

    const receipt = await ReceiptModel.create({
      ...validated,
      reference,
      scheduleDate: validated.scheduleDate ? new Date(validated.scheduleDate) : undefined,
    });

    const response: ApiResponse<Receipt> = {
      success: true,
      data: receipt,
      message: 'Receipt created successfully',
    };
    res.status(201).json(response);
  } catch (error: any) {
    if (error.name === 'ZodError') {
      const response: ApiResponse<null> = {
        success: false,
        message: 'Validation error',
        error: error.errors.map((e: any) => `${e.path.join('.')}: ${e.message}`).join(', '),
      };
      res.status(400).json(response);
      return;
    }
    console.error('Create receipt error:', error);
    const response: ApiResponse<null> = {
      success: false,
      message: 'Failed to create receipt',
    };
    res.status(500).json(response);
  }
}

export async function updateReceipt(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const validated = receiptSchema.partial().parse(req.body);

    const updates: any = { ...validated };
    if (validated.scheduleDate) {
      updates.scheduleDate = new Date(validated.scheduleDate);
    }

    const receipt = await ReceiptModel.update(id, updates);

    if (!receipt) {
      const response: ApiResponse<null> = {
        success: false,
        message: 'Receipt not found',
      };
      res.status(404).json(response);
      return;
    }

    const response: ApiResponse<Receipt> = {
      success: true,
      data: receipt,
      message: 'Receipt updated successfully',
    };
    res.status(200).json(response);
  } catch (error: any) {
    if (error.name === 'ZodError') {
      const response: ApiResponse<null> = {
        success: false,
        message: 'Validation error',
        error: error.errors.map((e: any) => `${e.path.join('.')}: ${e.message}`).join(', '),
      };
      res.status(400).json(response);
      return;
    }
    console.error('Update receipt error:', error);
    const response: ApiResponse<null> = {
      success: false,
      message: 'Failed to update receipt',
    };
    res.status(500).json(response);
  }
}

export async function validateReceipt(req: AuthRequest, res: Response): Promise<void> {
  try {
    if (!req.user) {
      const response: ApiResponse<null> = {
        success: false,
        message: 'User not authenticated',
      };
      res.status(401).json(response);
      return;
    }

    const { id } = req.params;
    const receipt = await ReceiptModel.findById(id);

    if (!receipt) {
      const response: ApiResponse<null> = {
        success: false,
        message: 'Receipt not found',
      };
      res.status(404).json(response);
      return;
    }

    if (receipt.status !== 'Ready') {
      const response: ApiResponse<null> = {
        success: false,
        message: 'Receipt must be in Ready status to validate',
      };
      res.status(400).json(response);
      return;
    }

    // Update stock for each product
    for (const product of receipt.products) {
      await updateStockOnReceipt(
        product.productId,
        receipt.to,
        product.quantity,
        receipt.reference,
        req.user.userId
      );
    }

    // Update receipt status to Done
    const updatedReceipt = await ReceiptModel.update(id, { status: 'Done' });

    const response: ApiResponse<Receipt> = {
      success: true,
      data: updatedReceipt!,
      message: 'Receipt validated and stock updated',
    };
    res.status(200).json(response);
  } catch (error: any) {
    console.error('Validate receipt error:', error);
    const response: ApiResponse<null> = {
      success: false,
      message: error.message || 'Failed to validate receipt',
    };
    res.status(500).json(response);
  }
}

export async function moveToReady(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const receipt = await ReceiptModel.findById(id);

    if (!receipt) {
      const response: ApiResponse<null> = {
        success: false,
        message: 'Receipt not found',
      };
      res.status(404).json(response);
      return;
    }

    if (receipt.status !== 'Draft') {
      const response: ApiResponse<null> = {
        success: false,
        message: 'Receipt must be in Draft status',
      };
      res.status(400).json(response);
      return;
    }

    const updatedReceipt = await ReceiptModel.update(id, { status: 'Ready' });

    const response: ApiResponse<Receipt> = {
      success: true,
      data: updatedReceipt!,
      message: 'Receipt moved to Ready',
    };
    res.status(200).json(response);
  } catch (error) {
    console.error('Move to ready error:', error);
    const response: ApiResponse<null> = {
      success: false,
      message: 'Failed to move receipt to ready',
    };
    res.status(500).json(response);
  }
}

