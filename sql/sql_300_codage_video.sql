-- =====================================================================
-- sql_300 — CODAGE-VIDEO, lot L1 (FAIT FOI Conception-CODAGE-VIDEO-v1,
-- gelé par Manu le 29/12/2026). Numéro 299 déjà pris : sql_300.
--   1. types_faute : phase + sanction ; 47 fautes M16 (D6)
--   2. chronologie_suivi : precision_saisie + sanction (D5, D6)
--   3. fonctions codage_video_* (D2, D3, D7, D8) et
--      lister_actions_video_joueur (D9)
--   4. get_chronologie_rencontre (liens publics) : les gestes codés sur
--      la vidéo n'en sortent pas (D10)
-- Aucune ligne existante supprimée. Aucune fonction du suivi actuel modifiée
-- en dehors du filtre du point 4.
-- =====================================================================

-- ---------- 1. Fautes ----------
ALTER TABLE public.types_faute ADD COLUMN phase text;
ALTER TABLE public.types_faute ADD COLUMN sanction text;
ALTER TABLE public.types_faute ADD CONSTRAINT types_faute_phase_check
  CHECK (phase IS NULL OR char_length(btrim(phase)) BETWEEN 1 AND 40);
ALTER TABLE public.types_faute ADD CONSTRAINT types_faute_sanction_check
  CHECK (sanction IS NULL OR sanction IN ('P', 'C', 'M'));

UPDATE public.types_faute SET actif = false
WHERE categorie_id = 'fa2bb289-cef0-4884-82e9-c50699a52a8f' AND libelle <> 'Autre faute';
UPDATE public.types_faute SET ordre = 9000
WHERE categorie_id = 'fa2bb289-cef0-4884-82e9-c50699a52a8f' AND libelle = 'Autre faute';

INSERT INTO public.types_faute (categorie_id, libelle, ordre, actif, phase, sanction)
SELECT 'fa2bb289-cef0-4884-82e9-c50699a52a8f'::uuid, x.lib, 1000 + 10 * x.o, true, x.phase, x.sa
FROM (VALUES
  (1,'Plaquage','Plaquage haut','P'),(2,'Plaquage','Plaqueur ne lâche pas le plaqué','P'),
  (3,'Plaquage','Plaqué ne libère pas le ballon','P'),(4,'Plaquage','Plaquage à deux simultané','P'),
  (5,'Plaquage','Tête en avant au contact','P'),(6,'Plaquage','Va au sol sans être plaqué','P'),
  (7,'Plaquage','Squeeze ball','P'),
  (8,'Ruck','Entrée sur le côté','P'),(9,'Ruck','Mains dans le ruck','P'),
  (10,'Ruck','Ne reste pas sur ses appuis','P'),(11,'Ruck','Ruck écroulé','P'),
  (12,'Ruck','Déblayage dangereux','P'),(13,'Ruck','Ballon non joué en 5 secondes','M'),
  (14,'Hors-jeu','Hors-jeu au ruck ou en défense','P'),(15,'Hors-jeu','Hors-jeu devant le botteur','P'),
  (16,'Hors-jeu','Hors-jeu des 10 mètres','P'),(17,'Hors-jeu','Hors-jeu involontaire','M'),
  (18,'Mêlée','Mêlée écroulée','P'),(19,'Mêlée','Poussée de travers','P'),
  (20,'Mêlée','Mauvaise liaison','P'),(21,'Mêlée','Première ligne se relève','P'),
  (22,'Mêlée','Poussée avant introduction','C'),(23,'Mêlée','Poussée non autorisée (M16)','C'),
  (24,'Mêlée','Entrée anticipée','C'),(25,'Mêlée','Introduction pas droite','C'),
  (26,'Mêlée','Talonnage anticipé','C'),(27,'Mêlée','Hors-jeu en mêlée','P'),
  (28,'Touche','Couloir non respecté','C'),(29,'Touche','Trop de joueurs','C'),
  (30,'Touche','Saut ou soutien anticipé','C'),(31,'Touche','Retard à former la touche','C'),
  (32,'Touche','Contact avant le lancer','P'),(33,'Touche','Sauteur gêné en l''air','P'),
  (34,'Touche','Hors-jeu en touche','P'),
  (35,'Maul','Maul écroulé','P'),(36,'Maul','Entrée sur le côté du maul','P'),
  (37,'Maul','Entrée sans se lier','P'),(38,'Maul','Ballon non sorti du maul','M'),
  (39,'Jeu déloyal','Obstruction, écran','P'),(40,'Jeu déloyal','Plaquage sans ballon ou en retard','P'),
  (41,'Jeu déloyal','Plaquage en l''air','P'),(42,'Jeu déloyal','Plaquage dangereux','P'),
  (43,'Jeu déloyal','Charge sans les bras','P'),(44,'Jeu déloyal','En-avant volontaire','P'),
  (45,'Jeu déloyal','Contestation','P'),(46,'Jeu déloyal','Fautes répétées','P'),
  (47,'Jeu déloyal','Geste violent','P')
) AS x(o, phase, lib, sa);

