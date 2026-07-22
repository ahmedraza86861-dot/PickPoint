const bcrypt = require('bcryptjs');
const UserModel = require('./User.model');
const { generateOtp, getOtpExpiry, sendOtpSms, isOtpValid } = require('./otp.service');
const { signToken } = require('./jwt.util');
const { success, failure } = require('./response.util');

async function register(req, res, next) {
  try {
    const { name, phone, password, role } = req.body;

    const existing = await UserModel.findByPhone(phone);
    if (existing) return failure(res, 'Phone number already registered', 409);

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await UserModel.createUser({
      name, phone, passwordHash, role: role === 'driver' ? 'driver' : 'passenger',
    });

    const otp = generateOtp();
    await UserModel.setOtp(user.id, otp, getOtpExpiry());
    await sendOtpSms(phone, otp);

    return success(res, { user_id: user.id, otp_sent: true }, 201);
  } catch (err) {
    next(err);
  }
}

async function verifyOtp(req, res, next) {
  try {
    const { phone, otp } = req.body;
    const user = await UserModel.findByPhone(phone);
    if (!user) return failure(res, 'User not found', 404);

    if (!isOtpValid(user.otp_code, user.otp_expires_at, otp)) {
      return failure(res, 'Invalid or expired OTP', 400);
    }

    await UserModel.verifyUser(user.id);
    const token = signToken({ id: user.id, role: user.role, phone: user.phone });

    return success(res, { token, user: { id: user.id, name: user.name, phone: user.phone, role: user.role } });
  } catch (err) {
    next(err);
  }
}

async function login(req, res, next) {
  try {
    const { phone, password } = req.body;
    const user = await UserModel.findByPhone(phone);
    if (!user) return failure(res, 'Invalid phone or password', 401);

    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) return failure(res, 'Invalid phone or password', 401);

    if (!user.is_verified) return failure(res, 'Account not verified — please verify OTP first', 403);

    const token = signToken({ id: user.id, role: user.role, phone: user.phone });
    return success(res, {
      token,
      user: { id: user.id, name: user.name, phone: user.phone, role: user.role, language_pref: user.language_pref },
    });
  } catch (err) {
    next(err);
  }
}

async function resendOtp(req, res, next) {
  try {
    const { phone } = req.body;
    const user = await UserModel.findByPhone(phone);
    if (!user) return failure(res, 'User not found', 404);

    const otp = generateOtp();
    await UserModel.setOtp(user.id, otp, getOtpExpiry());
    await sendOtpSms(phone, otp);

    return success(res, { otp_sent: true });
  } catch (err) {
    next(err);
  }
}

module.exports = { register, verifyOtp, login, resendOtp };
