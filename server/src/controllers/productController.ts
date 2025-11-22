import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { ProductModel } from '../models/Product';
import { ApiResponse, Product } from '../../../shared/types';
import { z } from 'zod';

const productSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  sku: z.string().min(1, 'SKU is required'),
  category: z.string().min(1, 'Category is required'),
  unitOfMeasure: z.string().min(1, 'Unit of measure is required'),
  reorderLevel: z.number().optional(),
  perUnitCost: z.number().optional(),
  stock: z.array(z.object({
    locationId: z.string(),
    quantity: z.number(),
    freeToUse: z.number(),
  })).optional(),
});

export async function getProducts(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { category, locationId, lowStock } = req.query;

    const filters: any = {};
    if (category) filters.category = category as string;
    if (locationId) filters.locationId = locationId as string;
    if (lowStock === 'true') filters.lowStock = true;

    const products = await ProductModel.findAll(filters);

    const response: ApiResponse<Product[]> = {
      success: true,
      data: products,
    };
    res.status(200).json(response);
  } catch (error) {
    console.error('Get products error:', error);
    const response: ApiResponse<null> = {
      success: false,
      message: 'Failed to get products',
    };
    res.status(500).json(response);
  }
}

export async function getProduct(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const product = await ProductModel.findById(id);

    if (!product) {
      const response: ApiResponse<null> = {
        success: false,
        message: 'Product not found',
      };
      res.status(404).json(response);
      return;
    }

    const response: ApiResponse<Product> = {
      success: true,
      data: product,
    };
    res.status(200).json(response);
  } catch (error) {
    console.error('Get product error:', error);
    const response: ApiResponse<null> = {
      success: false,
      message: 'Failed to get product',
    };
    res.status(500).json(response);
  }
}

export async function createProduct(req: AuthRequest, res: Response): Promise<void> {
  try {
    const validated = productSchema.parse(req.body);

    // Check if SKU already exists
    const existingProduct = await ProductModel.findBySku(validated.sku);
    if (existingProduct) {
      const response: ApiResponse<null> = {
        success: false,
        message: 'SKU already exists',
      };
      res.status(400).json(response);
      return;
    }

    const product = await ProductModel.create(validated);

    const response: ApiResponse<Product> = {
      success: true,
      data: product,
      message: 'Product created successfully',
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
    console.error('Create product error:', error);
    const response: ApiResponse<null> = {
      success: false,
      message: 'Failed to create product',
    };
    res.status(500).json(response);
  }
}

export async function updateProduct(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const validated = productSchema.partial().parse(req.body);

    const product = await ProductModel.update(id, validated);

    if (!product) {
      const response: ApiResponse<null> = {
        success: false,
        message: 'Product not found',
      };
      res.status(404).json(response);
      return;
    }

    const response: ApiResponse<Product> = {
      success: true,
      data: product,
      message: 'Product updated successfully',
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
    console.error('Update product error:', error);
    const response: ApiResponse<null> = {
      success: false,
      message: 'Failed to update product',
    };
    res.status(500).json(response);
  }
}

export async function getProductStock(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const product = await ProductModel.findById(id);

    if (!product) {
      const response: ApiResponse<null> = {
        success: false,
        message: 'Product not found',
      };
      res.status(404).json(response);
      return;
    }

    const response: ApiResponse<typeof product.stock> = {
      success: true,
      data: product.stock || [],
    };
    res.status(200).json(response);
  } catch (error) {
    console.error('Get product stock error:', error);
    const response: ApiResponse<null> = {
      success: false,
      message: 'Failed to get product stock',
    };
    res.status(500).json(response);
  }
}

