# UnityFinance

Private shared finance and budgeting app for two predetermined users: Pouria and My Darling 💖.

## Stack

- Next.js 16
- TypeScript
- Tailwind CSS 4
- shadcn-style reusable UI primitives
- Supabase Auth + PostgreSQL + Realtime ready structure
- Recharts
- React Big Calendar
- Vercel-ready deployment setup

## MVP included

- Protected login flow with two-user allowlist
- Shared workspace shell and responsive fintech dashboard
- Monthly budget planning with fixed and percentage categories
- Categories, subcategories, vendors, and purpose types structure
- Expense and income recording
- Recurring items and calendar reminders
- Goals tracking with linked contribution progress
- Insights charts and trend analysis
- Settings and shared profile management
- Supabase schema, RLS policies, and seed starter files

## Local setup

1. Install dependencies:

```bash
npm install
```

2. Copy environment variables:

```bash
cp .env.example .env.local
```

3. Add your Supabase project values:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

4. Start the app:

```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000)

## Demo login

If Supabase env vars are not configured yet, the app still runs in demo mode with a cookie-based gated login so you can review the full product flow immediately.

- `pouria@unityfinance.app`
- `darling@unityfinance.app`
- Demo password: any non-empty password

Once Supabase is configured, `/api/demo-login` attempts a real `signInWithPassword` call first and still enforces the two-user allowlist.

## Supabase setup notes

1. Create a Supabase project.
2. Enable Email + Password auth.
3. Create exactly two auth users for:
   - `pouria@unityfinance.app`
   - `darling@unityfinance.app`
4. Run the SQL in [supabase/migrations/0001_init.sql](/Users/puri/Desktop/Monitorting%20Costs%20and%20Investments/duo-finance/supabase/migrations/0001_init.sql:1)
5. Run the starter data in [supabase/seed.sql](/Users/puri/Desktop/Monitorting%20Costs%20and%20Investments/duo-finance/supabase/seed.sql:1)
6. Insert matching `profiles` and `workspace_members` rows for the two auth users.
7. Enable Supabase Realtime on:
   - `transactions`
   - `monthly_budgets`
   - `budget_categories`
   - `goals`
   - `recurring_items`
   - `calendar_events`

## Folder structure

- `src/app`: routes and API handlers
- `src/components`: app shell, pages, and reusable UI components
- `src/lib`: finance logic, demo data, constants, types, and Supabase helpers
- `src/providers`: client state provider for MVP interactivity
- `supabase`: schema and seed SQL

## Notes

- The UI follows the light-first fintech direction from your references: navy primary actions, soft surfaces, rounded cards, and spacious analytics panels.
- The current MVP uses local persisted state in the browser for immediate usability before a Supabase project is attached.
- The schema and route protection are already structured so you can swap page data reads and writes to Supabase queries incrementally.

## Vercel deployment

1. Push this project to GitHub.
2. Import it into Vercel.
3. Add the same environment variables from `.env.local`.
4. Deploy.
5. After deployment, configure your Supabase auth redirect URLs for the Vercel domain.
