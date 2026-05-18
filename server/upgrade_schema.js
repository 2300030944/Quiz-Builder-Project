import pool from './db.js';

async function upgradeSchema() {
    console.log("--- Upgrading Database Schema ---");
    try {
        // 1. Upgrade Quiz Table
        console.log("Upgrading Quiz table...");
        const [quizCols] = await pool.query('SHOW COLUMNS FROM Quiz');
        const quizColNames = quizCols.map(c => c.Field);

        if (!quizColNames.includes('thumbnail')) {
            await pool.query('ALTER TABLE Quiz ADD COLUMN thumbnail VARCHAR(255) DEFAULT NULL');
        }
        if (!quizColNames.includes('status')) {
            await pool.query("ALTER TABLE Quiz ADD COLUMN status ENUM('PUBLISHED', 'UNPUBLISHED') DEFAULT 'PUBLISHED'");
        }

        // 2. Upgrade Questions Table
        console.log("Upgrading Questions table...");
        const [quesCols] = await pool.query('SHOW COLUMNS FROM Questions');
        const quesColNames = quesCols.map(c => c.Field);

        if (!quesColNames.includes('explanation')) {
            await pool.query('ALTER TABLE Questions ADD COLUMN explanation TEXT DEFAULT NULL');
        }
        if (!quesColNames.includes('orderIndex')) {
            await pool.query('ALTER TABLE Questions ADD COLUMN orderIndex INT DEFAULT 0');
        }
        if (!quesColNames.includes('imageUrl')) {
            await pool.query('ALTER TABLE Questions ADD COLUMN imageUrl VARCHAR(255) DEFAULT NULL');
        }
        if (!quesColNames.includes('type')) {
            await pool.query("ALTER TABLE Questions ADD COLUMN type ENUM('MCQ', 'TRUE_FALSE', 'FILL_BLANK') DEFAULT 'MCQ'");
        }

        console.log("✅ Schema upgrade successful");
    } catch (err) {
        console.error("❌ Schema upgrade failed:", err.message);
    } finally {
        process.exit();
    }
}

upgradeSchema();
