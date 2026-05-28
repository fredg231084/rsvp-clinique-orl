# RSVP — Ouverture officielle Clinique ORL de Montréal

## Setup in 4 steps

### 1. Install dependencies
```bash
npm install
```

### 2. Supabase
1. Go to https://supabase.com → New project
2. Copy your project URL and keys from Settings > API
3. Paste them into `.env.local`
4. Go to SQL Editor → New Query → paste the content of `supabase/migrations/001_init.sql` → Run
5. **Replace the seed names** in the SQL with your real guest list before running

### 3. Local dev
```bash
npm run dev
# → http://localhost:3000        (RSVP page)
# → http://localhost:3000/admin  (Admin panel)
```
Admin password is set in `.env.local` → `ADMIN_PASSWORD`

### 4. Deploy to Vercel
```bash
# Push to GitHub first
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/fredg231084/rsvp-clinique-orl.git
git push -u origin main
```
Then in Vercel:
- Import the repo
- Add environment variables (same 4 from .env.local)
- Deploy

### Cloudflare DNS (rsvp.cliniqueorl.com)
Add a CNAME record:
- Name: `rsvp`
- Target: `cname.vercel-dns.com`
- Proxy: OFF (DNS only)

Then in Vercel project settings → Domains → add `rsvp.cliniqueorl.com`

## Updating the guest list
Option A — Supabase dashboard: Table Editor > guests > Insert rows
Option B — SQL: `INSERT INTO guests (name, status, seeded) VALUES ('Dr. Nom', 'yes', true);`

## File structure
```
app/
  page.tsx              ← Public RSVP page
  admin/
    page.tsx            ← Admin dashboard (password protected)
    login/page.tsx      ← Login page
  api/
    rsvp/route.ts       ← Submit RSVP
    admin/
      guests/route.ts   ← Fetch all guests
      export/route.ts   ← Download CSV
      auth/route.ts     ← Login/logout
  lib/
    supabase.ts         ← DB client
    calendar.ts         ← Google + ICS links
middleware.ts           ← Protect /admin routes
supabase/migrations/    ← SQL schema + seed
public/logo.png         ← CCM logo
```
