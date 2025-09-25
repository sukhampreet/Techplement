// routes/auth.js
const express = require('express');
const router = express.Router();
const db = require('../db');
const bcrypt = require('bcryptjs');

// Register new user
router.post('/register', (req, res) => {
  const { name, email, password } = req.body;

  // check required fields
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Name, email, and password are required' });
  }

  // hash the password
  const hashed = bcrypt.hashSync(password, 8);

  // insert user into DB
  const stmt = `INSERT INTO users (name, email, password) VALUES (?, ?, ?)`;
  db.run(stmt, [name, email, hashed], function (err) {
    if (err) {
      if (err.message.includes('UNIQUE')) {
        return res.status(400).json({ error: 'Email already registered' });
      }
      return res.status(500).json({ error: err.message });
    }

    return res.json({
      message: '✅ User registered successfully',
      user: { id: this.lastID, name, email }
    });
  });
});

module.exports = router;
// Login existing user
const jwt = require('jsonwebtoken'); // add this at top if not already
const JWT_SECRET = 'supersecretkey'; // later move to .env

router.post('/login', (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  db.get('SELECT * FROM users WHERE email = ?', [email], (err, user) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!user) return res.status(400).json({ error: 'Invalid credentials' });

    // check password
    const ok = bcrypt.compareSync(password, user.password);
    if (!ok) return res.status(400).json({ error: 'Invalid credentials' });

    // create JWT token
    const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: '1h' });

    return res.json({
      message: '✅ Logged in successfully',
      token,
      user: { id: user.id, name: user.name, email: user.email }
    });
  });
});
// Middleware to check token
function authMiddleware(req, res, next) {
  const header = req.headers['authorization'];
  if (!header) return res.status(401).json({ error: 'Authorization header required' });

  const token = header.split(' ')[1]; // "Bearer <token>"
  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) return res.status(401).json({ error: 'Invalid or expired token' });
    req.userId = decoded.id;
    next();
  });
}

// Get profile (protected)
router.get('/profile', authMiddleware, (req, res) => {
  db.get('SELECT id, name, email, created_at FROM users WHERE id = ?', [req.userId], (err, user) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!user) return res.status(404).json({ error: 'User not found' });
    return res.json({ user });
  });
});
