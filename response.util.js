function success(res, data, statusCode = 200) {
  return res.status(statusCode).json({ success: true, ...data });
}

function failure(res, message, statusCode = 400, details = null) {
  return res.status(statusCode).json({ success: false, error: message, details });
}

module.exports = { success, failure };
