const pool = require('./db');

/**
 * All direct SQL for the `users` table lives here ONLY.
 * Nothing outside this file should write raw SQL against `users`.
 */

async function createUser({ name, phone, passwordHash, role }) {
  const result = await pool.query(
    `INSERT INTO users (name, phone, password_hash, role)
     VALUES ($1, $2, $3, $4)
     RETURNING id, name, phone, role, is_verified, created_at`,
    [name, phone, passwordHash, role]
  );
  return result.rows[0];
}

async function findByPhone(phone) {
  const result = await pool.query('SELECT * FROM users WHERE phone = $1', [phone]);
  return result.rows[0] || null;
}

async function findById(id) {
  const result = await pool.query('SELECT * FROM users WHERE id = $1', [id]);
  return result.rows[0] || null;
}

async function setOtp(userId, otpCode, expiresAt) {
  await pool.query(
    'UPDATE users SET otp_code = $1, otp_expires_at = $2 WHERE id = $3',
    [otpCode, expiresAt, userId]
  );
}

async function verifyUser(userId) {
  await pool.query(
    'UPDATE users SET is_verified = TRUE, otp_code = NULL, otp_expires_at = NULL WHERE id = $1',
    [userId]
  );
}

async function updateProfile(userId, { name, email, language_pref }) {
  const result = await pool.query(
    `UPDATE users SET
       name = COALESCE($1, name),
       email = COALESCE($2, email),
       language_pref = COALESCE($3, language_pref),
       updated_at = now()
     WHERE id = $4
     RETURNING id, name, phone, email, role, language_pref`,
    [name, email, language_pref, userId]
  );
  return result.rows[0];
}

module.exports = {
  createUser,
  findByPhone,
  findById,
  setOtp,
  verifyUser,
  updateProfile,
};
