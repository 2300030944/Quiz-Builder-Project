import pool from '../db.js';

export const getStats = async (req, res, next) => {
    try {
        const [usersCount] = await pool.query('SELECT COUNT(*) as count FROM Users');
        const [quizzesCount] = await pool.query('SELECT COUNT(*) as count FROM Quiz');
        const [questionsCount] = await pool.query('SELECT COUNT(*) as count FROM Questions');
        const [attemptsCount] = await pool.query('SELECT COUNT(*) as count FROM Results');
        const [avgScore] = await pool.query('SELECT AVG(score / totalQuestions * 100) as avg FROM Results');
        
        // Active users (users who attempted a quiz in the last 7 days)
        const [activeUsers] = await pool.query('SELECT COUNT(DISTINCT userId) as count FROM Results WHERE createdAt >= DATE_SUB(NOW(), INTERVAL 7 DAY)');

        res.json({
            totalUsers: usersCount[0].count,
            totalQuizzes: quizzesCount[0].count,
            totalQuestions: questionsCount[0].count,
            totalAttempts: attemptsCount[0].count,
            averageScore: Math.round(avgScore[0].avg || 0),
            activeUsers: activeUsers[0].count,
            trends: {
                users: 12, // Dummy trend data
                quizzes: 5,
                attempts: 18
            }
        });
    } catch (error) {
        next(error);
    }
};

export const getAnalytics = async (req, res, next) => {
    try {
        // Daily attempts for the last 7 days
        const [attemptsData] = await pool.query(`
            SELECT DATE(createdAt) as date, COUNT(*) as count 
            FROM Results 
            WHERE createdAt >= DATE_SUB(NOW(), INTERVAL 7 DAY)
            GROUP BY DATE(createdAt)
            ORDER BY DATE(createdAt) ASC
        `);

        // Category distribution
        const [categoryData] = await pool.query(`
            SELECT category as name, COUNT(*) as value 
            FROM Quiz 
            GROUP BY category
        `);

        res.json({
            attempts: attemptsData,
            categories: categoryData
        });
    } catch (error) {
        next(error);
    }
};
