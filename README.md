# JobMatch

Upload your resume, auto-fetch job listings from public job boards, and see how well each one
matches you.

## How it works

- **Resume tab** — upload a PDF/txt resume or paste the text. It's parsed in your browser and
  stored in `localStorage` only; nothing is sent to a server.
- **Search tab** — pulls live listings from free, keyless public APIs:
  [Remotive](https://remotive.com/api-documentation), [Arbeitnow](https://www.arbeitnow.com/api/job-board-api),
  and [The Muse](https://www.themuse.com/developers/api/v2). Every job gets a free **keyword match
  score** (0–100%) computed by comparing significant words in your resume against the job
  description — no API key needed.
- Optionally, turn on **AI scoring** in Settings and paste your own Anthropic API key to get an
  LLM-generated score, summary, strengths, and gaps per job. The key is stored only in your
  browser and used only for direct calls to `api.anthropic.com`.
- **Tracker tab** — save jobs you like and move them through statuses: interested → applied →
  interview → offer / rejected.

## Running it

```bash
npm install
npm run dev
```

## Roadmap

See [ROADMAP.md](./ROADMAP.md) for the planned move to a real multi-user backend (accounts,
cross-device sync).
