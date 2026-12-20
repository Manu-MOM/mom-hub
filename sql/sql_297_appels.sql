-- =====================================================================
-- sql_297 — APPELS-BENEVOLES · Lot L2 : appels à bénévoles
-- FAIT FOI : Conception-APPELS-BENEVOLES-v1.md (gelé par Manu le 20/12/2026), §3–§4.
-- (Prévu « sql_296 » au FAIT FOI ; décalé d'un rang par le correctif sql_296.)
-- Contenu : 5 tables (appels, appel_plages, appel_invites, appel_reponses,
--           appel_dispos) + RLS + 2 aides internes + 6 RPC.
-- Additif : aucun objet existant n'est modifié.
-- Réutilise : has_role(text), est_staff(uuid), _vie_moi(), trigger_set_updated_at(),
--             personnes, categories (sondes S2, S3, S12, S14 ; sql_296).
-- =====================================================================

-- 1. Tables -------------------------------------------------------------
create table public.appels (
  id                uuid primary key default gen_random_uuid(),
  titre             text not null check (btrim(titre) <> ''),
  vie_evenement_id  uuid references public.vie_evenements(id) on delete restrict,
  consignes         text,
  lieu              text,
  responsable_id    uuid references public.personnes(id) on delete set null,
  date_limite       date,
  statut            text not null default 'ouvert',
  notes_internes    text,
  cree_par          uuid default public._vie_moi() references public.personnes(id) on delete set null,
  date_creation     timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  constraint appels_statut_check check (statut in ('ouvert','confirme','annule'))
);
comment on table public.appels is
  'APPELS-BENEVOLES (sql_297) — appel à bénévoles, rattaché ou non à un évènement extra-sportif. notes_internes jamais exposées.';
create index appels_vie_evenement_idx on public.appels (vie_evenement_id);
create trigger appels_set_updated_at before update on public.appels
  for each row execute function public.trigger_set_updated_at();

create table public.appel_plages (
  id           uuid primary key default gen_random_uuid(),
  appel_id     uuid not null references public.appels(id) on delete cascade,
  date         date not null,
  date_fin     date,
  heure_debut  time,
  heure_fin    time,
  libelle      text,
  nb_souhaite  integer not null default 1,
  constraint appel_plages_nb_check       check (nb_souhaite >= 0),               -- 0 = « tout le monde »
  constraint appel_plages_date_fin_check check (date_fin is null or date_fin >= date),
  constraint appel_plages_heures_check   check (
    heure_fin is null
    or (heure_debut is not null and (coalesce(date_fin, date) > date or heure_fin > heure_debut))
  )
);
create index appel_plages_appel_idx on public.appel_plages (appel_id, date);

create table public.appel_invites (
  appel_id               uuid not null references public.appels(id) on delete cascade,
  personne_id            uuid not null references public.personnes(id) on delete cascade,
  jeton                  text not null unique,
  date_invitation        timestamptz not null default now(),
  derniere_consultation  timestamptz,
  primary key (appel_id, personne_id)
);

create table public.appel_reponses (
  plage_id     uuid not null references public.appel_plages(id) on delete cascade,
  personne_id  uuid not null references public.personnes(id) on delete cascade,
  reponse      text not null,
  updated_at   timestamptz not null default now(),
  primary key (plage_id, personne_id),
  constraint appel_reponses_reponse_check check (reponse in ('oui','non','si_necessaire','partiel'))
);

create table public.appel_dispos (            -- sous-créneaux d'une réponse « partiel »
  id             uuid primary key default gen_random_uuid(),
  plage_id       uuid not null references public.appel_plages(id) on delete cascade,
  personne_id    uuid not null references public.personnes(id) on delete cascade,
  debut          timestamp not null,          -- heure de Paris, sans fuseau
  fin            timestamp not null,
  si_necessaire  boolean not null default false,
  constraint appel_dispos_ordre_check check (debut < fin)
);
create index appel_dispos_plage_idx on public.appel_dispos (plage_id, personne_id);

-- 2. RLS ----------------------------------------------------------------
alter table public.appels          enable row level security;
alter table public.appel_plages    enable row level security;
alter table public.appel_invites   enable row level security;   -- aucune politique : RPC seulement
alter table public.appel_reponses  enable row level security;   -- aucune politique : RPC seulement
alter table public.appel_dispos    enable row level security;   -- aucune politique : RPC seulement

create policy appels_admin_bureau on public.appels
  for all to authenticated
  using      (public.has_role('admin') or public.has_role('bureau'))
  with check (public.has_role('admin') or public.has_role('bureau'));

create policy appel_plages_admin_bureau on public.appel_plages
  for all to authenticated
  using      (public.has_role('admin') or public.has_role('bureau'))
  with check (public.has_role('admin') or public.has_role('bureau'));

-- 3. Aides internes (non exposées) ---------------------------------------
-- D1 : non archivé, hors externe partenaire, et staff OU parent OU majeur (date connue).
create function public._appel_invitable(p_personne uuid)
returns boolean language sql stable security definer set search_path = public
as $$
  select coalesce((
    select not p.est_archive
       and coalesce(p.type_personne, '') <> 'licencie_externe_partenaire'
       and ( public.est_staff(p.id)
             or p.categorie_personne = 'parent'
             or (p.date_naissance is not null
                 and p.date_naissance <= ((now() at time zone 'Europe/Paris')::date - interval '18 years')::date) )
    from public.personnes p where p.id = p_personne), false);
$$;

create function public._appel_nouveau_jeton()
returns text language sql volatile
as $$
  select replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', '');
$$;

revoke all on function public._appel_invitable(uuid) from public, anon, authenticated;
revoke all on function public._appel_nouveau_jeton() from public, anon, authenticated;

-- 4. RPC côté gestion (admin | bureau) -----------------------------------
create function public.appel_lister_invitables()
returns table (personne_id uuid, nom text, prenom text, groupe text,
               categorie_id uuid, categorie_code text, telephone text, email text)
language plpgsql stable security definer set search_path = public
as $$
begin
  if not (public.has_role('admin') or public.has_role('bureau')) then
    raise exception 'Droit insuffisant' using errcode = '42501';
  end if;
  return query
    select p.id, p.nom, p.prenom,
           case when public.est_staff(p.id) then 'staff'
                when p.categorie_personne = 'parent' then 'parent'
                else 'joueur_majeur' end,
           p.categorie_id, c.code, p.telephone_principal, p.email_principal
    from public.personnes p
    left join public.categories c on c.id = p.categorie_id
    where public._appel_invitable(p.id)
    order by p.nom, p.prenom;
end $$;

create function public.appel_definir_invites(p_appel uuid, p_personnes uuid[])
returns integer
language plpgsql security definer set search_path = public
as $$
declare v_hors uuid; n integer;
begin
  if not (public.has_role('admin') or public.has_role('bureau')) then
    raise exception 'Droit insuffisant' using errcode = '42501';
  end if;
  if not exists (select 1 from public.appels a where a.id = p_appel) then
    raise exception 'appel inconnu' using errcode = '02000';
  end if;
  p_personnes := coalesce(p_personnes, '{}'::uuid[]);
  select x into v_hors from unnest(p_personnes) x where not public._appel_invitable(x) limit 1;
  if v_hors is not null then
    raise exception 'personne hors perimetre : %', v_hors using errcode = '22023';
  end if;
  -- retrait : réponses et sous-créneaux des décochés, puis l'invitation
  delete from public.appel_dispos d using public.appel_plages pl
   where d.plage_id = pl.id and pl.appel_id = p_appel and not (d.personne_id = any (p_personnes));
  delete from public.appel_reponses r using public.appel_plages pl
   where r.plage_id = pl.id and pl.appel_id = p_appel and not (r.personne_id = any (p_personnes));
  delete from public.appel_invites i where i.appel_id = p_appel and not (i.personne_id = any (p_personnes));
  -- ajout des nouveaux, avec jeton
  insert into public.appel_invites (appel_id, personne_id, jeton)
  select p_appel, x, public._appel_nouveau_jeton()
  from (select distinct unnest(p_personnes) as x) s
  on conflict (appel_id, personne_id) do nothing;
  select count(*) into n from public.appel_invites i where i.appel_id = p_appel;
  return n;
end $$;

create function public.appel_regenerer_jeton(p_appel uuid, p_personne uuid)
returns text
language plpgsql security definer set search_path = public
as $$
declare v_jeton text := public._appel_nouveau_jeton();
begin
  if not (public.has_role('admin') or public.has_role('bureau')) then
    raise exception 'Droit insuffisant' using errcode = '42501';
  end if;
  update public.appel_invites set jeton = v_jeton, derniere_consultation = null
   where appel_id = p_appel and personne_id = p_personne;
  if not found then raise exception 'invitation inconnue' using errcode = '02000'; end if;
  return v_jeton;
end $$;

create function public.appel_tableau(p_appel uuid)
returns jsonb
language plpgsql stable security definer set search_path = public
as $$
declare a public.appels; v jsonb;
begin
  if not (public.has_role('admin') or public.has_role('bureau')) then
    raise exception 'Droit insuffisant' using errcode = '42501';
  end if;
  select * into a from public.appels where id = p_appel;
  if not found then return null; end if;
  select jsonb_build_object(
    'appel', to_jsonb(a),
    'evenement', (select jsonb_build_object('id', e.id, 'titre', e.titre, 'organisateur', e.organisateur,
                    'lieu', e.lieu, 'date_debut', e.date_debut, 'date_fin', e.date_fin,
                    'affiche_nom', e.affiche_nom, 'affiche_path', e.affiche_path)
                  from public.vie_evenements e where e.id = a.vie_evenement_id),
    'responsable', (select jsonb_build_object('id', p.id, 'nom', p.nom, 'prenom', p.prenom)
                    from public.personnes p where p.id = a.responsable_id),
    'plages', coalesce((select jsonb_agg(jsonb_build_object('id', pl.id, 'date', pl.date, 'date_fin', pl.date_fin,
                    'heure_debut', to_char(pl.heure_debut, 'HH24:MI'), 'heure_fin', to_char(pl.heure_fin, 'HH24:MI'),
                    'libelle', pl.libelle, 'nb_souhaite', pl.nb_souhaite)
                    order by pl.date, pl.heure_debut nulls first)
                  from public.appel_plages pl where pl.appel_id = p_appel), '[]'::jsonb),
    'invites', coalesce((select jsonb_agg(jsonb_build_object(
                    'personne_id', p.id, 'nom', p.nom, 'prenom', p.prenom,
                    'telephone', p.telephone_principal, 'email', p.email_principal,
                    'jeton', i.jeton, 'date_invitation', i.date_invitation,
                    'derniere_consultation', i.derniere_consultation,
                    'reponses', coalesce((select jsonb_agg(jsonb_build_object(
                        'plage_id', r.plage_id, 'reponse', r.reponse, 'updated_at', r.updated_at,
                        'dispos', coalesce((select jsonb_agg(jsonb_build_object(
                            'debut', to_char(d.debut, 'YYYY-MM-DD"T"HH24:MI'),
                            'fin', to_char(d.fin, 'YYYY-MM-DD"T"HH24:MI'),
                            'si_necessaire', d.si_necessaire) order by d.debut)
                          from public.appel_dispos d
                          where d.plage_id = r.plage_id and d.personne_id = p.id), '[]'::jsonb)))
                      from public.appel_reponses r join public.appel_plages pl on pl.id = r.plage_id
                      where pl.appel_id = p_appel and r.personne_id = p.id), '[]'::jsonb))
                    order by p.nom, p.prenom)
                  from public.appel_invites i join public.personnes p on p.id = i.personne_id
                  where i.appel_id = p_appel), '[]'::jsonb)
  ) into v;
  return v;
end $$;

-- 5. RPC côté bénévole (anon) ---------------------------------------------
-- Ne renvoie JAMAIS : réponses des autres, nb_souhaite, notes internes, téléphones, mails.
create function public.appel_get(p_jeton text)
returns jsonb
language plpgsql volatile security definer set search_path = public
as $$
declare i public.appel_invites; a public.appels; p record; v jsonb;
begin
  if p_jeton is null or length(p_jeton) <> 64 then return null; end if;
  select * into i from public.appel_invites where jeton = p_jeton;
  if not found then return null; end if;
  if not public._appel_invitable(i.personne_id) then return null; end if;
  select * into a from public.appels where id = i.appel_id;
  select pe.prenom, pe.nom into p from public.personnes pe where pe.id = i.personne_id;
  update public.appel_invites set derniere_consultation = now()
   where appel_id = i.appel_id and personne_id = i.personne_id;
  select jsonb_build_object(
    'invite', jsonb_build_object('prenom', p.prenom, 'nom', p.nom),
    'appel', jsonb_build_object('titre', a.titre, 'consignes', a.consignes, 'lieu', a.lieu,
        'responsable', (select btrim(r.prenom || ' ' || r.nom) from public.personnes r where r.id = a.responsable_id),
        'date_limite', a.date_limite, 'statut', a.statut,
        'clos', (a.statut <> 'ouvert')
                or (a.date_limite is not null and (now() at time zone 'Europe/Paris')::date > a.date_limite)),
    'evenement', (select jsonb_build_object('titre', e.titre, 'organisateur', e.organisateur, 'lieu', e.lieu,
                    'date_debut', e.date_debut, 'date_fin', e.date_fin, 'description', e.description,
                    'affiche_nom', e.affiche_nom, 'affiche_path', e.affiche_path)
                  from public.vie_evenements e where e.id = a.vie_evenement_id),
    'plages', coalesce((select jsonb_agg(jsonb_build_object('id', pl.id, 'date', pl.date, 'date_fin', pl.date_fin,
                    'heure_debut', to_char(pl.heure_debut, 'HH24:MI'), 'heure_fin', to_char(pl.heure_fin, 'HH24:MI'),
                    'libelle', pl.libelle) order by pl.date, pl.heure_debut nulls first)
                  from public.appel_plages pl where pl.appel_id = a.id), '[]'::jsonb),
    'reponses', coalesce((select jsonb_agg(jsonb_build_object('plage_id', r.plage_id, 'reponse', r.reponse,
                    'dispos', coalesce((select jsonb_agg(jsonb_build_object(
                        'debut', to_char(d.debut, 'YYYY-MM-DD"T"HH24:MI'),
                        'fin', to_char(d.fin, 'YYYY-MM-DD"T"HH24:MI'),
                        'si_necessaire', d.si_necessaire) order by d.debut)
                      from public.appel_dispos d
                      where d.plage_id = r.plage_id and d.personne_id = i.personne_id), '[]'::jsonb)))
                  from public.appel_reponses r join public.appel_plages pl on pl.id = r.plage_id
                  where pl.appel_id = a.id and r.personne_id = i.personne_id), '[]'::jsonb)
  ) into v;
  return v;
end $$;

create function public.appel_set(p_jeton text, p_reponses jsonb)
returns integer
language plpgsql volatile security definer set search_path = public
as $$
declare i public.appel_invites; a public.appels; r jsonb; d jsonb; pl public.appel_plages;
        n integer := 0; ds timestamp; df timestamp; ps timestamp; pe timestamp;
        rx constant text := '^[0-9]{4}-[0-9]{2}-[0-9]{2}[T ][0-2][0-9]:[0-5][0-9]$';
begin
  if p_jeton is null or length(p_jeton) <> 64 then raise exception 'lien inconnu'; end if;
  select * into i from public.appel_invites where jeton = p_jeton;
  if not found then raise exception 'lien inconnu'; end if;
  if not public._appel_invitable(i.personne_id) then raise exception 'lien inconnu'; end if;
  select * into a from public.appels where id = i.appel_id;
  if a.statut <> 'ouvert' then raise exception 'appel clos'; end if;
  if a.date_limite is not null and (now() at time zone 'Europe/Paris')::date > a.date_limite then
    raise exception 'date limite depassee';
  end if;
  if jsonb_typeof(p_reponses) is distinct from 'array' then raise exception 'reponses invalides'; end if;

  for r in select * from jsonb_array_elements(p_reponses) loop
    if coalesce(r->>'reponse', '') not in ('oui','non','si_necessaire','partiel') then continue; end if;
    if coalesce(r->>'plage_id', '') !~ '^[0-9a-fA-F-]{36}$' then continue; end if;
    select * into pl from public.appel_plages where id = (r->>'plage_id')::uuid and appel_id = a.id;
    if not found then continue; end if;

    if r->>'reponse' = 'partiel' then
      if pl.heure_debut is null or pl.heure_fin is null then raise exception 'plage sans horaires'; end if;
      ps := pl.date + pl.heure_debut;
      pe := coalesce(pl.date_fin, pl.date) + pl.heure_fin;
      if jsonb_typeof(r->'dispos') is distinct from 'array' or jsonb_array_length(r->'dispos') = 0 then
        raise exception 'aucun horaire propose';
      end if;
      for d in select * from jsonb_array_elements(r->'dispos') loop
        if coalesce(d->>'debut', '') !~ rx or coalesce(d->>'fin', '') !~ rx then raise exception 'horaire hors plage'; end if;
        ds := (d->>'debut')::timestamp; df := (d->>'fin')::timestamp;
        if ds >= df or ds < ps or df > pe then raise exception 'horaire hors plage'; end if;
      end loop;
    end if;

    insert into public.appel_reponses (plage_id, personne_id, reponse)
    values (pl.id, i.personne_id, r->>'reponse')
    on conflict (plage_id, personne_id) do update set reponse = excluded.reponse, updated_at = now();
    delete from public.appel_dispos where plage_id = pl.id and personne_id = i.personne_id;
    if r->>'reponse' = 'partiel' then
      insert into public.appel_dispos (plage_id, personne_id, debut, fin, si_necessaire)
      select pl.id, i.personne_id, (x->>'debut')::timestamp, (x->>'fin')::timestamp,
             coalesce((x->>'si_necessaire')::boolean, false)
      from jsonb_array_elements(r->'dispos') x;
    end if;
    n := n + 1;
  end loop;
  return n;
end $$;

-- 6. Droits d'exécution ----------------------------------------------------
revoke all on function public.appel_lister_invitables()                 from public, anon;
revoke all on function public.appel_definir_invites(uuid, uuid[])       from public, anon;
revoke all on function public.appel_regenerer_jeton(uuid, uuid)         from public, anon;
revoke all on function public.appel_tableau(uuid)                       from public, anon;
revoke all on function public.appel_get(text)                           from public;
revoke all on function public.appel_set(text, jsonb)                    from public;
grant execute on function public.appel_lister_invitables()              to authenticated;
grant execute on function public.appel_definir_invites(uuid, uuid[])    to authenticated;
grant execute on function public.appel_regenerer_jeton(uuid, uuid)      to authenticated;
grant execute on function public.appel_tableau(uuid)                    to authenticated;
grant execute on function public.appel_get(text)                        to anon, authenticated;
grant execute on function public.appel_set(text, jsonb)                 to anon, authenticated;
