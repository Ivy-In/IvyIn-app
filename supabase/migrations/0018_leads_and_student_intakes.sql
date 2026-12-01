-- IvyIn platform, Phase 18: the one-question lead form and the student intake form.
-- Prospects are not users. Anyone can submit; only admins can read, update or delete.
-- If you already have a 0018 migration, rename this file to the next free number before you run it.

-- ---- Quick leads: the three-step form in the "Get Started" section of the home page.
-- Answers are stored as JSON so the questions can change (in lib/lead.ts) without a new migration.
create table public.leads (
  id         uuid primary key default gen_random_uuid(),
  answers    jsonb not null default '{}'::jsonb check (char_length(answers::text) <= 2000),
  phone      text not null check (char_length(phone) between 7 and 30),
  page_url   text check (page_url is null or char_length(page_url) <= 300),
  handled    boolean not null default false,
  created_at timestamptz not null default now()
);
create index leads_created_idx on public.leads (created_at desc);

alter table public.leads enable row level security;

grant insert on public.leads to anon, authenticated;
grant select, update, delete on public.leads to authenticated;

create policy leads_insert on public.leads for insert to anon, authenticated
  with check (true);
create policy leads_admin_read on public.leads for select to authenticated
  using (public.is_admin());
create policy leads_admin_update on public.leads for update to authenticated
  using (public.is_admin()) with check (public.is_admin());
create policy leads_admin_delete on public.leads for delete to authenticated
  using (public.is_admin());

-- ---- Student intake: the long form prospective students and families fill out at /start.
create table public.student_intakes (
  id              uuid primary key default gen_random_uuid(),
  first_name      text not null check (char_length(first_name) between 1 and 80),
  last_name       text not null check (char_length(last_name) between 1 and 80),
  phone           text not null check (char_length(phone) between 7 and 30),
  email           text not null check (char_length(email) between 3 and 200 and email like '%@%'),
  high_school     text not null check (char_length(high_school) between 1 and 150),
  grad_year       integer not null check (grad_year between 2026 and 2030),
  hometown        text not null check (char_length(hometown) between 1 and 120),
  interests       text not null check (char_length(interests) between 1 and 400),
  gpa             text not null default '' check (char_length(gpa) <= 60),
  test_scores     text not null default '' check (char_length(test_scores) <= 200),
  extracurriculars text not null check (char_length(extracurriculars) between 1 and 1500),
  why_top_25      text not null check (char_length(why_top_25) between 1 and 1500),
  moments         text not null check (char_length(moments) between 1 and 2000),
  handled         boolean not null default false,
  created_at      timestamptz not null default now()
);
create index student_intakes_created_idx on public.student_intakes (created_at desc);

alter table public.student_intakes enable row level security;

grant insert on public.student_intakes to anon, authenticated;
grant select, update, delete on public.student_intakes to authenticated;

create policy intakes_insert on public.student_intakes for insert to anon, authenticated
  with check (true);
create policy intakes_admin_read on public.student_intakes for select to authenticated
  using (public.is_admin());
create policy intakes_admin_update on public.student_intakes for update to authenticated
  using (public.is_admin()) with check (public.is_admin());
create policy intakes_admin_delete on public.student_intakes for delete to authenticated
  using (public.is_admin());
