import express from 'express';
import { getQuizLeaderboard, getGlobalLeaderboard } from '../controllers/leaderboardController.js';
import { verifyToken } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/global', getGlobalLeaderboard);
router.get('/quiz/:quizId', getQuizLeaderboard);

export default router;
