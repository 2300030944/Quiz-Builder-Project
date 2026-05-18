import express from 'express';
import { getStats, getAnalytics } from '../controllers/adminController.js';
import { verifyAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/stats', verifyAdmin, getStats);
router.get('/analytics', verifyAdmin, getAnalytics);

export default router;
