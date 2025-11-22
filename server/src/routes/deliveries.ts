import { Router } from 'express';
import * as deliveryController from '../controllers/deliveryController';
import { authenticate } from '../middleware/auth';

const router = Router();

router.get('/', authenticate, deliveryController.getDeliveries);
router.get('/:id', authenticate, deliveryController.getDelivery);
router.post('/', authenticate, deliveryController.createDelivery);
router.put('/:id', authenticate, deliveryController.updateDelivery);
router.post('/:id/validate', authenticate, deliveryController.validateDelivery);
router.post('/:id/ready', authenticate, deliveryController.moveToReady);

export default router;

