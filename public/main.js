document.documentElement.classList.add('js');

const menu = document.querySelector('.menu-button');
const nav = document.querySelector('.primary-nav');
const destinations = document.querySelector('.nav-details');

function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('is-open', open);
  if (!open) destinations.open = false;
}

menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
nav.addEventListener('click', (event) => {
  if (event.target.closest('a')) setMenu(false);
});
document.addEventListener('click', (event) => {
  if (!event.target.closest('.site-header')) setMenu(false);
  if (!event.target.closest('.nav-dest')) destinations.open = false;
});
document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  if (destinations.open) {
    destinations.open = false;
    destinations.querySelector('summary').focus();
  } else if (menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menu.focus();
  }
});
matchMedia('(max-width: 53rem)').addEventListener('change', () => setMenu(false));

const packageFilter = document.querySelector('[data-package-filter]');
if (packageFilter) {
  const query = new URLSearchParams(location.search);
  for (const name of ['country', 'city', 'package']) {
    const field = packageFilter.elements.namedItem(name);
    const value = query.get(name);
    if ([...field.options].some((option) => option.value === value)) field.value = value;
  }
  const departure = packageFilter.elements.departure;
  departure.value = query.get('departure') ?? '';
  const country = packageFilter.elements.country.value;
  const city = packageFilter.elements.city.value;
  const selectedPackage = packageFilter.elements.namedItem('package').value;
  const status = document.querySelector('.catalog-status');
  const cards = [...document.querySelectorAll('[data-package]')];
  for (const card of cards) {
    const matchesCity = !city || card.dataset.destinations.split(' ').includes(city);
    const matchesPackage = !selectedPackage || card.dataset.package === selectedPackage;
    const matchesDate = !departure.value || card.dataset.departures.split(' ').includes(departure.value);
    card.hidden = card.dataset.country !== country || !matchesCity || !matchesPackage || !matchesDate;
  }
  const matches = cards.filter((card) => !card.hidden).length;
  status.textContent = matches
    ? `${matches} sample ${matches === 1 ? 'package' : 'packages'} found.`
    : 'No sample packages match those filters. Try a different date or clear the date to see more packages.';
  status.hidden = false;
}

const filter = document.querySelector('#city-filter');
if (filter) {
  const groups = [...document.querySelectorAll('[data-city-group]')];
  const filterStatus = document.querySelector('#filter-status');
  const applyFilter = () => {
    let count = 0;
    for (const group of groups) {
      group.hidden = Boolean(filter.value) && group.dataset.cityGroup !== filter.value;
      if (!group.hidden) count += group.querySelectorAll('.hotel-card').length;
    }
    filterStatus.textContent = count === 1 ? '1 property shown' : `${count} properties shown`;
  };
  const selected = new URLSearchParams(location.search).get('city');
  if ([...filter.options].some((option) => option.value === selected)) filter.value = selected;
  filter.closest('.filter-row').hidden = false;
  filter.addEventListener('change', () => {
    const url = new URL(location.href);
    if (filter.value) url.searchParams.set('city', filter.value);
    else url.searchParams.delete('city');
    history.replaceState(null, '', url);
    applyFilter();
  });
  applyFilter();
}

const thumbnails = [...document.querySelectorAll('[data-gallery-image]')];
if (thumbnails.length && typeof HTMLDialogElement !== 'undefined') {
  const dialog = document.createElement('dialog');
  dialog.className = 'lightbox';
  dialog.setAttribute('aria-labelledby', 'photo-caption');
  dialog.innerHTML = `<button type="button" aria-label="Close photograph"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="m6 6 12 12M18 6 6 18"/></svg></button><img alt=""><p id="photo-caption"></p>`;
  document.body.append(dialog);
  let trigger;
  const photo = dialog.querySelector('img');
  const caption = dialog.querySelector('p');
  dialog.querySelector('button').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => trigger?.focus());
  for (const thumbnail of thumbnails) {
    thumbnail.addEventListener('click', (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      trigger = thumbnail;
      const alt = thumbnail.querySelector('img').alt;
      photo.src = thumbnail.href;
      photo.alt = alt;
      caption.textContent = alt;
      dialog.showModal();
    });
  }
}

const form = document.querySelector('.inquiry-form');
if (form) {
  const query = new URLSearchParams(location.search);
  const status = form.querySelector('.form-status');
  const submit = form.querySelector('[type="submit"]');
  const type = form.elements.type;
  const message = form.elements.message;
  const selectedType = query.get('type');
  if ([...type.options].some((option) => option.value === selectedType)) type.value = selectedType;
  const subject = query.get('subject')?.trim().slice(0, 180);
  if (subject && !message.value) message.value = `I'm interested in ${subject}.\n\n`;
  const requestedDeparture = query.get('departure') ?? '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(requestedDeparture) && !form.elements.dates.value) {
    form.elements.dates.value = requestedDeparture;
  }
  let requestId;
  let lastPayload;

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!form.reportValidity() || submit.disabled) return;
    status.hidden = true;
    status.removeAttribute('data-error');
    const formData = Object.fromEntries(new FormData(form));
    const payload = JSON.stringify(formData);
    if (lastPayload !== payload) requestId = undefined;
    requestId ??= globalThis.crypto?.randomUUID?.();
    lastPayload = payload;
    submit.disabled = true;
    submit.textContent = 'Sending…';
    form.setAttribute('aria-busy', 'true');
    try {
      const response = await fetch(form.action, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ ...formData, requestId }),
        signal: AbortSignal.timeout(15000),
      });
      const result = await response.json();
      if (response.ok) {
        status.textContent = `Your inquiry was received. Reference ${result.reference}.`;
        form.reset();
        requestId = undefined;
        lastPayload = undefined;
      } else {
        status.dataset.error = '';
        status.textContent = result.error;
      }
    } catch {
      status.dataset.error = '';
      status.textContent = 'Your inquiry could not be confirmed. Please try again or email EGI Travel directly.';
    } finally {
      form.removeAttribute('aria-busy');
      submit.disabled = false;
      submit.textContent = 'Send inquiry';
      status.hidden = false;
      status.focus();
    }
  });
}
