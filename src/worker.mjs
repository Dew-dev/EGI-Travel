import { content, inquiryTypes } from './generated.mjs';

const requestLimit = 48_000;
const coverLimit = 1024 * 1024;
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

async function readForm(request, allowUpload = false) {
  const contentType = request.headers.get('Content-Type') ?? '';
  const requestType = contentType.split(';')[0];
  const multipart = allowUpload && requestType === 'multipart/form-data';
  if (!multipart && !['application/json', 'application/x-www-form-urlencoded'].includes(requestType)) {
    return { status: 415, error: 'Please submit using the website form.' };
  }

  const chunks = [];
  let size = 0;
  for await (const chunk of request.body ?? []) {
    size += chunk.byteLength;
    if (size > (multipart ? coverLimit + 65_536 : requestLimit)) {
      return { status: 413, error: multipart ? 'The upload is too large. Choose an image up to 1 MB.' : 'The form is too long. Please shorten your text.' };
    }
    chunks.push(chunk);
  }

  try {
    const blob = new Blob(chunks);
    if (multipart) {
      const form = await new Response(blob, { headers: { 'Content-Type': contentType } }).formData();
      return { data: Object.fromEntries(form) };
    }
    const body = await blob.text();
    const data = requestType === 'application/json' ? JSON.parse(body) : Object.fromEntries(new URLSearchParams(body));
    if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error('Invalid form');
    return { data };
  } catch {
    return { status: 400, error: 'The form could not be read. Please try again.' };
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
  const body = await readForm(request);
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

const adminPath = '/admin/articles/';
const articleFields = { title: 120, category: 60, summary: 280, body: 4000 };
const articleUrl = (id) => `/articles/${id}/`;
const coverUrl = (id) => `/articles/${id}/cover`;
const escape = (value) => String(value).replace(/[&<>"']/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[character]);

function articleResponse(html, method, status = 200, extra = {}) {
  return new Response(method === 'HEAD' ? null : html, {
    status,
    headers: { ...headers, 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', ...extra },
  });
}

async function isArticleAdmin(request, password) {
  const authorization = request.headers.get('Authorization') ?? '';
  if (!authorization.startsWith('Basic ') || authorization.length > 2048) return false;
  try {
    const expected = new TextEncoder().encode(`admin:${password}`);
    const provided = Uint8Array.from(atob(authorization.slice(6)), (character) => character.charCodeAt(0));
    const [left, right] = await Promise.all([expected, provided].map((bytes) => crypto.subtle.digest('SHA-256', bytes)));
    const comparison = new Uint8Array(right);
    return new Uint8Array(left).reduce((difference, byte, index) => difference | (byte ^ comparison[index]), 0) === 0;
  } catch {
    return false;
  }
}

function adminForm(request, { values = {}, error = '', published = '', status = 200 } = {}) {
  const notification = error
    ? `<p class="form-status" data-error role="alert">${escape(error)}</p>`
    : uuid.test(published) ? `<p class="form-status" role="status">Article published. <a href="${articleUrl(published)}">View article</a></p>` : '';
  const html = content.get(adminPath)[1]
    .replace(/__ADMIN_(TITLE|CATEGORY|SUMMARY|BODY|COVERALT)__/g, (_, key) => escape(values[key === 'COVERALT' ? 'coverAlt' : key.toLowerCase()] ?? ''))
    .replace('<!-- article-admin-status -->', () => notification);
  return articleResponse(html, request.method, status, { 'X-Robots-Tag': 'noindex' });
}

function coverType(bytes) {
  const startsWith = (signature) => signature.every((byte, index) => bytes[index] === byte);
  if (bytes.length >= 33 && startsWith([137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 13, 73, 72, 68, 82])) return 'image/png';
  if (bytes.length >= 8 && startsWith([255, 216, 255]) && bytes.at(-2) === 255 && bytes.at(-1) === 217) return 'image/jpeg';
  if (bytes.length >= 20 && startsWith([82, 73, 70, 70]) && [87, 69, 66, 80].every((byte, index) => bytes[index + 8] === byte)) {
    const size = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength).getUint32(4, true);
    if (size + 8 === bytes.length) return 'image/webp';
  }
  return '';
}

async function articleAdmin(request, env, url) {
  const { method } = request;
  if (typeof env.ARTICLE_ADMIN_PASSWORD !== 'string' || env.ARTICLE_ADMIN_PASSWORD.length < 24) {
    return articleResponse('Article administration is inactive.', method, 503);
  }
  if (url.protocol !== 'https:' && !['localhost', '127.0.0.1'].includes(url.hostname)) {
    return articleResponse('Open the article admin over HTTPS.', method, 403);
  }
  if (!await isArticleAdmin(request, env.ARTICLE_ADMIN_PASSWORD)) {
    return articleResponse('Administrator sign-in required.', method, 401, {
      'WWW-Authenticate': 'Basic realm="EGI Travel Articles", charset="UTF-8"',
    });
  }
  if (method === 'GET' || method === 'HEAD') return adminForm(request, { published: url.searchParams.get('published') ?? '' });
  if (method !== 'POST') {
    return articleResponse('Method not allowed.', method, 405, { Allow: 'GET, HEAD, POST' });
  }
  if (request.headers.get('Origin') !== url.origin) {
    return adminForm(request, { error: 'Publish from the article admin page.', status: 403 });
  }
  const form = await readForm(request, true);
  if (form.error) return adminForm(request, form);

  const values = Object.fromEntries(Object.keys(articleFields).map((field) => [
    field, typeof form.data[field] === 'string' ? form.data[field].trim() : '',
  ]));
  if (Object.entries(articleFields).some(([field, limit]) => !values[field] || values[field].length > limit)) {
    return adminForm(request, { values, error: 'Complete all four fields and check their length.', status: 422 });
  }
  values.coverAlt = typeof form.data.coverAlt === 'string' ? form.data.coverAlt.trim() : '';
  const cover = form.data.cover;
  let bytes = null;
  let type = null;
  if (cover instanceof File && (cover.name || cover.size)) {
    if (cover.size > coverLimit) return adminForm(request, { values, error: 'Choose an image up to 1 MB.', status: 413 });
    bytes = new Uint8Array(await cover.arrayBuffer());
    type = coverType(bytes);
    if (!type) return adminForm(request, { values, error: 'Choose a valid JPG, PNG, or WebP image.', status: 422 });
    if (!values.coverAlt || values.coverAlt.length > 160) {
      return adminForm(request, { values, error: 'Add an image description of 1 to 160 characters.', status: 422 });
    }
  }
  const id = crypto.randomUUID();
  try {
    await env.INQUIRIES.prepare('INSERT INTO articles (id, title, category, summary, body, cover_bytes, cover_type, cover_alt) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
      .bind(id, values.title, values.category, values.summary, values.body, bytes, type, bytes ? values.coverAlt : null).run();
  } catch {
    return adminForm(request, { values, error: 'The article could not be published. Try again.', status: 503 });
  }
  return new Response(null, { status: 303, headers: { ...headers, 'Cache-Control': 'no-store', Location: `${adminPath}?published=${id}` } });
}

function coverMarkup(id, alt) {
  return `<img src="${coverUrl(id)}" alt="${escape(alt)}" loading="lazy" decoding="async">`;
}

async function publishedArticles(request, env) {
  const { results } = await env.INQUIRIES.prepare('SELECT id, title, category, summary, cover_alt FROM articles ORDER BY created_at DESC, id DESC').bind().all();
  const cards = results.map((article) => `<article class="hotel-card">${article.cover_alt ? `<a class="card-photo" href="${articleUrl(article.id)}">${coverMarkup(article.id, article.cover_alt)}</a>` : ''}<div class="card-copy">
    <p class="card-meta">${escape(article.category)}</p><h3><a href="${articleUrl(article.id)}">${escape(article.title)}</a></h3>
    <p>${escape(article.summary)}</p><a class="text-link" href="${articleUrl(article.id)}">Read article</a>
    </div></article>`).join('');
  return articleResponse(content.get('/articles/')[1].replace('<!-- published-articles -->', () => cards), request.method);
}

async function publishedArticle(request, env, id) {
  const article = await env.INQUIRIES.prepare('SELECT title, category, summary, body, cover_alt FROM articles WHERE id = ?').bind(id).first();
  if (!article) return serve(content.get('/404/'), request.method, 404);
  const fields = { ID: id, TITLE: escape(article.title), CATEGORY: escape(article.category), SUMMARY: escape(article.summary),
    COVER: article.cover_alt ? `<figure class="article-cover">${coverMarkup(id, article.cover_alt)}</figure>` : '',
    BODY: article.body.split(/\r?\n\s*\r?\n/).map((paragraph) => `<p class="published-paragraph">${escape(paragraph)}</p>`).join('') };
  const html = publishedArticleTemplate.replace(/__ARTICLE_(ID|TITLE|CATEGORY|SUMMARY|COVER|BODY)__/g, (_, field) => fields[field]);
  return articleResponse(html, request.method);
}

async function articleCover(request, env, id) {
  const cover = await env.INQUIRIES.prepare('SELECT cover_bytes, cover_type FROM articles WHERE id = ?').bind(id).first();
  if (!cover?.cover_bytes) return serve(content.get('/404/'), request.method, 404);
  return new Response(request.method === 'HEAD' ? null : Uint8Array.from(cover.cover_bytes), {
    headers: { ...headers, 'Content-Type': cover.cover_type, 'Cache-Control': 'public, max-age=86400' },
  });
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
    if (url.pathname === adminPath) return articleAdmin(request, env, url);
    if (url.pathname === '/api/inquiry' && request.method === 'POST') return submitInquiry(request, env);
    if (!['GET', 'HEAD'].includes(request.method)) {
      return new Response('Method not allowed', { status: 405, headers: { Allow: 'GET, HEAD' } });
    }
    if (url.pathname === '/articles/') return publishedArticles(request, env);
    const coverId = /^\/articles\/([^/]+)\/cover$/.exec(url.pathname)?.[1];
    if (uuid.test(coverId ?? '')) return articleCover(request, env, coverId);
    const articleId = /^\/articles\/([^/]+)\/$/.exec(url.pathname)?.[1];
    if (uuid.test(articleId ?? '')) return publishedArticle(request, env, articleId);
    if (content.has(url.pathname)) return serve(content.get(url.pathname), request.method);
    if (content.has(url.pathname + '/')) {
      url.pathname += '/';
      return new Response(null, { status: 308, headers: { Location: url.pathname + url.search } });
    }
    return serve(content.get('/404/'), request.method, 404);
  },
};
