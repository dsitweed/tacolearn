#!/usr/bin/env node
// Creates and drops a throwaway database for one harness run.
//
// Guards make it impossible to reset a development or production database:
// the host must be loopback and both the base and run database names must
// start with `tacolearn_e2e`. `ensure` creates only the base database that
// `init.sh` migrates and seeds; `create` clones nothing, it creates an empty
// run database and prints its URL.
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const require = createRequire(
  path.join(
    path.dirname(fileURLToPath(import.meta.url)),
    '../../apps/backend/package.json',
  ),
);
const { Client } = require('pg');

const [command, rawUrl, name] = process.argv.slice(2);
if (!command || !rawUrl) {
  console.error(
    'usage: db.mjs ensure|create|drop <local database url> [database name]',
  );
  process.exit(2);
}
if (command !== 'ensure' && !name) {
  console.error('db.mjs: create/drop need a database name');
  process.exit(2);
}

const target = new URL(rawUrl);
const baseName = target.pathname.replace(/^\//, '');

if (!['localhost', '127.0.0.1', '::1'].includes(target.hostname)) {
  console.error(`refusing non-local database host: ${target.hostname}`);
  process.exit(1);
}
if (!baseName.startsWith('tacolearn_e2e')) {
  console.error(`refusing non-harness base database: ${baseName}`);
  process.exit(1);
}
if (name && (!/^[a-z0-9_]+$/.test(name) || !name.startsWith('tacolearn_e2e'))) {
  console.error(`refusing run database name: ${name}`);
  process.exit(1);
}

// Database names are interpolated into DDL because CREATE/DROP DATABASE
// cannot take parameters; every value is validated above.
target.pathname = '/postgres';
target.search = '';

const admin = new Client({ connectionString: target.toString() });
await admin.connect();
try {
  if (command === 'ensure' || command === 'create') {
    const exists = await admin.query(
      'SELECT 1 FROM pg_database WHERE datname = $1',
      [baseName],
    );
    if (exists.rowCount === 0) {
      await admin.query(`CREATE DATABASE "${baseName}"`);
    }
  }

  if (command === 'create') {
    await admin.query(`CREATE DATABASE "${name}"`);
    const result = new URL(rawUrl);
    result.pathname = `/${name}`;
    console.log(result.toString());
  } else if (command === 'drop') {
    await admin.query(
      'SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname = $1 AND pid <> pg_backend_pid()',
      [name],
    );
    await admin.query(`DROP DATABASE IF EXISTS "${name}"`);
  } else if (command !== 'ensure') {
    console.error(`unknown command: ${command}`);
    process.exit(2);
  }
} finally {
  await admin.end();
}
