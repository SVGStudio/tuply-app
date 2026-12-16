-- Tuply : base de données Supabase
-- À coller dans Supabase : SQL Editor > New query > Run.
-- On peut le relancer sans risque : il ne supprime aucune donnée.

-- Une ligne par compte : le pseudo et la progression (en JSON).
create table if not exists public.progression (
  user_id uuid primary key references auth.users (id) on delete cascade,
  pseudo text check (char_length(pseudo) <= 30),
  etat jsonb not null default '{}'::jsonb,
  maj timestamptz not null default now()
);

-- Droits d'accès par l'API : seuls les comptes connectés y accèdent (aucun accès anonyme).
-- (Les projets Supabase récents ne donnent plus ces droits automatiquement.)
revoke all on table public.progression from anon;
grant select, insert, update on table public.progression to authenticated;

-- Chaque personne ne peut lire et modifier que sa propre ligne.
alter table public.progression enable row level security;

drop policy if exists "lire sa progression" on public.progression;
create policy "lire sa progression" on public.progression
  for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "créer sa progression" on public.progression;
create policy "créer sa progression" on public.progression
  for insert to authenticated with check ((select auth.uid()) = user_id);

drop policy if exists "modifier sa progression" on public.progression;
create policy "modifier sa progression" on public.progression
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- Suppression du compte depuis l'application (RGPD) :
-- supprime l'utilisateur, et sa progression avec lui (on delete cascade).
create or replace function public.supprimer_mon_compte()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from auth.users where id = auth.uid();
end;
$$;

revoke all on function public.supprimer_mon_compte() from public, anon;
grant execute on function public.supprimer_mon_compte() to authenticated;
