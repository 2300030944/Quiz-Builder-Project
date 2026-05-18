import pool from './db.js';

async function migrate() {
    console.log("--- Starting Migration V4 ---");
    try {
        // 1. Create Notifications Table
        console.log("Creating Notifications table...");
        await pool.query(`
            CREATE TABLE IF NOT EXISTS Notifications (
                id INT AUTO_INCREMENT PRIMARY KEY,
                userId INT NOT NULL,
                title VARCHAR(255) NOT NULL,
                message TEXT NOT NULL,
                type ENUM('INFO', 'SUCCESS', 'WARNING', 'ACHIEVEMENT') DEFAULT 'INFO',
                isRead BOOLEAN DEFAULT FALSE,
                createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (userId) REFERENCES Users(id) ON DELETE CASCADE
            )
        `);

        // 2. Create StudyMaterials Table
        console.log("Creating StudyMaterials table...");
        await pool.query(`
            CREATE TABLE IF NOT EXISTS StudyMaterials (
                id INT AUTO_INCREMENT PRIMARY KEY,
                category VARCHAR(100) NOT NULL,
                title VARCHAR(255) NOT NULL,
                description TEXT,
                type ENUM('PDF', 'VIDEO', 'ARTICLE', 'NOTE') NOT NULL,
                url TEXT NOT NULL,
                thumbnail VARCHAR(255),
                createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        // 3. Create UserStudyProgress Table
        console.log("Creating UserStudyProgress table...");
        await pool.query(`
            CREATE TABLE IF NOT EXISTS UserStudyProgress (
                id INT AUTO_INCREMENT PRIMARY KEY,
                userId INT NOT NULL,
                materialId INT NOT NULL,
                status ENUM('VIEWED', 'COMPLETED') DEFAULT 'VIEWED',
                completedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (userId) REFERENCES Users(id) ON DELETE CASCADE,
                FOREIGN KEY (materialId) REFERENCES StudyMaterials(id) ON DELETE CASCADE
            )
        `);

        // 4. Update Quiz Table for Study Requirements
        console.log("Updating Quiz table...");
        const [quizCols] = await pool.query('SHOW COLUMNS FROM Quiz');
        const quizColNames = quizCols.map(c => c.Field);
        if (!quizColNames.includes('isStudyRequired')) {
            await pool.query('ALTER TABLE Quiz ADD COLUMN isStudyRequired BOOLEAN DEFAULT FALSE');
        }

        console.log("✅ Database Schema Updated");

        // 5. Seed Sample Quizzes and Materials
        // I'll do this in a separate step or just here if it's small.
        // Let's add at least one for each category as requested.
        
        console.log("Seeding Sample Data...");
        
        // Sample Materials
        const materials = [
            ['Technology', 'Python for Beginners', 'Introduction to Python syntax and basics.', 'VIDEO', 'https://www.youtube.com/watch?v=kqtD5dpn9C8'],
            ['Technology', 'React Hooks Guide', 'Understanding useState and useEffect.', 'PDF', 'https://reactjs.org/docs/hooks-intro.html'],
            ['Science', 'Solar System Overview', 'Facts about planets and stars.', 'ARTICLE', 'https://solarsystem.nasa.gov/planets/overview/'],
            ['History', 'Indian Independence Movement', 'A brief history of India\'s struggle.', 'NOTE', 'https://en.wikipedia.org/wiki/Indian_independence_movement']
        ];

        for (const m of materials) {
            await pool.query('INSERT INTO StudyMaterials (category, title, description, type, url) VALUES (?, ?, ?, ?, ?)', m);
        }

        console.log("✅ Seed Data Inserted");

    } catch (err) {
        console.error("❌ Migration failed:", err.message);
    } finally {
        process.exit();
    }
}

migrate();
