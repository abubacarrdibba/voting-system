const express = require('express');
const router = express.Router();
const pool = require('../db');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');

// create election
router.post('/elections', authMiddleware, adminMiddleware, async (req, res) => {
  const { title, description, start_time, end_time } = req.body;
  if (!title || !start_time || !end_time) return res.status(400).json({ error: 'Missing fields' });
  try {
    const { rows } = await pool.query(
      `INSERT INTO elections (title, description, start_time, end_time, is_published)
       VALUES ($1,$2,$3,$4,false) RETURNING *`,
      [title, description, start_time, end_time]
    );
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// create position
router.post('/positions', authMiddleware, adminMiddleware, async (req, res) => {
  const { election_id, title } = req.body;
  if (!election_id || !title) return res.status(400).json({ error: 'Missing fields' });
  try {
    const { rows } = await pool.query(
      `INSERT INTO positions (election_id, title) VALUES ($1,$2) RETURNING *`,
      [election_id, title]
    );
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// create candidate
router.post('/candidates', authMiddleware, adminMiddleware, async (req, res) => {
  const { position_id, name, manifesto_text } = req.body;
  if (!position_id || !name) return res.status(400).json({ error: 'Missing fields' });
  try {
    const { rows } = await pool.query(
      `INSERT INTO candidates (position_id, name, manifesto_text) VALUES ($1,$2,$3) RETURNING *`,
      [position_id, name, manifesto_text]
    );
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
