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

-- Avis envoyés depuis l'application (Paramètres › Donner mon avis).
-- Tout le monde peut en envoyer, avec ou sans compte. Personne ne peut les relire par l'API :
-- on les lit dans Supabase, Table Editor > avis.
create table if not exists public.avis (
  id bigint generated always as identity primary key,
  cree timestamptz not null default now(),
  type text not null check (type in ('bug', 'idee', 'cours', 'autre')),
  note smallint check (note between 1 and 5),
  message text not null check (char_length(message) between 3 and 2000),
  contact text check (char_length(contact) <= 200),
  version text check (char_length(version) <= 20),
  plateforme text check (plateforme in ('android', 'web')),
  user_id uuid references auth.users (id) on delete set null
);

revoke all on table public.avis from anon, authenticated;
grant insert (type, note, message, contact, version, plateforme, user_id) on table public.avis to anon, authenticated;

alter table public.avis enable row level security;

drop policy if exists "envoyer un avis" on public.avis;
create policy "envoyer un avis" on public.avis
  for insert to anon, authenticated
  with check (user_id is null or user_id = (select auth.uid()));


-- Tuply Plus : accès test par code (en attendant le paiement).
-- Le code n'est jamais dans l'application ni dans ce fichier : seul son empreinte (hash) est
-- gardée dans plus_codes, à ajouter à la main (voir le message du développeur).
-- Il faut être connecté, et chaque compte a droit à 5 essais par heure.
create extension if not exists pgcrypto with schema extensions;

create table if not exists public.plus_codes (
  id bigint generated always as identity primary key,
  hash text not null,
  actif boolean not null default true,
  cree timestamptz not null default now()
);

create table if not exists public.plus_activations (
  id bigint generated always as identity primary key,
  cree timestamptz not null default now(),
  user_id uuid references auth.users (id) on delete set null,
  email text,
  pseudo text,
  version text,
  plateforme text
);

create table if not exists public.plus_essais (
  id bigint generated always as identity primary key,
  cree timestamptz not null default now(),
  user_id uuid not null,
  reussi boolean not null
);

-- Personne n'accède à ces tables par l'API : seule la fonction ci-dessous les utilise.
revoke all on table public.plus_codes, public.plus_activations, public.plus_essais from anon, authenticated;
alter table public.plus_codes enable row level security;
alter table public.plus_activations enable row level security;
alter table public.plus_essais enable row level security;

create or replace function public.plus_activer(p_code text, p_version text, p_plateforme text, p_pseudo text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  bon boolean;
begin
  if uid is null then
    raise exception 'connexion requise';
  end if;
  if (select count(*) from public.plus_essais e
      where e.user_id = uid and not e.reussi and e.cree > now() - interval '1 hour') >= 5 then
    raise exception 'trop d''essais';
  end if;
  select exists (
    select 1 from public.plus_codes c
    where c.actif and c.hash = extensions.crypt(coalesce(p_code, ''), c.hash)
  ) into bon;
  insert into public.plus_essais (user_id, reussi) values (uid, bon);
  if bon then
    insert into public.plus_activations (user_id, email, pseudo, version, plateforme)
    select uid, u.email, left(p_pseudo, 30), left(p_version, 20), left(p_plateforme, 10)
    from auth.users u where u.id = uid;
  end if;
  return bon;
end;
$$;

revoke all on function public.plus_activer(text, text, text, text) from public, anon;
grant execute on function public.plus_activer(text, text, text, text) to authenticated;
