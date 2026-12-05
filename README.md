# Yugs AI

**Your Personal Universal Intelligence** — an intelligent system to think, plan, manage and execute work.

## Project status

The `feat/ai-chat-core` branch adds a first Claude-powered, streaming chat experience on top of the application foundation. It is an early development build, not a complete autonomous agent or production-ready service.

## Stack

- Next.js App Router + React + TypeScript
- Anthropic TypeScript SDK for server-side Claude requests
- Supabase helpers are present; authentication and persistence are not connected yet
- Vercel is the planned deployment platform

## Local development

1. Use Node.js 20.9 or newer.
2. Install dependencies: `npm install`
3. Copy `.env.example` to `.env.local` if you have not already.
4. Set `ANTHROPIC_API_KEY` in `.env.local`. Optionally set `ANTHROPIC_MODEL`; it defaults to `claude-sonnet-5`.
5. Start the app: `npm run dev`
6. Visit [http://localhost:3000](http://localhost:3000).

## Chat behavior

- The conversation interface is available immediately when the app opens.
- The exact greeting "Hello, Yugs AI" receives a local welcome response without calling the model.
- Other messages are sent to the server-side `/api/chat` route and streamed from Claude.
- The server supplies the Yugs AI personality and safety instructions; client messages cannot override the system prompt.
- Request validation limits each message to 6,000 characters, the conversation to 20 messages, and total submitted text to 18,000 characters.

## Environment variables

See `.env.example`. Keep real secrets in `.env.local` locally and in Vercel Project Settings for deployments. Never commit secret values or expose server-side keys through `NEXT_PUBLIC_*`.

## Current implementation boundaries

- Chat is currently stateless: conversation history lives in browser memory and resets when the page is refreshed or New conversation is selected.
- Supabase authentication, database schema, RLS policies and persistent conversation history are not implemented.
- No external tools, web search, GitHub access, file analysis, voice, or autonomous task execution are connected.
- Basic request validation is included; production rate limiting, abuse monitoring, automated tests and end-to-end provider verification remain to be added.
- The model name can be overridden with `ANTHROPIC_MODEL`; confirm that the selected model is enabled for your Anthropic account.

## Branch workflow

This work is on `feat/ai-chat-core`, based on `feat/app-foundation`. The `main` branch has not been changed.
