// db.js
const sqlite3 = require('sqlite3').verbose();

// create or open database file
const db = new sqlite3.Database('./users.db', (err) => {
  if (err) return console.error('❌ DB error:', err.message);
  console.log('✅ Connected to users.db');
});

// create users table if it doesn’t exist
db.run(`CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT,
  email TEXT UNIQUE,
  password TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
)`);

module.exports = db;
