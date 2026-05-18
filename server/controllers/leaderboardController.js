import pool from '../db.js';

export const getQuizLeaderboard = async (req, res) => {
    try {
        const { quizId } = req.params;
        const [leaderboard] = await pool.query(`
            SELECT u.name, u.profilePic, r.score, r.totalQuestions, r.timeTaken, r.createdAt
            FROM Results r
            JOIN Users u ON r.userId = u.id
            WHERE r.quizId = ?
            ORDER BY r.score DESC, r.timeTaken ASC
            LIMIT 10
        `, [quizId]);

        res.status(200).json(leaderboard);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

export const getGlobalLeaderboard = async (req, res) => {
    try {
        const [leaderboard] = await pool.query(`
            SELECT u.name, u.profilePic, SUM(r.score) as totalScore, COUNT(r.id) as quizzesAttempted
            FROM Results r
            JOIN Users u ON r.userId = u.id
            GROUP BY u.id
            ORDER BY totalScore DESC
            LIMIT 10
        `);

        res.status(200).json(leaderboard);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};
