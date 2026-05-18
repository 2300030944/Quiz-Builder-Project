import express from 'express';
import pool from '../db.js';
import { verifyToken } from '../middleware/authMiddleware.js';

const router = express.Router();

// 1. Search Quizzes
router.get('/search', async (req, res, next) => {
    try {
        const { query, category, difficulty } = req.query;
        let sql = "SELECT * FROM Quiz WHERE status = 'PUBLISHED'";
        const params = [];

        if (query) {
            sql += " AND (title LIKE ? OR description LIKE ?)";
            params.push(`%${query}%`, `%${query}%`);
        }
        if (category && category !== 'All') {
            sql += " AND category = ?";
            params.push(category);
        }
        if (difficulty && difficulty !== 'All') {
            sql += " AND difficulty = ?";
            params.push(difficulty);
        }

        const [quizzes] = await pool.query(sql, params);
        res.json(quizzes);
    } catch (error) {
        next(error);
    }
});

// 2. Notifications
router.get('/notifications', verifyToken, async (req, res, next) => {
    try {
        const [notifications] = await pool.query(
            "SELECT * FROM Notifications WHERE userId = ? ORDER BY createdAt DESC LIMIT 20",
            [req.user.id]
        );
        res.json(notifications);
    } catch (error) {
        next(error);
    }
});

router.put('/notifications/:id/read', verifyToken, async (req, res, next) => {
    try {
        await pool.query(
            "UPDATE Notifications SET isRead = TRUE WHERE id = ? AND userId = ?",
            [req.params.id, req.user.id]
        );
        res.json({ success: true });
    } catch (error) {
        next(error);
    }
});

// 3. Study Materials
router.get('/study-materials', async (req, res, next) => {
    try {
        const { category } = req.query;
        let sql = "SELECT * FROM StudyMaterials";
        const params = [];

        if (category && category !== 'All') {
            sql += " WHERE category = ?";
            params.push(category);
        }

        const [materials] = await pool.query(sql, params);
        res.json(materials);
    } catch (error) {
        next(error);
    }
});

router.post('/study-progress', verifyToken, async (req, res, next) => {
    try {
        const { materialId } = req.body;
        // Check if already exists
        const [existing] = await pool.query(
            "SELECT id FROM UserStudyProgress WHERE userId = ? AND materialId = ?",
            [req.user.id, materialId]
        );

        if (existing.length === 0) {
            await pool.query(
                "INSERT INTO UserStudyProgress (userId, materialId, status) VALUES (?, ?, 'COMPLETED')",
                [req.user.id, materialId]
            );
        }
        res.json({ success: true });
    } catch (error) {
        next(error);
    }
});

export default router;
