const SCHEDULE = {
  date: '2027-07-17',
  utcOffset: '+07:00',
  holmat: { label: 'Holy Matrimony', short: 'Holy Matrimony', start: '15:00', end: '16:00' },
  reception: { label: 'Wedding Reception', short: 'Reception', start: '18:30', end: '20:30' },
};
const VENUE = { name: 'Leviticus 11, West Jakarta', directions: 'https://maps.app.goo.gl/RHWQWDxF34ZwJF2P7' };
// RSVP event choices, in the order they appear on the RSVP page.
const EVENT_CHOICES = { reception: ['reception'], holmat: ['holmat'], all: ['holmat', 'reception'] };

// Set by the boot script at the top of index.html, which also starts the first request.
const BOOT = window.WILCHI_BOOT ?? { pnr: '', valid: false, lookup: null, request: null };
const GUEST_CACHE_KEY = 'wilchi:last-invitation';
const LOCAL_HOSTS = ['localhost', '127.0.0.1'];
const SEND_LABEL = 'Send RSVP preview';

const screens = [...document.querySelectorAll('[data-screen]')];
const steps = [...document.querySelectorAll('.checkout-step')];
const screenOrder = ['booking', 'itinerary', 'rsvp', 'pass'];
// Screens from RSVP onwards use the checkout header (stepper instead of navigation).
const CHECKOUT_START = screenOrder.indexOf('rsvp');
const state = { screen: 'booking', maxReached: 0, name: '', attendance: '', events: '', guests: '1', message: '', invitationGuest: null, guestStatus: 'loading', countdownTarget: null };

class InvitationNotFoundError extends Error {}
const PNR = BOOT.pnr.toUpperCase();

// Accepts only the fields the front end uses. Anything malformed becomes an error,
// except maxGuest and holmat, which fall back to safe defaults (see the plan, section 1).
function normalizeGuest(raw) {
  const name = typeof raw?.name === 'string' ? raw.name.trim() : '';
  if (!name || name.length > 80) throw new Error('Invalid guest name in response.');
  const maxGuest = Number.isInteger(raw.maxGuests) && raw.maxGuests >= 1 && raw.maxGuests <= 10 ? raw.maxGuests : 1;
  return { name, holmat: raw.holmat === true, maxGuest };
}

let earlyRequest = BOOT.request;
const invitationApi = {
  async getGuest() {
    const request = earlyRequest ?? BOOT.lookup(BOOT.pnr);
    earlyRequest = null;
    const body = await request;
    if (body?.success === false) throw new InvitationNotFoundError('Invitation not found.');
    if (body?.success !== true) throw new Error('Unexpected invitation response.');
    return normalizeGuest(body.guest);
  },
};

// Keeps the last invitation opened on this device, so a repeat visit shows it at once
// (and still works with a weak signal at the venue). It is always refreshed from the API.
const guestCache = {
  read() { try { const saved = JSON.parse(localStorage.getItem(GUEST_CACHE_KEY)); return saved?.pnr === PNR ? normalizeGuest(saved.guest) : null; } catch { return null; } },
  write(guest) { try { localStorage.setItem(GUEST_CACHE_KEY, JSON.stringify({ pnr: PNR, guest: { name: guest.name, holmat: guest.holmat, maxGuests: guest.maxGuest } })); } catch { /* storage unavailable */ } },
  clear() { try { localStorage.removeItem(GUEST_CACHE_KEY); } catch { /* storage unavailable */ } },
};

const mockWhatsAppApi = { sendRsvp(payload) { const shouldFail = LOCAL_HOSTS.includes(window.location.hostname) && new URLSearchParams(window.location.search).get('mockWa') === 'fail'; return new Promise((resolve, reject) => window.setTimeout(() => shouldFail ? reject(new Error('The demo RSVP service is unavailable.')) : resolve({ channel: 'RSVP preview', reference: `WA-DEMO-${payload.name.replace(/\s+/g, '-').toUpperCase()}` }), 350)); } };

