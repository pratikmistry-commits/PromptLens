# PromptLens

PromptLens is a Next.js app for analyzing and optimizing prompts with token heatmaps, cost estimates, and prompt rewrites.

## Features

- Prompt analysis with token count + token heatmap
- Cost estimation across supported models
- Prompt rewrite optimization via OpenAI
- Prompt diff view (original vs optimized)
- Supabase-backed auth and synced dashboard history
- Dark UI with responsive header/navigation

## Tech Stack

- Next.js (App Router) + TypeScript
- Tailwind CSS + reusable UI primitives
- Supabase Auth + Postgres
- OpenAI API (`gpt-4o-mini`) for prompt optimization
- `js-tiktoken` for tokenization

## Requirements

- Node.js 18+
- npm
- Supabase project
- OpenAI API key

## Local Setup

1. Install dependencies:

```bash
npm install
```

2. Create `.env.local` in the project root:

```env
OPENAI_API_KEY=your_openai_key
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

3. In Supabase SQL editor, run:

- [`supabase/schema.sql`](./supabase/schema.sql)

4. Start the dev server:

```bash
npm run dev
```

## Scripts

- `npm run dev` - start local dev server
- `npm run build` - production build
- `npm run start` - run production server
- `npm run lint` - lint checks
- `npm run typecheck` - TypeScript checks

## Routes

- `/` Main prompt analyzer workspace
- `/dashboard` User analytics + synced prompt history
- `/analyze` Redirects to `/`
- `/auth/callback` Supabase auth callback

## API Endpoints

- `POST /api/tokenize`
- `POST /api/cost-estimate`
- `POST /api/optimize`
- `POST /api/save-prompt`

## Auth Notes

- Email/password authentication is enabled.
- "Continue with Google" is removed from the UI.
- Analysis works without login, but cloud sync to dashboard requires login.
