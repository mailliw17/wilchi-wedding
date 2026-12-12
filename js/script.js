const CONFIG = {
  apiUrl: 'https://script.google.com/macros/s/AKfycbzIW_U_CjwzEcDZvWj1QL8LZmFRO9hyAoarD4ZDKT5K2vPrOaq_gnBJOHooQqqFNfbtuQ/exec',
  requestTimeoutMs: 10000,
};

const SCHEDULE = {
  date: '2027-07-17',
  utcOffset: '+07:00',
  holmat: { time: '15:00', label: 'Holy Matrimony' },
  wedding: { time: '19:00', label: 'Wedding' },
};

const UUID_PATTERN = /^[A-Za-z0-9-]{8,64}$/;
const LOCAL_HOSTS = ['localhost', '127.0.0.1'];

const screens = [...document.querySelectorAll('[data-screen]')];
const steps = [...document.querySelectorAll('.progress-step')];
const screenOrder = ['booking', 'itinerary', 'rsvp', 'review', 'pass'];
const state = { screen: 'booking', maxReached: 0, name: '', attendance: '', guests: '1', message: '', invitationGuest: null, guestStatus: 'loading', countdownTarget: null };

class InvitationNotFoundError extends Error {}

// Accepts only the fields the front end uses. Anything malformed becomes an error,
// except maxGuest and holmat, which fall back to safe defaults (see the plan, section 1).
function normalizeGuest(raw) {
  const name = typeof raw?.name === 'string' ? raw.name.trim() : '';
  if (!name || name.length > 80) throw new Error('Invalid guest name in response.');
  const maxGuest = Number.isInteger(raw.maxGuests) && raw.maxGuests >= 1 && raw.maxGuests <= 10 ? raw.maxGuests : 1;
  return { name, holmat: raw.holmat === true, maxGuest };
}

const invitationApi = {
  async getGuest(uuid) {
    if (!UUID_PATTERN.test(uuid)) throw new InvitationNotFoundError('Invalid uuid.');
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), CONFIG.requestTimeoutMs);
    try {
      const response = await fetch(`${CONFIG.apiUrl}?uuid=${encodeURIComponent(uuid)}`, { signal: controller.signal });
      if (!response.ok) throw new Error(`Invitation service returned ${response.status}.`);
      const body = await response.json();
      if (body?.success === false) throw new InvitationNotFoundError('Invitation not found.');
      if (body?.success !== true) throw new Error('Unexpected invitation response.');
      return normalizeGuest(body.guest);
    } finally {
      window.clearTimeout(timeout);
    }
  },
};

const mockWhatsAppApi = { sendRsvp(payload) { const shouldFail = LOCAL_HOSTS.includes(window.location.hostname) && new URLSearchParams(window.location.search).get('mockWa') === 'fail'; return new Promise((resolve, reject) => window.setTimeout(() => shouldFail ? reject(new Error('The demo RSVP service is unavailable.')) : resolve({ channel: 'RSVP preview', reference: `WA-DEMO-${payload.name.replace(/\s+/g, '-').toUpperCase()}` }), 350)); } };

function currentIndex(name = state.screen) { return screenOrder.indexOf(name); }
function updateSteps() { steps.forEach((step, index) => { const active = index === currentIndex(); step.disabled = index > state.maxReached; step.classList.toggle('is-active', active); step.classList.toggle('is-complete', index < currentIndex()); if (active) step.setAttribute('aria-current', 'step'); else step.removeAttribute('aria-current'); }); }
function updateNav(name) { document.querySelectorAll('.desktop-nav a, .mobile-nav a').forEach((link) => link.classList.toggle('is-active', link.dataset.goTo === name)); }
function showScreen(name, { push = true, focus = true } = {}) {
  const index = currentIndex(name);
  if (index < 0 || index > state.maxReached + 1) return;
  // Nothing past the first screen is reachable until the invitation has loaded.
  if (name !== 'booking' && state.guestStatus !== 'loaded') return;
  state.screen = name;
  state.maxReached = Math.max(state.maxReached, index);
  screens.forEach((screen) => { const visible = screen.dataset.screen === name; screen.hidden = !visible; screen.classList.toggle('is-visible', visible); });
  if (name === 'review') { const sendButton = document.querySelector('#sendRsvp'); if (sendButton) { sendButton.disabled = false; sendButton.innerHTML = 'Send RSVP preview <span aria-hidden="true">→</span>'; } }
  updateSteps();
  updateNav(name);
  if (push) window.history.pushState({ screen: name }, '', `#${name}`);
  window.scrollTo({ top: 0, behavior: 'auto' });
  if (focus) document.querySelector(`[data-screen="${name}"] h1, [data-screen="${name}"] h2`)?.focus({ preventScroll: true });
}
function setText(selector, value, fallback = '—') { const element = document.querySelector(selector); if (element) element.textContent = value || fallback; }

function partyLabel(count) { return `${count} ${Number(count) === 1 ? 'guest' : 'guests'}`; }
function scheduleSummary(holmat) { return holmat ? `${SCHEDULE.holmat.time} & ${SCHEDULE.wedding.time} WIB` : `${SCHEDULE.wedding.time} WIB`; }

