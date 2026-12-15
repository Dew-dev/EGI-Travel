import { createServer } from 'node:http';
import { Readable } from 'node:stream';
import { randomBytes } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import worker from '../dist/server/index.js';

const behindProxy = process.env.EGI_TRAVEL_BEHIND_PROXY === '1';
const address = behindProxy ? '0.0.0.0' : '127.0.0.1';
const port = Number(process.argv[2] ?? 4173);
const localOrigin = `http://${address}:${port}`;
const dataDirectory = process.env.EGI_TRAVEL_DATA_DIR ?? '.local';
await mkdir(dataDirectory, { recursive: true, mode: 0o700 });
const database = new DatabaseSync(`${dataDirectory}/inquiries.sqlite`);
const migrations = new URL('../drizzle/', import.meta.url);
database.exec('PRAGMA busy_timeout = 5000; CREATE TABLE IF NOT EXISTS egi_schema_migrations (filename TEXT PRIMARY KEY);');
const hasMigration = database.prepare('SELECT 1 FROM egi_schema_migrations WHERE filename = ?');
const recordMigration = database.prepare('INSERT INTO egi_schema_migrations (filename) VALUES (?)');
for (const file of (await readdir(migrations)).filter((name) => name.endsWith('.sql')).sort()) {
  const schema = await readFile(new URL(file, migrations), 'utf8');
  database.exec('BEGIN IMMEDIATE');
  try {
    if (!hasMigration.get(file)) {
      database.exec(schema.replace('CREATE TABLE ', 'CREATE TABLE IF NOT EXISTS '));
      recordMigration.run(file);
    }
    database.exec('COMMIT');
  } catch (error) {
    database.exec('ROLLBACK');
    throw error;
  }
}
let adminPassword = process.env.EGI_TRAVEL_ARTICLE_ADMIN_PASSWORD;
if (!behindProxy && !adminPassword) {
  const passwordFile = `${dataDirectory}/admin-password.txt`;
  try {
    await writeFile(passwordFile, randomBytes(24).toString('hex') + '\n', { mode: 0o600, flag: 'wx' });
  } catch (error) {
    if (error.code !== 'EEXIST') throw error;
  }
  adminPassword = (await readFile(passwordFile, 'utf8')).trim();
}
const env = {
  ARTICLE_ADMIN_PASSWORD: adminPassword,
  INQUIRIES: {
    prepare: (query) => ({
      bind: (...values) => ({
        run: () => database.prepare(query).run(...values),
        all: () => ({ results: database.prepare(query).all(...values) }),
        first: () => database.prepare(query).get(...values),
      }),
    }),
  },
};

createServer(async (incoming, outgoing) => {
  try {
    const method = incoming.method;
    const body = ['GET', 'HEAD'].includes(method) ? undefined : Readable.toWeb(incoming);
    const host = incoming.headers['x-forwarded-host'];
    const scheme = incoming.headers['x-forwarded-proto'];
    const isSiteHost = host === 'egi-travel.com' || host === 'www.egi-travel.com';
    const origin = behindProxy && isSiteHost && (scheme === 'http' || scheme === 'https')
      ? `${scheme}://${host}`
      : localOrigin;
    const request = new Request(origin + incoming.url, { method, body, headers: incoming.headers, duplex: 'half' });
    const response = await worker.fetch(request, env);
    outgoing.writeHead(response.status, Object.fromEntries(response.headers));
    if (response.body) Readable.fromWeb(response.body).pipe(outgoing);
    else outgoing.end();
  } catch {
    outgoing.writeHead(500).end('Preview request failed.');
  }
}).listen(port, address, () => console.log(`Listening on ${localOrigin}`));
