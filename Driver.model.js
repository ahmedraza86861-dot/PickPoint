const pool = require('./db');

async function createDriver(userId, data) {
  const {
    cnic_number, license_number, vehicle_type, vehicle_model,
    vehicle_year, vehicle_registration, vehicle_color, documents,
  } = data;

  const result = await pool.query(
    `INSERT INTO drivers
       (user_id, cnic_number, license_number, vehicle_type, vehicle_model,
        vehicle_year, vehicle_registration, vehicle_color, documents)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
     RETURNING *`,
    [userId, cnic_number, license_number, vehicle_type, vehicle_model,
     vehicle_year, vehicle_registration, vehicle_color, JSON.stringify(documents || {})]
  );
  return result.rows[0];
}

async function findByUserId(userId) {
  const result = await pool.query('SELECT * FROM drivers WHERE user_id = $1', [userId]);
  return result.rows[0] || null;
}

async function findById(driverId) {
  const result = await pool.query(
    `SELECT d.*, u.name, u.phone, u.profile_pic_url
     FROM drivers d JOIN users u ON u.id = d.user_id
     WHERE d.id = $1`,
    [driverId]
  );
  return result.rows[0] || null;
}

async function setOnlineStatus(driverId, isOnline) {
  const result = await pool.query(
    'UPDATE drivers SET is_online = $1 WHERE id = $2 RETURNING is_online',
    [isOnline, driverId]
  );
  return result.rows[0];
}

async function updateLocation(driverId, lat, lng) {
  await pool.query(
    'UPDATE drivers SET current_lat = $1, current_lng = $2 WHERE id = $3',
    [lat, lng, driverId]
  );
}

async function isApproved(driverId) {
  const result = await pool.query('SELECT is_approved FROM drivers WHERE id = $1', [driverId]);
  return result.rows[0]?.is_approved === true;
}

async function getEarnings(driverId, period) {
  // period: 'today' | 'week' | 'month'
  const intervalMap = { today: '1 day', week: '7 days', month: '30 days' };
  const interval = intervalMap[period] || '1 day';

  const result = await pool.query(
    `SELECT COALESCE(SUM(fare_final), 0) AS total_earnings, COUNT(*) AS ride_count
     FROM rides
     WHERE driver_id = $1 AND status = 'completed'
       AND completed_at >= now() - $2::interval`,
    [driverId, interval]
  );
  return result.rows[0];
}

async function incrementRideStats(driverId) {
  await pool.query(
    'UPDATE drivers SET total_rides = total_rides + 1 WHERE id = $1',
    [driverId]
  );
}

module.exports = {
  createDriver,
  findByUserId,
  findById,
  setOnlineStatus,
  updateLocation,
  isApproved,
  getEarnings,
  incrementRideStats,
};