function currentIndex(name = state.screen) { return screenOrder.indexOf(name); }
function updateSteps() {
  const current = currentIndex();
  steps.forEach((step) => {
    const index = currentIndex(step.dataset.goTo);
    const active = index === current;
    step.disabled = index > state.maxReached;
    step.classList.toggle('is-active', active);
    step.classList.toggle('is-complete', index < current);
    if (active) step.setAttribute('aria-current', 'step'); else step.removeAttribute('aria-current');
  });
}
function updateNav(name) { document.querySelectorAll('.desktop-nav a, .mobile-nav a').forEach((link) => link.classList.toggle('is-active', link.dataset.goTo === name)); }
function showScreen(name, { push = true, focus = true } = {}) {
  const index = currentIndex(name);
  if (index < 0 || index > state.maxReached + 1) return;
  // Nothing past the first screen is reachable until the invitation has loaded.
  if (name !== 'booking' && state.guestStatus !== 'loaded') return;
  state.screen = name;
  state.maxReached = Math.max(state.maxReached, index);
  screens.forEach((screen) => { const visible = screen.dataset.screen === name; screen.hidden = !visible; screen.classList.toggle('is-visible', visible); });
  document.body.dataset.flow = index >= CHECKOUT_START ? 'checkout' : 'browse';
  closeMobileNav();
  if (name === 'rsvp') { resetSendButton(); clearSendStatus(); }
  updateSteps();
  updateNav(name);
  if (push) window.history.pushState({ screen: name }, '', `#${name}`);
  window.scrollTo({ top: 0, behavior: 'auto' });
  if (focus) document.querySelector(`[data-screen="${name}"] h1, [data-screen="${name}"] h2`)?.focus({ preventScroll: true });
}
function setText(selector, value, fallback = '—') { const element = document.querySelector(selector); if (element) element.textContent = value || fallback; }
function setAll(selector, value) { document.querySelectorAll(selector).forEach((element) => { element.textContent = value; }); }

function partyLabel(count) { return `${count} ${Number(count) === 1 ? 'guest' : 'guests'}`; }
function guestsAllowedLabel(max) { return max === 1 ? '1 guest' : `Up to ${max} guests`; }
function seatsLabel(max) { return max === 1 ? '1 seat' : `Up to ${max} seats`; }
function eventRange(key) { return `${SCHEDULE[key].start}–${SCHEDULE[key].end} WIB`; }
function eventDate(key, edge) { return new Date(`${SCHEDULE.date}T${SCHEDULE[key][edge]}:00${SCHEDULE.utcOffset}`); }
function durationLabel(key) {
  const minutes = Math.round((eventDate(key, 'end') - eventDate(key, 'start')) / 60000);
  const hours = Math.floor(minutes / 60); const rest = minutes % 60;
  return [hours ? `${hours}h` : '', rest ? `${rest}m` : ''].filter(Boolean).join(' ');
}
// Google Calendar's "new event" link. Times go in UTC, so they are right in any time zone.
function calendarUrl(key) {
  const utc = (date) => date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const event = SCHEDULE[key];
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: `William & Chinty · ${event.label}`,
    dates: `${utc(eventDate(key, 'start'))}/${utc(eventDate(key, 'end'))}`,
    ctz: 'Asia/Jakarta',
    location: VENUE.name,
    details: `${event.label} of William Liong and Chinty Anita, ${eventRange(key)}.\nDirections: ${VENUE.directions}`,
  });
  return `https://calendar.google.com/calendar/render?${params}`;
}
// Fills every event time on the page from SCHEDULE, so times live in one place.
function renderTimes() {
  ['holmat', 'reception'].forEach((key) => {
    setAll(`[data-time="${key}-start"]`, SCHEDULE[key].start);
    setAll(`[data-time="${key}-end"]`, SCHEDULE[key].end);
    setAll(`[data-time="${key}-range"]`, eventRange(key));
    setAll(`[data-time="${key}-duration"]`, durationLabel(key));
    document.querySelectorAll(`[data-calendar="${key}"]`).forEach((link) => { link.href = calendarUrl(key); });
  });
}

