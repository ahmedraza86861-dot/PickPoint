const jazzcashService = require('./jazzcash.service');
const easypaisaService = require('./easypaisa.service');

/**
 * Single entry point the rest of the app calls. It knows WHICH gateway
 * module to delegate to, but contains none of the gateway-specific logic
 * itself — that stays isolated in jazzcash.service.js / easypaisa.service.js.
 */
async function initiatePayment(method, params) {
  switch (method) {
    case 'jazzcash':
      return jazzcashService.initiatePayment(params);
    case 'easypaisa':
      return easypaisaService.initiatePayment(params);
    case 'nayapay':
      // Placeholder — NayaPay merchant API integration deferred (see design doc §6)
      throw new Error('NayaPay integration not yet implemented in MVP');
    case 'cash':
    case 'wallet':
      return { status: 'success', raw: { note: `${method} handled without external gateway` } };
    default:
      throw new Error(`Unsupported payment method: ${method}`);
  }
}

module.exports = { initiatePayment };
