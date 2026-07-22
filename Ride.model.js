const pool = require('./db');

async function createRide(passengerId, data) {
  const {
    pickup, dropoff, vehicle_type, fare_estimate,
    distance_km, duration_min, payment_method, scheduled_time,
  } = data;

  const result = await pool.query(
    `INSERT INTO rides
       (passenger_id, pickup_lat, pickup_lng, pickup_address,
        dropoff_lat, dropoff_lng, dropoff_address, vehicle_type,
        fare_estimate, distance_km, duration_min, payment_method, scheduled_time)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)
     RETURNING *`,
    [passengerId, pickup.lat, pickup.lng, pickup.address || null,
     dropoff.lat, dropoff.lng, dropoff.address || null, vehicle_type,
     fare_estimate, distance_km, duration_min, payment_method, scheduled_time || null]
  );
  return result.rows[0];
}

async function findById(rideId) {
  const result = await pool.query('SELECT * FROM rides WHERE id = $1', [rideId]);
  return result.rows[0] || null;
}

async function assignDriver(rideId, driverId) {
  const result = await pool.query(
    `UPDATE rides SET driver_id = $1, status = 'accepted', accepted_at = now()
     WHERE id = $2 RETURNING *`,
    [driverId, rideId]
  );
  return result.rows[0];
}

async function updateStatus(rideId, status, extra = {}) {
  const timestampColumn = {
    in_progress: 'started_at',
    completed: 'completed_at',
  }[status];

  let query, params;
  if (status === 'cancelled') {
    query = `UPDATE rides SET status = $1, cancelled_by = $2, cancel_reason = $3
              WHERE id = $4 RETURNING *`;
    params = [status, extra.cancelled_by || null, extra.cancel_reason || null, rideId];
  } else if (timestampColumn) {
    query = `UPDATE rides SET status = $1, ${timestampColumn} = now(),
              fare_final = COALESCE($2, fare_final)
              WHERE id = $3 RETURNING *`;
    params = [status, extra.fare_final || null, rideId];
  } else {
    query = 'UPDATE rides SET status = $1 WHERE id = $2 RETURNING *';
    params = [status, rideId];
  }

  const result = await pool.query(query, params);
  return result.rows[0];
}

async function getHistoryForUser(userId, role, page = 1, limit = 20) {
  const offset = (page - 1) * limit;
  const column = role === 'driver' ? 'driver_id' : 'passenger_id';

  const result = await pool.query(
    `SELECT * FROM rides WHERE ${column} = $1
     ORDER BY created_at DESC LIMIT $2 OFFSET $3`,
    [userId, limit, offset]
  );
  const countResult = await pool.query(
    `SELECT COUNT(*) FROM rides WHERE ${column} = $1`,
    [userId]
  );
  return { rides: result.rows, total: parseInt(countResult.rows[0].count, 10), page };
}

async function getActiveRideForDriver(driverId) {
  const result = await pool.query(
    `SELECT * FROM rides WHERE driver_id = $1
       AND status IN ('accepted', 'arrived', 'in_progress')
     ORDER BY created_at DESC LIMIT 1`,
    [driverId]
  );
  return result.rows[0] || null;
}

async function setPaymentStatus(rideId, paymentStatus) {
  await pool.query('UPDATE rides SET payment_status = $1 WHERE id = $2', [paymentStatus, rideId]);
}

module.exports = {
  createRide,
  findById,
  assignDriver,
  updateStatus,
  getHistoryForUser,
  getActiveRideForDriver,
  setPaymentStatus,
};
