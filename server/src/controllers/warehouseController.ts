import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { WarehouseModel } from '../models/Warehouse';
import { ApiResponse, Warehouse } from '../../../shared/types';
import { z } from 'zod';

const warehouseSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  shortCode: z.string().min(1, 'Short code is required'),
  address: z.string().min(1, 'Address is required'),
  locations: z.array(z.object({
    name: z.string(),
    code: z.string(),
  })).optional(),
});

export async function getWarehouses(req: AuthRequest, res: Response): Promise<void> {
  try {
    const warehouses = await WarehouseModel.findAll();

    const response: ApiResponse<Warehouse[]> = {
      success: true,
      data: warehouses,
    };
    res.status(200).json(response);
  } catch (error) {
    console.error('Get warehouses error:', error);
    const response: ApiResponse<null> = {
      success: false,
      message: 'Failed to get warehouses',
    };
    res.status(500).json(response);
  }
}

export async function getWarehouse(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const warehouse = await WarehouseModel.findById(id);

    if (!warehouse) {
      const response: ApiResponse<null> = {
        success: false,
        message: 'Warehouse not found',
      };
      res.status(404).json(response);
      return;
    }

    const response: ApiResponse<Warehouse> = {
      success: true,
      data: warehouse,
    };
    res.status(200).json(response);
  } catch (error) {
    console.error('Get warehouse error:', error);
    const response: ApiResponse<null> = {
      success: false,
      message: 'Failed to get warehouse',
    };
    res.status(500).json(response);
  }
}

export async function createWarehouse(req: AuthRequest, res: Response): Promise<void> {
  try {
    const validated = warehouseSchema.parse(req.body);

    // Check if shortCode already exists
    const existingWarehouse = await WarehouseModel.findByShortCode(validated.shortCode);
    if (existingWarehouse) {
      const response: ApiResponse<null> = {
        success: false,
        message: 'Short code already exists',
      };
      res.status(400).json(response);
      return;
    }

    const warehouse = await WarehouseModel.create(validated);

    const response: ApiResponse<Warehouse> = {
      success: true,
      data: warehouse,
      message: 'Warehouse created successfully',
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
    console.error('Create warehouse error:', error);
    const response: ApiResponse<null> = {
      success: false,
      message: 'Failed to create warehouse',
    };
    res.status(500).json(response);
  }
}

export async function updateWarehouse(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const validated = warehouseSchema.partial().parse(req.body);

    const warehouse = await WarehouseModel.update(id, validated);

    if (!warehouse) {
      const response: ApiResponse<null> = {
        success: false,
        message: 'Warehouse not found',
      };
      res.status(404).json(response);
      return;
    }

    const response: ApiResponse<Warehouse> = {
      success: true,
      data: warehouse,
      message: 'Warehouse updated successfully',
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
    console.error('Update warehouse error:', error);
    const response: ApiResponse<null> = {
      success: false,
      message: 'Failed to update warehouse',
    };
    res.status(500).json(response);
  }
}

export async function deleteWarehouse(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const deleted = await WarehouseModel.delete(id);

    if (!deleted) {
      const response: ApiResponse<null> = {
        success: false,
        message: 'Warehouse not found',
      };
      res.status(404).json(response);
      return;
    }

    const response: ApiResponse<null> = {
      success: true,
      message: 'Warehouse deleted successfully',
    };
    res.status(200).json(response);
  } catch (error) {
    console.error('Delete warehouse error:', error);
    const response: ApiResponse<null> = {
      success: false,
      message: 'Failed to delete warehouse',
    };
    res.status(500).json(response);
  }
}