// Puts the guest details back to the page defaults, after a saved invitation turns out to be invalid.
function clearInvitationGuest() {
  Object.assign(state, { invitationGuest: null, name: '', attendance: '', events: '', guests: '1', message: '', maxReached: 0 });
  setAll('[data-bind="guests"], [data-bind="seats"], [data-bind="pnr"]', '—');
  document.querySelector('#rsvpForm')?.reset();
  document.querySelector('#guestName').value = '';
  renderSchedule(false);
  updateAttendDetails();
}

function setGuestStatus(status, { title = '', message = '' } = {}) {
  state.guestStatus = status;
  document.querySelector('#guestBox').dataset.status = status;
  setText('#guestBoxName', title, '');
  setText('#guestBoxMeta', '', '');
  setText('#guestBoxMessage', message, '');
  document.querySelector('#guestBoxMessage').hidden = !message;
  document.querySelector('#retryInvitation').hidden = status !== 'error';
  document.querySelector('#viewDetails').disabled = status !== 'loaded';
  document.querySelector('#headerGuest').hidden = status !== 'loaded';
}

// The single place that applies guest data to the page.
function renderInvitationGuest(guest) {
  state.invitationGuest = guest;
  state.name = guest.name;
  setGuestStatus('loaded', { title: guest.name });
  setText('#guestBoxMeta', guestsAllowedLabel(guest.maxGuest));
  setText('#headerGuestName', guest.name);
  setText('#headerGuestInitial', guest.name.charAt(0).toUpperCase());
  setAll('[data-bind="guests"]', guestsAllowedLabel(guest.maxGuest));
  setAll('[data-bind="seats"]', seatsLabel(guest.maxGuest));
  setAll('[data-bind="pnr"]', PNR);
  setText('#passName', guest.name);
  document.querySelector('#guestName').value = guest.name;
  renderGuestCountOptions(guest.maxGuest);
  renderSchedule(guest.holmat);
}

function renderGuestCountOptions(maxGuest) {
  const select = document.querySelector('#guestCount');
  select.replaceChildren(...Array.from({ length: maxGuest }, (_, index) => {
    const count = index + 1;
    return new Option(partyLabel(count), String(count));
  }));
  select.disabled = maxGuest === 1;
  state.guests = '1';
}

// Holy Matrimony appears (as a flight card and a summary row) only for guests invited to it.
function renderSchedule(holmat) {
  document.querySelectorAll('[data-event="holmat"]').forEach((element) => { element.hidden = !holmat; });
  setText('#eventCount', holmat ? '2 events' : '1 event');
  // RSVP event choices: Reception only (preselected), or all three for holmat guests.
  document.querySelectorAll('#rsvpForm input[name="events"]').forEach((input) => {
    if (input.closest('.attendance-option')?.hidden) input.checked = false;
  });
  if (!holmat) document.querySelector('#rsvpForm input[name="events"][value="reception"]').checked = true;
  state.countdownTarget = eventDate(holmat ? 'holmat' : 'reception', 'start').getTime();
  updateCountdown();
}

