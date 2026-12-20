-- =====================================================================
-- sql_296 — APPELS-BENEVOLES · correctif L1 (recette du 20/12/2026)
-- Défaut trouvé en recette : la valeur par défaut de vie_evenements.cree_par
-- appelait public._ej_moi(), NON exécutable par le rôle authenticated
-- (has_function_privilege = false) → toute création depuis la page échouait
-- avec « permission denied for function _ej_moi ».
-- Correctif additif : nouvelle fonction _vie_moi() (même corps que _ej_moi,
-- lit qui_suis_je(), elle-même exécutable par authenticated), exécutable par
-- authenticated seulement ; la valeur par défaut de cree_par la reprend.
-- _ej_moi() et ses droits ne sont PAS modifiés.
-- Conséquence de numérotation : les appels (prévus en sql_296 au FAIT FOI)
-- passent en sql_297.
-- =====================================================================

create function public._vie_moi()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select q.personne_id from public.qui_suis_je() q limit 1;
$$;

revoke all on function public._vie_moi() from public;
revoke all on function public._vie_moi() from anon;  -- privilèges par défaut Supabase
grant execute on function public._vie_moi() to authenticated;

alter table public.vie_evenements alter column cree_par set default public._vie_moi();
