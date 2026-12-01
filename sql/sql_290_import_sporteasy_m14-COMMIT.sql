-- =====================================================================
-- sql_290_import_sporteasy_m14.sql — IMPORT-SPORTEASY-M14 lot L1
-- FAIT FOI : Conception-IMPORT-SPORTEASY-M14-v1.md (gelé par Manu le
-- 01/12/2026, amendement : BOUCHEZ et KURTZ non ajoutés au staff).
-- Source : SportEasy_minimes_1.xlsx (export SAR « Minimes », 01/12/2026).
--
-- GESTES (une transaction, contrôles fail-loud avant et après) :
--   1. Fusion GASTYC Léon : survivante 22282eb6 (OVAL-E), absorbée a63eb31a.
--   2. Fusion MALOSSANE Adrien : survivante ff3aea6a (OVAL-E), absorbée d157ecd1.
--   3. 9 fiches créées : 4 joueurs (3 SAR + WITTMANN MOM), 5 staff (2 coachs SAR, 2 admins SAR, 1 coach MOM).
--   4. EL-OUARIACHI TOUTOUHI Maher remis en M14 + collectif.
--   5. SIEGA Kenia : date de naissance (champ vide).
--   6. Sortie de 6 joueurs SAR (date_fin + categorie_id NULL, sans suppression).
--   7. 10 personnes ajoutées au staff du collectif M14 2026/2027.
-- Aucune coordonnée importée (doctrine RGPD partenaires, D6).
--
-- MODE : ce fichier se termine par ROLLBACK (dry-run). Version COMMIT :
--   remplacer la dernière ligne par COMMIT, uniquement sur feu vert de Manu.
-- Idempotent : NON (le contrôle préalable lève si déjà appliqué).
-- =====================================================================

BEGIN;

-- ---------------------------------------------------------------------
-- 0. Contrôle préalable : la base est dans l'état sondé le 01/12/2026
-- ---------------------------------------------------------------------
DO $verif_pre$
DECLARE
  v_ent constant uuid := 'b9ace904-02ca-48a6-b5fe-ff0f2e6913d0';
  v_n integer;
BEGIN
  SELECT count(*) INTO v_n FROM public.personnes
  WHERE id IN ('22282eb6-df71-49e6-b315-05e51046ad37', 'a63eb31a-7e7f-406c-b210-366b9d87d781',
               'ff3aea6a-4e8f-4ba7-b03b-1effbe58fab4', 'd157ecd1-b56e-4506-b362-ac943c605cc8',
               'ac4ba0f0-d0b5-42e6-9a05-daaa1420de5a', '4941ec17-a619-4c26-9422-17f7269b8fd8');
  IF v_n <> 6 THEN RAISE EXCEPTION 'pre : % fiche(s) clé trouvée(s) sur 6', v_n; END IF;

  SELECT count(*) INTO v_n FROM public.collectif_membre
  WHERE entente_id = v_ent AND role = 'joueur' AND date_fin IS NULL;
  IF v_n <> 64 THEN RAISE EXCEPTION 'pre : % ligne(s) joueur active(s) au collectif M14 (attendu 64)', v_n; END IF;

  SELECT count(*) INTO v_n FROM public.collectif_membre
  WHERE entente_id = v_ent AND role = 'staff' AND date_fin IS NULL;
  IF v_n <> 7 THEN RAISE EXCEPTION 'pre : % staff actif(s) au collectif M14 (attendu 7)', v_n; END IF;

  SELECT count(*) INTO v_n FROM public.personnes
  WHERE source_creation = 'sporteasy_minimes_2026-2027_2026-12-01';
  IF v_n <> 0 THEN RAISE EXCEPTION 'pre : déjà appliqué (% fiche(s) de cette source)', v_n; END IF;
END
$verif_pre$;

