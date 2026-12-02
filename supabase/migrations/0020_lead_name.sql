-- IvyIn platform, Phase 20: the contact form now asks for a name.
-- If you already have a 0020 migration, rename this file to the next free number before you run it.
alter table public.leads
  add column if not exists name text check (name is null or char_length(name) between 1 and 80);
