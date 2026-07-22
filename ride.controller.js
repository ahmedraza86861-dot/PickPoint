const { v4: uuidv4 } = require('uuid');
const RideModel = require('./Ride.model');
const DriverModel = require('./Driver.model');
const ReviewModel = require('./Review.model');
const mapsService = require('./googleMaps.service');
const fareService = require('./fare.service');
const { success, failure } = require('./response.util');

async function estimateFare(req, res, next) {
  try {
    const { pickup, dropoff, vehicle_type } = req.body;
    const { distanceKm, durationMin } = await mapsService.getDistanceAndDuration(pickup, dropoff);
    const fare = fareService.calculateFare(distanceKm, durationMin, vehicle_type);

    return success(res, {
      fare_estimate: fare,
      distance_km: Math.round(distanceKm * 10) / 10,
      duration_min: durationMin,
      currency: 'PKR',
    });
  } catch (err) {
    next(err);
  }
}

async function bookRide(req, res, next) {
  try {
    const { pickup, dropoff, vehicle_type, payment_method, scheduled_time } = req.body;

    // Server recalculates distance/fare — never trusts client-supplied numbers.
    const { distanceKm, durationMin } = await mapsService.getDistanceAndDuration(pickup, dropoff);
    const fareEstimate = fareService.calculateFare(distanceKm, durationMin, vehicle_type);

    const ride = await RideModel.createRide(req.user.id, {
      pickup, dropoff, vehicle_type,
      fare_estimate: fareEstimate,
      distance_km: distanceKm,
      duration_min: durationMin,
      payment_method,
      scheduled_time,
    });

    // Trigger driver dispatch via the socket handler (attached to app in server.js)
    const dispatchRide = req.app.get('dispatchRide');
    if (dispatchRide) dispatchRide(ride);

    return success(res, { ride_id: ride.id, status: ride.status }, 201);
  } catch (err) {
    next(err);
  }
}

async function getRide(req, res, next) {
  try {
    const ride = await RideModel.findById(req.params.id);
    if (!ride) return failure(res, 'Ride not found', 404);

    let driver = null;
    if (ride.driver_id) {
      driver = await DriverModel.findById(ride.driver_id);
    }

    return success(res, { ...ride, driver });
  } catch (err) {
    next(err);
  }
}

async function updateRideStatus(req, res, next) {
  try {
    const { status, cancel_reason, rating, comment } = req.body;
    const ride = await RideModel.findById(req.params.id);
    if (!ride) return failure(res, 'Ride not found', 404);

    const extra = {};
    if (status === 'cancelled') {
      extra.cancelled_by = req.user.role;
      extra.cancel_reason = cancel_reason;
    }
    if (status === 'completed') {
      extra.fare_final = ride.fare_estimate; // MVP: final = estimate; refine later with real trip data
      await DriverModel.incrementRideStats(ride.driver_id);
    }

    const updated = await RideModel.updateStatus(req.params.id, status, extra);

    // Submit rating if provided alongside completion
    if (status === 'completed' && rating) {
      const toUserId = req.user.role === 'driver' ? ride.passenger_id : ride.driver_id;
      await ReviewModel.createReview({
        rideId: ride.id, fromUserId: req.user.id, toUserId, rating, comment,
      });
    }

    // Notify the other party over the socket layer
    const notifyRideUpdate = req.app.get('notifyRideUpdate');
    if (notifyRideUpdate) notifyRideUpdate(updated);

    return success(res, updated);
  } catch (err) {
    next(err);
  }
}

async function getHistory(req, res, next) {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 20;
    const result = await RideModel.getHistoryForUser(req.user.id, req.user.role, page, limit);
    return success(res, result);
  } catch (err) {
    next(err);
  }
}

async function getActiveRide(req, res, next) {
  try {
    const driver = await DriverModel.findByUserId(req.user.id);
    if (!driver) return failure(res, 'Driver profile not found', 404);

    const ride = await RideModel.getActiveRideForDriver(driver.id);
    return success(res, { ride });
  } catch (err) {
    next(err);
  }
}

module.exports = { estimateFare, bookRide, getRide, updateRideStatus, getHistory, getActiveRide };
