-- =====================================================================
-- sql_298 — APPELS-BENEVOLES · Avenant A (L3) : évènements sportifs, encadrants,
--           lien collectif (+ A8 accord pour garder les coordonnées)
-- FAIT FOI : Conception-APPELS-BENEVOLES-v1.md §10 (gelé par Manu le 20/12/2026).
-- Additif sur l'existant HUB : aucun objet antérieur à sql_295 n'est modifié.
-- Sur les objets APPELS : 1 colonne + 1 contrainte + 1 index + 2 règles d'accès ajoutées ;
--   appel_get, appel_tableau, appel_definir_invites, appel_regenerer_jeton remplacés à
--   SIGNATURE IDENTIQUE (CREATE OR REPLACE, pas de surcharge) ; appel_lister_invitables
--   et appel_set inchangés.
-- Réutilise : has_role, puis_je_ecrire_categorie, _b5_categorie_de_evenement, est_staff,
--   _appel_invitable, _appel_nouveau_jeton, evenements, sites, fonction_staff,
--   collectif_membre, ententes (sondes S2, S3, S12, S15–S18, sites 20/12).
-- =====================================================================

-- 1. Rattachement à un évènement sportif + lien collectif ------------------
alter table public.appels add column evenement_id uuid references public.evenements(id) on delete set null;
alter table public.appels add column jeton_collectif text unique;
alter table public.appels add constraint appels_un_seul_rattachement
  check (vie_evenement_id is null or evenement_id is null);
create unique index appels_evenement_unique on public.appels (evenement_id) where evenement_id is not null;

-- 2. Droits des encadrants de la catégorie (A2) -----------------------------
create function public._appel_peut_gerer(p_appel uuid)
returns boolean language sql stable security definer set search_path = public
as $$
  select public.has_role('admin') or public.has_role('bureau') or exists (
    select 1 from public.appels a
    where a.id = p_appel and a.evenement_id is not null
      and public.puis_je_ecrire_categorie(public._b5_categorie_de_evenement(a.evenement_id)));
$$;

create policy appels_encadrant_evenement on public.appels
  for all to authenticated
  using      (evenement_id is not null and public.puis_je_ecrire_categorie(public._b5_categorie_de_evenement(evenement_id)))
  with check (evenement_id is not null and vie_evenement_id is null
              and public.puis_je_ecrire_categorie(public._b5_categorie_de_evenement(evenement_id)));

create policy appel_plages_encadrant_evenement on public.appel_plages
  for all to authenticated
  using (exists (select 1 from public.appels a where a.id = appel_id and a.evenement_id is not null
                 and public.puis_je_ecrire_categorie(public._b5_categorie_de_evenement(a.evenement_id))))
  with check (exists (select 1 from public.appels a where a.id = appel_id and a.evenement_id is not null
                 and public.puis_je_ecrire_categorie(public._b5_categorie_de_evenement(a.evenement_id))));

-- 3. Périmètre d'invitation selon l'appelant (A3) ----------------------------
-- admin|bureau : D1 complet. Sinon : D1 ∩ (catégorie de l'évènement sportif de l'appel) ∪ parents.
create function public._appel_invitable_pour(p_appel uuid, p_personne uuid)
returns boolean language plpgsql stable security definer set search_path = public
as $$
declare v_cat uuid; p public.personnes;
begin
  if not public._appel_invitable(p_personne) then return false; end if;
  if public.has_role('admin') or public.has_role('bureau') then return true; end if;
  select public._b5_categorie_de_evenement(a.evenement_id) into v_cat from public.appels a where a.id = p_appel;
  if v_cat is null then return false; end if;
  select * into p from public.personnes where id = p_personne;
  return p.categorie_personne = 'parent'
      or p.categorie_id = v_cat
      or exists (select 1 from public.fonction_staff f
                 where f.personne_id = p_personne and f.categorie_id = v_cat and f.date_fin is null)
      or exists (select 1 from public.collectif_membre m join public.ententes e on e.id = m.entente_id
                 where m.personne_id = p_personne and m.date_fin is null and e.categorie_id = v_cat);
end $$;

create function public.appel_invitables(p_appel uuid)
returns table (personne_id uuid, nom text, prenom text, groupe text,
               categorie_id uuid, categorie_code text, telephone text, email text)
language plpgsql stable security definer set search_path = public
as $$
begin
  if not public._appel_peut_gerer(p_appel) then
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
    where public._appel_invitable_pour(p_appel, p.id)
    order by p.nom, p.prenom;
end $$;

