-- =====================================================================
-- sql_293 — Ajout de REICHENAUER Léna (CRIG) au collectif Seniors F
-- MOM Hub · Supabase fvfqffxaiaoygqhjtxwr
--
-- DÉJÀ APPLIQUÉ le 07/12/2026 via le connecteur (execute_sql), sur
-- « feu vert COMMIT » de Manu, après essai à blanc (exception volontaire,
-- absence de la fiche contrôlée ensuite). Fichier déposé pour TRACE.
-- Rejouer est sans effet : le bloc s'arrête si la fiche existe déjà.
--
-- Demande de Jean (encadrant Seniors F). Léna est licenciée au CRIG
-- seulement → joueuse partenaire, inscrite à la main au collectif
-- (le déclencheur collectif_auto_inscrire exclut les partenaires).
-- Modèle repris des 5 joueuses CRIG du 17/11/2026
-- (source_creation 'demande_manu_srf_crig_2026-11-17').
-- Fiche minimale : aucune autre information transmise.
--
-- Références :
--   categories SR-F          10a2fbbb-c3db-466b-aa21-ca7bdc5e83d3
--   clubs CRIG               0152d537-8db4-40ad-9e2a-697c6b4c71f9
--   ententes SR-F 2026/2027  f98f815f-4c92-4bee-a584-06ce8b11a6d2 (saison active)
-- =====================================================================

do $sql293$
declare
  v_pid uuid;
  v_nb int;
begin
  if exists (select 1 from personnes where nom ilike 'REICHENAUER' and prenom ilike 'léna') then
    raise exception 'STOP : fiche REICHENAUER Léna déjà présente';
  end if;

  insert into personnes (categorie_personne, nom, prenom, type_personne, categorie_id, club_principal_id, source_creation)
  values ('joueur', 'REICHENAUER', 'Léna', 'licencie_externe_partenaire',
          '10a2fbbb-c3db-466b-aa21-ca7bdc5e83d3', '0152d537-8db4-40ad-9e2a-697c6b4c71f9',
          'demande_jean_srf_crig_2026-12-07')
  returning id into v_pid;

  insert into collectif_membre (personne_id, entente_id, role, statut, date_debut)
  values (v_pid, 'f98f815f-4c92-4bee-a584-06ce8b11a6d2', 'joueur', 'regulier', current_date);

  select count(*) into v_nb from collectif_membre
  where personne_id = v_pid and entente_id = 'f98f815f-4c92-4bee-a584-06ce8b11a6d2' and role = 'joueur';
  if v_nb <> 1 then raise exception 'ECHEC : % adhésion(s) au collectif SR-F (attendu 1)', v_nb; end if;
end $sql293$;

-- Vérifié après COMMIT (SELECT séparé) : fiche ef56f34e-c8d3-4a49-af04-826b62af4b62,
-- REICHENAUER Léna, licencie_externe_partenaire, club CRIG, catégorie SR-F,
-- adhésion joueur / regulier au 07/12/2026 ; 6 joueuses CRIG au collectif SR-F.
