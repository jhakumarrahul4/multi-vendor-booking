const pool = require('../db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { secret, expiresIn } = require('../config/jwt');

const register = async (req, res) => {
  const { name, email, password, role } = req.body;
  const roleMap = { vendor: 2, customer: 3 };
  const role_id = roleMap[role];

  if (!role_id) return res.status(400).json({ message: 'Invalid role' });

  try {
    const existing = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
    if (existing.rows.length > 0)
      return res.status(400).json({ message: 'Email already registered' });

    const hashed = await bcrypt.hash(password, 10);
    const result = await pool.query(
      'INSERT INTO users (name, email, password, role_id) VALUES ($1,$2,$3,$4) RETURNING id',
      [name, email, hashed, role_id]
    );

    if (role_id === 2) {
      await pool.query('INSERT INTO vendors (user_id) VALUES ($1)', [result.rows[0].id]);
    }

    res.status(201).json({ message: 'Registration successful' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

const login = async (req, res) => {
  const { email, password } = req.body;

  try {
    const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    if (result.rows.length === 0)
      return res.status(400).json({ message: 'Invalid credentials' });

    const user = result.rows[0];
    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(400).json({ message: 'Invalid credentials' });

    const token = jwt.sign(
      { id: user.id, name: user.name, role_id: user.role_id },
      secret,
      { expiresIn }
    );

    res.json({ token, user: { id: user.id, name: user.name, role_id: user.role_id } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { register, login };