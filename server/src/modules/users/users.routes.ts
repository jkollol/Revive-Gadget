import { Router } from 'express';
import { requireAuth } from '../../middleware/auth';
import * as controller from './users.controller';

const router = Router();

router.use(requireAuth);

router.patch('/me', controller.updateMe);
router.get('/me/addresses', controller.listAddresses);
router.put('/me/addresses', controller.upsertAddress);
router.delete('/me/addresses/:id', controller.deleteAddress);

export default router;
