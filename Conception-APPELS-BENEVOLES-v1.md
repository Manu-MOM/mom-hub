# Conception — APPELS-BENEVOLES v1 (Vie du club : évènements extra-sportifs et appels à bénévoles)

**Statut : GELÉ par Manu le 20/12/2026 (« je gèle »).** Rédigé le 20/12/2026.

D1 à D3 ont été tranchées par Manu dans la conversation : « C - je confirme », puis « B », puis « je te suis ». Pour D4 à D6 et les choix techniques, Manu a délégué : « je te suis... utilises tes connecteurs pour travailler en autonomie ». Ce sont les recommandations de Claude, qui deviennent décisions au gel.

**Origine.** Manu veut reprendre dans le Hub le module « Événements » de THEO2 (dépôt `Manu-THEO2/theo2`, en production). Ce module sollicite des bénévoles en dehors du cadre sportif. Le dossier THEO2 sert de **spécification de référence**, pas de code à reprendre :
- la passation ;
- `theo2_evenements_etat_actuel.sql`, qui fait foi pour le schéma THEO2 ;
- `evenement.html` ;
- `admin.html`.

Manu a ensuite élargi le besoin (20/12, 17:14). Il veut un espace **« Vie du club »** avec deux tuiles :
1. un registre des **évènements extra-sportifs** ;
2. des **appels à bénévoles**, utilisables pour ces évènements **et** pour les évènements sportifs (conducteurs, tenue du bar à domicile, etc.).

**Gouvernance.** Conversation dédiée (1 conversation = 1 sujet). Base : STATE pt 304.

## 1. Ce qui existe déjà (DS-1, vérifié le 20/12/2026)

### Gate

- STATE Drive (`1hohNZXqlpAkWSwWZ0Fhwzt2Srrr1ZSng`) = **pt 304**, 966 212 octets, md5 `43fffc9fd74811d4315f0da5bbd00a0f`, modifiedTime 2026-12-17T12:59:38Z. Dernier SQL tracé : sql_294.
- Clone `main` = `4a0b201`, le dernier commit cité au pt 304.
- Fichiers INTERDITS relevés dans le clone :
  - `js/hub-agenda.js` `817b4a6f` ;
  - `css/hub-agenda.css` `13d67a67` ;
  - `js/hub-nav.js` `4412b82a`, la valeur citée dans STATE.
- Aucun de ces fichiers n'est touché par ce chantier.

Les sondes ont été exécutées par l'agent via MCP Supabase (`execute_sql`), en lecture seule, même mode qu'aux pt 300 à 304.

### Sondes S1 à S13

**S1 — Collision de noms en base.**
- `evenements` existe : 723 lignes, Événements V1. Les types sont `entrainement` (615) et `competition` (108).
- Existent aussi : `evenement_encadrants`, `evenement_equipes_engagees`, `evenement_adversaires`.
- Les noms THEO2 `evenement_creneaux/_invites/_reponses/_dispos` n'existent pas, mais le préfixe est ambigu.
- Aucune table ni fonction `appel*` ou `vie_*`.

**S2 — Fonctions.**
- Aucune fonction `evt_*`.
- Les droits passent par :
  - `has_role(p_role)` : SECURITY DEFINER, lit `auth_roles` pour `auth.uid()` ;
  - `puis_je_ecrire_categorie(uuid)` : lit `mes_categories_autorisees()`. Seuls admin et bureau ont `est_transverse = true`. Les encadrants n'ont que les catégories de leur `fonction_staff` (référent, manager, entraîneur principal ou adjoint), plus celles de leur pôle s'ils en sont responsables.
- `_ej_moi()` renvoie la fiche `personnes` de l'utilisateur connecté, via `qui_suis_je()`.
- **Il n'existe ni `is_admin()` ni table `admins`.** C'est une différence avec THEO2.

**S3 — Colonnes.**
- `personnes` n'a pas de colonne `actif`. L'équivalent est `est_archive` (booléen, non nul).
- Colonnes de contact : `telephone_principal`, `email_principal`, `canal_communication_prefere`.
- Classement : `type_personne`, `categorie_personne`, `date_naissance`, `categorie_id`.
- Statut staff : `est_staff(p_personne_id)`.
- `lien_espace_joueur` contient : `token`, `revoque`, `cree_par`, `date_creation`, `derniere_consultation`, `code_hash`, `essais_echoues`, `bloque_jusqua`.
- `lien_suivi` contient : `token`, `evenement_uuid`, `role`, `expire_le`.

