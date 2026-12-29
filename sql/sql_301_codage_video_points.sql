-- =====================================================================
-- sql_301 — CODAGE-VIDEO : points, cartons et changements saisissables même
-- quand une feuille FFR est importée (retour de Manu, 29/12/2026).
-- Constat : sur les M16 J7/J8, la feuille n'apporte que les changements ;
-- sur d'autres matchs elle est complétée à la main. Le refus en base est
-- retiré ; la page prévient en cas de doublon probable. Un nouvel import
-- remplace toujours les faits officiels (inchangé). Faits FFR toujours
-- protégés contre la suppression.
-- =====================================================================
DO $patch$
DECLARE v text; v2 text;
BEGIN
  v := pg_get_functiondef('public.codage_video_coder(uuid,jsonb,uuid)'::regprocedure);
  v2 := regexp_replace(v, '    IF v_ffr AND public\._cv_officiel\(v_oid\) THEN\n[^\n]*\n    END IF;\n', '');
  v2 := regexp_replace(v2, '  v_ffr := EXISTS \(SELECT 1 FROM public\.chronologie_suivi c\n[^\n]*\n', '');
  v2 := replace(v2, 'v_ffr boolean; ', '');
  IF v2 LIKE '%v_ffr%' OR length(v) - length(v2) NOT BETWEEN 300 AND 500 THEN RAISE EXCEPTION 'sql_301 : coder non corrigé (%)', length(v) - length(v2); END IF;
  EXECUTE v2;
  v := pg_get_functiondef('public.codage_video_annuler(uuid,uuid[],boolean)'::regprocedure);
  v2 := regexp_replace(v, '  IF NOT p_annule AND EXISTS .*?  END IF;\n', '');
  IF v2 LIKE '%_cv_officiel%' OR v2 NOT LIKE '%source_saisie = ''ffr''%' OR length(v) - length(v2) NOT BETWEEN 300 AND 600 THEN RAISE EXCEPTION 'sql_301 : annuler non corrigé (%)', length(v) - length(v2); END IF;
  EXECUTE v2;
END $patch$;
