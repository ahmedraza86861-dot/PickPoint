const { verifyToken } = require('./jwt.util');
const dispatchService = require('./dispatch.service');
const redisService = require('./redis.service');
const DriverModel = require('./Driver.model');
const RideModel = require('./Ride.model');

const DISPATCH_TIMEOUT_MS = 15000;
const MAX_DISPATCH_ROUNDS = 3;

function initSocketHandler(io) {
  // Authenticate every socket connection via JWT in the handshake.
  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      const decoded = verifyToken(token);
      socket.user = decoded; // { id, role, phone }
      next();
    } catch (err) {
      next(new Error('Authentication failed'));
    }
  });

  io.on('connection', (socket) => {
    socket.join(`user:${socket.user.id}`);
    if (socket.user.role === 'driver') {
      socket.join('drivers:online');
    }

    socket.on('driver:location_update', async ({ lat, lng }) => {
      const driver = await DriverModel.findByUserId(socket.user.id);
      if (!driver) return;

      await DriverModel.updateLocation(driver.id, lat, lng);
      await redisService.updateDriverGeo(driver.id, lat, lng);

      const activeRide = await RideModel.getActiveRideForDriver(driver.id);
      if (activeRide) {
        io.to(`user:${activeRide.passenger_id}`).emit('ride:driver_location', {
          ride_id: activeRide.id, lat, lng,
        });
      }
    });

    socket.on('ride:accept', async ({ ride_id }) => {
      const driver = await DriverModel.findByUserId(socket.user.id);
      if (!driver) return;

      const ride = await RideModel.findById(ride_id);
      if (!ride || ride.status !== 'requested') return; // already taken or invalid

      const updated = await RideModel.assignDriver(ride_id, driver.id);
      await redisService.clearDispatchLock(ride_id);

      io.to(`user:${updated.passenger_id}`).emit('ride:accepted', {
        ride_id: updated.id,
        driver: {
          name: driver.name, photo: driver.profile_pic_url,
          vehicle: `${driver.vehicle_color} ${driver.vehicle_model}`,
          rating: driver.rating_avg, lat: driver.current_lat, lng: driver.current_lng,
        },
      });
    });

    socket.on('ride:reject', async ({ ride_id }) => {
      // No-op here — the dispatch loop (dispatchRideToDrivers) already
      // moves to the next candidate on timeout; an explicit reject just
      // short-circuits that wait.
      io.to(`driver-dispatch:${ride_id}`).emit('ride:rejected_ack', { ride_id });
    });

    socket.on('ride:status_update', async ({ ride_id, status }) => {
      const ride = await RideModel.findById(ride_id);
      if (!ride) return;

      const updated = await RideModel.updateStatus(ride_id, status);
      io.to(`user:${updated.passenger_id}`).emit('ride:status_changed', {
        ride_id: updated.id, status: updated.status,
      });
    });

    socket.on('chat:message', ({ ride_id, text, to_user_id }) => {
      io.to(`user:${to_user_id}`).emit('chat:message', {
        ride_id, from: socket.user.id, text, timestamp: new Date().toISOString(),
      });
    });

    socket.on('disconnect', () => {
      // Intentionally left minimal for MVP — a driver's "online" status is
      // controlled explicitly via PUT /api/drivers/status, not by socket
      // disconnects, so brief network drops don't wrongly take them offline.
    });
  });
}

/**
 * Called from ride.controller.js right after a ride is created.
 * Walks the candidate list one at a time with a 15s accept window per driver.
 */
function makeDispatchRideFn(io) {
  return async function dispatchRide(ride, round = 1) {
    const candidates = await dispatchService.findCandidateDrivers(
      ride.pickup_lat, ride.pickup_lng, ride.vehicle_type, round === 1 ? 5 : 10
    );

    if (candidates.length === 0) {
      if (round < MAX_DISPATCH_ROUNDS) {
        return setTimeout(() => dispatchRide(ride, round + 1), 2000);
      }
      io.to(`user:${ride.passenger_id}`).emit('ride:no_drivers_available', { ride_id: ride.id });
      return;
    }

    await tryNextCandidate(io, ride, candidates, 0);
  };
}

async function tryNextCandidate(io, ride, candidates, index) {
  if (index >= candidates.length) {
    return; // exhausted this round; caller's outer retry logic handles widening radius
  }

  const driver = candidates[index];
  io.to(`user:${driver.user_id}`).emit('ride:new_request', {
    ride_id: ride.id,
    pickup: { lat: ride.pickup_lat, lng: ride.pickup_lng, address: ride.pickup_address },
    dropoff: { lat: ride.dropoff_lat, lng: ride.dropoff_lng, address: ride.dropoff_address },
    fare_estimate: ride.fare_estimate,
  });

  setTimeout(async () => {
    const current = await RideModel.findById(ride.id);
    if (current.status === 'requested') {
      // Still unaccepted after timeout — move to next candidate
      tryNextCandidate(io, ride, candidates, index + 1);
    }
  }, DISPATCH_TIMEOUT_MS);
}

/**
 * Called from ride.controller.js after any status update, to push the
 * change to whichever party (passenger or driver) needs to know.
 */
function makeNotifyRideUpdateFn(io) {
  return function notifyRideUpdate(ride) {
    io.to(`user:${ride.passenger_id}`).emit('ride:status_changed', {
      ride_id: ride.id, status: ride.status,
    });
    if (ride.driver_id) {
      io.to(`user:${ride.driver_id}`).emit('ride:status_changed', {
        ride_id: ride.id, status: ride.status,
      });
    }
  };
}

module.exports = { initSocketHandler, makeDispatchRideFn, makeNotifyRideUpdateFn };
