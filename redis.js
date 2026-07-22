const redis = require('redis');

const client = redis.createClient({
  url: process.env.REDIS_URL || 'redis://localhost:6379',
  socket: {
    tls: process.env.REDIS_URL?.startsWith('rediss://') ? true : false,
    rejectUnauthorized: false
  }
});

client.on('error', (err) => console.error('Redis Client Error:', err));
client.on('connect', () => console.log('Redis connected'));

async function connectRedis() {
  await client.connect();
  return client;
}

module.exports = { client, connectRedis };
