-- =====================================================================
-- sql_289_echelle_5_niveaux
-- FAIT FOI : Conception-EVAL-JOUEUR-v1.md §13 Avenant E « Échelle à
-- 5 niveaux », gelé par Manu le 01/12/2026 (« je gèle »), lot E1.
--   D51/D52 : niveaux '1' (meilleur) à '5' pour la note du match et les
--             6 critères, partout (éval match, bilans, auto-évaluation).
--   D54 (option A) : mêmes colonnes texte ; les contrôles acceptent
--             '1'..'5' EN PLUS de 'V','O','R' (aucune colonne ajoutée).
--   D55 : aucune donnée modifiée ; les anciennes valeurs V/O/R restent.
--   D53 : points à travailler possibles sous tout critère noté 1 à 5
--         (et toujours sous O ou R, ancienne échelle) ; jamais sous V
--         ni sans note.
-- Objets touchés (aucune signature modifiée, aucun DROP de fonction) :
--   contraintes eval_match_feu_check, eval_match_criteres_check,
--   eval_match_mental_check, eval_bilan_feux_check,
--   eval_bilan_mental_check, auto_eval_match_feux_check,
--   auto_eval_match_mental_check (DROP + ADD, même nom) ;
--   _ej_norm_sous_criteres(jsonb, jsonb) et envoyer_auto_eval(...)
--   remplacées à signature identique.
-- Décision technique (tracée) : envoyer_auto_eval accepte encore V/O/R
--   pendant la transition, pour que l'espace joueur actuel (v2.5)
--   fonctionne jusqu'au déploiement du lot E4 ; le 1..5 seul est imposé
--   par les écrans (D55).
-- Mode : DRY-RUN (ROLLBACK final). Le fichier -COMMIT est identique,
-- ROLLBACK remplacé par COMMIT, sur feu vert explicite de Manu.
-- =====================================================================

BEGIN;

-- ---------------------------------------------------------------------
-- 0. Instantané AVANT : volumes et empreinte des données de niveaux
-- ---------------------------------------------------------------------
DO $snap$
BEGIN
  CREATE TEMP TABLE _snap_avant ON COMMIT DROP AS
  SELECT 'eval_match' AS t, count(*) AS n,
         md5(string_agg(concat_ws('|', id, feu, feu_tech_indiv, feu_physique, feu_tech_poste,
             feu_comprehension, feu_etat_esprit, feu_mental, sous_criteres::text), ',' ORDER BY id)) AS h
  FROM public.eval_match
  UNION ALL
  SELECT 'eval_bilan', count(*),
         md5(string_agg(concat_ws('|', id, feu_tech_indiv, feu_physique, feu_tech_poste,
             feu_comprehension, feu_etat_esprit, feu_mental, sous_criteres::text), ',' ORDER BY id))
  FROM public.eval_bilan
  UNION ALL
  SELECT 'auto_eval_match', count(*),
         md5(string_agg(concat_ws('|', id, feu_tech_indiv, feu_physique, feu_tech_poste,
             feu_comprehension, feu_etat_esprit, feu_mental, sous_criteres::text), ',' ORDER BY id))
  FROM public.auto_eval_match;
END
$snap$;

-- ---------------------------------------------------------------------
-- 1. Contraintes (D54) : '1'..'5' + 'V','O','R'
-- ---------------------------------------------------------------------
ALTER TABLE public.eval_match DROP CONSTRAINT eval_match_feu_check;
ALTER TABLE public.eval_match ADD CONSTRAINT eval_match_feu_check CHECK (
  feu IS NULL OR feu = ANY (ARRAY['1', '2', '3', '4', '5', 'V', 'O', 'R'])
);

ALTER TABLE public.eval_match DROP CONSTRAINT eval_match_criteres_check;
ALTER TABLE public.eval_match ADD CONSTRAINT eval_match_criteres_check CHECK (
  coalesce(feu_tech_indiv, 'V') = ANY (ARRAY['1', '2', '3', '4', '5', 'V', 'O', 'R'])
  AND coalesce(feu_physique, 'V') = ANY (ARRAY['1', '2', '3', '4', '5', 'V', 'O', 'R'])
  AND coalesce(feu_tech_poste, 'V') = ANY (ARRAY['1', '2', '3', '4', '5', 'V', 'O', 'R'])
  AND coalesce(feu_comprehension, 'V') = ANY (ARRAY['1', '2', '3', '4', '5', 'V', 'O', 'R'])
  AND coalesce(feu_etat_esprit, 'V') = ANY (ARRAY['1', '2', '3', '4', '5', 'V', 'O', 'R'])
);