function setGuestStatus(status, { title = '', message = '' } = {}) {
  state.guestStatus = status;
  document.querySelector('#guestBox').dataset.status = status;
  setText('#guestBoxName', title, '');
  setText('#guestBoxMeta', '', '');
  setText('#guestBoxMessage', message, '');
  document.querySelector('#guestBoxMessage').hidden = !message;
  document.querySelector('#retryInvitation').hidden = status !== 'error';
  document.querySelector('#viewDetails').disabled = status !== 'loaded';
}

// The single place that applies guest data to the page.
function renderInvitationGuest(guest) {
  state.invitationGuest = guest;
  state.name = guest.name;
  setGuestStatus('loaded', { title: guest.name });
  setText('#guestBoxMeta', `Up to ${partyLabel(guest.maxGuest)}`);
  setText('#passName', guest.name);
  document.querySelector('#guestName').value = guest.name;
  renderGuestCountOptions(guest.maxGuest);
  renderSchedule(guest.holmat);
  setText('#bookingTime', scheduleSummary(guest.holmat));
  setText('#reviewTime', scheduleSummary(guest.holmat));
  setText('#passTime', scheduleSummary(guest.holmat));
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

function selectScheduleTab(tab) {
  document.querySelectorAll('.schedule-tab').forEach((item) => {
    const selected = item === tab;
    item.setAttribute('aria-selected', String(selected));
    item.tabIndex = selected ? 0 : -1;
    document.getElementById(item.getAttribute('aria-controls')).hidden = !selected;
  });
}

function renderSchedule(holmat) {
  setText('#holmatTime', `${SCHEDULE.holmat.time} WIB`);
  setText('#weddingTime', `${SCHEDULE.wedding.time} WIB`);
  document.querySelector('#scheduleTabs').hidden = !holmat;
  document.querySelector('#tab-holmat').hidden = !holmat;
  document.querySelector('#tab-wedding').hidden = !holmat;
  if (holmat) {
    selectScheduleTab(document.querySelector('#tab-holmat'));
  } else {
    document.querySelector('#panel-holmat').hidden = true;
    document.querySelector('#panel-wedding').hidden = false;
  }
  const firstEvent = holmat ? SCHEDULE.holmat : SCHEDULE.wedding;
  state.countdownTarget = new Date(`${SCHEDULE.date}T${firstEvent.time}:00${SCHEDULE.utcOffset}`).getTime();
  updateCountdown();
}

const scheduleTabs = document.querySelector('#scheduleTabs');
scheduleTabs?.addEventListener('click', (event) => { const tab = event.target.closest('.schedule-tab'); if (tab) selectScheduleTab(tab); });
scheduleTabs?.addEventListener('keydown', (event) => {
  if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
  const tabs = [...scheduleTabs.querySelectorAll('.schedule-tab:not([hidden])')];
  const current = tabs.indexOf(event.target);
  if (current < 0) return;
  event.preventDefault();
  const next = tabs[(current + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length];
  selectScheduleTab(next);
  next.focus();
});

function updateCountdown() { const countdown = document.querySelector('#countdown'); if (!countdown || state.countdownTarget === null) return; const remaining = Math.max(0, state.countdownTarget - Date.now()); const values = { days: Math.floor(remaining / 86400000), hours: Math.floor(remaining / 3600000) % 24, minutes: Math.floor(remaining / 60000) % 60 }; Object.entries(values).forEach(([unit, value]) => { const element = countdown.querySelector(`[data-unit="${unit}"]`); if (element) element.textContent = unit === 'days' ? String(value).padStart(3, '0') : String(value).padStart(2, '0'); }); }
function renderReview() { setText('#reviewName', state.name); setText('#reviewAttendance', state.attendance === 'accept' ? 'Yes, I’ll be there' : 'Sorry, I can’t attend'); setText('#reviewGuests', partyLabel(state.guests)); setText('#reviewMessage', state.message || 'No message'); }
function readRsvpForm() {
  const data = new FormData(document.querySelector('#rsvpForm'));
  const maxGuest = state.invitationGuest?.maxGuest ?? 1;
  state.name = state.invitationGuest?.name ?? '';
  state.attendance = String(data.get('attendance') || '');
  state.guests = String(Math.min(Math.max(Number(data.get('guests')) || 1, 1), maxGuest));
  state.message = String(data.get('message') || '').trim();
}
function validateRsvpForm() { const form = document.querySelector('#rsvpForm'); const missingName = !state.name; const missingAttendance = !state.attendance; document.querySelector('#guestName')?.toggleAttribute('aria-invalid', missingName); setText('#guestNameError', missingName ? 'Enter your name.' : '', ''); setText('#rsvpError', missingName || missingAttendance ? 'Enter your name and choose an attendance response.' : '', ''); if (missingName) document.querySelector('#guestName')?.focus(); else if (missingAttendance) form.querySelector('input[name="attendance"]')?.focus(); return !missingName && !missingAttendance; }

document.addEventListener('click', (event) => { const control = event.target.closest('[data-next], [data-back], [data-go-to]'); if (control) { event.preventDefault(); if (control.dataset.back) showScreen(control.dataset.back); else showScreen(control.dataset.goTo || control.dataset.next); } });

const menuButton = document.querySelector('.menu-button');
const mobileNav = document.querySelector('#mobileNav');
menuButton?.addEventListener('click', () => { const open = menuButton.getAttribute('aria-expanded') === 'true'; menuButton.setAttribute('aria-expanded', String(!open)); menuButton.setAttribute('aria-label', open ? 'Open menu' : 'Close menu'); mobileNav.hidden = open; });
mobileNav?.addEventListener('click', () => { menuButton?.setAttribute('aria-expanded', 'false'); menuButton?.setAttribute('aria-label', 'Open menu'); mobileNav.hidden = true; });

const galleryImages = [...document.querySelectorAll('[data-gallery-index] img')].map((image) => ({ src: image.src, alt: image.alt }));
const galleryModal = document.querySelector('#galleryModal'); const galleryModalImage = document.querySelector('#galleryModalImage'); let galleryIndex = 0; let galleryTrigger = null;
function renderGalleryImage() { const image = galleryImages[galleryIndex]; if (!image) return; galleryModalImage.src = image.src; galleryModalImage.alt = image.alt; setText('#galleryCounter', `${galleryIndex + 1} / ${galleryImages.length}`); }
function openGallery(index, trigger) { galleryIndex = index; galleryTrigger = trigger; renderGalleryImage(); if (typeof galleryModal.showModal === 'function') galleryModal.showModal(); else galleryModal.setAttribute('open', ''); document.querySelector('[data-gallery-close]')?.focus(); }
function closeGallery() { if (galleryModal.open && typeof galleryModal.close === 'function') galleryModal.close(); else galleryModal.removeAttribute('open'); galleryTrigger?.focus(); }
function moveGallery(offset) { galleryIndex = (galleryIndex + offset + galleryImages.length) % galleryImages.length; renderGalleryImage(); }
document.addEventListener('click', (event) => { const trigger = event.target.closest('[data-gallery-index]'); if (trigger) openGallery(Number(trigger.dataset.galleryIndex), trigger); if (event.target.closest('[data-gallery-close]')) closeGallery(); if (event.target.closest('[data-gallery-prev]')) moveGallery(-1); if (event.target.closest('[data-gallery-next]')) moveGallery(1); });
document.addEventListener('keydown', (event) => { if (!galleryModal?.open) return; if (event.key === 'ArrowLeft') moveGallery(-1); if (event.key === 'ArrowRight') moveGallery(1); if (event.key === 'Escape') closeGallery(); });

document.querySelector('#rsvpForm')?.addEventListener('submit', (event) => { event.preventDefault(); readRsvpForm(); if (!validateRsvpForm()) return; renderReview(); showScreen('review'); });
document.querySelector('#sendRsvp')?.addEventListener('click', async (event) => { const button = event.currentTarget; const status = document.querySelector('#whatsappStatus'); button.disabled = true; button.innerHTML = 'Sending RSVP…'; if (status) status.textContent = 'Preparing your RSVP preview…'; try { const result = await mockWhatsAppApi.sendRsvp(state); if (status) status.textContent = `${result.channel} accepted. Reference ${result.reference}.`; setText('#passMessage', 'The RSVP preview is ready. The guest details on this pass come from the invitation record.'); setText('#passParty', partyLabel(state.guests)); showScreen('pass'); } catch (error) { if (status) status.textContent = `${error.message} Your response is still available to edit.`; button.disabled = false; button.innerHTML = 'Send RSVP preview <span aria-hidden="true">→</span>'; } });

async function loadInvitation() {
  const uuid = new URLSearchParams(window.location.search).get('uuid') || '';
  setGuestStatus('loading', { title: 'Loading your invitation…' });
  try {
    renderInvitationGuest(await invitationApi.getGuest(uuid));
  } catch (error) {
    if (error instanceof InvitationNotFoundError) {
      setGuestStatus('invalid', { title: 'Invitation not found', message: 'We couldn’t find your invitation. Please use the link you were sent.' });
    } else {
      console.error(error);
      setGuestStatus('error', { title: 'Couldn’t load your invitation', message: 'Check your connection, then try again.' });
    }
  }
}

document.querySelector('#retryInvitation')?.addEventListener('click', loadInvitation);
window.addEventListener('popstate', (event) => showScreen(event.state?.screen || 'booking', { push: false }));
// Module scripts run after the DOM is parsed, so the invitation request starts here
// rather than waiting for the window load event (fonts, photos, and the map).
(async function init() {
  window.lucide?.createIcons();
  const requestedScreen = window.location.hash.slice(1);
  await loadInvitation();
  if (state.guestStatus === 'loaded' && screenOrder.includes(requestedScreen)) showScreen(requestedScreen, { push: false, focus: false });
  window.setInterval(updateCountdown, 60000);
})();