-- 4. Évènement sportif vu par le bénévole (A5) --------------------------------
create function public._appel_json_evt_sportif(p_evenement uuid)
returns jsonb language sql stable security definer set search_path = public
as $$
  select jsonb_build_object('libelle', ev.libelle, 'date_debut', ev.date_debut,
           'debut_match', to_char(ev.debut_match, 'HH24:MI'), 'rdv_heure', to_char(ev.rdv_heure, 'HH24:MI'),
           'rdv_lieu', ev.rdv_lieu, 'adversaire', ev.adversaire_nom, 'domicile_exterieur', ev.domicile_exterieur,
           'site', coalesce(s.libelle, s.libelle_court), 'ville', s.ville)
  from public.evenements ev left join public.sites s on s.id = ev.site_id
  where ev.id = p_evenement;
$$;

-- 5. Répondants via le lien collectif (A4, A8) --------------------------------
create table public.appel_repondants (
  id                    uuid primary key default gen_random_uuid(),
  appel_id              uuid not null references public.appels(id) on delete cascade,
  nom                   text not null check (char_length(btrim(nom)) between 2 and 80),
  telephone             text check (telephone is null or char_length(telephone) <= 30),
  parent_de             text check (parent_de is null or char_length(parent_de) <= 120),
  consentement_contact  boolean not null default false,
  consentement_date     timestamptz,
  jeton                 text not null unique,
  date_creation         timestamptz not null default now()
);
create index appel_repondants_appel_idx on public.appel_repondants (appel_id);

create table public.appel_libre_reponses (
  plage_id      uuid not null references public.appel_plages(id) on delete cascade,
  repondant_id  uuid not null references public.appel_repondants(id) on delete cascade,
  reponse       text not null,
  updated_at    timestamptz not null default now(),
  primary key (plage_id, repondant_id),
  constraint appel_libre_reponses_reponse_check check (reponse in ('oui','non','si_necessaire','partiel'))
);

create table public.appel_libre_dispos (
  id             uuid primary key default gen_random_uuid(),
  plage_id       uuid not null references public.appel_plages(id) on delete cascade,
  repondant_id   uuid not null references public.appel_repondants(id) on delete cascade,
  debut          timestamp not null,
  fin            timestamp not null,
  si_necessaire  boolean not null default false,
  constraint appel_libre_dispos_ordre_check check (debut < fin)
);
create index appel_libre_dispos_idx on public.appel_libre_dispos (plage_id, repondant_id);

alter table public.appel_repondants     enable row level security;   -- aucune politique : RPC seulement
alter table public.appel_libre_reponses enable row level security;
alter table public.appel_libre_dispos   enable row level security;

-- Enregistrement des réponses d'un répondant libre (mêmes contrôles que appel_set)
create function public._appel_libre_enregistrer(p_appel uuid, p_repondant uuid, p_reponses jsonb)
returns integer language plpgsql volatile security definer set search_path = public
as $$
declare a public.appels; r jsonb; d jsonb; pl public.appel_plages;
        n integer := 0; ds timestamp; df timestamp; ps timestamp; pe timestamp;
        rx constant text := '^[0-9]{4}-[0-9]{2}-[0-9]{2}[T ][0-2][0-9]:[0-5][0-9]$';
begin
  select * into a from public.appels where id = p_appel;
  if a.statut <> 'ouvert' then raise exception 'appel clos'; end if;
  if a.date_limite is not null and (now() at time zone 'Europe/Paris')::date > a.date_limite then
    raise exception 'date limite depassee';
  end if;
  if jsonb_typeof(p_reponses) is distinct from 'array' then raise exception 'reponses invalides'; end if;
  for r in select * from jsonb_array_elements(p_reponses) loop
    if coalesce(r->>'reponse', '') not in ('oui','non','si_necessaire','partiel') then continue; end if;
    if coalesce(r->>'plage_id', '') !~ '^[0-9a-fA-F-]{36}$' then continue; end if;
    select * into pl from public.appel_plages where id = (r->>'plage_id')::uuid and appel_id = p_appel;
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
    insert into public.appel_libre_reponses (plage_id, repondant_id, reponse)
    values (pl.id, p_repondant, r->>'reponse')
    on conflict (plage_id, repondant_id) do update set reponse = excluded.reponse, updated_at = now();
    delete from public.appel_libre_dispos where plage_id = pl.id and repondant_id = p_repondant;
    if r->>'reponse' = 'partiel' then
      insert into public.appel_libre_dispos (plage_id, repondant_id, debut, fin, si_necessaire)
      select pl.id, p_repondant, (x->>'debut')::timestamp, (x->>'fin')::timestamp,
             coalesce((x->>'si_necessaire')::boolean, false)
      from jsonb_array_elements(r->'dispos') x;
    end if;
    n := n + 1;
  end loop;
  return n;