-- ---------- 2. Précision et sanction d'une action ----------
ALTER TABLE public.chronologie_suivi ADD COLUMN precision_saisie text;
ALTER TABLE public.chronologie_suivi ADD COLUMN sanction text;
ALTER TABLE public.chronologie_suivi ADD CONSTRAINT chronologie_suivi_precision_check
  CHECK (precision_saisie IS NULL OR char_length(btrim(precision_saisie)) BETWEEN 1 AND 80);
ALTER TABLE public.chronologie_suivi ADD CONSTRAINT chronologie_suivi_sanction_check
  CHECK (sanction IS NULL OR sanction IN ('P', 'C', 'M'));

-- ---------- 3a. Aides internes ----------
-- Droits (D8) : admin, bureau ou écriture sur la catégorie du match ; pas d'EDR (D13).
CREATE FUNCTION public._cv_exiger(p_evenement_id uuid, p_ecriture boolean)
RETURNS uuid LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public' AS $f$
DECLARE v_type text; v_cat uuid; v_code text;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Authentification requise.' USING ERRCODE = '42501';
  END IF;
  SELECT e.type_evenement INTO v_type FROM public.evenements e WHERE e.id = p_evenement_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Match introuvable.' USING ERRCODE = '02000';
  END IF;
  IF v_type <> 'competition' THEN
    RAISE EXCEPTION 'Cet évènement n''est pas un match.' USING ERRCODE = '22023';
  END IF;
  v_cat := coalesce(public._ej_cat_evenement(p_evenement_id), public._b5_categorie_de_evenement(p_evenement_id));
  IF NOT (public.has_role('admin') OR public.has_role('bureau')
          OR (v_cat IS NOT NULL AND public.puis_je_ecrire_categorie(v_cat))) THEN
    RAISE EXCEPTION 'Droit insuffisant sur ce match.' USING ERRCODE = '42501';
  END IF;
  SELECT c.code INTO v_code FROM public.categories c WHERE c.id = v_cat;
  IF v_code IN ('M6', 'M8', 'M10', 'M12') THEN
    RAISE EXCEPTION 'Le codage vidéo n''est pas ouvert à l''école de rugby.' USING ERRCODE = '42501';
  END IF;
  IF p_ecriture AND NOT public.chronologie_rencontre_ouverte(p_evenement_id) THEN
    RAISE EXCEPTION 'Match clôturé ou archivé : saisie impossible.' USING ERRCODE = '42501';
  END IF;
  RETURN v_cat;
END; $f$;

CREATE FUNCTION public._cv_officiel(p_oid text)
RETURNS boolean LANGUAGE sql IMMUTABLE SET search_path TO 'public' AS $f$
  SELECT p_oid IN ('obs-A-essai','obs-A-transfo','obs-A-penalite','obs-A-drop',
                   'obs-A-jaune','obs-A-blanc','obs-A-rouge','obs-A-substitution');
$f$;

CREATE FUNCTION public._cv_points(p_oid text)
RETURNS integer LANGUAGE sql IMMUTABLE SET search_path TO 'public' AS $f$
  SELECT CASE p_oid WHEN 'obs-A-essai' THEN 5 WHEN 'obs-A-transfo' THEN 2
                    WHEN 'obs-A-penalite' THEN 3 WHEN 'obs-A-drop' THEN 3 ELSE 0 END;
$f$;

