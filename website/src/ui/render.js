/**
 * Turns the content in src/content/site.js into HTML.
 *
 * These are plain functions that return strings. They run at BUILD time
 * (see vite.config.js), so the finished index.html already contains all the
 * text. That is good for search engines, and the page reads instantly even
 * before any JavaScript or 3D loads.
 */
import * as c from '../content/site.js';

// Escape text so content can never break the page's HTML.
const esc = (s = '') =>
  String(s).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);

const ext = (href) => (/^https?:/.test(href) ? ' target="_blank" rel="noopener"' : '');
const brandName = () => c.studio.name || c.studio.placeholderLabel;

/* ---------- Concept placeholders (drawn, never presented as gameplay) ---------- */

const art = {
  // Tycoon: a ground that grows ring by ring, from a single pitch to a stadium.
  tycoon: `
    <svg viewBox="0 0 400 260" aria-hidden="true">
      <g fill="none" stroke-width="2">
        <ellipse cx="200" cy="140" rx="180" ry="96" class="a-ring a-r4"/>
        <ellipse cx="200" cy="140" rx="150" ry="80" class="a-ring a-r3"/>
        <ellipse cx="200" cy="140" rx="118" ry="62" class="a-ring a-r2"/>
      </g>
      <ellipse cx="200" cy="140" rx="92" ry="48" class="a-grass"/>
      <rect x="192" y="112" width="16" height="56" rx="2" class="a-pitch"/>
      <g class="a-build">
        <rect x="58" y="70" width="36" height="22" rx="2"/><rect x="306" y="70" width="36" height="22" rx="2"/>
        <rect x="40" y="168" width="44" height="26" rx="2"/><rect x="316" y="168" width="44" height="26" rx="2"/>
      </g>
      <g class="a-light"><path d="M34 40v60M366 40v60M200 20v20"/><circle cx="34" cy="38" r="5"/><circle cx="366" cy="38" r="5"/></g>
    </svg>`,
  // Simulator: a ball's flight path from bowler to bat.
  simulator: `
    <svg viewBox="0 0 400 260" aria-hidden="true">
      <path d="M40 210 C140 60 250 70 300 190" class="a-path"/>
      <path d="M300 190 C330 120 360 80 390 40" class="a-path a-path2"/>
      <circle cx="300" cy="190" r="9" class="a-ball"/>
      <g class="a-stumps"><rect x="318" y="160" width="4" height="56"/><rect x="326" y="160" width="4" height="56"/><rect x="334" y="160" width="4" height="56"/></g>
      <line x1="20" y1="222" x2="380" y2="222" class="a-crease"/>
    </svg>`,
  // Career: a rising staircase of levels.
  career: `
    <svg viewBox="0 0 400 260" aria-hidden="true">
      <g class="a-steps">
        <rect x="40" y="190" width="60" height="40"/><rect x="110" y="160" width="60" height="70"/>
        <rect x="180" y="125" width="60" height="105"/><rect x="250" y="85" width="60" height="145"/>
        <rect x="320" y="40" width="50" height="190"/>
      </g>
      <circle cx="345" cy="26" r="8" class="a-ball"/>
    </svg>`,
};

function gameArt(game) {
  if (game.art?.image) {
    return `<img src="${esc(game.art.image)}" alt="${esc(game.art.alt)}" loading="lazy" decoding="async">`;
  }
  return `${art[game.theme] || ''}<span class="art-tag">Concept placeholder, not gameplay</span>`;
}

/* ---------- Sections ---------- */

export function header() {
  return `
  <a class="brand" href="#top" aria-label="${esc(brandName())}, back to top">
    <span class="mark" aria-hidden="true"><i></i><i></i><i></i></span>
    <span class="brand-text">${esc(brandName())}</span>
  </a>
  <button class="menu-btn" type="button" aria-expanded="false" aria-controls="main-nav"><span class="sr">Menu</span><i aria-hidden="true"></i></button>
  <nav class="nav" id="main-nav" aria-label="Main">
    <a href="#about">About</a><a href="#games">Games</a><a href="#process">Development</a><a href="#diaries">Diaries</a><a href="#vision">Vision</a>
  </nav>`;
}

