import pool from '../db.js';
import bcrypt from 'bcrypt';

export const getUserProfile = async (req, res) => {
    try {
        const userId = req.user.id;
        const [users] = await pool.query('SELECT id, name, email, role, profilePic, createdAt FROM Users WHERE id = ?', [userId]);
        
        if (users.length === 0) {
            return res.status(404).json({ message: 'User not found' });
        }

        const [stats] = await pool.query(`
            SELECT 
                COUNT(id) as totalQuizzes, 
                AVG(score/totalQuestions)*100 as averageScore, 
                MAX(score) as highestScore
            FROM Results WHERE userId = ?
        `, [userId]);

        res.status(200).json({ user: users[0], stats: stats[0] });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

export const getUserHistory = async (req, res) => {
    try {
        const userId = req.user.id;
        const [history] = await pool.query(`
            SELECT r.id, r.score, r.totalQuestions, r.timeTaken, r.createdAt, q.title, q.category 
            FROM Results r
            JOIN Quiz q ON r.quizId = q.id
            WHERE r.userId = ?
            ORDER BY r.createdAt DESC
        `, [userId]);

        res.status(200).json(history);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

export const changePassword = async (req, res) => {
    try {
        const userId = req.user.id;
        const { currentPassword, newPassword } = req.body;

        const [users] = await pool.query('SELECT password FROM Users WHERE id = ?', [userId]);
        if (users.length === 0) return res.status(404).json({ message: 'User not found' });

        const isMatch = await bcrypt.compare(currentPassword, users[0].password);
        if (!isMatch) return res.status(400).json({ message: 'Incorrect current password' });

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(newPassword, salt);

        await pool.query('UPDATE Users SET password = ? WHERE id = ?', [hashedPassword, userId]);
        
        res.status(200).json({ message: 'Password updated successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

export const deleteAccount = async (req, res) => {
    try {
        const userId = req.user.id;
        await pool.query('DELETE FROM Users WHERE id = ?', [userId]);
        res.status(200).json({ message: 'Account deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};