end $$;

-- Partie publique commune d'un appel (sans données personnelles)
create function public._appel_json_public(p_appel uuid)
returns jsonb language sql stable security definer set search_path = public
as $$
  select jsonb_build_object(
    'appel', jsonb_build_object('titre', a.titre, 'consignes', a.consignes, 'lieu', a.lieu,
        'responsable', (select btrim(r.prenom || ' ' || r.nom) from public.personnes r where r.id = a.responsable_id),
        'date_limite', a.date_limite, 'statut', a.statut,
        'clos', (a.statut <> 'ouvert')
                or (a.date_limite is not null and (now() at time zone 'Europe/Paris')::date > a.date_limite)),
    'evenement', (select jsonb_build_object('titre', e.titre, 'organisateur', e.organisateur, 'lieu', e.lieu,
                    'date_debut', e.date_debut, 'date_fin', e.date_fin, 'description', e.description,
                    'affiche_nom', e.affiche_nom, 'affiche_path', e.affiche_path)
                  from public.vie_evenements e where e.id = a.vie_evenement_id),
    'evenement_sportif', case when a.evenement_id is null then null else public._appel_json_evt_sportif(a.evenement_id) end,
    'plages', coalesce((select jsonb_agg(jsonb_build_object('id', pl.id, 'date', pl.date, 'date_fin', pl.date_fin,
                    'heure_debut', to_char(pl.heure_debut, 'HH24:MI'), 'heure_fin', to_char(pl.heure_fin, 'HH24:MI'),
                    'libelle', pl.libelle) order by pl.date, pl.heure_debut nulls first)
                  from public.appel_plages pl where pl.appel_id = a.id), '[]'::jsonb))
  from public.appels a where a.id = p_appel;
$$;

create function public.appel_collectif_get(p_jeton text)
returns jsonb language plpgsql stable security definer set search_path = public
as $$
declare v_appel uuid;
begin
  if p_jeton is null or length(p_jeton) <> 64 then return null; end if;
  select id into v_appel from public.appels where jeton_collectif = p_jeton;
  if not found then return null; end if;
  return public._appel_json_public(v_appel);
end $$;

create function public.appel_collectif_inscrire(p_jeton text, p_nom text, p_telephone text,
                                                p_parent_de text, p_consentement boolean, p_reponses jsonb)
returns jsonb language plpgsql volatile security definer set search_path = public
as $$
declare v_appel uuid; v_id uuid; v_jeton text := public._appel_nouveau_jeton(); n integer;
begin
  if p_jeton is null or length(p_jeton) <> 64 then raise exception 'lien inconnu'; end if;
  select id into v_appel from public.appels where jeton_collectif = p_jeton;
  if not found then raise exception 'lien inconnu'; end if;
  if char_length(btrim(coalesce(p_nom, ''))) < 2 then raise exception 'nom obligatoire'; end if;
  if (select count(*) from public.appel_repondants where appel_id = v_appel) >= 300 then
    raise exception 'trop de repondants';
  end if;
  insert into public.appel_repondants (appel_id, nom, telephone, parent_de, consentement_contact, consentement_date, jeton)
  values (v_appel, btrim(p_nom), nullif(btrim(coalesce(p_telephone, '')), ''), nullif(btrim(coalesce(p_parent_de, '')), ''),
          coalesce(p_consentement, false), case when coalesce(p_consentement, false) then now() end, v_jeton)
  returning id into v_id;
  n := public._appel_libre_enregistrer(v_appel, v_id, p_reponses);   -- une erreur annule aussi l'inscription
  return jsonb_build_object('jeton', v_jeton, 'plages', n);
end $$;

