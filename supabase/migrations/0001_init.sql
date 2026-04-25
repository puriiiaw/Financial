create extension if not exists "pgcrypto";

create table if not exists public.workspaces (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  currency text not null default 'CAD',
  monthly_budget_reset_day integer not null default 1,
  created_at timestamptz not null default now()
);

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  email text not null unique,
  display_name text not null,
  partner_key text not null check (partner_key in ('pouria', 'my-darling')),
  avatar_url text,
  created_at timestamptz not null default now()
);

create table if not exists public.workspace_members (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  profile_id uuid not null references public.profiles(id) on delete cascade,
  role text not null default 'member',
  unique (workspace_id, profile_id)
);

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  name text not null,
  type text not null check (type in ('income', 'expense')),
  budget_type text not null check (budget_type in ('fixed', 'percentage')),
  icon text,
  color text,
  archived boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.subcategories (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  category_id uuid not null references public.categories(id) on delete cascade,
  name text not null
);

create table if not exists public.purpose_types (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  value text not null,
  color text
);

create table if not exists public.stores_vendors (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  name text not null
);

create table if not exists public.monthly_budgets (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  month_key text not null,
  expected_income_pouria numeric(12,2) not null default 0,
  expected_income_darling numeric(12,2) not null default 0,
  max_total_spending numeric(12,2) not null default 0,
  planned_saving_investment numeric(12,2) not null default 0,
  locked boolean not null default false,
  locked_snapshot jsonb,
  unique (workspace_id, month_key)
);

create table if not exists public.budget_categories (
  id uuid primary key default gen_random_uuid(),
  monthly_budget_id uuid not null references public.monthly_budgets(id) on delete cascade,
  category_id uuid not null references public.categories(id) on delete cascade,
  budget_type text not null check (budget_type in ('fixed', 'percentage')),
  fixed_amount numeric(12,2),
  percentage numeric(8,2)
);

create table if not exists public.goals (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  title text not null,
  goal_type text not null,
  target_amount numeric(12,2) not null,
  current_amount numeric(12,2) not null default 0,
  start_date date not null,
  target_date date,
  priority text not null,
  status text not null,
  linked_category_id uuid references public.categories(id) on delete set null,
  notes text
);

create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  type text not null check (type in ('income', 'expense')),
  amount numeric(12,2) not null,
  date date not null,
  category_id uuid not null references public.categories(id) on delete restrict,
  subcategory_id uuid references public.subcategories(id) on delete set null,
  purpose_type_id uuid references public.purpose_types(id) on delete set null,
  store_vendor_id uuid references public.stores_vendors(id) on delete set null,
  person_profile_id uuid references public.profiles(id) on delete set null,
  payment_method text,
  goal_id uuid references public.goals(id) on delete set null,
  note text,
  is_recurring boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.recurring_items (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  title text not null,
  type text not null check (type in ('income', 'expense')),
  amount numeric(12,2) not null,
  category_id uuid references public.categories(id) on delete set null,
  subcategory_id uuid references public.subcategories(id) on delete set null,
  purpose_type_id uuid references public.purpose_types(id) on delete set null,
  source_label text,
  assigned_person text not null,
  frequency text not null,
  due_label text not null,
  start_date date not null,
  end_date date,
  reminder_enabled boolean not null default true,
  reminder_days_before integer not null default 0,
  auto_create_transaction boolean not null default false,
  active boolean not null default true
);

create table if not exists public.calendar_events (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  title text not null,
  amount numeric(12,2) not null default 0,
  due_date date not null,
  assigned_to text not null,
  status text not null check (status in ('unpaid', 'paid', 'skipped')),
  reminder_days_before integer not null default 0,
  notes text,
  recurring_item_id uuid references public.recurring_items(id) on delete set null,
  transaction_id uuid references public.transactions(id) on delete set null
);

