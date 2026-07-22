const redisService = require('./redis.service');
const DriverModel = require('./Driver.model');

/**
 * Finds nearest eligible online drivers for a ride, filtering by vehicle
 * type and approval status. Returns an ordered candidate list; it does NOT
 * do the actual socket dispatch — that's socket.handler.js's job, keeping
 * "who is a candidate" separate from "how we notify them".
 */
async function findCandidateDrivers(pickupLat, pickupLng, vehicleType, radiusKm = 5) {
  const nearby = await redisService.findNearbyDrivers(pickupLat, pickupLng, radiusKm, 10);

  const candidates = [];
  for (const { driverId, distanceKm } of nearby) {
    const driver = await DriverModel.findById(driverId);
    if (!driver) continue;
    if (driver.vehicle_type !== vehicleType) continue;
    if (!driver.is_approved || !driver.is_online) continue;

    candidates.push({ ...driver, distanceKm });
  }

  return candidates;
}

module.exports = { findCandidateDrivers };
