# Galle Trip Money

Mobile-first family trip ledger for Galle, starting 27 Dec 2026. Amounts are in Sri Lankan Rupees (LKR). Data syncs through Supabase so the same trip is live on phone and laptop.

## Stack

- Vite + React + TypeScript + Tailwind CSS
- Supabase Auth, Postgres, and Realtime
- jsPDF + jspdf-autotable
- lucide-react

## Local setup

1. Copy the env file and add your project keys:

```bash
cp .env.example .env
```

```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-or-publishable-key
```

2. In the Supabase SQL editor, run [`supabase/setup.sql`](supabase/setup.sql). This creates the tables if needed, grants Data API access, enables RLS for the four family emails, and adds the tables to Realtime. If `trip_entries` and `trip_settings` already exist, the script still applies grants, policies, and Realtime.

3. Enable the Google provider in Supabase Authentication. Only these four Google accounts can open the app:
   - jethrof936@gmail.com
   - fernandojoshua102@gmail.com
   - chandifernando@gmail.com
   - ajithfkumara@gmail.com

4. Install and run:

```bash
npm install
npm run dev
```

## Vercel deploy

1. Push this repo to GitHub, GitLab, or Bitbucket.
2. Import the project in [Vercel](https://vercel.com/new).
3. Framework preset: **Vite**. Build command: `npm run build`. Output directory: `dist`.
4. Add environment variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
5. Deploy.
6. In Supabase Authentication → URL configuration, set the Site URL to your Vercel domain.

`vercel.json` already rewrites client routes to `index.html`.

## What the app does

- Google login with a persisted session
- Home chart for cash left vs spending, with day and wallet filters
- Shared estimated budget stored in `trip_settings`
- Income and expense entry, edit, and delete
- Date-grouped ledger with search
- Person and category summaries
- PDF export: `Galle-Trip-Report-YYYY-MM-DD.pdf`
