-- =====================================================================
-- sql_295 — APPELS-BENEVOLES · Lot L1 : registre des évènements extra-sportifs
-- FAIT FOI : Conception-APPELS-BENEVOLES-v1.md (gelé par Manu le 20/12/2026)
-- Contenu  : table vie_evenements + RLS admin/bureau + trigger updated_at
--            + espace de stockage public « vie-affiches » + politiques d'écriture.
-- Additif  : aucune table, fonction ou politique existante n'est modifiée.
-- Réutilise : has_role(text), _ej_moi(), trigger_set_updated_at() (sondes S2, S12, S14).
-- =====================================================================

-- 1. Table ------------------------------------------------------------
create table public.vie_evenements (
  id              uuid primary key default gen_random_uuid(),
  titre           text not null check (btrim(titre) <> ''),
  organisateur    text,
  lieu            text,
  date_debut      date not null,
  date_fin        date,
  description     text,
  statut          text not null default 'prevu',
  affiche_nom     text,
  affiche_path    text,
  notes_internes  text,
  cree_par        uuid default public._ej_moi() references public.personnes(id) on delete set null,
  date_creation   timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  constraint vie_evenements_statut_check check (statut in ('prevu','annule')),
  constraint vie_evenements_dates_check  check (date_fin is null or date_fin >= date_debut)
);

comment on table public.vie_evenements is
  'APPELS-BENEVOLES (sql_295) — évènements extra-sportifs du club (Vie du club). notes_internes jamais exposées aux bénévoles.';

create index vie_evenements_date_idx on public.vie_evenements (date_debut);

create trigger vie_evenements_set_updated_at
  before update on public.vie_evenements
  for each row execute function public.trigger_set_updated_at();

-- 2. RLS : admin ou bureau, toutes opérations ---------------------------
alter table public.vie_evenements enable row level security;

create policy vie_evenements_admin_bureau on public.vie_evenements
  for all to authenticated
  using      (public.has_role('admin') or public.has_role('bureau'))
  with check (public.has_role('admin') or public.has_role('bureau'));

-- 3. Stockage des affiches : lecture publique, écriture admin/bureau ----
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('vie-affiches', 'vie-affiches', true, 10485760,
        array['image/png','image/jpeg','image/webp','application/pdf']);

create policy vie_affiches_insert_admin_bureau on storage.objects
  for insert to authenticated
  with check (bucket_id = 'vie-affiches' and (public.has_role('admin') or public.has_role('bureau')));

create policy vie_affiches_update_admin_bureau on storage.objects
  for update to authenticated
  using      (bucket_id = 'vie-affiches' and (public.has_role('admin') or public.has_role('bureau')))
  with check (bucket_id = 'vie-affiches' and (public.has_role('admin') or public.has_role('bureau')));

create policy vie_affiches_delete_admin_bureau on storage.objects
  for delete to authenticated
  using (bucket_id = 'vie-affiches' and (public.has_role('admin') or public.has_role('bureau')));

-- Lecture : le bucket est public (URL /storage/v1/object/public/...) ;
-- la liste et la lecture via l'API restent réservées admin/bureau.
create policy vie_affiches_select_admin_bureau on storage.objects
  for select to authenticated
  using (bucket_id = 'vie-affiches' and (public.has_role('admin') or public.has_role('bureau')));
