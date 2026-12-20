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


-- ============================================================
-- Tableau de bord admin (Paramètres › Tableau de bord admin, dans l'appli et sur le web)
-- Seuls les comptes de la table « admins » y ont accès : chaque fonction admin_* le vérifie
-- côté serveur, l'interface ne fait que cacher le bouton aux autres.
-- ============================================================
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  ajoute timestamptz not null default now()
);
revoke all on table public.admins from anon, authenticated;
alter table public.admins enable row level security;

-- Le compte natleboss50 est admin.
insert into public.admins (user_id)
  select user_id from public.progression where lower(trim(pseudo)) = 'natleboss50'
  on conflict do nothing;

create or replace function public.est_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;
revoke all on function public.est_admin() from public;
grant execute on function public.est_admin() to anon, authenticated;

create or replace function public.admin_verifier() returns void
language plpgsql stable security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.admins where user_id = auth.uid()) then
    raise exception 'réservé à l''admin' using errcode = '42501';
  end if;
end $$;
revoke all on function public.admin_verifier() from public, anon, authenticated;

-- XP lisibles même si la valeur enregistrée est énorme ou bizarre
create or replace function public.xp_de(e jsonb) returns numeric
language sql immutable set search_path = '' as $$
  select case when jsonb_typeof(e->'xp') = 'number' then (e->>'xp')::numeric else 0 end
$$;
revoke all on function public.xp_de(jsonb) from public, anon, authenticated;

-- ---------- Modifications de l'admin protégées contre la synchro des appareils ----------
-- L'appli garde la progression sur l'appareil et la renvoie en ligne. Quand l'admin change
-- un champ (XP, gels…), il note une révision : etat.adminRev, et etat.adminChamps = {champ: révision}.
-- Si un appareil renvoie une progression d'une révision plus ancienne, les champs changés par
-- l'admin sont gardés. L'appareil les reprend à sa prochaine sauvegarde en ligne.
create or replace function public.garder_modifs_admin() returns trigger
language plpgsql set search_path = '' as $$
declare
  rev_old int := coalesce((old.etat->>'adminRev')::int, 0);
  rev_new int := coalesce((new.etat->>'adminRev')::int, 0);
  k text; v jsonb;
begin
  -- écriture faite par une fonction admin : on la garde telle quelle
  if current_setting('tuply.admin', true) = '1' then return new; end if;
  if rev_old = 0 then
    new.etat := new.etat - 'adminRev' - 'adminChamps';
    return new;
  end if;
  if rev_new < rev_old then
    -- l'appareil n'a pas encore vu la dernière modif de l'admin : on garde les champs de l'admin
    for k, v in select * from jsonb_each(coalesce(old.etat->'adminChamps', '{}'::jsonb)) loop
      if v::text::int > rev_new then
        new.etat := case when old.etat ? k then jsonb_set(new.etat, array[k], old.etat->k) else new.etat - k end;
      end if;
    end loop;
  end if;
  -- la révision et la liste des champs ne viennent jamais de l'appareil
  new.etat := new.etat || jsonb_build_object('adminRev', rev_old, 'adminChamps', coalesce(old.etat->'adminChamps', '{}'::jsonb));
  return new;
end $$;
revoke all on function public.garder_modifs_admin() from public, anon, authenticated;
drop trigger if exists garder_modifs_admin on public.progression;
create trigger garder_modifs_admin before update on public.progression
  for each row execute function public.garder_modifs_admin();

