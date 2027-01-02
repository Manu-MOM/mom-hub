-- =====================================================================
-- sql_302 — FIX-FLUX-AGENDA-SALARIE : rouvre flux_seances_salarie à `anon`.
-- Constat (02/01/2027) : le workflow « Flux agenda salarié (sortant) »
-- échoue chaque jour (401 / 42501) ; dernière réussite le 10/07/2026 au
-- matin. sql_193 (resserrage des RPC anonymes, 10/07/2026) a révoqué le
-- droit posé par sql_144, sans exception pour ce flux sans session.
-- Portée : cette seule fonction. Corps inchangé. Elle expose dates,
-- horaires, missions et lieux à qui connaît l'identifiant du salarié ;
-- ces informations sont déjà publiées dans data/lohann.ics.
-- ATTENTION : rejouer sql_193 révoquerait de nouveau ce droit.
-- Feu vert COMMIT de Manu : 02/01/2027.
-- =====================================================================
GRANT EXECUTE ON FUNCTION public.flux_seances_salarie(uuid) TO anon;

DO $verif$
BEGIN
  IF NOT has_function_privilege('anon', 'public.flux_seances_salarie(uuid)', 'EXECUTE') THEN
    RAISE EXCEPTION 'sql_302 : droit anon absent';
  END IF;
END $verif$;
