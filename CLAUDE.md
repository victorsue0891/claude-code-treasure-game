# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm install       # Install dependencies
npm run dev       # Start dev server at http://localhost:3000 (auto-opens browser)
npm run build     # Production build (outputs to build/)
```

There are no test, lint, or type-check commands configured.

## Architecture

This is a single-page React + TypeScript game built with Vite and SWC.

**Entry points:**
- `index.html` → `src/main.tsx` → `src/App.tsx`

**`src/App.tsx`** contains all game logic:
- 3 treasure boxes, one randomly assigned the treasure
- State: `boxes` (array with `id`, `isOpen`, `hasTreasure`), `score`, `gameEnded`
- Scoring: treasure = +$100, skeleton = −$50
- Game ends when treasure is found or all boxes are opened
- 3D flip animation on open via `motion` (Framer Motion alternative)
- Audio files (`src/audios/`) are imported but not yet wired to playback

**Auth layer:**
- `src/contexts/AuthContext.tsx` — `AuthProvider` wraps the app; `useAuth()` hook exposes `user`, `isGuest`, `signIn`, `signUp`, `signOut`, `playAsGuest`
- Token + user object stored in `localStorage`; JWT sent as `Authorization: Bearer` header
- `src/lib/api.ts` — thin `fetch` wrapper (`api.get`, `api.post`) that auto-attaches the token
- `src/components/AuthModal.tsx` — sign-in/sign-up UI; game is also playable as guest (no account required)

**UI layer:**
- 50+ Shadcn/Radix UI components in `src/components/ui/` — prefer these over adding new dependencies
- Tailwind CSS for styling; color tokens defined in `src/styles/globals.css` using OKLCH format with light/dark mode support
- Path alias `@` resolves to `src/`
- Radix UI package aliases are configured in `vite.config.ts` to resolve to the correct installed versions

**Assets:**
- Images: `src/assets/` (treasure_closed.png, treasure_opened.png, treasure_opened_skeleton.png, key.png)
- Audio: `src/audios/` (chest_open.mp3, chest_open_with_evil_laugh.mp3)

## Design Guidelines

From `src/guidelines/Guidelines.md`:
- Base font size: 14px
- Use responsive layouts (flexbox/grid); boxes use `grid-cols-1 md:grid-cols-3`
- Keep files small; extract helper functions into separate files when appropriate
- Button variants: Primary, Secondary, Tertiary (use Shadcn `Button` with `variant` prop)
