import { Router } from 'express';
import * as warehouseController from '../controllers/warehouseController';
import { authenticate } from '../middleware/auth';

const router = Router();

router.get('/', authenticate, warehouseController.getWarehouses);
router.get('/:id', authenticate, warehouseController.getWarehouse);
router.post('/', authenticate, warehouseController.createWarehouse);
router.put('/:id', authenticate, warehouseController.updateWarehouse);
router.delete('/:id', authenticate, warehouseController.deleteWarehouse);

export default router;