function updateCountdown() {
  const countdown = document.querySelector('#countdown');
  if (!countdown || state.countdownTarget === null) return;
  const remaining = Math.max(0, state.countdownTarget - Date.now());
  const values = { days: Math.floor(remaining / 86400000), hours: Math.floor(remaining / 3600000) % 24, minutes: Math.floor(remaining / 60000) % 60, seconds: Math.floor(remaining / 1000) % 60 };
  Object.entries(values).forEach(([unit, value]) => {
    const element = countdown.querySelector(`[data-unit="${unit}"]`);
    const text = String(value).padStart(unit === 'days' ? 3 : 2, '0');
    if (element && element.textContent !== text) element.textContent = text;
  });
}
// Event choices and party size only apply to guests who are coming.
function updateAttendDetails() {
  const details = document.querySelector('#attendDetails');
  const accepted = document.querySelector('#rsvpForm input[name="attendance"][value="accept"]')?.checked;
  if (details) details.hidden = !accepted;
}
function readRsvpForm() {
  const data = new FormData(document.querySelector('#rsvpForm'));
  const maxGuest = state.invitationGuest?.maxGuest ?? 1;
  state.name = state.invitationGuest?.name ?? '';
  state.attendance = String(data.get('attendance') || '');
  const attending = state.attendance === 'accept';
  const events = String(data.get('events') || '');
  state.events = attending && EVENT_CHOICES[events] ? events : '';
  state.guests = attending ? String(Math.min(Math.max(Number(data.get('guests')) || 1, 1), maxGuest)) : '0';
  state.message = String(data.get('message') || '').trim();
}
function validateRsvpForm() {
  const form = document.querySelector('#rsvpForm');
  const missingName = !state.name;
  const missingAttendance = !state.attendance;
  const missingEvents = state.attendance === 'accept' && !state.events;
  document.querySelector('#guestName')?.toggleAttribute('aria-invalid', missingName);
  setText('#guestNameError', missingName ? 'Enter your name.' : '', '');
  let message = '';
  if (missingName || missingAttendance) message = 'Enter your name and choose an attendance response.';
  else if (missingEvents) message = 'Choose which events you’ll attend.';
  setText('#rsvpError', message, '');
  if (missingName) document.querySelector('#guestName')?.focus();
  else if (missingAttendance) form.querySelector('input[name="attendance"]')?.focus();
  else if (missingEvents) [...form.querySelectorAll('input[name="events"]')].find((input) => !input.closest('.attendance-option')?.hidden)?.focus();
  return !message;
}

document.addEventListener('click', (event) => { const control = event.target.closest('[data-next], [data-back], [data-go-to]'); if (control) { event.preventDefault(); if (control.dataset.back) showScreen(control.dataset.back); else showScreen(control.dataset.goTo || control.dataset.next); } });

const menuButton = document.querySelector('.menu-button');
const mobileNav = document.querySelector('#mobileNav');
function closeMobileNav() { if (!mobileNav || mobileNav.hidden) return; menuButton?.setAttribute('aria-expanded', 'false'); menuButton?.setAttribute('aria-label', 'Open menu'); mobileNav.hidden = true; }
menuButton?.addEventListener('click', () => { const open = menuButton.getAttribute('aria-expanded') === 'true'; menuButton.setAttribute('aria-expanded', String(!open)); menuButton.setAttribute('aria-label', open ? 'Open menu' : 'Close menu'); mobileNav.hidden = open; });
mobileNav?.addEventListener('click', closeMobileNav);

const galleryImages = [...document.querySelectorAll('[data-gallery-index] img')].map((image) => ({ src: image.src, alt: image.alt }));
const galleryModal = document.querySelector('#galleryModal'); const galleryModalImage = document.querySelector('#galleryModalImage'); let galleryIndex = 0; let galleryTrigger = null;
function renderGalleryImage() { const image = galleryImages[galleryIndex]; if (!image) return; galleryModalImage.src = image.src; galleryModalImage.alt = image.alt; setText('#galleryCounter', `${galleryIndex + 1} / ${galleryImages.length}`); }
function openGallery(index, trigger) { galleryIndex = index; galleryTrigger = trigger; renderGalleryImage(); if (typeof galleryModal.showModal === 'function') galleryModal.showModal(); else galleryModal.setAttribute('open', ''); document.querySelector('[data-gallery-close]')?.focus(); }
function closeGallery() { if (galleryModal.open && typeof galleryModal.close === 'function') galleryModal.close(); else galleryModal.removeAttribute('open'); galleryTrigger?.focus(); }
function moveGallery(offset) { galleryIndex = (galleryIndex + offset + galleryImages.length) % galleryImages.length; renderGalleryImage(); }
document.addEventListener('click', (event) => { const trigger = event.target.closest('[data-gallery-index]'); if (trigger) openGallery(Number(trigger.dataset.galleryIndex), trigger); if (event.target.closest('[data-gallery-close]')) closeGallery(); if (event.target.closest('[data-gallery-prev]')) moveGallery(-1); if (event.target.closest('[data-gallery-next]')) moveGallery(1); });
document.addEventListener('keydown', (event) => { if (!galleryModal?.open) return; if (event.key === 'ArrowLeft') moveGallery(-1); if (event.key === 'ArrowRight') moveGallery(1); if (event.key === 'Escape') closeGallery(); });

