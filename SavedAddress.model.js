const pool = require('./db');

async function addAddress(userId, { label, address, lat, lng }) {
  const result = await pool.query(
    `INSERT INTO saved_addresses (user_id, label, address, lat, lng)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [userId, label, address, lat, lng]
  );
  return result.rows[0];
}

async function getAddressesForUser(userId) {
  const result = await pool.query(
    'SELECT * FROM saved_addresses WHERE user_id = $1 ORDER BY created_at DESC',
    [userId]
  );
  return result.rows;
}

async function deleteAddress(userId, addressId) {
  await pool.query(
    'DELETE FROM saved_addresses WHERE id = $1 AND user_id = $2',
    [addressId, userId]
  );
}

module.exports = { addAddress, getAddressesForUser, deleteAddress };
