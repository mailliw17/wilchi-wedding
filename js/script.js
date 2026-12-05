const invitation = document.querySelector('#invitation');
const cover = document.querySelector('#cover');
const loader = document.querySelector('.site-loader');
const openButton = document.querySelector('#openInvitation');

window.addEventListener('load', () => setTimeout(() => loader.classList.add('loaded'), 350));

openButton.addEventListener('click', () => {
  cover.classList.add('opening');
  document.body.classList.remove('locked');
  setTimeout(() => {
    cover.style.display = 'none';
    invitation.classList.add('visible');
    invitation.setAttribute('aria-hidden', 'false');
    document.querySelector('#top').focus?.();
    window.scrollTo(0, 0);
  }, 850);
});

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('revealed');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));

document.querySelectorAll('img').forEach((image) => {
  image.addEventListener('error', () => {
    image.style.display = 'none';
    image.parentElement.classList.add('image-fallback');
  });
});

// Countdown target: midnight at the beginning of 17 July 2027 in Jakarta (WIB).
const target = new Date('2027-07-17T00:00:00+07:00').getTime();
const countdown = document.querySelector('#countdown');
function updateCountdown() {
  const difference = Math.max(0, target - Date.now());
  const values = {
    days: Math.floor(difference / 86400000),
    hours: Math.floor(difference / 3600000) % 24,
    minutes: Math.floor(difference / 60000) % 60,
    seconds: Math.floor(difference / 1000) % 60,
  };
  Object.entries(values).forEach(([unit, value]) => {
    const element = countdown.querySelector(`[data-unit="${unit}"]`);
    element.textContent = unit === 'days' ? String(value).padStart(3, '0') : String(value).padStart(2, '0');
  });
}
updateCountdown();
setInterval(updateCountdown, 1000);

const galleryItems = [...document.querySelectorAll('.gallery-item')];
const lightbox = document.querySelector('#lightbox');
const lightboxImage = document.querySelector('#lightboxImage');
let activeImage = 0;
function showImage(index) {
  activeImage = (index + galleryItems.length) % galleryItems.length;
  const item = galleryItems[activeImage];
  lightboxImage.src = item.dataset.full;
  lightboxImage.alt = item.querySelector('img').alt;
}
function closeLightbox() {
  lightbox.classList.remove('open');
  lightbox.setAttribute('aria-hidden', 'true');
}
galleryItems.forEach((item, index) => item.addEventListener('click', () => {
  showImage(index);
  lightbox.classList.add('open');
  lightbox.setAttribute('aria-hidden', 'false');
}));
document.querySelector('.lightbox-close').addEventListener('click', closeLightbox);
document.querySelector('.lightbox-prev').addEventListener('click', () => showImage(activeImage - 1));
document.querySelector('.lightbox-next').addEventListener('click', () => showImage(activeImage + 1));
lightbox.addEventListener('click', (event) => { if (event.target === lightbox) closeLightbox(); });
document.addEventListener('keydown', (event) => {
  if (!lightbox.classList.contains('open')) return;
  if (event.key === 'Escape') closeLightbox();
  if (event.key === 'ArrowLeft') showImage(activeImage - 1);
  if (event.key === 'ArrowRight') showImage(activeImage + 1);
});

const form = document.querySelector('#rsvpForm');
const formStatus = document.querySelector('#formStatus');
form.addEventListener('submit', (event) => {
  event.preventDefault();
  const formData = new FormData(form);
  const response = Object.fromEntries(formData.entries());
  response.submittedAt = new Date().toISOString();
  localStorage.setItem('william-chinty-rsvp', JSON.stringify(response));
  formStatus.textContent = `Thank you, ${response.name}. Your response is saved on this device.`;
  form.reset();
});
