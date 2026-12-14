# Studio website

The official website for our independent game studio. It is a single landing
page with a 3D cricket stadium hero, built with [Vite](https://vite.dev) and
[three.js](https://threejs.org). It builds to plain static files, so it hosts
free on Netlify with no server or database.

## Run it on your computer

You need [Node.js](https://nodejs.org) 20 or newer.

```bash
cd website
npm install
npm run dev      # opens a local preview that reloads as you edit
npm run build    # makes the final site in website/dist
npm run preview  # serves the built site to check it
```

## Updating content (no coding needed)

Almost everything a visitor reads is in **`src/content/site.js`**:

| To change… | Edit… |
|---|---|
| Studio name (once chosen) | `studio.name` — the header, footer, page title and search data all update |
| Contact email | `studio.contactEmail` |
| A game's status, text or features | the entry in `games` |
| Real game artwork | put the image in `public/games/` and set `art.image` (e.g. `'./games/tycoon.jpg'`) and `art.alt` |
| Roblox link when a game is live | `link` on that game |
| Where Cricket Tycoon is in the process | `process.current.stage` |
| Add a published Game Dev Diaries video | add `{ youtubeId, title, date }` to `diaries.videos` |

Rules we keep: never mark a game as released, or list a video, until it is real.
Concept art stays labelled "Concept placeholder, not gameplay" until real art
replaces it.

## Rebranding later

- Colours and fonts are CSS variables at the top of `src/styles/main.css`.
- The three-stumps mark in the header and `public/favicon.svg` are neutral
  placeholders, not a logo. Swap them when the real identity is ready.

## How it is built

```
index.html               page skeleton; <!--slot:…--> markers get filled at build time
vite.config.js           fills the slots from the content file (static HTML = fast + SEO)
src/content/site.js      all the words, games, statuses and links
src/ui/render.js         turns the content into HTML
src/main.js              scrolling, reveal animations, timeline, video embeds, loads the 3D
src/scene/stadium.js     the 3D stadium, built from code (no model files to download)
src/styles/main.css      all styling
netlify.toml             Netlify build settings and caching headers
```

### Performance and accessibility

- Text and layout render first; three.js (~140 kB gzipped) loads afterwards,
  when the browser is idle, and only renders while the hero is on screen.
- Phones and low-memory devices get a lighter scene (fewer seats, no shadows,
  lower resolution).
- `prefers-reduced-motion` turns off smooth scrolling, the camera fly-in, the
  bowled ball and all reveal animations.
- Without WebGL, an illustrated stadium is shown instead.
- Keyboard navigation, skip link, visible focus, and arrow-key support on the
  process timeline.

## Deploying to Netlify

1. In Netlify, choose **Add new site → Import an existing project** and pick this repository.
2. Set **Base directory** to `website`. Netlify reads `netlify.toml` for the rest
   (build command `npm run build`, publish folder `dist`).
