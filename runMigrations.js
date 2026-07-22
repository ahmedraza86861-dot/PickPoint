/**
 * Simple migration runner — reads every .sql file in /migrations
 * in filename order and executes it against DATABASE_URL.
 * Run with: npm run migrate
 */
/**
 * Simple migration runner — reads every .sql file in the SAME flat
 * directory as this script (numbered 001_, 002_, etc. so sort order
 * is also execution order) and runs it against DATABASE_URL.
 * Run with: npm run migrate
 */
const fs = require('fs');
const path = require('path');
const pool = require('./db');

async function runMigrations() {
  const migrationsDir = __dirname;
  const files = fs.readdirSync(migrationsDir)
    .filter(f => /^\d{3}_.*\.sql$/.test(f))
    .sort();

  console.log(`Found ${files.length} migration file(s).`);

  for (const file of files) {
    const filePath = path.join(migrationsDir, file);
    const sql = fs.readFileSync(filePath, 'utf8');
    console.log(`Running migration: ${file}`);
    try {
      await pool.query(sql);
      console.log(`  ✓ ${file} applied successfully`);
    } catch (err) {
      console.error(`  ✗ Failed on ${file}:`, err.message);
      process.exit(1);
    }
  }

  console.log('All migrations applied.');
  await pool.end();
  process.exit(0);
}

runMigrations();