CREATE FUNCTION public._cv_code_valide(p_oid text, p_cat uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $f$
  SELECT coalesce(
    p_oid ~ '^obs-A-geste-(duel|passe|plaquage|ruck|pied)-[0-3]$'
    OR p_oid ~ '^obs-A-marq-(grattage|plaquage-offensif|plaquage-decisif|ras|penalite-vite|franchissement|offload|interception|contre-ruck|ballon-haut|contre-pied|arrache)$'
    OR p_oid IN ('obs-A-en-avant','obs-A-passe-avant','obs-A-passe-interceptee','obs-A-ballon-arrache-subi',
                 'obs-A-grattage-subi','obs-A-contre-ruck-subi','obs-A-ballon-haut-manque','obs-A-aide-plaquage')
    OR p_oid ~ '^obs-A-(melee|touche)-(gagnee-propre|gagnee-sale|volee|pen-pour|pen-contre|cf-pour|cf-contre)$'
    OR p_oid = 'obs-A-touche-pas-droit'
    OR p_oid ~ '^obs-A-22m-(essai|pied|perdu|faute)$'
    OR p_oid ~ '^obs-A-maul-(avance|stoppe|perdu)$'
    OR p_oid IN ('obs-A-renvoi-recup-nous','obs-A-renvoi-recup-eux','obs-A-enbut-aplati','obs-A-enbut-retourne')
    OR public._cv_officiel(p_oid)
    OR p_oid IN ('obs-A-transfo-ratee','obs-A-penalite-ratee','obs-A-drop-rate','obs-A-bleu',
                 'obs-A-blessure','obs-A-retour-exclusion')
    OR (p_oid ~ '^obs-A-faute-[0-9a-f-]{36}$'
        AND EXISTS (SELECT 1 FROM public.types_faute t
                    WHERE t.categorie_id = p_cat AND 'obs-A-faute-' || t.id::text = p_oid)),
    false);
$f$;

-- Temps vidéo (s) d'une ligne : le sien, sinon celui du repère VEO rapproché (anciens matchs).
CREATE FUNCTION public._cv_temps(p_evenement_id uuid, p_ligne_id uuid, p_tc interval)
RETURNS numeric LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $f$
  SELECT coalesce(
    round(extract(epoch FROM p_tc)::numeric, 1),
    (SELECT (r.x ->> 't')::numeric
     FROM public.rapports ra
     CROSS JOIN LATERAL jsonb_array_elements(
       CASE WHEN jsonb_typeof(ra.donnees #> '{veo,reperes}') = 'array'
            THEN ra.donnees #> '{veo,reperes}' ELSE '[]'::jsonb END) AS r(x)
     WHERE ra.evenement_uuid = p_evenement_id
       AND r.x ->> 'lg' = p_ligne_id::text AND r.x ->> 'st' IN ('lie', 'fait')
       AND jsonb_typeof(r.x -> 't') = 'number'
     LIMIT 1));
$f$;

CREATE FUNCTION public._cv_durees(p_evenement_id uuid)
RETURNS integer[] LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $f$
  SELECT coalesce((SELECT s.durees_periodes FROM public.suivi_chrono s
                   WHERE s.evenement_uuid = p_evenement_id), ARRAY[35, 35]);
$f$;

-- Minute de match d'un temps vidéo. Même règle que _minuteDepuisVeo (éditeur, v3.82) :
-- minute révolue, recalée entre les faits FFR placés (minute officielle + 0,5).
CREATE FUNCTION public._cv_minute(p_evenement_id uuid, p_sec numeric, OUT minute integer, OUT periode integer)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public' AS $f$
DECLARE
  v_ke jsonb; v_du integer[]; v_dec numeric; i integer; r record;
  t0 numeric; m0 numeric; mf numeric;
BEGIN
  minute := NULL; periode := NULL;
  IF p_sec IS NULL THEN RETURN; END IF;
  SELECT ra.donnees #> '{veo,coups_envoi}' INTO v_ke
  FROM public.rapports ra WHERE ra.evenement_uuid = p_evenement_id;
  IF v_ke IS NULL OR jsonb_typeof(v_ke) <> 'array' THEN RETURN; END IF;
  FOR i IN 0 .. jsonb_array_length(v_ke) - 1 LOOP
    IF jsonb_typeof(v_ke -> i) = 'number' AND (v_ke ->> i)::numeric <= p_sec THEN
      periode := i + 1; t0 := (v_ke ->> i)::numeric;
    END IF;
  END LOOP;
  IF periode IS NULL THEN RETURN; END IF;
  v_du := public._cv_durees(p_evenement_id);
  SELECT coalesce(sum(d.m), 0) INTO v_dec FROM unnest(v_du[1:periode - 1]) AS d(m);
  m0 := v_dec;
  FOR r IN
    SELECT x.t, x.m FROM (
      SELECT public._cv_temps(cs.evenement_uuid, cs.id, cs.timecode_video) AS t,
             (CASE WHEN cs.minute_match < v_dec THEN v_dec + cs.minute_match ELSE cs.minute_match END) + 0.5 AS m
      FROM public.chronologie_suivi cs
      WHERE cs.evenement_uuid = p_evenement_id AND NOT cs.annule AND cs.source_saisie = 'ffr'
        AND cs.minute_match IS NOT NULL AND cs.periode = _cv_minute.periode) x
    WHERE x.t > t0 ORDER BY x.t, x.m
  LOOP
    CONTINUE WHEN r.t <= t0 OR r.m < m0;
    IF r.t > p_sec THEN
      mf := m0 + (p_sec - t0) * (r.m - m0) / (r.t - t0);
      EXIT;
    END IF;
    t0 := r.t; m0 := r.m;
  END LOOP;
  IF mf IS NULL THEN mf := m0 + (p_sec - t0) / 60; END IF;
  minute := floor(mf + 0.000000001);
  IF periode = 1 AND minute < 1 THEN minute := 1; END IF;
END; $f$;

-- Recalcule la minute des seules actions codées sur la vidéo.
CREATE FUNCTION public._cv_recaler(p_evenement_id uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $f$
DECLARE r record; m record;
BEGIN
  FOR r IN SELECT cs.id, extract(epoch FROM cs.timecode_video)::numeric AS t, cs.minute_match, cs.periode
           FROM public.chronologie_suivi cs
           WHERE cs.evenement_uuid = p_evenement_id AND cs.source_saisie = 'video'
             AND cs.timecode_video IS NOT NULL
  LOOP
    SELECT * INTO m FROM public._cv_minute(p_evenement_id, r.t);
    IF m.minute IS DISTINCT FROM r.minute_match OR coalesce(m.periode, 1) <> r.periode THEN
      UPDATE public.chronologie_suivi SET minute_match = m.minute, periode = coalesce(m.periode, 1) WHERE id = r.id;
    END IF;
  END LOOP;
END; $f$;

CREATE FUNCTION public._cv_json(cs public.chronologie_suivi)
RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $f$
  SELECT jsonb_build_object('id', cs.id, 'oid', cs.observable_id,
    't', public._cv_temps(cs.evenement_uuid, cs.id, cs.timecode_video),
    'mi', cs.minute_match, 'pe', cs.periode, 'eq', cs.equipe_concernee, 'j', cs.joueur_uuid,
    'je', cs.joueur_uuid_entrant, 'ja', to_jsonb(cs.joueurs_associes), 'pts', cs.valeur_points,
    'src', cs.source_saisie, 'pr', cs.precision_saisie, 'sa', cs.sanction);
$f$;

-- ---------- 3b. Lire ----------
CREATE FUNCTION public.codage_video_lire(p_evenement_id uuid)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public' AS $f$
DECLARE v_cat uuid; v_compo uuid; v_out jsonb;
BEGIN
  v_cat := public._cv_exiger(p_evenement_id, false);
  SELECT co.id INTO v_compo FROM public.compositions co
  WHERE co.evenement_id = p_evenement_id AND co.type_compo = 'match' AND co.cote = 'mom' AND co.est_active
  ORDER BY co.updated_at DESC NULLS LAST LIMIT 1;
  SELECT jsonb_build_object(
    'match', (SELECT jsonb_build_object('id', e.id, 'libelle', e.libelle, 'adversaire', e.adversaire_nom,
                'date', (e.date_debut AT TIME ZONE 'Europe/Paris')::date,
                'categorie', (SELECT c.code FROM public.categories c WHERE c.id = v_cat),
                'niveau', public._ej_niveau(e.id), 'veo_url', public._ej_veo_match(e.id),
                'ouvert', public.chronologie_rencontre_ouverte(e.id))
              FROM public.evenements e WHERE e.id = p_evenement_id),
    'coups_envoi', coalesce((SELECT ra.donnees #> '{veo,coups_envoi}' FROM public.rapports ra
                             WHERE ra.evenement_uuid = p_evenement_id), '[]'::jsonb),
    'durees', to_jsonb(public._cv_durees(p_evenement_id)),
    'durees_connues', EXISTS (SELECT 1 FROM public.suivi_chrono s WHERE s.evenement_uuid = p_evenement_id),
    'chrono_lance', EXISTS (SELECT 1 FROM public.suivi_chrono s
                            WHERE s.evenement_uuid = p_evenement_id AND s.coup_envoi_at IS NOT NULL),
    'exclusion', (SELECT jsonb_build_object('blanc', rx.duree_blanc_min, 'jaune', rx.duree_jaune_min)
                  FROM public.reglement_exclusion_categorie rx WHERE rx.categorie_id = v_cat),
    'avec_compo', v_compo IS NOT NULL,
    'joueurs', coalesce((SELECT jsonb_agg(jsonb_build_object('id', p.id, 'nom', p.nom, 'prenom', p.prenom,
                  'num', cj.numero_maillot, 'role', cj.role)
                  ORDER BY cj.numero_maillot NULLS LAST, p.nom, p.prenom)
                FROM public.composition_joueurs cj JOIN public.personnes p ON p.id = cj.joueur_id
                WHERE cj.composition_id = v_compo), '[]'::jsonb),
    'autres', coalesce((SELECT jsonb_agg(jsonb_build_object('id', p.id, 'nom', p.nom, 'prenom', p.prenom)
                  ORDER BY p.nom, p.prenom)
                FROM public.personnes p
                WHERE NOT EXISTS (SELECT 1 FROM public.composition_joueurs cj
                                  WHERE cj.composition_id = v_compo AND cj.joueur_id = p.id)
                  AND ((p.categorie_id = v_cat AND NOT coalesce(p.est_archive, false)
                        AND p.type_personne IN ('licencie_competition', 'licencie_externe_partenaire'))
                    OR EXISTS (SELECT 1 FROM public.chronologie_suivi c
                               WHERE c.evenement_uuid = p_evenement_id AND NOT c.annule
                                 AND (c.joueur_uuid = p.id OR c.joueur_uuid_entrant = p.id)))), '[]'::jsonb),
    'fautes', coalesce((SELECT jsonb_agg(jsonb_build_object('id', t.id, 'l', t.libelle, 'g', t.phase,
                  'sa', t.sanction, 'actif', t.actif) ORDER BY t.ordre, t.libelle)
                FROM public.types_faute t WHERE t.categorie_id = v_cat), '[]'::jsonb),
    'marquantes', coalesce((SELECT jsonb_object_agg(t.id, t.libelle)
                FROM public.types_action_marquante t WHERE t.categorie_id = v_cat), '{}'::jsonb),
    'lignes', coalesce((SELECT jsonb_agg(public._cv_json(cs) ORDER BY cs.horodatage, cs.id)
                FROM public.chronologie_suivi cs
                WHERE cs.evenement_uuid = p_evenement_id AND NOT cs.annule AND cs.categorie_obs = 'A'), '[]'::jsonb))
  INTO v_out;
  RETURN v_out;
END; $f$;

-- ---------- 3c. Coder / corriger ----------
-- Identifiants créés par la page : renvoyer deux fois la même action ne la double pas (file hors ligne).
-- Corriger = l'ancienne ligne est annulée (jamais supprimée), la nouvelle la remplace.
CREATE FUNCTION public.codage_video_coder(p_evenement_id uuid, p_lignes jsonb, p_remplace uuid DEFAULT NULL)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $f$
DECLARE
  v_cat uuid; l jsonb; v_id uuid; v_oid text; v_eq text; v_t numeric; m record;
  v_ids uuid[] := '{}'; v_ffr boolean; v_evt uuid; v_n integer;
BEGIN
  v_cat := public._cv_exiger(p_evenement_id, true);
  IF p_lignes IS NULL OR jsonb_typeof(p_lignes) <> 'array' OR jsonb_array_length(p_lignes) NOT BETWEEN 1 AND 20 THEN
    RAISE EXCEPTION 'Entre 1 et 20 actions attendues.' USING ERRCODE = '22023';
  END IF;
  v_ffr := EXISTS (SELECT 1 FROM public.chronologie_suivi c
                   WHERE c.evenement_uuid = p_evenement_id AND NOT c.annule AND c.source_saisie = 'ffr');
  FOR l IN SELECT * FROM jsonb_array_elements(p_lignes) LOOP
    v_id := (l ->> 'id')::uuid; v_oid := l ->> 'oid'; v_eq := l ->> 'eq'; v_t := (l ->> 't')::numeric;
    IF v_id IS NULL OR v_t IS NULL OR v_t < 0 OR v_t > 36000 THEN
      RAISE EXCEPTION 'Action incomplète (identifiant ou temps vidéo).' USING ERRCODE = '22023';
    END IF;
    SELECT c.evenement_uuid INTO v_evt FROM public.chronologie_suivi c WHERE c.id = v_id;
    IF FOUND THEN
      IF v_evt <> p_evenement_id THEN
        RAISE EXCEPTION 'Identifiant déjà utilisé sur un autre match.' USING ERRCODE = '22023';
      END IF;
      v_ids := v_ids || v_id; CONTINUE;
    END IF;
    IF v_eq IS NULL OR v_eq NOT IN ('notre', 'adverse') THEN
      RAISE EXCEPTION 'Équipe invalide.' USING ERRCODE = '22023';
    END IF;
    IF NOT public._cv_code_valide(v_oid, v_cat) THEN
      RAISE EXCEPTION 'Action inconnue : %', v_oid USING ERRCODE = '22023';
    END IF;
    IF v_ffr AND public._cv_officiel(v_oid) THEN
      RAISE EXCEPTION 'La feuille FFR est importée : points, cartons et changements viennent d''elle.' USING ERRCODE = '22023';
    END IF;
    SELECT * INTO m FROM public._cv_minute(p_evenement_id, v_t);
    INSERT INTO public.chronologie_suivi (id, evenement_uuid, minute_match, periode, observable_id, categorie_obs,
      valeur_points, mode_saisie, equipe_concernee, joueur_uuid, joueur_uuid_entrant, saisi_par, saisi_par_role,
      source_saisie, timecode_video, precision_saisie, sanction, corrigee_le)
    VALUES (v_id, p_evenement_id, m.minute, coalesce(m.periode, 1), v_oid, 'A',
      public._cv_points(v_oid), 'normal', v_eq,
      CASE WHEN v_eq = 'notre' THEN (l ->> 'j')::uuid END,
      CASE WHEN v_eq = 'notre' AND v_oid = 'obs-A-substitution' THEN (l ->> 'je')::uuid END,
      'coach:' || auth.uid()::text, 'coach', 'video', make_interval(secs => round(v_t, 1)::double precision),
      nullif(btrim(l ->> 'pr'), ''), nullif(l ->> 'sa', ''),
      CASE WHEN p_remplace IS NOT NULL THEN now() END);
    v_ids := v_ids || v_id;
  END LOOP;
  IF p_remplace IS NOT NULL THEN
    UPDATE public.chronologie_suivi c SET annule = true
    WHERE c.id = p_remplace AND c.evenement_uuid = p_evenement_id AND c.source_saisie <> 'ffr' AND NOT (c.id = ANY (v_ids));
    GET DIAGNOSTICS v_n = ROW_COUNT;
    IF v_n <> 1 THEN
      RAISE EXCEPTION 'Action à corriger introuvable.' USING ERRCODE = '02000';
    END IF;
  END IF;
  RETURN (SELECT jsonb_agg(public._cv_json(cs)) FROM public.chronologie_suivi cs WHERE cs.id = ANY (v_ids));
END; $f$;

-- Annuler (ou rétablir) des actions. Les faits FFR ne changent que par un nouvel import.
CREATE FUNCTION public.codage_video_annuler(p_evenement_id uuid, p_ids uuid[], p_annule boolean DEFAULT true)
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $f$
DECLARE v_n integer;
BEGIN
  PERFORM public._cv_exiger(p_evenement_id, true);
  IF EXISTS (SELECT 1 FROM public.chronologie_suivi c
             WHERE c.id = ANY (p_ids) AND (c.evenement_uuid <> p_evenement_id OR c.source_saisie = 'ffr')) THEN
    RAISE EXCEPTION 'Un fait de la feuille FFR ne se supprime pas ici : réimporte la feuille.' USING ERRCODE = '22023';
  END IF;
  IF NOT p_annule AND EXISTS (SELECT 1 FROM public.chronologie_suivi c
       WHERE c.id = ANY (p_ids) AND public._cv_officiel(c.observable_id))
     AND EXISTS (SELECT 1 FROM public.chronologie_suivi c
       WHERE c.evenement_uuid = p_evenement_id AND NOT c.annule AND c.source_saisie = 'ffr') THEN
    RAISE EXCEPTION 'La feuille FFR est importée : ce fait vient d''elle.' USING ERRCODE = '22023';
  END IF;
  UPDATE public.chronologie_suivi c SET annule = p_annule
  WHERE c.id = ANY (p_ids) AND c.evenement_uuid = p_evenement_id AND c.annule IS DISTINCT FROM p_annule;
  GET DIAGNOSTICS v_n = ROW_COUNT;
  RETURN v_n;
END; $f$;

-- ---------- 3d. Placer sur la vidéo (la minute officielle ne change jamais) ----------
CREATE FUNCTION public.codage_video_placer(p_evenement_id uuid, p_id uuid, p_sec numeric)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $f$
BEGIN
  PERFORM public._cv_exiger(p_evenement_id, true);
  IF p_sec IS NOT NULL AND (p_sec < 0 OR p_sec > 36000) THEN
    RAISE EXCEPTION 'Temps vidéo invalide.' USING ERRCODE = '22023';
  END IF;
  UPDATE public.chronologie_suivi c
     SET timecode_video = CASE WHEN p_sec IS NULL THEN NULL
                               ELSE make_interval(secs => round(p_sec, 1)::double precision) END
   WHERE c.id = p_id AND c.evenement_uuid = p_evenement_id AND NOT c.annule AND c.source_saisie <> 'video';
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Action à placer introuvable.' USING ERRCODE = '02000';
  END IF;
  PERFORM public._cv_recaler(p_evenement_id);
  RETURN jsonb_build_object('ok', true);
END; $f$;

-- ---------- 3e. Coups d'envoi et durées ----------
CREATE FUNCTION public.codage_video_regler(p_evenement_id uuid, p_coups_envoi jsonb, p_durees integer[])
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $f$
DECLARE i integer; v_prec numeric := -1;
BEGIN
  PERFORM public._cv_exiger(p_evenement_id, true);
  IF p_durees IS NULL OR coalesce(array_length(p_durees, 1), 0) NOT BETWEEN 1 AND 6
     OR EXISTS (SELECT 1 FROM unnest(p_durees) d(m) WHERE d.m IS NULL OR d.m NOT BETWEEN 1 AND 60) THEN
    RAISE EXCEPTION 'Durées de périodes invalides.' USING ERRCODE = '22023';
  END IF;
  IF p_coups_envoi IS NULL OR jsonb_typeof(p_coups_envoi) <> 'array'
     OR jsonb_array_length(p_coups_envoi) > array_length(p_durees, 1) THEN
    RAISE EXCEPTION 'Coups d''envoi invalides.' USING ERRCODE = '22023';
  END IF;
  FOR i IN 0 .. jsonb_array_length(p_coups_envoi) - 1 LOOP
    IF jsonb_typeof(p_coups_envoi -> i) = 'number' THEN
      IF (p_coups_envoi ->> i)::numeric <= v_prec THEN
        RAISE EXCEPTION 'Les coups d''envoi doivent se suivre dans le temps.' USING ERRCODE = '22023';
      END IF;
      v_prec := (p_coups_envoi ->> i)::numeric;
    ELSIF jsonb_typeof(p_coups_envoi -> i) <> 'null' THEN
      RAISE EXCEPTION 'Coups d''envoi invalides.' USING ERRCODE = '22023';
    END IF;
  END LOOP;
  INSERT INTO public.suivi_chrono AS s (evenement_uuid, durees_periodes) VALUES (p_evenement_id, p_durees)
  ON CONFLICT (evenement_uuid) DO UPDATE SET durees_periodes = EXCLUDED.durees_periodes, updated_at = now()
    WHERE s.coup_envoi_at IS NULL AND s.durees_periodes IS DISTINCT FROM EXCLUDED.durees_periodes;
  INSERT INTO public.rapports AS r (evenement_uuid, donnees)
  VALUES (p_evenement_id, jsonb_build_object('veo', jsonb_build_object('coups_envoi', p_coups_envoi)))
  ON CONFLICT (evenement_uuid) DO UPDATE SET donnees =
    coalesce(r.donnees, '{}'::jsonb) || jsonb_build_object('veo',
      (CASE WHEN jsonb_typeof(r.donnees -> 'veo') = 'object' THEN r.donnees -> 'veo' ELSE '{}'::jsonb END)
      || jsonb_build_object('coups_envoi', p_coups_envoi));
  PERFORM public._cv_recaler(p_evenement_id);
  RETURN jsonb_build_object('ok', true);
END; $f$;

-- ---------- 3f. Feuille FFR (tout ou rien, D3) ----------
CREATE FUNCTION public.codage_video_importer_ffr(p_evenement_id uuid, p_faits jsonb)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $f$
DECLARE
  f jsonb; v_id uuid; v_oid text; v_eq text; v_ann uuid[]; v_new uuid[] := '{}';
  v_pris uuid[] := '{}'; v_repris integer := 0; r record; v_c uuid[]; v_passe integer; v_du integer[]; v_d integer;
BEGIN
  PERFORM public._cv_exiger(p_evenement_id, true);
  IF p_faits IS NULL OR jsonb_typeof(p_faits) <> 'array' OR jsonb_array_length(p_faits) NOT BETWEEN 1 AND 120 THEN
    RAISE EXCEPTION 'Aucun fait à importer.' USING ERRCODE = '22023';
  END IF;
  PERFORM 1 FROM public.evenements e WHERE e.id = p_evenement_id FOR UPDATE;   -- un import à la fois
  -- Renvoi du même import : rien à refaire.
  IF (SELECT count(*) FROM public.chronologie_suivi c JOIN jsonb_array_elements(p_faits) x(f)
        ON c.id = (x.f ->> 'id')::uuid WHERE c.evenement_uuid = p_evenement_id) = jsonb_array_length(p_faits) THEN
    RETURN jsonb_build_object('importes', jsonb_array_length(p_faits), 'annules', 0, 'places', 0, 'deja', true);
  END IF;
  SELECT coalesce(array_agg(c.id), '{}') INTO v_ann FROM public.chronologie_suivi c
  WHERE c.evenement_uuid = p_evenement_id AND NOT c.annule AND public._cv_officiel(c.observable_id);
  FOR f IN SELECT * FROM jsonb_array_elements(p_faits) LOOP
    v_id := (f ->> 'id')::uuid; v_oid := f ->> 'oid'; v_eq := f ->> 'eq';
    IF v_id IS NULL OR NOT coalesce(public._cv_officiel(v_oid), false) OR v_eq IS NULL OR v_eq NOT IN ('notre', 'adverse')
       OR (f ->> 'mi') IS NULL OR (f ->> 'pe') IS NULL THEN
      RAISE EXCEPTION 'Fait FFR incomplet : %', f USING ERRCODE = '22023';
    END IF;
    INSERT INTO public.chronologie_suivi (id, evenement_uuid, minute_match, periode, observable_id, categorie_obs,
      valeur_points, mode_saisie, equipe_concernee, joueur_uuid, joueur_uuid_entrant, saisi_par, saisi_par_role, source_saisie)
    VALUES (v_id, p_evenement_id, (f ->> 'mi')::integer, (f ->> 'pe')::integer, v_oid, 'A', public._cv_points(v_oid),
      'normal', v_eq, CASE WHEN v_eq = 'notre' THEN (f ->> 'j')::uuid END,
      CASE WHEN v_eq = 'notre' AND v_oid = 'obs-A-substitution' THEN (f ->> 'je')::uuid END,
      'coach:' || auth.uid()::text, 'coach', 'ffr');
    v_new := v_new || v_id;
  END LOOP;
  v_du := public._cv_durees(p_evenement_id);
  -- Reprise des temps vidéo : même type, même équipe, ±3 min. D'abord le même
  -- joueur, puis la seule correspondance possible ; sinon « à placer ».
  FOR v_passe IN 1 .. 2 LOOP
    FOR r IN SELECT c.* FROM public.chronologie_suivi c
             WHERE c.id = ANY (v_new) AND c.timecode_video IS NULL ORDER BY c.periode, c.minute_match LOOP
      SELECT coalesce(sum(d.m), 0) INTO v_d FROM unnest(v_du[1:r.periode - 1]) AS d(m);
      SELECT array_agg(a.id) INTO v_c FROM public.chronologie_suivi a
      WHERE a.id = ANY (v_ann) AND NOT (a.id = ANY (v_pris)) AND a.observable_id = r.observable_id
        AND a.equipe_concernee = r.equipe_concernee AND a.minute_match IS NOT NULL
        AND public._cv_temps(p_evenement_id, a.id, a.timecode_video) IS NOT NULL
        AND a.periode = r.periode
        AND abs((CASE WHEN a.minute_match < v_d THEN v_d + a.minute_match ELSE a.minute_match END)
              - (CASE WHEN r.minute_match < v_d THEN v_d + r.minute_match ELSE r.minute_match END)) <= 3
        AND ((v_passe = 2 AND NOT EXISTS (   -- un autre fait FFR pourrait prétendre au même temps
               SELECT 1 FROM public.chronologie_suivi n
               WHERE n.id = ANY (v_new) AND n.id <> r.id AND n.timecode_video IS NULL
                 AND n.observable_id = r.observable_id AND n.equipe_concernee = r.equipe_concernee
                 AND n.periode = r.periode
                 AND abs((CASE WHEN a.minute_match < v_d THEN v_d + a.minute_match ELSE a.minute_match END)
                       - (CASE WHEN n.minute_match < v_d THEN v_d + n.minute_match ELSE n.minute_match END)) <= 3))
          OR (v_passe = 1 AND r.joueur_uuid IS NOT NULL AND a.joueur_uuid = r.joueur_uuid
             AND a.joueur_uuid_entrant IS NOT DISTINCT FROM r.joueur_uuid_entrant));
      IF coalesce(array_length(v_c, 1), 0) = 1 THEN
        UPDATE public.chronologie_suivi c
           SET timecode_video = make_interval(secs => public._cv_temps(p_evenement_id, a.id, a.timecode_video)::double precision)
          FROM public.chronologie_suivi a WHERE c.id = r.id AND a.id = v_c[1];
        v_pris := v_pris || v_c; v_repris := v_repris + 1;
      END IF;
    END LOOP;
  END LOOP;
  UPDATE public.chronologie_suivi c SET annule = true WHERE c.id = ANY (v_ann);
  PERFORM public._cv_recaler(p_evenement_id);
  RETURN jsonb_build_object('importes', array_length(v_new, 1), 'annules', coalesce(array_length(v_ann, 1), 0),
                            'places', v_repris, 'deja', false);
END; $f$;

-- ---------- 3g. Évals match : actions d'un joueur (D9, staff seulement) ----------
CREATE FUNCTION public.lister_actions_video_joueur(p_evenement_id uuid, p_personne_id uuid)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public' AS $f$
DECLARE v_cat uuid;
BEGIN
  v_cat := public._ej_cat_evenement(p_evenement_id);
  IF auth.uid() IS NULL OR NOT (public.has_role('admin') OR public.has_role('bureau')
       OR (v_cat IS NOT NULL AND public.puis_je_lire_categorie(v_cat))) THEN
    RAISE EXCEPTION 'Droit insuffisant' USING ERRCODE = '42501';
  END IF;
  RETURN jsonb_build_object(
    'code_video', EXISTS (SELECT 1 FROM public.chronologie_suivi c WHERE c.evenement_uuid = p_evenement_id
                          AND NOT c.annule AND c.source_saisie = 'video'),
    'fautes', coalesce((SELECT jsonb_agg(jsonb_build_object('id', t.id, 'l', t.libelle, 'g', t.phase, 'sa', t.sanction))
                        FROM public.types_faute t WHERE t.categorie_id = v_cat), '[]'::jsonb),
    'marquantes', coalesce((SELECT jsonb_object_agg(t.id, t.libelle)
                        FROM public.types_action_marquante t WHERE t.categorie_id = v_cat), '{}'::jsonb),
    'lignes', coalesce((SELECT jsonb_agg(public._cv_json(cs) ORDER BY cs.timecode_video, cs.horodatage)
                FROM public.chronologie_suivi cs
                WHERE cs.evenement_uuid = p_evenement_id AND NOT cs.annule AND cs.categorie_obs = 'A'
                  AND cs.equipe_concernee = 'notre'
                  AND (cs.joueur_uuid = p_personne_id OR cs.joueur_uuid_entrant = p_personne_id
                       OR p_personne_id = ANY (cs.joueurs_associes))), '[]'::jsonb));
END; $f$;

-- ---------- 4. Liens publics (bénévole, spectateur) ----------
-- Les actions codées sur la vidéo n'y apparaissent pas, sauf les faits officiels (D10).
DO $patch$
DECLARE v text; v2 text;
BEGIN
  SELECT pg_get_functiondef(p.oid) INTO STRICT v FROM pg_proc p
  WHERE p.proname = 'get_chronologie_rencontre' AND p.pronamespace = 'public'::regnamespace;
  v2 := replace(v, '(p_inclure_annulees OR cs.annule = FALSE)',
    '(p_inclure_annulees OR cs.annule = FALSE)
      AND   (cs.source_saisie <> ''video'' OR public._cv_officiel(cs.observable_id))');
  IF v2 = v OR length(v2) - length(v) > 200 THEN RAISE EXCEPTION 'sql_300 : filtre public non posé'; END IF;
  EXECUTE v2;
END $patch$;

-- ---------- 5. Droits d'exécution ----------
DO $droits$
DECLARE r record;
BEGIN
  FOR r IN SELECT p.oid::regprocedure AS sig, p.proname FROM pg_proc p
           WHERE p.pronamespace = 'public'::regnamespace
             AND (p.proname LIKE '\_cv\_%' OR p.proname LIKE 'codage\_video\_%' OR p.proname = 'lister_actions_video_joueur') LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION %s FROM PUBLIC, anon, authenticated', r.sig);
    IF r.proname NOT LIKE '\_cv\_%' THEN
      EXECUTE format('GRANT EXECUTE ON FUNCTION %s TO authenticated', r.sig);
    END IF;
  END LOOP;
END $droits$;
