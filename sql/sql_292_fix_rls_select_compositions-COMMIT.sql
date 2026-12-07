-- =====================================================================
-- sql_292 — FIX-RLS-SELECT-COMPOSITIONS
-- MOM Hub · Supabase fvfqffxaiaoygqhjtxwr
--
-- DÉJÀ APPLIQUÉ le 03/12/2026 via le connecteur (apply_migration
-- « sql_292_fix_rls_select_compositions », version 20261203153002),
-- sur « feu vert COMMIT » de Manu. Fichier déposé pour TRACE : ne pas rejouer.
--
-- Contexte : retour terrain de Corentin VIARD (Référent M14) — création
-- d'une compo de base bloquée (erreur RLS à l'insertion dans compositions).
-- Cause : le front fait .insert(payload).select().single() ; la policy
-- SELECT appelait _b5_categorie_de_composition(id), fonction STABLE qui ne
-- voit pas la ligne en cours d'insertion → NULL → refus. Touchait tout
-- encadrant non admin / non bureau (has_role court-circuite pour ceux-là).
-- Correctif : la catégorie est calculée depuis les colonnes de la ligne
-- (même formule que la policy INSERT). Aucun droit de lecture en plus
-- (essai à blanc : Corentin voit toujours 15 compos ; 0 écart sur les
-- 73 compositions existantes). Front inchangé.
-- =====================================================================

drop policy compositions_select_authenticated on public.compositions;

create policy compositions_select_authenticated on public.compositions
  for select to authenticated
  using (
    has_role('admin') or has_role('bureau')
    or puis_je_lire_categorie(coalesce(
         _b5_categorie_de_evenement_equipe(evenement_equipe_id),
         _b5_categorie_de_composition(compo_base_origine_id),
         _b5_categorie_de_evenement(evenement_id)))
  );

-- Vérification (SELECT séparé, faite après application) :
-- select policyname, cmd, qual from pg_policies
--  where schemaname = 'public' and tablename = 'compositions' and cmd = 'SELECT';
