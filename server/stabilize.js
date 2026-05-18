import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '.env') });

async function verifyAndStabilize() {
    console.log("--- Starting Database Verification & Stabilization ---");
    
    const config = {
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || 'quiz_builder'
    };

    let connection;
    try {
        connection = await mysql.createConnection(config);
        console.log("✅ Database connection successful");

        // 1. Verify/Update Schema
        console.log("Verifying Quiz table schema...");
        const [columns] = await connection.query('SHOW COLUMNS FROM Quiz');
        const columnNames = columns.map(c => c.Field);

        const requiredColumns = [
            { name: 'maxAttempts', type: 'INT DEFAULT 1' },
            { name: 'startDateTime', type: 'DATETIME NULL' },
            { name: 'endDateTime', type: 'DATETIME NULL' }
        ];

        for (const col of requiredColumns) {
            if (!columnNames.includes(col.name)) {
                console.log(`Adding missing column: ${col.name}`);
                await connection.query(`ALTER TABLE Quiz ADD COLUMN ${col.name} ${col.type}`);
            } else {
                console.log(`✅ Column ${col.name} exists`);
            }
        }

        // 2. Verify Admin Role
        console.log("Verifying Admin roles...");
        const [users] = await connection.query('SELECT id, email, role FROM Users');
        if (users.length > 0) {
            const admins = users.filter(u => u.role === 'ADMIN');
            if (admins.length === 0) {
                console.log(`No admin found. Promoting user ${users[0].email} to ADMIN.`);
                await connection.query('UPDATE Users SET role = ? WHERE id = ?', ['ADMIN', users[0].id]);
                console.log("✅ User promoted to ADMIN");
            } else {
                console.log(`✅ Found ${admins.length} admin(s)`);
            }
        } else {
            console.log("⚠️ No users found in database. Please register first.");
        }

        console.log("--- Verification Complete ---");
    } catch (error) {
        console.error("❌ Stabilization Failed:", error.message);
    } finally {
        if (connection) await connection.end();
    }
}

verifyAndStabilize();
