const { v4: uuidv4 } = require('uuid');
const paymentService = require('./payment.service');
const TransactionModel = require('./Transaction.model');
const RideModel = require('./Ride.model');
const { success, failure } = require('./response.util');

async function initiatePayment(req, res, next) {
  try {
    const { ride_id, method, amount } = req.body;
    const referenceId = uuidv4();

    const transaction = await TransactionModel.createTransaction({
      userId: req.user.id, rideId: ride_id, amount, type: 'debit', method,
      referenceId, description: `Payment for ride ${ride_id}`,
    });

    const result = await paymentService.initiatePayment(method, {
      amount, referenceId, mobileNumber: req.user.phone,
    });

    if (result.status === 'success') {
      await TransactionModel.updateStatus(transaction.id, 'success');
      await RideModel.setPaymentStatus(ride_id, 'success');
    }

    return success(res, { transaction_id: transaction.id, status: result.status });
  } catch (err) {
    next(err);
  }
}

async function verifyPayment(req, res, next) {
  try {
    const { transaction_id } = req.body;
    const transaction = await TransactionModel.findById(transaction_id);
    if (!transaction) return failure(res, 'Transaction not found', 404);

    // In production this would re-check the gateway's status endpoint / webhook payload.
    await TransactionModel.updateStatus(transaction_id, 'success');
    await RideModel.setPaymentStatus(transaction.ride_id, 'success');

    return success(res, { status: 'success', ride_id: transaction.ride_id });
  } catch (err) {
    next(err);
  }
}

async function getWalletBalance(req, res, next) {
  try {
    // MVP: wallet balance lives on the driver record; for passengers this
    // would need a passengers_wallet table in a later phase.
    return success(res, { balance: 0, note: 'Passenger wallet not yet implemented in MVP' });
  } catch (err) {
    next(err);
  }
}

async function getTransactionHistory(req, res, next) {
  try {
    const history = await TransactionModel.getHistoryForUser(req.user.id);
    return success(res, { transactions: history });
  } catch (err) {
    next(err);
  }
}

module.exports = { initiatePayment, verifyPayment, getWalletBalance, getTransactionHistory };
