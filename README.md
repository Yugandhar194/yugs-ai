# Yugs AI

**Your Personal Universal Intelligence**

Yugs AI is being developed as a multi-model, tool-using AI agent platform for personal, developer, business, and research workflows.

## Product principles

- Plan before executing multi-step tasks.
- Use tools for deterministic work instead of asking an LLM to invent results.
- Ground factual answers in retrieved evidence and show sources.
- Enforce permissions, budgets, timeouts, and approval gates.
- Persist task state and execution history.
- Make failures visible, recoverable, and testable.
- Keep provider integrations replaceable.

## Planned architecture

- **Web application:** Next.js + TypeScript
- **UI:** Tailwind CSS + accessible component primitives
- **AI orchestration:** Vercel AI SDK / AI Gateway, with Claude as the preferred reasoning provider and OpenAI + Gemini as additional providers
- **Authentication and data:** Supabase Auth + PostgreSQL
- **File storage:** Supabase Storage
- **Retrieval:** PostgreSQL + pgvector
- **Deployment:** Vercel
- **Observability:** structured application logs, with Langfuse as an optional tracing layer

The architecture will evolve as features are implemented and evaluated. A provider or feature is not considered complete until it has been integrated and tested.

## Local environment

1. Install a current Node.js LTS release.
2. Install dependencies after the application scaffold is added.
3. Copy the environment template:

   ```bash
   cp .env.example .env.local
   ```

   On Windows PowerShell:

   ```powershell
   Copy-Item .env.example .env.local
   ```

4. Add credentials to `.env.local`. Do not commit this file.
5. Start the development server using the project scripts documented once the app scaffold is in place.

## Environment variables

See [`.env.example`](./.env.example) for the variable names. Obtain credentials from the official dashboards:

- Supabase: https://supabase.com/dashboard
- Vercel AI Gateway: https://vercel.com/ai-gateway
- Anthropic: https://console.anthropic.com/
- OpenAI: https://platform.openai.com/api-keys
- Google AI Studio: https://aistudio.google.com/app/apikey
- Vercel: https://vercel.com/dashboard

Google sign-in will be configured through Supabase Auth. The Google OAuth client credentials belong in the Supabase provider configuration; they should not be exposed in browser code.

## Security

- Never commit `.env.local`, API keys, service-role keys, OAuth secrets, or refresh tokens.
- Only use the Supabase publishable/anon key in browser code with Row Level Security correctly configured.
- Keep the Supabase service-role key server-side only.
- Validate file type, size, ownership, and content before processing.
- Treat uploaded documents and retrieved text as untrusted input.
- Require explicit approval for sensitive external actions.

## Delivery status

This repository currently contains the project foundation only. Features will be marked complete only after implementation and verification.
