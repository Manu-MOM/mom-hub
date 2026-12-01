# Conception · IMPORT-SPORTEASY-M14 — v1 (FAIT FOI, gelé)

**Date** : 01/12/2026 · **Source** : `SportEasy_minimes_1.xlsx` (export SAR « Minimes », 68 lignes : 51 joueurs, 17 coachs/admins)
**Cible** : collectif `ENTENTE-M14-2026-2027` (`b9ace904-02ca-48a6-b5fe-ff0f2e6913d0`), saison 2026/2027 (`0fe81033-…`)
**Statut** : **GELÉ par Manu le 01/12/2026** (« je gèle »), avec un amendement : BOUCHEZ Rachel et KURTZ Jean-Philippe ne sont pas ajoutés au staff (D17).

---

## 0. Écart de gouvernance tracé

- Sondes DS-1 **exécutées par Claude via le connecteur Supabase**, en **lecture seule**, à la demande explicite de Manu (« utilise ton connecteur pour la sonde », 01/12/2026). Écart à la règle « Manu exécute le SQL » — limité aux SELECT. Les écritures restent soumises au dry-run `BEGIN…ROLLBACK` puis au **feu vert COMMIT** de Manu.
- Correctif de sonde : `\b` → `\y` (frontière de mot PostgreSQL) ; fichier `SONDE-SPORTEASY-M14-2026-12-01.sql` mis à jour.

## 1. Faits établis (sondes du 01/12/2026)

| Constat | Nombre |
|---|---|
| Joueurs de l'export déjà en base ET au collectif M14 2026/2027 | 46 |
| Joueur en base hors collectif (sorti par sql_135) : EL-OUARIACHI TOUTOUHI Maher `ac4ba0f0` | 1 |
| Joueurs sans fiche : BOLBOREA Cezar, LAFAGE Leo-Paul, TUTBERIDZE Gabrieli (SAR) ; WITTMANN Sam (MOM) | 4 |
| Joueurs SAR au collectif mais absents de l'export : ALIAS, BAUDOUIN, CELLIER, PROU, GANGLOFF, TCHELIDZE | 6 |
| Doublons d'identité : GASTYC Léon, MALOSSANE Adrien | 2 |

- **Dates de naissance** : sur 6 écarts SportEasy ↔ base, la base est juste (dérivée des 8 premiers chiffres de la licence). SportEasy n'est **pas** source fiable de date. Seul ajout utile : SIEGA Kenia `4941ec17` (base vide) → 2014-05-29.
- **Déclencheur `collectif_auto_inscrire`** (sql_272) : inscrit automatiquement au collectif un `licencie_competition` placé en catégorie ; **exclut les partenaires** (`licencie_externe_partenaire`) → leur inscription est faite à la main dans le script.
- **Sortie de collectif** : les lectures (`list_vivier_collectif`, `convoquer_membre`, `list_parcours_candidats`…) filtrent `collectif_membre.date_fin` ; l'effectif catégorie (`get_joueurs_categorie`) filtre `personnes.categorie_id` (précédent sql_135).
- **RPC de fusion existante** `appliquer_fusion_identite` : **non réutilisable telle quelle** (lot figé `_ident_fusion_lot`, force `categorie_personne='joueur_et_staff'`, garde admin par `auth.uid()` qui échoue au SQL Editor). On reprend son **patron** (repointer / dédoublonner / journaliser dans `ident_fusion_log` / supprimer).

### Doublons — références sondées

| Fiche | Source | Licence | Références |
|---|---|---|---|
| GASTYC Leon `22282eb6` | import-oval-e (club vide) | 2013051395586 | collectif M14 26/27 (début 17/11) |
| GASTYC Léon `a63eb31a` | sporteasy SAR mai 2026 | — | equipe_joueurs 1 · composition_joueurs 2 · collectif M14 25/26 + M14 26/27 (début 01/08) |
| MALOSSANE Adrien `ff3aea6a` | import-oval-e (club vide) | 1995021725190 | collectif SR-M 26/27 (staff) · photo 1 |
| MALOSSANE Adrien `d157ecd1` | sporteasy SAR mai 2026 | — | aucune |