ALTER TABLE public.eval_match DROP CONSTRAINT eval_match_mental_check;
ALTER TABLE public.eval_match ADD CONSTRAINT eval_match_mental_check CHECK (
  feu_mental IS NULL OR feu_mental = ANY (ARRAY['1', '2', '3', '4', '5', 'V', 'O', 'R'])
);

ALTER TABLE public.eval_bilan DROP CONSTRAINT eval_bilan_feux_check;
ALTER TABLE public.eval_bilan ADD CONSTRAINT eval_bilan_feux_check CHECK (
  coalesce(feu_tech_indiv, 'V') = ANY (ARRAY['1', '2', '3', '4', '5', 'V', 'O', 'R'])
  AND coalesce(feu_physique, 'V') = ANY (ARRAY['1', '2', '3', '4', '5', 'V', 'O', 'R'])
  AND coalesce(feu_tech_poste, 'V') = ANY (ARRAY['1', '2', '3', '4', '5', 'V', 'O', 'R'])
  AND coalesce(feu_comprehension, 'V') = ANY (ARRAY['1', '2', '3', '4', '5', 'V', 'O', 'R'])
  AND coalesce(feu_etat_esprit, 'V') = ANY (ARRAY['1', '2', '3', '4', '5', 'V', 'O', 'R'])
);

ALTER TABLE public.eval_bilan DROP CONSTRAINT eval_bilan_mental_check;
ALTER TABLE public.eval_bilan ADD CONSTRAINT eval_bilan_mental_check CHECK (
  feu_mental IS NULL OR feu_mental = ANY (ARRAY['1', '2', '3', '4', '5', 'V', 'O', 'R'])
);

ALTER TABLE public.auto_eval_match DROP CONSTRAINT auto_eval_match_feux_check;
ALTER TABLE public.auto_eval_match ADD CONSTRAINT auto_eval_match_feux_check CHECK (
  feu_tech_indiv = ANY (ARRAY['1', '2', '3', '4', '5', 'V', 'O', 'R'])
  AND feu_physique = ANY (ARRAY['1', '2', '3', '4', '5', 'V', 'O', 'R'])
  AND feu_tech_poste = ANY (ARRAY['1', '2', '3', '4', '5', 'V', 'O', 'R'])
  AND feu_comprehension = ANY (ARRAY['1', '2', '3', '4', '5', 'V', 'O', 'R'])
  AND feu_etat_esprit = ANY (ARRAY['1', '2', '3', '4', '5', 'V', 'O', 'R'])
);

ALTER TABLE public.auto_eval_match DROP CONSTRAINT auto_eval_match_mental_check;
ALTER TABLE public.auto_eval_match ADD CONSTRAINT auto_eval_match_mental_check CHECK (
  feu_mental IS NULL OR feu_mental = ANY (ARRAY['1', '2', '3', '4', '5', 'V', 'O', 'R'])
);

-- ---------------------------------------------------------------------
-- 2. _ej_norm_sous_criteres (D53) — signature identique
--    Seule la condition de note change : 1..5, O ou R.
-- ---------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public._ej_norm_sous_criteres(p jsonb, p_feux jsonb)
RETURNS jsonb
LANGUAGE plpgsql
IMMUTABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_out jsonb := '{}'::jsonb;
  v_cle text;
  v_val jsonb;
  v_el jsonb;
  v_code text;
  v_liste jsonb;
