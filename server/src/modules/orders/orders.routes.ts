import { Router } from 'express';
import { requireAdmin, requireAuth } from '../../middleware/auth';
import * as controller from './orders.controller';

const router = Router();

router.use(requireAuth);

router.post('/', controller.createOrder);
router.get('/', controller.listOrders);
router.get('/:id', controller.getOrder);
router.post('/:id/cancel', controller.cancelOrder);

// Admin-only
router.patch('/:id/status', requireAdmin, controller.patchStatus);

export default router;
