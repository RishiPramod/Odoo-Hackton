import { Router } from 'express';
import { AuthRequest, Response } from 'express';
import { StockLedgerModel } from '../models/StockLedger';
import { authenticate } from '../middleware/auth';
import { ApiResponse } from '../../../shared/types';

const router = Router();

router.get('/', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { warehouseId, locationId, productId, operationType, startDate, endDate } = req.query;

    const filters: any = {};
    if (locationId) filters.locationId = locationId as string;
    if (productId) filters.productId = productId as string;
    if (operationType) filters.operationType = operationType as string;
    if (startDate) filters.startDate = new Date(startDate as string);
    if (endDate) filters.endDate = new Date(endDate as string);

    const history = await StockLedgerModel.findByFilters(filters);

    const response: ApiResponse<typeof history> = {
      success: true,
      data: history,
    };
    res.status(200).json(response);
  } catch (error) {
    console.error('Get move history error:', error);
    const response: ApiResponse<null> = {
      success: false,
      message: 'Failed to get move history',
    };
    res.status(500).json(response);
  }
});

export default router;

