// src/routes/elections.js
const express = require('express');
const router = express.Router();
const pool = require('../db');
const authMiddleware = require('../middleware/authMiddleware');

// GET /api/elections  -> list elections
router.get('/', async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT id, title, description, start_time, end_time, is_published FROM elections ORDER BY start_time DESC');
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/elections/:id/ballot -> positions + candidates
router.get('/:id/ballot', async (req, res) => {
  const electionId = req.params.id;
  try {
    const q = `
      SELECT p.id AS position_id, p.title AS position_title,
             c.id AS candidate_id, c.name AS candidate_name, c.manifesto_text
      FROM positions p
      LEFT JOIN candidates c ON p.id = c.position_id
      WHERE p.election_id = $1
      ORDER BY p.id;
    `;
    const { rows } = await pool.query(q, [electionId]);

    // transform rows into nested structure
    const positions = [];
    const map = {};
    for (const r of rows) {
      if (!map[r.position_id]) {
        map[r.position_id] = { id: r.position_id, title: r.position_title, candidates: [] };
        positions.push(map[r.position_id]);
      }
      if (r.candidate_id) {
        map[r.position_id].candidates.push({
          id: r.candidate_id,
          name: r.candidate_name,
          manifesto: r.manifesto_text
        });
      }
    }
    res.json({ positions });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
