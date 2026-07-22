const { redisClient } = require('./redis');

const ONLINE_DRIVERS_KEY = 'drivers:online';

/** Add or update a driver's position in the geo index. */
async function updateDriverGeo(driverId, lat, lng) {
  await redisClient.geoAdd(ONLINE_DRIVERS_KEY, {
    longitude: lng,
    latitude: lat,
    member: driverId,
  });
}

/** Remove a driver from the geo index (when they go offline). */
async function removeDriverGeo(driverId) {
  await redisClient.zRem(ONLINE_DRIVERS_KEY, driverId);
}

/**
 * Find nearest online drivers within radiusKm of a point.
 * Returns an array of { driverId, distanceKm } sorted nearest-first.
 */
async function findNearbyDrivers(lat, lng, radiusKm = 5, count = 10) {
  const results = await redisClient.geoSearchWith(
    ONLINE_DRIVERS_KEY,
    { longitude: lng, latitude: lat },
    { radius: radiusKm, unit: 'km' },
    ['WITHDIST'],
    { SORT: 'ASC', COUNT: count }
  );

  return results.map((r) => ({
    driverId: r.member,
    distanceKm: parseFloat(r.distance),
  }));
}

/** Cache a short-lived "ride dispatch in progress" lock to avoid double-dispatch. */
async function setDispatchLock(rideId, ttlSeconds = 90) {
  return redisClient.set(`dispatch:${rideId}`, '1', { NX: true, EX: ttlSeconds });
}

async function clearDispatchLock(rideId) {
  await redisClient.del(`dispatch:${rideId}`);
}

module.exports = {
  updateDriverGeo,
  removeDriverGeo,
  findNearbyDrivers,
  setDispatchLock,
  clearDispatchLock,
};