create function public.appel_libre_get(p_jeton text)
returns jsonb language plpgsql stable security definer set search_path = public
as $$
declare rp public.appel_repondants; v jsonb;
begin
  if p_jeton is null or length(p_jeton) <> 64 then return null; end if;
  select * into rp from public.appel_repondants where jeton = p_jeton;
  if not found then return null; end if;
  v := public._appel_json_public(rp.appel_id);
  return v || jsonb_build_object(
    'repondant', jsonb_build_object('nom', rp.nom, 'telephone', rp.telephone, 'parent_de', rp.parent_de,
                                    'consentement_contact', rp.consentement_contact),
    'reponses', coalesce((select jsonb_agg(jsonb_build_object('plage_id', r.plage_id, 'reponse', r.reponse,
                    'dispos', coalesce((select jsonb_agg(jsonb_build_object(
                        'debut', to_char(d.debut, 'YYYY-MM-DD"T"HH24:MI'),
                        'fin', to_char(d.fin, 'YYYY-MM-DD"T"HH24:MI'),
                        'si_necessaire', d.si_necessaire) order by d.debut)
                      from public.appel_libre_dispos d
                      where d.plage_id = r.plage_id and d.repondant_id = rp.id), '[]'::jsonb)))
                  from public.appel_libre_reponses r where r.repondant_id = rp.id), '[]'::jsonb));
end $$;

create function public.appel_libre_set(p_jeton text, p_reponses jsonb)
returns integer language plpgsql volatile security definer set search_path = public
as $$
declare rp public.appel_repondants;
begin
  if p_jeton is null or length(p_jeton) <> 64 then raise exception 'lien inconnu'; end if;
  select * into rp from public.appel_repondants where jeton = p_jeton;
  if not found then raise exception 'lien inconnu'; end if;
  return public._appel_libre_enregistrer(rp.appel_id, rp.id, p_reponses);
end $$;

create function public.appel_lien_collectif(p_appel uuid, p_actif boolean)
returns text language plpgsql volatile security definer set search_path = public
as $$
declare v text := case when p_actif then public._appel_nouveau_jeton() end;
begin
  if not public._appel_peut_gerer(p_appel) then
    raise exception 'Droit insuffisant' using errcode = '42501';
  end if;
  update public.appels set jeton_collectif = v where id = p_appel;
  return v;
end $$;

-- 6. Fonctions existantes remplacées à signature identique ---------------------
create or replace function public.appel_definir_invites(p_appel uuid, p_personnes uuid[])
returns integer
language plpgsql security definer set search_path = public
as $$
declare v_hors uuid; n integer;
begin
  if not exists (select 1 from public.appels a where a.id = p_appel) then
    raise exception 'appel inconnu' using errcode = '02000';
  end if;
  if not public._appel_peut_gerer(p_appel) then
    raise exception 'Droit insuffisant' using errcode = '42501';
  end if;
  p_personnes := coalesce(p_personnes, '{}'::uuid[]);
  select x into v_hors from unnest(p_personnes) x where not public._appel_invitable_pour(p_appel, x) limit 1;
  if v_hors is not null then
    raise exception 'personne hors perimetre : %', v_hors using errcode = '22023';
  end if;
  delete from public.appel_dispos d using public.appel_plages pl
   where d.plage_id = pl.id and pl.appel_id = p_appel and not (d.personne_id = any (p_personnes));
  delete from public.appel_reponses r using public.appel_plages pl
   where r.plage_id = pl.id and pl.appel_id = p_appel and not (r.personne_id = any (p_personnes));
  delete from public.appel_invites i where i.appel_id = p_appel and not (i.personne_id = any (p_personnes));
  insert into public.appel_invites (appel_id, personne_id, jeton)
  select p_appel, x, public._appel_nouveau_jeton()
  from (select distinct unnest(p_personnes) as x) s
  on conflict (appel_id, personne_id) do nothing;
  select count(*) into n from public.appel_invites i where i.appel_id = p_appel;
  return n;
end $$;

create or replace function public.appel_regenerer_jeton(p_appel uuid, p_personne uuid)
returns text
language plpgsql security definer set search_path = public
as $$
declare v_jeton text := public._appel_nouveau_jeton();
begin
  if not public._appel_peut_gerer(p_appel) then
    raise exception 'Droit insuffisant' using errcode = '42501';
  end if;
  update public.appel_invites set jeton = v_jeton, derniere_consultation = null
   where appel_id = p_appel and personne_id = p_personne;
  if not found then raise exception 'invitation inconnue' using errcode = '02000'; end if;
  return v_jeton;
end $$;

