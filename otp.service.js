const axios = require('axios');
require('dotenv').config();

function generateOtp() {
  return Math.floor(100000 + Math.random() * 900000).toString(); // 6-digit
}

function getOtpExpiry(minutes = 5) {
  return new Date(Date.now() + minutes * 60 * 1000);
}

/**
 * Sends the OTP via SMS gateway. Swap the body of this function for
 * your chosen provider (Twilio, local Pakistani SMS gateway, etc.)
 * without touching any calling code.
 */
async function sendOtpSms(phone, otpCode) {
  if (process.env.NODE_ENV !== 'production') {
    console.log(`[DEV MODE] OTP for ${phone}: ${otpCode}`);
    return { sent: true, dev: true };
  }

  // Example placeholder call — replace with real provider's API.
  await axios.post('https://sms-provider.example.com/send', {
    to: phone,
    message: `Your PakRide verification code is ${otpCode}`,
    sender_id: process.env.SMS_PROVIDER_SENDER_ID,
  }, {
    headers: { Authorization: `Bearer ${process.env.SMS_PROVIDER_API_KEY}` },
  });

  return { sent: true };
}

function isOtpValid(storedOtp, storedExpiry, providedOtp) {
  if (!storedOtp || !storedExpiry) return false;
  if (new Date() > new Date(storedExpiry)) return false;
  return storedOtp === providedOtp;
}

module.exports = { generateOtp, getOtpExpiry, sendOtpSms, isOtpValid };
