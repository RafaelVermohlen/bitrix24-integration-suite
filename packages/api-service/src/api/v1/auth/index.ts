import { Router } from 'express';
import { redirectToBitrix24, handleBitrix24Callback } from '../../../controllers/authController';

const router = Router();

router.get('/bitrix24', redirectToBitrix24);
router.use('/bitrix24/callback', handleBitrix24Callback); // Alterado de.get para.use

export default router;