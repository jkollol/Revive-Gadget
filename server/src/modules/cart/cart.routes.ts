import { Router } from 'express';
import { requireAuth } from '../../middleware/auth';
import * as controller from './cart.controller';

const router = Router();

router.use(requireAuth);

router.get('/', controller.getCart);
router.post('/items', controller.postItem);
router.patch('/items/:productId', controller.patchItem);
router.delete('/items/:productId', controller.deleteItem);
router.delete('/', controller.clearCart);

export default router;
