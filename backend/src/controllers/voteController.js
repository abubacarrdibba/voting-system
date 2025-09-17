// src/controllers/voteController.js
const pool = require('../db');

async function castVote(req, res) {
  const userId = req.user.id;
  const electionId = req.params.id;
  const votes = req.body.votes; // array of { position_id, candidate_id }

  if (!Array.isArray(votes) || votes.length === 0) {
    return res.status(400).json({ error: 'No votes submitted' });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // check election exists and is active
    const { rows: elRows } = await client.query(
      `SELECT start_time, end_time FROM elections WHERE id=$1 FOR SHARE`,
      [electionId]
    );
    if (!elRows[0]) throw { status: 404, message: 'Election not found' };

    const now = new Date();
    const start = new Date(elRows[0].start_time);
    const end = new Date(elRows[0].end_time);
    if (now < start || now > end) throw { status: 400, message: 'Election is not active' };

    // insert into voter_ballots (unique constraint prevents double voting)
    const vbInsertQ = `INSERT INTO voter_ballots (election_id, user_id, cast_at) VALUES ($1,$2,NOW()) RETURNING id`;
    await client.query(vbInsertQ, [electionId, userId]);

    // insert each vote row
    const voteInsert = `INSERT INTO votes (id, election_id, position_id, candidate_id, cast_at)
                        VALUES (gen_random_uuid(), $1, $2, $3, NOW())`;
    for (const v of votes) {
      if (!v.position_id || !v.candidate_id) throw { status: 400, message: 'Invalid vote format' };
      await client.query(voteInsert, [electionId, v.position_id, v.candidate_id]);
    }

    // log audit (optional)
    await client.query(
      `INSERT INTO audit_logs (user_id, action, metadata, created_at) VALUES ($1,$2,$3,NOW())`,
      [userId, 'cast_vote', JSON.stringify({ electionId, votes })]
    );

    await client.query('COMMIT');
    res.json({ success: true, message: 'Vote recorded' });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error(err);
    if (err.code === '23505' || err.constraint === 'voter_ballots_election_id_user_id_key') {
      return res.status(409).json({ error: 'You have already voted in this election' });
    }
    res.status(err.status || 500).json({ error: err.message || 'Server error' });
  } finally {
    client.release();
  }
}

module.exports = { castVote };
