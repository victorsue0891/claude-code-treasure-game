Deploy this project to Vercel and return the live URL.

Follow these steps carefully:

## Step 1 — Check Vercel CLI

Run `vercel --version` to check if the Vercel CLI is installed.
- If not found, install it globally: `npm install -g vercel`

## Step 2 — Check login status

Run `vercel whoami`.
- If not logged in, run `vercel login` and wait for the user to complete authentication in the browser.

## Step 3 — Create or update `vercel.json`

This project has a Vite frontend (builds to `build/`) and an Express backend (`server/index.js`).
Vercel needs a config file to handle both.

Write the following to `vercel.json` at the project root (overwrite if it already exists):

```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "build",
  "rewrites": [
    { "source": "/api/(.*)", "destination": "/api/$1" }
  ]
}
```

Also create `api/index.js` at the project root to expose the Express app as a Vercel serverless function:

```js
import app from '../server/index.js';
export default app;
```

**Important:** Check `server/index.js` — if it calls `app.listen(...)`, wrap that call in a guard so it only runs when not on Vercel:

```js
if (process.env.VERCEL !== '1') {
  app.listen(3001, () => console.log('Server running on port 3001'));
}
export default app;
```

Make only the minimum changes needed: add the `export default app` and guard the `listen` call. Do not restructure the server file.

**SQLite note:** Vercel's serverless environment has an ephemeral filesystem — the `database.sqlite` file will reset on each cold start. Warn the user about this limitation after deployment.

## Step 4 — Build the project

Run `npm run build` and confirm it succeeds. Fix any build errors before proceeding.

## Step 5 — Deploy to Vercel

Run:
```
vercel --prod --yes
```

Capture the output. The production URL will appear on a line starting with `Production:` or similar (e.g., `https://your-project.vercel.app`).

## Step 6 — Report results

Tell the user:
1. The live production URL (make it a clickable link)
2. A brief note that the SQLite database resets on Vercel cold starts — for persistent data, a hosted database (e.g., Turso, PlanetScale, Supabase) would be needed
3. Any errors encountered and how they were resolved
