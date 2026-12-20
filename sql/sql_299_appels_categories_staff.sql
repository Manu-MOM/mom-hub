-- sql_299 — APPELS-BENEVOLES : catégories d'encadrement des invitables (20/12/2026)
-- Retour de Manu : le filtre « Par catégorie » de la partie 3 (Invités) ne propose que la catégorie
-- de la fiche (personnes.categorie_id). Or l'encadrement d'une catégorie est porté par fonction_staff
-- (41 staff invitables sur 72 n'ont aucune catégorie sur leur fiche ; M6 à M16 absentes du filtre).
-- fonction_staff est sous RLS sans policy : le front ne peut pas la lire, d'où cette RPC.
-- ADDITIF : nouvelle fonction, aucune table ni fonction existante modifiée.
-- Droits : identiques aux RPC d'invitables (sans appel : admin|bureau ; avec appel : _appel_peut_gerer),
-- et seulement pour les personnes invitables de ce périmètre.

create or replace function public.appel_categories_staff(p_appel uuid default null)
returns table(personne_id uuid, categorie_id uuid, categorie_code text, ordre_tri integer)
language plpgsql stable security definer
set search_path to 'public'
as $function$
begin
  if p_appel is null then
    if not (public.has_role('admin') or public.has_role('bureau')) then
      raise exception 'Droit insuffisant' using errcode = '42501';
    end if;
  elsif not public._appel_peut_gerer(p_appel) then
    raise exception 'Droit insuffisant' using errcode = '42501';
  end if;
  return query
    select distinct fs.personne_id, fs.categorie_id, c.code, c.ordre_tri::integer
    from public.fonction_staff fs
    join public.categories c on c.id = fs.categorie_id
    where fs.date_fin is null
      and case when p_appel is null then public._appel_invitable(fs.personne_id)
               else public._appel_invitable_pour(p_appel, fs.personne_id) end;
end $function$;

revoke all on function public.appel_categories_staff(uuid) from public, anon;
grant execute on function public.appel_categories_staff(uuid) to authenticated;
