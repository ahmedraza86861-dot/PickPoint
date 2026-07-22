const axios = require('axios');
const crypto = require('crypto');
require('dotenv').config();

/**
 * EasyPaisa Open API sandbox integration.
 * All EasyPaisa-specific hashing / requests live ONLY in this file.
 */

function buildHash(payload) {
  const raw = `${payload.storeId}${payload.amount}${payload.orderRefNumber}${process.env.EASYPAISA_HASH_KEY}`;
  return crypto.createHash('sha256').update(raw).digest('hex');
}

async function initiatePayment({ amount, referenceId, mobileNumber }) {
  const payload = {
    storeId: process.env.EASYPAISA_STORE_ID,
    amount,
    orderRefNumber: referenceId,
    mobileNumber,
  };
  const hash = buildHash(payload);

  const response = await axios.post(
    `${process.env.EASYPAISA_SANDBOX_URL}/easypay/Index.jsf`,
    { ...payload, hash }
  );

  return {
    status: response.data.responseCode === '0000' ? 'success' : 'pending',
    raw: response.data,
  };
}

module.exports = { initiatePayment };
