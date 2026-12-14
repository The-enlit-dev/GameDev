/**
 * Page behaviour: smooth scrolling, reveal-on-scroll, the process timeline,
 * video embeds, and loading the 3D hero only when the device can handle it.
 */
import '@fontsource-variable/big-shoulders-display';
import '@fontsource-variable/instrument-sans';
import './styles/main.css';
import Lenis from 'lenis';

const root = document.documentElement;
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

/* ---------- Smooth scrolling (skipped for reduced motion) ---------- */
let lenis = null;
if (!reduceMotion.matches) {
  lenis = new Lenis({ lerp: 0.1, anchors: { offset: -72 } });
  const raf = (t) => {
    lenis.raf(t);
    requestAnimationFrame(raf);
  };
  requestAnimationFrame(raf);
}

/* ---------- Header state + hero scroll progress ---------- */
const header = document.querySelector('.site-header');
const hero = document.querySelector('.hero');
// Scroll progress through the hero: 0 at the top, 1 once its 3D scene has played out.
function heroProgress() {
  const r = hero.getBoundingClientRect();
  return Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight)));
}
const onScroll = () => {
  header.classList.toggle('scrolled', scrollY > 40);
  hero.style.setProperty('--hp', heroProgress().toFixed(4)); // drives hero text fades in CSS
};
addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* ---------- Mobile menu ---------- */
const menuBtn = document.querySelector('.menu-btn');
const setMenu = (open) => {
  menuBtn.setAttribute('aria-expanded', String(open));
  header.classList.toggle('menu-open', open);
  open ? lenis?.stop() : lenis?.start();
};
menuBtn?.addEventListener('click', () => setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'));
document.querySelectorAll('.nav a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
addEventListener('keydown', (e) => e.key === 'Escape' && setMenu(false));

/* ---------- Reveal on scroll ---------- */
const revealObserver = new IntersectionObserver(
  (entries) => {
    for (const e of entries) {
      if (e.isIntersecting) {
        e.target.classList.add('in');
        revealObserver.unobserve(e.target);
      }
    }
  },
  { rootMargin: '0px 0px -10% 0px', threshold: 0.12 },
);
document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));
requestAnimationFrame(() => root.classList.add('ready')); // starts the hero intro

/* ---------- Development timeline (accessible tabs) ---------- */
const tabs = [...document.querySelectorAll('.tl-stages button')];
const panels = [...document.querySelectorAll('.tl-copy')];
function selectStage(i, focus = false) {
  tabs.forEach((t, j) => {
    t.setAttribute('aria-selected', String(i === j));
    t.tabIndex = i === j ? 0 : -1;
  });
  panels.forEach((p, j) => (p.hidden = i !== j));
  document.querySelector('.timeline')?.style.setProperty('--sel', i);
  if (focus) tabs[i].focus();
}
tabs.forEach((t, i) => {
  t.addEventListener('click', () => selectStage(i));
  t.addEventListener('keydown', (e) => {
    const k = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (k) {
      e.preventDefault();
      selectStage((i + k + tabs.length) % tabs.length, true);
    } else if (e.key === 'Home') selectStage(0, true);
    else if (e.key === 'End') selectStage(tabs.length - 1, true);
  });
});
const current = tabs.findIndex((t) => t.getAttribute('aria-selected') === 'true');
if (current >= 0) selectStage(current);

/* ---------- YouTube videos: load the player only when clicked ---------- */
document.querySelectorAll('.video[data-yt]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const id = encodeURIComponent(btn.dataset.yt);
    const frame = document.createElement('iframe');
    frame.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1`;
    frame.title = btn.getAttribute('aria-label') || 'YouTube video';
    frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    frame.allowFullscreen = true;
    btn.replaceWith(frame);
  });
});

/* ---------- Footer year ---------- */
const yearEl = document.querySelector('[data-year]');
if (yearEl) {
  const y = new Date().getFullYear();
  const start = Number(yearEl.textContent);
  yearEl.textContent = y > start ? `${start}–${y}` : String(start);
}

/* ---------- 3D hero ---------- */
function webglAvailable() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

const canvas = document.querySelector('.stadium');

async function startScene() {
  if (!webglAvailable()) {
    root.classList.add('no-webgl');
    return;
  }
  // Small screens and low-memory devices get the lighter version.
  const lite =
    matchMedia('(max-width: 760px)').matches ||
    (navigator.deviceMemory && navigator.deviceMemory <= 4) ||
    (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4);

  try {
    const { createStadium } = await import('./scene/stadium.js');
    const scene = createStadium(canvas, { lite, reduceMotion: reduceMotion.matches });
    const update = () => scene.setProgress(heroProgress());
    lenis?.on('scroll', update);
    addEventListener('scroll', update, { passive: true });
    update();
    // Only render while the hero is on screen.
    new IntersectionObserver(([e]) => scene.setActive(e.isIntersecting)).observe(hero);
    reduceMotion.addEventListener('change', (e) => scene.setReduceMotion(e.matches));
    scene.onFirstFrame(() => root.classList.add('scene-ready'));
  } catch (err) {
    console.warn('3D hero unavailable, using fallback.', err);
    root.classList.add('no-webgl');
  }
}

// Let the text paint first, then fetch the 3D code when the browser is idle.
(window.requestIdleCallback || ((f) => setTimeout(f, 200)))(startScene, { timeout: 1200 });
