import { createServer } from 'node:http';
import { Readable } from 'node:stream';
import { DatabaseSync } from 'node:sqlite';
import { mkdir, readFile } from 'node:fs/promises';
import worker from '../dist/server/index.js';

const address = '127.0.0.1';
const port = Number(process.argv[2] ?? 4173);
const origin = `http://${address}:${port}`;
await mkdir('.local', { recursive: true });
const database = new DatabaseSync('.local/inquiries.sqlite');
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
    const request = new Request(origin + incoming.url, { method, body, headers: incoming.headers, duplex: 'half' });
    const response = await worker.fetch(request, env);
    outgoing.writeHead(response.status, Object.fromEntries(response.headers));
    if (response.body) Readable.fromWeb(response.body).pipe(outgoing);
    else outgoing.end();
  } catch {
    outgoing.writeHead(500).end('Preview request failed.');
  }
}).listen(port, address, () => console.log(`Local: ${origin}`));
