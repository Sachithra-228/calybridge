# Calybridge

Calybridge by Sandbox: a career transition platform that helps people find their next direction, with clear career paths, evidence from their own experience, and support along the way.

This repository currently holds the landing page. Product features will be added step by step.

## Run it

Needs Node.js 20.9 or newer.

```
npm install
npm run dev
```

Open http://localhost:3000.

| Command | What it does |
|---|---|
| `npm run typecheck` | Checks types |
| `npm run build` | Production build |
| `npm start` | Serves the production build |

## Where things are

- `src/app/page.tsx`: landing page content
- `src/app/globals.css`: colours and layout
- `src/components/loader.tsx`, `src/app/loader.css`: loading screen. It plays once per browser session.
- `src/components/directions.tsx`: the Direct, Transfer and Bridge example (an invented person)
- `public/brand/`: logo files

## Colours

| Name | Hex |
|---|---|
| Blue | `#3368A0` |
| Mint | `#C8DFDB` |
| Cream | `#F2EFE7` |
| Ink | `#1F2A35` |