**S4 — Stockage.**
- Un seul espace de stockage : `photos-joueurs`. Il est privé, 5 Mo, images seulement.
- Une seule politique : lecture des comptes connectés, filtrée par `storage_photo_autorisee(name)`.

**S5 et S9 — Population non archivée.**

| Groupe | Personnes | Avec téléphone |
|---|---|---|
| Staff (`est_staff`) | 72 | 60 |
| Joueurs majeurs (18 ans révolus) | 128 | 115 |
| Parents (`categorie_personne = 'parent'`) | 24 | 15 |
| **Total** | **224** | **190** |

- Les 100 `licencie_externe_partenaire` n'ont aucun téléphone. Ils sont exclus.
- Les 24 parents n'ont pas de date de naissance.

**S6 — Rôles.** 1 `admin`, 5 `bureau`, 18 `encadrant`.

**S7 et S12 — Mécanisme du jeton espace joueur.**
- `generer_lien_espace_joueur` construit le jeton ainsi : `replace(gen_random_uuid()::text,'-','')` deux fois concaténé, soit 64 caractères hexadécimaux. Il révoque l'ancien jeton.
- Les fonctions de lecture `_ej_lien_du_jeton` et `_ej_personne_du_jeton` sont SECURITY DEFINER.

**S8 — RLS.**
- `personnes` a la RLS active et **aucune politique** : toute lecture passe par une RPC.
- `evenements` a des politiques : lecture pour tout compte connecté ; écriture si `has_role('admin') OR has_role('bureau') OR puis_je_ecrire_categorie(_b5_categorie_de_evenement(id))`.
- `anon` a les droits de table par défaut de Supabase. La RLS les neutralise.

**S10.** 4 joueurs non staff sont sans date de naissance. Ils seront exclus, faute de pouvoir les dire majeurs.

**S11 — Contraintes de `evenements`.**
- `type_evenement` est limité à `competition`, `entrainement` et `stage`.
- `saison_id` et `organisateur_principal_id` sont obligatoires.
- `etat` suit le cycle du match : `creation`, `compo`, `joue`, `resultat`, `archive`, `annule`.
- **Cette table ne peut pas accueillir d'évènements extra-sportifs** sans être modifiée. Elle porte aussi les points d'accroche du suivi de match, que la doctrine interdit de faire régresser.

**S13 — Téléphones du périmètre (224 personnes).**
- 172 au format national `06`/`07` ;
- 18 au format `+33` ;
- 34 vides.

Tous les numéros renseignés peuvent donc être convertis au format WhatsApp `33XXXXXXXXX`.

### Lexique et écrans

- **Le mot « bénévole » est déjà pris.** Il désigne la saisie du suivi de match : `suivi.html` est décrit comme « module bénévole intangible ». On le retrouve aussi dans `spectateur.html`, `js/compositions-editor.js` et `js/mode-video.js`. Il n'apparaîtra donc pas dans les noms techniques. Il reste permis dans les libellés affichés.
- **Le tableau de bord n'est pas ouvert aux encadrants.**
  - `dashboard.html` (25 182 octets, md5 `5d0f42c4`) s'ouvre seulement à admin, bureau et salarié.
  - Les tuiles sont filtrées par `data-show` avec les jetons `admin`, `bureau` et `salarie`.
  - Une section dont toutes les tuiles sont masquées est repliée automatiquement.
  - Il y a 5 sections : `sportif`, `salarie`, `prospection`, `logistique`, `administration-socle`.
- **Le libellé « Évènements »** est écrit dans :
  - `js/hub-nav.js` l. 208, fichier INTERDIT ;
  - `index.html` ;
  - `evenements.html` ;
  - `grille-veo.html` ;
  - `groupe-base.html`.
- **Accès à la base depuis les pages :** `js/supabase-client.js` expose `SupabaseHub.client`, ainsi que `isAdmin()`, `hasRole()` et `getSession()`. Les pages publiques (`espace-joueur.html`) chargent supabase-js depuis jsDelivr.

## 2. Décisions

### D1 — Qui peut être invité (Manu : « C - je confirme »)

Toute personne **non archivée**, hors `licencie_externe_partenaire`, qui remplit l'une de ces conditions :
- **staff** : `est_staff(id)` ;
- **parent** : `categorie_personne = 'parent'` ;
- **joueur majeur** : `date_naissance` connue et 18 ans révolus au jour de l'invitation.