create table if not exists public.goal_contributions (
  id uuid primary key default gen_random_uuid(),
  goal_id uuid not null references public.goals(id) on delete cascade,
  transaction_id uuid references public.transactions(id) on delete set null,
  amount numeric(12,2) not null,
  contributor_profile_id uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists idx_profiles_workspace_id on public.profiles(workspace_id);
create index if not exists idx_categories_workspace_id on public.categories(workspace_id);
create index if not exists idx_transactions_workspace_date on public.transactions(workspace_id, date desc);
create index if not exists idx_monthly_budgets_workspace_month on public.monthly_budgets(workspace_id, month_key);
create index if not exists idx_recurring_items_workspace_id on public.recurring_items(workspace_id);
create index if not exists idx_calendar_events_workspace_due_date on public.calendar_events(workspace_id, due_date);

alter table public.workspaces enable row level security;
alter table public.profiles enable row level security;
alter table public.workspace_members enable row level security;
alter table public.categories enable row level security;
alter table public.subcategories enable row level security;
alter table public.purpose_types enable row level security;
alter table public.stores_vendors enable row level security;
alter table public.monthly_budgets enable row level security;
alter table public.budget_categories enable row level security;
alter table public.transactions enable row level security;
alter table public.recurring_items enable row level security;
alter table public.calendar_events enable row level security;
alter table public.goals enable row level security;
alter table public.goal_contributions enable row level security;

create or replace function public.is_workspace_member(target_workspace_id uuid)
returns boolean
language sql
stable
as $$
  select exists (
    select 1
    from public.workspace_members wm
    where wm.workspace_id = target_workspace_id
      and wm.profile_id = auth.uid()
  );
$$;

create policy "workspace members can view workspaces"
on public.workspaces
for select
using (public.is_workspace_member(id));

create policy "workspace members can manage profiles"
on public.profiles
for all
using (public.is_workspace_member(workspace_id))
with check (public.is_workspace_member(workspace_id));

create policy "workspace members can manage membership"
on public.workspace_members
for all
using (public.is_workspace_member(workspace_id))
with check (public.is_workspace_member(workspace_id));

create policy "workspace members can manage categories"
on public.categories
for all
using (public.is_workspace_member(workspace_id))
with check (public.is_workspace_member(workspace_id));

create policy "workspace members can manage subcategories"
on public.subcategories
for all
using (public.is_workspace_member(workspace_id))
with check (public.is_workspace_member(workspace_id));

create policy "workspace members can manage purpose types"
on public.purpose_types
for all
using (public.is_workspace_member(workspace_id))
with check (public.is_workspace_member(workspace_id));

create policy "workspace members can manage stores"
on public.stores_vendors
for all
using (public.is_workspace_member(workspace_id))
with check (public.is_workspace_member(workspace_id));

create policy "workspace members can manage monthly budgets"
on public.monthly_budgets
for all
using (public.is_workspace_member(workspace_id))
with check (public.is_workspace_member(workspace_id));

create policy "workspace members can manage budget categories"
on public.budget_categories
for all
using (
  exists (
    select 1
    from public.monthly_budgets mb
    where mb.id = monthly_budget_id
      and public.is_workspace_member(mb.workspace_id)
  )
)
with check (
  exists (
    select 1
    from public.monthly_budgets mb
    where mb.id = monthly_budget_id
      and public.is_workspace_member(mb.workspace_id)
  )
);

create policy "workspace members can manage goals"
on public.goals
for all
using (public.is_workspace_member(workspace_id))
with check (public.is_workspace_member(workspace_id));

create policy "workspace members can manage transactions"
on public.transactions
for all
using (public.is_workspace_member(workspace_id))
with check (public.is_workspace_member(workspace_id));

create policy "workspace members can manage recurring items"
on public.recurring_items
for all
using (public.is_workspace_member(workspace_id))
with check (public.is_workspace_member(workspace_id));

create policy "workspace members can manage calendar events"
on public.calendar_events
for all
using (public.is_workspace_member(workspace_id))
with check (public.is_workspace_member(workspace_id));

create policy "workspace members can manage goal contributions"
on public.goal_contributions
for all
using (
  exists (
    select 1
    from public.goals g
    where g.id = goal_id
      and public.is_workspace_member(g.workspace_id)
  )
)
with check (
  exists (
    select 1
    from public.goals g
    where g.id = goal_id
      and public.is_workspace_member(g.workspace_id)
  )
);
