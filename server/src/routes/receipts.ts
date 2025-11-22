import { Router } from 'express';
import * as receiptController from '../controllers/receiptController';
import { authenticate } from '../middleware/auth';

const router = Router();

router.get('/', authenticate, receiptController.getReceipts);
router.get('/:id', authenticate, receiptController.getReceipt);
router.post('/', authenticate, receiptController.createReceipt);
router.put('/:id', authenticate, receiptController.updateReceipt);
router.post('/:id/validate', authenticate, receiptController.validateReceipt);
router.post('/:id/ready', authenticate, receiptController.moveToReady);

export default router;