**Les mineurs sont exclus**, ainsi que les personnes dont l'âge ne peut pas être établi. Le contrôle est fait **côté serveur**, au moment d'inviter.

Le choix des invités se fait appel par appel :
- par défaut, **tous les invitables qui ont un téléphone ou un mail** sont cochés ;
- des boutons rapides permettent de cocher ou décocher « Staff », « Parents », « Joueurs majeurs » et « Par catégorie » (`personnes.categorie_id`) ;
- on peut aussi cocher et décocher à la main.

### D2 — Accès du bénévole (Manu : « B »)

- **Un jeton par invitation**, c'est-à-dire par couple appel-personne. Il est tiré au hasard sur 64 caractères hexadécimaux, selon la même recette que `generer_lien_espace_joueur`.
- Pas de mot de passe, pas de code.
- Le lien a la forme `appel.html?t=<jeton>`. **L'identifiant de la personne n'apparaît jamais dans le lien.**
- Le jeton est régénérable à l'unité, en cas de lien mal transmis. L'ancien cesse alors de fonctionner.

### D3 — Nommage, emplacement, découpage (Manu : « je te suis »)

- **Nouvelle section « Vie du club »** dans `dashboard.html`, avec deux tuiles : « Évènements extra-sportifs » et « Appels à bénévoles ».
- **Les évènements extra-sportifs ont leur propre table**, `vie_evenements`. Ils ne vont pas dans `evenements` (voir S11).
- **Partage des informations :**
  - l'évènement porte ce qui se passe : titre, organisateur ou partenaire, lieu, dates, descriptif, affiche, statut ;
  - l'appel porte qui on mobilise : plages, invités, date limite, statut, consignes, responsable sur place, notes internes.
- **Un appel peut être rattaché à :**
  - un évènement extra-sportif (lot L2) ;
  - un évènement sportif existant (lot L3, hors de ce gel) ;
  - rien du tout, pour un besoin ponctuel.
- **Le renommage d'« Évènements » en « Évènements sportifs » est reporté.** Il demande une dérogation sur `hub-nav.js` et touche plusieurs fichiers. Ce sera un chantier distinct.
- **Noms techniques :**
  - tables `vie_evenements`, `appels`, `appel_plages`, `appel_invites`, `appel_reponses`, `appel_dispos` ;
  - fonctions `appel_*` et `vie_*` ;
  - pages `vie-evenements.html`, `appels.html`, `appel.html` ;
  - espace de stockage `vie-affiches`.

### D4 — Diffusion (délégation)

L'outil **prépare** les messages ; **c'est la personne qui gère l'appel qui envoie**, depuis son téléphone ou sa messagerie. Aucun envoi automatique, aucun service tiers.

- **WhatsApp, à l'unité.**
  - Lien `https://wa.me/33XXXXXXXXX?text=…`. Le numéro est converti dans la page : on retire les espaces, points et tirets ; un `0` initial devient `33` ; un `+33` initial devient `33`.
  - Un numéro vide ou non conforme n'a pas de bouton. Il est signalé « pas de téléphone ».
- **Mail, à l'unité.** Lien `mailto:` avec objet et texte préremplis.
- **Mail groupé.** Lien `mailto:` avec les destinataires en **copie cachée**, plus un bouton « Copier les adresses » pour les listes trop longues.
- **Copie des numéros.** Un bouton copie la liste des numéros.
- **Modèles de message.**
  - Appel et relance. Le message reprend le titre, les dates, le **lien personnel** et, s'il y a une affiche, le lien de l'affiche.
  - **Les liens personnels ne figurent que dans les envois à l'unité.** Le mail groupé contient un texte sans lien et invite à répondre via le lien reçu à l'unité.
  - **La relance ne vise que les invités sans réponse.**

### D5 — Périmètre fonctionnel (délégation)

On garde **tout le périmètre THEO2**, qui est en production :

- **Plages.**
  - Une date, une date de fin facultative (pour une plage sur plusieurs jours ou qui passe minuit), une heure de début et une heure de fin, un libellé facultatif, un nombre souhaité.
  - `0` veut dire « tout le monde ».
- **Réponses par plage.**
  - « Non ».
  - « Disponible toute la plage », avec l'option « seulement si nécessaire ».
  - « Certaines heures », avec un ou plusieurs sous-créneaux, chacun avec son option « si nécessaire ».
  - **Un horaire hors de la plage est refusé par la page et par la base.**
  - Une plage sans heure de fin ne propose pas « Certaines heures ».
