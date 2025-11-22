import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { DeliveryModel } from '../models/Delivery';
import { WarehouseModel } from '../models/Warehouse';
import { checkStockAvailability, updateStockOnDelivery } from '../services/stockService';
import { ApiResponse, Delivery } from '../../../shared/types';
import { z } from 'zod';

const deliverySchema = z.object({
  from: z.string().min(1, 'From is required'),
  to: z.string().min(1, 'To is required'),
  deliveryAddress: z.string().min(1, 'Delivery address is required'),
  contact: z.string().min(1, 'Contact is required'),
  scheduleDate: z.string().optional(),
  status: z.enum(['Draft', 'Waiting', 'Ready', 'Done']).default('Draft'),
  responsible: z.string().min(1, 'Responsible is required'),
  operationType: z.string().optional(),
  products: z.array(z.object({
    productId: z.string(),
    quantity: z.number().positive(),
  })),
});

export async function getDeliveries(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { status, search } = req.query;

    const filters: any = {};
    if (status) filters.status = status as string;
    if (search) filters.search = search as string;

    const deliveries = await DeliveryModel.findAll(filters);

    const response: ApiResponse<Delivery[]> = {
      success: true,
      data: deliveries,
    };
    res.status(200).json(response);
  } catch (error) {
    console.error('Get deliveries error:', error);
    const response: ApiResponse<null> = {
      success: false,
      message: 'Failed to get deliveries',
    };
    res.status(500).json(response);
  }
}

export async function getDelivery(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const delivery = await DeliveryModel.findById(id);

    if (!delivery) {
      const response: ApiResponse<null> = {
        success: false,
        message: 'Delivery not found',
      };
      res.status(404).json(response);
      return;
    }

    // Check stock availability for each product
    const productsWithStock = await Promise.all(
      delivery.products.map(async (product) => {
        const inStock = await checkStockAvailability(
          product.productId,
          delivery.from,
          product.quantity
        );
        return {
          ...product,
          inStock,
        };
      })
    );

    const response: ApiResponse<Delivery & { products: typeof productsWithStock }> = {
      success: true,
      data: { ...delivery, products: productsWithStock } as any,
    };
    res.status(200).json(response);
  } catch (error) {
    console.error('Get delivery error:', error);
    const response: ApiResponse<null> = {
      success: false,
      message: 'Failed to get delivery',
    };
    res.status(500).json(response);
  }
}

