const pool = require('./db');

async function createReview({ rideId, fromUserId, toUserId, rating, comment }) {
  const result = await pool.query(
    `INSERT INTO reviews (ride_id, from_user_id, to_user_id, rating, comment)
     VALUES ($1,$2,$3,$4,$5)
     RETURNING *`,
    [rideId, fromUserId, toUserId, rating, comment]
  );
  return result.rows[0];
}

async function getAverageRatingForUser(userId) {
  const result = await pool.query(
    'SELECT AVG(rating)::numeric(3,2) AS avg_rating, COUNT(*) AS review_count FROM reviews WHERE to_user_id = $1',
    [userId]
  );
  return result.rows[0];
}

module.exports = { createReview, getAverageRatingForUser };
