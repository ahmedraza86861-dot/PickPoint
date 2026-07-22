const axios = require('axios');
const crypto = require('crypto');
require('dotenv').config();

/**
 * JazzCash Mobile Wallet sandbox integration.
 * All JazzCash-specific request signing / hashing lives ONLY in this file —
 * payment.service.js just calls initiate()/verify() without knowing the details.
 */

function buildSecureHash(payload) {
  const sortedKeys = Object.keys(payload).sort();
  const concatenated = sortedKeys.map((k) => payload[k]).join('&');
  const stringToHash = `${process.env.JAZZCASH_INTEGRITY_SALT}&${concatenated}`;
  return crypto.createHmac('sha256', process.env.JAZZCASH_INTEGRITY_SALT)
    .update(stringToHash)
    .digest('hex');
}

async function initiatePayment({ amount, referenceId, mobileNumber }) {
  const payload = {
    pp_MerchantID: process.env.JAZZCASH_MERCHANT_ID,
    pp_Password: process.env.JAZZCASH_PASSWORD,
    pp_Amount: Math.round(amount * 100), // JazzCash expects paisa
    pp_TxnRefNo: referenceId,
    pp_MobileNumber: mobileNumber,
    pp_TxnDateTime: new Date().toISOString(),
  };
  payload.pp_SecureHash = buildSecureHash(payload);

  const response = await axios.post(
    `${process.env.JAZZCASH_SANDBOX_URL}/ApplicationAPI/API/2.0/Purchase/DoMobileAccountToAccountTransfer`,
    payload
  );

  return {
    status: response.data.pp_ResponseCode === '000' ? 'success' : 'pending',
    raw: response.data,
  };
}

module.exports = { initiatePayment };
