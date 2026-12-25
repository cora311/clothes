# SLACK — Baggy Clothing Co. · Going live (GitHub + Render)

This repo is deploy-ready. I can't click through *your* GitHub/Render accounts
from here, but everything is wired so going live is ~10 minutes:

**Push to GitHub → New Blueprint on Render → live site + real Postgres.**

---

## Step 1 — Push this code to GitHub

The repo is already committed locally on branch `main`. From this project
directory, run:

```bash
# create an empty repo on github.com first (no README/license/gitignore),
# then point this project at it:
git remote add origin https://github.com/YOUR-USERNAME/slack-baggy-shop.git
git push -u origin main
```

Or with the GitHub CLI:

```bash
gh repo create slack-baggy-shop --public --source=. --remote=origin --push
```

> The local `.env` (your sandbox DB credentials) is git-ignored and will
> **not** be pushed. Only `.env.example` ships with the repo.

## Step 2 — Deploy on Render as a Blueprint

1. Go to **dashboard.render.com → New → Blueprint**.
2. Connect your GitHub account and select the `slack-baggy-shop` repo.
3. Render reads `render.yaml` and shows the plan:
   - **Web service** `slack-baggy-shop` (Node, free)
   - **Database** `slack-db` (managed Postgres, free)
4. Click **Apply**. That's it — Render will:
   - create the database,
   - inject `DATABASE_URL` into the web service automatically,
   - `npm ci && npm run build`,
   - then run `npx drizzle-kit migrate && npx tsx src/db/seed.ts`
     (creates tables + loads the 8-product catalog — safe to re-run,
     it never deletes orders),
   - start with `npm run start` and health-check `/api/health`.

You'll get a live URL like `https://slack-baggy-shop.onrender.com`.

## Step 3 — Verify it worked

- `https://YOUR-APP.onrender.com/api/health` → `{"ok":true}`
- Homepage loads the catalog from the **real Render Postgres**.
- Place a test order, then check it persisted (Render → Database →
  Connect → PSQL, then `select order_number, total_cents from orders;`).

## Everyday workflow after launch

```bash
git add -A && git commit -m "describe your change" && git push
```

`autoDeploy: true` means every push to `main` rebuilds, re-runs migrations,
and redeploys. No manual steps.

### Changing the catalog later

Edit `src/db/seed.ts`, then:

```bash
npx drizzle-kit generate   # creates a new migration in drizzle/
git add -A && git commit -m "update catalog" && git push
```

Render applies the migration on deploy and the seed tops up new products.

## Things worth knowing

- **Free tier sleeps.** The web service spins down after ~15 min idle, so
  the first visit can take ~30s to wake up. The $7/mo Starter plan fixes that.
- **Free Postgres expires after 30 days** on Render. For a real store, use
  the $6/mo Basic plan (or Neon/Supabase — either works, just set
  `DATABASE_URL` as an environment variable instead of using the blueprint DB).
- **Custom domain:** Render → Service → Settings → Custom Domains → add
  `shop.yourdomain.com`, then add the DNS record Render shows you.
- **No other secrets needed.** Everything the app needs is `DATABASE_URL`.
  Payments are demo-mode (test card `4242 4242 4242 4242`) — wire Stripe
  before taking real money.
- **Health checks** hit `/api/health`, which pings Postgres, so Render will
  restart/replace the service if the DB connection breaks.