function clearSendStatus() {
  const status = document.querySelector('#whatsappStatus');
  if (status) { delete status.dataset.state; status.textContent = ''; }
}
function resetSendButton() {
  const button = document.querySelector('#sendRsvp');
  if (button) { button.disabled = false; button.textContent = SEND_LABEL; }
}
function renderPass() {
  const attending = state.attendance === 'accept';
  const events = EVENT_CHOICES[state.events] ?? [];
  setText('#pass-title', attending ? 'Your wedding pass is ready' : 'Thank you for letting us know');
  setText('#passMessage', attending
    ? 'The RSVP preview is ready. The guest details on this pass come from the invitation record.'
    : 'This RSVP preview records that you can’t attend. Thank you for your wishes.');
  setText('#passParty', attending ? partyLabel(state.guests) : '—');
  setText('#passEvents', attending ? events.map((key) => SCHEDULE[key].short).join(' & ') : 'Not attending');
  setText('#passTime', attending ? `${events.map((key) => SCHEDULE[key].start).join(' & ')} WIB` : '—');
  setText('#passStatusText', attending ? 'Confirmed' : 'Not attending');
  document.querySelector('#passStatus')?.classList.toggle('status-badge--muted', !attending);
}
const rsvpForm = document.querySelector('#rsvpForm');
rsvpForm?.addEventListener('change', (event) => {
  if (event.target.name === 'attendance') updateAttendDetails();
  // A new choice answers the error message, so clear it until the next send.
  if (['attendance', 'events'].includes(event.target.name)) setText('#rsvpError', '', '');
});
rsvpForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  readRsvpForm();
  if (!validateRsvpForm()) return;
  const button = document.querySelector('#sendRsvp');
  const status = document.querySelector('#whatsappStatus');
  button.disabled = true;
  button.textContent = 'Sending RSVP…';
  if (status) { delete status.dataset.state; status.textContent = 'Preparing your RSVP preview…'; }
  try {
    const result = await mockWhatsAppApi.sendRsvp(state);
    if (status) status.textContent = `${result.channel} accepted. Reference ${result.reference}.`;
    renderPass();
    showScreen('pass');
  } catch (error) {
    if (status) { status.dataset.state = 'error'; status.textContent = `${error.message} Your response is still here to edit or send again.`; }
    resetSendButton();
  }
});

// Wedding gift: copy the account number, with a manual fallback where the clipboard is blocked.
async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* fall back below */ }
  const area = Object.assign(document.createElement('textarea'), { value: text });
  area.setAttribute('readonly', '');
  area.style.cssText = 'position:fixed;top:0;left:0;opacity:0;pointer-events:none';
  document.body.append(area);
  area.select();
  let copied = false;
  try { copied = document.execCommand('copy'); } catch { copied = false; }
  area.remove();
  return copied;
}
const copyButton = document.querySelector('#copyAccount');
let copyTimer = 0;
copyButton?.addEventListener('click', async () => {
  const status = document.querySelector('#copyStatus');
  const label = copyButton.querySelector('.gift-copy-label');
  const icon = copyButton.querySelector('use');
  window.clearTimeout(copyTimer);
  if (await copyText(copyButton.dataset.copy)) {
    copyButton.classList.add('is-copied');
    label.textContent = 'Copied';
    icon?.setAttribute('href', '#i-check');
    if (status) status.textContent = 'Account number copied.';
    copyTimer = window.setTimeout(() => {
      copyButton.classList.remove('is-copied');
      label.textContent = 'Copy account number';
      icon?.setAttribute('href', '#i-copy');
      if (status) status.textContent = '';
    }, 2000);
  } else {
    const range = document.createRange();
    range.selectNodeContents(document.querySelector('#giftNumber'));
    window.getSelection()?.removeAllRanges();
    window.getSelection()?.addRange(range);
    if (status) status.textContent = 'Copying isn’t available here. The number is selected, so you can copy it yourself.';
  }
});

