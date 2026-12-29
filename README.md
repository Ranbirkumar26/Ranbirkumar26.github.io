# ranbirkumar26.github.io

Portfolio of Ranbir Kumar: AI agents, RAG systems, computer vision and robotics.

Live: https://ranbirkumar26.github.io/

## How it fits together

| Path | What it does |
| --- | --- |
| `content/` | All facts: projects, profile, research, and the Experience section. Edit here. |
| `src/` | Page templates, styles, colour tokens, browser script, fonts. |
| `scripts/build.mjs` | Writes the static site to `dist/`. Only `dist/` is published. |
| `assistant/` | The grounded answer engine, shared by the backend and the browser. |
| `backend/server.mjs` | Contact form and assistant API. No runtime dependencies. |
| `eval/` | Evaluation set for the assistant. |
| `assets/Ranbir_Kumar_Resume.pdf` | The current resume. Replace this file to update every download link. |

The assistant's knowledge is generated from `content/`, so the site and its
answers can't drift apart. After changing the resume, update `content/` to match.

## Commands

```
npm ci
npm run dev      # build, then serve site and backend on http://localhost:8787
npm run build    # production build into dist/
npm test         # links, Experience wording, contrast, privacy, backend
npm run eval     # assistant evaluation, offline
npm run eval -- https://ranbir-portfolio-backend.onrender.com/api/chat
```

The live evaluation sends more questions than the per-visitor limit allows, so
expect 429 responses unless the limit in `backend/server.mjs` is raised.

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
