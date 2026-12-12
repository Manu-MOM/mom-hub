-- =====================================================================
-- sql_294 — Ajout de 3 joueuses CRIG au collectif Seniors F
--           EHRHART Lily, PRINCE Anaé, TAIBL Lysandre
-- MOM Hub · Supabase fvfqffxaiaoygqhjtxwr
--
-- DÉJÀ APPLIQUÉ le 12/12/2026 via le connecteur (execute_sql), sur
-- « feu vert COMMIT » de Manu, après essai à blanc (exception volontaire,
-- absence des fiches contrôlée ensuite). Fichier déposé pour TRACE.
-- Rejouer est sans effet : le bloc s'arrête si une fiche existe déjà.
--
-- Demande de Manu. Orthographes vérifiées sur Mon Club House FFR
-- (recherche joueurs, 12/12/2026) : LILY EHRHART, ANAE PRINCE,
-- LYSANDRE TAIBL, toutes « C R ILLKIRCH GRAFFENSTADEN ». La FFR affiche
-- les noms en majuscules sans accents : « Anaé » garde l'accent donné
-- par Manu.
-- Joueuses partenaires, inscrites à la main au collectif (le déclencheur
-- collectif_auto_inscrire exclut les partenaires). Modèle de sql_293 et
-- des joueuses CRIG du 17/11/2026. Fiches minimales.
--
-- Références :
--   categories SR-F          10a2fbbb-c3db-466b-aa21-ca7bdc5e83d3
--   clubs CRIG               0152d537-8db4-40ad-9e2a-697c6b4c71f9
--   ententes SR-F 2026/2027  f98f815f-4c92-4bee-a584-06ce8b11a6d2 (saison active)
-- =====================================================================

do $sql294$
declare
  r record; v_pid uuid; v_nb int;
begin
  for r in select * from (values ('EHRHART','Lily','lily'),('PRINCE','Anaé','ana_'),('TAIBL','Lysandre','lysandre')) as t(nom, prenom, motif) loop
    if exists (select 1 from personnes where nom ilike r.nom and prenom ilike r.motif) then
      raise exception 'STOP : fiche % % déjà présente', r.nom, r.prenom;
    end if;
    insert into personnes (categorie_personne, nom, prenom, type_personne, categorie_id, club_principal_id, source_creation)
    values ('joueur', r.nom, r.prenom, 'licencie_externe_partenaire',
            '10a2fbbb-c3db-466b-aa21-ca7bdc5e83d3', '0152d537-8db4-40ad-9e2a-697c6b4c71f9',
            'demande_manu_srf_crig_2026-12-12')
    returning id into v_pid;
    insert into collectif_membre (personne_id, entente_id, role, statut, date_debut)
    values (v_pid, 'f98f815f-4c92-4bee-a584-06ce8b11a6d2', 'joueur', 'regulier', current_date);
    select count(*) into v_nb from collectif_membre
    where personne_id = v_pid and entente_id = 'f98f815f-4c92-4bee-a584-06ce8b11a6d2' and role = 'joueur';
    if v_nb <> 1 then raise exception 'ECHEC : % adhésion(s) pour % (attendu 1)', v_nb, r.nom; end if;
  end loop;
  select count(*) into v_nb from collectif_membre cm join personnes p on p.id = cm.personne_id
  where cm.entente_id = 'f98f815f-4c92-4bee-a584-06ce8b11a6d2' and cm.role = 'joueur'
    and p.club_principal_id = '0152d537-8db4-40ad-9e2a-697c6b4c71f9';
  if v_nb <> 9 then raise exception 'ECHEC : % joueuses CRIG au collectif SR-F (attendu 9)', v_nb; end if;
end $sql294$;

-- Vérifié après COMMIT (SELECT séparés) :
--   695a7fa5-41fe-47e4-875c-1953dfda6e6c  EHRHART Lily
--   6d369a1d-7ccc-4067-80c2-4daaf72997c7  PRINCE Anaé
--   b7f3b7fd-6b9b-4400-863e-e8dd09f38418  TAIBL Lysandre
-- toutes licencie_externe_partenaire, CRIG, SR-F, joueur / regulier au 12/12/2026 ;
-- 9 joueuses CRIG au collectif SR-F.
