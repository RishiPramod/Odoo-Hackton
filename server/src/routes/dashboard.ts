import { Router } from 'express';
import * as dashboardController from '../controllers/dashboardController';
import { authenticate } from '../middleware/auth';

const router = Router();

router.get('/kpis', authenticate, dashboardController.getKPIs);
router.get('/filters', authenticate, dashboardController.getFilters);

export default router;