- **Côté gestion, pour chaque plage :**
  - une **frise de couverture** par tranche horaire : nombre de disponibles face au besoin, avec les noms ;
  - les listes : toute la plage / certaines heures (avec les horaires) / si nécessaire / non / sans réponse.
- **Statut de l'appel** : Ouvert, Confirmé ou Annulé, toujours changé à la main. **L'outil ne décide rien.**
- **Affiche** (image ou PDF, 10 Mo au plus), portée par l'**évènement extra-sportif**. Un appel sans évènement n'a pas d'affiche.
- **Leçons de THEO2 reprises :**
  - protection contre le double clic sur tous les « Enregistrer » ;
  - affiche publique pour quiconque a son lien ;
  - après retrait de l'affiche, le lien peut rester valide environ une heure (cache) ;
  - avertissement dans l'écran : « ne pas joindre de document confidentiel ».
- **Retiré par rapport à THEO2 :** les « aptitudes » (CIMGO, Tandem, Comité). Elles sont remplacées par les boutons rapides de D1.

### D6 — Qui gère (délégation)

- **v1 (lots L1 et L2) : admin et bureau seulement**, pour les évènements extra-sportifs comme pour les appels.
  - Les tuiles portent `data-show="admin bureau"`.
  - Côté serveur, la garde est `has_role('admin') OR has_role('bureau')`.
  - C'est cohérent avec la porte du tableau de bord, qui exclut les encadrants (§1, « Lexique et écrans »).
  - Raison de fond : gérer un appel donne accès aux téléphones et aux mails de 224 personnes.
