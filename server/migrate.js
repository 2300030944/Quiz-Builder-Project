import pool from './db.js';
import dotenv from 'dotenv';

dotenv.config();

async function alterDb() {
  try {
    try { await pool.query('ALTER TABLE Quiz ADD COLUMN maxAttempts INT DEFAULT 1'); } catch(e) { console.log(e.message) }
    try { await pool.query('ALTER TABLE Quiz ADD COLUMN startDateTime DATETIME NULL'); } catch(e) { console.log(e.message) }
    try { await pool.query('ALTER TABLE Quiz ADD COLUMN endDateTime DATETIME NULL'); } catch(e) { console.log(e.message) }
    console.log("DB updated");
    process.exit(0);
  } catch(e) {
    console.log(e.message);
    process.exit(1);
  }
}
alterDb();
