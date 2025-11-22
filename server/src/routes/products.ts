import { Router } from 'express';
import * as productController from '../controllers/productController';
import { authenticate } from '../middleware/auth';

const router = Router();

router.get('/', authenticate, productController.getProducts);
router.get('/:id', authenticate, productController.getProduct);
router.post('/', authenticate, productController.createProduct);
router.put('/:id', authenticate, productController.updateProduct);
router.get('/:id/stock', authenticate, productController.getProductStock);

export default router;

