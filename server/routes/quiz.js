import express from 'express';
import { getAllQuizzes, getQuizById, createQuiz, updateQuiz, submitQuiz, getQuizByCode, getQuizzesByCreator, getQuizLeaderboard, getAdminQuizHistory, getQuizzesByCategory } from '../controllers/quizController.js';
import { verifyToken, verifyAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/all', verifyToken, getAllQuizzes);
router.get('/category/:category', verifyToken, getQuizzesByCategory);
router.get('/creator', verifyAdmin, getQuizzesByCreator);
router.get('/history/admin', verifyAdmin, getAdminQuizHistory);
router.put('/update/:id', verifyAdmin, updateQuiz);
router.get('/code/:code', verifyToken, getQuizByCode);
router.get('/:id/leaderboard', verifyToken, getQuizLeaderboard);
router.get('/:id', verifyToken, getQuizById);
router.post('/create', verifyAdmin, createQuiz);
router.post('/submit', verifyToken, submitQuiz);

export default router;
