import express from 'express';
import { getUserProfile, getUserHistory, changePassword, deleteAccount } from '../controllers/userController.js';
import { verifyToken } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/profile', verifyToken, getUserProfile);
router.get('/history', verifyToken, getUserHistory);
router.put('/profile/password', verifyToken, changePassword);
router.delete('/profile', verifyToken, deleteAccount);

export default router;
