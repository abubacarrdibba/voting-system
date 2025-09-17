// src/routes/vote.js
const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const { castVote } = require('../controllers/voteController');

// POST /api/elections/:id/vote
router.post('/:id/vote', authMiddleware, castVote);

module.exports = router;
