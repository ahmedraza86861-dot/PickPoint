require('dotenv').config();

const BASE_FARE = parseFloat(process.env.FARE_BASE_PKR || '80');
const PER_KM = parseFloat(process.env.FARE_PER_KM_PKR || '25');
const PER_MIN = parseFloat(process.env.FARE_PER_MIN_PKR || '3');

// Vehicle type multipliers — tune these based on real market rates later.
const VEHICLE_MULTIPLIERS = {
  bike: 0.6,
  rickshaw: 0.8,
  economy: 1.0,
  sedan: 1.4,
  van: 1.8,
};

function calculateFare(distanceKm, durationMin, vehicleType) {
  const multiplier = VEHICLE_MULTIPLIERS[vehicleType] ?? 1.0;
  const fare = (BASE_FARE + distanceKm * PER_KM + durationMin * PER_MIN) * multiplier;
  return Math.round(fare); // whole PKR
}

module.exports = { calculateFare, VEHICLE_MULTIPLIERS };
