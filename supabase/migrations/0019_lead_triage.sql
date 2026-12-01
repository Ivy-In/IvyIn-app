-- IvyIn platform, Phase 19: sort quick leads into genuine contacts and solicitations.
-- Existing leads become "genuine" so nothing disappears. If you already have a 0019 migration,
-- rename this file to the next free number before you run it.

alter table public.leads
  add column if not exists message     text check (message is null or char_length(message) <= 600),
  add column if not exists kind        text not null default 'genuine' check (kind in ('genuine', 'solicitation')),
  add column if not exists kind_reason text check (kind_reason is null or char_length(kind_reason) <= 200);

create index if not exists leads_kind_created_idx on public.leads (kind, created_at desc);