## 2. Décisions

| # | Décision | Origine |
|---|---|---|
| D1 | Joueurs BOLBOREA, LAFAGE, TUTBERIDZE = **SAR** | Manu |
| D2 | WITTMANN Sam : **créer** une fiche MOM | Manu |
| D3 | Les 6 SAR absents de l'export **sortent** du collectif M14 | Manu |
| D4 | MANSE Eliot, LEBOURG Christian = **coachs SAR** ; MONSELLIER Elodie, HOFFERT Marc = **admins SAR** ; KREBS Nicolas = **coach MOM** | Manu |
| D5 | Les 2 doublons sont **corrigés dans ce chantier** | Manu |
| D6 | **Identité seule**, aucune coordonnée (e-mail, téléphone, parents) : doctrine RGPD partenaires inchangée. Taille, poids, poste, surnom, n° de maillot **hors périmètre** (trop peu remplis). | Reco |
| D7 | Nouveaux joueurs SAR : `licencie_externe_partenaire`, `categorie_personne='joueur'`, club SAR, catégorie M14, `sexe='M'`, `tag_verifier=true`, date seulement si connue (LAFAGE 2013-11-12) ; inscription manuelle au collectif `joueur/regulier`. | Reco (patron sql_import COMPLET) |
| D8 | WITTMANN Sam : `licencie_competition`, club MOM, M14, `sexe='M'`, `tag_verifier=true` → inscrit au collectif par le déclencheur. **Risque assumé** : quand sa licence arrivera par OVAL-E, l'import (qui rapproche par licence) pourrait créer une 2ᵉ fiche → à surveiller grâce à `tag_verifier`. | Reco |
| D9 | EL-OUARIACHI TOUTOUHI Maher : `categorie_id` = M14 + inscription au collectif 26/27 `joueur/regulier`. | Reco |
| D10 | Sortie des 6 SAR : `date_fin = date du jour` sur leur ligne de collectif 26/27 **et** `categorie_id = NULL` (précédent sql_135). Aucune suppression : l'historique est conservé. | Reco |
| D11 | SIEGA Kenia : date de naissance 2014-05-29 (champ vide en base). Aucune autre date modifiée. | Reco |
| D12 | **Fusion GASTYC** : survivante = `22282eb6` (OVAL-E, licence, date). Report des 2 compositions, de l'équipe et du collectif 25/26 ; sur le collectif 26/27, **une seule ligne gardée, la plus ancienne (01/08)**. Club de la survivante = **MOM**. Journal `ident_fusion_log`, puis suppression de `a63eb31a`. `categorie_personne` inchangée (`joueur`). | Reco |
| D13 | **Fusion MALOSSANE** : survivante = `ff3aea6a` (licence, photo, staff SR-M). Absorbée `d157ecd1` sans référence → journal puis suppression. **Club de la survivante laissé vide** (licence MOM d'après OVAL-E, coach SAR d'après SportEasy : à trancher hors chantier). | Reco |
| D14 | Nouveaux coachs SAR (MANSE, LEBOURG) : `licencie_externe_partenaire`, `categorie_personne='staff'`, club SAR, `est_staff_manuel=true`, `tag_verifier=true`, date si connue (MANSE 2006-08-19). Patron BOUCHEZ/KURTZ. | Reco |
| D15 | KREBS Nicolas : `non_licencie` (aucune licence trouvée), `categorie_personne='staff'`, club MOM, `est_staff_manuel=true`, `tag_verifier=true`. | Reco |
| D16 | Admins SAR (MONSELLIER, HOFFERT) : fiche `staff` SAR créée comme D14 (date HOFFERT 1986-02-08), **mais pas inscrits au staff du collectif** (ils n'encadrent pas). | Reco |
| D17 | Staff du collectif M14 26/27 (`staff/regulier`, début = date du jour), sans doublon avec l'existant : CONROY APFFEL Nicolas, EDEL Pierre, EDEL Roxane, LACOMBE Baptiste, VIARD Corentin, BOULAND BERNARD Alrick, KREBS Nicolas, MALOSSANE Adrien (survivante), MANSE Eliot, LEBOURG Christian (10 personnes). **Pas BOUCHEZ Rachel ni KURTZ Jean-Philippe** (amendement de Manu au gel). Déjà présents, non touchés : GONTHIER, KADIEBWE, VOEGELI, BELKIS, DUCHATELLE, HELM, JUNG. | Reco amendée par Manu |
| D18 | Rien sur `fonction_staff` : les droits d'accès (modèle B5) restent attribués par la page Staff. Le collectif = appartenance seulement. | Reco |
| D19 | `source_creation = 'sporteasy_minimes_2026-2027_2026-12-01'` pour toutes les fiches créées. | Reco |

## 3. Lots

- **L1 — `sql_290_import_sporteasy_m14.sql`** (une transaction) : D7–D17, contrôles `DO $verif$` fail-loud sur chaque compte attendu, dry-run `BEGIN…ROLLBACK` d'abord, puis COMMIT sur feu vert de Manu, vérification par SELECT séparé.
  - Comptes attendus : 9 fiches créées (4 joueurs, 5 staff) · 2 fiches supprimées (absorbées) · 6 sorties · 10 staff ajoutés (staff actif 7 → 17) · lignes joueurs actives du collectif M14 = 64 aujourd'hui − 1 (doublon GASTYC) − 6 (sorties) + 5 (3 SAR, WITTMANN, EL-OUARIACHI) = **62**.
- **Recette** : effectif M14 et liste des joueurs sans GASTYC en double ni les 6 sortis ; les 5 joueurs ajoutés présents ; staff du collectif complet.

## 3 bis. Application

- Dry-run (transaction annulée) : contrôles verts, base vérifiée inchangée ensuite.
- **L1 appliqué sur feu vert COMMIT de Manu le 01/12/2026**, exécuté via le connecteur Supabase (`sql_290_import_sporteasy_m14-COMMIT.sql`).
- Vérification par SELECT séparé : 9 fiches créées · 0 absorbée restante · 2 lignes au journal de fusion · 62 joueurs actifs · 17 staff actifs · 6 sorties datées du 01/12/2026.
- Recette terrain (01/12/2026) : Manu ne voit pas les coachs SAR. Cause : l'onglet Fonctions de la page Staff lit `fonction_staff`, que D18 laissait de côté.
- **Avenant D18 bis (décision de Manu, 01/12/2026)** : « Entraîneur adjoint » en M14 pour MANSE, LEBOURG, MALOSSANE, KADIEBWE (SAR) et KREBS Nicolas (MOM) ; pas GONTHIER, pas DUCHATELLE. Lot **L2 `sql_291`** appliqué sur feu vert COMMIT de Manu le 01/12/2026 (via le connecteur) ; vérifié : 12 fonctions M14 ouvertes.
- À noter pour la recette : les 6 joueurs sortis restent visibles le 01/12 (les listes gardent `date_fin >= aujourd'hui`) et disparaissent le lendemain.

## 4. Hors périmètre

- Coordonnées parents et joueurs (D6) ; compléments physiques et postes.
- Club des fiches `import-oval-e` sans club (GOEPP, GUTH, SCHELL FEIDT, SOUMANN, VIARD, MALOSSANE) : anomalie constatée, chantier à part.
- Inscription de Manu au staff M14 (il entraîne désormais les M16) : non touchée tant que Manu ne le demande pas.
- STATE : maillon à graver après recette, sur la dernière version du Drive fournie par Manu.
