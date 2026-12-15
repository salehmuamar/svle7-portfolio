# Portfolio — Saleh Muamar

A single-page, dependency-free developer portfolio. Dark UI with a neon-aurora
palette, hand-built motion, and zero build step.

**Live:** https://svle7.dev/ (custom domain) — GitHub Pages ready (`CNAME` included).

**Preview locally:** open `index.html` in a browser, or serve the folder:

```bash
cd D:\Portfolio
python -m http.server 8099
# → http://localhost:8099
```

---

## What's inside

```
Portfolio/
├─ index.html              # all content lives here (semantic, no JS needed to read it)
├─ assets/
│  ├─ css/style.css        # tokens + layout + components (~1 file, documented sections)
│  ├─ js/main.js           # progressive enhancements only
│  └─ img/                 # real Taskly screenshots (dashboard, Kanban, calendar)
└─ README.md
```

### Sections & real content

| Section | Content |
|---|---|
| Hero | name, animated role, "Open to work · Remote", authentic `server.ts` Socket.io snippet, stats (1 product, 4 views, 2 languages) |
| Work | **Taskly** flagship case study with three real screenshots, plus four "inside the build" cards |
| Stack | Backend & data (Next.js, Prisma, Postgres), Frontend (React 19, Tailwind 4), Real-time (Socket.io), Delivery & quality (Vitest, Playwright) |
| Process | Schema first → typed contracts → live, then tested |
| About | bio, schema-first / validate-at-the-boundary principles, live UTC clock |
| Contact | email (`salehmuammr30@gmail.com`), GitHub profile, Taskly source |

### Features

| Area | Detail |
|---|---|
| Hero | aurora blobs + perspective grid, animated gradient name, rotating role, code panel with 3D tilt, floating chips |
| Navigation | sticky blurred header, scroll progress bar, sliding active-section pill, full-screen mobile menu |
| Command palette | `Ctrl/⌘ + K` or `/` — filter, arrow-key navigation, focus trap, `Esc` to close |
| Work | full-width case study with a screenshot switcher and CSS capability cards |
| Stack | mixed-width bento grid with CSS-only graphics |
| Extras | pointer spotlight, magnetic buttons, scroll reveals, counters, live UTC clock, copy-email toast |
| A11y | skip link, real focus rings, `aria-pressed`/`aria-expanded`/`aria-activedescendant`, inert background for modals, `prefers-reduced-motion`, AA contrast |
| Perf | no framework, no icon font, three optimized JPEGs, `font-display: swap` |

---

## Editing content

Everything is plain HTML — search for the text and replace it.

| What | Where in `index.html` |
|---|---|
| Name / title / meta | `<title>`, `<meta name="description">`, `<h1 class="hero-title">`, JSON-LD block |
| Email | `salehmuammr30@gmail.com` (hero CTA, contact panel, footer, mobile menu, `main.js` palette) |
| GitHub | `https://github.com/salehmuamar` |
| Project | `<article class="proj proj-featured">` — screenshots live in `.shot-frame`, switcher buttons carry `data-shot="0|1|2"` |
| Screenshots | `assets/img/taskly-dashboard.jpg` (1200×586), `taskly-board.jpg`, `taskly-calendar.jpg` |
| Capability cards | `.work-facets` — copy a `.facet` block to add one |
| Process steps | `<ol class="timeline">` items |
| Principles / about | `.about-copy` and `.principles` |
| Tech marquee | `.marquee-track` — the list is duplicated on purpose for the seamless loop; keep both halves identical |

Then in `assets/js/main.js`, update the `commands` array (email, project and social URLs used by the palette).

### Design tokens

`assets/css/style.css`, section 1: colours (`--violet`, `--cyan`, `--lime`), radii,
fonts and easing. Change `--grad` to re-skin every gradient at once.

---

## Before you publish

- [ ] Add `og.png` (1200×630) and restore the `og:image` / `twitter:image` tags
- [ ] Add `canonical`, `og:url` and the JSON-LD `url` once the domain is known
- [ ] Optional: add `app.taskly` demo link when the app is deployed publicly
- [ ] Bump the `?v=` query on the CSS/JS links when you deploy changes

## Deploy

Static hosting only — no build step:

- **Netlify / Vercel:** drag the folder, or connect the repo (publish dir = `/`)
- **GitHub Pages:** push, then *Settings → Pages → Deploy from branch*
- **Cloudflare Pages:** direct upload

## Notes

- Fonts load from Google Fonts (`Space Grotesk`, `Inter`, `JetBrains Mono`) with system fallbacks, so the layout holds up offline.
- All motion is disabled under `prefers-reduced-motion: reduce`.
- No analytics, cookies or third-party scripts.
