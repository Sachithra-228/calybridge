# CalyBridge

CalyBridge by Sandbox: a career transition platform that helps people find their next direction, with clear career paths, evidence from their own experience, and support along the way.

This repository currently holds the public site. Product features will be added step by step.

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

## Mail

The letter at the end of About and the Register form are emailed to Sandbox over SMTP. Copy `.env.example` to `.env.local` and fill it in. On the live site, add the same values to the host's environment settings.

Without these settings, `npm run dev` shows the full animation and says that nothing was sent. A production build tells the visitor that it could not be sent.

## Where things are

- `src/app/page.tsx`: home page. Each other page has its own folder in `src/app/`.
- `src/lib.ts`: menu items and contact email
- `src/app/globals.css`: colours and layout
- `src/components/intro.tsx`, `src/app/loader.css`: opening animation. It plays once per browser session, then the logo moves into the header.
- `src/components/loader.tsx`: the same animation as a looping loading screen, for later features
- `src/components/landscape.tsx`: the viaduct scene behind the home headline
- `src/components/journey.tsx`: the scroll story from a CV to a filled place, with an invented person
- `src/components/crossing.tsx`: the bridge that builds as you scroll
- `src/components/world.tsx`, `public/world.json`: the globe that becomes the logo. Map shapes come from Natural Earth (public domain).
- `src/components/divider.tsx`: curved section edges
- `src/components/choices.tsx`: the three opening panels
- `src/components/closing.tsx`, `footer.tsx`: the arch that opens into the footer
- `src/components/motion.tsx`: scroll helpers. Motion turns off for visitors who ask for reduced motion.
- `src/components/walk.tsx`: the five steps as a walk along a viaduct (How it works)
- `src/components/way.tsx`, `example.ts`: the Direct, Transfer and Bridge scene (an invented person)
- `src/components/keepsake.tsx`, `glass.tsx`: the leaving box and the frosted report on For companies
- `src/components/vows.tsx`: the four promises, each with something to try
- `src/components/name.tsx`, `sand.tsx`: how the name came about, and the sand garden on About
- `src/components/letter.tsx`, `voice.tsx`: the letter that leaves as a paper plane, and the phone line, at the end of About
- `src/components/join.tsx`: the Register form above its bridge
- `src/app/admin/`, `src/components/desk.tsx`, `desk-data.ts`: admin preview with invented people. Nothing is saved, and there is no sign-in yet: add it before any real data.
- `src/app/api/post/route.ts`: emails letters and registrations to Sandbox. Nothing is stored.
- `public/brand/`: logo files

## Colours

| Name | Hex |
|---|---|
| Blue | `#3368A0` |
| Mint | `#C8DFDB` |
| Cream | `#F2EFE7` |
| Ink | `#1F2A35` |
