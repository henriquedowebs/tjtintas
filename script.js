/* TJ Tintas — interações nativas, sem bibliotecas. */
'use strict';

// No celular, as marcas avançam em pares; no desktop, a faixa permanece estática.
(() => {
  const section = document.querySelector('.marcas');
  const track = section?.querySelector('.marcas-parceiras');
  if (!track) return;
  const brands = [...track.querySelectorAll('.marca')];
  const mobile = matchMedia('(max-width: 800px)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = reduced.matches, inView = false, hovered = false, focused = false, timer;
  function schedule() {
    clearInterval(timer);
    track.tabIndex = mobile.matches ? 0 : -1;
    if (!mobile.matches) track.scrollLeft = 0;
    if (!mobile.matches || paused || !inView || hovered || focused || document.hidden) return;
    timer = setInterval(() => {
      const stride = brands[2] ? brands[2].offsetLeft - brands[0].offsetLeft : track.clientWidth;
      const current = Math.round(track.scrollLeft / stride);
      const next = (current + 1) % Math.ceil(brands.length / 2);
      track.scrollTo({ left: next * stride, behavior: reduced.matches ? 'instant' : 'smooth' });
    }, 3500);
  }
  section.addEventListener('pointerenter', event => { if (event.pointerType === 'mouse') { hovered = true; schedule(); } });
  section.addEventListener('pointerleave', () => { hovered = false; schedule(); });
  section.addEventListener('focusin', () => { focused = true; schedule(); });
  section.addEventListener('focusout', event => { focused = section.contains(event.relatedTarget); schedule(); });
  track.addEventListener('pointerdown', () => { clearInterval(timer); });
  track.addEventListener('pointerup', schedule);
  track.addEventListener('pointercancel', schedule);
  mobile.addEventListener('change', schedule);
  reduced.addEventListener('change', () => { paused = reduced.matches; schedule(); });
  document.addEventListener('visibilitychange', schedule);
  new IntersectionObserver(entries => { inView = entries[0].isIntersecting; schedule(); }, { threshold: .2 }).observe(track);
  schedule();
})();

function initPhotoCarousel(carousel, { selector, automatic = false, delay = 4500 }) {
  const photos = [...carousel.querySelectorAll(selector)];
  if (photos.length < 2) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let current = 0, paused = reduced.matches, hovered = false, focused = false;
  let inView = false, timer;

  function show(next) {
    current = (next + photos.length) % photos.length;
    photos.forEach((photo, i) => { photo.hidden = i !== current; });
    const nextPhoto = photos[(current + 1) % photos.length];
    const image = nextPhoto.matches('img') ? nextPhoto : nextPhoto.querySelector('img');
    if (image) image.loading = 'eager';
  }
  function schedule() {
    clearInterval(timer);
    const playing = automatic && !paused && !hovered && !focused && inView && !document.hidden;
    if (playing) timer = setInterval(() => show(current + 1), delay);
  }
  carousel.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse') { hovered = true; schedule(); }
  });
  carousel.addEventListener('pointerleave', () => { hovered = false; schedule(); });
  carousel.addEventListener('focusin', () => { focused = true; schedule(); });
  carousel.addEventListener('focusout', event => {
    focused = carousel.contains(event.relatedTarget); schedule();
  });
  let start;
  carousel.addEventListener('pointerdown', event => {
    if (!event.target.closest('button')) start = { x: event.clientX, y: event.clientY };
  });
  carousel.addEventListener('pointercancel', () => { start = null; });
  carousel.addEventListener('pointerup', event => {
    if (!start) return;
    const x = event.clientX - start.x, y = event.clientY - start.y;
    start = null;
    if (Math.abs(x) > 40 && Math.abs(x) > Math.abs(y)) { show(current + (x < 0 ? 1 : -1)); schedule(); }
  });
  document.addEventListener('visibilitychange', schedule);
  reduced.addEventListener('change', () => { paused = reduced.matches; schedule(); });
  new IntersectionObserver(entries => {
    inView = entries[0].isIntersecting; schedule();
  }, { threshold: 0.15 }).observe(carousel);
  show(0);
  schedule();
}

document.querySelectorAll('.product-carousel').forEach(carousel => {
  initPhotoCarousel(carousel, { selector: '.product-slide', automatic: true });
});
document.querySelectorAll('.store-gallery').forEach(carousel => {
  initPhotoCarousel(carousel, { selector: '.store-slide', automatic: true, delay: 5500 });
});

// Hero: primeira foto fixa no HTML e troca suave sem controles visuais.
(() => {
  const hero = document.getElementById('hero');
  const slides = [...hero.querySelectorAll('.hero-slide')];
  if (slides.length < 2) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let index = 0, paused = reduced.matches, timer;
  function show(next) {
    index = (next + slides.length) % slides.length;
    slides.forEach((slide, i) => slide.classList.toggle('is-active', i === index));
  }
  function schedule() {
    clearInterval(timer);
    if (!paused && !document.hidden) timer = setInterval(() => show(index + 1), 6000);
  }
  document.addEventListener('visibilitychange', schedule);
  reduced.addEventListener('change', () => { paused = reduced.matches; schedule(); });
  schedule();
})();

const toggle = document.getElementById('mobile-toggle');
const navigation = document.getElementById('main-nav');

function closeMenu() {
  navigation.classList.remove('is-open');
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-label', 'Abrir menu de navegação');
}

toggle.addEventListener('click', () => {
  const open = navigation.classList.toggle('is-open');
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'Fechar menu de navegação' : 'Abrir menu de navegação');
});
navigation.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
document.addEventListener('click', event => {
  if (!navigation.contains(event.target) && !toggle.contains(event.target)) closeMenu();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && navigation.classList.contains('is-open')) {
    closeMenu();
    toggle.focus();
  }
});
window.matchMedia('(min-width: 1101px)').addEventListener('change', event => {
  if (event.matches) closeMenu();
});

const filters = document.querySelectorAll('[data-filter]');
const products = document.querySelectorAll('.product-card');
filters.forEach(button => button.addEventListener('click', () => {
  filters.forEach(filter => filter.setAttribute('aria-pressed', String(filter === button)));
  products.forEach(product => {
    product.hidden = button.dataset.filter !== 'all' && product.dataset.category !== button.dataset.filter;
  });
}));

// O FAQ usa <details>/<summary>, com teclado e sem depender de JavaScript.
// As duas respostas abertas no Figma permanecem abertas inicialmente.
document.querySelectorAll('.faq-item').forEach(item => {
  item.addEventListener('toggle', () => {
    const icon = item.querySelector('.faq-chevron');
    icon.src = item.open ? icon.dataset.openSrc : icon.dataset.closedSrc;
  });
});
document.querySelectorAll('[data-modal]').forEach(button => {
  button.addEventListener('click', () => {
    const dialog = document.getElementById(button.dataset.modal);
    dialog.showModal();
    document.documentElement.style.overflow = 'hidden';
    dialog.addEventListener('close', () => {
      document.documentElement.style.overflow = '';
      button.focus();
    }, { once: true });
  });
});
document.querySelectorAll('.legal-dialog').forEach(dialog => {
  dialog.querySelector('[data-close-dialog]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  });
});
