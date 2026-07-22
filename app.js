const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

function createApp() {
  const app = express();

  // Middleware
  app.use(helmet());
  app.use(cors());
  app.use(express.json());

  // Rate limiting
  const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100 // limit each IP to 100 requests per windowMs
  });
  app.use('/api', limiter);

  // Routes
  const authRoutes = require('./auth.routes');
  const userRoutes = require('./user.routes');
  const rideRoutes = require('./ride.routes');
  const driverRoutes = require('./driver.routes');
  const paymentRoutes = require('./payment.routes');

  app.use('/api/auth', authRoutes);
  app.use('/api/user', userRoutes);
  app.use('/api/rides', rideRoutes);
  app.use('/api/drivers', driverRoutes);
  app.use('/api/payments', paymentRoutes);

  // Health check
  app.get('/health', (req, res) => {
    res.status(200).json({ status: 'ok' });
  });

  // Error handling middleware
  const errorHandler = require('./errorHandler.middleware');
  app.use(errorHandler);

  return app;
}

module.exports = createApp;
