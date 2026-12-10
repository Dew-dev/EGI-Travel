import { site, credits, destinations, experiences, hotels, partnership, services } from './content/en.mjs';

const icons = {
  pin: '<path d="M20 10c0 5-8 10-8 10S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/>',
  key: '<circle cx="8" cy="9" r="4"/><path d="m11 12 8 8m-4-4 3-3m0 6 3-3"/>',
  route: '<circle cx="6" cy="5" r="2"/><circle cx="18" cy="19" r="2"/><path d="M8 5h8a3.5 3.5 0 0 1 0 7h-8a3.5 3.5 0 0 0 0 7h8"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5 5-2Z"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>',
  menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
};

const escape = (value) => String(value).replace(/[&<>"']/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[character]);
const icon = (name) => `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`;
const asset = (name) => `/media/${name}.webp`;
const cityPath = (city) => `/destinations/${city.id}/`;
const hotelPath = (hotel) => `/hotels/${hotel.id}/`;
const experiencePath = (experience) => `/experiences/${experience.id}/`;
const getCity = (id) => destinations.find((city) => city.id === id);
const cityNames = (ids) => ids.map((id) => getCity(id).name).join(' & ');
const inquiry = (type, subject) => `/contact/?${new URLSearchParams(subject ? { type, subject } : { type })}#inquiry`;
const link = (label, href, className = '') => `<a class="${className}" href="${escape(href)}">${escape(label)}</a>`;
const button = (label, href, tone = 'gold') => link(label, href, `button button-${tone}`);
const textLink = (label, href) => link(label, href, 'text-link');
const rid = (path) => path.split('/').filter(Boolean).at(-1) || 'home';
const label = (text) => `<p class="eyebrow">${escape(text)}</p>`;
const image = ([file, alt], options = {}) => {
  const { eager = false, decorative = false, responsive = '' } = options;
  return `<img src="${asset(file)}"${responsive ? ` srcset="${asset(responsive)} 720w, ${asset(file)} 1280w" sizes="100vw"` : ''} alt="${decorative ? '' : escape(alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
};

function brand() {
  return `<a class="brand" href="/" aria-label="EGI Travel home"><img src="${asset('logo')}" width="46" height="47" alt=""><span>EGI <b>TRAVEL</b></span></a>`;
}

function header(path) {
  const active = (href) => path === href ? ' aria-current="page"' : path.startsWith(href) ? ' class="section-active"' : '';
  return `<a class="skip" href="#main">Skip to content</a>
  <div class="utility"><div class="wrap utility-inner">
    <span>${icon('pin')} Tashkent &amp; Samarkand, Uzbekistan</span>
    <a href="/partnership/">For travel trade partners</a>
  </div></div>
  <header class="site-header"><div class="wrap header-inner">${brand()}
    <button class="menu-button" type="button" aria-expanded="false" aria-controls="primary-nav"><span class="menu-icon">${icon('menu')}</span><span class="close-icon">${icon('close')}</span><span>Menu</span></button>
    <nav class="primary-nav" id="primary-nav" aria-label="Main navigation">
      <div class="nav-dest"><a href="/destinations/"${active('/destinations/')}>Destinations</a>
        <details class="nav-details"><summary aria-label="Show destination links">${icon('chevron')}</summary>
        <div class="nav-submenu">${destinations.map((city) => `<a href="${cityPath(city)}"${active(cityPath(city))}>${city.name}</a>`).join('')}</div></details>
      </div>
      ${site.nav.slice(1).map(([name, href]) => `<a href="${href}"${active(href)}>${name}</a>`).join('')}
      <a class="button button-ink nav-inquiry" href="/contact/"${path.startsWith('/contact/') ? ' aria-current="page"' : ''}>B2B Inquiry</a>
    </nav></div></header>`;
}

function footer() {
  const columns = [
    ['Explore', destinations.map((city) => [city.name, cityPath(city)]).concat([['Hotel partners', '/hotels/'], ['Sample itineraries', '/experiences/']])],
    ['Work with us', [['Our services', '/services/'], ['About EGI Travel', '/about/'], ['B2B partnership', '/partnership/'], ['Business inquiry', '/contact/']]],
  ];
  return `<footer class="footer"><div class="wrap">
    <div class="footer-grid"><div class="footer-brand">${brand()}<p>${escape(site.tagline)}</p></div>
    ${columns.map(([title, links]) => `<div><h2>${title}</h2>${links.map(([name, href]) => link(name, href)).join('')}</div>`).join('')}
    <div><h2>Contact</h2><a href="mailto:${site.email}">${site.email}</a><p>Tashkent &amp; Samarkand, Uzbekistan</p></div></div>
    <div class="footer-base"><span>© ${new Date().getUTCFullYear()} EGI Travel</span><span><a href="/privacy/">Privacy</a><a href="/photo-credits/">Photo credits</a></span></div>
  </div></footer>`;
}

function page({ path, title, description, photo = ['registan-day'], body, noindex = false }) {
  const canonical = site.origin + path;
  const fullTitle = path === '/' ? 'EGI Travel | B2B Uzbekistan DMC in Tashkent & Samarkand' : `${title} | EGI Travel`;
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: site.name,
    url: site.origin,
    email: site.email,
    logo: site.origin + asset('logo'),
    areaServed: destinations.map(({ name }) => ({ '@type': 'City', name })),
  };
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="theme-color" content="#102c2e">
  <title>${escape(fullTitle)}</title>
  <meta name="description" content="${escape(description)}">
  ${noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${canonical}">`}
  <meta property="og:type" content="website">
  <meta property="og:locale" content="en_US">
  <meta property="og:title" content="${escape(fullTitle)}">
  <meta property="og:description" content="${escape(description)}">
  <meta property="og:url" content="${canonical}">
  <meta property="og:image" content="${site.origin + asset(photo[0])}">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" type="image/webp" href="/media/logo.webp">
  <link rel="preload" href="/fonts/instrument-serif.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/styles.css">
  <script type="application/ld+json">${JSON.stringify(schema)}</script>
  <script type="module" src="/main.js"></script>
</head>
<body class="page-${rid(path)}">${header(path)}<main id="main">${body}</main>${footer()}</body>
</html>`;
}

function sectionHead(kicker, title, description, action = '') {
  return `<div class="section-head"><div>${label(kicker)}<h2>${title}</h2>${description ? `<p class="lede">${escape(description)}</p>` : ''}</div>${action}</div>`;
}

function intro(kicker, title, description, photo, parent) {
  return `<section class="page-intro${photo ? ' with-photo' : ''}">
    <div class="wrap intro-grid"><div class="intro-copy">
      ${parent ? `<nav class="crumb" aria-label="Breadcrumb"><a href="/">Home</a><span aria-hidden="true">/</span>${link(parent[0], parent[1])}</nav>` : ''}
      ${label(kicker)}<h1>${escape(title)}</h1><p>${escape(description)}</p>
    </div>${photo ? `<div class="intro-photo">${image(photo, { eager: true })}</div>` : ''}</div></section>`;
}

function cityCard(city) {
  return `<a class="city-card" href="${cityPath(city)}">
    ${image(city.card)}<div class="city-card-copy">${label(city.subtitle)}<h3>${city.name}</h3><p>${escape(city.summary)}</p><span class="card-action">Explore ${city.name}</span></div></a>`;
}

function hotelCard(hotel) {
  return `<article class="hotel-card" data-city="${hotel.city}">
    <a class="card-photo" href="${hotelPath(hotel)}" aria-label="View ${escape(hotel.name)}">${image(hotel.photo)}</a>
    <div class="card-copy"><p class="card-meta">${icon('pin')} ${cityNames([hotel.city])} <span>·</span> ${hotel.category}</p>
    <h3>${link(hotel.name, hotelPath(hotel))}</h3><p>${escape(hotel.summary)}</p>${textLink('View property', hotelPath(hotel))}</div>
  </article>`;
}

function experienceCard(experience) {
  return `<article class="hotel-card">
    <a class="card-photo" href="${experiencePath(experience)}" aria-label="View ${escape(experience.name)} itinerary">${image(experience.photo)}</a>
    <div class="card-copy"><p class="card-meta">${icon('clock')} ${experience.duration} <span>·</span> ${escape(cityNames(experience.cities))}</p>
    <h3>${link(experience.name, experiencePath(experience))}</h3><p>${escape(experience.summary)}</p>${textLink('View itinerary', experiencePath(experience))}</div>
  </article>`;
}

function serviceCards() {
  return `<div class="service-grid">${services.map(([symbol, title, description, href]) => `<article class="service-card">${icon(symbol)}<h3>${title}</h3><p>${escape(description)}</p>${textLink('Explore ' + title.toLowerCase(), href)}</article>`).join('')}</div>`;
}

function gallery(photos) {
  return `<div class="gallery-grid">${photos.map(([photo, alt]) => `<figure>
    <a href="${asset(photo)}" data-gallery-image aria-label="Enlarge ${escape(alt)}">${image([photo, alt])}<span aria-hidden="true">${icon('plus')}</span></a>
    <figcaption>${escape(alt)}</figcaption></figure>`).join('')}</div>`;
}

function invitation(title, description, href = '/partnership/', action = 'Become a partner') {
  return `<section class="invitation"><div class="wrap invitation-inner">
    <div><h2>${escape(title)}</h2><p>${escape(description)}</p></div>${button(action, href)}
  </div></section>`;
}

function steps(entries) {
  return `<ol class="steps">${entries.map(([heading, text]) => `<li><h3>${escape(heading)}</h3><p>${escape(text)}</p></li>`).join('')}</ol>`;
}

function highlights(entries) {
  return `<div class="highlights">${entries.map(([heading, text], index) => `<details${index === 0 ? ' open' : ''}>
    <summary>${escape(heading)}${icon('chevron')}</summary><p>${escape(text)}</p></details>`).join('')}</div>`;
}

function home() {
  return `<section class="hero">
    <div class="hero-photo">${image(['registan-day', 'Registan Square in Samarkand, Uzbekistan'], { eager: true })}</div>
    <div class="wrap hero-inner"><div class="hero-copy">
      ${label('UZBEKISTAN DESTINATION MANAGEMENT')}
      <h1>Your local partner<br> in <em>Uzbekistan.</em></h1>
      <p>Ground handling, partner hotels and tailor-made travel for agencies and tour operators in Tashkent and Samarkand.</p>
      <div class="actions">${button('Start a B2B inquiry', '/contact/#inquiry')}${button('Explore destinations', '#destinations', 'glass')}</div>
    </div><div class="hero-caption">${icon('pin')} Registan Square, Samarkand</div></div>
    <div class="hero-accent" aria-hidden="true"></div>
  </section>
  <section class="section wrap" id="destinations">
    ${sectionHead('Our destinations', 'Two cities. <em>One local partner.</em>', 'From the capital to the Silk Road, build your next Uzbekistan program around the two cities we know best.')}
    <div class="city-grid">${destinations.map(cityCard).join('')}</div>
  </section>
  <section class="section paper"><div class="wrap">
    ${sectionHead('Destination management', 'Support for your agency <em>on the ground.</em>', 'EGI Travel works with international agencies and tour operators to put together programs in Tashkent and Samarkand.', button('About EGI Travel', '/about/', 'outline'))}
    ${serviceCards()}
  </div></section>
  <section class="section wrap">
    ${sectionHead('Hotel partners', 'Stays with <em>a sense of place.</em>', 'Compare our four partner properties, including city stays, a hotel with wellness facilities and private villas.', button('All hotel partners', '/hotels/', 'outline'))}
    <div class="cards-grid">${[hotels[1], hotels[0], hotels[3]].map(hotelCard).join('')}</div>
  </section>
  <section class="feature"><div class="feature-photo">${image(['shah-i-zinda', 'Intricate blue tilework at the Shah-i-Zinda complex'])}</div>
    <div class="feature-copy">${label('Work with EGI Travel')}<h2>Built around<br><em>your travelers.</em></h2>
    <p>Bring your agency brief to a local partner. We’ll discuss the right pace, accommodation and on-the-ground arrangements for your travelers.</p>
    ${button('Explore B2B partnership', '/partnership/')}</div>
  </section>
  <section class="section wrap">
    ${sectionHead('Tours & experiences', 'Ideas for your <em>next itinerary.</em>', 'Use these sample routes as a starting point for a program shaped around your clients.', button('All sample itineraries', '/experiences/', 'outline'))}
    <div class="cards-grid">${experiences.map(experienceCard).join('')}</div>
  </section>
  ${invitation('Plan your next Uzbekistan program.', 'Share your destinations, dates and group size with EGI Travel.', '/contact/#inquiry', 'Request a proposal')}`;
}

function destinationPage(city) {
  return `${intro(city.subtitle, city.name, city.summary, city.cover, ['Destinations', '/destinations/'])}
    <section class="section wrap split"><div>${label('Destination highlights')}<h2>Discover <em>${city.name}.</em></h2><p class="lede">${escape(city.intro)}</p>
    ${textLink('Destination information', city.source)}</div>${highlights(city.highlights)}</section>
    <section class="section paper"><div class="wrap">${sectionHead(city.name, 'In photographs', '')}${gallery(city.photos)}</div></section>
    <section class="section wrap">${sectionHead('Partner accommodation', `Where to stay in <em>${city.name}.</em>`, '')}
    <div class="cards-grid">${hotels.filter((hotel) => hotel.city === city.id).map(hotelCard).join('')}</div></section>
    <section class="section paper"><div class="wrap">${sectionHead('Sample itineraries', `Plan time in <em>${city.name}.</em>`, '')}
    <div class="cards-grid">${experiences.filter((experience) => experience.cities.includes(city.id)).map(experienceCard).join('')}</div></div></section>
    ${invitation(`Bring your travelers to ${city.name}.`, 'Tell us about your dates, group and priorities.', inquiry('Tailor-made itinerary', city.name), 'Discuss this destination')}`;
}

function hotelDirectory() {
  return `${intro('The accommodation portfolio', 'Hotel partners', 'Find the right stay for your clients in Tashkent and Samarkand, from a boutique hotel in the capital to private villas in the Samarkand region.')}
    <section class="section wrap hotel-directory" aria-label="Hotel listings">
      <div class="filter-row" hidden><label for="city-filter">Filter by destination</label><div class="select-wrap"><select id="city-filter"><option value="">All destinations</option>${destinations.map((city) => `<option value="${city.id}">${city.name}</option>`).join('')}</select>${icon('chevron')}</div></div>
      <p class="sr-only" id="filter-status" role="status"></p>
      ${destinations.map((city) => `<section class="hotel-group" data-city-group="${city.id}"><h2>${city.name}</h2>
      <div class="cards-grid">${hotels.filter((hotel) => hotel.city === city.id).map(hotelCard).join('')}</div></section>`).join('')}
    </section>
    ${invitation('Need rooms for a group?', 'Send your dates, room requirements and group size so we can discuss the options.', inquiry('Hotel accommodation'), 'Request accommodation')}`;
}

function hotelPage(hotel) {
  return `${intro(`${cityNames([hotel.city])} · ${hotel.category}`, hotel.name, hotel.location, hotel.photo, ['Hotel Partners', '/hotels/'])}
    <section class="section wrap split"><div>${label('The property')}<h2>About the stay</h2><p class="lede">${escape(hotel.description)}</p>
    <dl class="facts">${hotel.facts.map(([value, title]) => `<div><dt>${escape(title)}</dt><dd>${escape(value)}</dd></div>`).join('')}</dl></div>
    <div class="detail-panel"><h2>Facilities &amp; features</h2><ul class="amenities">${hotel.amenities.map((item) => `<li>${escape(item)}</li>`).join('')}</ul>
    ${button('Request accommodation', inquiry('Hotel accommodation', hotel.name), 'ink')}</div></section>
    <section class="section paper"><div class="wrap">${sectionHead('Property photography', 'A closer look', '')}${gallery(hotel.photos)}</div></section>
    ${invitation('Discuss this property for your clients.', 'Include travel dates and room requirements in your inquiry.', inquiry('Hotel accommodation', hotel.name), 'Inquire about this stay')}`;
}

function experiencePage(experience) {
  return `${intro(`Sample itinerary · ${experience.duration}`, experience.name, experience.summary, experience.photo, ['Experiences', '/experiences/'])}
    <section class="section wrap split"><div>${label(cityNames(experience.cities))}<h2>Suggested itinerary</h2>
    <p class="lede">Use this route as a starting point. We can discuss pacing, accommodation and ground arrangements once you share your dates and group requirements.</p>
    ${button('Discuss this itinerary', inquiry('Tailor-made itinerary', experience.name), 'ink')}</div>${steps(experience.days)}</section>
    ${invitation('Make this route your own.', 'Share your travelers’ interests, preferred dates and pace.', inquiry('Tailor-made itinerary', experience.name), 'Request a tailored program')}`;
}

function inquiryForm(defaultType = '') {
  return `<form id="inquiry" class="inquiry-form" action="/api/inquiry" method="post">
    <h2>Your travel brief</h2><p class="form-note">Fields marked * are required.</p>
    <div class="form-grid">
      <label>Full name *<input name="name" autocomplete="name" maxlength="120" required></label>
      <label>Company name *<input name="company" autocomplete="organization" maxlength="160" required></label>
      <label>Country *<input name="country" autocomplete="country-name" maxlength="100" required></label>
      <label>Business email *<input type="email" name="email" autocomplete="email" maxlength="254" required></label>
      <label>Phone / WhatsApp<input type="tel" name="phone" autocomplete="tel" maxlength="50"></label>
      <label>Inquiry type *<span class="select-wrap"><select name="type" required><option value="">Select a topic</option>${site.inquiryTypes.map((type) => `<option${type === defaultType ? ' selected' : ''}>${type}</option>`).join('')}</select>${icon('chevron')}</span></label>
      <label>Number of travelers<input name="travelers" type="number" inputmode="numeric" min="1" max="9999"></label>
      <label>Travel dates<input name="dates" maxlength="160" placeholder="e.g. April 2027, flexible"></label>
      <label class="full">Message *<textarea name="message" rows="6" minlength="10" maxlength="4000" placeholder="Tell us about your destinations, room needs or ground arrangements." required></textarea></label>
    </div>
    <label class="honey" aria-hidden="true">Leave this field empty<input name="website" tabindex="-1" autocomplete="off"></label>
    <p class="form-privacy">We’ll use the details you share to respond to your request. <a href="/privacy/">Privacy information</a></p>
    <p class="form-status" role="status" tabindex="-1" hidden></p><button class="button button-ink" type="submit">Send inquiry</button>
  </form>`;
}

function contact() {
  return `${intro('Business inquiries', 'Let’s plan your program.', 'Tell us what your agency needs in Tashkent and Samarkand. We welcome accommodation, ground handling and partnership requests.')}
  <section class="section wrap contact-layout"><aside class="contact-aside"><div>${label('Email EGI Travel')}
  <a href="mailto:${site.email}">${site.email}</a></div><div>
  ${label('Operational coverage')}<ul>${destinations.map((city) => `<li>${textLink(city.name, cityPath(city))}</li>`).join('')}</ul></div>
  <div><h2>What to include</h2><p>Share your dates, traveler count, room preferences and any services you’d like to discuss. An outline is enough to get started.</p></div>
  </aside>${inquiryForm()}</section>`;
}

const policies = `<section class="section wrap readable"><h2>Business inquiry information</h2>
  <p>When you submit an inquiry, EGI Travel receives the contact and travel details you provide. We use this information to respond, evaluate your requirements and discuss a potential business arrangement.</p>
  <p>Please submit group-level requirements and avoid including passport numbers, payment details or other sensitive traveler information. For questions about an inquiry or to request a correction or deletion, email <a href="mailto:${site.email}">${site.email}</a>.</p></section>`;

const photoCredits = `<section class="section wrap readable"><p>Hotel photographs and the EGI Travel logo are sourced from the EGI Resources Hospitality Collection magazine. Destination images below were resized and converted to WebP for the site.</p>
  <ul class="credits-list">${credits.map(([title, author, file, license, licenseId]) => `<li>${textLink(title, 'https://commons.wikimedia.org/wiki/File:' + file)} by ${escape(author)}. ${link(license, `https://creativecommons.org/licenses/${licenseId}/4.0/`)}</li>`).join('')}</ul></section>`;

export function renderPages() {
  const pages = [
    { path: '/', title: 'Home', description: site.tagline, body: home() },
    { path: '/destinations/', title: 'Tashkent & Samarkand destinations', description: 'Explore Tashkent and Samarkand with EGI Travel, your B2B Uzbekistan destination management partner.',
      body: `${intro('Uzbekistan', 'Our destinations', 'Build your agency’s Uzbekistan itinerary around Tashkent and Samarkand, our two operational destinations.')}
      <section class="section wrap"><div class="city-grid">${destinations.map(cityCard).join('')}</div></section>
      ${invitation('Connect the capital and the Silk Road.', 'See how both cities can fit into a single agency itinerary.', '/experiences/tashkent-and-samarkand/', 'View a sample route')}` },
    ...destinations.map((city) => ({ path: cityPath(city), title: `${city.name} destination guide`, description: city.summary, photo: city.cover, body: destinationPage(city) })),
    { path: '/hotels/', title: 'Hotel partners in Tashkent & Samarkand', description: 'Explore EGI Travel’s four documented hotel partners in Tashkent and Samarkand.', body: hotelDirectory() },
    ...hotels.map((hotel) => ({ path: hotelPath(hotel), title: hotel.name, description: hotel.summary, photo: hotel.photo, body: hotelPage(hotel) })),
    { path: '/experiences/', title: 'Uzbekistan tours & sample itineraries', description: 'Explore suggested one-city and two-city itineraries in Tashkent and Samarkand.',
      body: `${intro('Tours & experiences', 'Start with an itinerary.', 'Explore sample routes in Tashkent and Samarkand. Each can be adapted to your travelers’ interests, pace and preferred dates.', ['registan', 'Registan Square after sunset in Samarkand'])}
      <section class="section wrap"><div class="cards-grid">${experiences.map(experienceCard).join('')}</div></section>
      ${invitation('Have a different program in mind?', 'Share a brief and tell us what would make it work for your travelers.', inquiry('Tailor-made itinerary'), 'Discuss your route')}` },
    ...experiences.map((experience) => ({ path: experiencePath(experience), title: experience.name + ' sample itinerary', description: experience.summary, photo: experience.photo, body: experiencePage(experience) })),
    { path: '/services/', title: 'Uzbekistan DMC & ground handling services', description: 'Discuss partner hotels, tailor-made itineraries and local ground handling in Tashkent and Samarkand.',
      body: `${intro('For agencies & tour operators', 'Destination management services', 'Coordinate the stay, itinerary and on-the-ground arrangements for your clients in Tashkent and Samarkand.', ['bukhari-complex', 'Fountains and architecture at the Imam Al-Bukhari Complex'])}
      <section class="section wrap">${serviceCards()}</section>
      <section class="section paper"><div class="wrap split"><div>${label('Planning together')}<h2>From your brief to a proposal.</h2></div>${steps(partnership)}</div></section>
      ${invitation('Tell us what you need on the ground.', 'Share your group requirements and preferred travel dates.', inquiry('Ground handling'), 'Request ground handling')}` },
    { path: '/about/', title: 'About EGI Travel', description: 'EGI Travel is a B2B destination management company focused on Tashkent and Samarkand in Uzbekistan.',
      body: `${intro('About EGI Travel', 'A local DMC for the travel trade.', 'EGI Travel helps international agencies, tour operators and corporate travel planners develop programs in Tashkent and Samarkand.', ['tashkent', 'Barak Khan Madrasah in Tashkent'])}
      <section class="section wrap split"><div>${label('Our approach')}<h2>Local knowledge.<br><em>Long-term partnerships.</em></h2></div>
      <div class="readable"><p>We focus on the Uzbek capital and the Samarkand region. Our role is to connect your agency’s brief with relevant accommodation, itinerary ideas and ground handling in those destinations.</p>
      <p>Our hotel portfolio spans a boutique hotel in Tashkent and three partner stays at the Imam Al-Bukhari Complex in the Samarkand region. We work with you to establish scope and confirm arrangements around the needs of each group.</p>
      ${textLink('Meet our hotel partners', '/hotels/')}</div></section>
      ${invitation('Work with EGI Travel.', 'We welcome new agency and tour operator relationships.')}` },
    { path: '/partnership/', title: 'B2B travel trade partnership', description: 'Partner with EGI Travel for B2B ground handling, accommodation and travel programs in Tashkent and Samarkand.',
      body: `${intro('B2B partnership', 'Your partner on the ground.', site.tagline, ['shah-i-zinda', 'Blue-tiled Shah-i-Zinda architectural complex'])}
      <section class="section wrap split"><div>${label('How we work')}<h2>From first inquiry <em>to confirmed plans.</em></h2>
      <p class="lede">Build a program that suits your clients and your agency, with a clear view of the services and partner stays involved.</p>
      ${button('Start a partnership inquiry', '#inquiry', 'ink')}</div>${steps(partnership)}</section>
      <section class="section paper"><div class="wrap">${sectionHead('For your agency', 'What we can work on together', '')}${serviceCards()}</div></section>
      <section class="section wrap contact-layout"><div>${label('Travel trade inquiries')}<h2>Discuss an agency partnership.</h2><p class="lede">Tell us about your business and the kinds of Uzbekistan programs you plan.</p></div>${inquiryForm('B2B partnership')}</section>` },
    { path: '/contact/', title: 'Contact & business inquiry', description: 'Send a B2B inquiry to EGI Travel for Uzbekistan accommodation, ground handling and partnership requests.', body: contact() },
    { path: '/privacy/', title: 'Privacy information', description: 'How EGI Travel uses information submitted with a business inquiry.', body: intro('EGI Travel', 'Privacy information', 'How we handle the details you share with us.') + policies },
    { path: '/photo-credits/', title: 'Photo credits', description: 'Credits for the destination and hotel photography on the EGI Travel website.', body: intro('EGI Travel', 'Photo credits', 'Sources and licenses for the site’s photography.') + photoCredits },
    { path: '/404/', title: 'Page not found', description: 'The page you requested could not be found.', noindex: true, body: intro('EGI Travel', 'Page not found', 'This page may have moved.') + `<section class="section wrap">${button('Back to homepage', '/', 'ink')}</section>` },
  ];
  return pages.map((entry) => ({ ...entry, html: page(entry) }));
}