export async function createDelivery(req: AuthRequest, res: Response): Promise<void> {
  try {
    if (!req.user) {
      const response: ApiResponse<null> = {
        success: false,
        message: 'User not authenticated',
      };
      res.status(401).json(response);
      return;
    }

    const validated = deliverySchema.parse(req.body);

    // Get warehouse to generate reference
    const warehouse = await WarehouseModel.findById(validated.from);
    if (!warehouse) {
      const response: ApiResponse<null> = {
        success: false,
        message: 'Warehouse not found',
      };
      res.status(404).json(response);
      return;
    }

    // Check stock availability
    let status = 'Draft';
    const productsWithStock = await Promise.all(
      validated.products.map(async (product) => {
        const inStock = await checkStockAvailability(
          product.productId,
          validated.from,
          product.quantity
        );
        if (!inStock) {
          status = 'Waiting';
        }
        return {
          ...product,
          inStock,
        };
      })
    );

    const reference = await DeliveryModel.getNextReference(warehouse.shortCode);

    const delivery = await DeliveryModel.create({
      ...validated,
      reference,
      status,
      scheduleDate: validated.scheduleDate ? new Date(validated.scheduleDate) : undefined,
      products: validated.products,
    });

    const response: ApiResponse<Delivery> = {
      success: true,
      data: delivery,
      message: 'Delivery created successfully',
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
    console.error('Create delivery error:', error);
    const response: ApiResponse<null> = {
      success: false,
      message: 'Failed to create delivery',
    };
    res.status(500).json(response);
  }
}

export async function updateDelivery(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const validated = deliverySchema.partial().parse(req.body);

    // Check stock if products are being updated
    let status = validated.status;
    if (validated.products) {
      const delivery = await DeliveryModel.findById(id);
      if (delivery) {
        for (const product of validated.products) {
          const inStock = await checkStockAvailability(
            product.productId,
            delivery.from,
            product.quantity
          );
          if (!inStock) {
            status = 'Waiting';
            break;
          }
        }
      }
    }

    const updates: any = { ...validated };
    if (status) updates.status = status;
    if (validated.scheduleDate) {
      updates.scheduleDate = new Date(validated.scheduleDate);
    }

    const delivery = await DeliveryModel.update(id, updates);

    if (!delivery) {
      const response: ApiResponse<null> = {
        success: false,
        message: 'Delivery not found',
      };
      res.status(404).json(response);
      return;
    }

    const response: ApiResponse<Delivery> = {
      success: true,
      data: delivery,
      message: 'Delivery updated successfully',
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
    console.error('Update delivery error:', error);
    const response: ApiResponse<null> = {
      success: false,
      message: 'Failed to update delivery',
    };
    res.status(500).json(response);
  }
}

export async function validateDelivery(req: AuthRequest, res: Response): Promise<void> {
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
    const delivery = await DeliveryModel.findById(id);

    if (!delivery) {
      const response: ApiResponse<null> = {
        success: false,
        message: 'Delivery not found',
      };
      res.status(404).json(response);
      return;
    }

    if (delivery.status !== 'Ready') {
      const response: ApiResponse<null> = {
        success: false,
        message: 'Delivery must be in Ready status to validate',
      };
      res.status(400).json(response);
      return;
    }

    // Check stock availability before validating
    for (const product of delivery.products) {
      const inStock = await checkStockAvailability(
        product.productId,
        delivery.from,
        product.quantity
      );
      if (!inStock) {
        const response: ApiResponse<null> = {
          success: false,
          message: `Insufficient stock for product ${product.productId}`,
        };
        res.status(400).json(response);
        return;
      }
    }

    // Update stock for each product
    for (const product of delivery.products) {
      await updateStockOnDelivery(
        product.productId,
        delivery.from,
        product.quantity,
        delivery.reference,
        req.user.userId
      );
    }

    // Update delivery status to Done
    const updatedDelivery = await DeliveryModel.update(id, { status: 'Done' });

    const response: ApiResponse<Delivery> = {
      success: true,
      data: updatedDelivery!,
      message: 'Delivery validated and stock updated',
    };
    res.status(200).json(response);
  } catch (error: any) {
    console.error('Validate delivery error:', error);
    const response: ApiResponse<null> = {
      success: false,
      message: error.message || 'Failed to validate delivery',
    };
    res.status(500).json(response);
  }
}

export async function moveToReady(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const delivery = await DeliveryModel.findById(id);

    if (!delivery) {
      const response: ApiResponse<null> = {
        success: false,
        message: 'Delivery not found',
      };
      res.status(404).json(response);
      return;
    }

    // Check stock availability
    let allInStock = true;
    for (const product of delivery.products) {
      const inStock = await checkStockAvailability(
        product.productId,
        delivery.from,
        product.quantity
      );
      if (!inStock) {
        allInStock = false;
        break;
      }
    }

    if (!allInStock) {
      const response: ApiResponse<null> = {
        success: false,
        message: 'Cannot move to Ready: Some products are out of stock',
      };
      res.status(400).json(response);
      return;
    }

    const updatedDelivery = await DeliveryModel.update(id, { status: 'Ready' });

    const response: ApiResponse<Delivery> = {
      success: true,
      data: updatedDelivery!,
      message: 'Delivery moved to Ready',
    };
    res.status(200).json(response);
  } catch (error) {
    console.error('Move to ready error:', error);
    const response: ApiResponse<null> = {
      success: false,
      message: 'Failed to move delivery to ready',
    };
    res.status(500).json(response);
  }
}