BEGIN
  IF p IS NULL OR p = 'null'::jsonb THEN
    RETURN '{}'::jsonb;
  END IF;
  IF jsonb_typeof(p) <> 'object' THEN
    RAISE EXCEPTION 'Sous-critères : objet attendu' USING ERRCODE = '22023';
  END IF;
  FOR v_cle, v_val IN SELECT k, v FROM jsonb_each(p) AS t (k, v) LOOP
    IF v_cle NOT IN ('tech_indiv', 'physique', 'tech_poste', 'comprehension', 'etat_esprit', 'mental') THEN
      RAISE EXCEPTION 'Sous-critères : critère inconnu (%)', v_cle USING ERRCODE = '22023';
    END IF;
    IF jsonb_typeof(v_val) <> 'array' THEN
      RAISE EXCEPTION 'Sous-critères : liste attendue pour %', v_cle USING ERRCODE = '22023';
    END IF;
    v_liste := '[]'::jsonb;
    FOR v_el IN SELECT x FROM jsonb_array_elements(v_val) x LOOP
      IF jsonb_typeof(v_el) <> 'string' THEN
        RAISE EXCEPTION 'Sous-critères : code texte attendu' USING ERRCODE = '22023';
      END IF;
      v_code := btrim(v_el #>> '{}');
      CONTINUE WHEN v_code = '';
      IF v_code !~ '^[a-z0-9_-]{1,40}$' THEN
        RAISE EXCEPTION 'Sous-critères : code invalide (%)', v_code USING ERRCODE = '22023';
      END IF;
      IF NOT v_liste ? v_code THEN
        v_liste := v_liste || to_jsonb(v_code);
      END IF;
    END LOOP;
    CONTINUE WHEN jsonb_array_length(v_liste) = 0;
    IF jsonb_array_length(v_liste) > 20 THEN
      RAISE EXCEPTION 'Sous-critères : 20 au plus par critère' USING ERRCODE = '22023';
    END IF;
    -- sql_289 (D53) : sous tout critère noté 1 à 5 ; O ou R pour l'ancienne échelle.
    IF coalesce(p_feux ->> v_cle, '') NOT IN ('1', '2', '3', '4', '5', 'O', 'R') THEN
      RAISE EXCEPTION 'Sous-critères possibles seulement sous un critère noté (%)', v_cle USING ERRCODE = '22023';
    END IF;
    v_out := v_out || jsonb_build_object(v_cle, v_liste);
  END LOOP;
  RETURN v_out;
END;
$function$;

-- ---------------------------------------------------------------------
-- 3. envoyer_auto_eval (D51/D55) — signature identique
--    Seuls les deux contrôles de valeurs changent.
-- ---------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.envoyer_auto_eval(
  p_token text, p_evenement_id uuid,
  p_feu_tech_indiv text, p_feu_physique text, p_feu_tech_poste text,
  p_feu_comprehension text, p_feu_etat_esprit text,
  p_gene_signalee boolean, p_gene_detail text DEFAULT NULL::text,
  p_commentaire text DEFAULT NULL::text, p_feu_mental text DEFAULT NULL::text,
  p_sous_criteres jsonb DEFAULT NULL::jsonb, p_poste_famille text DEFAULT NULL::text,
  p_objectifs jsonb DEFAULT NULL::jsonb, p_bilan_objectifs jsonb DEFAULT NULL::jsonb)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_pid uuid := public._ej_personne_du_jeton(p_token);
  v_txt text := nullif(btrim(p_commentaire), '');
  v_gene text := nullif(btrim(p_gene_detail), '');
  v_row public.auto_eval_match;
  v_feux text[] := ARRAY[upper(btrim(p_feu_tech_indiv)), upper(btrim(p_feu_physique)),
                         upper(btrim(p_feu_tech_poste)), upper(btrim(p_feu_comprehension)),
                         upper(btrim(p_feu_etat_esprit))];
  v_mental text := nullif(upper(btrim(p_feu_mental)), '');
  v_poste text := nullif(lower(btrim(p_poste_famille)), '');
  v_sc jsonb;
  v_obj jsonb;
  v_bilan jsonb;
BEGIN
  IF v_pid IS NULL THEN
    RAISE EXCEPTION 'Lien invalide ou expiré' USING ERRCODE = '42501';
  END IF;
  -- sql_289 (D51/D55) : 1 à 5 ; V/O/R encore acceptés pendant la transition (écran v2.5).
  IF EXISTS (SELECT 1 FROM unnest(v_feux) f
             WHERE f IS NULL OR f NOT IN ('1', '2', '3', '4', '5', 'V', 'O', 'R')) THEN
    RAISE EXCEPTION 'Les critères doivent être notés (de 1 à 5)' USING ERRCODE = '22023';
  END IF;
  IF v_mental IS NOT NULL AND v_mental NOT IN ('1', '2', '3', '4', '5', 'V', 'O', 'R') THEN
    RAISE EXCEPTION 'Critère Mental invalide (de 1 à 5)' USING ERRCODE = '22023';
  END IF;
  IF v_poste IS NOT NULL AND v_poste !~ '^[a-z0-9_]{1,30}$' THEN
    RAISE EXCEPTION 'Famille de postes invalide' USING ERRCODE = '22023';
  END IF;
  IF p_gene_signalee IS NULL THEN
    RAISE EXCEPTION 'Réponds à la question sur une blessure, une gêne ou une fatigue' USING ERRCODE = '22023';
  END IF;
  IF NOT p_gene_signalee THEN
    v_gene := NULL;
  ELSIF v_gene IS NULL THEN
    RAISE EXCEPTION 'Explique-nous ta blessure, ta gêne ou ta fatigue' USING ERRCODE = '22023';
  ELSIF char_length(v_gene) > 500 THEN
    RAISE EXCEPTION 'Explication trop longue (500 caractères maximum)' USING ERRCODE = '22023';
  END IF;
  IF v_txt IS NOT NULL AND char_length(v_txt) > 280 THEN
    RAISE EXCEPTION 'Commentaire trop long (280 caractères maximum)' USING ERRCODE = '22023';
  END IF;
  v_sc := public._ej_norm_sous_criteres(p_sous_criteres, jsonb_build_object(
    'tech_indiv', v_feux[1], 'physique', v_feux[2], 'tech_poste', v_feux[3],
    'comprehension', v_feux[4], 'etat_esprit', v_feux[5], 'mental', v_mental));
  v_obj := public._ej_norm_objectifs(p_objectifs);
  v_bilan := public._ej_norm_bilan_objectifs(p_bilan_objectifs);
  IF EXISTS (SELECT 1 FROM public.auto_eval_match a
             WHERE a.personne_id = v_pid AND a.evenement_id = p_evenement_id) THEN
    RAISE EXCEPTION 'Auto-évaluation déjà envoyée pour ce match' USING ERRCODE = '23505';
  END IF;
  IF NOT public._ej_match_auto_evaluable(v_pid, p_evenement_id) THEN
    RAISE EXCEPTION 'Ce match ne peut pas être auto-évalué' USING ERRCODE = '22023';
  END IF;
  INSERT INTO public.auto_eval_match (personne_id, evenement_id,
    feu_tech_indiv, feu_physique, feu_tech_poste, feu_comprehension, feu_etat_esprit, feu_mental,
    commentaire, gene_signalee, gene_detail,
    sous_criteres, poste_famille, objectifs, bilan_objectifs)
  VALUES (v_pid, p_evenement_id, v_feux[1], v_feux[2], v_feux[3], v_feux[4], v_feux[5], v_mental,
          v_txt, p_gene_signalee, v_gene,
          v_sc, v_poste, v_obj, v_bilan)
  RETURNING * INTO v_row;
  RETURN public._ej_json_auto(v_row);
END;
$function$;

-- ---------------------------------------------------------------------
-- 4. Vérifications fail-loud
-- ---------------------------------------------------------------------
DO $verif$
DECLARE
  v_n int;
  v_ok boolean;
  v_err boolean;
  v_def text;
BEGIN
  -- T01 : 7 contraintes présentes, chacune accepte '5' et 'V' (définition)
  SELECT count(*) INTO v_n FROM pg_constraint
  WHERE conname IN ('eval_match_feu_check', 'eval_match_criteres_check', 'eval_match_mental_check',
                    'eval_bilan_feux_check', 'eval_bilan_mental_check',
                    'auto_eval_match_feux_check', 'auto_eval_match_mental_check')
    AND contype = 'c'
    AND pg_get_constraintdef(oid) LIKE '%''5''%' AND pg_get_constraintdef(oid) LIKE '%''V''%';
  IF v_n <> 7 THEN RAISE EXCEPTION 'T01 KO : % contraintes conformes sur 7', v_n; END IF;

  -- T02 : contraintes validées (pas NOT VALID)
  SELECT count(*) INTO v_n FROM pg_constraint
  WHERE conname LIKE ANY (ARRAY['eval_match_%_check', 'eval_bilan_%_check', 'auto_eval_match_%_check'])
    AND NOT convalidated;
  IF v_n <> 0 THEN RAISE EXCEPTION 'T02 KO : % contrainte(s) non validée(s)', v_n; END IF;

  -- T03 : données strictement inchangées
  SELECT bool_and(a.n = b.n AND a.h IS NOT DISTINCT FROM b.h) INTO v_ok
  FROM _snap_avant a
  JOIN (
    SELECT 'eval_match' AS t, count(*) AS n,
           md5(string_agg(concat_ws('|', id, feu, feu_tech_indiv, feu_physique, feu_tech_poste,
               feu_comprehension, feu_etat_esprit, feu_mental, sous_criteres::text), ',' ORDER BY id)) AS h
    FROM public.eval_match
    UNION ALL
    SELECT 'eval_bilan', count(*),
           md5(string_agg(concat_ws('|', id, feu_tech_indiv, feu_physique, feu_tech_poste,
               feu_comprehension, feu_etat_esprit, feu_mental, sous_criteres::text), ',' ORDER BY id))
    FROM public.eval_bilan
    UNION ALL
    SELECT 'auto_eval_match', count(*),
           md5(string_agg(concat_ws('|', id, feu_tech_indiv, feu_physique, feu_tech_poste,
               feu_comprehension, feu_etat_esprit, feu_mental, sous_criteres::text), ',' ORDER BY id))
    FROM public.auto_eval_match
  ) b USING (t);
  IF NOT coalesce(v_ok, false) THEN RAISE EXCEPTION 'T03 KO : données modifiées'; END IF;

  -- T04 : sous-critères acceptés sous 1 (D53)
  IF public._ej_norm_sous_criteres('{"physique":["endurance"]}', '{"physique":"1"}')
     <> '{"physique":["endurance"]}'::jsonb THEN
    RAISE EXCEPTION 'T04 KO : sous-critère refusé sous 1';
  END IF;

  -- T05 : acceptés sous 5 et sous O (ancienne échelle)
  IF public._ej_norm_sous_criteres('{"mental":["confiance"]}', '{"mental":"5"}') = '{}'::jsonb
     OR public._ej_norm_sous_criteres('{"mental":["confiance"]}', '{"mental":"O"}') = '{}'::jsonb THEN
    RAISE EXCEPTION 'T05 KO : sous-critère refusé sous 5 ou O';
  END IF;

  -- T06 : refusés sous V
  v_err := false;
  BEGIN
    PERFORM public._ej_norm_sous_criteres('{"mental":["confiance"]}', '{"mental":"V"}');
  EXCEPTION WHEN sqlstate '22023' THEN v_err := true;
  END;
  IF NOT v_err THEN RAISE EXCEPTION 'T06 KO : sous-critère accepté sous V'; END IF;

  -- T07 : refusés sans note
  v_err := false;
  BEGIN
    PERFORM public._ej_norm_sous_criteres('{"mental":["confiance"]}', '{}');
  EXCEPTION WHEN sqlstate '22023' THEN v_err := true;
  END;
  IF NOT v_err THEN RAISE EXCEPTION 'T07 KO : sous-critère accepté sans note'; END IF;

  -- T08 : la contrainte refuse une valeur hors échelle ('6')
  v_err := false;
  BEGIN
    UPDATE public.eval_match SET feu_physique = '6'
    WHERE id = (SELECT id FROM public.eval_match ORDER BY id LIMIT 1);
  EXCEPTION WHEN check_violation THEN v_err := true;
  END;
  IF NOT v_err THEN RAISE EXCEPTION 'T08 KO : valeur 6 acceptée'; END IF;

  -- T09 : la contrainte accepte '3' sur eval_match (note du match + critère)
  --       (modification annulée par le ROLLBACK final du dry-run ;
  --        en COMMIT, sous-bloc annulé par l'exception volontaire)
  BEGIN
    UPDATE public.eval_match SET feu = '3', feu_physique = '3'
    WHERE id = (SELECT id FROM public.eval_match ORDER BY id LIMIT 1);
    RAISE EXCEPTION USING ERRCODE = 'P0001', MESSAGE = 'T09_ANNULER';
  EXCEPTION WHEN raise_exception THEN
    IF SQLERRM <> 'T09_ANNULER' THEN RAISE; END IF;
  END;

  -- T10 : idem auto_eval_match (5 critères NOT NULL) et eval_bilan
  BEGIN
    UPDATE public.auto_eval_match SET feu_tech_indiv = '1', feu_mental = '5'
    WHERE id = (SELECT id FROM public.auto_eval_match ORDER BY id LIMIT 1);
    UPDATE public.eval_bilan SET feu_physique = '2', feu_mental = '4'
    WHERE id = (SELECT id FROM public.eval_bilan ORDER BY id LIMIT 1);
    RAISE EXCEPTION USING ERRCODE = 'P0001', MESSAGE = 'T10_ANNULER';
  EXCEPTION WHEN raise_exception THEN
    IF SQLERRM <> 'T10_ANNULER' THEN RAISE; END IF;
  END;

  -- T11 : données toujours inchangées après T08–T10 (sous-blocs annulés)
  SELECT bool_and(a.n = b.n AND a.h IS NOT DISTINCT FROM b.h) INTO v_ok
  FROM _snap_avant a
  JOIN (
    SELECT 'eval_match' AS t, count(*) AS n,
           md5(string_agg(concat_ws('|', id, feu, feu_tech_indiv, feu_physique, feu_tech_poste,
               feu_comprehension, feu_etat_esprit, feu_mental, sous_criteres::text), ',' ORDER BY id)) AS h
    FROM public.eval_match
    UNION ALL
    SELECT 'eval_bilan', count(*),
           md5(string_agg(concat_ws('|', id, feu_tech_indiv, feu_physique, feu_tech_poste,
               feu_comprehension, feu_etat_esprit, feu_mental, sous_criteres::text), ',' ORDER BY id))
    FROM public.eval_bilan
    UNION ALL
    SELECT 'auto_eval_match', count(*),
           md5(string_agg(concat_ws('|', id, feu_tech_indiv, feu_physique, feu_tech_poste,
               feu_comprehension, feu_etat_esprit, feu_mental, sous_criteres::text), ',' ORDER BY id))
    FROM public.auto_eval_match
  ) b USING (t);
  IF NOT coalesce(v_ok, false) THEN RAISE EXCEPTION 'T11 KO : données modifiées par les tests'; END IF;

  -- T12 : une seule version de chaque fonction (pas de surcharge)
  SELECT count(*) INTO v_n FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
  WHERE n.nspname = 'public' AND p.proname IN ('_ej_norm_sous_criteres', 'envoyer_auto_eval');
  IF v_n <> 2 THEN RAISE EXCEPTION 'T12 KO : % fonctions (2 attendues)', v_n; END IF;

  -- T13 : nouvelles définitions en place
  SELECT pg_get_functiondef('public.envoyer_auto_eval(text,uuid,text,text,text,text,text,boolean,text,text,text,jsonb,text,jsonb,jsonb)'::regprocedure)
    INTO v_def;
  IF v_def NOT LIKE '%sql_289%' THEN RAISE EXCEPTION 'T13 KO : envoyer_auto_eval non remplacée'; END IF;
  SELECT pg_get_functiondef('public._ej_norm_sous_criteres(jsonb,jsonb)'::regprocedure) INTO v_def;
  IF v_def NOT LIKE '%sql_289%' THEN RAISE EXCEPTION 'T13 KO : _ej_norm_sous_criteres non remplacée'; END IF;

  -- T14 : droits d'exécution inchangés (anon garde envoyer_auto_eval,
  --       helper fermé : ni anon ni authenticated)
  IF NOT has_function_privilege('anon', 'public.envoyer_auto_eval(text,uuid,text,text,text,text,text,boolean,text,text,text,jsonb,text,jsonb,jsonb)', 'EXECUTE') THEN
    RAISE EXCEPTION 'T14 KO : envoyer_auto_eval fermée à anon';
  END IF;
  IF has_function_privilege('anon', 'public._ej_norm_sous_criteres(jsonb,jsonb)', 'EXECUTE')
     OR has_function_privilege('authenticated', 'public._ej_norm_sous_criteres(jsonb,jsonb)', 'EXECUTE') THEN
    RAISE EXCEPTION 'T14 KO : helper _ej_norm_sous_criteres ouvert';
  END IF;

  RAISE NOTICE 'sql_289 : T01–T14 verts';
END
$verif$;

SELECT 'sql_289 : T01–T14 verts' AS resultat;

ROLLBACK;
