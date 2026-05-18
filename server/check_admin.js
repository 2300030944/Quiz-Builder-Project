import pool from './db.js';
import dotenv from 'dotenv';
dotenv.config();

async function checkUsers() {
  try {
    const [rows] = await pool.query('SELECT id, name, email, role FROM Users');
    console.log(JSON.stringify(rows, null, 2));
    
    // Check if there's any admin
    const admins = rows.filter(u => u.role === 'ADMIN');
    if (admins.length === 0 && rows.length > 0) {
      console.log("No ADMIN found. Promoting first user to ADMIN.");
      await pool.query('UPDATE Users SET role = ? WHERE id = ?', ['ADMIN', rows[0].id]);
      console.log(`User ${rows[0].email} promoted to ADMIN.`);
    }
    
    process.exit(0);
  } catch(e) {
    console.error(e.message);
    process.exit(1);
  }
}
checkUsers();
