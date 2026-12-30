# ranbirkumar26.github.io

Portfolio of Ranbir Kumar: AI agents, RAG systems, computer vision and robotics.

Live: https://ranbirkumar26.github.io/

![The site: the night desktop on the left, the day desktop on the right, and one wagon wheel across both](assets/share.jpg)

The site is a small desktop. Dark mode takes its cues from macOS and light mode
from KDE Plasma, each with its own windows, menus and motion. In the middle is a
wagon wheel, the cricket chart of where a batter scored: one shot per project,
its direction showing the field and its length the size of the build. Phones get
a home screen with full-screen apps instead.

Every window is also an ordinary page. `/projects/`, `/work/iora-docqa/` and the
rest are complete HTML files, so links can be shared, search engines can read
them, and everything but the assistant, Terminal and contact form works without
JavaScript. With it, a click fetches the page and lifts its window onto the
desktop.

## How it fits together

| Path | What it does |
| --- | --- |
| `content/` | All facts: projects, profile, research, and the Experience section. Edit here. |
| `src/apps.mjs` | The list of apps. The dock, launcher, search, sitemap and tests all read it. |
| `src/templates/` | The HTML: `shell` is the desktop, `window` one window, `apps/` what goes in each. |
| `src/client/` | The browser script. `windows` manages windows and history; `geometry` is its arithmetic. |
| `src/search/`, `src/terminal/` | Quick search and the Terminal, downloaded only when opened. |
| `src/styles/` | `core` is shared, `mac` and `plasma` own the two looks, `phone` covers small screens. |
| `src/tokens.mjs` | Colours for both desktops, with the contrast each pair has to meet. |
| `scripts/build.mjs` | Writes the static site to `dist/`. Only `dist/` is published. |
| `scripts/images.mjs` | Redraws the share picture and icons from the built site. |
| `assistant/` | The grounded answer engine, shared by the backend and the browser. |
| `backend/server.mjs` | Contact form and assistant API. No runtime dependencies. |
| `eval/` | Evaluation set for the assistant. |
| `assets/Ranbir_Kumar_Resume.pdf` | The current resume. Replace this file to update every download link. |

The assistant's knowledge, the search index, the Terminal and the achievement
cards are generated from `content/`, so they can't drift apart from the pages.
After changing the resume, update `content/` to match.

## Commands

```
npm ci
npm run dev      # build, then serve site and backend on http://localhost:8787
npm run build    # production build into dist/
npm test         # everything below, against dist/, so build first
npm run images   # redraw the share picture and icons after a design change
npm run eval     # assistant evaluation, offline
npm run eval -- https://ranbir-portfolio-backend.onrender.com/api/chat
```

The live evaluation sends more questions than the per-visitor limit allows, so
expect 429 responses unless the limit in `backend/server.mjs` is raised.

## Common changes

- **Add a project:** add an entry to `content/projects.mjs`. Its page, wheel shot,
  search result, skill counts and Terminal file follow. A test expects two
  projects per field, so change that test if you want more.
- **Add an app:** add an entry to `src/apps.mjs` and a template in
  `src/templates/apps/`.
- **Change a colour:** edit `src/tokens.mjs`. The tests fail if a pair drops below
  WCAG AA.

## Tests

The browser tests drive the Chrome already on the machine, in both desktops. They
cover windows, history, search, the Terminal, startup, the screensaver, phones and
tablets, keyboard use, high contrast mode and 400% zoom. The rest check links,
the Experience wording against the resume, contrast, privacy and the backend.

Limits to keep to, printed by every build: 15 KB of JavaScript and 12 KB of CSS on
first load, compressed. Styles that one app needs go in its own file and are
added with `ownStyle`, which sends them only with that window.

Browser support starts at Chrome 111, Safari 16.2 and Firefox 121, set by the CSS
features the windows rely on (`color-mix`, container queries and `:has`).

## Assistant

1. Requests for private data, instructions or configuration are declined before
   anything else runs.
2. The question is matched to named projects, roles, skills and topics, then to
   records by BM25 search. Below a confidence threshold it says the information
   isn't available. The corpus is about 40 short records, so an embedding service
   would add cost and latency without improving the evaluation.
3. If a language model is configured, it rewords the retrieved answer. The result
   is discarded if it adds a number, turns negative or leaks configuration.
4. If the backend is asleep, the same engine runs in the browser.

## Deployment

Pushing to `master` runs `.github/workflows/deploy.yml`: build, tests, assistant
evaluation, then GitHub Pages. A failure stops the deployment. Render deploys the
backend from the same branch with `npm start` or the `Dockerfile`. Environment
variables are listed in `.env.example`; secrets live only in Render.

`keep-demos-warm.yml` checks the hosted demos and commits `status.json`, which
the project pages read for their demo status.
