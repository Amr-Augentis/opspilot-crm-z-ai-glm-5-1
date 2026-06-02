# OpsPilot CRM - Agent Instructions

## App Root
This app root is `./workspace/frontend`. All development happens in this directory.

## Preservation Rules
- Preserve the product shell, routes, components, and copy unless changes are required for data wiring or build repair.
- Do not replace the existing app with a generic scaffold. Extend and repair.

## Supabase Client Configuration
- Client code may only use `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`.
- `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_SECRET_KEY`, `SUPABASE_DB_URL`, `SUPABASE_ACCESS_TOKEN`, and `SANDBOX_BROKER_TOKEN` are **forbidden** in browser code.
- If Supabase env vars are unavailable, the app must run in demo mode with local sample data.

## Build
- `npm run build` must pass without errors.
- Dev server: `npm run dev` (Vite on 0.0.0.0:3001)

## Stack
- Vite + React + TypeScript + Tailwind CSS + Supabase
- No Next.js, Remix, Astro, CRA, Vue, Svelte, Angular
- No backend servers, no Express, no FastAPI, no Flask
- No Prisma, no raw pg drivers, no charting libraries
