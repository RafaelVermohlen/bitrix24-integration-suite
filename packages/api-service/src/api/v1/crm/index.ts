import { Router } from 'express';
import { listDeals } from '../../../controllers/crmController';

const router = Router();

router.get('/deals', listDeals);

export default router;