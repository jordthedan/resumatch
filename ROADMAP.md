# Roadmap: multi-user / accounts

The current version is single-device: resume, saved jobs, and (if you turn it on) your API key
all live in your browser's `localStorage`. That's fine solo, but doesn't sync across devices or
support multiple people. Planned next phase:

## Phase 2 — accounts + shared backend

- **Backend**: Supabase (Postgres + Auth + Row Level Security), same pattern as other projects —
  cheap, fast to stand up, no separate server to run.
- **Auth**: email/password or magic link sign-in via Supabase Auth.
- **Tables**:
  - `resumes` (user_id, text, file_name, updated_at)
  - `saved_jobs` (user_id, job_id, title, company, url, score, status, created_at)
  - `search_cache` (optional — cache fetched listings server-side to cut down on repeat API calls)
- **Migration**: on first login after the backend ships, read any existing `localStorage` data and
  offer to import it into the new account.
- **AI key handling**: once there's a backend, API calls should go through a server-side function
  (Supabase Edge Function) instead of the browser calling Anthropic directly — keeps the key off
  the client and lets one account-level key cover a team instead of everyone pasting their own.

## Phase 3 — nice-to-haves (not scheduled)

- More job sources (Greenhouse/Lever public boards per-company, Adzuna with a free API key, USAJobs).
- Saved searches that re-run automatically and notify on new high-score matches.
- Resume-to-job gap analysis across all saved jobs at once ("skills you're missing most often").
- Shared/team view: a hiring-adjacent use case where multiple people track the same pipeline.
