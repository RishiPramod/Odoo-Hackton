import { Router } from 'express';
import * as stockController from '../controllers/stockController';
import { authenticate } from '../middleware/auth';

const router = Router();

router.get('/', authenticate, stockController.getStock);
router.put('/update', authenticate, stockController.updateStock);

export default router;

