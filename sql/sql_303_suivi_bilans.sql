-- sql_303 — SUIVI-BILANS, lot L1 (FAIT FOI Conception-SUIVI-BILANS-v1, gelé le 02/01/2027)
-- Additif : 1 table, 2 fonctions. Aucun objet existant modifié.

CREATE TABLE public.eval_bilan_non_concerne (
  personne_id uuid NOT NULL REFERENCES public.personnes(id) ON DELETE CASCADE,
  saison_id uuid NOT NULL REFERENCES public.saisons(id),
  periode text NOT NULL CHECK (periode IN ('pre_saison', 'p1', 'p2', 'p3')),
  marque_par uuid REFERENCES public.personnes(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (personne_id, saison_id, periode)
);
ALTER TABLE public.eval_bilan_non_concerne ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.eval_bilan_non_concerne FROM PUBLIC, anon, authenticated;
COMMENT ON TABLE public.eval_bilan_non_concerne IS
  'SUIVI-BILANS D2/D10 : joueur sans bilan attendu sur une période. Aucun motif. Accès par fonctions seulement.';

CREATE FUNCTION public.lister_suivi_bilans(p_categorie_id uuid, p_saison_id uuid DEFAULT NULL)
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_saison uuid := coalesce(p_saison_id, public._pp_saison_active());
BEGIN
  IF p_categorie_id IS NULL THEN
    RAISE EXCEPTION 'p_categorie_id requis' USING ERRCODE = '22023';
  END IF;
  IF auth.uid() IS NULL OR NOT (public.has_role('admin') OR public.has_role('bureau')
          OR public.puis_je_lire_categorie(p_categorie_id)) THEN
    RAISE EXCEPTION 'Droit insuffisant' USING ERRCODE = '42501';
  END IF;
  RETURN (
    WITH joueurs AS (  -- D6 : collectif actif, renforts temporaires exclus
      SELECT DISTINCT cm.personne_id
      FROM public.collectif_membre cm
      JOIN public.ententes e ON e.id = cm.entente_id
      WHERE e.categorie_id = p_categorie_id AND e.saison_id = v_saison
        AND cm.role = 'joueur' AND cm.statut <> 'renfort_temporaire'
        AND cm.date_fin IS NULL
    ), matchs AS MATERIALIZED (  -- D9 : championnat, joué, non annulé
      SELECT ev.id, public._ej_niveau(ev.id) AS niveau
      FROM public.evenements ev
      WHERE ev.saison_id = v_saison
        AND ev.type_evenement = 'competition' AND ev.type_competition = 'match_championnat'
        AND ev.etat <> 'annule' AND ev.date_debut <= now()
        AND public._ej_cat_evenement(ev.id) = p_categorie_id
    ), joues AS (
      SELECT cj.joueur_id, m.niveau, count(DISTINCT m.id) AS nb
      FROM matchs m
      JOIN public.compositions co ON co.evenement_id = m.id AND co.est_active
        AND co.type_compo = 'match' AND co.cote = 'mom'
      JOIN public.composition_joueurs cj ON cj.composition_id = co.id
      WHERE m.niveau IS NOT NULL
      GROUP BY cj.joueur_id, m.niveau
    )
    SELECT jsonb_build_object(
      'categorie', (SELECT jsonb_build_object('id', c.id, 'code', c.code)
                    FROM public.categories c WHERE c.id = p_categorie_id),
      'saison', (SELECT jsonb_build_object('id', s.id, 'code', s.code)
                 FROM public.saisons s WHERE s.id = v_saison),
      'niveaux', coalesce((SELECT jsonb_agg(DISTINCT m.niveau) FROM matchs m
                           WHERE m.niveau IS NOT NULL), '[]'::jsonb),
      'joueurs', coalesce((
        SELECT jsonb_agg(jsonb_build_object(
          'id', p.id, 'nom', p.nom, 'prenom', p.prenom,
          'club', (SELECT cl.nom_court FROM public.clubs cl WHERE cl.id = p.club_principal_id),
          'peut_ecrire', public._ej_peut_ecrire_joueur(p.id),
          'matchs', coalesce((SELECT jsonb_object_agg(j.niveau, j.nb)
                              FROM joues j WHERE j.joueur_id = p.id), '{}'::jsonb),
          'bilans', coalesce((SELECT jsonb_object_agg(b.periode, jsonb_build_object(
                                'statut', b.statut, 'updated_at', b.updated_at,
                                'par', (SELECT r.prenom FROM public.personnes r WHERE r.id = b.redige_par)))
                              FROM public.eval_bilan b
                              WHERE b.personne_id = p.id AND b.saison_id = v_saison), '{}'::jsonb),
          'non_concerne', coalesce((SELECT jsonb_agg(n.periode)
                                    FROM public.eval_bilan_non_concerne n
                                    WHERE n.personne_id = p.id AND n.saison_id = v_saison), '[]'::jsonb))
          ORDER BY p.nom, p.prenom, p.id)
        FROM joueurs jo
        JOIN public.personnes p ON p.id = jo.personne_id AND NOT p.est_archive), '[]'::jsonb))
  );
END;
$function$;

CREATE FUNCTION public.marquer_non_concerne(
  p_personne_id uuid, p_periode text, p_non_concerne boolean, p_saison_id uuid DEFAULT NULL)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_saison uuid := coalesce(p_saison_id, public._pp_saison_active());
BEGIN
  IF p_personne_id IS NULL OR p_non_concerne IS NULL OR v_saison IS NULL THEN
    RAISE EXCEPTION 'Joueur, choix et saison requis' USING ERRCODE = '22023';
  END IF;
  IF p_periode IS NULL OR p_periode NOT IN ('pre_saison', 'p1', 'p2', 'p3') THEN
    RAISE EXCEPTION 'Période invalide (pre_saison | p1 | p2 | p3)' USING ERRCODE = '22023';
  END IF;
  IF NOT public._ej_peut_ecrire_joueur(p_personne_id) THEN
    RAISE EXCEPTION 'Droit insuffisant' USING ERRCODE = '42501';
  END IF;
  IF p_non_concerne THEN
    IF EXISTS (SELECT 1 FROM public.eval_bilan b
               WHERE b.personne_id = p_personne_id AND b.saison_id = v_saison
                 AND b.periode = p_periode) THEN
      RAISE EXCEPTION 'Ce joueur a déjà un bilan sur cette période' USING ERRCODE = '22023';
    END IF;
    INSERT INTO public.eval_bilan_non_concerne (personne_id, saison_id, periode, marque_par)
    VALUES (p_personne_id, v_saison, p_periode, public._ej_moi())
    ON CONFLICT (personne_id, saison_id, periode) DO NOTHING;
  ELSE
    DELETE FROM public.eval_bilan_non_concerne n
    WHERE n.personne_id = p_personne_id AND n.saison_id = v_saison AND n.periode = p_periode;
  END IF;
  RETURN jsonb_build_object('personne_id', p_personne_id, 'periode', p_periode,
                            'non_concerne', p_non_concerne);
END;
$function$;

REVOKE ALL ON FUNCTION public.lister_suivi_bilans(uuid, uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.marquer_non_concerne(uuid, text, boolean, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.lister_suivi_bilans(uuid, uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.marquer_non_concerne(uuid, text, boolean, uuid) TO authenticated, service_role;