create or replace function public.appel_tableau(p_appel uuid)
returns jsonb
language plpgsql stable security definer set search_path = public
as $$
declare a public.appels; v jsonb;
begin
  if not public._appel_peut_gerer(p_appel) then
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
    'evenement_sportif', case when a.evenement_id is null then null
                              else public._appel_json_evt_sportif(a.evenement_id)
                                   || jsonb_build_object('id', a.evenement_id,
                                        'categorie_id', public._b5_categorie_de_evenement(a.evenement_id)) end,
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
                  where i.appel_id = p_appel), '[]'::jsonb),
    'libres', coalesce((select jsonb_agg(jsonb_build_object(
                    'repondant_id', rp.id, 'nom', rp.nom, 'telephone', rp.telephone, 'parent_de', rp.parent_de,
                    'consentement_contact', rp.consentement_contact, 'consentement_date', rp.consentement_date,
                    'date_creation', rp.date_creation,
                    'reponses', coalesce((select jsonb_agg(jsonb_build_object(
                        'plage_id', r.plage_id, 'reponse', r.reponse, 'updated_at', r.updated_at,
                        'dispos', coalesce((select jsonb_agg(jsonb_build_object(
                            'debut', to_char(d.debut, 'YYYY-MM-DD"T"HH24:MI'),
                            'fin', to_char(d.fin, 'YYYY-MM-DD"T"HH24:MI'),
                            'si_necessaire', d.si_necessaire) order by d.debut)
                          from public.appel_libre_dispos d
                          where d.plage_id = r.plage_id and d.repondant_id = rp.id), '[]'::jsonb)))
                      from public.appel_libre_reponses r where r.repondant_id = rp.id), '[]'::jsonb))
                    order by rp.nom)
                  from public.appel_repondants rp where rp.appel_id = p_appel), '[]'::jsonb)
  ) into v;
  return v;
end $$;

create or replace function public.appel_get(p_jeton text)
returns jsonb
language plpgsql volatile security definer set search_path = public
as $$
declare i public.appel_invites; p record; v jsonb;
begin
  if p_jeton is null or length(p_jeton) <> 64 then return null; end if;
  select * into i from public.appel_invites where jeton = p_jeton;
  if not found then return null; end if;
  if not public._appel_invitable(i.personne_id) then return null; end if;
  select pe.prenom, pe.nom into p from public.personnes pe where pe.id = i.personne_id;
  update public.appel_invites set derniere_consultation = now()
   where appel_id = i.appel_id and personne_id = i.personne_id;
  v := public._appel_json_public(i.appel_id);
  return v || jsonb_build_object(
    'invite', jsonb_build_object('prenom', p.prenom, 'nom', p.nom),
    'reponses', coalesce((select jsonb_agg(jsonb_build_object('plage_id', r.plage_id, 'reponse', r.reponse,
                    'dispos', coalesce((select jsonb_agg(jsonb_build_object(
                        'debut', to_char(d.debut, 'YYYY-MM-DD"T"HH24:MI'),
                        'fin', to_char(d.fin, 'YYYY-MM-DD"T"HH24:MI'),
                        'si_necessaire', d.si_necessaire) order by d.debut)
                      from public.appel_dispos d
                      where d.plage_id = r.plage_id and d.personne_id = i.personne_id), '[]'::jsonb)))
                  from public.appel_reponses r join public.appel_plages pl on pl.id = r.plage_id
                  where pl.appel_id = i.appel_id and r.personne_id = i.personne_id), '[]'::jsonb));
end $$;

-- 7. Droits d'exécution -------------------------------------------------------
revoke all on function public._appel_peut_gerer(uuid)                    from public, anon, authenticated;
revoke all on function public._appel_invitable_pour(uuid, uuid)          from public, anon, authenticated;
revoke all on function public._appel_json_evt_sportif(uuid)              from public, anon, authenticated;
revoke all on function public._appel_json_public(uuid)                   from public, anon, authenticated;
revoke all on function public._appel_libre_enregistrer(uuid, uuid, jsonb) from public, anon, authenticated;
revoke all on function public.appel_invitables(uuid)                     from public, anon;
revoke all on function public.appel_lien_collectif(uuid, boolean)        from public, anon;
revoke all on function public.appel_collectif_get(text)                  from public;
revoke all on function public.appel_collectif_inscrire(text, text, text, text, boolean, jsonb) from public;
revoke all on function public.appel_libre_get(text)                      from public;
revoke all on function public.appel_libre_set(text, jsonb)               from public;
grant execute on function public.appel_invitables(uuid)                  to authenticated;
grant execute on function public.appel_lien_collectif(uuid, boolean)     to authenticated;
grant execute on function public.appel_collectif_get(text)               to anon, authenticated;
grant execute on function public.appel_collectif_inscrire(text, text, text, text, boolean, jsonb) to anon, authenticated;
grant execute on function public.appel_libre_get(text)                   to anon, authenticated;
grant execute on function public.appel_libre_set(text, jsonb)            to anon, authenticated;
