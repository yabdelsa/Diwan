# Abu Lamaa — Diwan Translation Workspace
Vercel Version: https://abulamaa.vercel.app/sign-in

A portfolio prototype for an **English–Arabic translation workspace**, developed with **Next.js, TypeScript, Supabase/PostgreSQL, Clerk, and OpenAI API integration**. The workspace combines a segment editor, translation memory, terminology suggestions, and an AI drafting assistant called **Abu Lamaa**.

> **Portfolio / development project, not a production translation system.** The repository contains code and fictional demonstration fixtures, not actual translation jobs, organizational materials, passwords, or operational data. Do not use it for sensitive documents without an independent security and access-control review.

## Project features

- **Translation job dashboard:** search and open jobs and track segment progress.
- **Segment-by-segment editing:** English source, right-to-left Arabic target, editing statuses, comments, and autosave-oriented UI.
- **Abu Lamaa assistant:** a server-side OpenAI API route generates Arabic draft translations with translation-memory and glossary context.
- **Translation memory and terminology:** PostgreSQL/Supabase schema and matching functions support reusable translations and term suggestions.
- **Document workflows:** APIs for importing DOCX/TXT and exporting target-only or bilingual DOCX documents.
- **Authentication integration:** Clerk sign-in/sign-up UI and middleware. Authorization of every API operation and data ownership still requires review before production use.

## Tech stack

- Next.js 14, React 18, TypeScript, Tailwind CSS
- Supabase/PostgreSQL (`pg_trgm` for approximate matching)
- Clerk authentication
- OpenAI Chat Completions API
- DOCX import/export libraries

## Project structure

```text
app/                 Pages and API routes
components/          Translation editor and workspace UI
lib/                 Prompts, models, database queries, helpers
supabase/            Schema and database search functions
.env.local.example   Environment variable names, no credentials
```

## Getting started (development)

1. Install dependencies: `npm install`
2. Copy `.env.local.example` to `.env.local`, then provide your own development credentials.
3. Configure Supabase schema/functions and Clerk for the environment. Depending on the database version, the schema may need adjustments to support per-user document ownership.
4. Run `npm run dev` and open `http://localhost:3000`.

**Note:** The current application expects configured backend services. The fictional `lib/mock-data.ts` demonstrates the data structure but is not automatically loaded as live backend content.

## Privacy and limitations

- All sample document names, job IDs, translations, and translation-memory examples in this public copy are **fictional**.
- Do not commit `.env.local` or API tokens. API keys must remain server-side.
- The imported archive's original Git history, deployment metadata, local environment file, build dependencies, and work-related seed data are intentionally excluded.
- The code is shared as a **development prototype**. Before any production use, review API authorization, database row-level security, data isolation, error handling, and DOCX fidelity.
- AI drafts require review by a human translator.

## Attribution

Independent portfolio project. No affiliation with or endorsement by any institution is implied.
