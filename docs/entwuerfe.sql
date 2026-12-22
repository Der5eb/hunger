-- Einmal im SQL Editor von Supabase ausführen. Legt nur eine neue Tabelle an, Rezepte und Favoriten bleiben unberührt.
create table public.drafts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  content jsonb not null,
  updated_at timestamptz not null default now()
);

-- Jeder sieht und ändert nur die eigenen Entwürfe, Gäste gar keine.
alter table public.drafts enable row level security;

create policy "Eigene Entwürfe" on public.drafts
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

revoke all on public.drafts from anon;
grant select, insert, update, delete on public.drafts to authenticated;
