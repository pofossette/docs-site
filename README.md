# docs-site

Personal interactive technical documentation and study notes site built with **Astro + Starlight + React + Cytoscape.js**.

Each section under `src/content/docs/<section>/` is configured in `courses.mjs` and built into its own isolated static sub-path (`dist/<section>/`) with an independent sidebar and search index.

## Local Development

```bash
pnpm install --frozen-lockfile
pnpm dev:compiler   # preview /compiler/
pnpm dev:se-req     # preview /se-req/
pnpm dev:ai-intro   # preview /ai-intro/
pnpm build          # build all isolated sub-sites into dist/
pnpm preview        # preview merged dist/ locally
```

## Quiz cloud sync

Quiz progress remains available offline in `localStorage`. Optional Supabase Auth adds per-user cloud synchronization without a separate backend. Existing v1 browser records are copied into the anonymous v2 store, then merged into the first signed-in user; the original v1 entries remain as an untouched backup.

1. Copy `.env.example` to `.env.local` and set the project URL and publishable key. Never expose a Supabase secret key in frontend code.
2. Run `supabase/migrations/20261130000000_create_quiz_progress.sql` in the Supabase SQL Editor, or link the project with the Supabase CLI and run `supabase db push`. For the `ai-intro` course to sync progress to an existing database, also apply `supabase/migrations/20261225000000_allow_ai_intro_quiz_progress.sql` (included in `supabase db push`).
3. In Supabase Authentication, enable Email. If email confirmation is enabled, add the local and production quiz page URLs to Authentication → URL Configuration → Redirect URLs.
4. For GitHub Actions deployment, set repository variables `PUBLIC_SUPABASE_URL` and `PUBLIC_SUPABASE_PUBLISHABLE_KEY`. The build workflow passes them to Astro.

The RLS policy test is available at `supabase/tests/quiz_progress_rls_test.sql` and can be run with `supabase test db` in a linked local Supabase environment.

## Deployment

Deployed manually to Cloudflare Pages via GitHub Actions (`workflow_dispatch`).
