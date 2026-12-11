import { createServer } from 'node:http';
import { Readable } from 'node:stream';
import { DatabaseSync } from 'node:sqlite';
import { mkdir, readFile } from 'node:fs/promises';
import worker from '../dist/server/index.js';

const behindProxy = process.env.EGI_TRAVEL_BEHIND_PROXY === '1';
const address = behindProxy ? '0.0.0.0' : '127.0.0.1';
const port = Number(process.argv[2] ?? 4173);
const localOrigin = `http://${address}:${port}`;
const dataDirectory = process.env.EGI_TRAVEL_DATA_DIR ?? '.local';
await mkdir(dataDirectory, { recursive: true, mode: 0o700 });
const database = new DatabaseSync(`${dataDirectory}/inquiries.sqlite`);
const schema = await readFile(new URL('../drizzle/0000_inquiries.sql', import.meta.url), 'utf8');
database.exec(schema.replace('CREATE TABLE ', 'CREATE TABLE IF NOT EXISTS '));
const env = {
  INQUIRIES: {
    prepare: (query) => ({
      bind: (...values) => ({ run: () => database.prepare(query).run(...values) }),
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
