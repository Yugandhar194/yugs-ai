# Yugs AI

**Your Personal Universal Intelligence** — an intelligent system to think, plan, manage and execute work.

## Project status

The `feat/agentic-launch-experience` branch provides a mission-control workspace and a structured agent response flow. It is an advanced development build, not yet a production-ready autonomous platform.

## Stack

- Next.js App Router + React + TypeScript
- Anthropic TypeScript SDK for server-side Claude requests
- Supabase helpers are present; authentication and persistence are not connected yet
- Vercel is the planned deployment platform

## Local development

1. Use Node.js 20.9 or newer.
2. Install dependencies: `npm install`
3. Copy `.env.example` to `.env.local` if you have not already.
4. Set `ANTHROPIC_API_KEY` in `.env.local`. Optionally set `ANTHROPIC_MODEL` to a model ID enabled for your Anthropic account.
5. Start the app: `npm run dev`
6. Visit [http://localhost:3000](http://localhost:3000).

## Launch and workspace behavior

- A launch screen animates a progress indicator from 0% to 100%, then opens Mission Control.
- The Next.js development indicator is disabled through `devIndicators: false`.
- The home screen is an agent workspace: users submit an objective and receive an intent, execution plan, model response, and structured deliverables when applicable.
- `/api/chat` asks Claude for text/code/data responses and for self-contained SVG deliverables. Code, data and SVG blocks in a response are extracted into downloadable artifacts.
- External tools, live web research, browser control, GitHub actions and autonomous operating-system/file actions are not connected. The app must not be interpreted as having performed those actions.
- Capability labels distinguish available model reasoning from integrations that are not connected.

## Environment variables

See `.env.example`. Keep real secrets in `.env.local` locally and in Vercel Project Settings for deployments. Never commit secret values or expose server-side keys through `NEXT_PUBLIC_*`.

## Current implementation boundaries

- Agent session state is in browser memory and resets on refresh.
- Supabase authentication, database schema, RLS policies and persistent conversation history are not implemented.
- No external tools, live web search, GitHub access, voice, or autonomous task execution are connected.
- The launch progress is a visual initialization sequence, not a measurement of backend readiness.
- Basic request validation is included; production rate limiting, abuse monitoring, approval workflows and end-to-end provider verification remain to be added.
- The model ID must be supported by the user's Anthropic account. Provider availability is confirmed only when a request succeeds.

## Branch workflow

This work is on `feat/agentic-launch-experience`, based on `feat/ai-chat-core`. Neither `main` nor the earlier feature branches are changed.
