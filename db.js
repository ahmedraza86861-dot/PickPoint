const { Pool } = require('pg');
const dotenv = require('dotenv');

dotenv.config();

// Parse the DATABASE_URL to extract host, port, etc.
// Then force IPv4 by setting family: 4
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false
  },
  // Force IPv4
  family: 4
});

pool.on('connect', () => {
  console.log('✅ PostgreSQL connected (IPv4 forced)');
});

pool.on('error', (err) => {
  console.error('❌ PostgreSQL error:', err);
});

module.exports = pool;
