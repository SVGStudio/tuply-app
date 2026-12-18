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


-- ============================================================
-- Ligues hebdomadaires
-- Chaque semaine (du lundi au dimanche, heure de Paris), chaque joueur connecté est placé
-- dans un groupe de 30 maximum de sa division. Les XP de la semaine décident du classement :
-- les 7 premiers montent, les 5 derniers descendent (si le groupe a au moins 10 joueurs).
-- Les tables ne sont pas accessibles par l'API : tout passe par les fonctions ci-dessous,
-- qui limitent les XP envoyés (40 au plus par envoi, un envoi toutes les 20 s,
-- 3000 XP par semaine) pour éviter la triche avec la clé publique.
-- ============================================================
create table if not exists public.ligue_joueurs (
  user_id uuid primary key references auth.users (id) on delete cascade,
  division smallint not null default 1 check (division between 1 and 8),
  dernier_envoi timestamptz,
  resultat text,              -- 'monte', 'reste' ou 'descend' (semaine précédente)
  resultat_semaine date
);

create table if not exists public.ligue_groupes (
  id bigint generated always as identity primary key,
  semaine date not null,
  division smallint not null
);
create index if not exists ligue_groupes_sem on public.ligue_groupes (semaine, division);

create table if not exists public.ligue_membres (
  groupe_id bigint not null references public.ligue_groupes (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  semaine date not null,
  xp integer not null default 0,
  maj timestamptz not null default now(),
  primary key (groupe_id, user_id),
  unique (user_id, semaine)
);

revoke all on table public.ligue_joueurs, public.ligue_groupes, public.ligue_membres from anon, authenticated;
alter table public.ligue_joueurs enable row level security;
alter table public.ligue_groupes enable row level security;
alter table public.ligue_membres enable row level security;

create or replace function public.ligue_semaine() returns date
language sql stable set search_path = '' as $$
  select date_trunc('week', (now() at time zone 'Europe/Paris'))::date
$$;

-- Applique le résultat des semaines terminées (montée, maintien ou descente).
create or replace function public.ligue_bilan(uid uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare
  m record; rang int; n int; zone text; div smallint;
begin
  insert into public.ligue_joueurs (user_id) values (uid) on conflict do nothing;
  select division into div from public.ligue_joueurs where user_id = uid;
  select lm.groupe_id, lm.semaine into m from public.ligue_membres lm
    join public.ligue_joueurs j on j.user_id = lm.user_id
    where lm.user_id = uid and lm.semaine < public.ligue_semaine()
      and (j.resultat_semaine is null or lm.semaine > j.resultat_semaine)
    order by lm.semaine desc limit 1;
  if m.groupe_id is null then return; end if;
  select count(*) into n from public.ligue_membres where groupe_id = m.groupe_id;
  select r into rang from (
    select user_id, row_number() over (order by xp desc, maj asc) as r
    from public.ligue_membres where groupe_id = m.groupe_id) t where t.user_id = uid;
  zone := 'reste';
  if rang <= 7 and div < 8 then zone := 'monte';
  elsif n >= 10 and rang > n - 5 and div > 1 then zone := 'descend';
  end if;
  update public.ligue_joueurs set
    division = division + case zone when 'monte' then 1 when 'descend' then -1 else 0 end,
    resultat = zone, resultat_semaine = m.semaine
  where user_id = uid;
end $$;

-- Ajoute des XP à la semaine en cours (appelée par l'app après une leçon ou un défi).
create or replace function public.ligue_ajouter_xp(p_xp integer) returns integer
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid(); sem date := public.ligue_semaine(); div smallint;
  g bigint; deja integer; ajout integer; dernier timestamptz;
begin
  if uid is null then raise exception 'connexion requise'; end if;
  perform public.ligue_bilan(uid);
  select division, dernier_envoi into div, dernier from public.ligue_joueurs where user_id = uid for update;
  if dernier is not null and dernier > now() - interval '20 seconds' then return 0; end if;
  select xp into deja from public.ligue_membres where user_id = uid and semaine = sem;
  if deja is null then
    select lg.id into g from public.ligue_groupes lg
      where lg.semaine = sem and lg.division = div
        and (select count(*) from public.ligue_membres x where x.groupe_id = lg.id) < 30
      order by lg.id limit 1;
    if g is null then
      insert into public.ligue_groupes (semaine, division) values (sem, div) returning id into g;
    end if;
    insert into public.ligue_membres (groupe_id, user_id, semaine) values (g, uid, sem);
    deja := 0;
  end if;
  ajout := least(greatest(coalesce(p_xp, 0), 0), 40, 3000 - deja);
  update public.ligue_membres set xp = xp + ajout, maj = now() where user_id = uid and semaine = sem;
  update public.ligue_joueurs set dernier_envoi = now() where user_id = uid;
  return ajout;
end $$;

-- Le classement de mon groupe cette semaine (pseudos seulement, jamais d'e-mail).
create or replace function public.ligue_etat() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid(); sem date := public.ligue_semaine(); j record; g bigint; res jsonb;
begin
  if uid is null then raise exception 'connexion requise'; end if;
  perform public.ligue_bilan(uid);
  select * into j from public.ligue_joueurs where user_id = uid;
  select groupe_id into g from public.ligue_membres where user_id = uid and semaine = sem;
  select coalesce(jsonb_agg(jsonb_build_object('pseudo', coalesce(p.pseudo, 'Anonyme'), 'xp', lm.xp, 'moi', lm.user_id = uid)
           order by lm.xp desc, lm.maj asc), '[]'::jsonb)
    into res
    from public.ligue_membres lm left join public.progression p on p.user_id = lm.user_id
    where lm.groupe_id = g;
  return jsonb_build_object(
    'division', j.division, 'semaine', sem, 'fin', (sem + 7)::timestamp at time zone 'Europe/Paris',
    'resultat', case when j.resultat_semaine = sem - 7 then j.resultat end,
    'membres', res);
end $$;

revoke all on function public.ligue_semaine(), public.ligue_bilan(uuid), public.ligue_ajouter_xp(integer), public.ligue_etat() from public, anon, authenticated;
grant execute on function public.ligue_ajouter_xp(integer), public.ligue_etat() to authenticated;


-- ============================================================
-- Amis : on ajoute quelqu'un par son pseudo, il accepte, et on voit ses XP et sa ligue.
-- La table n'est pas accessible par l'API : tout passe par les fonctions ci-dessous,
-- qui ne renvoient jamais d'e-mail, seulement les pseudos.
-- ============================================================
create table if not exists public.amis (
  de uuid not null references auth.users (id) on delete cascade,
  a uuid not null references auth.users (id) on delete cascade,
  accepte boolean not null default false,
  cree timestamptz not null default now(),
  primary key (de, a),
  check (de <> a)
);
revoke all on table public.amis from anon, authenticated;
alter table public.amis enable row level security;

-- Envoie une demande d'ami (ou accepte directement si l'autre m'avait déjà demandé).
create or replace function public.amis_demander(p_pseudo text) returns text
language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid(); cible uuid; n int;
begin
  if uid is null then raise exception 'connexion requise'; end if;
  if (select count(*) from public.amis where de = uid and not accepte and cree > now() - interval '1 day') >= 30 then
    return 'trop';
  end if;
  select count(*), min(user_id::text)::uuid into n, cible from public.progression
    where lower(trim(pseudo)) = lower(trim(p_pseudo)) and pseudo is not null;
  if n = 0 then return 'introuvable'; end if;
  if n > 1 then return 'plusieurs'; end if;
  if cible = uid then return 'soi'; end if;
  if exists (select 1 from public.amis where ((de = uid and a = cible) or (de = cible and a = uid)) and accepte) then
    return 'deja';
  end if;
  if exists (select 1 from public.amis where de = cible and a = uid) then
    update public.amis set accepte = true where de = cible and a = uid;
    return 'accepte';
  end if;
  insert into public.amis (de, a) values (uid, cible) on conflict do nothing;
  return 'envoye';
end $$;

-- Accepte ou refuse une demande reçue.
create or replace function public.amis_repondre(p_de uuid, p_accepter boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'connexion requise'; end if;
  if p_accepter then
    update public.amis set accepte = true where de = p_de and a = uid;
  else
    delete from public.amis where de = p_de and a = uid and not accepte;
  end if;
end $$;

-- Retire un ami, ou annule une demande envoyée.
create or replace function public.amis_retirer(p_ami uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'connexion requise'; end if;
  delete from public.amis where (de = uid and a = p_ami) or (de = p_ami and a = uid);
end $$;

-- Mes amis (pseudo, XP, ligue) et mes demandes en cours.
create or replace function public.amis_liste() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid(); sem date := public.ligue_semaine();
begin
  if uid is null then raise exception 'connexion requise'; end if;
  return jsonb_build_object(
    'amis', coalesce((select jsonb_agg(jsonb_build_object(
        'id', o.autre, 'pseudo', coalesce(p.pseudo, 'Anonyme'),
        'xp', coalesce((p.etat->>'xp')::int, 0),
        'division', coalesce(j.division, 1),
        'xp_semaine', coalesce(lm.xp, 0)) order by coalesce(lm.xp, 0) desc)
      from (select case when de = uid then a else de end as autre from public.amis
            where accepte and (de = uid or a = uid)) o
      left join public.progression p on p.user_id = o.autre
      left join public.ligue_joueurs j on j.user_id = o.autre
      left join public.ligue_membres lm on lm.user_id = o.autre and lm.semaine = sem), '[]'::jsonb),
    'recues', coalesce((select jsonb_agg(jsonb_build_object('id', x.de, 'pseudo', coalesce(p.pseudo, 'Anonyme')))
      from public.amis x left join public.progression p on p.user_id = x.de
      where x.a = uid and not x.accepte), '[]'::jsonb),
    'envoyees', coalesce((select jsonb_agg(jsonb_build_object('id', x.a, 'pseudo', coalesce(p.pseudo, 'Anonyme')))
      from public.amis x left join public.progression p on p.user_id = x.a
      where x.de = uid and not x.accepte), '[]'::jsonb));
end $$;

revoke all on function public.amis_demander(text), public.amis_repondre(uuid, boolean), public.amis_retirer(uuid), public.amis_liste() from public, anon;
grant execute on function public.amis_demander(text), public.amis_repondre(uuid, boolean), public.amis_retirer(uuid), public.amis_liste() to authenticated;


-- ============================================================
-- Mission d'équipe : toi et tes amis, vous additionnez vos XP de ligue de la semaine.
-- Les XP viennent de la ligue (déjà plafonnés), donc pas de nouvelle porte pour tricher.
-- Seuls les pseudos sont renvoyés.
-- ============================================================
create or replace function public.quete_amis() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid(); sem date := public.ligue_semaine(); res jsonb; n int;
begin
  if uid is null then raise exception 'connexion requise'; end if;
  with equipe as (
    select uid as id
    union
    select case when de = uid then a else de end from public.amis where accepte and (de = uid or a = uid)
  )
  select count(*), coalesce(jsonb_agg(jsonb_build_object(
      'pseudo', coalesce(p.pseudo, 'Anonyme'), 'xp', coalesce(lm.xp, 0), 'moi', e.id = uid)
      order by coalesce(lm.xp, 0) desc), '[]'::jsonb)
    into n, res
    from equipe e
    left join public.progression p on p.user_id = e.id
    left join public.ligue_membres lm on lm.user_id = e.id and lm.semaine = sem;
  return jsonb_build_object(
    'semaine', sem, 'nb_amis', n - 1,
    'objectif', 300 * least(n, 5),
    'total', (select coalesce(sum((x->>'xp')::int), 0) from jsonb_array_elements(res) x),
    'membres', res);
end $$;
revoke all on function public.quete_amis() from public, anon;
grant execute on function public.quete_amis() to authenticated;


-- ============================================================
-- Pseudos uniques : deux comptes ne peuvent plus avoir le même pseudo
-- (sans tenir compte des majuscules ni des espaces autour).
-- ============================================================

-- 1) Doublons déjà présents : le compte le plus ancien garde son pseudo,
--    les suivants reçoivent un numéro (Ange, puis Ange2, Ange3…). Ne fait rien s'il n'y a pas de doublon.
update public.progression set pseudo = null where pseudo is not null and trim(pseudo) = '';
do $$
declare r record; base text; essai text; n int;
begin
  for r in
    select p.user_id, trim(p.pseudo) as ps
    from public.progression p
    left join auth.users u on u.id = p.user_id
    where p.pseudo is not null
      and exists (
        select 1 from public.progression q
        left join auth.users v on v.id = q.user_id
        where q.user_id <> p.user_id and q.pseudo is not null
          and lower(trim(q.pseudo)) = lower(trim(p.pseudo))
          and (coalesce(v.created_at, q.maj), q.user_id::text) < (coalesce(u.created_at, p.maj), p.user_id::text))
    order by coalesce(u.created_at, p.maj)
  loop
    base := left(r.ps, 26); n := 2;
    loop
      essai := base || n;
      exit when not exists (select 1 from public.progression where pseudo is not null and lower(trim(pseudo)) = lower(essai));
      n := n + 1;
    end loop;
    update public.progression set pseudo = essai where user_id = r.user_id;
  end loop;
end $$;

-- 2) La base refuse désormais deux fois le même pseudo.
create unique index if not exists progression_pseudo_unique
  on public.progression (lower(trim(pseudo))) where pseudo is not null;

-- 3) Avant de créer un compte, l'appli vérifie que le pseudo est libre (réponse oui ou non, rien d'autre).
create or replace function public.pseudo_disponible(p_pseudo text) returns boolean
language sql stable security definer set search_path = '' as $$
  select not exists (
    select 1 from public.progression
    where pseudo is not null and lower(trim(pseudo)) = lower(trim(p_pseudo))
      and user_id is distinct from auth.uid());
$$;
revoke all on function public.pseudo_disponible(text) from public;
grant execute on function public.pseudo_disponible(text) to anon, authenticated;

-- 4) Changer de pseudo depuis l'appli (Paramètres › Compte). Réponses : ok, pris, invalide.
create or replace function public.changer_pseudo(p_pseudo text) returns text
language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid(); p text := trim(p_pseudo);
begin
  if uid is null then raise exception 'connexion requise'; end if;
  if p is null or char_length(p) < 2 or char_length(p) > 30 then return 'invalide'; end if;
  if exists (select 1 from public.progression
             where pseudo is not null and lower(trim(pseudo)) = lower(p) and user_id <> uid) then
    return 'pris';
  end if;
  insert into public.progression (user_id, pseudo) values (uid, p)
    on conflict (user_id) do update set pseudo = excluded.pseudo, maj = now();
  return 'ok';
exception when unique_violation then
  return 'pris';
end $$;
revoke all on function public.changer_pseudo(text) from public, anon;
grant execute on function public.changer_pseudo(text) to authenticated;

-- 5) À la création du compte, le pseudo est réservé tout de suite (ligne de progression créée).
--    Si quelqu'un l'a pris entre-temps, la création du compte est refusée.
create or replace function public.reserver_pseudo() returns trigger
language plpgsql security definer set search_path = '' as $$
declare p text := nullif(trim(new.raw_user_meta_data ->> 'pseudo'), '');
begin
  insert into public.progression (user_id, pseudo) values (new.id, left(p, 30))
    on conflict (user_id) do nothing;
  return new;
end $$;
revoke all on function public.reserver_pseudo() from public, anon, authenticated;
drop trigger if exists reserver_pseudo on auth.users;
create trigger reserver_pseudo after insert on auth.users
  for each row execute function public.reserver_pseudo();
