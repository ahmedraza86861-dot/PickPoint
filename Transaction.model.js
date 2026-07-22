const pool = require('./db');

async function createTransaction({ userId, rideId, amount, type, method, referenceId, description }) {
  const result = await pool.query(
    `INSERT INTO transactions (user_id, ride_id, amount, type, method, reference_id, description)
     VALUES ($1,$2,$3,$4,$5,$6,$7)
     RETURNING *`,
    [userId, rideId, amount, type, method, referenceId, description]
  );
  return result.rows[0];
}

async function updateStatus(transactionId, status) {
  const result = await pool.query(
    'UPDATE transactions SET status = $1 WHERE id = $2 RETURNING *',
    [status, transactionId]
  );
  return result.rows[0];
}

async function findById(transactionId) {
  const result = await pool.query('SELECT * FROM transactions WHERE id = $1', [transactionId]);
  return result.rows[0] || null;
}

async function getHistoryForUser(userId, limit = 50) {
  const result = await pool.query(
    'SELECT * FROM transactions WHERE user_id = $1 ORDER BY created_at DESC LIMIT $2',
    [userId, limit]
  );
  return result.rows;
}

module.exports = { createTransaction, updateStatus, findById, getHistoryForUser };