export function heroCopy() {
  const h = c.hero;
  return `
    <p class="kicker">${esc(c.studio.placeholderLabel)} · First game in development</p>
    <h1 id="hero-title">${h.headline.map((l) => `<span class="line"><span>${esc(l)}</span></span>`).join('')}</h1>
    <p class="lede">${esc(h.text)}</p>
    <div class="ctas">
      <a class="btn btn-primary" href="${esc(h.primaryCta.href)}">${esc(h.primaryCta.label)}</a>
      <a class="btn btn-ghost" href="${esc(h.secondaryCta.href)}">${esc(h.secondaryCta.label)}</a>
    </div>`;
}

// Appears as the camera reaches the pitch. Decorative: the same facts are in the Games section.
export function heroCaption() {
  const g = c.games.find((x) => x.featured) || c.games[0];
  return `<p class="cap-k">Our first game</p><p class="cap-t">${esc(g.title)}</p><p class="cap-s">${esc(c.statusLabels[g.status])} for ${esc(g.platform)}</p>`;
}

export function about() {
  const a = c.about;
  return `
  <div class="wrap about-grid">
    <h2 class="reveal">${esc(a.title)}</h2>
    <div class="about-copy">
      ${a.paragraphs.map((p) => `<p class="reveal">${esc(p)}</p>`).join('')}
    </div>
    <ul class="principles">
      ${a.principles.map((p, i) => `<li class="reveal" style="--d:${i * 80}ms"><h3>${esc(p.title)}</h3><p>${esc(p.text)}</p></li>`).join('')}
    </ul>
  </div>`;
}

function statusPill(s) {
  return `<span class="status status-${esc(s)}">${esc(c.statusLabels[s] || s)}</span>`;
}

function gameDetails(g) {
  return `
    <details class="game-more">
      <summary>Full details<span aria-hidden="true"></span></summary>
      <div class="game-more-body">
        <h4>Planned features</h4>
        <ul class="feat">${g.features.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>
        <h4>Where it stands</h4>
        <p>${esc(g.currentFocus)}</p>
        ${g.link ? `<a class="btn btn-primary" href="${esc(g.link)}"${ext(g.link)}>Play on ${esc(g.platform)}</a>` : ''}
      </div>
    </details>`;
}

export function games() {
  const [featured, ...rest] = [...c.games].sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
  return `
  <div class="wrap">
    <div class="sec-head">
      <h2 class="reveal">Our games</h2>
      <p class="reveal">Three separate cricket games, built one at a time. The first is in development now.</p>
    </div>

    <article class="game game-featured theme-${esc(featured.theme)} reveal" id="${esc(featured.id)}">
      <div class="game-art">${gameArt(featured)}</div>
      <div class="game-body">
        <div class="meta">${statusPill(featured.status)}<span class="platform">${esc(featured.platform)}</span><span class="order">Game one</span></div>
        <h3>${esc(featured.title)}</h3>
        <p class="tagline">${esc(featured.tagline)}</p>
        <p>${esc(featured.summary)}</p>
        ${gameDetails(featured)}
      </div>
    </article>

    <div class="game-row">
      ${rest
        .map(
          (g, i) => `
      <article class="game theme-${esc(g.theme)} reveal" id="${esc(g.id)}" style="--d:${i * 100}ms">
        <div class="game-art">${gameArt(g)}</div>
        <div class="game-body">
          <div class="meta">${statusPill(g.status)}<span class="platform">${esc(g.platform)}</span><span class="order">Game ${i === 0 ? 'two' : 'three'}</span></div>
          <h3>${esc(g.title)}</h3>
          <p class="tagline">${esc(g.tagline)}</p>
          <p>${esc(g.summary)}</p>
          ${gameDetails(g)}
        </div>
      </article>`,
        )
        .join('')}
    </div>
  </div>`;
}

