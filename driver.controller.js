const DriverModel = require('./Driver.model');
const redisService = require('./redis.service');
const { success, failure } = require('./response.util');

async function registerDriver(req, res, next) {
  try {
    const existing = await DriverModel.findByUserId(req.user.id);
    if (existing) return failure(res, 'Driver profile already exists for this user', 409);

    const driver = await DriverModel.createDriver(req.user.id, req.body);
    return success(res, { driver_id: driver.id, is_approved: driver.is_approved }, 201);
  } catch (err) {
    next(err);
  }
}

async function setStatus(req, res, next) {
  try {
    const { is_online } = req.body;
    const driver = await DriverModel.findByUserId(req.user.id);
    if (!driver) return failure(res, 'Driver profile not found', 404);

    const result = await DriverModel.setOnlineStatus(driver.id, is_online);

    if (is_online) {
      await redisService.updateDriverGeo(driver.id, driver.current_lat || 0, driver.current_lng || 0);
    } else {
      await redisService.removeDriverGeo(driver.id);
    }

    return success(res, result);
  } catch (err) {
    next(err);
  }
}

async function updateLocation(req, res, next) {
  try {
    const { lat, lng } = req.body;
    const driver = await DriverModel.findByUserId(req.user.id);
    if (!driver) return failure(res, 'Driver profile not found', 404);

    await DriverModel.updateLocation(driver.id, lat, lng);
    await redisService.updateDriverGeo(driver.id, lat, lng);

    return success(res, { updated: true });
  } catch (err) {
    next(err);
  }
}

async function getEarnings(req, res, next) {
  try {
    const period = req.query.period || 'today';
    const driver = await DriverModel.findByUserId(req.user.id);
    if (!driver) return failure(res, 'Driver profile not found', 404);

    const earnings = await DriverModel.getEarnings(driver.id, period);
    return success(res, earnings);
  } catch (err) {
    next(err);
  }
}

module.exports = { registerDriver, setStatus, updateLocation, getEarnings };