async function loadInvitation() {
  if (!BOOT.valid) { showInvalidInvitation(BOOT.pnr ? 'format' : 'missing'); return; }
  const cached = guestCache.read();
  if (cached) renderInvitationGuest(cached);
  else setGuestStatus('loading', { title: 'Loading your invitation…' });
  try {
    const guest = await invitationApi.getGuest();
    guestCache.write(guest);
    if (!cached || JSON.stringify(cached) !== JSON.stringify(guest)) renderInvitationGuest(guest);
  } catch (error) {
    if (error instanceof InvitationNotFoundError) {
      guestCache.clear();
      showInvalidInvitation('not-found');
    } else if (cached) {
      console.warn('Showing the saved invitation because the refresh failed.', error);
    } else {
      console.error(error);
      setGuestStatus('error', { title: 'Couldn’t load your invitation', message: 'Check your connection, then try again.' });
    }
  }
}

// The loud red dialog that tells guests and ushers the invitation isn't valid.
const invalidModal = document.querySelector('#invalidModal');
function showInvalidInvitation(reason) {
  const code = PNR.length > 24 ? `${PNR.slice(0, 24)}…` : PNR;
  const strong = (text) => Object.assign(document.createElement('strong'), { textContent: text });
  const message = {
    missing: ['This link has no booking code.'],
    format: [strong(code), ' isn’t a valid booking code. Booking codes have 6 letters or numbers.'],
    'not-found': ['We couldn’t find booking code ', strong(code), '.'],
  }[reason];
  setGuestStatus('invalid', { title: 'Invitation not valid', message: 'Please check the invitation link you were sent.' });
  if (state.invitationGuest) clearInvitationGuest(); // a saved copy was showing
  if (state.screen !== 'booking') showScreen('booking', { push: false, focus: false });
  if (window.location.hash) window.history.replaceState(null, '', window.location.pathname + window.location.search);
  document.querySelector('#invalidMessage').replaceChildren(...message);
  if (typeof invalidModal.showModal === 'function') { if (!invalidModal.open) invalidModal.showModal(); } else invalidModal.setAttribute('open', '');
  invalidModal.querySelector('.button-danger')?.focus();
}
function closeInvalidInvitation() { if (invalidModal.open && typeof invalidModal.close === 'function') invalidModal.close(); else invalidModal.removeAttribute('open'); }
invalidModal?.addEventListener('click', (event) => { if (event.target === invalidModal || event.target.closest('[data-invalid-close]')) closeInvalidInvitation(); });

renderTimes();
document.querySelector('#retryInvitation')?.addEventListener('click', loadInvitation);
window.addEventListener('popstate', (event) => showScreen(event.state?.screen || 'booking', { push: false }));
// Module scripts run after the DOM is parsed, so the invitation request starts here
// rather than waiting for the window load event (fonts, photos, and the map).
(async function init() {
  const requestedScreen = window.location.hash.slice(1);
  let opened = false;
  // Runs once, as soon as an invitation shows: from the saved copy, or after the request.
  const openRequestedScreen = () => {
    if (opened || state.guestStatus !== 'loaded') return;
    opened = true;
    if (screenOrder.includes(requestedScreen)) showScreen(requestedScreen, { push: false, focus: false });
  };
  const loading = loadInvitation();
  openRequestedScreen();
  await loading;
  openRequestedScreen();
  window.setInterval(updateCountdown, 1000);
})();
