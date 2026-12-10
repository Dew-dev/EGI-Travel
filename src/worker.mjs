import { content, inquiryTypes } from './generated.mjs';

const requestLimit = 48_000;
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const headers = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Frame-Options': 'SAMEORIGIN',
};

function inquiryResult(request, payload, status) {
  const options = { status, headers: { ...headers, 'Cache-Control': 'no-store' } };
  if (request.headers.get('Accept')?.includes('application/json')) {
    return Response.json(payload, options);
  }
  const title = payload.error ? 'Check your inquiry' : 'Inquiry received';
  const message = payload.error ?? `Your inquiry reference is ${payload.reference}.`;
  options.headers['Content-Type'] = 'text/html; charset=utf-8';
  return new Response(`<!doctype html><html lang="en"><head><meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
    <title>${title} | EGI Travel</title><link rel="stylesheet" href="/styles.css"></head>
    <body><main class="section wrap"><h1>${title}</h1><p class="lede">${message}</p>
    <p><a class="text-link" href="/contact/#inquiry">Back to business inquiries</a></p></main></body></html>`, options);
}

async function readInquiry(request) {
  const requestType = request.headers.get('Content-Type')?.split(';')[0];
  if (!['application/json', 'application/x-www-form-urlencoded'].includes(requestType)) {
    return { status: 415, error: 'Please use the business inquiry form.' };
  }

  const chunks = [];
  let size = 0;
  for await (const chunk of request.body ?? []) {
    size += chunk.byteLength;
    if (size > requestLimit) return { status: 413, error: 'The inquiry is too long. Please shorten your message.' };
    chunks.push(chunk);
  }

  try {
    const body = await new Blob(chunks).text();
    const data = requestType === 'application/json' ? JSON.parse(body) : Object.fromEntries(new URLSearchParams(body));
    if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error('Invalid form');
    return { data };
  } catch {
    return { status: 400, error: 'The inquiry could not be read. Please try again.' };
  }
}

const fields = {
  name: [1, 120, 'full name'],
  company: [1, 160, 'company name'],
  country: [1, 100, 'country'],
  email: [3, 254, 'business email'],
  phone: [0, 50, 'phone number'],
  type: [1, 80, 'inquiry type'],
  travelers: [0, 4, 'number of travelers'],
  dates: [0, 160, 'travel dates'],
  message: [10, 4000, 'message'],
};

async function submitInquiry(request, env) {
  const reply = (error, status) => inquiryResult(request, { error }, status);
  const origin = request.headers.get('Origin');
  if (request.headers.get('Sec-Fetch-Site') === 'cross-site' || (origin && origin !== new URL(request.url).origin)) {
    return reply('Please submit the form from the EGI Travel website.', 403);
  }
  const body = await readInquiry(request);
  if (body.error) return reply(body.error, body.status);
  if (body.data.website) return reply('Please check your inquiry and try again.', 422);

  const values = {};
  for (const [key, [min, max, label]] of Object.entries(fields)) {
    const raw = body.data[key] ?? '';
    if (typeof raw !== 'string') return reply(`Please enter a valid ${label}.`, 422);
    const value = raw.trim();
    if (value.length < min || value.length > max) {
      return reply(`Please check the ${label} field.`, 422);
    }
    values[key] = value;
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) return reply('Please enter a valid business email.', 422);
  if (!inquiryTypes.includes(values.type)) return reply('Please select an inquiry type from the list.', 422);
  if (values.travelers && !/^[1-9]\d{0,3}$/.test(values.travelers)) {
    return reply('Enter a traveler count between 1 and 9,999.', 422);
  }

  const id = typeof body.data.requestId === 'string' && uuid.test(body.data.requestId)
    ? body.data.requestId.toLowerCase()
    : crypto.randomUUID();
  try {
    await env.INQUIRIES.prepare(`
      INSERT INTO inquiries (id, name, company, country, email, phone, type, travelers, dates, message)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO NOTHING
    `).bind(
      id, values.name, values.company, values.country, values.email, values.phone,
      values.type, values.travelers ? Number(values.travelers) : null, values.dates, values.message,
    ).run();
  } catch {
    return reply('We could not save your inquiry. Please try again or email EGI Travel directly.', 503);
  }
  return inquiryResult(request, { reference: id.slice(0, 12).toUpperCase() }, 201);
}

function serve(entry, method, status = 200) {
  const [type, data, binary] = entry;
  const body = method === 'HEAD' ? null : binary ? Uint8Array.from(atob(data), (byte) => byte.charCodeAt(0)) : data;
  return new Response(body, {
    status,
    headers: {
      ...headers,
      'Content-Type': type,
      'Cache-Control': binary ? 'public, max-age=86400' : 'public, max-age=300',
    },
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/inquiry' && request.method === 'POST') return submitInquiry(request, env);
    if (!['GET', 'HEAD'].includes(request.method)) {
      return new Response('Method not allowed', { status: 405, headers: { Allow: 'GET, HEAD' } });
    }
    if (content.has(url.pathname)) return serve(content.get(url.pathname), request.method);
    if (content.has(url.pathname + '/')) {
      url.pathname += '/';
      return new Response(null, { status: 308, headers: { Location: url.pathname + url.search } });
    }
    return serve(content.get('/404/'), request.method, 404);
  },
};
