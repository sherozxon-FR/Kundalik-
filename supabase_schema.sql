-- Supabase uchun jadvallar (ixtiyoriy).
-- SQL Editor'da ishga tushiring. Har bir jadval oddiy JSON payload saqlaydi.

create table if not exists rivoj_tasks   (id text primary key, payload jsonb, updated_at timestamptz default now());
create table if not exists rivoj_habits  (id text primary key, payload jsonb, updated_at timestamptz default now());
create table if not exists rivoj_journal (id text primary key, payload jsonb, updated_at timestamptz default now());
create table if not exists rivoj_goals   (id text primary key, payload jsonb, updated_at timestamptz default now());
create table if not exists rivoj_activity(id text primary key, payload jsonb, updated_at timestamptz default now());

-- Demo uchun RLS'ni ochiq qoldiramiz (faqat sinov uchun!).
-- Ishlab chiqarishda auth qo'shib, foydalanuvchi bo'yicha cheklang.
alter table rivoj_tasks    enable row level security;
alter table rivoj_habits   enable row level security;
alter table rivoj_journal  enable row level security;
alter table rivoj_goals    enable row level security;
alter table rivoj_activity enable row level security;

create policy "ochiq" on rivoj_tasks    for all using (true) with check (true);
create policy "ochiq" on rivoj_habits   for all using (true) with check (true);
create policy "ochiq" on rivoj_journal  for all using (true) with check (true);
create policy "ochiq" on rivoj_goals    for all using (true) with check (true);
create policy "ochiq" on rivoj_activity for all using (true) with check (true);
