import { Router } from 'express';
import { requireAdmin, requireAuth } from '../../middleware/auth';
import * as controller from './products.controller';

const router = Router();

// Public browse
router.get('/', controller.listProducts);
router.get('/categories', controller.listCategories);
router.get('/:slug', controller.getProduct);

// Pricing + history (public read; admin mutation)
router.get('/:id/price-history', controller.getPriceHistory);
router.get('/:id/testing-history', controller.getTestingHistory);

// Admin mutations
router.post('/', requireAuth, requireAdmin, controller.createProduct);
router.patch('/:id', requireAuth, requireAdmin, controller.updateProduct);
router.delete('/:id', requireAuth, requireAdmin, controller.archiveProduct);
router.post('/:id/testing-records', requireAuth, requireAdmin, controller.addTestingRecord);
router.post('/:id/reprice', requireAuth, requireAdmin, controller.repriceProduct);

export default router;
