insert into public.workspaces (id, name, currency, monthly_budget_reset_day)
values ('11111111-1111-1111-1111-111111111111', 'Pouria & My Darling', 'CAD', 1)
on conflict do nothing;

-- Create the two Auth users in Supabase Auth first, then sync their profile rows here.
-- Example emails:
-- pouria@unityfinance.app
-- darling@unityfinance.app

insert into public.categories (workspace_id, name, type, budget_type, icon, color)
values
  ('11111111-1111-1111-1111-111111111111', 'Rent', 'expense', 'fixed', 'Building2', '#1e3a8a'),
  ('11111111-1111-1111-1111-111111111111', 'Dining', 'expense', 'percentage', 'UtensilsCrossed', '#f97316'),
  ('11111111-1111-1111-1111-111111111111', 'Shopping', 'expense', 'percentage', 'ShoppingBag', '#f43f5e'),
  ('11111111-1111-1111-1111-111111111111', 'Communication', 'expense', 'fixed', 'Smartphone', '#64748b'),
  ('11111111-1111-1111-1111-111111111111', 'Investment', 'expense', 'percentage', 'TrendingUp', '#2563eb'),
  ('11111111-1111-1111-1111-111111111111', 'Groceries / Foodstuffs', 'expense', 'fixed', 'ShoppingBasket', '#10b981'),
  ('11111111-1111-1111-1111-111111111111', 'Salary', 'income', 'fixed', 'Wallet', '#059669')
on conflict do nothing;