- **Les encadrants viendront avec le lot L3** : appel rattaché à un évènement sportif de leur catégorie (`puis_je_ecrire_categorie`), lancé depuis le module Évènements. Ce sera un avenant à geler à part, parce que L3 touche `js/evenements-browser.js` (points d'accroche du suivi A/B/C protégés).

## 3. Modèle de données (sql_295 et sql_296)

Tous les noms ci-dessous sont **nouveaux**, sauf `personnes` et `has_role`, qui existent (S2, S3).
- Identifiants en `uuid` avec `gen_random_uuid()`.
- Horodatages selon la convention Hub : `date_creation` et `updated_at`.
- Heures en type `time`, comme `evenements.debut_match`, et non en `text HH:MM` comme THEO2.

### `vie_evenements` (L1)

| Colonne | Type | Règle |
|---|---|---|
| `id` | uuid | clé primaire |
| `titre` | text | non nul |
| `organisateur` | text | facultatif (club ou partenaire) |
| `lieu` | text | facultatif, texte libre |
| `date_debut` | date | non nul |
| `date_fin` | date | facultatif, `>= date_debut` |
| `description` | text | facultatif |
| `statut` | text | non nul, `'prevu'` par défaut, `prevu` ou `annule` |
| `affiche_nom` | text | facultatif |
| `affiche_path` | text | facultatif |
| `notes_internes` | text | jamais montré aux bénévoles |
| `cree_par` | uuid | → `personnes(id)` on delete set null |
| `date_creation`, `updated_at` | timestamptz | non nul, `now()` par défaut |

### `appels` (L2)

| Colonne | Type | Règle |
|---|---|---|
| `id` | uuid | clé primaire |
| `titre` | text | non nul ; prérempli depuis l'évènement s'il y en a un |
| `vie_evenement_id` | uuid | facultatif → `vie_evenements(id)` **on delete restrict** (pas de perte de réponses) |
| `consignes` | text | facultatif, montré aux bénévoles |
| `lieu` | text | facultatif (appel sans évènement, ou précision) |
| `responsable_id` | uuid | facultatif → `personnes(id)` on delete set null ; nom montré aux bénévoles |
| `date_limite` | date | facultatif |
| `statut` | text | non nul, `'ouvert'` par défaut, `ouvert`, `confirme` ou `annule` |
| `notes_internes` | text | jamais exposé |
| `cree_par` | uuid | → `personnes(id)` on delete set null |
| `date_creation`, `updated_at` | timestamptz | non nul, `now()` par défaut |

### `appel_plages` (L2)

| Colonne | Type | Règle |
|---|---|---|
| `id` | uuid | clé primaire |
| `appel_id` | uuid | non nul → `appels(id)` on delete cascade |
| `date` | date | non nul |
| `date_fin` | date | facultatif, `>= date` |
| `heure_debut`, `heure_fin` | time | facultatifs ; `heure_fin` exige `heure_debut` ; sur un même jour, `heure_fin > heure_debut` |
| `libelle` | text | facultatif |
| `nb_souhaite` | integer | non nul, 1 par défaut, `>= 0` (0 = tout le monde) |

### `appel_invites` (L2)

| Colonne | Type | Règle |
|---|---|---|
| `appel_id` | uuid | → `appels(id)` on delete cascade |
| `personne_id` | uuid | → `personnes(id)` on delete cascade |
| `jeton` | text | non nul, **unique** |
| `date_invitation` | timestamptz | `now()` par défaut |
| `derniere_consultation` | timestamptz | mise à jour par `appel_get` |

Clé primaire : `(appel_id, personne_id)`.

### `appel_reponses` (L2)

| Colonne | Type | Règle |
|---|---|---|
| `plage_id` | uuid | → `appel_plages(id)` on delete cascade |
| `personne_id` | uuid | → `personnes(id)` on delete cascade |
| `reponse` | text | `oui`, `non`, `si_necessaire` ou `partiel` |
| `updated_at` | timestamptz | `now()` par défaut |

Clé primaire : `(plage_id, personne_id)`.

### `appel_dispos` (L2) — sous-créneaux d'une réponse « partiel »

| Colonne | Type | Règle |
|---|---|---|
| `id` | uuid | clé primaire |
| `plage_id` | uuid | → `appel_plages(id)` on delete cascade |
| `personne_id` | uuid | → `personnes(id)` on delete cascade |
| `debut`, `fin` | timestamp (sans fuseau, heure de Paris) | `debut < fin` |
| `si_necessaire` | boolean | non nul, faux par défaut |

Index sur `(plage_id, personne_id)`.

### Espace de stockage `vie-affiches` (L1)

- Public en lecture, 10 Mo au plus.
- Formats : png, jpeg, webp, pdf.
- Écriture, modification et suppression réservées à admin et bureau (`has_role`), comme dans THEO2.

### RLS

Activée sur toutes les tables.
- **`vie_evenements`, `appels`, `appel_plages`** : une politique `admin OR bureau` pour toutes les opérations. L'écran les lit et les écrit directement, comme `evenements` aujourd'hui.
- **`appel_invites`, `appel_reponses`, `appel_dispos`** : **aucune politique**, comme `personnes`. Tout passe par les RPC ci-dessous, parce que ces tables touchent aux personnes et aux jetons.
- **Aucun accès direct anonyme.**

## 4. Fonctions (RPC SECURITY DEFINER, `search_path = public`)

### Côté gestion (garde `has_role('admin') OR has_role('bureau')`, sinon exception `42501`)

- **`appel_lister_invitables()`** : renvoie les personnes du périmètre D1, avec :
  - `personne_id`, `nom`, `prenom` ;
  - `groupe` (`staff`, `parent` ou `joueur_majeur`) ;
  - `categorie_id`, code de catégorie ;
  - `telephone`, `email`.
- **`appel_definir_invites(p_appel uuid, p_personnes uuid[])`** :
  - vérifie que chaque personne est dans le périmètre D1 et refuse sinon ;
  - ajoute les nouveaux invités avec un jeton ;
  - retire les invités décochés, **avec leurs réponses et sous-créneaux** (l'écran prévient avant) ;
  - renvoie le nombre d'invités.
- **`appel_regenerer_jeton(p_appel uuid, p_personne uuid)`** : renvoie le nouveau jeton.
- **`appel_tableau(p_appel uuid)`** : renvoie l'appel, ses plages, et pour chaque invité :
  - nom, prénom, téléphone, mail, jeton, `derniere_consultation` ;
  - ses réponses et sous-créneaux.

  La frise et les listes sont calculées dans la page.

### Côté bénévole (accordées à `anon` et `authenticated`)

- **`appel_get(p_jeton text)`** :
  - renvoie `null` si le jeton est inconnu ;
  - renvoie sinon le prénom et le nom de l'invité ;
  - l'appel : titre, consignes, lieu, nom du responsable, date limite, statut, et `clos` (statut différent d'`ouvert`, ou date limite dépassée à l'heure de Paris) ;
  - l'évènement rattaché s'il y en a un : titre, organisateur, lieu, dates, description, affiche ;
  - les plages, **sans le nombre souhaité** ;
  - **ses propres réponses seulement**.

  Elle met à jour `derniere_consultation`. **Ne sortent jamais : les réponses des autres, `nb_souhaite`, les notes internes, les téléphones et les mails.**
- **`appel_set(p_jeton text, p_reponses jsonb)`** : mêmes vérifications que `evt_set` dans THEO2, avec en plus le contrôle du périmètre :
  - le jeton est valide ;
  - la personne est non archivée **et toujours dans le périmètre D1** ;
  - le statut est `ouvert` ;
  - la date limite n'est pas dépassée (heure de Paris) ;
  - les valeurs sont autorisées ;
  - pour « partiel » : la plage a des heures, au moins un sous-créneau, format `AAAA-MM-JJTHH:MM`, et chaque sous-créneau est dans la plage avec `debut < fin`.

  Les sous-créneaux sont remplacés à chaque envoi. La fonction renvoie le nombre de plages enregistrées.

  Messages d'erreur reconnus par la page : `appel clos`, `date limite depassee`, `horaire hors plage`, `plage sans horaires`, `aucun horaire propose`.

Droits : `revoke all … from public` sur toutes les fonctions. `grant execute` à `authenticated` pour les fonctions de gestion, et à `anon` et `authenticated` pour `appel_get` et `appel_set`.

## 5. Écrans

- **`vie-evenements.html` (L1)**, admin et bureau :
  - liste à venir / passés ;
  - création et modification : titre, organisateur, lieu, dates, description, statut, notes internes, affiche ;
  - téléversement de l'affiche dans `vie-affiches` avec l'avertissement ;
  - à partir de L2 : bouton « Lancer un appel » qui préremplit l'appel.
- **`appels.html` (L2)**, admin et bureau :
  - liste des appels avec statut et taux de réponse ;
  - fiche d'un appel : rattachement facultatif à un évènement extra-sportif, titre, consignes, lieu, responsable, date limite, statut, notes internes ;
  - plages ;
  - choix des invités (D1) ;
  - suivi : frise et listes par plage ;
  - diffusion (D4) ;
  - régénération d'un jeton.
- **`appel.html` (L2)**, publique, sans connexion :
  - reprend le rendu de `evenement.html` de THEO2 aux couleurs du Hub ;
  - sélecteurs natifs date et heure (`time` / `datetime-local`, pas de 15 min) ;
  - message de réussite et bouton « Modifier mes réponses ».
- **`dashboard.html`** : ajout de la section `data-section="vie-club"`, titre « Vie du club ».
  - L1 ajoute la tuile « Évènements extra-sportifs », L2 la tuile « Appels à bénévoles ».
  - Les deux portent `data-show="admin bureau"`.
  - Ajout uniquement ; la logique de filtrage et de repli n'est pas touchée.
- **Règles communes.**
  - Tout texte affiché est échappé (anti-XSS).
  - Protection contre le double clic.
  - Les nouvelles pages utilisent `SupabaseHub.client.rpc(...)` déjà exposé. **`js/supabase-client.js` n'est pas modifié** (choix mineur : pas d'ajout d'enveloppes de fonctions).
  - Pas de modification de `hub.css`, `hub-nav.js` ni des fichiers agenda.

## 6. Lots

| Lot | Contenu | Commits (1 fichier = 1 commit) |
|---|---|---|
| **L1** | sql_295 : `vie_evenements` + RLS + espace `vie-affiches` + politiques stockage | `sql/sql_295_vie_evenements.sql`, `vie-evenements.html`, `dashboard.html` (section + tuile 1) |
| **L2** | sql_296 : `appels`, `appel_plages`, `appel_invites`, `appel_reponses`, `appel_dispos` + RLS + 6 RPC | `sql/sql_296_appels.sql`, `appels.html`, `appel.html`, `vie-evenements.html` (bouton), `dashboard.html` (tuile 2) |
| **L3** | *Hors de ce gel* : rattachement d'un appel à un évènement sportif (`appels.evenement_id`) + ouverture aux encadrants de la catégorie | avenant à geler |

Pour chaque SQL :
- essai à blanc `BEGIN … ROLLBACK`, avec un bloc de contrôle `DO $verif$` qui échoue bruyamment ;
- `apply_migration` seulement sur **« feu vert COMMIT »** de Manu ;
- vérification par un SELECT séparé ;
- `node --check` sur le JavaScript avant livraison.

**Recette (L2) :**
- un vrai appel de test, avec Manu comme invité ;
- réponses sur téléphone : sélecteurs date et heure, « certaines heures », plage passant minuit ;
- clics WhatsApp et Mail ;
- dépassement de la date limite ;
- jeton régénéré.

Ce sont les points jamais testés dans THEO2.

## 7. Hors périmètre

- Renommage « Évènements » → « Évènements sportifs » (chantier distinct, dérogation `hub-nav.js`).
- L3 (évènements sportifs et accès encadrants).
- Envoi automatique de messages ; import de contacts ; affichage dans l'agenda général.
- Invitation des mineurs ; lien parent-enfant.
- Toute modification de `evenements`, `js/evenements-browser.js`, `suivi.html` et des fichiers INTERDITS.

## 8. Écarts de gouvernance à tracer dans STATE

- Sondes exécutées par l'agent via MCP Supabase, en lecture seule (même mode qu'aux pt 300 à 304).
- D4 à D6 et les choix techniques pris par Claude sur délégation explicite de Manu (« utilises tes connecteurs pour travailler en autonomie »), sous réserve du gel.
- Élargissement du besoin en cours de conversation (registre extra-sportif + appels pour le sportif), décidé par Manu.

## 9. Exécution (20/12/2026)

- **Numérotation décalée.** La recette de L1 a révélé que `_ej_moi()` n'est pas exécutable par `authenticated` : la valeur par défaut de `vie_evenements.cree_par` bloquait toute création. Correctif additif **sql_296** (`_vie_moi()`, exécutable par `authenticated` seul ; `_ej_moi()` inchangée). Les appels, prévus en sql_296, sont devenus **sql_297**. `appels.cree_par` utilise directement `_vie_moi()`.
- **L1 :** sql_295 + sql_296 appliqués sur feu vert COMMIT ; `vie-evenements.html` v1.0 ; section « Vie du club » du tableau de bord.
- **L2 :** sql_297 appliqué sur feu vert COMMIT ; `appel.html` v1.0, `appels.html` v1.0, tuile « Appels à bénévoles », `vie-evenements.html` v1.1 (bouton « Lancer un appel »).
- **Choix mineurs (délégation) :** pages autonomes (HTML + JS en un fichier) ; `hub-nav` thème `carrefour-portail` (aucune modification de `hub-nav.js`) ; `appel.html` sans `hub.css` ; un appel neuf coche par défaut les invitables joignables (téléphone ou mail).

## 10. Avenant A — L3 : appels pour les évènements sportifs (GELÉ par Manu le 20/12/2026, « je gèle », avec A8)

**Origine.** Manu (20/12, « enchaîne »), puis ses réponses : encadrants de la catégorie autorisés ; pour les jeunes, **texte à copier** (SportEasy, groupes WhatsApp de parents) avec **lien collectif + nom saisi**.

**Sondes S15 à S18 (20/12).**
- Les 24 parents n'ont aucune catégorie, et **aucune table ne relie un parent à un enfant**.
- Le périmètre d'une catégorie (staff de la catégorie + joueurs majeurs) donne 3 à 13 personnes chez les jeunes (M16 : 6), 101 en SR-M, 51 en SR-F.
- 460 évènements sportifs à venir, dont 98 en M16.
- `_b5_categorie_de_evenement(id)` et `puis_je_ecrire_categorie(cat)` donnent les droits d'écriture sur un évènement. C'est déjà la règle de la table `evenements`.
- `js/evenements-browser.js` (md5 `bb60197c`, v1.64) : les boutons de la fiche sont dans le bloc « (9) ACTIONS » ; les actions sont branchées par `data-action`.

### Décisions proposées

- **A1 — Rattachement.**
  - Nouvelle colonne `appels.evenement_id` → `evenements(id)` **on delete set null** : si un match est supprimé, l'appel survit, détaché.
  - Contrainte : un appel n'est jamais rattaché à la fois à un évènement extra-sportif et à un évènement sportif.
  - Un évènement sportif a **au plus un appel**.
- **A2 — Qui gère** (Manu).
  - Admin et bureau comme aujourd'hui.
  - **En plus**, tout compte qui a le droit de modifier l'évènement sportif (`puis_je_ecrire_categorie(_b5_categorie_de_evenement(evenement_id))`), uniquement pour les appels rattachés à cet évènement.
  - Ces droits s'ajoutent par une **nouvelle règle d'accès** sur `appels` et `appel_plages`, et par une aide `_appel_peut_gerer(appel)` utilisée par les fonctions de gestion. Ces fonctions sont remplacées avec la **même signature** (pas de doublon de fonction).
- **A3 — Qui l'encadrant peut inviter.**
  - Personnes avec un lien personnel, limitées à la **catégorie de l'évènement** : son staff (fiche, fonction ou collectif de la catégorie), ses joueurs majeurs, et les 24 parents (aucun rattachement possible).
  - Admin et bureau gardent le périmètre complet de D1.
  - Nouvelle fonction `appel_invitables(appel)` ; l'ancienne `appel_lister_invitables()` reste en place.
- **A4 — Lien collectif** (Manu).
  - Chaque appel peut avoir un lien collectif (`appel.html?c=<jeton>`), que l'on active, régénère ou désactive.
  - Il sert au **texte à copier** pour SportEasy ou un groupe WhatsApp.
  - Le parent ouvre le lien, saisit **son nom** (obligatoire) et **son téléphone** (facultatif), puis répond aux plages comme un invité.
  - Il reçoit alors **son propre lien** (`appel.html?r=<jeton>`) pour modifier ses réponses plus tard.
  - Ses réponses entrent dans la **frise et les listes**, marquées « via lien collectif ».
  - Garde-fous :
    - nom de 2 à 80 caractères, au plus 300 répondants par appel ;
    - lien désactivable ;
    - mêmes contrôles côté serveur que pour un invité (statut, date limite, horaires dans la plage) ;
    - la page ne montre jamais les autres répondants.
  - **Nouvelles tables :** `appel_repondants` (`id`, `appel_id`, `nom`, `telephone`, `jeton`, `date_creation`), `appel_libre_reponses` et `appel_libre_dispos`, sur le modèle de `appel_reponses` et `appel_dispos`. RLS active, aucune règle d'accès : tout passe par les fonctions.
  - **Nouvelles fonctions :**
    - côté bénévole (anonyme) : `appel_collectif_get`, `appel_collectif_inscrire`, `appel_libre_get`, `appel_libre_set` ;
    - côté gestion : `appel_lien_collectif` (activer ou régénérer, désactiver).
  - `appel_tableau` renvoie en plus `libres[]` et `jeton_collectif`.
- **A5 — Affichage d'un évènement sportif au bénévole.** Libellé, date et heure, adversaire, domicile ou extérieur, site. `appel_get` et `appel_collectif_get` renvoient en plus `evenement_sportif`.
- **A6 — Point d'entrée.**
  - Bouton « 🙋 Bénévoles » dans la fiche d'un évènement sportif modifiable (bloc ACTIONS de `js/evenements-browser.js`, **ajout seul**).
  - Il ouvre `appels.html?evenement=<id>` : l'appel de ce match s'il existe, sinon un nouvel appel prérempli.
  - `appels.html` s'ouvre alors aux encadrants (garde de page : admin, bureau ou encadrant). La liste ne montre que les appels que le compte peut gérer, grâce à la protection des lignes.
  - La tuile du tableau de bord ne change pas.
- **A7 — Diffusion.**
  - Bloc « Texte à copier » : message sans lien personnel, avec le **lien collectif**, et un bouton « Copier ».
  - L'outil ne publie rien sur SportEasy ni sur WhatsApp : c'est l'encadrant qui colle le texte.

- **A8 — Accord pour garder les coordonnées** (question de Manu : le lien collectif comme porte d'entrée pour constituer le fichier des parents).
  - Sur le formulaire du lien collectif : champ facultatif **« Parent de »** (texte libre) et case **facultative, non cochée** « J'accepte que le MOM enregistre mes coordonnées pour me solliciter à l'avenir ».
  - L'accord et sa date sont stockés sur le répondant ; le nom seul reste obligatoire, le téléphone facultatif.
  - La transformation de ces répondants en fiches parents rattachées à leurs enfants est un **chantier distinct** (aucune table parent-enfant aujourd'hui ; validation par un admin).

### Lots

| Lot | Contenu |
|---|---|
| A1 | sql_298 (colonne, contrainte, règles d'accès, aide, 3 tables, fonctions nouvelles et remplacées) — essai à blanc multi-rôles, puis feu vert COMMIT |
| A2 | `appel.html` v1.2 (`?c=` et `?r=`, évènement sportif) |
| A3 | `appels.html` v1.1 (évènement sportif, périmètre encadrant, lien collectif, texte à copier, répondants libres dans le suivi) |
| A4 | `js/evenements-browser.js` v1.65 (bouton + branchement, ajout seul) |

**Hors périmètre :** import et rattachement des parents ; publication automatique sur SportEasy ou WhatsApp ; renommage « Évènements sportifs ».
