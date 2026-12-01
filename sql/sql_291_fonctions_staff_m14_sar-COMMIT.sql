-- =====================================================================
-- sql_291_fonctions_staff_m14_sar.sql — IMPORT-SPORTEASY-M14 lot L2
-- Suite de la recette L1 (01/12/2026) : les coachs SAR n'apparaissaient
-- pas dans l'onglet Fonctions de la page Staff, qui lit fonction_staff
-- (et non le collectif). Avenant à D18 décidé par Manu le 01/12/2026 :
--   « Entraîneur adjoint » en M14, début ce jour, pour MANSE Eliot,
--   LEBOURG Christian, MALOSSANE Adrien, KADIEBWE Olivier (SAR) et
--   KREBS Nicolas (MOM). Pas GONTHIER, pas DUCHATELLE.
-- Effet : ouvre les droits d'encadrant M14 (modèle B5) aux 5 personnes
-- dès qu'elles ont un compte Hub.
--
-- MODE : se termine par ROLLBACK (dry-run). COMMIT sur feu vert de Manu.
-- Idempotent : OUI (aucune insertion si une fonction M14 ouverte existe).
-- =====================================================================

BEGIN;

INSERT INTO public.fonction_staff (personne_id, categorie_id, fonction, date_debut)
SELECT s.pid, '312ebb88-25e8-40c5-8a37-9dd2e3927e2e', 'Entraîneur adjoint', current_date
FROM unnest(ARRAY[
  'e5389ecf-1228-4599-bd20-1027e1121f74', -- MANSE Eliot (SAR)
  'c9ed9053-0aa2-4f32-9f38-89147b94b1fe', -- LEBOURG Christian (SAR)
  'ff3aea6a-4e8f-4ba7-b03b-1effbe58fab4', -- MALOSSANE Adrien (SAR)
  '9b7a6f7b-145c-4d02-88c3-1c21cf231211', -- KADIEBWE Olivier (SAR)
  '9a7dcee4-6600-4d43-967d-9f31c0bb2b76'  -- KREBS Nicolas (MOM)
]::uuid[]) AS s (pid)
WHERE NOT EXISTS (
  SELECT 1 FROM public.fonction_staff AS fs
  WHERE fs.personne_id = s.pid
    AND fs.categorie_id = '312ebb88-25e8-40c5-8a37-9dd2e3927e2e'
    AND fs.date_fin IS NULL
);

DO $verif$
DECLARE v_n integer;
BEGIN
  SELECT count(*) INTO v_n FROM public.fonction_staff
  WHERE categorie_id = '312ebb88-25e8-40c5-8a37-9dd2e3927e2e' AND date_fin IS NULL;
  IF v_n <> 12 THEN RAISE EXCEPTION 'post : % fonction(s) M14 ouverte(s) (attendu 12 = 7 + 5)', v_n; END IF;

  SELECT count(*) INTO v_n FROM public.fonction_staff AS fs
  INNER JOIN public.personnes AS p ON fs.personne_id = p.id
  WHERE fs.categorie_id = '312ebb88-25e8-40c5-8a37-9dd2e3927e2e' AND fs.date_fin IS NULL
    AND p.nom IN ('GONTHIER', 'DUCHATELLE', 'BOUCHEZ', 'KURTZ');
  IF v_n <> 0 THEN RAISE EXCEPTION 'post : % personne(s) exclue(s) avec une fonction M14', v_n; END IF;
END
$verif$;

COMMIT;