-- ---------------------------------------------------------------------
-- 1. Fusion GASTYC Léon (D12)
-- ---------------------------------------------------------------------
-- Journal (snapshot de l'absorbée AVANT mutation)
INSERT INTO public.ident_fusion_log (survivante_id, absorbee_id, snapshot_absorbee, rattachements, applique_par)
SELECT
  '22282eb6-df71-49e6-b315-05e51046ad37'::uuid,
  p.id,
  to_jsonb(p.*),
  jsonb_build_object(
    'chantier', 'IMPORT-SPORTEASY-M14 sql_290',
    'collectif_membre_repointes', (SELECT jsonb_agg(cm.id) FROM public.collectif_membre AS cm WHERE cm.personne_id = p.id),
    'collectif_membre_supprime_survivante', '3a4acba2-a31b-47f1-86c9-555a22c56b5b',
    'equipe_joueurs_repointes', (SELECT jsonb_agg(ej.id) FROM public.equipe_joueurs AS ej WHERE ej.personne_id = p.id),
    'composition_joueurs_repointes', (SELECT jsonb_agg(cj.id) FROM public.composition_joueurs AS cj WHERE cj.joueur_id = p.id)
  ),
  NULL
FROM public.personnes AS p
WHERE p.id = 'a63eb31a-7e7f-406c-b210-366b9d87d781';

-- Collectif 2026/2027 : on garde la ligne la plus ancienne (01/08, portée
-- par l'absorbée) → suppression de la ligne de la survivante (17/11).
DELETE FROM public.collectif_membre WHERE id = '3a4acba2-a31b-47f1-86c9-555a22c56b5b';

UPDATE public.collectif_membre SET personne_id = '22282eb6-df71-49e6-b315-05e51046ad37'
WHERE personne_id = 'a63eb31a-7e7f-406c-b210-366b9d87d781';
UPDATE public.equipe_joueurs SET personne_id = '22282eb6-df71-49e6-b315-05e51046ad37'
WHERE personne_id = 'a63eb31a-7e7f-406c-b210-366b9d87d781';
UPDATE public.composition_joueurs SET joueur_id = '22282eb6-df71-49e6-b315-05e51046ad37'
WHERE joueur_id = 'a63eb31a-7e7f-406c-b210-366b9d87d781';

UPDATE public.personnes
SET club_principal_id = 'af95d630-f2a6-4860-86d7-e6bf6b9669a8', -- MOM
    modifie_par = 'IMPORT-SPORTEASY-M14 sql_290'
WHERE id = '22282eb6-df71-49e6-b315-05e51046ad37';

-- ---------------------------------------------------------------------
-- 2. Fusion MALOSSANE Adrien (D13) — absorbée sans aucun rattachement
-- ---------------------------------------------------------------------
INSERT INTO public.ident_fusion_log (survivante_id, absorbee_id, snapshot_absorbee, rattachements, applique_par)
SELECT
  'ff3aea6a-4e8f-4ba7-b03b-1effbe58fab4'::uuid, p.id, to_jsonb(p.*),
  jsonb_build_object('chantier', 'IMPORT-SPORTEASY-M14 sql_290', 'rattachements', 'aucun'),
  NULL
FROM public.personnes AS p
WHERE p.id = 'd157ecd1-b56e-4506-b362-ac943c605cc8';

-- ---------------------------------------------------------------------
-- 1-2 bis. Garde-fou : plus AUCUNE référence (toutes FK vers personnes)
--          vers les 2 absorbées, puis suppression
-- ---------------------------------------------------------------------
DO $verif_absorbees$
DECLARE
  r record;
  v_n bigint;
  v_total bigint := 0;
BEGIN
  FOR r IN
    SELECT c.conrelid::regclass::text AS t, a.attname AS col
    FROM pg_constraint AS c
    INNER JOIN pg_attribute AS a ON a.attrelid = c.conrelid AND a.attnum = ANY(c.conkey)
    WHERE c.contype = 'f' AND c.confrelid = 'public.personnes'::regclass
  LOOP
    EXECUTE format('SELECT count(*) FROM %s WHERE %I IN (%L::uuid, %L::uuid)', r.t, r.col,
                   'a63eb31a-7e7f-406c-b210-366b9d87d781', 'd157ecd1-b56e-4506-b362-ac943c605cc8')
      INTO v_n;
    IF v_n > 0 THEN
      RAISE NOTICE 'référence restante : %.% = %', r.t, r.col, v_n;
      v_total := v_total + v_n;
    END IF;
  END LOOP;
  IF v_total > 0 THEN
    RAISE EXCEPTION 'fusion : % référence(s) restante(s) vers les absorbées, abandon', v_total;
  END IF;
END
$verif_absorbees$;

DELETE FROM public.personnes
WHERE id IN ('a63eb31a-7e7f-406c-b210-366b9d87d781', 'd157ecd1-b56e-4506-b362-ac943c605cc8');

-- ---------------------------------------------------------------------
-- 3. Création des 9 fiches (D7, D8, D14, D15, D16, D19)
--    Le déclencheur normaliser_nom_prenom met NOM en majuscules.
--    WITTMANN (licencie_competition + M14) est inscrit au collectif par
--    le déclencheur collectif_auto_inscrire ; les partenaires non.
-- ---------------------------------------------------------------------
INSERT INTO public.personnes
  (nom, prenom, date_naissance, sexe, type_personne, categorie_personne,
   club_principal_id, categorie_id, est_staff_manuel, tag_verifier,
   source_creation, modifie_par)
VALUES
  -- joueurs SAR (partenaires)
  ('BOLBOREA', 'Cezar', NULL, 'M', 'licencie_externe_partenaire', 'joueur',
   '50e8602c-1511-4294-b51e-b5e0b2e0799a', '312ebb88-25e8-40c5-8a37-9dd2e3927e2e', false, true,
   'sporteasy_minimes_2026-2027_2026-12-01', 'IMPORT-SPORTEASY-M14 sql_290'),
  ('LAFAGE', 'Leo-Paul', DATE '2013-11-12', 'M', 'licencie_externe_partenaire', 'joueur',
   '50e8602c-1511-4294-b51e-b5e0b2e0799a', '312ebb88-25e8-40c5-8a37-9dd2e3927e2e', false, true,
   'sporteasy_minimes_2026-2027_2026-12-01', 'IMPORT-SPORTEASY-M14 sql_290'),
  ('TUTBERIDZE', 'Gabrieli', NULL, 'M', 'licencie_externe_partenaire', 'joueur',
   '50e8602c-1511-4294-b51e-b5e0b2e0799a', '312ebb88-25e8-40c5-8a37-9dd2e3927e2e', false, true,
   'sporteasy_minimes_2026-2027_2026-12-01', 'IMPORT-SPORTEASY-M14 sql_290'),
  -- joueur MOM (sans licence connue — à surveiller au prochain import OVAL-E)
  ('WITTMANN', 'Sam', NULL, 'M', 'licencie_competition', 'joueur',
   'af95d630-f2a6-4860-86d7-e6bf6b9669a8', '312ebb88-25e8-40c5-8a37-9dd2e3927e2e', false, true,
   'sporteasy_minimes_2026-2027_2026-12-01', 'IMPORT-SPORTEASY-M14 sql_290'),
  -- coachs SAR
  ('MANSE', 'Eliot', DATE '2006-08-19', NULL, 'licencie_externe_partenaire', 'staff',
   '50e8602c-1511-4294-b51e-b5e0b2e0799a', NULL, true, true,
   'sporteasy_minimes_2026-2027_2026-12-01', 'IMPORT-SPORTEASY-M14 sql_290'),
  ('LEBOURG', 'Christian', NULL, NULL, 'licencie_externe_partenaire', 'staff',
   '50e8602c-1511-4294-b51e-b5e0b2e0799a', NULL, true, true,
   'sporteasy_minimes_2026-2027_2026-12-01', 'IMPORT-SPORTEASY-M14 sql_290'),
  -- admins SAR (fiche seule, pas au staff du collectif)
  ('MONSELLIER', 'Elodie', NULL, NULL, 'licencie_externe_partenaire', 'staff',
   '50e8602c-1511-4294-b51e-b5e0b2e0799a', NULL, true, true,
   'sporteasy_minimes_2026-2027_2026-12-01', 'IMPORT-SPORTEASY-M14 sql_290'),
  ('HOFFERT', 'Marc', DATE '1986-02-08', NULL, 'licencie_externe_partenaire', 'staff',
   '50e8602c-1511-4294-b51e-b5e0b2e0799a', NULL, true, true,
   'sporteasy_minimes_2026-2027_2026-12-01', 'IMPORT-SPORTEASY-M14 sql_290'),
  -- coach MOM sans licence trouvée
  ('KREBS', 'Nicolas', NULL, NULL, 'non_licencie', 'staff',
   'af95d630-f2a6-4860-86d7-e6bf6b9669a8', NULL, true, true,
   'sporteasy_minimes_2026-2027_2026-12-01', 'IMPORT-SPORTEASY-M14 sql_290');

-- Inscription manuelle des 3 partenaires SAR au collectif
INSERT INTO public.collectif_membre (personne_id, entente_id, role, statut, date_debut)
SELECT p.id, 'b9ace904-02ca-48a6-b5fe-ff0f2e6913d0', 'joueur', 'regulier', current_date
FROM public.personnes AS p
WHERE p.source_creation = 'sporteasy_minimes_2026-2027_2026-12-01'
  AND p.type_personne = 'licencie_externe_partenaire'
  AND p.categorie_personne = 'joueur';

-- ---------------------------------------------------------------------
-- 4. EL-OUARIACHI TOUTOUHI Maher (D9)
-- ---------------------------------------------------------------------
UPDATE public.personnes
SET categorie_id = '312ebb88-25e8-40c5-8a37-9dd2e3927e2e',
    modifie_par = 'IMPORT-SPORTEASY-M14 sql_290'
WHERE id = 'ac4ba0f0-d0b5-42e6-9a05-daaa1420de5a';

INSERT INTO public.collectif_membre (personne_id, entente_id, role, statut, date_debut)
VALUES ('ac4ba0f0-d0b5-42e6-9a05-daaa1420de5a', 'b9ace904-02ca-48a6-b5fe-ff0f2e6913d0',
        'joueur', 'regulier', current_date);

-- ---------------------------------------------------------------------
-- 5. SIEGA Kenia : date de naissance (D11) — seulement si vide
-- ---------------------------------------------------------------------
UPDATE public.personnes
SET date_naissance = DATE '2014-05-29', modifie_par = 'IMPORT-SPORTEASY-M14 sql_290'
WHERE id = '4941ec17-a619-4c26-9422-17f7269b8fd8' AND date_naissance IS NULL;

-- ---------------------------------------------------------------------
-- 6. Sortie des 6 joueurs SAR absents de l'export (D3, D10)
-- ---------------------------------------------------------------------
UPDATE public.collectif_membre
SET date_fin = current_date
WHERE id IN ('24d80a94-8847-49cc-92b8-f8ce77d89a98', -- ALIAS Jacques
             '96efb6f2-fe9c-456a-a5f9-1b14465565a4', -- BAUDOUIN Mathis
             'f8bf13c5-d2b4-4d94-b8be-c022c67690e7', -- CELLIER Ismaël
             '8997ee33-03e7-4cef-abd9-17775ac05f86', -- PROU Mériadec
             '23b8d679-db0c-4613-9551-352c04b0d1fb', -- GANGLOFF Anatole
             '2edcfa4d-2a8e-4251-9983-d8d705f9f24a') -- TCHELIDZE Gabriel
  AND date_fin IS NULL;

UPDATE public.personnes
SET categorie_id = NULL, modifie_par = 'IMPORT-SPORTEASY-M14 sql_290'
WHERE id IN ('a96dd5d9-30df-4c1b-a046-7a64f35e1269', 'ca5088d3-b52e-4449-8ee7-ba59c796ef98',
             '413bcc65-848b-4336-a2a2-ed59cdd3df50', 'a1c1313f-ba10-439a-b4c2-8974f2bb0045',
             '383c64f7-e73e-4093-8ffd-d07dc315e1ae', 'eaf7554a-d0ca-4b91-b4de-c632abe8b236');

-- ---------------------------------------------------------------------
-- 7. Staff du collectif M14 2026/2027 : 10 personnes (D17 amendé)
-- ---------------------------------------------------------------------
INSERT INTO public.collectif_membre (personne_id, entente_id, role, statut, date_debut)
SELECT s.pid, 'b9ace904-02ca-48a6-b5fe-ff0f2e6913d0', 'staff', 'regulier', current_date
FROM (
  SELECT unnest(ARRAY[
    '8664ad10-98d5-42b7-aeac-d67018d17f7d', -- CONROY APFFEL Nicolas
    '5c413c9e-2720-4a33-a88e-b5d58806dd6c', -- EDEL Pierre
    'fc810946-7927-4582-a914-c5748bfadc37', -- EDEL Roxane
    '8d4e1b3f-5638-48c2-98da-22ac913ce676', -- LACOMBE Baptiste
    '5cf92048-6802-4ede-8bdd-a4ce9f09d501', -- VIARD Corentin
    'ecdd6348-4058-477a-b202-d8f595359a8e', -- BOULAND BERNARD Alrick
    'ff3aea6a-4e8f-4ba7-b03b-1effbe58fab4'  -- MALOSSANE Adrien (survivante)
  ]::uuid[]) AS pid
  UNION ALL
  SELECT p.id FROM public.personnes AS p
  WHERE p.source_creation = 'sporteasy_minimes_2026-2027_2026-12-01'
    AND (p.nom, p.prenom) IN (('KREBS', 'Nicolas'), ('MANSE', 'Eliot'), ('LEBOURG', 'Christian'))
) AS s
WHERE NOT EXISTS (
  SELECT 1 FROM public.collectif_membre AS cm
  WHERE cm.personne_id = s.pid AND cm.entente_id = 'b9ace904-02ca-48a6-b5fe-ff0f2e6913d0'
    AND cm.role = 'staff' AND cm.date_fin IS NULL
);

-- ---------------------------------------------------------------------
-- 8. Contrôle final (fail-loud → annule tout si un compte diverge)
-- ---------------------------------------------------------------------
DO $verif_post$
DECLARE
  v_ent constant uuid := 'b9ace904-02ca-48a6-b5fe-ff0f2e6913d0';
  v_n integer;
BEGIN
  SELECT count(*) INTO v_n FROM public.personnes
  WHERE source_creation = 'sporteasy_minimes_2026-2027_2026-12-01';
  IF v_n <> 9 THEN RAISE EXCEPTION 'post : % fiche(s) créée(s) (attendu 9)', v_n; END IF;

  SELECT count(*) INTO v_n FROM public.personnes
  WHERE id IN ('a63eb31a-7e7f-406c-b210-366b9d87d781', 'd157ecd1-b56e-4506-b362-ac943c605cc8');
  IF v_n <> 0 THEN RAISE EXCEPTION 'post : % absorbée(s) encore présente(s)', v_n; END IF;

  SELECT count(*) INTO v_n FROM public.ident_fusion_log
  WHERE absorbee_id IN ('a63eb31a-7e7f-406c-b210-366b9d87d781', 'd157ecd1-b56e-4506-b362-ac943c605cc8');
  IF v_n <> 2 THEN RAISE EXCEPTION 'post : % ligne(s) de journal de fusion (attendu 2)', v_n; END IF;

  SELECT count(*) INTO v_n FROM public.collectif_membre
  WHERE entente_id = v_ent AND role = 'joueur' AND date_fin IS NULL;
  IF v_n <> 62 THEN RAISE EXCEPTION 'post : % ligne(s) joueur active(s) (attendu 62)', v_n; END IF;

  SELECT count(*) INTO v_n FROM (
    SELECT personne_id FROM public.collectif_membre
    WHERE entente_id = v_ent AND role = 'joueur' AND date_fin IS NULL
    GROUP BY personne_id HAVING count(*) > 1) AS d;
  IF v_n <> 0 THEN RAISE EXCEPTION 'post : % joueur(s) en double au collectif', v_n; END IF;

  SELECT count(*) INTO v_n FROM public.collectif_membre
  WHERE entente_id = v_ent AND role = 'staff' AND date_fin IS NULL;
  IF v_n <> 17 THEN RAISE EXCEPTION 'post : % staff actif(s) (attendu 17)', v_n; END IF;

  SELECT count(*) INTO v_n FROM public.collectif_membre AS cm
  INNER JOIN public.personnes AS p ON cm.personne_id = p.id
  WHERE cm.entente_id = v_ent AND cm.role = 'staff' AND cm.date_fin IS NULL
    AND (p.nom, p.prenom) IN (('BOUCHEZ', 'Rachel'), ('KURTZ', 'Jean-Philippe'),
                              ('MONSELLIER', 'Elodie'), ('HOFFERT', 'Marc'));
  IF v_n <> 0 THEN RAISE EXCEPTION 'post : % personne(s) exclue(s) du staff présente(s)', v_n; END IF;

  SELECT count(*) INTO v_n FROM public.collectif_membre AS cm
  INNER JOIN public.personnes AS p ON cm.personne_id = p.id
  WHERE cm.entente_id = v_ent AND cm.role = 'joueur' AND cm.date_fin IS NULL
    AND p.nom = 'WITTMANN' AND p.prenom = 'Sam';
  IF v_n <> 1 THEN RAISE EXCEPTION 'post : WITTMANN Sam non inscrit par le déclencheur (%)', v_n; END IF;

  RAISE NOTICE 'sql_290 : tous les contrôles sont verts.';
END
$verif_post$;

COMMIT;
