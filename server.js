require('dotenv').config();
const http = require('http');
const { Server } = require('socket.io');

const createApp = require('./app');
const { connectRedis } = require('./redis');
const { initSocketHandler, makeDispatchRideFn, makeNotifyRideUpdateFn } = require('./socket.handler');

async function start() {
  await connectRedis();

  const app = createApp();
  const server = http.createServer(app);

  const io = new Server(server, {
    cors: { origin: '*' }, // tighten this to your app's actual origin(s) before production
  });

  initSocketHandler(io);

  // Expose dispatch/notify functions to controllers via app locals,
  // so controllers never import socket.handler.js directly (keeps HTTP and
  // WebSocket layers decoupled from each other).
  app.set('dispatchRide', makeDispatchRideFn(io));
  app.set('notifyRideUpdate', makeNotifyRideUpdateFn(io));

  const PORT = process.env.PORT || 5000;
  server.listen(PORT, () => {
    console.log(`PickPoint backend running on port ${PORT}`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