export function process() {
  const p = c.process;
  const cur = p.stages.findIndex((s) => s.id === p.current.stage);
  return `
  <div class="wrap">
    <div class="sec-head">
      <h2 class="reveal">${esc(p.title)}</h2>
      <p class="reveal">${esc(p.intro)}</p>
    </div>
    <div class="timeline reveal" style="--cur:${cur};--n:${p.stages.length}">
      <div class="tl-track" aria-hidden="true"><div class="tl-fill"></div></div>
      <ol class="tl-stages" role="tablist" aria-label="Development stages">
        ${p.stages
          .map(
            (s, i) => `
        <li class="${i < cur ? 'done' : i === cur ? 'current' : ''}">
          <button role="tab" id="tab-${esc(s.id)}" aria-controls="stage-panel" aria-selected="${i === cur}" tabindex="${i === cur ? 0 : -1}" data-i="${i}">
            <span class="dot" aria-hidden="true"></span><span class="tl-name">${esc(s.name)}</span>
          </button>
        </li>`,
          )
          .join('')}
      </ol>
      <div class="tl-panel" id="stage-panel" role="tabpanel" aria-live="polite">
        ${p.stages
          .map(
            (s, i) => `
        <div class="tl-copy" data-i="${i}" ${i === cur ? '' : 'hidden'}>
          <h3>${esc(s.name)}</h3>
          <p>${esc(s.text)}</p>
          ${i === cur ? `<p class="tl-here"><span class="pulse" aria-hidden="true"></span>${esc(p.current.game)} is here. ${esc(p.current.note)}</p>` : ''}
        </div>`,
          )
          .join('')}
      </div>
    </div>
  </div>`;
}

export function diaries() {
  const d = c.diaries;
  const vids = d.videos.length
    ? `<div class="videos">${d.videos
        .map(
          (v) => `
        <button class="video" data-yt="${esc(v.youtubeId)}" aria-label="Play: ${esc(v.title)}">
          <img src="https://i.ytimg.com/vi/${esc(v.youtubeId)}/hqdefault.jpg" alt="" loading="lazy" decoding="async">
          <span class="video-meta"><strong>${esc(v.title)}</strong>${v.date ? `<time datetime="${esc(v.date)}">${esc(v.date)}</time>` : ''}</span>
        </button>`,
        )
        .join('')}</div>`
    : `<div class="no-videos">
        <p><strong>First episodes are on the way.</strong> Subscribe to The Enlit to catch the series from episode one. New videos will appear here as they are published.</p>
      </div>`;
  return `
  <div class="wrap diaries-grid">
    <div class="diaries-copy">
      <p class="kicker reveal">A series by ${esc(d.channelName)}</p>
      <h2 class="reveal">${esc(d.title)}</h2>
      <p class="reveal">${esc(d.text)}</p>
      <ul class="topics reveal">${d.topics.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
      <a class="btn btn-primary reveal" href="${esc(d.channelUrl)}" target="_blank" rel="noopener">Watch on YouTube</a>
    </div>
    <div class="diaries-media reveal">${vids}</div>
  </div>`;
}

export function vision() {
  const v = c.vision;
  return `
  <div class="wrap">
    <div class="sec-head">
      <h2 class="reveal">${esc(v.title)}</h2>
      <p class="reveal">${esc(v.intro)}</p>
    </div>
    <ol class="road">
      ${v.phases
        .map(
          (ph, i) => `
      <li class="reveal ${i === 0 ? 'is-now' : ''}" style="--d:${i * 120}ms">
        <h3>${esc(ph.when)}</h3>
        <ul>${ph.items.map((it) => `<li>${esc(it)}</li>`).join('')}</ul>
      </li>`,
        )
        .join('')}
    </ol>
  </div>`;
}

export function footer() {
  const email = c.studio.contactEmail;
  const contact = email
    ? `<a href="mailto:${esc(email)}">${esc(email)}</a>`
    : `<span>Contact details coming soon</span>`;
  return `
  <div class="wrap foot">
    <div class="foot-brand">
      <span class="mark" aria-hidden="true"><i></i><i></i><i></i></span>
      <p>${esc(brandName())}<br><span class="muted">Original games, starting on Roblox.</span></p>
    </div>
    <nav class="foot-links" aria-label="Footer">
      ${c.footerLinks.map((l) => `<a href="${esc(l.href)}"${ext(l.href)}>${esc(l.label)}</a>`).join('')}
    </nav>
    <div class="foot-contact"><h2>Contact</h2>${contact}</div>
    <p class="copy">© <span data-year>${c.studio.foundedYear}</span> ${esc(c.studio.name || 'Independent game studio')}. All rights reserved. Roblox is a trademark of Roblox Corporation; we are not affiliated with or endorsed by Roblox.</p>
  </div>`;
}

export function meta() {
  const title = c.studio.name ? `${c.studio.name} — Independent game studio` : c.studio.seoTitle;
  return { title: esc(title), description: esc(c.studio.description) };
}

export function jsonLd() {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: brandName(),
    description: c.studio.description,
    sameAs: [c.diaries.channelUrl],
  };
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
