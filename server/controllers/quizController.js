import pool from '../db.js';
import crypto from 'crypto';

export const getAllQuizzes = async (req, res) => {
    try {
        const { category } = req.query;
        let sql = 'SELECT * FROM Quiz WHERE status = "PUBLISHED"';
        const params = [];

        if (category && category !== 'All') {
            sql += ' AND category = ?';
            params.push(category);
        }

        sql += ' ORDER BY createdAt DESC';
        const [quizzes] = await pool.query(sql, params);
        res.status(200).json(quizzes);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

export const getQuizzesByCategory = async (req, res) => {
    try {
        const { category } = req.params;
        const [quizzes] = await pool.query(
            'SELECT * FROM Quiz WHERE category = ? AND status = "PUBLISHED" ORDER BY createdAt DESC',
            [category]
        );
        res.status(200).json(quizzes);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

export const getQuizById = async (req, res) => {
    try {
        const { id } = req.params;
        const [quizzes] = await pool.query('SELECT * FROM Quiz WHERE id = ?', [id]);
        
        if (quizzes.length === 0) {
            return res.status(404).json({ message: 'Quiz not found' });
        }

        const [questions] = await pool.query('SELECT * FROM Questions WHERE quizId = ?', [id]);
        
        const quiz = quizzes[0];
        const now = new Date();

        if (req.user.role !== 'ADMIN') {
            // Check timing
            if (quiz.startDateTime && now < new Date(quiz.startDateTime)) {
                return res.status(403).json({ message: 'Quiz has not started yet', type: 'TIMING' });
            }
            if (quiz.endDateTime && now > new Date(quiz.endDateTime)) {
                return res.status(403).json({ message: 'Quiz deadline completed', type: 'TIMING' });
            }

            // Check attempts
            const [attempts] = await pool.query('SELECT COUNT(*) as count FROM Results WHERE userId = ? AND quizId = ?', [req.user.id, id]);
            if (quiz.maxAttempts && attempts[0].count >= quiz.maxAttempts) {
                return res.status(403).json({ message: 'Maximum attempts reached', type: 'ATTEMPTS' });
            }
        }

        const formattedQuestions = questions.map(q => {
            const formatted = {
                id: q.id,
                question: q.question,
                options: [q.optionA, q.optionB, q.optionC, q.optionD],
                optionA: q.optionA, // Keep these for legacy if needed
                optionB: q.optionB,
                optionC: q.optionC,
                optionD: q.optionD,
                explanation: q.explanation
            };
            if (req.user.role === 'ADMIN' || req.query.showAnswers === 'true') {
                formatted.correctAnswer = q.correctAnswer;
            }
            return formatted;
        });

        res.status(200).json({ 
            quizId: quiz.id, 
            title: quiz.title, 
            quiz, // keep the original quiz object too
            questions: formattedQuestions 
        });
    } catch (error) {
        console.error("Get Quiz By ID Error:", error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

export const createQuiz = async (req, res) => {
    const connection = await pool.getConnection();
    try {
        const { title, description, category, difficulty, timeLimit, maxAttempts, startDateTime, endDateTime, questions } = req.body;
        
        if (!title || !questions || questions.length === 0) {
            return res.status(400).json({ message: 'Title and at least one question are required' });
        }

        await connection.beginTransaction();

        const quizCode = crypto.randomBytes(3).toString('hex').toUpperCase();
        const creatorId = req.user.id;

        // Convert empty strings to null for MySQL DATETIME
        const start = !startDateTime || startDateTime === '' ? null : startDateTime;
        const end = !endDateTime || endDateTime === '' ? null : endDateTime;

        const [quizResult] = await connection.query(
            'INSERT INTO Quiz (creatorId, title, description, category, difficulty, timeLimit, quizCode, maxAttempts, startDateTime, endDateTime) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [creatorId, title, description || '', category || '', difficulty || 'Medium', parseInt(timeLimit) || 10, quizCode, parseInt(maxAttempts) || 1, start, end]
        );

        const quizId = quizResult.insertId;

        for (let q of questions) {
            if (!q.question) continue;
            await connection.query(
                'INSERT INTO Questions (quizId, question, optionA, optionB, optionC, optionD, correctAnswer) VALUES (?, ?, ?, ?, ?, ?, ?)',
                [quizId, q.question, q.optionA || '', q.optionB || '', q.optionC || '', q.optionD || '', q.correctAnswer || 'A']
            );
        }

        await connection.commit();
        res.status(201).json({ message: 'Quiz created successfully', quizId, quizCode });
    } catch (error) {
        await connection.rollback();
        console.error("Create Quiz Error:", error);
        res.status(500).json({ message: 'Server error', error: error.message });
    } finally {
        connection.release();
    }
};

export const submitQuiz = async (req, res) => {
    try {
        const { quizId, answers, timeTaken } = req.body;
        const userId = req.user.id;

        if (!quizId || !answers) {
            return res.status(400).json({ message: 'Quiz ID and answers are required' });
        }

        const [quizzes] = await pool.query('SELECT * FROM Quiz WHERE id = ?', [quizId]);
        if (quizzes.length === 0) {
            return res.status(404).json({ message: 'Quiz not found' });
        }
        const quiz = quizzes[0];

        // Validate attempts again at submission
        const [attempts] = await pool.query('SELECT COUNT(*) as count FROM Results WHERE userId = ? AND quizId = ?', [userId, quizId]);
        if (quiz.maxAttempts && attempts[0].count >= quiz.maxAttempts) {
            return res.status(403).json({ message: 'Maximum attempts reached' });
        }

        const [questions] = await pool.query('SELECT id, correctAnswer FROM Questions WHERE quizId = ?', [quizId]);
        if (questions.length === 0) {
            return res.status(404).json({ message: 'Quiz has no questions' });
        }

        let score = 0;
        const totalQuestions = questions.length;
        const breakdown = {};

        questions.forEach(q => {
            const isCorrect = answers[q.id] === q.correctAnswer;
            if (isCorrect) {
                score += 1;
            }
            breakdown[q.id] = {
                correctAnswer: q.correctAnswer,
                isCorrect
            };
        });

        const [result] = await pool.query(
            'INSERT INTO Results (userId, quizId, score, totalQuestions, timeTaken) VALUES (?, ?, ?, ?, ?)',
            [userId, quizId, score, totalQuestions, parseInt(timeTaken) || 0]
        );

        res.status(200).json({ 
            message: 'Quiz submitted successfully', 
            score, 
            totalQuestions, 
            percentage: (score / totalQuestions) * 100,
            breakdown // return breakdown for frontend
        });

    } catch (error) {
        console.error("Submit Quiz Error:", error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

export const getQuizByCode = async (req, res) => {
    try {
        const { code } = req.params;
        const [quizzes] = await pool.query('SELECT id, title, description, quizCode FROM Quiz WHERE quizCode = ?', [code]);
        if (quizzes.length === 0) {
            return res.status(404).json({ message: 'Invalid quiz code' });
        }
        res.status(200).json(quizzes[0]);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

export const getQuizzesByCreator = async (req, res) => {
    try {
        const creatorId = req.user.id;
        const [quizzes] = await pool.query('SELECT * FROM Quiz WHERE creatorId = ? ORDER BY createdAt DESC', [creatorId]);
        res.status(200).json(quizzes);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

export const getQuizLeaderboard = async (req, res) => {
    try {
        const { id } = req.params;
        const [leaderboard] = await pool.query(
            `SELECT u.name, r.score, r.totalQuestions, r.timeTaken, (r.score / r.totalQuestions) * 100 as percentage 
             FROM Results r 
             JOIN Users u ON r.userId = u.id 
             WHERE r.quizId = ? 
             ORDER BY percentage DESC, r.timeTaken ASC 
             LIMIT 10`, 
            [id]
        );
        res.status(200).json(leaderboard);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

export const updateQuiz = async (req, res) => {
    const connection = await pool.getConnection();
    try {
        const { id } = req.params;
        const { title, description, category, difficulty, timeLimit, maxAttempts, startDateTime, endDateTime, questions } = req.body;
        
        if (!id) return res.status(400).json({ message: 'Quiz ID is required' });

        await connection.beginTransaction();

        // Convert empty strings to null for MySQL DATETIME
        const start = !startDateTime || startDateTime === '' ? null : startDateTime;
        const end = !endDateTime || endDateTime === '' ? null : endDateTime;
        
        // Ensure numbers are numbers
        const cleanTimeLimit = parseInt(timeLimit) || 0;
        const cleanMaxAttempts = parseInt(maxAttempts) || 1;

        const [result] = await connection.query(
            'UPDATE Quiz SET title = ?, description = ?, category = ?, difficulty = ?, timeLimit = ?, maxAttempts = ?, startDateTime = ?, endDateTime = ? WHERE id = ? AND creatorId = ?',
            [title, description || '', category || '', difficulty || 'Medium', cleanTimeLimit, cleanMaxAttempts, start, end, id, req.user.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Quiz not found or you're not authorized to edit it" });
        }

        if (questions && questions.length > 0) {
            await connection.query('DELETE FROM Questions WHERE quizId = ?', [id]);
            for (let q of questions) {
                if (!q.question) continue;
                await connection.query(
                    'INSERT INTO Questions (quizId, question, optionA, optionB, optionC, optionD, correctAnswer) VALUES (?, ?, ?, ?, ?, ?, ?)',
                    [id, q.question, q.optionA || '', q.optionB || '', q.optionC || '', q.optionD || '', q.correctAnswer || 'A']
                );
            }
        }

        await connection.commit();
        res.status(200).json({ message: 'Quiz updated successfully' });
    } catch (error) {
        await connection.rollback();
        console.error("Update Quiz Error:", error);
        res.status(500).json({ message: 'Server error', error: error.message });
    } finally {
        connection.release();
    }
};

export const getAdminQuizHistory = async (req, res) => {
    try {
        const creatorId = req.user.id;
        const [quizzes] = await pool.query(`
            SELECT q.*, 
            (SELECT COUNT(DISTINCT userId) FROM Results WHERE quizId = q.id) as totalParticipants,
            (SELECT AVG((score/totalQuestions)*100) FROM Results WHERE quizId = q.id) as averageScore
            FROM Quiz q 
            WHERE q.creatorId = ? 
            ORDER BY q.createdAt DESC`, 
            [creatorId]
        );
        res.status(200).json(quizzes);
    } catch (error) {
        console.error("Get Admin History Error:", error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

