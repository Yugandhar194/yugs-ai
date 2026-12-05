# Yugs AI

**Your Personal Universal Intelligence** — an intelligent system to think, plan, manage and execute work.

## Project status

The `feat/app-foundation` branch introduces the initial Next.js application scaffold, baseline styling, a health endpoint, and Supabase browser/server client helpers. It is not yet a complete AI agent or production-ready application.

## Stack

- Next.js App Router + React + TypeScript
- Supabase for authentication and persistence
- Claude as the planned primary model, with OpenAI and Gemini as future secondary providers
- Vercel for deployment

## Local development

1. Install Node.js 20.9 or newer.
2. Install dependencies: `npm install`
3. Copy `.env.example` to `.env.local`.
4. Fill in the local values in `.env.local`.
5. Start the app: `npm run dev`
6. Visit [http://localhost:3000](http://localhost:3000).
7. Check [http://localhost:3000/api/health](http://localhost:3000/api/health).

## Environment variables

See `.env.example` for the variable names. Keep real secrets in `.env.local` locally and in Vercel Project Settings for deployments. Never commit secret values or expose server-side keys through `NEXT_PUBLIC_*`.

## Current implementation boundaries

- Supabase helpers use the publishable key and are ready for auth integration; database schema, RLS policies and auth flows are not implemented yet.
- The health route verifies that the Next.js server responds; it does not verify external provider connectivity.
- The AI request route and agent execution layer are the next implementation milestone.
- The current home page is only a small foundation placeholder, not the final Yugs AI interface.

## Branch workflow

This work is on `feat/app-foundation`, based on `setup/initial-foundation`. The `main` branch has not been changed.