-- Applique des champs à la progression d'un compte, avec une nouvelle révision admin.
create or replace function public.admin_appliquer(p_id uuid, p_champs jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare e jsonb; rev int; k text; champs jsonb;
begin
  insert into public.progression (user_id) values (p_id) on conflict do nothing;
  select etat into e from public.progression where user_id = p_id for update;
  rev := coalesce((e->>'adminRev')::int, 0) + 1;
  champs := coalesce(e->'adminChamps', '{}'::jsonb);
  for k in select jsonb_object_keys(p_champs) loop
    champs := champs || jsonb_build_object(k, rev);
  end loop;
  perform set_config('tuply.admin', '1', true);
  update public.progression
    set etat = (e || p_champs) || jsonb_build_object('adminRev', rev, 'adminChamps', champs), maj = now()
    where user_id = p_id;
  perform set_config('tuply.admin', '', true);
end $$;
revoke all on function public.admin_appliquer(uuid, jsonb) from public, anon, authenticated;

-- ---------- Lecture ----------
create or replace function public.admin_stats() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare sem date := public.ligue_semaine();
begin
  perform public.admin_verifier();
  return jsonb_build_object(
    'comptes', (select count(*) from auth.users),
    'nouveaux_7j', (select count(*) from auth.users where created_at > now() - interval '7 days'),
    'actifs_24h', (select count(*) from public.progression where maj > now() - interval '1 day'),
    'actifs_7j', (select count(*) from public.progression where maj > now() - interval '7 days'),
    'xp_total', (select coalesce(sum(least(public.xp_de(etat), 1000000)), 0) from public.progression),
    'lecons', (select coalesce(sum(jsonb_array_length(coalesce(etat->'faites', '[]'::jsonb))), 0) from public.progression
               where jsonb_typeof(etat->'faites') = 'array'),
    'ligue_semaine', (select count(*) from public.ligue_membres where semaine = sem),
    'xp_ligue_semaine', (select coalesce(sum(xp), 0) from public.ligue_membres where semaine = sem),
    'amitiés', (select count(*) from public.amis where accepte),
    'avis', (select count(*) from public.avis),
    'note_moyenne', (select round(avg(note), 1) from public.avis where note is not null),
    'plus', (select count(distinct user_id) from public.plus_activations),
    'appareils', (select count(*) from public.appareils),
    'appareils_7j', (select count(*) from public.appareils where vu > now() - interval '7 days'),
    'appareils_android', (select count(*) from public.appareils where plateforme = 'android'),
    'appareils_web', (select count(*) from public.appareils where plateforme in ('web', 'site')),
    'suspendus', (select count(*) from auth.users where banned_until > now()),
    'notifs', (select count(*) from public.notifs));
end $$;

create or replace function public.admin_utilisateurs() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare sem date := public.ligue_semaine();
begin
  perform public.admin_verifier();
  return coalesce((select jsonb_agg(x order by x->>'cree' desc) from (
    select jsonb_build_object(
      'id', u.id, 'email', u.email, 'pseudo', p.pseudo,
      'cree', u.created_at, 'connexion', u.last_sign_in_at, 'maj', p.maj,
      'xp', public.xp_de(p.etat),
      'lecons', case when jsonb_typeof(p.etat->'faites') = 'array' then jsonb_array_length(p.etat->'faites') else 0 end,
      'dernier_jour', (select max(j) from jsonb_array_elements_text(case when jsonb_typeof(p.etat->'jours') = 'array' then p.etat->'jours' else '[]'::jsonb end) j),
      'gels', coalesce(p.etat->'gels', '0'::jsonb),
      'division', coalesce(lj.division, 1),
      'xp_semaine', coalesce(lm.xp, 0),
      'plus', exists (select 1 from public.plus_activations a where a.user_id = u.id),
      'suspendu', coalesce(u.banned_until > now(), false), 'suspendu_jusque', u.banned_until,
      'admin', exists (select 1 from public.admins ad where ad.user_id = u.id),
      'appareils', (select count(*) from public.appareils ap where ap.user_id = u.id)) as x
    from auth.users u
    left join public.progression p on p.user_id = u.id
    left join public.ligue_joueurs lj on lj.user_id = u.id
    left join public.ligue_membres lm on lm.user_id = u.id and lm.semaine = sem) t), '[]'::jsonb);
end $$;

create or replace function public.admin_utilisateur(p_id uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  perform public.admin_verifier();
  return jsonb_build_object(
    'etat', (select etat from public.progression where user_id = p_id),
    'amis', coalesce((select jsonb_agg(coalesce(p.pseudo, 'Anonyme')) from public.amis a
      left join public.progression p on p.user_id = case when a.de = p_id then a.a else a.de end
      where a.accepte and (a.de = p_id or a.a = p_id)), '[]'::jsonb),
    'ligues', coalesce((select jsonb_agg(jsonb_build_object('semaine', semaine, 'xp', xp) order by semaine desc)
      from public.ligue_membres where user_id = p_id), '[]'::jsonb),
    'avis', coalesce((select jsonb_agg(jsonb_build_object('cree', cree, 'type', type, 'message', message) order by cree desc)
      from public.avis where user_id = p_id), '[]'::jsonb),
    'appareils', coalesce((select jsonb_agg(jsonb_build_object('plateforme', plateforme, 'vu', vu) order by vu desc)
      from public.appareils where user_id = p_id), '[]'::jsonb));
end $$;

-- ---------- Actions sur un compte ----------
-- Champs modifiables : xp, gels, objectif. Ou p_champs = {"reset": true} pour tout remettre à zéro.
create or replace function public.admin_modifier(p_id uuid, p_champs jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare c jsonb := '{}'::jsonb;
begin
  perform public.admin_verifier();
  if coalesce((p_champs->>'reset')::boolean, false) then
    c := jsonb_build_object('faites', '[]'::jsonb, 'sautes', '[]'::jsonb, 'xp', 0, 'jours', '[]'::jsonb,
      'exos', '{}'::jsonb, 'revis', '{}'::jsonb, 'revisOk', 0, 'defisOk', '{}'::jsonb, 'badges', '[]'::jsonb,
      'xpJours', '{}'::jsonb, 'gels', 0, 'geles', '[]'::jsonb, 'paliers', '[]'::jsonb, 'niveau', null);
  end if;
  if p_champs ? 'xp' then
    c := c || jsonb_build_object('xp', least(greatest((p_champs->>'xp')::bigint, 0), 10000000));
  end if;
  if p_champs ? 'gels' then
    c := c || jsonb_build_object('gels', least(greatest((p_champs->>'gels')::int, 0), 50));
  end if;
  if p_champs ? 'objectif' and (p_champs->>'objectif')::int in (10, 20, 30, 50) then
    c := c || jsonb_build_object('objectif', (p_champs->>'objectif')::int);
  end if;
  if c = '{}'::jsonb then raise exception 'rien à modifier'; end if;
  perform public.admin_appliquer(p_id, c);
end $$;

-- XP de ligue de la semaine et division (gérés par le serveur, pas d'histoire de synchro)
create or replace function public.admin_ligue(p_id uuid, p_xp_semaine integer, p_division integer) returns void
language plpgsql security definer set search_path = '' as $$
declare sem date := public.ligue_semaine(); div smallint; g bigint;
begin
  perform public.admin_verifier();
  insert into public.ligue_joueurs (user_id) values (p_id) on conflict do nothing;
  if p_division is not null then
    update public.ligue_joueurs set division = least(greatest(p_division, 1), 8) where user_id = p_id;
  end if;
  if p_xp_semaine is not null then
    if not exists (select 1 from public.ligue_membres where user_id = p_id and semaine = sem) then
      select division into div from public.ligue_joueurs where user_id = p_id;
      select lg.id into g from public.ligue_groupes lg
        where lg.semaine = sem and lg.division = div
          and (select count(*) from public.ligue_membres x where x.groupe_id = lg.id) < 30
        order by lg.id limit 1;
      if g is null then
        insert into public.ligue_groupes (semaine, division) values (sem, div) returning id into g;
      end if;
      insert into public.ligue_membres (groupe_id, user_id, semaine) values (g, p_id, sem);
    end if;
    update public.ligue_membres set xp = least(greatest(p_xp_semaine, 0), 100000), maj = now()
      where user_id = p_id and semaine = sem;
  end if;
end $$;

create or replace function public.admin_pseudo(p_id uuid, p_pseudo text) returns text
language plpgsql security definer set search_path = '' as $$
declare p text := trim(p_pseudo);
begin
  perform public.admin_verifier();
  if p is null or char_length(p) < 2 or char_length(p) > 30 then return 'invalide'; end if;
  if exists (select 1 from public.progression where pseudo is not null and lower(trim(pseudo)) = lower(p) and user_id <> p_id) then
    return 'pris';
  end if;
  insert into public.progression (user_id, pseudo) values (p_id, p)
    on conflict (user_id) do update set pseudo = excluded.pseudo, maj = now();
  return 'ok';
exception when unique_violation then return 'pris';
end $$;

-- Suspendre un compte : p_heures = nombre d'heures, 0 pour lever la suspension, null pour « sans fin ».
create or replace function public.admin_suspendre(p_id uuid, p_heures integer) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform public.admin_verifier();
  if exists (select 1 from public.admins where user_id = p_id) then raise exception 'impossible sur un admin'; end if;
  update auth.users set banned_until = case
    when p_heures = 0 then null
    when p_heures is null then now() + interval '100 years'
    else now() + make_interval(hours => p_heures) end
  where id = p_id;
  -- déconnecte tout de suite les sessions ouvertes
  if p_heures is distinct from 0 then
    delete from auth.sessions where user_id = p_id;
  end if;
end $$;

create or replace function public.admin_supprimer(p_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform public.admin_verifier();
  if exists (select 1 from public.admins where user_id = p_id) then raise exception 'impossible sur un admin'; end if;
  delete from auth.users where id = p_id;
end $$;

create or replace function public.admin_avis() returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  perform public.admin_verifier();
  return coalesce((select jsonb_agg(jsonb_build_object('id', a.id, 'cree', a.cree, 'type', a.type, 'note', a.note,
      'message', a.message, 'contact', a.contact, 'version', a.version, 'plateforme', a.plateforme,
      'pseudo', p.pseudo) order by a.cree desc)
    from (select * from public.avis order by cree desc limit 300) a
    left join public.progression p on p.user_id = a.user_id), '[]'::jsonb);
end $$;

create or replace function public.admin_avis_supprimer(p_id bigint) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform public.admin_verifier();
  delete from public.avis where id = p_id;
end $$;

create or replace function public.admin_plus() returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  perform public.admin_verifier();
  return jsonb_build_object(
    'codes_actifs', (select count(*) from public.plus_codes where actif),
    'essais_rates_24h', (select count(*) from public.plus_essais where not reussi and cree > now() - interval '1 day'),
    'activations', coalesce((select jsonb_agg(jsonb_build_object('cree', cree, 'pseudo', pseudo, 'email', email,
        'version', version, 'plateforme', plateforme) order by cree desc)
      from (select * from public.plus_activations order by cree desc limit 200) a), '[]'::jsonb));
end $$;


-- ============================================================
-- Notifications envoyées par l'admin à tous les appareils qui ont Tuply
-- (appli Android, appli web et site). Chaque appareil a un jeton au hasard, sans lien
-- avec la personne sauf si elle est connectée à son compte (pour les messages ciblés).
-- L'appareil demande régulièrement s'il y a du nouveau (l'appli Android aussi en arrière-plan,
-- toutes les 15 minutes environ).
-- ============================================================
create table if not exists public.appareils (
  jeton uuid primary key,
  user_id uuid references auth.users (id) on delete set null,
  plateforme text not null check (plateforme in ('android', 'web', 'site')),
  langue text check (char_length(langue) <= 5),
  cree timestamptz not null default now(),
  vu timestamptz not null default now()
);
create index if not exists appareils_user on public.appareils (user_id);

create table if not exists public.notifs (
  id bigint generated always as identity primary key,
  cree timestamptz not null default now(),
  -- {"fr": {"titre": "...", "message": "..."}, "en": {...}, ...} : le français sert par défaut
  textes jsonb not null,
  cible uuid references auth.users (id) on delete cascade,     -- null : tout le monde
  plateformes text not null default 'tous' check (plateformes in ('tous', 'android', 'web')),
  lien text check (lien in ('home', 'defis', 'quetes', 'ligue', 'profil', 'serie', 'plus', 'avis')),
  expire timestamptz not null default now() + interval '3 days',
  recus integer not null default 0,
  auteur uuid references auth.users (id) on delete set null
);
revoke all on table public.appareils, public.notifs from anon, authenticated;
alter table public.appareils enable row level security;
alter table public.notifs enable row level security;

-- Appelée par chaque appareil : enregistre l'appareil et renvoie les nouvelles notifications.
-- p_compte : vrai si quelqu'un est connecté dans l'appli, faux sinon, null si on ne sait pas
-- (tâche de fond Android) : on garde alors le compte déjà connu.
create or replace function public.notifs_recevoir(p_jeton uuid, p_plateforme text, p_langue text, p_depuis bigint, p_compte boolean default null)
returns jsonb
language plpgsql security definer set search_path = '' as $$
declare uid uuid; ap record; res jsonb; ids bigint[]; dernier bigint;
begin
  if p_jeton is null or p_plateforme not in ('android', 'web', 'site') then raise exception 'appareil invalide'; end if;
  insert into public.appareils as a (jeton, user_id, plateforme, langue)
    values (p_jeton, case when p_compte then auth.uid() end, p_plateforme, left(p_langue, 5))
    on conflict (jeton) do update set
      vu = now(), plateforme = excluded.plateforme, langue = coalesce(excluded.langue, a.langue),
      user_id = case when p_compte is null then a.user_id when p_compte then auth.uid() else null end
    returning * into ap;
  uid := ap.user_id;
  select coalesce(max(id), 0) into dernier from public.notifs;
  select coalesce(jsonb_agg(jsonb_build_object('id', n.id, 'cree', n.cree, 'textes', n.textes, 'lien', n.lien) order by n.id), '[]'::jsonb),
         array_agg(n.id)
    into res, ids
    from public.notifs n
    where n.expire > now()
      and (case when p_depuis is null or p_depuis <= 0 then n.cree > now() - interval '1 day' else n.id > p_depuis end)
      and (n.cible is null or n.cible = uid)
      and (n.plateformes = 'tous' or n.plateformes = case when p_plateforme = 'android' then 'android' else 'web' end);
  if ids is not null then
    update public.notifs set recus = recus + 1 where id = any(ids);
  end if;
  return jsonb_build_object('dernier', dernier, 'notifs', res);
end $$;
revoke all on function public.notifs_recevoir(uuid, text, text, bigint, boolean) from public;
grant execute on function public.notifs_recevoir(uuid, text, text, bigint, boolean) to anon, authenticated;

create or replace function public.admin_notif_envoyer(p_textes jsonb, p_cible uuid, p_plateformes text, p_lien text, p_heures integer)
returns bigint
language plpgsql security definer set search_path = '' as $$
declare v_id bigint; t jsonb := '{}'::jsonb; l text;
begin
  perform public.admin_verifier();
  foreach l in array array['fr', 'en', 'de', 'es'] loop
    if coalesce(trim(p_textes->l->>'titre'), '') <> '' or coalesce(trim(p_textes->l->>'message'), '') <> '' then
      t := t || jsonb_build_object(l, jsonb_build_object(
        'titre', left(coalesce(trim(p_textes->l->>'titre'), ''), 80),
        'message', left(coalesce(trim(p_textes->l->>'message'), ''), 400)));
    end if;
  end loop;
  if not t ? 'fr' or coalesce(t->'fr'->>'titre', '') = '' then raise exception 'titre en français requis'; end if;
  insert into public.notifs (textes, cible, plateformes, lien, expire, auteur)
    values (t, p_cible, coalesce(p_plateformes, 'tous'), nullif(p_lien, ''),
            now() + make_interval(hours => least(greatest(coalesce(p_heures, 72), 1), 720)), auth.uid())
    returning notifs.id into v_id;
  return v_id;
end $$;

create or replace function public.admin_notifs() returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  perform public.admin_verifier();
  return coalesce((select jsonb_agg(jsonb_build_object('id', n.id, 'cree', n.cree, 'textes', n.textes,
      'cible', p.pseudo, 'plateformes', n.plateformes, 'lien', n.lien, 'expire', n.expire, 'recus', n.recus) order by n.id desc)
    from (select * from public.notifs order by id desc limit 100) n
    left join public.progression p on p.user_id = n.cible), '[]'::jsonb);
end $$;

-- Retirer une notification : les appareils qui ne l'ont pas encore reçue ne la verront pas.
create or replace function public.admin_notif_retirer(p_id bigint) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform public.admin_verifier();
  update public.notifs set expire = now() where id = p_id;
end $$;

revoke all on function public.admin_stats(), public.admin_utilisateurs(), public.admin_utilisateur(uuid),
  public.admin_modifier(uuid, jsonb), public.admin_ligue(uuid, integer, integer), public.admin_pseudo(uuid, text),
  public.admin_suspendre(uuid, integer), public.admin_supprimer(uuid), public.admin_avis(), public.admin_avis_supprimer(bigint),
  public.admin_plus(), public.admin_notif_envoyer(jsonb, uuid, text, text, integer), public.admin_notifs(),
  public.admin_notif_retirer(bigint) from public, anon;
grant execute on function public.admin_stats(), public.admin_utilisateurs(), public.admin_utilisateur(uuid),
  public.admin_modifier(uuid, jsonb), public.admin_ligue(uuid, integer, integer), public.admin_pseudo(uuid, text),
  public.admin_suspendre(uuid, integer), public.admin_supprimer(uuid), public.admin_avis(), public.admin_avis_supprimer(bigint),
  public.admin_plus(), public.admin_notif_envoyer(jsonb, uuid, text, text, integer), public.admin_notifs(),
  public.admin_notif_retirer(bigint) to authenticated;


-- Liste d'amis : les XP sont lus sans erreur même si une valeur enregistrée est énorme.
create or replace function public.amis_liste() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid(); sem date := public.ligue_semaine();
begin
  if uid is null then raise exception 'connexion requise'; end if;
  return jsonb_build_object(
    'amis', coalesce((select jsonb_agg(jsonb_build_object(
        'id', o.autre, 'pseudo', coalesce(p.pseudo, 'Anonyme'),
        'xp', least(public.xp_de(p.etat), 2000000000)::int,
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

-- Site de présentation : les annonces pour tout le monde encore actives, sans identifiant d'appareil.
create or replace function public.notifs_publiques() returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', n.id, 'textes', n.textes, 'lien', n.lien) order by n.id desc), '[]'::jsonb)
  from (select * from public.notifs
        where cible is null and plateformes in ('tous', 'web') and expire > now()
        order by id desc limit 3) n;
$$;
revoke all on function public.notifs_publiques() from public;
grant execute on function public.notifs_publiques() to anon, authenticated;

-- Annonces instantanées : à chaque nouvelle annonce, la base prévient le canal Realtime public
-- « annonces » (sans contenu). L'appli Android connectée va alors chercher l'annonce.
create or replace function public.notifs_signal() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  perform realtime.send(jsonb_build_object('id', new.id), 'annonce', 'annonces', false);
  return new;
exception when others then return new;
end $$;
revoke all on function public.notifs_signal() from public, anon, authenticated;
drop trigger if exists notifs_signal on public.notifs;
create trigger notifs_signal after insert on public.notifs for each row execute function public.notifs_signal();

-- ============================================================
-- Pubs maison (vidéos) pour les comptes sans Tuply Plus, gérées depuis le tableau de bord admin.
-- Pas de régie ni de traceur : les vidéos sont chez nous, on compte seulement les vues et les clics.
-- ============================================================
create table if not exists public.pubs (
  id bigint generated always as identity primary key,
  cree timestamptz not null default now(),
  titre text not null check (char_length(titre) between 1 and 80),
  video text not null,                 -- chemin dans l'appli (pubs/x.mp4) ou URL du stockage Supabase
  chemin_stockage text,                -- fichier dans le bucket « pubs », pour le supprimer avec la pub
  lien text check (char_length(lien) <= 300),   -- bouton « En savoir plus » (facultatif)
  texte_bouton text check (char_length(texte_bouton) <= 30),
  actif boolean not null default true,
  poids smallint not null default 1 check (poids between 1 and 10),  -- plus il est haut, plus elle passe souvent
  debut timestamptz, fin timestamptz,  -- période de diffusion (facultatif)
  plateformes text not null default 'tous' check (plateformes in ('tous', 'android', 'web')),
  vues integer not null default 0,
  finies integer not null default 0,
  clics integer not null default 0
);
create table if not exists public.pubs_reglages (
  id boolean primary key default true check (id),
  actif boolean not null default true,
  toutes_les integer not null default 2 check (toutes_les between 1 and 20),        -- une pub toutes les N leçons
  intervalle_min integer not null default 10 check (intervalle_min between 0 and 1440), -- minutes mini entre deux pubs
  passer_apres integer not null default 5 check (passer_apres between 0 and 60),    -- secondes avant « Passer »
  max_jour integer not null default 6 check (max_jour between 1 and 50),
  premieres_lecons integer not null default 3 check (premieres_lecons between 0 and 50), -- pas de pub au début
  son boolean not null default false
);
insert into public.pubs_reglages (id) values (true) on conflict do nothing;
insert into public.pubs (titre, video, lien, texte_bouton)
  select 'SVG Studios', 'pubs/svg-studios.mp4', null, null
  where not exists (select 1 from public.pubs);

revoke all on table public.pubs, public.pubs_reglages from anon, authenticated;
alter table public.pubs enable row level security;
alter table public.pubs_reglages enable row level security;

-- Lu par l'appli : réglages et pubs actives (sans les compteurs)
create or replace function public.pubs_config(p_plateforme text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'reglages', (select to_jsonb(r) - 'id' from public.pubs_reglages r),
    'pubs', coalesce((select jsonb_agg(jsonb_build_object('id', id, 'titre', titre, 'video', video, 'lien', lien,
        'texte_bouton', texte_bouton, 'poids', poids))
      from public.pubs where actif and (debut is null or debut <= now()) and (fin is null or fin > now())
        and (plateformes = 'tous' or plateformes = case when p_plateforme = 'android' then 'android' else 'web' end)), '[]'::jsonb));
$$;
-- Compteurs : vue, vue jusqu'au bout, clic
create or replace function public.pub_stat(p_id bigint, p_quoi text) returns void
language sql security definer set search_path = '' as $$
  update public.pubs set
    vues = vues + (p_quoi = 'vue')::int, finies = finies + (p_quoi = 'finie')::int, clics = clics + (p_quoi = 'clic')::int
  where id = p_id;
$$;
revoke all on function public.pubs_config(text), public.pub_stat(bigint, text) from public;
grant execute on function public.pubs_config(text), public.pub_stat(bigint, text) to anon, authenticated;

create or replace function public.admin_pubs() returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  perform public.admin_verifier();
  return jsonb_build_object(
    'reglages', (select to_jsonb(r) - 'id' from public.pubs_reglages r),
    'pubs', coalesce((select jsonb_agg(to_jsonb(p) order by p.id desc) from public.pubs p), '[]'::jsonb));
end $$;
create or replace function public.admin_pubs_reglages(p jsonb) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform public.admin_verifier();
  update public.pubs_reglages set
    actif = coalesce((p->>'actif')::boolean, actif),
    toutes_les = coalesce((p->>'toutes_les')::int, toutes_les),
    intervalle_min = coalesce((p->>'intervalle_min')::int, intervalle_min),
    passer_apres = coalesce((p->>'passer_apres')::int, passer_apres),
    max_jour = coalesce((p->>'max_jour')::int, max_jour),
    premieres_lecons = coalesce((p->>'premieres_lecons')::int, premieres_lecons),
    son = coalesce((p->>'son')::boolean, son);
end $$;
-- Crée (p_id null) ou modifie une pub
create or replace function public.admin_pub_enregistrer(p_id bigint, p jsonb) returns bigint
language plpgsql security definer set search_path = '' as $$
declare v bigint := p_id;
begin
  perform public.admin_verifier();
  if v is null then
    insert into public.pubs (titre, video, chemin_stockage) values (p->>'titre', p->>'video', p->>'chemin_stockage') returning id into v;
  end if;
  update public.pubs set
    titre = coalesce(nullif(trim(p->>'titre'), ''), titre),
    lien = case when p ? 'lien' then nullif(trim(p->>'lien'), '') else lien end,
    texte_bouton = case when p ? 'texte_bouton' then nullif(trim(p->>'texte_bouton'), '') else texte_bouton end,
    actif = coalesce((p->>'actif')::boolean, actif),
    poids = coalesce((p->>'poids')::smallint, poids),
    plateformes = coalesce(p->>'plateformes', plateformes),
    debut = case when p ? 'debut' then nullif(p->>'debut', '')::timestamptz else debut end,
    fin = case when p ? 'fin' then nullif(p->>'fin', '')::timestamptz else fin end
  where id = v;
  return v;
end $$;
create or replace function public.admin_pub_supprimer(p_id bigint) returns text
language plpgsql security definer set search_path = '' as $$
declare c text;
begin
  perform public.admin_verifier();
  delete from public.pubs where id = p_id returning chemin_stockage into c;
  return c;  -- l'appli supprime ensuite le fichier du stockage
end $$;
create or replace function public.admin_pub_remettre_stats(p_id bigint) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform public.admin_verifier();
  update public.pubs set vues = 0, finies = 0, clics = 0 where id = p_id;
end $$;
revoke all on function public.admin_pubs(), public.admin_pubs_reglages(jsonb), public.admin_pub_enregistrer(bigint, jsonb),
  public.admin_pub_supprimer(bigint), public.admin_pub_remettre_stats(bigint) from public, anon;
grant execute on function public.admin_pubs(), public.admin_pubs_reglages(jsonb), public.admin_pub_enregistrer(bigint, jsonb),
  public.admin_pub_supprimer(bigint), public.admin_pub_remettre_stats(bigint) to authenticated;

-- Stockage des vidéos importées depuis le tableau de bord : lecture publique, écriture admin seulement.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
  values ('pubs', 'pubs', true, 52428800, array['video/mp4', 'video/webm', 'video/quicktime'])
  on conflict (id) do update set public = true, file_size_limit = 52428800, allowed_mime_types = excluded.allowed_mime_types;
drop policy if exists "pubs : admin ajoute" on storage.objects;
create policy "pubs : admin ajoute" on storage.objects for insert to authenticated
  with check (bucket_id = 'pubs' and public.est_admin());
drop policy if exists "pubs : admin supprime" on storage.objects;
create policy "pubs : admin supprime" on storage.objects for delete to authenticated
  using (bucket_id = 'pubs' and public.est_admin());
drop policy if exists "pubs : admin voit" on storage.objects;
create policy "pubs : admin voit" on storage.objects for select to authenticated
  using (bucket_id = 'pubs' and public.est_admin());

-- Pub contre une vie : nombre maximum de vies récupérables par jour en regardant une pub (0 : désactivé)
alter table public.pubs_reglages add column if not exists vie_max_jour integer not null default 3 check (vie_max_jour between 0 and 20);
create or replace function public.admin_pubs_reglages(p jsonb) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform public.admin_verifier();
  update public.pubs_reglages set
    actif = coalesce((p->>'actif')::boolean, actif),
    toutes_les = coalesce((p->>'toutes_les')::int, toutes_les),
    intervalle_min = coalesce((p->>'intervalle_min')::int, intervalle_min),
    passer_apres = coalesce((p->>'passer_apres')::int, passer_apres),
    max_jour = coalesce((p->>'max_jour')::int, max_jour),
    premieres_lecons = coalesce((p->>'premieres_lecons')::int, premieres_lecons),
    son = coalesce((p->>'son')::boolean, son),
    vie_max_jour = coalesce((p->>'vie_max_jour')::int, vie_max_jour);
end $$;

-- Python dans la vraie vie : programmes différents par jour sans Tuply Plus (réglé dans l'admin, onglet Plus)
alter table public.pubs_reglages add column if not exists vraie_vie_max_jour integer not null default 2 check (vraie_vie_max_jour between 0 and 8);
create or replace function public.admin_pubs_reglages(p jsonb) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform public.admin_verifier();
  update public.pubs_reglages set
    actif = coalesce((p->>'actif')::boolean, actif),
    toutes_les = coalesce((p->>'toutes_les')::int, toutes_les),
    intervalle_min = coalesce((p->>'intervalle_min')::int, intervalle_min),
    passer_apres = coalesce((p->>'passer_apres')::int, passer_apres),
    max_jour = coalesce((p->>'max_jour')::int, max_jour),
    premieres_lecons = coalesce((p->>'premieres_lecons')::int, premieres_lecons),
    son = coalesce((p->>'son')::boolean, son),
    vie_max_jour = coalesce((p->>'vie_max_jour')::int, vie_max_jour),
    vraie_vie_max_jour = coalesce((p->>'vraie_vie_max_jour')::int, vraie_vie_max_jour);
end $$;
create or replace function public.admin_plus() returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  perform public.admin_verifier();
  return jsonb_build_object(
    'codes_actifs', (select count(*) from public.plus_codes where actif),
    'essais_rates_24h', (select count(*) from public.plus_essais where not reussi and cree > now() - interval '1 day'),
    'vraie_vie_max_jour', (select vraie_vie_max_jour from public.pubs_reglages),
    'activations', coalesce((select jsonb_agg(jsonb_build_object('cree', cree, 'pseudo', pseudo, 'email', email,
        'version', version, 'plateforme', plateforme) order by cree desc)
      from (select * from public.plus_activations order by cree desc limit 200) a), '[]'::jsonb));
end $$;

-- Thème Noël : auto (1er déc. au 6 janv.), on ou off. Réglé dans l'admin, onglet Pubs.
alter table public.pubs_reglages add column if not exists noel_mode text not null default 'auto' check (noel_mode in ('auto','on','off'));
create or replace function public.admin_pubs_reglages(p jsonb) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform public.admin_verifier();
  update public.pubs_reglages set
    actif = coalesce((p->>'actif')::boolean, actif),
    toutes_les = coalesce((p->>'toutes_les')::int, toutes_les),
    intervalle_min = coalesce((p->>'intervalle_min')::int, intervalle_min),
    passer_apres = coalesce((p->>'passer_apres')::int, passer_apres),
    max_jour = coalesce((p->>'max_jour')::int, max_jour),
    premieres_lecons = coalesce((p->>'premieres_lecons')::int, premieres_lecons),
    son = coalesce((p->>'son')::boolean, son),
    vie_max_jour = coalesce((p->>'vie_max_jour')::int, vie_max_jour),
    vraie_vie_max_jour = coalesce((p->>'vraie_vie_max_jour')::int, vraie_vie_max_jour),
    noel_mode = coalesce(p->>'noel_mode', noel_mode);
end $$;

-- ============================================================
-- Mises à jour : notification instantanée quand une nouvelle version de l'APK est publiée.
-- Appelée par la publication du site (GitHub Actions) avec la clé serveur, rangée dans les secrets GitHub.
-- Une seule annonce par version. Le lien « params » ouvre Paramètres › Mise à jour.
-- ============================================================
alter table public.notifs drop constraint if exists notifs_lien_check;
alter table public.notifs add constraint notifs_lien_check
  check (lien in ('home', 'defis', 'quetes', 'ligue', 'profil', 'serie', 'plus', 'avis', 'params'));

create table if not exists public.maj_annonces (
  code integer primary key,
  nom text not null,
  notif bigint references public.notifs (id) on delete set null,
  cree timestamptz not null default now()
);
revoke all on table public.maj_annonces from anon, authenticated;
alter table public.maj_annonces enable row level security;

create or replace function public.maj_annoncer(p_code integer, p_nom text, p_notes jsonb default '{}'::jsonb)
returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v_id bigint; t jsonb := '{}'::jsonb; l text; liste text;
  titres jsonb := '{"fr": "Tuply {} est disponible", "en": "Tuply {} is available", "de": "Tuply {} ist da", "es": "Tuply {} ya está disponible"}';
  vide jsonb := '{"fr": "Ouvre Paramètres › Mise à jour pour l''installer.", "en": "Open Settings › Update to install it.", "de": "Öffne Einstellungen › Update, um sie zu installieren.", "es": "Abre Ajustes › Actualización para instalarla."}';
begin
  if p_code is null or p_code <= 0 or coalesce(trim(p_nom), '') = '' then raise exception 'version invalide'; end if;
  if exists (select 1 from public.maj_annonces where code = p_code) then
    return jsonb_build_object('envoye', false, 'raison', 'déjà annoncée');
  end if;
  if exists (select 1 from public.maj_annonces where code > p_code) then
    return jsonb_build_object('envoye', false, 'raison', 'version plus récente déjà annoncée');
  end if;
  foreach l in array array['fr', 'en', 'de', 'es'] loop
    select string_agg('• ' || x, E'\n') into liste
      from jsonb_array_elements_text(case when jsonb_typeof(coalesce(p_notes->l, p_notes->'fr')) = 'array'
                                          then coalesce(p_notes->l, p_notes->'fr') else '[]'::jsonb end) x;
    t := t || jsonb_build_object(l, jsonb_build_object(
      'titre', left(replace(titres->>l, '{}', left(trim(p_nom), 20)), 80),
      'message', left(coalesce(liste, vide->>l), 400)));
  end loop;
  insert into public.notifs (textes, plateformes, lien, expire)
    values (t, 'android', 'params', now() + interval '7 days')
    returning id into v_id;
  insert into public.maj_annonces (code, nom, notif) values (p_code, left(trim(p_nom), 20), v_id);
  return jsonb_build_object('envoye', true, 'notif', v_id);
end $$;
revoke all on function public.maj_annoncer(integer, text, jsonb) from public, anon, authenticated;
grant execute on function public.maj_annoncer(integer, text, jsonb) to service_role;

-- ============================================================
-- Tuply Plus sur le compte : offert depuis l'admin (1 mois, 1 an, à vie) ou retiré.
-- Une ligne dans plus_statut a priorité ; sinon une activation par code donne Plus.
-- ============================================================
create table if not exists public.plus_statut (
  user_id uuid primary key references auth.users(id) on delete cascade,
  actif boolean not null,
  jusqu timestamptz,            -- null = à vie
  maj timestamptz not null default now()
);
alter table public.plus_statut enable row level security;
revoke all on table public.plus_statut from anon, authenticated;

create or replace function public.a_plus(p_id uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select case
    when s.user_id is not null then jsonb_build_object('plus', s.actif and (s.jusqu is null or s.jusqu > now()),
      'jusqu', s.jusqu, 'source', case when s.actif then 'offert' else 'retire' end)
    when exists (select 1 from public.plus_activations a where a.user_id = p_id) then jsonb_build_object('plus', true, 'jusqu', null, 'source', 'code')
    else jsonb_build_object('plus', false, 'jusqu', null, 'source', null) end
  from (select 1) x left join public.plus_statut s on s.user_id = p_id;
$$;
revoke all on function public.a_plus(uuid) from public, anon, authenticated;

create or replace function public.mon_plus() returns jsonb
language sql stable security definer set search_path = '' as $$
  select public.a_plus(auth.uid());
$$;
revoke all on function public.mon_plus() from public, anon;
grant execute on function public.mon_plus() to authenticated;

-- p_duree : 'mois', 'an', 'vie' ou 'retirer'
create or replace function public.admin_offrir_plus(p_id uuid, p_duree text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare base timestamptz;
begin
  perform public.admin_verifier();
  if p_duree = 'retirer' then
    insert into public.plus_statut (user_id, actif, jusqu) values (p_id, false, null)
    on conflict (user_id) do update set actif = false, jusqu = null, maj = now();
  elsif p_duree in ('mois', 'an', 'vie') then
    select greatest(now(), coalesce(case when s.actif then s.jusqu end, now())) into base from public.plus_statut s where s.user_id = p_id;
    base := coalesce(base, now());
    insert into public.plus_statut (user_id, actif, jusqu)
    values (p_id, true, case p_duree when 'vie' then null when 'an' then base + interval '1 year' else base + interval '1 month' end)
    on conflict (user_id) do update set actif = true, jusqu = excluded.jusqu, maj = now();
  else raise exception 'durée inconnue';
  end if;
  return public.a_plus(p_id);
end $$;
revoke all on function public.admin_offrir_plus(uuid, text) from public, anon;
grant execute on function public.admin_offrir_plus(uuid, text) to authenticated;

create or replace function public.admin_plus_de(p_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.admin_verifier();
  return public.a_plus(p_id);
end $$;
revoke all on function public.admin_plus_de(uuid) from public, anon;
grant execute on function public.admin_plus_de(uuid) to authenticated;

-- ============================================================
-- Notifications personnelles : demandes d'ami, ami accepté, dépassé en ligue ou par un ami,
-- Tuply Plus offert. Elles passent par la même table que les annonces (cible = la personne),
-- donc elles arrivent sur tous les appareils reliés au compte, appli fermée comprise (Android).
-- Réglage par appareil : Paramètres › Notifications › Amis et ligue (notifs_preferences).
-- ============================================================
alter table public.notifs add column if not exists genre text not null default 'annonce';
alter table public.notifs drop constraint if exists notifs_genre_check;
alter table public.notifs add constraint notifs_genre_check
  check (genre in ('annonce', 'ami_demande', 'ami_accepte', 'ligue_depasse', 'ami_depasse', 'plus_offert'));
create index if not exists notifs_cible_genre on public.notifs (cible, genre, cree) where cible is not null;

alter table public.appareils add column if not exists annonces boolean not null default true;
alter table public.appareils add column if not exists sociales boolean not null default true;

-- Préférences de l'appareil (annonces de l'équipe, notifications d'amis et de ligue).
create or replace function public.notifs_preferences(p_jeton uuid, p_plateforme text, p_annonces boolean, p_sociales boolean)
returns void
language plpgsql security definer set search_path = '' as $$
begin
  if p_jeton is null or p_plateforme not in ('android', 'web', 'site') then raise exception 'appareil invalide'; end if;
  insert into public.appareils as a (jeton, plateforme, annonces, sociales)
    values (p_jeton, p_plateforme, coalesce(p_annonces, true), coalesce(p_sociales, true))
    on conflict (jeton) do update set
      annonces = coalesce(p_annonces, a.annonces), sociales = coalesce(p_sociales, a.sociales), vu = now();
end $$;
revoke all on function public.notifs_preferences(uuid, text, boolean, boolean) from public;
grant execute on function public.notifs_preferences(uuid, text, boolean, boolean) to anon, authenticated;

-- Même fonction qu'avant, avec le genre de chaque notification et les préférences de l'appareil.
create or replace function public.notifs_recevoir(p_jeton uuid, p_plateforme text, p_langue text, p_depuis bigint, p_compte boolean default null)
returns jsonb
language plpgsql security definer set search_path = '' as $$
declare uid uuid; ap record; res jsonb; ids bigint[]; dernier bigint;
begin
  if p_jeton is null or p_plateforme not in ('android', 'web', 'site') then raise exception 'appareil invalide'; end if;
  insert into public.appareils as a (jeton, user_id, plateforme, langue)
    values (p_jeton, case when p_compte then auth.uid() end, p_plateforme, left(p_langue, 5))
    on conflict (jeton) do update set
      vu = now(), plateforme = excluded.plateforme, langue = coalesce(excluded.langue, a.langue),
      user_id = case when p_compte is null then a.user_id when p_compte then auth.uid() else null end
    returning * into ap;
  uid := ap.user_id;
  select coalesce(max(id), 0) into dernier from public.notifs;
  select coalesce(jsonb_agg(jsonb_build_object('id', n.id, 'cree', n.cree, 'textes', n.textes, 'lien', n.lien, 'genre', n.genre) order by n.id), '[]'::jsonb),
         array_agg(n.id)
    into res, ids
    from public.notifs n
    where n.expire > now()
      and (case when p_depuis is null or p_depuis <= 0 then n.cree > now() - interval '1 day' else n.id > p_depuis end)
      and (n.cible is null or n.cible = uid)
      and (n.plateformes = 'tous' or n.plateformes = case when p_plateforme = 'android' then 'android' else 'web' end)
      and (case when n.genre = 'annonce' then ap.annonces else ap.sociales end);
  if ids is not null then
    update public.notifs set recus = recus + 1 where id = any(ids);
  end if;
  return jsonb_build_object('dernier', dernier, 'notifs', res);
end $$;

-- L'admin ne voit que les annonces envoyées à la main, pas les notifications personnelles.
create or replace function public.admin_notifs() returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  perform public.admin_verifier();
  return coalesce((select jsonb_agg(jsonb_build_object('id', n.id, 'cree', n.cree, 'textes', n.textes,
      'cible', p.pseudo, 'plateformes', n.plateformes, 'lien', n.lien, 'expire', n.expire, 'recus', n.recus) order by n.id desc)
    from (select * from public.notifs where genre = 'annonce' order by id desc limit 100) n
    left join public.progression p on p.user_id = n.cible), '[]'::jsonb);
end $$;

-- Envoie une notification à une personne. « {} » dans les textes est remplacé par p_nom.
-- p_delai : pas de deuxième notification du même genre à la même personne avant ce délai.
create or replace function public.notif_perso(p_cible uuid, p_genre text, p_textes jsonb, p_nom text, p_lien text, p_delai interval default null)
returns void
language plpgsql security definer set search_path = '' as $$
declare t jsonb := '{}'::jsonb; l text; nom text := left(coalesce(nullif(trim(p_nom), ''), 'Anonyme'), 30);
begin
  if p_cible is null then return; end if;
  if p_delai is not null and exists (select 1 from public.notifs
      where cible = p_cible and genre = p_genre and cree > now() - p_delai) then
    return;
  end if;
  foreach l in array array['fr', 'en', 'de', 'es'] loop
    if p_textes ? l then
      t := t || jsonb_build_object(l, jsonb_build_object(
        'titre', left(replace(p_textes->l->>'titre', '{}', nom), 80),
        'message', left(replace(coalesce(p_textes->l->>'message', ''), '{}', nom), 400)));
    end if;
  end loop;
  insert into public.notifs (textes, cible, genre, lien, expire)
    values (t, p_cible, p_genre, p_lien, now() + interval '3 days');
exception when others then null; -- une notification ratée ne doit jamais bloquer l'action
end $$;
revoke all on function public.notif_perso(uuid, text, jsonb, text, text, interval) from public, anon, authenticated;

create or replace function public.pseudo_de(p_id uuid) returns text
language sql stable security definer set search_path = '' as $$
  select coalesce((select pseudo from public.progression where user_id = p_id), 'Anonyme');
$$;
revoke all on function public.pseudo_de(uuid) from public, anon, authenticated;

-- Amis : demande reçue, demande acceptée.
create or replace function public.amis_notifier() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' and not new.accepte then
    perform public.notif_perso(new.a, 'ami_demande', '{
      "fr": {"titre": "Nouvelle demande d''ami", "message": "{} veut être ton ami sur Tuply. Réponds dans ton Profil."},
      "en": {"titre": "New friend request", "message": "{} wants to be your friend on Tuply. Answer in your Profile."},
      "de": {"titre": "Neue Freundschaftsanfrage", "message": "{} möchte auf Tuply mit dir befreundet sein. Antworte in deinem Profil."},
      "es": {"titre": "Nueva solicitud de amistad", "message": "{} quiere ser tu amigo en Tuply. Responde en tu Perfil."}}'::jsonb,
      public.pseudo_de(new.de), 'profil');
  elsif tg_op = 'UPDATE' and new.accepte and not old.accepte then
    perform public.notif_perso(new.de, 'ami_accepte', '{
      "fr": {"titre": "{} a accepté ta demande", "message": "Vous êtes maintenant amis : compare vos XP dans ton Profil."},
      "en": {"titre": "{} accepted your request", "message": "You are now friends: compare your XP in your Profile."},
      "de": {"titre": "{} hat deine Anfrage angenommen", "message": "Ihr seid jetzt Freunde: Vergleicht eure XP in deinem Profil."},
      "es": {"titre": "{} aceptó tu solicitud", "message": "Ahora sois amigos: compara vuestros XP en tu Perfil."}}'::jsonb,
      public.pseudo_de(new.a), 'profil');
  end if;
  return new;
end $$;
revoke all on function public.amis_notifier() from public, anon, authenticated;
drop trigger if exists amis_notifier on public.amis;
create trigger amis_notifier after insert or update of accepte on public.amis
  for each row execute function public.amis_notifier();

-- Ligue : quand tes XP de la semaine passent devant quelqu'un de ton groupe ou un ami,
-- il est prévenu (au plus une fois toutes les 6 heures, pour ne pas spammer).
create or replace function public.ligue_notifier() returns trigger
language plpgsql security definer set search_path = '' as $$
declare r record; nom text; deja uuid[] := array[]::uuid[];
begin
  if new.xp <= old.xp then return new; end if;
  nom := public.pseudo_de(new.user_id);
  for r in select user_id from public.ligue_membres
      where groupe_id = new.groupe_id and user_id <> new.user_id
        and xp > 0 and xp >= old.xp and xp < new.xp loop
    perform public.notif_perso(r.user_id, 'ligue_depasse', '{
      "fr": {"titre": "{} t''a dépassé en ligue", "message": "Une leçon rapide et tu reprends ta place !"},
      "en": {"titre": "{} passed you in the league", "message": "One quick lesson and you get your spot back!"},
      "de": {"titre": "{} hat dich in der Liga überholt", "message": "Eine kurze Lektion und du holst dir deinen Platz zurück!"},
      "es": {"titre": "{} te ha adelantado en la liga", "message": "¡Una lección rápida y recuperas tu puesto!"}}'::jsonb,
      nom, 'ligue', interval '6 hours');
    deja := deja || r.user_id;
  end loop;
  for r in select lm.user_id from public.amis x
      join public.ligue_membres lm on lm.user_id = case when x.de = new.user_id then x.a else x.de end and lm.semaine = new.semaine
      where x.accepte and (x.de = new.user_id or x.a = new.user_id)
        and lm.xp > 0 and lm.xp >= old.xp and lm.xp < new.xp and not (lm.user_id = any(deja)) loop
    perform public.notif_perso(r.user_id, 'ami_depasse', '{
      "fr": {"titre": "{} t''a dépassé cette semaine", "message": "Ton ami a plus d''XP que toi cette semaine. Tu relèves le défi ?"},
      "en": {"titre": "{} passed you this week", "message": "Your friend has more XP than you this week. Up for the challenge?"},
      "de": {"titre": "{} hat dich diese Woche überholt", "message": "Dein Freund hat diese Woche mehr XP als du. Nimmst du die Herausforderung an?"},
      "es": {"titre": "{} te ha adelantado esta semana", "message": "Tu amigo tiene más XP que tú esta semana. ¿Aceptas el reto?"}}'::jsonb,
      nom, 'profil', interval '12 hours');
  end loop;
  return new;
exception when others then return new;
end $$;
revoke all on function public.ligue_notifier() from public, anon, authenticated;
drop trigger if exists ligue_notifier on public.ligue_membres;
create trigger ligue_notifier after update of xp on public.ligue_membres
  for each row execute function public.ligue_notifier();

-- Tuply Plus offert depuis l'admin.
create or replace function public.plus_notifier() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.actif and (tg_op = 'INSERT' or not old.actif or new.jusqu is distinct from old.jusqu) then
    perform public.notif_perso(new.user_id, 'plus_offert', '{
      "fr": {"titre": "Tuply Plus t''est offert !", "message": "Vies illimitées, plus de gels de série et défis à volonté : profite de Tuply Plus."},
      "en": {"titre": "You got Tuply Plus for free!", "message": "Unlimited lives, more streak freezes and unlimited challenges: enjoy Tuply Plus."},
      "de": {"titre": "Tuply Plus geschenkt!", "message": "Unbegrenzte Leben, mehr Serien-Freezes und unbegrenzte Challenges: Viel Spaß mit Tuply Plus."},
      "es": {"titre": "¡Te regalan Tuply Plus!", "message": "Vidas ilimitadas, más protectores de racha y retos ilimitados: disfruta de Tuply Plus."}}'::jsonb,
      null, 'plus');
  end if;
  return new;
end $$;
revoke all on function public.plus_notifier() from public, anon, authenticated;
drop trigger if exists plus_notifier on public.plus_statut;
create trigger plus_notifier after insert or update on public.plus_statut
  for each row execute function public.plus_notifier();
