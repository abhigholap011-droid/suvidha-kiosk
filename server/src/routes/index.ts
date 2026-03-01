import { Router } from 'express';
import authRoutes from './auth';
import serviceRoutes from './services';
import paymentRoutes from './payment';

const router = Router();

router.use('/auth', authRoutes);
router.use('/services', serviceRoutes);
router.use('/payment', paymentRoutes);

router.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date() });
});

export default router;
