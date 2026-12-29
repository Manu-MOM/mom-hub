/**
 * MOM Hub · Compositions Editor
 * ============================================================
 *
 * Phase 4.4 — Construit progressivement :
 *   - 6a/6b/6c-1 : déjà livrés (squelette, navigation, vivier)
 *   - 6c-2/6c-3 : Vue Liste éditable + Popover Picker (CETTE VERSION)
 *
 * Version : 4.01 — Codage vidéo : accès, rapport, nettoyage (29 déc. 2026)
 *   v4.01 : CODAGE-VIDEO (FAIT FOI Conception-CODAGE-VIDEO-v1, gelé par Manu
 *           le 29/12/2026 ; lots L2 et L5). Onglet Suivi : bouton « Coder sur
 *           la vidéo » (codage-video.html), masqué en école de rugby (D13).
 *           Libellés des nouveaux codes via js/codage-ref.js. Rapport : deux
 *           sections, « Gestes notés » (match codé sur la vidéo seulement,
 *           D12) et « Jeu collectif ». Le champ « Temps VEO » et le bouton
 *           « Clips VEO » disparaissent des matchs codés sur la vidéo ; ils
 *           restent sur les autres jusqu'à la recette (D2). Chrono et minute
 *           manuelle inchangés. Import FFR inchangé.
 *
 * Version : 4.00 — Nom du fichier d'export : date + adversaire (17 déc. 2026)
 *   v4.00 : NOM-FICHIER-EXPORT (demande Manu 17/12/2026 : nom de fichier
 *           plus lisible). Le PNG exporté s'appelle désormais
 *           <AAAA-MM-JJ>-<équipe courte, ex. m16-nat>-vs-<adversaire>.png
 *           (préfixe/suffixe posés par compo-export.js, NOM-FICHIER-COURT)
 *           via _slugFichierExport() (data.slug). Adversaire : unique en base,
 *           sinon texte après « VS » du libellé, sinon libellé (plateau,
 *           tournoi) ; 40 caractères max. Pas d'évènement → équipe seule.
 *           Accents retirés. Rendu des images inchangé, pas de SQL.
 *
 * Version : 3.99 — Banc numéroté en continu (24 nov. 2026)
 *   v3.99 : BANC-CONTINU (FAIT FOI gelé 24/11/2026 ; retour terrain Manu :
 *           retrait du n°17 → banc 16, 18 ; enchaîné dans la conversation du
 *           jour, écart tracé STATE). _tasserBanc() renumérote les
 *           remplaçants restants à la suite, dans leur ordre actuel, depuis
 *           le premier numéro du format (D1) ; appelé après
 *           onRemoveJoueurClick, onDropJoueurSurPoste, onDropJoueurSurBanc,
 *           onPickJoueurPourSlot, onPickPostePourJoueur. Rien à l'ouverture
 *           d'une compo (D3) ; compos passées non retouchées, pas de SQL (D2).
 *
 * Version : 3.98 — Titulaires hors format : bandeau + « Mettre sur le banc » (24 nov. 2026)
 *   v3.98 : COMPO-HORS-FORMAT (FAIT FOI gelé 24/11/2026 ; retour terrain
 *           Vivien : passage XII→XV, MURAIL resté sur la 3e ligne « 8 » du
 *           XII, invisible sur la feuille XV et masqué de la pioche ;
 *           enchaîné dans la conversation du jour, écart tracé STATE).
 *           _titulairesHorsFormat() : titulaires dont le poste n'est pas dans
 *           _postesCourants(). (D1) bandeau dans l'indicateur de remplissage
 *           + bouton « Mettre sur le banc » (geste existant
 *           onDropJoueurSurBanc, un par un, arrêt si banc plein) — rien n'est
 *           déplacé sans clic. (D2) exclus du compteur « postes pourvus » et
 *           des titulaires de l'export.
 *
 * Version : 3.97 — Export : places libres + banc du format (24 nov. 2026)
 *   v3.97 : EXPORT-PLACE-LIBRE (FAIT FOI gelé 24/11/2026, « je te suis et
 *           je gèle », D3 inclus ; enchaîné dans la conversation du jour,
 *           écart tracé STATE). _collecterDonneesExport :
 *           (D1) chaque poste du format non pourvu est transmis comme
 *           titulaire { libre: true } (numéro + poste, sans joueur), trié
 *           avec les autres ; rien si la base ne déclare aucun poste pour
 *           le format. (D3) banc complété jusqu'au nombre du format
 *           (_nbRemplacantsCourant) et numéroté depuis
 *           _numDepartRemplacants() (15→24 en XII ; XV inchangé 16→23) ;
 *           places vides marquées { libre: true }. Rendu : compo-export.js.
 *
 * Version : 3.96 — Jeu à XII : postes 1-5 / 8-14, banc de 10 (24 nov. 2026)
 *   v3.96 : COMPO-XII (FAIT FOI gelé 24/11/2026, retour terrain Vivien ;
 *           sujet enchaîné dans la conversation du jour, écart tracé STATE).
 *           COMPO_FORMATS '12' : subs 4 → 10 (D2), numMaillot (D3 : feuille
 *           1-5, 8-14, banc à partir de 15). TERRAIN_POS_12 : 2LG/2LD, plus
 *           d'arrière (D4, placement à corriger en recette). Postes XII en
 *           base : sql_288 (D1). Décision mineure tracée : la plage du banc
 *           (prochainNumeroBancLibre + ajout depuis le popover) suit le
 *           format au lieu de 16..23 codé en dur ; XV inchangé (16..23),
 *           message « banc complet » au nombre du format.
 *
 * Version : 3.95 — Export « MOM photos » : drapeau « Formé au MOM » (20 nov. 2026)
 *   v3.95 : FORME-AU-MOM L2 (FAIT FOI gelé 20/11/2026, D6 = a, sql_278).
 *           _collecterDonneesExport : titulaires[].formeClub et
 *           remplacants[].formeClub (SupabaseHub.getFormesAuClub). ADDITIF ;
 *           erreur → false partout (noms sans astérisque).
 *
 * Version : 3.94 — Export réseaux « MOM photos » : adversaire, heure, nom seul remplaçants (20 nov. 2026)
 *   v3.94 : EXPORT-MOM-PHOTOS (retour terrain Lohann, modèle Canva seniors).
 *           _collecterDonneesExport enrichit le payload, ADDITIF : adversaire
 *           (adversaire unique de l'équipe engagée, sinon vide), heure (heure
 *           locale de date_debut si l'évènement porte une heure, sinon vide —
 *           jamais d'heure inventée), remplaçants[].nomSeul (NOM seul pour la
 *           case remplaçants du modèle). Aucun autre comportement modifié.
 *
 * Version : 3.93 — Suivi : lien « Grille VEO à imprimer » (17 nov. 2026)
 *   v3.93 : FAIT FOI Conception-GRILLE-VEO-v1 (gelé 17/11/2026, R2, G1).
 *           Demande de Vivien traitée dans la conversation EVAL-JOUEUR
 *           (« enchaîne ici », écart tracé au STATE). Onglet Suivi d'une
 *           feuille de match : lien vers grille-veo.html?evenement=<id>
 *           (nouvel onglet), sous l'encart « Liens à partager », dès que
 *           evenement_id est connu (chaque match d'un tournoi a sa feuille).
 *           Styles en ligne (aucun CSS ajouté). Rien d'autre ne change
 *           (chrono, score, saisie intacts).
 * Version : 3.92 — Import FFR : minute sans apostrophe (16 nov. 2026)
 *   v3.92 : la FFR publie la minute 0 sans apostrophe (« 0 » au lieu de
 *           « 0' »). Ces lignes étaient ignorées, avec le fait qui suit
 *           (ex. : essai transformé à 0 = 7 points manquants, import bloqué
 *           sur 83/90). Un nombre seul sur sa ligne est désormais lu comme
 *           une minute (_estMinuteFfr, _parserResumeFfr). Rien d'autre ne change.
 * Version : 3.91 — Suivi : faute à plusieurs joueurs + conquête (12 oct. 2026)
 *   v3.91 : FAIT FOI Conception-SUIVI-THEO-v1, lot L3. (D2-A) Faute de notre
 *           équipe : sélection de 0 à n joueurs (« ✔ Valider ») ; 1 seule
 *           action pour l'équipe, joueur principal = 1er choisi, les autres en
 *           joueurs associés (C18-b, definirJoueursAssocies, supabase-client
 *           v1.92). Correction : liste « Autres joueurs » modifiable, reportée
 *           sur la ligne recréée. Noms de tous les joueurs dans l'historique et
 *           le déroulé ; fautes comptées pour chacun au rapport. Chronologie
 *           lue avec ses joueurs associés (_lireChronologie). (Avenant D4)
 *           Rapport conquête : « Gagnées par l'équipe qui a introduit » (mêlées)
 *           / « qui a lancé » (touches). (D5) Mêlée gagnée par l'équipe qui
 *           introduit = ballon gagné OU pénalité OU coup franc obtenu ; perdue
 *           si l'adversaire les obtient. Touches inchangées.
 * Version : 3.90 — Suivi : actions marquantes (12 oct. 2026)
 *   v3.90 : FAIT FOI Conception-SUIVI-THEO-v1, lot L2 (D3-A+B). Palette
 *           « ⭐ Actions marquantes » : socle FIXE de 12 actions (référentiel
 *           v1.4, famille actions_marquantes, obs-A-marq-<code>) puis AJOUTS
 *           de la catégorie (table types_action_marquante C18-a,
 *           obs-A-marq-<uuid>, « ⚙ Gérer les ajouts », jamais supprimés).
 *           Nous uniquement, joueur OBLIGATOIRE, minute ou temps VEO, 0 point.
 *           Rapport : section « ⭐ Actions marquantes » (action × nombre, puis
 *           décompte par joueur) ; libellés dans l'historique, le déroulé et
 *           l'écran « Modifier » (types proposés).
 * Version : 3.89 — Rapport : déroulé au temps VEO (12 oct. 2026)
 *   v3.89 : FAIT FOI Conception-SUIVI-THEO-v1 (gelée par Manu le 12/10 à
 *           10:55), lot L1 (D1-A). Déroulé du match : dans chaque période,
 *           les actions dont le temps VEO est connu (saisi ou repère VEO
 *           rapproché) sont classées par temps VEO ; une action sans temps
 *           VEO (ex. ligne FFR non rapprochée) se place à sa minute, entre
 *           ses voisines datées (après celles de même minute). Avant : période
 *           → minute → heure de saisie (ordre de frappe dans une minute).
 *           Historique du Suivi inchangé.
 * Version : 3.88 — Bandeau entente : logos des clubs partenaires (9 oct. 2026)
 *   v3.88 : LOGOS-ENTENTE-BANDEAU (retour terrain M16, 09/10/2026).
 *           _bandeauHTML (Suivi, Rapport match/phase/tournoi, PDF du
 *           rapport = impression du même DOM, Terrain) : en habillage
 *           ENTENTE, rangée des logos des clubs de l'entente au lieu de
 *           logo-entente.png. Source BASE (ententes.club_principal_id +
 *           clubs_partenaires_ids, supabase-client v1.90 ; noms via
 *           getClubs, cache ClubsEntente) ; exception M16 Rég = 4 clubs
 *           (_CLUBS_REG) — décisions Manu 09/10. Repli logo-entente.png
 *           (Solo / clubs non chargés), pastille texte si club sans logo.
 *           Recette 09/10 : M16 Nat + Rég vertes ; périmètre RESTREINT à
 *           l'entente M16 (_estEntenteM16) — M14, M18 et autres ententes
 *           gardent logo-entente.png (getClubs non appelé hors M16).
 *           Habillage MOM inchangé. Aucune écriture base.
 * Version : 3.87 — Export compo : format terrain + saison ; X : 12 en diagonale (8 oct. 2026)
 *   v3.87 : EXPORT-RETOUR-TERRAIN-1008 (08/10/2026, retour terrain M16,
 *           enchaîné par Manu sur le lot compo-export.js — écart de
 *           gouvernance « on enchaîne » à tracer dans STATE).
 *           (1) TERRAIN_POS_X : 12 (CG) déplacé de (40, 68) à (67, 63.5) =
 *               milieu exact du segment 10 (DO 54,55) → 14 (AD 80,72),
 *               consigne Manu. Vue Terrain de l'app ET export paysage.
 *           (2) _collecterDonneesExport : transmet terrainPos =
 *               terrainPosCourant() (table du format) et saisonLibelle
 *               (SupabaseHub.getSaisonActive, non bloquant) à CompoExport.
 *           Aucun autre format, aucune écriture base, aucun autre rendu touché.
 * Version : 3.86 — Étiquette filles EDR (7 oct. 2026)
 *   v3.86 : BADGE-FILLES-EDR (07/10/2026, enchaîné sur IMPORT-CATEGORIE).
 *           etiquetteJoueur() : une joueuse (sexe F) en catégorie EDR mixte
 *           M6–M12 reçoit l'étiquette « F-6 / F-8 / F-10 / F-12 », même
 *           style que F-15 (kind 'f15'). F-15 intégrée prioritaire. Champs
 *           sexe + categorie_libelle_court déjà renvoyés par le vivier.
 *   v3.85 : FAIT FOI X-ORIGINE (Manu, 07/10/2026 — retour terrain M16
 *           Régionale, match du 10/10 joué à X). Le X revient à la compo
 *           dictée par Manu (sql/70, v3.22), écrasée au pt 225 par celle de
 *           SAR×MOM : 1-2-3, DEUX 2L sur les extérieurs (2LG/2LD), 9-10,
 *           centre 12 (CG), ailier 14 (AD), arrière 15. Volet base :
 *           sql/C17-a. Front : (1) TERRAIN_POS_X refaite sur ces 10 postes,
 *           2L écartés gauche/droite ; (2) D4 — en X la feuille est
 *           numérotée aux NUMÉROS DE MAILLOT (1 2 3 4 5 9 10 12 14 15 =
 *           poste.numero_xv) en Liste ET en Terrain, au lieu de la suite
 *           1..10 (décision A du pt 225, conservée pour tous les autres
 *           formats). Drapeau `numMaillot` dans COMPO_FORMATS. Remplaçants
 *           du X : numérotés à partir de 16 (plus grand numéro titulaire + 1,
 *           évite la collision 11..20 / 12-14-15 — décision mineure tracée).
 *           Formats XV, 13, 12, 9, 8, 7, 5 inchangés.
 * Version : 3.84 — Suivi : synchro VEO, correctifs « À qualifier » (6 oct. 2026)
 *   v3.84 : correctif L2 (écart à la FAIT FOI S1 / S5, constaté le 06/10 :
 *           4 doublons de points créés sur le match du 03/10). (1) Écran
 *           « ❓ À qualifier » : PLUS AUCUN bouton qui marque des points
 *           (essai, transformation / pénalité réussie, drop) — la feuille FFR
 *           reste la seule source des faits officiels. Il propose : relier le
 *           clip à un fait existant du même type (liste triée par écart de
 *           minute), pénalité / transformation ratée, pénaltouche, passer,
 *           ignorer. (2) « 🎥 VEO » : si les coups d'envoi changent, les
 *           rapprochements des faits officiels sont recalculés (ils
 *           dépendaient des anciens coups d'envoi ; un lien posé à la main
 *           est alors réévalué).
 * Version : 3.83 — Rapport : débrief vidéo, synchro VEO lot 3 (6 oct. 2026)
 *   v3.83 : FAIT FOI Conception-SYNCHRO-VEO-v1, lot L3 (S8). Rapport du match,
 *           section « 🎬 Débrief vidéo » : clips des coachs (repères VEO
 *           « perso ») dans l'ordre du match, chacun avec message clé, thème
 *           (observations à froid de la catégorie) et joueurs concernés
 *           (facultatif) ; ordre modifiable (↑ ↓), retrait, ajout en un clic
 *           de tout autre clip VEO importé. Stockage : rapports.donnees.veo.
 *           debrief = { items: [{ id, msg, th, j }], retires: [id] } (zéro
 *           DDL, fusion comme les notes à froid). « ▶ Lancer le débrief » :
 *           choix du dossier des clips SUR LE PC, lecture locale plein écran
 *           (aucune vidéo envoyée), titre / minute / message en surimpression,
 *           clavier ou télécommande (→ / PageDown suivant, ← / PageUp
 *           précédent, ↑ revoir, espace pause, M message, F plein écran,
 *           Échap quitter). Minutes du débrief : durées du chrono du match.
 * Version : 3.82 — Suivi : synchro VEO, lot 2 — import des clips (6 oct. 2026)
 *   v3.82 : FAIT FOI Conception-SYNCHRO-VEO-v1, lot L2 (S4, S5, S6) +
 *           avenant A1-A3 (gelé 06/10 17:21). « 🎥 Importer les clips VEO » :
 *           liste collée (« Copier en tant que chemin d'accès ») ou fichiers
 *           sélectionnés — seuls les NOMS sont lus (« NN HHMMSS_-_Libellé »).
 *           Repères dans rapports.donnees.veo.reperes (idempotent : repère =
 *           temps + libellé). Coups d'envoi : marqueurs « Début de mi-temps »
 *           s'ils sont fournis, sinon estimés depuis les faits officiels
 *           (essais / transformations / pénalités) → confirmés par l'entraîneur.
 *           Rapprochement (jamais de fait officiel créé) : Essai / Transfo /
 *           Pénalité / Drop → ligne existante du même type (±3') ; sinon « à
 *           qualifier ». Mêlée / Touche → ligne de conquête existante (±1' ou
 *           ±20 s de temps VEO) ; sinon « à compléter » (écran 1 repère = 1 à
 *           2 taps). Libellé inconnu = clip perso (débrief, lot 3). Relancé
 *           après chaque import FFR (ordre des imports indifférent).
 *           A1 : minute recalée sur les faits officiels rapprochés (ancres,
 *           interpolation) → arrêts de jeu absorbés. A2 : minute calculée
 *           depuis la vidéo = minute RÉVOLUE (convention FFR). « ▶ » aussi
 *           sur les lignes rapprochées (FFR, live) sans toucher la base.
 * Version : 3.81 — Suivi : synchro VEO, lot 1 (6 oct. 2026)
 *   v3.81 : FAIT FOI Conception-SYNCHRO-VEO-v1 (gelé par Manu le 06/10 à
 *           15:35), lot L1 (S2, S3, S7, S9). Barre « Saisie » : bouton
 *           « 🎥 VEO » → lien VEO du match + temps vidéo de chaque coup
 *           d'envoi (rapports.donnees.veo, zéro DDL). En mode ✍, champ
 *           « Temps VEO » (mm:ss) : période et minute cumulée calculées ;
 *           la saisie à la minute reste possible. Le temps est enregistré
 *           dans chronologie_suivi.timecode_video (p_timecode_video, RPC
 *           déployée, sondée 06/10). « ▶ mm:ss » dans l'historique (clic =
 *           ouvre le match VEO) et dans le déroulé du rapport ; lien
 *           « 🎥 Ouvrir la vidéo VEO » en tête du déroulé. Modifier :
 *           champ « Temps VEO » (conservé ou corrigé). Aucun temps déduit
 *           pour les actions existantes (S9).
 * Version : 3.80 — Suivi : rubrique « Jeu au pied » (6 oct. 2026)
 *   v3.80 : FAIT FOI Conception-JEU-AU-PIED-v1 (gelé par Manu le 06/10 à
 *           11:47). Requiert observables-match.json v1.3 (famille
 *           jeu_au_pied). Palette : bloc « 🦶 Jeu au pied » (M14 → seniors,
 *           masqué en école de rugby) : botteur Nous / Adversaire, 8
 *           contextes (box kick, dégagement, occupation, 50/22, pénaltouche,
 *           pression / à suivre, rasant / transversal, envoi / renvoi), puis
 *           l'issue détaillée (réussites par nature, moyen, ratés par nature)
 *           selon la grille du référentiel ; joueur facultatif côté nous.
 *           Remarque générale « jeu au pied » (rapports.donnees
 *           .remarque_jeu_pied). Rapport : section « 🦶 Jeu au pied »
 *           (par équipe : contexte × tentés / réussis % / moyens / ratés +
 *           natures ; botteurs). Modifier : groupe « Jeu au pied ».
 * Version : 3.79 — Import FFR : noms composés, contrôle en direct (4 oct. 2026)
 *   v3.79 : avenant « Import FFR — correctifs » (I1-A, I2-A, I3-A de Manu,
 *           04/10 20:07), constaté sur Régionale 2 - J1 (86 – 12) :
 *           (I1) nom composé : « M. MURAIL GIROLT » (FFR) rapproché de
 *                « Marvin MURAIL » (Hub) — même initiale, l'un des noms
 *                commence par l'autre, candidat UNIQUE ; alerte « rapproché ».
 *           (I2) contrôle recalculé à chaque modification de l'aperçu
 *                (équipe, case cochée) ; bouton Importer dès qu'il est bon.
 *           (I3) écart limité aux points adverses (feuille FFR incohérente :
 *                faits listés 14, score 12) : import autorisé si NOS points
 *                = notre côté du score, avec avertissement. Annulation des
 *                faits déjà saisis : toujours conditionnée à nos points exacts.
 * Version : 3.78 — Rapport : nom du PDF « Bilan <catégorie> - … » (4 oct. 2026)
 *   v3.78 : avenant « Nom du PDF » (N1-A, N2-A, N3-A de Manu, 04/10 19:11).
 *           Le nom proposé par « Imprimer / PDF » vient de document.title
 *           (« Compositions M14 · MOM Hub », figé dans compositions.html).
 *           Il est forcé le temps de l'impression puis restauré (même
 *           mécanique que seance-editor _imprimerVue) :
 *             match   → « Bilan M16 - SAR-MOM vs Compiègne - 2026-10-03 »
 *             tournoi → « Bilan M16 - <libellé du tournoi> - <date> »
 *           Catégorie = categories.code du match (SuiviRegl, préchargé) ;
 *           date = date_debut de l'évènement (AAAA-MM-JJ, heure locale).
 *           Titre de l'onglet (N3) : inchangé, tracé en dette.
 * Version : 3.77 — Suivi : en-avant et passe en avant comptés à part (4 oct. 2026)
 *   v3.77 : SUIVI-VEO avenant « En-avant » (décisions E1-B, E2-A, E3-A,
 *           E4-A de Manu, 04/10 18:53). Requiert observables-match.json
 *           v1.2.2 (famille faute_technique) ; C14-e reprend les lignes
 *           déjà saisies avec la pioche et retire ces 2 types de la pioche.
 *           Palette, Discipline → « ✋ En-avant / passe en avant » : équipe
 *           (Nous / Adversaire), type, joueur facultatif côté nous, minute
 *           chrono ou manuelle ; retour sur cet écran après saisie.
 *           Lignes 'obs-A-en-avant' / 'obs-A-passe-avant' (0 point).
 *           Rapport : section dédiée « ✋ En-avant / passe en avant »
 *           (type × équipe, total, par joueur, minutes) — hors « 🚩 Fautes ».
 *           Modifier : optgroup « En-avant / passe en avant ».
 * Version : 3.76 — Suivi : faute avec pioche par catégorie (4 oct. 2026)
 *   v3.76 : SUIVI-VEO avenant « Faute » (décisions F1-A, F2-A, F3, F4-A de
 *           Manu, 04/10 15:49). Requiert C14-d et supabase-client v1.87.
 *           Palette, Discipline → « 🚩 Faute » : équipe fautive (Nous /
 *           Adversaire), type tiré de la pioche de la catégorie (12 types
 *           amorcés), joueur facultatif côté nous (« — Équipe — »), minute
 *           chrono ou manuelle. Ligne : observable_id 'obs-A-faute-<id>'.
 *           « ⚙ Gérer la pioche » = même écran que les observables à froid
 *           (_ouvrirGestionFroid paramétré). Historique : « Faute — type ».
 *           Modifier : types de faute proposés, 0 point. Rapport : section
 *           « 🚩 Fautes » (type × équipe, total, par joueur). Import FFR non
 *           concerné (les fautes ne sont pas des faits officiels FFR).
 * Version : 3.75 — Import FFR : contrôle bloquant + lecture tolérante (4 oct. 2026)
 *   v3.75 : CORRECTIF INCIDENT RECETTE L6 (04/10, 13:5x). Sur un vrai collage
 *           depuis le navigateur, seuls les 3 cartons ont été lus (faits
 *           éclatés sur plusieurs lignes) et l'import a quand même annulé
 *           les 13 faits officiels déjà saisis (restaurés en base le 04/10,
 *           feu vert Manu). Corrections :
 *           (1) CONTRÔLE BLOQUANT — import et annulation (D6-A) possibles
 *               SEULEMENT si les points lus redonnent exactement le score
 *               final FFR ; sinon bouton absent + garde dans l'exécution +
 *               diagnostic du texte reçu (40 premières lignes).
 *           (2) Lecture tolérante — recollage des faits éclatés : nom +
 *               « (Type) » ou « Type » sur la ligne suivante, « (SORTANT) »
 *               seul, score « 3 / Mi-temps / 9 » sur trois lignes ; espaces
 *               insécables et tabulations normalisés.
 *           (3) Sans séparateur « Mi-temps » : période déduite de la minute.
 * Version : 3.74 — Rapport enrichi + import de la feuille FFR (4 oct. 2026)
 *   v3.74 : SUIVI-VEO lots L5 et L6 (FAIT FOI Conception-SUIVI-VEO-v1).
 *           Requiert C14-b (temps de jeu), C14-c (source 'ffr') et
 *           supabase-client v1.86 (marquerSourceFfr). Dégradation propre
 *           si absents (messages, rien de bloqué).
 *           L5 — Rapport de match : section Conquête détaillée (issue ×
 *                lanceur, taux gagnées par le lanceur) ; section Buteurs
 *                (transformations / pénalités réussies sur tentées, drops) ;
 *                Observations à froid + remarque conquête (rapports.donnees) ;
 *                Temps de jeu via la RPC C14-b (minute de match) avec
 *                alerte « tous les inscrits doivent entrer » si le
 *                règlement de la catégorie l'exige (M16) ; déroulé trié
 *                en ordre de jeu (période → minute).
 *           L6 — « 📥 Importer la feuille FFR » (barre Saisie) : copier-
 *                coller des onglets Résumé (+ Statistiques facultatif) de
 *                Mon Club House ; parse périodes / minutes / points /
 *                remplacements « ENTRANT (SORTANT) » / cartons ; équipe par
 *                rapprochement des noms (compo de match puis vivier) et
 *                contrôle par le score ; aperçu modifiable avec anomalies ;
 *                import = insertion, marquage 'ffr' (D5-A), puis annulation
 *                des faits officiels déjà saisis (D6-A), joueur d'un carton
 *                repris à ±2'. Essai de pénalité = essai + transformation
 *                sans joueur. Remplacements adverses ignorés.
 * Version : 3.73 — Suivi : observations à froid avec notes, remarque conquête (4 oct. 2026)
 *   v3.73 : SUIVI-VEO lot L3 (FAIT FOI Conception-SUIVI-VEO-v1, D1-A, D2-A).
 *           Requiert C14-a (table observables_froid + RPC) et
 *           supabase-client v1.85 (listerObservablesFroid /
 *           enregistrerObservableFroid).
 *           T9 — « Observations (à froid) » : liste de la CATÉGORIE du
 *                match (_categorieCourante), un tap ouvre une NOTE libre
 *                (✓ si déjà annotée) ; « ⚙ Gérer la liste » : ajouter,
 *                renommer, monter/descendre, retirer/réactiver (droits
 *                portés par la RPC). Plus d'attribution joueur ni de
 *                ligne obs-B-* ; les anciennes lignes restent lisibles.
 *                Repli : liste indisponible → anciens boutons Cat B.
 *           T10 — « 📝 Remarque générale conquête » sous la Conquête.
 *           Stockage des notes : rapports.donnees du match
 *           { notes_froid: {id: texte}, remarque_conquete: texte } —
 *           relecture + fusion + upsert en renvoyant le bilan courant.
 *           Affichage des notes dans le rapport = lot L5.
 * Version : 3.72 — Suivi : saisie en différé (VEO), minute cumulée, conquête (4 oct. 2026)
 *   v3.72 : SUIVI-VEO lot L2 (FAIT FOI Conception-SUIVI-VEO-v1, gelé 04/10).
 *           Référentiel data/observables-match.json v1.2 + reglement-
 *           exclusions.json v1.0 (lot L1). ZÉRO SQL : inserer_/annuler_
 *           observable_coach existants (sondes L0 du 04/10).
 *           T1 — bascule « ⏱ Minute du chrono » / « ✍ Minute manuelle »
 *                (SuiviSaisie). En manuel : champ minute + période
 *                (proposée d'après la minute et les durées, modifiable) ;
 *                la palette est visible QUEL QUE SOIT l'état du chrono
 *                (avant, entre périodes, après la fin). Défaut : manuel
 *                si aucune période ne tourne.
 *           T2 — minute CUMULÉE : décalage = somme des durées des
 *                périodes précédentes. Chrono (mode écoulé) : la 2ᵉ MT
 *                affiche 35:00, 36:12… Minute enregistrée = minute EN
 *                COURS (décalage + secondes/60 arrondi bas + 1 : 0:10 →
 *                1', aligné sur la feuille FFR). Matchs passés non migrés.
 *           T3 — « modifier » sur chaque ligne de l'historique : type,
 *                équipe, joueur(s), minute, période. Enregistrer =
 *                recréer la ligne PUIS annuler l'ancienne (trace
 *                conservée ; corriger_observable_coach absente en base).
 *           T4 — historique trié période → minute → horodatage (plus
 *                récent en tête) ; lignes annulées masquées par défaut.
 *           T5 — tentatives ratées (transfo / pénalité) : Nous (buteur)
 *                et Adverse, 0 point.
 *           T6 — carton blanc ; à un blanc / jaune, minute de RETOUR
 *                proposée = minute + durée de la catégorie (règlement),
 *                modifiable → ligne obs-A-retour-exclusion. 2ᵉ jaune du
 *                même joueur → proposé en rouge (confirmation).
 *           T7 — « Jeu collectif » → « Conquête » : choix de qui lance /
 *                introduit (equipe_concernee, sans joueur) puis l'issue.
 *                Repli legacy si le référentiel n'a pas la famille.
 *           T11 — catégorie du match = _categorieCourante() → code via
 *                getCategories() (règlement). Observations Cat B
 *                inchangées (notes à froid = lot L3).
 *           Rapport : familles score_rate → Score, conquête → section
 *           « Conquête » (ex « Jeu collectif »), retour d'exclusion →
 *           Discipline. Lecture des anciens identifiants intacte.
 * Version : 3.71 — Fix : suggestions de poste absentes au premier chargement (28 sept. 2026)
 *   v3.71 : FIX SUGGESTION-POSTE. Recette terrain J7 : tous les joueurs du
 *           vivier sans _postes. Cause : init() exécute Promise.all([
 *           loadEvenements(), loadVivier(), loadPostes()]) → en mode U-N3,
 *           loadVivier lit State.evenementEquipeContext AVANT qu'il soit posé
 *           → categorieId null → enrichirPostesVivier sautait en silence.
 *           Correctif : si la catégorie manque, loadVivier la relit via
 *           getEvenementEquipeContext pour le seul enrichissement. Mode
 *           legacy (_catActive) non concerné. Ordre du boot inchangé.
 *   v3.70 : SUGGESTION-POSTE, sens JOUEUR → POSTE. Clic sur un joueur du
 *           panneau Effectif (openPickerForJoueur) : les postes libres
 *           déclarés sur sa fiche (j._postes, même enrichissement et même
 *           correspondance codesLegacyDuPoste que v3.69) passent en tête
 *           sous « Postes du joueur », puis « Autres postes ». Joueur sans
 *           poste connu → rendu identique à v3.69. Item poste inchangé.
 *   v3.69 : SUGGESTION-POSTE. Au clic sur un poste titulaire vacant, le
 *           popover affiche d'abord « Suggérés — <poste> » : les joueurs du
 *           vivier dont la fiche déclare ce poste (personnes.postes_uuids),
 *           puis les remplaçants (inchangé), puis « Autres joueurs ». Aucun
 *           joueur n'est masqué ; sans joueur apte, rendu identique à v3.68.
 *           Données : postes_uuids stocke les codes legacy « pst-0NN »
 *           (= postes.uuid_legacy, vérifié base 28/09). Le vivier compo n'en
 *           dispose pas → enrichissement NON BLOQUANT dans loadVivier (2
 *           modes) via SupabaseHub.getJoueursCategorie(catégorie) (RPC
 *           get_joueurs_categorie, EXECUTE authenticated) → j._postes.
 *           Joueurs hors catégorie : pas de postes connus → jamais suggérés.
 *           Postes sans uuid_legacy (variantes « unifiées ») rattachés par
 *           famille de codes : 2LU→2LG/2LD, 3LU→3LG/3LD/N8, AIU→AG/AD,
 *           CTU→CG/CD ; J1..J5 : pas de suggestion. Search + clic inchangés.
 *   v3.63 : Boot : deep-link ?vue=rapport (onglet Rapport via la vignette de la fiche évènement) (4 juin 2026)
 *   v3.68 : COMPO-RATTACHEMENT-CATEGORIE — l'ANCRE du mode legacy passe
 *           de l'ÉQUIPE à la CATÉGORIE (dernier volet de la migration
 *           équipe→catégorie, patron Option B des pts 169/171/181/186).
 *           Les 3 consommateurs legacy lisent _catActive() (=
 *           State.perimetreCat.active, D1) : évènements via
 *           getEvenementsAVenir(null, 60, catId) (filtre RPC natif pt 169),
 *           listing compos via listCompositionsByCategorie (wrapper v1.78),
 *           vivier via getVivierCompoCategorie (RPC pt 186). Corrige H1
 *           (érosion sondée 09/07 : 5 compos actives sur évènements
 *           equipe_id NULL invisibles du tableau de bord ; évènements
 *           rattachés-catégorie absents de la liste — la RPC n'a pas d'OR
 *           de transition). Sélecteur d'équipe inline neutralisé par
 *           early-return, code + localStorage conservés inertes pour
 *           réversibilité (D2, patron pt 181). Résolution boot des équipes
 *           conservée (réversibilité). Mode U-N3 (?evenement_equipe=) et
 *           équipes ENGAGÉES strictement intacts. ZÉRO SQL. node --check OK.
 *   v3.67 : FIX COMPO-MATCH-LIBRE-IDEMPOTENCE (pt 179). Le « + » (compo de
 *           match libre, matchId=null) sautait la garde idempotente — réservée
 *           au cas matchId fourni — et tentait un 2e INSERT sur le même triplet
 *           (compo_base_origine_id, evenement_id=racine, cote) → violation de
 *           idx_compositions_active_match_per_base_cote (« duplicate key »).
 *           Correctif : cibleEvenementId calculé AVANT la garde, garde étendue
 *           à cette cible (couvre match ET libre) + filtre compo_base_origine_id
 *           aligné sur l'index. Le « + » rouvre l'existante au lieu de la
 *           recréer. Cas U-N3 (onglets match) inchangé. ADDITIF (difflib +14/−5,
 *           retraits 1:1 dont déplacement de la déclaration cibleEvenementId).
 *   v3.66 : VOIE 2 (lots 5/6) — validation via RPC valider_composition
 *           (capability valider_compo, remplace l'UPDATE direct validateCompo)
 *           + masquage fail-safe du bouton « Valider » par puisJeFaire.
 *           Dé-validation inchangée (unvalidateCompo). ADDITIF.
 *   v3.65 : UX-SUIVI-TERRAIN-IMMERSIF — mode plein écran pour TOUS les onglets.
 *           bindFullscreen() : bouton « ⛶ Plein écran » (barre view-tabs,
 *           hors comptage) → body.editor-immersif (CSS masque topbar/parcours/
 *           onglets compos/effectif, #editor-area pleine largeur, view-tabs
 *           conservée). Sortie : ✕ flottant, toggle, ou Échap. Front pur.
 *   v3.64 : Terrain — libellé des pastilles passe au PRÉNOM (nomTerrain),
 *           désambiguïsé par l'initiale du nom si doublon de prénom dans
 *           la compo. Réservé au terrain ; l'export réseaux garde X.NOM
 *           (nomJoueurCompact inchangé). Décision Manu (option b, pt 75).
 *   v3.63 : DEEP-LINK ?vue=rapport. Le boot captait terrain/suivi/reseaux
 *           mais PAS rapport → un lien ...&vue=rapport ouvrait l'onglet Liste.
 *           Ajout du cas 'rapport' (miroir exact de 'suivi', tabs[3], ordre
 *           Liste/Terrain/Suivi/Rapport). Consommé par la vignette « Rapports »
 *           de la fiche évènement (evenements-browser ouvrir-vue-rapport).
 *           Ajout pur : 1 branche else-if au boot, aucun chemin existant touché.
 * Version : 3.62 — Export réseaux v2 : enrichit le payload (code poste + staff encadrants) (4 juin 2026)
 *   v3.62 : EXPORT RÉSEAUX v2. _collecterDonneesExport devient async et
 *           enrichit le payload pour CompoExport : (a) `code` (code poste)
 *           par titulaire → placement sur la vue terrain de l'export paysage
 *           (mêmes coords que la vue Terrain de l'app) ; (b) `staff` =
 *           encadrants de l'évènement via getEvenementWithEncadrants (décision
 *           Manu : pas de staff propre à la compo en base ; dégradation
 *           honnête si pas de RPC/erreur → staff vide). bindExportImage
 *           consomme désormais la Promise (.then). Photos NON incluses
 *           (dette EXPORT-PHOTOS-JOUEURS : aucune source en base + droit
 *           image réseaux non exploité sur mineurs). node --check OK.
 *   v3.61 : MIGRATION des liens partageables depuis la vignette
 *           « Suivi de la rencontre » (evenements-browser.js) vers l'onglet
 *           Suivi de l'éditeur. Motivation : la vignette était le SEUL
 *           générateur de lien du Hub ; tant qu'elle l'était, elle ne
 *           pouvait pas disparaître (dette SUIVI-LIEN-COACH-MIGRATION,
 *           passation pt 56). Direction Manu (pt 56) : 1 bouton « Suivez le
 *           match en live » par match → liens dans l'écran de suivi →
 *           vignette supprimée (geste fait dans evenements-browser v1.60).
 *           CONTRAT RPC (lu à la source, supabase-client v1.46, l.3938) :
 *           genererLienEphemere(evenementUuid, role, creePar) avec
 *           role ∈ {'saisie','spectateur'} (CHECK lien_suivi_role_check).
 *           ÉCART HYPOTHÈSE↔FAIT (DS-1) : la passation §3 annonçait
 *           role='coach' — le fait tranche, c'est 'saisie' (défaut RPC).
 *           Nouveau bloc UI : encart <details class="view-suivi__liens">
 *           REPLIÉ par défaut, posé juste sous le bandeau (placement C
 *           validé Manu sur maquette : présent mais n'encombre pas la
 *           saisie live ; le chrono reste roi). Trois états bénévole
 *           (compo pas prête / générer / lien actif) RÉPLIQUÉS fidèlement
 *           de renderSuiviRencontreBloc ; lien spectateur RÉPLIQUÉ de
 *           renderSpectateurAcces — dépendance préservée : spectateur
 *           visible UNIQUEMENT après génération du lien bénévole.
 *           PERSISTANCE : lien 'saisie' relu au montage via
 *           SupabaseHub.getLienSaisieActif (état 3 persistant entre
 *           visites) ; spectateur borné session (aucune RPC de relecture
 *           spectateur — honnête, calque vignette). evenement_id = l'UUID
 *           du MATCH (compo.evenement_id, option α v3.12) — argument exact
 *           de genererLienEphemere. Helper SuiviLiens isolé (IIFE-local),
 *           additif : aucune logique de saisie live (chrono/score/palette)
 *           touchée. CSS dans compositions.html (thème sombre scopé
 *           .view-suivi ; .view-suivi__liens masqué @media print — filet
 *           de sécurité Ctrl+P, le Suivi n'a pas d'export PDF dédié).
 *           Module bénévole suivi.html/suivi-app.js INTANGIBLE (on émet
 *           seulement le lien qu'il consomme).
 *   v3.60 : Au boot, après loadComposForCurrentEvent(), si ?match=<id>
 *           est présent on sélectionne la compo de match dont
 *           evenement_id===<id> (selectCompo, option α v3.12) puis on
 *           recharge ses joueurs. La branche ?vue= gagne le cas 'suivi'
 *           (State.viewMode='suivi' + onglet tabs[2] actif — mécanique
 *           déjà supportée par setMode/bindViewTabs, ordre d'onglets
 *           Liste/Terrain/Suivi/Rapport). Cibles 'match'/'vue=suivi'
 *           ABSENTES = chemins v3.59 byte-identiques (additif pur).
 *           Au passage : log de boot figé à 'v3.50' corrigé en 'v3.60'.
 * Version : 3.59 — Fix : queue des rapports de match invisible (SuiviObs.charger avalait les callbacks) (3 juin 2026)
 *   v3.59 : FIX la queue des rapports de match (v3.58) ne s'affichait
 *           pas. Cause : SuiviObs.charger ignorait le callback si un
 *           chargement était déjà en cours (if enCours return), or le
 *           rapport tournoi appelle charger plusieurs fois (tournoi +
 *           chaque phase + queue matchs) → le cb de la queue était jeté.
 *           Correctif racine : charger EMPILE les callbacks en attente
 *           (_cbQueue) et les vide tous à la fin du fetch. Bénéficie à
 *           tout le module ; comportement inchangé pour un appel unique.
 * Version : 3.58 — Rapport tournoi : queue des rapports de match (un par page) (3 juin 2026)
 *   v3.58 : En queue du rapport TOURNOI, tous les rapports de match de
 *           l'équipe sont enchaînés (idée Manu), un par page à l'export.
 *           Le rendu d'un rapport de match est FACTORISÉ dans
 *           _rendreRapportMatchDans(element, lignes, nomNous, nomAdv,
 *           suffix) : le chemin match historique (_peindreRapport) en est
 *           devenu un wrapper (suffix='' → ids 'rapport-subs/-fil/
 *           -tdj-detail' INCHANGÉS ; équivalence nomAdv = SuiviChrono.nomAdv
 *           prouvée). _peindreSubsRapport/_peindreFilRapport gagnent un
 *           cibleId optionnel (+ nomAdv pour le fil) → réutilisables en
 *           série sans collision d'ids. Chaque match de la queue : suffix
 *           '-mN'. Dégradation honnête (match sans suivi → vide standard).
 *           _calculerScore/_familleDeObs/renderEditorRapport/
 *           _appliquerEtatRapportSaisi/_syncBilanLecture INTACTS.
 * Version : 3.57 — Rapport de MATCH : avis du coach en bas, statut compact, page unique (3 juin 2026)
 *   v3.57 : Refonte présentation du RAPPORT DE MATCH (retours Manu ;
 *           première modification de ce chemin depuis pt 53, assumée).
 *           (2) « Bilan de l'éducateur (à froid) » → « Avis du coach »,
 *           bloc déplacé EN BAS (après le déduit). (3) Statut en BADGE
 *           compact dans l'en-tête (plus de pleine ligne). (1) Compactage
 *           + page-break pour viser une page à l'impression (sans garantie
 *           absolue : un match très fourni peut déborder — honnêteté).
 *           Seules renderEditorRapport et _appliquerEtatRapportSaisi
 *           changent ; déduit du match (_peindreRapport/_calculerScore/…)
 *           prouvé byte-identique. Câblage par ID, ordre DOM indifférent.
 * Version : 3.56 — Rapports phase/tournoi : hero éditable, actions restylées, export page/niveau (3 juin 2026)
 *   v3.56 : Refonte présentation (retours Manu). (1) HERO ÉDITABLE en
 *           place : rang + nb d'équipes saisis directement dans le bandeau
 *           (champs intégrés) ; rendu propre à l'impression (champs →
 *           texte ordinal via @media print). La section « Classement
 *           final » du bas est supprimée (plus de double saisie). (2) 2e
 *           bandeau « actions marquantes » déplacé AU-DESSUS de l'avis du
 *           coach, dans une zone dédiée (-actions), style hero sombre.
 *           (3) Intro verbeuse supprimée. (4) EXPORT page par page :
 *           saut de page par niveau à l'impression (CSS @media print).
 *           Le rang/nb_equipes vit dans donnees jsonb (inchangé) ; save
 *           lit les champs du hero (mêmes ids prefixe-rang/-nbeq). Chemin
 *           match (v3.51) INTACT. Enchaînement des rapports de match en
 *           queue : étape suivante (sonde _peindreRapport requise).
 * Version : 3.55 — Rapports phase/tournoi : 2e bandeau actions + éditeur contextuel + fix UUID essai (3 juin 2026)
 *   v3.55 : (1) FIX données — l'UUID de l'essai est 'obs-A-essai' (pas
 *           'obs-A-es' ; sonde référentiel pt 55). Le comptage des essais
 *           et le top marqueur étaient muets ; corrigés. (2) 2e BANDEAU
 *           « actions marquantes » sous le hero : mêlées et touches
 *           gagnées/perdues + %% de réussite (UUID distincts du référentiel :
 *           obs-A-melee-gagnee/-perdue, obs-A-touche-gagnee/-perdue),
 *           cartons, + top scoreurs/marqueurs (déplacés ici). (3) Éditeur
 *           CONTEXTUEL : le détail classement + l'aiguillage ne s'affichent
 *           qu'au niveau PHASE (décision Manu) ; au niveau TOURNOI, seul le
 *           rang du hero (l'aiguillage décrit le parcours ENTRE phases).
 *           Cache _niveauType. Temps de jeu EXCLU (donnée non fiable, dette
 *           SUIVI-COACH-7). Ajout _conquHTML. Dégradation honnête. Chemin
 *           match (v3.51) INTACT.
 * Version : 3.54 — Rapports phase/tournoi : HERO classement final + Avis du coach (3 juin 2026)
 *   v3.54 : HERO de niveau (pt 55, demande Manu). Le bandeau synthèse
 *           clair (v3.53) devient un HERO punchy (esprit SAR×MOM, charte
 *           MOM sombre) en TÊTE de chaque niveau : classement final en
 *           grand « Xe / N » (SAISI : 2 champs rang + nb_equipes ajoutés à
 *           l'éditeur, stockés dans donnees jsonb — AUCUN DDL), ligne
 *           joués/V/N/D + cartes essais/points/diff/cartons (DÉDUIT).
 *           « Bilan de l'éducateur » → « Avis du coach » (niveau
 *           phase/tournoi UNIQUEMENT ; le rapport de match garde son
 *           libellé). Recomposition hero via caches _deduitCache/_rangCache
 *           + _repeindreHero (ordre async getRapportMatch/_deduitAgrege
 *           indifférent). Ajouts : _heroHTML, _repeindreHero, champs
 *           rang/nb_equipes (_editeurStructureHTML + _lireStructureDepuisDOM).
 *           Tops + détail par match conservés sous le hero. Dégradation
 *           honnête. Chemin match (v3.51) INTACT.
 * Version : 3.53 — Rapports phase/tournoi : bandeau synthèse + V/N/D + tops joueurs (3 juin 2026)
 *   v3.53 : DÉDUIT enrichi (pt 55). Le déduit de phase/tournoi gagne un
 *           BANDEAU DE SYNTHÈSE condensé (essais pour/contre, points
 *           pour/contre, différence, cartons), un bilan V/N/D déduit du
 *           score (mention honnête « N matchs suivis »), et TOP SCOREURS /
 *           TOP MARQUEURS (agrégats par joueur_uuid : points via
 *           valeur_points, essais via obs-A-es ; noms résolus en lot par
 *           SupabaseHub._resolveNoms, RGPD-safe, repli #id). Une seule
 *           passe de lecture par match (_deduitAgrege enrichi). Dégradation
 *           HONNÊTE partout : un chiffre n'apparaît que s'il a une base
 *           réelle ; niveau sans suivi → « pas encore de données ». Ajouts
 *           ADDITIFS : _peindreTopsJoueurs ; _deduitAgrege et
 *           _peindreDeduitNiveau réécrits (mêmes signatures). Chemin match
 *           (rapport de match v3.51) INTACT.
 * Version : 3.52 — Rapports de PHASE & TOURNOI (vues dérivées) (3 juin 2026)
 *   v3.52 : RAPPORTS PHASE & TOURNOI (pt 55). L'onglet « Rapport »
 *           devient contextuel (décision Manu, option 2) : sur une compo
 *           de MATCH → rapport de match (chemin v3.51 INTACT) ; sur une
 *           compo de BASE → rapports de TOURNOI (racine) + PHASE(s) de
 *           l'équipe, empilés. Phase et tournoi sont des evenements à
 *           UUID propre (sondes pt 55) → mêmes RPC rapports sur leur UUID
 *           (aucune table neuve). SAISI v1 complète : bilan + classement
 *           ordonné + aiguillage descriptif (jsonb donnees, C13-b /
 *           supabase v1.46). DÉDUIT agrégé : scores des matchs du niveau
 *           (getChronologieRencontreCoach par match), dégradation honnête
 *           (match sans suivi = « non renseigné », jamais un faux 0).
 *           Nouveaux : renderRapportNiveauxSuperieurs + helpers
 *           _phasesDeLequipe / _deduitAgrege / _brancherSaisiNiveau /
 *           _editeurStructureHTML / _lireStructureDepuisDOM. La branche
 *           inerte de renderEditorRapport (compo non-match) aiguille
 *           désormais vers ce rendu. Chemin match byte-identique.
 * Version : 3.51 — Rapport de match : stockage du SAISI (bilan + statut Finaliser/Rouvrir) (3 juin 2026)
 *   v3.51 : pt 54. 2e TEMPS du rapport = le SAISI (verdict éducateur),
 *           backend C13-a (table rapports + RPC). Bloc « rapport__saisi »
 *           inséré EN HAUT (décision Manu : le verdict d'abord, le déduit
 *           en appui dessous) entre le bandeau et le corps déduit :
 *           textarea bilan + boutons Enregistrer / Finaliser / Rouvrir +
 *           pastille de statut DYNAMIQUE (provisoire/finalisé). Le statut
 *           est une MENTION, jamais un cadenas (pt 52) : le bilan reste
 *           éditable et le rapport imprimable quel que soit le statut.
 *           Boot : getRapportMatch charge bilan+statut ; handlers via
 *           upsertRapportMatch / finaliserRapport / rouvrirRapport (v1.45).
 *           Finaliser enregistre d'abord la frappe courante. Rendu lecture
 *           du bilan (rapport__bilan-lu) pour l'impression (@media print
 *           masque le textarea + les boutons). Le DÉDUIT (renderEditorRapport
 *           corps / _peindreRapport / fil / subs) est INCHANGÉ. CSS ajouté
 *           dans compositions.html (rapport__saisi, badge-statut, print).
 *           node --check OK.
 * Version : 3.50 — Rapport de match : cadre charte (clair) + bouton Imprimer/PDF (3 juin 2026)
 *   v3.50 : pt 53. (1) CADRE CHARTE sur le rapport — variante CLAIRE
 *           (fond blanc gardé pour l'impression) : bordure colorée + filet
 *           sous le bandeau selon l'habillage (MOM vert + doré / entente
 *           marine + bleu ciel), couleurs reprises de .view-suivi--*, scopé
 *           .view-rapport--* (le Suivi sombre n'est PAS touché). Toggle
 *           MOM/entente déjà présent. (2) BOUTON « Imprimer / PDF » dans le
 *           rapport → window.print() ; classe body.printing-rapport + @media
 *           print ne gardent QUE le rapport (sidebar/onglets/topbar ET les
 *           boutons d'export masqués — demande Manu) ; le panneau temps de
 *           jeu (<details>) est déplié via JS (attribut open) avant
 *           impression puis restauré. Aucun PNG (impression PDF suffit,
 *           décision Manu). CSS ajouté dans compositions.html
 *           (view-rapport--*, rapport__actions, @media print).
 *           node --check OK.
 * Version : 3.49 — Rapport de match : fil chronologique du match (déroulé) (3 juin 2026)
 *   v3.49 : pt 53. Ajout du FIL CHRONOLOGIQUE au rapport de match
 *           (manque révélé par le rapport SAR×MOM de référence : le récap
 *           par famille donne le « combien », le fil donne le « comment »).
 *           _peindreFilRapport : toutes les actions effectives, groupées
 *           par période (_libellePeriode), ordonnées par HORODATAGE (base
 *           de temps fiable). Par ligne : minute (affichée seulement si
 *           > 0 — 0 = chrono non lancé sur nos données → omise, jamais un
 *           faux « 0' »), action (libellé + icône via SuiviObs.libelle),
 *           acteur (joueur via _resolveNoms / substitution sortant→entrant
 *           / nom adversaire / vide si fait d'équipe), points (+N si > 0).
 *           Noms résolus via _resolveNoms (repli #id). Inséré entre les
 *           substitutions et le panneau temps de jeu. Lecture pure, zéro
 *           écriture. + CSS .rapport-fil* dans compositions.html.
 *           node --check OK.
 * Version : 3.48 — Rapport de match : noms des substitutions via get_noms_personnes (3 juin 2026)
 *   v3.48 : pt 53 (fix recette). Les substitutions du rapport affichaient
 *           « #87dd → #6366 » au lieu des noms : la résolution passait par
 *           getCompoReduiteRencontreCoach, dont la RPC coach
 *           (get_compo_reduite_rencontre_coach) N'EXISTE PAS en base
 *           (seule get_compo_reduite_rencontre, voie jeton, est déployée —
 *           pan « coach » jamais déployé, leçon pt 47-48). _peindreSubsRapport
 *           résout désormais les noms via SupabaseHub._resolveNoms (RPC en
 *           lot get_noms_personnes, gardée admin|coach, déployée, RGPD-safe) :
 *           Map uuid→{nom,prenom}, composition « Prénom NOM », repli #id court
 *           si non résolu (honnêteté). Couvre titulaires ET remplaçants
 *           (résolution par UUID). Seul _peindreSubsRapport change ;
 *           renderEditorRapport / _peindreRapport / _familleDeObs inchangés.
 *           node --check OK.
 * Version : 3.47 — Rapport de match v1 (socle, lecture seule du déduit) (3 juin 2026)
 *   v3.47 : pt 53. RAPPORT DE MATCH v1. 4e onglet « Rapport » à côté de
 *           Suivi (compositions.html). renderEditorRapport (ajout pur,
 *           calqué sur renderEditorSuivi) : LECTURE SEULE du déduit, sur
 *           feuille de match uniquement (base → message inerte). Lit la
 *           chronologie via SupabaseHub.getChronologieRencontreCoach
 *           (C12-k) ET le référentiel (SuiviObs.charger), agrège 100 %
 *           côté front : score (réutilise _calculerScore, SUM par camp
 *           hors annulées), récap par famille (Score/Discipline/Jeu
 *           collectif, mapping observable_id→famille via _familleDeObs
 *           dérivé de SuiviObs.catA), substitutions nominatives
 *           (sortant→entrant, noms via getCompoReduiteRencontreCoach +
 *           libelleJoueurSuivi, repli #id court — jamais de faux nom),
 *           panneau temps de jeu REPLIÉ avec libellé d'incertitude
 *           permanent (minute_match peu fiable → dégradation honnête,
 *           SUIVI-COACH-7). AUCUNE écriture (stockage du saisi reporté
 *           au 2e temps). bindViewTabs câble tabs[3] ; renderEditorArea
 *           aiguille viewMode==='rapport'. Chemins Liste/Terrain/Suivi
 *           inchangés. node --check OK.
 * Version : 3.46 — Suivi live : L5 observations Cat B + fix libellés historique (2 juin 2026)
 *   v3.46 : L5. (1) Section repliable « Observations » (Cat B, en retrait,
 *           D8) en bas de palette : observations qualitatives par joueur,
 *           sans points ; liste selon tranche d'âge déduite du nom d'équipe
 *           (SuiviObs.observablesB ; repli M-14_F-15) ; saisie via attribution
 *           joueur, categorieObs='B', observable_id = slug (_slugObsB).
 *           (2) FIX régression d'affichage : l'historique montrait les
 *           identifiants bruts (obs-A-…) quand le référentiel n'était pas
 *           encore chargé au 1er rendu. _peindreHistorique charge désormais
 *           SuiviObs si besoin puis re-peint. SuiviObs.libelle résout aussi
 *           les libellés Cat B. Référentiel fetché (admin = OBSERVABLES-ADMIN
 *           futur). node --check OK.
 * Version : 3.45 — Suivi live : substitution filtrée (vrais entrants/sortants) (2 juin 2026)
 *   v3.45 : #3 version simple (retour terrain Manu). La substitution filtre
 *           désormais les listes : « qui sort ? » = joueurs sur le terrain,
 *           « qui entre ? » = joueurs au banc. _etatTerrain() reconstitue
 *           l'état à l'instant T depuis l'effectif (titulaires/remplaçants)
 *           + les substitutions non annulées (ordre chrono). Lignes mémo
 *           dans SuiviChrono.lignes (pas d'appel réseau au clic). Blessures/
 *           cartons NON pris en compte (raffinement futur). node --check OK.
 * Version : 3.44 — Vue Terrain : cadre charte réseaux (bandeau + liseré, toggle partagé) (2 juin 2026)
 *   v3.44 : Le cadre « réseaux sociaux » (bandeau logo+nom + liseré +
 *           toggle MOM/entente) est désormais aussi sur l'onglet TERRAIN
 *           (retour terrain Manu). Toggle PARTAGÉ avec Suivi via
 *           SuiviHabillage. Bandeau factorisé : helpers _bandeauHTML /
 *           _bindHabillageToggle / _habillageCourant / _logoHabillage,
 *           réutilisés par renderEditorSuivi et renderEditorTerrain (zéro
 *           duplication). Logo selon habillage. node --check OK.
 * Version : 3.43 — Suivi live : fix logo du bandeau selon l'habillage (2 juin 2026)
 *   v3.43 : FIX (retour terrain Manu). Le logo du bandeau suivait toujours
 *           MOM (logo-m2m.png en dur). Désormais selon l'habillage :
 *           assets/ecusson-mom.png (mom) / assets/logo-entente.png (entente),
 *           chemins repris de _collecterDonneesExport. node --check OK.
 * Version : 3.42 — Suivi live : score en 3 colonnes + palette score Nous/centre/Adverse (2 juin 2026)
 *   v3.42 : Lisibilité (retour terrain Manu). (1) Bloc SCORE en 3 colonnes :
 *           notre équipe + son score à gauche, « — » au centre, adverse +
 *           son score à droite (nom en haut, gros score dessous). (2) Lignes
 *           de la palette SCORE : bouton Nous à gauche, libellé centré,
 *           bouton Adverse à droite (familles mouvement/discipline/jeu
 *           collectif inchangées). Purement présentation. node --check OK.
 * Version : 3.41 — Suivi live : cadre charte réseaux (bandeau + liseré, MOM/entente) (2 juin 2026)
 *   v3.41 : CADRE rappel charte « réseaux sociaux » (retour terrain Manu).
 *           Bandeau en haut (logo + nom d'équipe + sous-titre + filet doré)
 *           + liseré autour de .view-suivi. Toggle MOM / entente
 *           (SuiviHabillage, runtime, défaut mom) qui ne change QUE le
 *           cadre — l'intérieur sombre est inchangé. Couleurs reprises de
 *           compo-export.js (mom : vert bouteille + or ; entente : bleu
 *           marine + bleu ciel). node --check OK.
 * Version : 3.40 — Suivi live : thème « tableau de stade » sur tout l'onglet (2 juin 2026)
 *   v3.40 : DESIGN étendu (retour terrain Manu). Le thème sombre tableau
 *           de stade s'applique désormais à TOUTE la feuille de suivi
 *           (score, chrono à tous états dès avant le coup d'envoi, palette
 *           score/mouvement/discipline/jeu collectif, attribution,
 *           historique), scopé .view-suivi (Liste/Terrain restent clairs).
 *           Purement CSS ; la classe conditionnelle suivi-chrono--stade de
 *           v3.39 est retirée (plus nécessaire). node --check OK.
 * Version : 3.39 — Suivi live : design « tableau de stade » du chrono (2 juin 2026)
 *   v3.39 : DESIGN chrono pro (direction A, retour terrain Manu). Le bloc
 *           chrono en état EN COURS / PAUSE adopte un look tableau de stade :
 *           fond sombre (#14181c), chiffres ambre lumineux fluides
 *           (clamp 64→104px, responsive mobile), halo, contrôles adaptés
 *           au fond sombre. Classe modificatrice suivi-chrono--stade
 *           posée/retirée dans _peindreChrono (états config/armé/terminé
 *           gardent le style sobre). Aucune logique touchée. node --check OK.
 * Version : 3.38 — Affichage équipe : nom_officiel prioritaire (1 juin 2026)
 *   v3.38 : NOM D'ÉQUIPE. En-tête (eqLabel) + score du suivi (_nomNotreEquipe)
 *           affichent désormais nom_officiel || libelle_court || code (au
 *           lieu de libelle_court d'abord). Corrige « M14 » → « SAR/MOM-M14-1 »
 *           et le cas libelle_court NULL (équipes E2/E3). Aligne les deux
 *           endroits sur le même ordre (cohérent avec wrapper v1.39).
 * Version : 3.37 — Suivi live : temps additionnel + vrais noms d'équipes (1 juin 2026)
 *   v3.37 : Améliorations terrain. (1) TEMPS ADDITIONNEL : au-delà de la
 *           durée réglementaire, le chrono continue et affiche le
 *           dépassement « 30:00 +2:15 » (ou « 00:00 +2:15 » en rebours).
 *           _tempsAffiche {principal, additionnel}. (2) NOMS D'ÉQUIPES :
 *           score « MOM/ADV » remplacé par les vrais noms (notre équipe via
 *           evenementEquipeContext, adversaire via matchsDeLequipe) — MOM
 *           était faux pour une entente SAR/ASCS. _nomNotreEquipe /
 *           _nomAdversaireCourt. node --check OK.
 * Version : 3.36 — Suivi live : discipline + jeu collectif (L3d) (1 juin 2026)
 *   v3.36 : L3d. Sections « Discipline » (cartons jaune/rouge,
 *           avertissement → attribution nominative comme un score Nous)
 *           et « Jeu collectif » (mêlées/touches gagnées/perdues → fait
 *           d'équipe, equipe=notre, sans joueur, 1 clic). 0 point (hors
 *           score, dans l'historique). Palette Cat A désormais complète.
 *           Motif optionnel des cartons = dette légère (non implémenté).
 * Version : 3.35 — Suivi live : substitution + blessure (L3c) (1 juin 2026)
 *   v3.35 : L3c. Section « Mouvement » dans la palette. Substitution :
 *           double sélection « qui sort ? » → « qui entre ? » (tout
 *           l'effectif), enregistrée avec joueurUuid=sortant +
 *           joueurUuidEntrant=entrant (consomme C12-m via wrapper v1.44).
 *           Blessure : attribution simple + flag estBlessure. 0 point
 *           (hors score). _ouvrirSubstitution ; _ouvrirAttribution gagne
 *           opts.estBlessure + valeurPoints sécurisé. node --check OK.
 * Version : 3.34 — Suivi live : historique replacé sous le chrono (1 juin 2026)
 *   v3.34 : ORDRE de l'écran suivi : score → chrono → palette →
 *           historique (le chrono, info de pilotage, juste sous le score ;
 *           l'historique, consultatif, en bas). Retour terrain Manu.
 * Version : 3.33 — Suivi live : historique annulable (L4) (1 juin 2026)
 *   v3.33 : L4. Historique des actions sous le score (anti-chrono, récent
 *           en haut) : minute · action · joueur/camp, bouton « annuler »
 *           par ligne active (annulerObservableCoach C12-t → annule=TRUE,
 *           jamais DELETE) ; lignes annulées barrées (badge « annulée »).
 *           Libellé via SuiviObs.libelle (uuid→libelle_court). Score +
 *           historique rafraîchis ensemble (_rafraichirScoreEtHistorique,
 *           lecture inclureAnnulees=true). Bouton liste joueurs renommé
 *           « ↩ Retour » (vs annulation d'action). node --check OK.
 * Version : 3.32 — Suivi live : attribution nominative côté Nous (L3b) (1 juin 2026)
 *   v3.32 : L3b. Boutons « Nous » de la palette score ouvrent la liste
 *           d'attribution (effectif compo trié titulaires 1→15 puis
 *           remplaçants ; nom en avant + numéro en pastille). Tap joueur
 *           → insererObservableCoach (equipe notre, joueurUuid=cj.joueur_id,
 *           minute du chrono) → score rafraîchi, retour palette. Effectif
 *           résolu via getJoueurVivier (cj.personnes bloqué par RLS).
 *           _effectifPourSaisie / _ouvrirAttribution. node --check OK.
 * Version : 3.31 — Suivi live : palette Cat A + saisie score adverse (L3a) (1 juin 2026)
 *   v3.31 : L3a. Référentiel observables FETCHÉ une fois depuis
 *           data/observables-match.json (objet SuiviObs ; cible
 *           OBSERVABLES-ADMIN = éditable admin plus tard). Palette score
 *           sous le chrono (période en cours) : essai/transfo/pénalité/
 *           drop, 2 boutons Nous (inerte L3a) / Adverse (actif). Boutons
 *           Adverse → insererObservableCoach (equipe adverse, sans joueur,
 *           minute du chrono) → score rafraîchi. _saisirObservable.
 *           Attribution nominative côté Nous = L3b.
 * Version : 3.30 — Suivi live : mode rebours + score affiché (L2/3b) (1 juin 2026)
 *   v3.30 : CHRONO 3b. (1) Mode compte à REBOURS : secondesAffichees()
 *           selon mode_affichage (durée période − écoulé, borné 0) ;
 *           toggle ⏳/⏱ qui persiste via set_mode (C12-r). (2) SCORE
 *           calculé affiché en haut (MOM x — y ADV), _calculerScore
 *           répliqué de suivi-app.js (I1 jamais stocké), lu via
 *           getChronologieRencontreCoach, rafraîchi à chaque action.
 *           Reste à 0-0 jusqu'à L3 (saisie d'observables).
 * Version : 3.29 — Suivi live : bouton Réinitialiser le chrono (1 juin 2026)
 *   v3.29 : CHRONO bouton ↺ Réinitialiser (action reset, C12-q) dans les
 *           états armée / en cours / terminé, avec confirmation. Remet le
 *           chrono à zéro (config durées conservée) ; ne touche PAS les
 *           observables de jeu. Helpers _btnReset/_bindReset. Retour terrain.
 * Version : 3.28 — Suivi live : démarrage manuel par période + périodes variables (1 juin 2026)
 *   v3.28 : CHRONO retour terrain. (1) Démarrage MANUEL de chaque période :
 *           « ▶ Démarrer » par période ; « Fin de la <période> » arme la
 *           suivante SANS la relancer (état armé en attente). Émet
 *           demarrer_periode (cf. C12-p), plus coup_envoi. (2) Nombre de
 *           périodes VARIABLE (1/2/3…) + durée par période, vocabulaire
 *           adaptatif (période unique / mi-temps / tiers-temps). _peindreChrono
 *           réécrit : config / armée / en cours / terminé.
 * Version : 3.27 — Suivi live éducateur seul : chrono de rencontre (L2/3a) (1 juin 2026)
 *   v3.27 : CHRONO L2/3a. renderEditorSuivi réécrit : config des durées
 *           (avant coup d'envoi) + chrono persistant (C12-n) qui tourne
 *           (recalcul depuis horodatages, survit au reload) + pause/
 *           reprise/mi-temps/fin. Objet SuiviChrono (interval désarmé en
 *           sortie d'onglet via setMode, anti-fuite). Adversaire résolu
 *           via State.matchsDeLequipe (point parké L1 corrigé). Voie
 *           coach (actionChronoCoach/getChronoRencontreCoach). Mode
 *           rebours + score = 3b. Chemin Liste/Terrain inchangé.
 *   v3.26 : SUIVI L1. 3e onglet « Suivi » + aiguillage renderEditorArea
 *           → renderEditorSuivi (ajout pur) ; compo de match → écran prêt,
 *           base → message inerte (D2). bindViewTabs câble tabs[2].
 * Version : 3.25 — Deep-link de mode ?vue=terrain|reseaux depuis la fiche évènement (1 juin 2026)
 *   v3.25 : DEEP-LINK DE MODE. Les vignettes « Vue terrain » et « Vue
 *           réseaux sociaux » de la fiche évènement (evenements-browser.js)
 *           pointent vers compositions.html?evenement_equipe=<id>&vue=<terrain
 *           |reseaux>. Au boot, après bindViewTabs/bindExportImage et le
 *           chargement de la compo : ?vue=terrain bascule State.viewMode et
 *           active l'onglet Terrain ; ?vue=reseaux déclenche le bouton
 *           d'export (ouvre la modale). Ajout PUR (un bloc try au boot,
 *           aucune fonction existante touchée). node --check OK.
 *
 * Version : 3.24 — FIX chargement feuilles de match multi-équipes (1 juin 2026)
 *   v3.24 : FIX 409 « duplicate key idx_compositions_active_match_per_base_cote ».
 *           En multi-équipes engagées, loadComposForCurrentEvent chargeait les
 *           feuilles de match via listCompositionsByEquipe(M14_TEAM_UUID), dont
 *           la jointure evenements!inner filtre sur equipe_id=M14. Or une feuille
 *           de match a pour evenement_id le MATCH, dont equipe_id = l'équipe
 *           ENGAGÉE (≠ M14) → exclue à tort → onglet affiché « à faire » alors
 *           que la compo existe → clic = re-création → 409 (contrainte unique).
 *           FIX : chargement par compo_base_origine_id via le nouveau wrapper
 *           SupabaseHub.listMatchsParBaseOrigine(base.id) (lien robuste, sans
 *           jointure equipe_id restrictive). Aucune donnée touchée, bug 100%
 *           côté lecture front. node --check OK.
 *
 * Version : 3.23 — Export image de la composition (réseaux sociaux) (1 juin 2026)
 *   v3.23 : EXPORT IMAGE. Bouton « 📷 Image » ajouté à côté des onglets
 *           Liste/Terrain (action, pas un mode de vue). Au clic, collecte
 *           la compo COURANTE (titulaires triés par numero_xv + remplaçants
 *           16→23, badge club via club_principal_nom_court, ligne av/ch/ar
 *           dérivée du numéro) et délègue au module autonome window.CompoExport
 *           (js/compo-export.js, rendu Canvas natif, versions MOM/entente,
 *           export PNG). Aucune fonction d'écriture ni de rendu existante
 *           touchée : ajouts purs (bindExportImage + _collecterDonneesExport
 *           + _ligneDePoste). v1 : initiales (pas de photos), pas de staff.
 *           Logos chargés depuis assets/ (ecusson-mom.png, logo-entente.png).
 *           node --check OK.
 *
 * Version : 3.22 — Vue Terrain MULTI-FORMAT (XV / XIII / X / VII) (1 juin 2026)
 *   v3.22 : MULTI-FORMAT de la vue Terrain (chantier UX-EVT-VUE-TERRAIN).
 *           Jusque-là la vue Terrain plaçait les joueurs avec la seule table
 *           TERRAIN_POS_XV en dur. Ajout de 3 tables sœurs (TERRAIN_POS_13,
 *           TERRAIN_POS_X, TERRAIN_POS_7), d'un sélecteur TERRAIN_POS_PAR_FORMAT
 *           et d'un helper terrainPosCourant() qui lit le format de l'équipe
 *           engagée (State.evenementEquipeContext.evenement_equipe.format_de_jeu)
 *           et renvoie la table adéquate, DÉFAUT XV (legacy/NULL/inconnu :
 *           dégradation honnête). renderEditorTerrain itère désormais sur la
 *           table courante au lieu de TERRAIN_POS_XV en dur (seule ligne de
 *           rendu modifiée ; tout le reste — DnD, banc, états — inchangé).
 *           Compositions par format alignées sur postes.formats_applicables
 *           corrigé en base (sql/70) : XIII = XV sans flankers (coords XV
 *           réutilisées) ; X (10) = pack à 5 dont 2L sur les extérieurs +
 *           9-10-12-14-15 ; VII (7) = 3 avants + 9-10 + 12 + 11. Vocabulaires
 *           format non alignés (format_de_jeu 12/7 ≠ formats_applicables
 *           XV/13/X/7 ≠ dropdown Évènements) réconciliés par mapping front
 *           ('12'→XV) — dette MODELE-FORMAT-VOCAB. node --check OK.
 *
 * Version : 3.21 — État joueur DÉRIVÉ par comparaison à la base (fix rouge figé) (1 juin 2026)
 *   v3.21 : FIX bug « modifié rouge figé » (Manu) — un joueur revenu à son
 *           choix de base restait marqué modifié. L'état base/modifié n'est
 *           plus lu du champ stocké etat_joueur mais DÉRIVÉ (etatDeriveJoueur)
 *           par comparaison à la compo de BASE (par poste + rôle, décisions
 *           Manu). loadCompoJoueurs charge State.baseJoueurs (compo de base)
 *           quand la courante est un match. Les états explicites blesse/
 *           independant sont préservés. Tous les rendus (Liste slot titulaire
 *           & remplaçant, Terrain pastille) et le compteur « N modifs vs base »
 *           utilisent l'état dérivé. node --check OK.
 *
 * Version : 3.20 — Vue Terrain/Liste : fix promotion remplaçant + bouton « ↓ banc » (1 juin 2026)
 *   v3.20 : 2 fixes issus de la recette (Manu). (1) BUG promotion remplaçant
 *           depuis le picker vue Liste : un remplaçant cliqué sur un poste
 *           vacant passait par onPickJoueurPourSlot (INSERT) → violait
 *           composition_joueurs_unique_per_compo (joueur déjà présent). Fix :
 *           les items « --from-bench » du picker sont routés vers
 *           onDropJoueurSurPoste (gère existant→updateJoueurCompo) ; le vivier
 *           garde le chemin add (onPickJoueurPourSlot inchangé). (2) En vue
 *           Liste, le slot titulaire a désormais DEUX actions : « ↓ banc »
 *           (rétrograder en remplaçant, via onDropJoueurSurBanc) ET « × »
 *           (retrait TOTAL de la compo, ex. blessure — onRemoveJoueurClick,
 *           inchangé). renderSlotPoste + bindSlotHandlers modifiés en
 *           conséquence (ajouts ciblés, croix existante préservée).
 *           compositions.html : CSS .slot__bench. node --check OK.
 *
 * Version : 3.19 — Vue Terrain : banc drag+drop, rempl. au picker Liste, pastilles +grandes (1 juin 2026)
 *   v3.19 : suite recette drag (retours Manu). (1) BANC drag+drop bidirectionnel :
 *           les remplaçants (vt-bench-item) sont draggables (source) → on peut
 *           les glisser sur un poste (montée au XV) ; le bandeau banc est une
 *           zone de drop (.vt-bench-drop) → déposer un titulaire l'envoie au
 *           banc (onDropJoueurSurBanc, prochain n° 16-23, refus si plein).
 *           Corrige le bug v3.18 « impossible de sortir un joueur du banc ».
 *           (2) Picker vue LISTE : sur un poste vacant, section « Remplaçants »
 *           ajoutée (popoverListItemsSlotVide) → cliquer un remplaçant le
 *           promeut au XV via onPickJoueurPourSlot (handler existant inchangé,
 *           addJoueurCompo réaffecte ; banc non recompacté). (3) Pastilles
 *           agrandies : disque 48→54px, numéro 22→24px. compositions.html :
 *           CSS pastilles + feedback banc + section remplaçants. node --check OK.
 *
 * Version : 3.18 — Vue Terrain étape C : édition au drag (1 juin 2026)
 *   v3.18 : ÉDITION AU DRAG sur le terrain (sortie du lecture seule). 3 gestes :
 *           pastille→pastille (déplacer un titulaire), vivier→pastille (faire
 *           entrer un joueur), dépôt sur poste vide. Règle (Manu) : dépôt sur
 *           poste OCCUPÉ → l'occupant part au BANC (prochain n° 16-23 libre ;
 *           si banc plein → sort au vivier), puis le joueur déposé prend le
 *           poste. Drag autorisé même sur compo validée. onDropJoueurSurPoste
 *           applique la règle et écrit UNIQUEMENT via la couche existante
 *           (addJoueurCompo / updateJoueurCompo / removeJoueurCompo) ; état via
 *           etatJoueurPourCompoCourante() (→ 'modifie' en compo de match).
 *           Pastilles : draggable + data-joueur-id (source) + data-poste-id
 *           (cible), câblage bindTerrainDnD. Items vivier rendus draggables
 *           (dragstart) dans renderEffectifPanel (U-N3 + legacy). compositions.html :
 *           CSS feedback (grab, survol cible, dragging). node --check OK.
 *
 * Version : 3.17 — Vue Terrain : pastilles agrandies + noms complets (1 juin 2026)
 *   v3.17 : retours recette terrain Manu sur la vue Terrain (étape B). (1)
 *           Pastilles agrandies : disque 40→48px, numéro 18→22px (lisibilité).
 *           (2) Noms longs ne sont plus tronqués : nomJoueurCompact utilise
 *           désormais les champs SÉPARÉS prenom/nom du vivier (au lieu de
 *           re-découper la chaîne concaténée, qui cassait sur les prénoms
 *           composés — « Sidi-Mohamed Chakor » → « S.MOHAMED CHAK… ») →
 *           initiale du prénom + nom de famille COMPLET ; CSS .vt-mark__nom
 *           élargi (110px) sans ellipse, retour à la ligne autorisé
 *           (overflow-wrap:anywhere). compositions.html : CSS pastilles.
 *           node --check OK.
 *
 * Version : 3.16 — Vue Terrain étape B (terrain dessiné + placement oblique) (1 juin 2026)
 *   v3.16 : VUE TERRAIN, étape B. renderEditorTerrain RÉÉCRIT : remplace la
 *           grille de l'étape A par un terrain de rugby DESSINÉ (SVG fond :
 *           en-buts, lignes 22m/10m/médiane, poteaux haut+bas) avec les
 *           pastilles positionnées à leurs COORDONNÉES TACTIQUES (table
 *           TERRAIN_POS_XV en % left/top, dérivée d'une maquette validée
 *           par Manu : 1ʳᵉ ligne 1-2-3 à plat ; 4-5 ; flankers 6-7 avancés
 *           et écartés ; N°8 à la base ; charnière 9-10 en diagonale ;
 *           trois-quarts 11-12-13-14 ALIGNÉS ; arrière 15 centré ; PACK EN
 *           HAUT → ARRIÈRE EN BAS). Pastille .vt-mark = libellé poste +
 *           disque numéroté + nom compact, posée en absolu (translate -50%).
 *           Toujours LECTURE SEULE, toujours branché sur la compo COURANTE
 *           (suit base/match). Le câblage onglets/viewMode/aiguillage de
 *           l'étape A est conservé tel quel. Coordonnées figées côté front
 *           (la base postes n'a pas de x/y) ; format XV uniquement (les
 *           autres formats auront leur propre table, étape ultérieure).
 *           compositions.html : CSS .view-terrain réécrit (pitch en ratio
 *           140%, SVG en fond, .vt-mark en absolu). node --check OK.
 *
 * Version : 3.15 — Vue Terrain étape A (lecture seule) (1 juin 2026)
 *   v3.15 : VUE TERRAIN, étape A (chantier UX-EVT-VUE-TERRAIN). Câble
 *           enfin les onglets Liste/Terrain (morts jusque-là : aucun
 *           handler) via bindViewTabs() au boot. Nouveau State.viewMode
 *           ('liste'|'terrain', préférence d'affichage indépendante de la
 *           compo). renderEditorArea() aiguille : si viewMode==='terrain',
 *           appelle renderEditorTerrain(el, compo) et sort ; le chemin
 *           'liste' est byte-identique (mêmes gardes, même bloc view-liste,
 *           même bindSlotHandlers). renderEditorTerrain = projection
 *           LECTURE SEULE de la compo COURANTE (State.compoJoueurs, suit
 *           l'onglet base/match) sur un terrain : placement dérivé de
 *           postes.ligne (7 rangs, PACK EN HAUT → ARRIÈRE EN BAS), nom
 *           résolu comme la vue Liste (getJoueurVivier → prenom/nom),
 *           états réutilisant cssClassEtatJoueur. Bandeau remplaçants sous
 *           le terrain. AUCUNE édition (pas de bindSlotHandlers en terrain).
 *           Étape A = format XV figé (15 postes) ; le filtre multi-format
 *           (VII/XIII/X via formats_applicables + format_de_jeu, déjà
 *           exposé par getEvenementEquipeContext) = étape A-bis, séparée.
 *           compositions.html : retrait du is-active codé en dur sur
 *           l'onglet Liste (piloté par bindViewTabs) + CSS .view-terrain
 *           (esthétique minimale assumée ; charte Top 14 = chantier export
 *           réseaux sociaux). node --check OK.
 *
 * Version : 3.14 — Fix réf évènement en mode U-N3 (P2) (31 mai 2026)
 *   v3.14 : FIX P2 (retour terrain Manu) — quand on arrivait sur la page
 *           Compositions DEPUIS un évènement (mode U-N3, ?evenement_equipe=…),
 *           aucune référence à l'évènement n'était visible (ni titre, ni date,
 *           ni équipe) : on tombait directement sur le bandeau d'état. Cause :
 *           init() faisait selBtn.style.display='none' en U-N3 (v3.8, pour
 *           retirer le sélecteur d'évènement qui n'a pas de sens quand l'évt
 *           est fixé par l'URL) — or #event-selector-btn EST le conteneur de
 *           event-type + event-label + event-meta (le titre que renderEventBanner
 *           remplit). Le masquer effaçait le titre avec le bouton. FIX : en U-N3
 *           on NE masque plus, on neutralise — classe CSS event-banner__btn--static
 *           (pas de ▾, pas de hover, curseur normal) ; le bouton reste affiché donc
 *           le titre redevient visible, mais n'agit plus (aucun handler de toggle
 *           attaché). Legacy strictement byte-identique (handler attaché, pas de
 *           classe). Modif bornée : header + 1 bloc init() (display:none → classList.add)
 *           + console.log boot + 3 règles CSS dans compositions.html. node --check OK.
 *
 * Version : 3.13 — Fix état joueur dans compo de match (31 mai 2026)
 *   v3.13 : FIX 6c-6 (recette terrain Manu) — un remplacement dans une compo
 *           de match restait marqué « BASE » (couleur bleue) et le compteur
 *           affichait « 0 modification vs base ». Cause : onPickJoueurPourSlot
 *           ET onPickPostePourJoueur posaient etat_joueur:'base' EN DUR, quel
 *           que soit le type de compo. Or dans une compo de match, un joueur
 *           qu'on place/remplace est une modification vs la base. FIX : helper
 *           etatJoueurPourCompoCourante() → 'modifie' si la compo sélectionnée
 *           est type_compo==='match', sinon 'base'. Les 2 chemins de placement
 *           l'utilisent. La copie initiale (duplicateCompoFromBase, etat='base')
 *           reste correcte (joueurs hérités = base, compteur 0 à la création).
 *           Valeur 'modifie' : reconnue par compteurs() (!=='base'),
 *           cssClassEtatJoueur (etat-modifie = couleur « Modifié pour ce
 *           match ») et libelleEtatJoueurCourt ('Modifié'). addJoueurCompo
 *           l'accepte (pas de whitelist). node --check OK.
 *
 * Version : 3.12 — Création de compo de MATCH (étape 6c-6) (31 mai 2026)
 *   v3.12 : CHANTIER 6c-6 — « préparer ses compos de match ». Le bouton « + »
 *           était un placeholder (alert « à brancher en étape 6c-6 ») : la
 *           création de compo de match n'existait pas. Implémenté en 4 briques.
 *           Décisions actées avec Manu :
 *           • Onglets pré-générés depuis les matchs saisis de l'équipe (option
 *             A : TOUS les matchs en onglets d'emblée, même sans compo) ;
 *             regroupés par phase SI plus d'une phase ; + un « + » pour une
 *             compo libre (brouillon).
 *           • Compo de match = COPIE de la base, puis ajustée
 *             (duplicateCompoFromBase, wrapper existant).
 *           • Option α (preuve : aucune contrainte evenement_id=racine ; la
 *             ligne ~511 cherchait déjà l'évènement de m.evenement_id) : la
 *             compo de match porte evenement_id = LE MATCH (pas la racine).
 *             Pas de migration schéma.
 *           Briques : (0) wrapper supabase-client listMatchsDeLequipe(racine,
 *           equipe) [2 niveaux sous racine, filtre equipe_id + adversaire] ;
 *           (1) loadComposForCurrentEvent charge State.matchsDeLequipe et
 *           reconnaît les compos de match par compo_base_origine_id===base.id
 *           SEUL (l'ancien filtre evenement_id===racine, faux en α, est retiré) ;
 *           (2) renderCompoTabs réécrit : [Base] + onglets matchs (par phase si
 *           >1), appariés à leur compo via compo.evenement_id===match.id, état
 *           vide (--todo, clic=créer) vs composé (clic=ouvrir), + « + » libre ;
 *           (3) onCreateMatchCompo(matchId) : garde isCreatingMatch, ouvre si
 *           déjà composé sinon duplicateCompoFromBase(base.id, matchId||racine).
 *           Mode legacy (sans équipe engagée) PRÉSERVÉ (branche else onglets
 *           bruts). CSS compositions.html : --todo, __phase, flex-wrap.
 *           node --check OK.
 *
 * Version : 3.11 — Barre de parcours (← Fiche / ← Groupe de base) (31 mai 2026)
 *   v3.11 : NAVIGATION du parcours. Ajout d'une barre #compo-parcours en
 *           haut de page (HTML + CSS compo-parcours__link), avec deux liens
 *           remplis dynamiquement (renderParcours, appelée par renderEvent-
 *           Banner) : « ← Fiche évènement » → evenements.html?fiche=<evenement
 *           .id> (deep-link lu par evenements-browser v1.54 ; lève la dette
 *           SUIVI-COACH-deeplink mentionnée en v3.6) ; « ← Groupe de base » →
 *           groupe-base.html?evenement_equipe=<evenementEquipeId>. Le bouton
 *           « Retour aux évènements » rendu dans la bannière (v3.6, navigation
 *           sèche vers la liste, conditionné état validé) est RETIRÉ au profit
 *           de cette barre (toujours visible en mode U-N3). Affichée seulement
 *           si contexte équipe engagée présent (evenementEquipeId + evenement).
 *           ids tirés de State.evenementEquipeContext (déjà chargé, rien de
 *           neuf côté données). node --check OK.
 *
 * Version : 3.10 — Hygiène console.log boot (20 mai 2026)
 *   v3.10 : HYGIÈNE — bump console.log boot (conv `Production ·
 *           Hygiène — console.log boots + nettoyage données test`,
 *           pt 17). Le console.log de boot affichait encore
 *           « v3.6 (étape 6c-2 + 6c-3 + validation compo + retour
 *           évènements) chargé » alors que les bumps v3.7 → v3.9
 *           (3 maillons) avaient tous laissé la ligne intacte, hors
 *           périmètre récurrent (incohérence préexistante tracée
 *           pt 13/15/16). S2bis option a actée pt 17 : libellé
 *           version-only durable + diag object 2ᵉ argument
 *           PRÉSERVÉ byte-identique (sa valeur opérationnelle a
 *           été prouvée à la recette terrain pt 16 — boot éditeur
 *           U-N3 `{evenements:1, vivier:15, postes:15, compos:1,
 *           compoJoueurs:0}` était la 2ᵉ des 3 confirmations
 *           chiffrées tranchant la cause racine).
 *
 *           Modif bornée : version header v3.9 → v3.10 + 1 entrée
 *           changelog (celle-ci) + 1 chaîne de caractères dans le
 *           console.log boot (1er arg seul changé, 2ᵉ arg style +
 *           3ᵉ arg diag object byte-identiques). Aucune autre
 *           fonction touchée. Aucun comportement legacy/U-N3
 *           modifié. 2 hunks ciblés (1 addition pure changelog +
 *           1 ligne console.log), diff prouvé minimal.
 *           Provenance md5 : v3.9 2d6a19b1 → v3.10 (recollé par
 *           Manu après écriture). node --check OK.
 *
 * Version : 3.9 — Étape (c) U-N3 garde anti-concurrence (20 mai 2026)
 *   v3.9 : FIX double-clic CTA « Créer la compo de base » détecté à
 *           la recette terrain Manu 20/05. Symptôme : 2 clics rapides
 *           déclenchent 2 INSERT concurrents → 2ᵉ refusé par sql/50
 *           (index unique partiel idx_compositions_active_base_per_
 *           event_equipe_cote) → alert remontée à l'écran (« duplicate
 *           key value violates unique constraint »). État base sain
 *           (l'index a fait son travail, P4 honnête) ; UX dégradée
 *           (friction sur le terrain). Cause racine : la garde
 *           btn.disabled=true v3.7 ne protège pas si (a) deux clics
 *           sont émis avant que le DOM ait propagé l'état, ou (b) le
 *           bouton est re-rendu entre les deux. Le fait a tranché —
 *           recette Manu : « 1 peut-être 2 clics... pas sûr et
 *           certain » + sonde base = 1 ligne créée + 1 erreur =
 *           hypothèse double-clic confirmée par la cohérence des
 *           faits. FIX : garde State.isCreatingBase + try/finally
 *           (patron anti-double-submit propre) — si la fonction est
 *           ré-entrée concurremment, le 2ᵉ appel retourne
 *           instantanément. Compatible legacy ET U-N3 (la garde est
 *           au niveau du flux, pas du mode). Aucun retry automatique
 *           (anti-mutation silencieuse) : le clic unique correctement
 *           garde-foué suffit. Modif bornée : version + changelog +
 *           1 champ State + refonte onCreateBaseClick (try/finally).
 *           Aucune autre fonction touchée ; aucun comportement
 *           legacy modifié hors flux protégé. node --check OK.
 *           Chaîne md5 v3.7 18733c08 → v3.8 63a62d73 → v3.9.
 *
 * Version : 3.8 — Étape (c) U-N3 (20 mai 2026)
 *   v3.8 : Extension Façon 1 « éditeur étendu pas dupliqué » — bascule
 *           par paramètre d'URL ?evenement_equipe=<uuid> (SD-1 actée
 *           20/05). Param absent = comportement legacy STRICTEMENT
 *           inchangé (mode mono-équipe M14 hard-codé), preuve par diff
 *           vs md5 18733c08 : tous les chemins legacy tombent dans
 *           l'else du dispatch et restent byte-identiques. Param
 *           présent = mode U-N3 :
 *           - UN3-1 pioche = groupe N2 de l'équipe engagée
 *             (listGroupeEngage déployé v1.22+)
 *           - création base = geste explicite via CTA existant
 *             (btn-create-base réutilisé), createCompo passe
 *             evenement_equipe_id (v1.27 prête, addition pure
 *             rétro-compat)
 *           - UN3-3/4/5 repli hors-groupe : toggle persistant dans
 *             le panneau effectif (calque pattern existant
 *             effectif-filter-sar) → pioche élargie via
 *             listJoueursCategorieEntente, joueurs hors-groupe
 *             marqués `_horsGroupe=true` en mémoire, placés avec
 *             `est_depannage_hors_categorie=true` (champ EXISTANT
 *             sql/18, exposé non inventé). UI : visuel orange.
 *             Jamais bloquant (P4).
 *           - UN3-6 frontière joueur/staff tenue : pioche N2 filtre
 *             role='joueur' (le staff convoqué ne joue pas)
 *           - A1 sélecteur d'évènement masqué en mode U-N3
 *             (l'évènement est fixé par l'URL ; retour à la fiche
 *             pour changer)
 *           - B1 onglets matchs filtrés par equipe engagée
 *             (compos rattachées via evenement_equipe_id pour la
 *             base, puis matchs dérivés via compo_base_origine_id
 *             === base.id — option A pure Q1a)
 *           - bannière enrichie : libellé court de l'équipe affiché
 *             à côté du libellé évènement (3 dimensions évènement /
 *             équipe / état de compo)
 *           Décisions actées 20/05 conv (c) : Q1a option A pure
 *           (matchs ne portent pas evenement_equipe_id, dérivent via
 *           compo_base_origine_id) ; Q2a N matchs actifs simultanés
 *           multi-équipes ; Q3b sql/50 deux index unique partiels
 *           (NULLS NOT DISTINCT bases / par base matchs) ; Q4a
 *           création base via CTA existant (jamais à la volée).
 *           Modèle Collectif v1.1 §3-4 + UX §3 FAIT FOI, non rouverts.
 *           Hors périmètre intentionnel : NB_TITULAIRES_XV=15 reste
 *           hard-codé (Partie B format adaptatif XV/X/7/13 = chantier
 *           distinct tracé v3.7) ; console.log boot v3.6 NON touché
 *           (incohérence préexistante v3.6 ≠ header v3.7, hors
 *           périmètre, pendant à console.log v1.16 supabase-client).
 *           Wrappers v1.27 utilisés : createCompo étendu,
 *           listGroupeEngage, getCompoForEvenementEquipe,
 *           getEvenementEquipeContext, listJoueursCategorieEntente
 *           (tous déjà déployés). Aucune nouvelle RPC ; aucune
 *           mutation modèle ; addition pure prouvée par diff.
 *
 * Version : 3.7 — Phase 4.4 étape 6c-2/6c-3 (18 mai 2026)
 *   v3.7 : Fix « 20 slots titulaires au lieu de 15 » (P2 Partie A).
 *           loadPostes() exclut désormais les lignes
 *           est_regroupement=true (PIL/2L/3L/CTR/AIL = regroupements
 *           tactiques, jamais des positions). La table postes contient
 *           20 lignes (15 réelles + 5 regroupements) ; l'hypothèse
 *           codée v3.1 « la table n'a que les 15 XV » était périmée.
 *           Source-safe, aucun arbitrage : le booléen est_regroupement
 *           est porté par la table (dump vérifié). NB : le compte/liste
 *           pilotés par le format réel de la rencontre (XV/X/7/13) =
 *           Partie B, séparée (dépend de l'exposition de format_de_jeu
 *           par la RPC get_evenements_a_venir — non traitée ici).
 *
 * Version : 3.6 — Phase 4.4 étape 6c-2/6c-3 (18 mai 2026)
 *   v3.6 : Bouton « Retour aux évènements » dans la bannière, affiché
 *           une fois la compo de base au moins validée (validee /
 *           utilisee / archivee). Navigation simple vers evenements.html,
 *           SANS paramètre : un retour ciblé sur la rencontre relèverait
 *           d'une convention d'URL côté Évènements (dette
 *           SUIVI-COACH-deeplink, autre module/conv). Zéro couplage.
 *
 * Version : 3.5 — Phase 4.4 étape 6c-2/6c-3 (18 mai 2026)
 *   v3.5 : Action de validation de la compo dans la bannière.
 *           - Bouton "Valider la compo" (etat brouillon) / "Repasser en
 *             brouillon" (etat validee), adossé aux wrappers DÉJÀ déployés
 *             SupabaseHub.validateCompo / unvalidateCompo (garde-fou
 *             serveur .eq('etat',...), aucune règle dupliquée côté client)
 *           - Cible = compo de base (type_compo==='base'), exactement la
 *             compo que la bannière d'état reflète déjà (renderEventBanner) :
 *             pill et bouton restent toujours cohérents
 *           - Pas de gate de complétude (le "X/15" reste informatif) ;
 *             réversibilité offerte ; AUCUNE mention du Suivi/PI-7 ici
 *             (doctrine interconnexion : zéro couplage module→module)
 *
 * Version : 3.4 — Phase 4.4 étape 6c-2/6c-3 (13 mai 2026)
 *   v3.0 : Vue Liste + Popover Picker
 *   v3.1 : Fix mapping colonnes table postes Supabase :
 *           - poste.uuid → poste.id
 *           - poste.numero_maillot → poste.numero_xv
 *           - retrait du filtre formats_applicables (la table n'a que les 15 XV)
 *   v3.2 : Fix lecture nom/prenom joueur :
 *           - cj.personnes est null car RLS bloque la jointure depuis
 *             composition_joueurs vers personnes
 *           - lookup direct dans State.vivierById qui passe par la RPC
 *             get_vivier_compo (SECURITY DEFINER) → RLS-safe
 *   v3.3 : Fix warning catégorie sur tous les joueurs :
 *           - M14_CATEGORIE_ID était 'cat-m14' (slug imaginaire) au lieu
 *             de l'UUID réel de la catégorie M14 → tous les joueurs étaient
 *             marqués hors-M14
 *           - Remplacement par l'UUID réel 312ebb88-25e8-40c5-8a37-9dd2e3927e2e
 *           - En V1 M14, la RPC get_vivier_compo filtre déjà sur M14
 *             uniquement, donc le warning ne s'affichera jamais — c'est OK,
 *             le code reste prêt pour V2 multi-équipes
 *   v3.4 : Fix recherche popover à l'envers :
 *           - À chaque frappe, renderPopover() était appelé → re-render
 *             complet du popover → input détruit/recréé → curseur replacé
 *             en position 0 → "obi" tapé donnait "ibo" affiché
 *           - Refactor : extraction des items de liste dans 2 helpers
 *             (popoverListItemsSlotVide, popoverListItemsJoueurVivier)
 *           - Nouvelle fonction refreshPopoverList() qui met à jour
 *             uniquement le <ul class="popover__list"> + recâble les clics
 *           - Handler input remplace renderPopover() par refreshPopoverList()
 */

(function () {
  'use strict';

  // ============================================================
  // 1. CONSTANTES + ÉTAT
  // ============================================================

  // REPLI de dégradation honnête (mode legacy) : si le périmètre de
  // catégories est indisponible, l'équipe active retombe sur null
  // (dégradation propre côté wrappers) plutôt que sur une équipe M14
  // en dur — cf. EVT-EDITEURS-CATEGORIE (fin du repli M14 résiduel).
  //
  // COMPO-REPLI-M14-CATEGORIE : le dernier repli catégorie en dur
  // (M14_CATEGORIE_ID) est supprimé. La catégorie de référence « hors
  // catégorie » en legacy est désormais State.perimetreCat.active
  // (résolue au boot AVANT loadVivier), repli null fail-safe — cf.
  // _categorieReference() plus bas.
  const NB_TITULAIRES_XV = 15;
  const NB_REMPLACANTS = 8;

  // ────────────────────────────────────────────────────────────────
  // COMPO-MULTI-FORMAT (pt 225) — table des formats de jeu.
  //
  // Transposée de COMPOS_FORMATS (app SAR×MOM, Manu-MOM/sarmom-compos),
  // en production depuis une saison. Les EFFECTIFS DE BANC viennent de là ;
  // la COMPOSITION EN POSTES vient de la base (postes.formats_applicables,
  // sql_207) — le front ne code aucune liste de postes en dur.
  //
  // `subs`     : nombre de remplaçants du format.
  // `label`    : libellé court affiché dans le titre de la feuille.
  // Les clés couvrent les vocabulaires réels : la base porte 'XV','13','12',
  // 'X','9','8','7','5' ; le dropdown Évènements envoie les mêmes valeurs.
  // Alias numériques ('15','10') tolérés en lecture (legacy).
  const COMPO_FORMATS = {
    'XV': { subs: 8,  label: 'XV',  fmtBase: 'XV' },
    '15': { subs: 8,  label: 'XV',  fmtBase: 'XV' },
    '13': { subs: 6,  label: 'XIII', fmtBase: '13' },
    // v3.96 (COMPO-XII, FAIT FOI gelé 24/11/2026) — retour terrain Vivien :
    // banc de 10 (D2) ; feuille aux numéros de maillot 1-5, 8-14 (D3),
    // remplaçants à partir de 15.
    '12': { subs: 10, label: 'XII', fmtBase: '12', numMaillot: true },
    // v3.85 (X-ORIGINE, D4) — numMaillot : feuille numérotée aux numéros de
    // maillot (poste.numero_xv : 1 2 3 4 5 9 10 12 14 15) et non 1..N.
    'X':  { subs: 10, label: 'X',   fmtBase: 'X', numMaillot: true },
    '10': { subs: 10, label: 'X',   fmtBase: 'X', numMaillot: true },
    '9':  { subs: 3,  label: 'IX',  fmtBase: '9'  },
    '8':  { subs: 2,  label: 'VIII', fmtBase: '8' },
    '7':  { subs: 6,  label: 'VII', fmtBase: '7'  },
    'VII':{ subs: 6,  label: 'VII', fmtBase: '7'  },
    // Banc du format 5 = 4 (DÉCISION MANU, pt 226). Les sources divergeaient :
    // règlement FFR rugby éducatif = 9 joueurs max par équipe, soit 5 sur le
    // terrain + 4 sur le banc ; cadre UNSS scolaire = 5 remplaçants. Le Hub
    // sert des plateaux FFR (M6/M8/M10 en JCO/T2S), pas de l'UNSS → 4 retenu.
    '5':  { subs: 4,  label: 'V',   fmtBase: '5'  }
  };

  // Normalise une valeur de format vers une clé de COMPO_FORMATS.
  // CINQ vocabulaires coexistent dans le Hub (dette MODELE-FORMAT-VOCAB) :
  //   • evenement_equipes_engagees.format_de_jeu : 'XV','13','12','X','9','8','7','5'
  //   • postes.formats_applicables                : idem (sql_207)
  //   • dropdown Évènements                        : idem
  //   • equipes.format_jeu_code                    : libellé libre, recopié de…
  //   • categories.formats_autorises               : …la liste par catégorie,
  //     qui porte des libellés PÉDAGOGIQUES combinant forme de pratique ET
  //     effectif : « Premiers pas EDR (Jeu à 5) », « Toucher + 2 sec (Jeu à 5) »,
  //     « Jouer au contact (Jeu à 7) », « Format 13 (M14 pédago FFR) »,
  //     « Rugby à XV », « Rugby à 5 (mixte) »…
  // Seul l'EFFECTIF intéresse la composition (la forme de pratique — T+2s,
  // contact — ne change pas le nombre de joueurs sur le terrain). On extrait
  // donc l'effectif où qu'il se trouve : entre parenthèses en priorité, sinon
  // dans le corps du libellé.
  // Sans cette extraction, paramétrer « Premiers pas EDR (Jeu à 5) » en
  // admin-équipes retombait SILENCIEUSEMENT sur XV — le paramétrage semblait
  // fait et ne produisait aucun effet.
  function _normFormat(v) {
    if (v == null) return null;
    const brut = String(v).trim().toUpperCase();
    if (COMPO_FORMATS[brut]) return COMPO_FORMATS[brut].fmtBase;

    // Candidats, du plus spécifique au plus général :
    //   1. contenu des parenthèses — « … (Jeu à 5) » → « JEU À 5 »
    //   2. libellé entier, parenthèses ôtées — « Rugby à XV » → « RUGBY À XV »
    const cands = [];
    const paren = brut.match(/\(([^)]*)\)/);
    if (paren) cands.push(paren[1]);
    cands.push(brut.replace(/\([^)]*\)/g, ' '));

    for (const c of cands) {
      // Retire le préfixe de pratique (« JEU À », « RUGBY À », « FORMAT »)
      // et tout ce qui précède, puis isole le token d'effectif.
      const s = c.replace(/^.*?(?:JEU|RUGBY)\s+[AÀ]\s+/, '')
                 .replace(/^FORMAT\s+/, '')
                 .replace(/[^A-Z0-9]+$/, '')
                 .trim();
      if (COMPO_FORMATS[s]) return COMPO_FORMATS[s].fmtBase;
      // Dernier recours : premier token alphanumérique reconnu du candidat.
      const toks = c.split(/[^A-Z0-9]+/).filter(Boolean);
      for (const t of toks) {
        if (COMPO_FORMATS[t]) return COMPO_FORMATS[t].fmtBase;
      }
    }
    return null;
  }

  // Format de la compo courante. Deux niveaux, dans cet ordre :
  //   1. SURCHARGE de l'équipe engagée (evenement_equipe.format_de_jeu) ;
  //   2. HÉRITÉ — format propre de l'équipe (equipes.format_jeu_code) quand
  //      aucune surcharge n'est posée. Sans ce 2e niveau, « — Hérité — »
  //      retombait sur XV alors que l'équipe est déclarée « Jeu à 7 » en
  //      admin-équipes : le choix « hérité » n'héritait de rien.
  // Repli XV en legacy / NULL / inconnu (dégradation honnête).
  function _formatCourant() {
    const ctx = State.evenementEquipeContext;
    if (ctx) {
      const surcharge = ctx.evenement_equipe && ctx.evenement_equipe.format_de_jeu;
      const fs = _normFormat(surcharge);
      if (fs) return fs;
      const herite = ctx.equipe && ctx.equipe.format_jeu_code;
      const fh = _normFormat(herite);
      if (fh) return fh;
    }
    return 'XV';
  }

  // Métadonnées (subs/label) du format courant, repli XV.
  function _metaFormatCourant() {
    return COMPO_FORMATS[_formatCourant()] || COMPO_FORMATS['XV'];
  }

  // Postes titulaires du format courant, filtrés sur postes.formats_applicables.
  // sql_207 garantit que chaque format a exactement son effectif de postes.
  // Garde honnête : si le filtre ne rend rien (donnée incomplète), on retombe
  // sur l'intégralité de State.postes plutôt que d'afficher une feuille vide.
  function _postesCourants() {
    const fmt = _formatCourant();
    const all = Array.isArray(State.postes) ? State.postes : [];
    const filtres = all.filter(function (p) {
      return Array.isArray(p.formats_applicables)
        && p.formats_applicables.indexOf(fmt) !== -1;
    });
    return filtres.length > 0 ? filtres : all;
  }

  // Nombre de remplaçants du format courant.
  function _nbRemplacantsCourant() {
    const m = _metaFormatCourant();
    return (m && typeof m.subs === 'number') ? m.subs : NB_REMPLACANTS;
  }

  // v3.85 (X-ORIGINE, D4) — numéro affiché d'un poste titulaire.
  // Format à numMaillot (X) : numéro de maillot du poste (numero_xv).
  // Autres formats : rang 1..N dans le format (décision A, pt 225).
  function _numeroTitulaire(poste, idx) {
    const m = _metaFormatCourant();
    if (m && m.numMaillot && poste && poste.numero_xv) return poste.numero_xv;
    return idx + 1;
  }

  // v3.85 — 1er numéro de remplaçant : juste après le plus grand numéro
  // titulaire affiché (X : 15 + 1 = 16 ; autres formats : N + 1, inchangé).
  function _numDepartRemplacants() {
    let max = 0;
    _postesCourants().forEach(function (p, idx) {
      const n = Number(_numeroTitulaire(p, idx)) || 0;
      if (n > max) max = n;
    });
    return max + 1;
  }

  // Clé localStorage de l'équipe active de Compositions (mode legacy
  // multi-équipes). En mode U-N3 (?evenement_equipe=) l'équipe est
  // imposée par l'URL → cette mécanique ne s'active PAS.
  const CLE_EQUIPE_COMPO = 'mom_hub.compos.equipe_active';

  const State = {
    evenements: [],
    selectedEvenementId: null,
    compos: [],
    selectedCompoId: null,
    vivier: [],
    vivierById: new Map(),
    filtreHideSAR: false,
    postes: [],
    postesById: new Map(),
    compoJoueurs: [],
    staffConvoque: [],   // pt 214 : staff du groupe N2 (role='staff'), lecture seule en vue Liste
    popover: null,
    // ────────────────────────────────────────────────────────
    // v3.8 — état U-N3 (mode « éditeur étendu pas dupliqué »).
    // Tous les champs sont à valeur neutre (null/false/Set vide)
    // en mode legacy mono-équipe → les chemins legacy testent ce
    // flag en première ligne et tombent dans l'else byte-identique
    // au v3.7. Preuve de rétro-compat stricte par diff.
    // ────────────────────────────────────────────────────────
    evenementEquipeId: null,            // UUID si ?evenement_equipe=… (URL)
    evenementEquipeContext: null,       // résultat getEvenementEquipeContext
    matchsDeLequipe: [],                // v3.12 (6c-6) matchs de l'équipe (onglets)
    includeHorsGroupe: false,           // toggle UN3-3 (repli hors-groupe)
    groupeIds: new Set(),               // cache personne_id du groupe N2
    // ────────────────────────────────────────────────────────
    // v3.9 — Garde anti-concurrence pour onCreateBaseClick.
    // false par défaut, basculé true pendant la création, restauré
    // par try/finally. Empêche un 2ᵉ clic rapide de déclencher un
    // INSERT concurrent (cf. fix recette terrain 20/05). Mode legacy
    // ET U-N3 protégés (le bug guettait aussi en legacy).
    // ────────────────────────────────────────────────────────
    isCreatingBase: false,
    isCreatingMatch: false,
    // ────────────────────────────────────────────────────────
    // v3.15 (Vue Terrain, étape A) — mode d'affichage de l'éditeur :
    // 'liste' (défaut, rendu historique byte-identique) ou 'terrain'
    // (projection LECTURE SEULE de la compo courante sur le terrain).
    // C'est une préférence d'AFFICHAGE, indépendante de la compo
    // sélectionnée : changer d'onglet base↔match conserve viewMode,
    // le terrain se met simplement à jour avec State.compoJoueurs.
    // La compo reste la source de vérité ; le terrain ne fait que
    // refléter (aucune édition en étape A).
    // ────────────────────────────────────────────────────────
    viewMode: 'liste',
    baseJoueurs: [],
    // Propagation multi-catégories (mode legacy uniquement — voir init)
    perimetreCat: null,           // {categories, transverse, active, vide} | null
    equipesCategorieActive: [],   // équipes de la catégorie active (objets)
    equipeActive: null            // UUID de l'équipe legacy courante (repli M14)
  };

  // ------------------------------------------------------------
  // Propagation multi-catégories — équipe active (MODE LEGACY seul)
  // ------------------------------------------------------------
  // En mode U-N3 (?evenement_equipe=), l'équipe est imposée par
  // l'URL et les 3 appels M14 (legacy) ne s'exécutent pas (branches
  // gardées par State.evenementEquipeId). La propagation catégorie
  // ne concerne donc QUE le mode legacy (sélecteur d'évènement) :
  // les 3 appels legacy lisent _equipeActive() au lieu de M14.
  // Point dur 1, option (b) : sélecteur d'équipe si la catégorie
  // active a > 1 équipe ; mono-équipe (cas réel actuel) → rien.
  // v3.68 (COMPO-RATTACHEMENT-CATEGORIE) : l'ancre legacy est désormais
  // la CATÉGORIE — les 3 appels legacy lisent _catActive(). _equipeActive()
  // et le sélecteur d'équipe sont conservés inertes (réversibilité).

  /** UUID de l'équipe legacy courante (null si périmètre indisponible). */
  function _equipeActive() {
    return State.equipeActive || null;
  }

  /** UUID de la CATÉGORIE active du périmètre (ancre legacy v3.68,
   *  patron _catActive() du pt 181 côté séances). Repli null fail-safe :
   *  périmètre non résolu → les wrappers gardent le falsy et renvoient []. */
  function _catActive() {
    return (State.perimetreCat && State.perimetreCat.active) || null;
  }

  /** true si on est en mode legacy (pas de deep-link ?evenement_equipe=). */
  function _estModeLegacy() {
    return !State.evenementEquipeId;
  }

  /** Équipes de la catégorie active → objets [{id,…}]. [] si indispo. */
  async function _composResoudreEquipesCategorieActive() {
    if (typeof SupabaseHub === 'undefined'
        || typeof SupabaseHub.listEquipes !== 'function') {
      return [];
    }
    const catId = State.perimetreCat && State.perimetreCat.active;
    if (!catId) return [];
    try {
      const eqs = await SupabaseHub.listEquipes(catId);
      return Array.isArray(eqs) ? eqs : [];
    } catch (e) {
      console.warn('CompositionsEditor: listEquipes indisponible.', e);
      return [];
    }
  }

  /** Pose State.equipeActive : mémorisée si valide, sinon 1re ; null si vide. */
  function _composChoisirEquipeActive() {
    const liste = State.equipesCategorieActive || [];
    if (liste.length === 0) { State.equipeActive = null; return; }
    let memorisee = null;
    try { memorisee = localStorage.getItem(CLE_EQUIPE_COMPO) || null; } catch (e) { /* honnête */ }
    const ok = memorisee && liste.some(function (eq) { return eq && eq.id === memorisee; });
    State.equipeActive = ok ? memorisee : liste[0].id;
  }

  function _memoriserEquipeCompo(equipeId) {
    if (!equipeId) return;
    try { localStorage.setItem(CLE_EQUIPE_COMPO, String(equipeId)); } catch (e) { /* honnête */ }
  }

  /** PERSONA-NON-STAFF-GENERALISATION-D4 — true si le compte connecté n'a
   *  AUCUNE catégorie rattachée (resoudrePerimetreCategories → {vide:true}).
   *  Patron _perimetreVide*() de logistique-browser.js / bus-browser.js.
   *  Fail-safe : périmètre non résolu (null) → NON vide, on laisse le flux
   *  legacy normal se dérouler (dégradation honnête déjà gérée en aval :
   *  _catActive() renvoie null → wrappers renvoient [] → empty-state
   *  « Aucune composition »). On ne bloque QUE sur le cas prouvé vide. */
  function _composPerimetreEstVide() {
    return !!(State.perimetreCat && State.perimetreCat.vide === true);
  }

  /** Peint un empty-state honnête à la place de l'éditeur (mode legacy,
   *  périmètre vide). Neutralise les zones qui, autrement, porteraient des
   *  gestes d'écriture : bandeau, onglets, indicateur, panneau effectif.
   *  Aucun bouton de création n'est câblé (on ne rend rien de l'éditeur). */
  function _composPeindreEmptyStatePerimetre() {
    const area = DOM.editorArea();
    if (area) {
      area.innerHTML =
        '<div class="editor-area__empty">' +
          '<p class="editor-area__empty-title">Accès réservé</p>' +
          '<p class="editor-area__empty-text">Ces informations sont réservées aux encadrants ' +
          'd\'une catégorie. Si vous pensez que c\'est une erreur, contactez un administrateur du club.</p>' +
        '</div>';
    }
    // Zones latérales/hautes vidées pour ne rien laisser d'un contexte
    // d'édition (onglets, indicateur de remplissage, effectif).
    const tabs = DOM.compoTabs();
    if (tabs) tabs.innerHTML = '';
    const fill = DOM.fillIndicator();
    if (fill) fill.textContent = '';
    const eff = DOM.effectifBody();
    if (eff) eff.innerHTML = '';
    const effTitle = DOM.effectifTitle();
    if (effTitle) effTitle.textContent = '';
  }

  /** Recharge les données legacy dépendantes de l'équipe + re-render. */
  async function _composRechargerDonnees() {
    await loadEvenements();
    if (State.evenements.length > 0) {
      State.selectedEvenementId = State.evenements[0].id;
      await loadComposForCurrentEvent();
      if (State.selectedCompoId) await loadCompoJoueurs();
    } else {
      State.selectedEvenementId = null;
      State.compos = [];
      State.selectedCompoId = null;
    }
    await loadVivier();
    await loadStaffConvoque();
    renderEventBanner();
    renderEventSelector();
    renderCompoTabs();
    renderFillIndicator();
    renderEditorArea();
    renderEffectifPanel();
    renderPopover();
  }

  /** Monte un sélecteur d'ÉQUIPE (mode legacy, > 1 équipe). */
  function _monterSelecteurEquipeCompo() {
    // v3.68 (COMPO-RATTACHEMENT-CATEGORIE, D2) : ancre legacy = CATÉGORIE,
    // le sélecteur d'équipe n'a plus d'objet. Fonction neutralisée par
    // early-return (l'ancien corps historique de montage du sélecteur,
    // jamais atteint, a été retiré au chantier HYGIENE-CODE-MORT).
    // Conservée pour préserver ses appelants inchangés.
    return;
  }

  function _retirerSelecteurEquipeCompo() {
    const w = document.getElementById('compo-equipe-selecteur-wrap');
    if (w && w.parentNode) w.parentNode.removeChild(w);
  }

  /** Au changement de CATÉGORIE (mode legacy) : re-résout + recharge. */
  async function _composOnChangementCategorie() {
    State.equipesCategorieActive = await _composResoudreEquipesCategorieActive();
    _composChoisirEquipeActive();
    _retirerSelecteurEquipeCompo();
    _monterSelecteurEquipeCompo();
    await _composRechargerDonnees();
  }

  // ============================================================
  // 2. SÉLECTEURS DOM
  // ============================================================

  const DOM = {
    eventBannerType:   () => document.getElementById('event-type'),
    eventBannerLabel:  () => document.getElementById('event-label'),
    eventBannerMeta:   () => document.getElementById('event-meta'),
    eventBannerState:  () => document.getElementById('event-state'),
    compoValidateHost: () => document.getElementById('compo-validate-host'),
    compoParcours:     () => document.getElementById('compo-parcours'),
    compoNavFiche:     () => document.getElementById('compo-nav-fiche'),
    compoNavGroupe:    () => document.getElementById('compo-nav-groupe'),
    eventSelectorBtn:  () => document.getElementById('event-selector-btn'),
    eventSelectorList: () => document.getElementById('event-selector-list'),
    compoTabs:         () => document.getElementById('compo-tabs'),
    fillIndicator:     () => document.getElementById('fill-indicator'),
    editorArea:        () => document.getElementById('editor-area'),
    effectifTitle:     () => document.getElementById('effectif-title'),
    effectifFilter:    () => document.getElementById('effectif-filter-sar'),
    effectifBody:      () => document.getElementById('effectif-panel-body'),
    popoverRoot:       () => document.getElementById('popover-root')
  };

  // ============================================================
  // 3. HELPERS
  // ============================================================

  function formatDateLong(isoDate) {
    if (!isoDate) return '';
    const d = new Date(isoDate);
    const jours = ['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'];
    const mois  = ['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
    return jours[d.getDay()] + ' ' + d.getDate() + ' ' + mois[d.getMonth()] + ' ' + d.getFullYear();
  }
  function formatDateShort(isoDate) {
    if (!isoDate) return '';
    const d = new Date(isoDate);
    const jours = ['dim.','lun.','mar.','mer.','jeu.','ven.','sam.'];
    const mois  = ['jan','fév','mar','avr','mai','juin','juil','août','sept','oct','nov','déc'];
    return jours[d.getDay()] + ' ' + d.getDate() + ' ' + mois[d.getMonth()];
  }
  function libelleTypeEvenement(type) {
    if (type === 'entrainement')         return 'Entraînement';
    if (type === 'match')                return 'Match';
    if (type === 'journee_championnat')  return 'Match';
    if (type === 'tournoi')              return 'Tournoi';
    if (type === 'stage')                return 'Stage';
    return type || 'Événement';
  }
  function libelleEvenement(evt) {
    if (!evt) return '';
    if (evt.adversaire_nom) return 'vs ' + evt.adversaire_nom;
    return evt.libelle || evt.code || '';
  }
  function libelleEtatCompo(etat) {
    if (etat === 'brouillon') return 'Brouillon';
    if (etat === 'validee')   return 'Validée';
    if (etat === 'utilisee')  return 'Utilisée';
    if (etat === 'archivee')  return 'Archivée';
    return '';
  }
  function initiales(prenom, nom) {
    const p = (prenom || '').trim().charAt(0).toUpperCase();
    const n = (nom    || '').trim().charAt(0).toUpperCase();
    return (p + n) || '?';
  }
  function etiquetteJoueur(j) {
    if (j.f15_integree) return { label: 'F-15', kind: 'f15' };
    // v3.86 (BADGE-FILLES-EDR) — joueuse en catégorie EDR mixte : « F-6 » … « F-12 »,
    // même étiquette que F-15 (sexe + categorie_libelle_court du vivier).
    if (j.sexe === 'F') {
      const mEdr = /^M(6|8|10|12)$/.exec(String(j.categorie_libelle_court || '').trim());
      if (mEdr) return { label: 'F-' + mEdr[1], kind: 'f15' };
    }
    if (j.est_partenaire_entente) {
      const club = (j.club_principal_nom_court || '').toUpperCase();
      if (club === 'SAR' || club === 'ASCS') return { label: club, kind: 'partenaire' };
      return { label: 'Partenaire', kind: 'partenaire' };
    }
    if (j.statut_attache === 'renfort_temporaire') return { label: 'Renfort', kind: 'renfort' };
    return null;
  }
  function groupeJoueur(j) {
    if (j.est_partenaire_entente)                                  return 'partenaire';
    if (j.statut_attache === 'renfort_temporaire')                 return 'renfort';
    if (!j.statut_attache || j.statut_attache === 'en_transition') return 'autre';
    return 'mom';
  }
  function compareJoueurs(a, b) {
    const cmpN = (a.nom || '').localeCompare(b.nom || '', 'fr');
    if (cmpN !== 0) return cmpN;
    return (a.prenom || '').localeCompare(b.prenom || '', 'fr');
  }
  function getPoste(posteId) { return State.postesById.get(posteId); }

  // v3.69 — SUGGESTION-POSTE : codes legacy (pst-0NN) couverts par un poste
  // de slot. Poste avec uuid_legacy → lui-même ; variantes « unifiées » sans
  // uuid_legacy → famille de codes ; sinon ensemble vide (pas de suggestion).
  const FAMILLES_POSTE_UNIFIE = {
    '2LU': ['2LG', '2LD'],
    '3LU': ['3LG', '3LD', 'N8'],
    'AIU': ['AG', 'AD'],
    'CTU': ['CG', 'CD']
  };
  function codesLegacyDuPoste(poste) {
    const out = new Set();
    if (!poste) return out;
    if (poste.uuid_legacy) { out.add(poste.uuid_legacy); return out; }
    const fam = FAMILLES_POSTE_UNIFIE[poste.code];
    if (!fam) return out;
    (State.postes || []).forEach(function (p) {
      if (p.uuid_legacy && fam.indexOf(p.code) !== -1) out.add(p.uuid_legacy);
    });
    return out;
  }
  function joueurApteAuPoste(j, codes) {
    if (!j || !Array.isArray(j._postes) || !codes || codes.size === 0) return false;
    return j._postes.some(function (c) { return codes.has(c); });
  }
  // Enrichissement NON BLOQUANT du vivier avec les postes déclarés sur la
  // fiche (get_joueurs_categorie → postes_uuids). Échec → aucun _postes,
  // le picker se comporte exactement comme en v3.68.
  async function enrichirPostesVivier(vivier, categorieId) {
    if (!categorieId || !Array.isArray(vivier) || vivier.length === 0) return;
    try {
      const effectif = await SupabaseHub.getJoueursCategorie(categorieId);
      if (!Array.isArray(effectif)) return;
      const parId = new Map();
      effectif.forEach(function (p) {
        if (p && p.id && Array.isArray(p.postes_uuids)) parId.set(p.id, p.postes_uuids);
      });
      vivier.forEach(function (j) {
        if (parId.has(j.joueur_id)) j._postes = parId.get(j.joueur_id);
      });
    } catch (e) {
      console.warn('MOM Hub: enrichissement postes vivier échoué (non bloquant)', e);
    }
  }
  function getJoueurVivier(joueurId) { return State.vivierById.get(joueurId); }
  function joueursDejaPlaces() {
    const set = new Set();
    for (const cj of State.compoJoueurs) set.add(cj.joueur_id);
    return set;
  }
  function postesVides() {
    const occupes = new Set();
    for (const cj of State.compoJoueurs) if (cj.role === 'titulaire') occupes.add(cj.poste_id);
    return State.postes.filter(p => !occupes.has(p.id));
  }
  function joueurDuPoste(posteId) {
    return State.compoJoueurs.find(cj => cj.role === 'titulaire' && cj.poste_id === posteId);
  }
  // v3.98 (COMPO-HORS-FORMAT) — titulaires placés sur un poste qui n'existe
  // pas dans le format de la rencontre (ex. 3e ligne « 8 » du XII après un
  // passage en XV). Invisibles sur la feuille et masqués de la pioche : on
  // les signale (bandeau) et on les exclut du compteur et de l'export.
  // Si le format ne déclare aucun poste (_postesCourants en repli sur tout
  // le référentiel), aucun joueur n'est considéré hors format.
  function _titulairesHorsFormat() {
    const ids = new Set(_postesCourants().map(p => String(p.id)));
    if (!ids.size) return [];
    return State.compoJoueurs.filter(cj => cj.role === 'titulaire' && !ids.has(String(cj.poste_id)));
  }

  // v3.98 (COMPO-HORS-FORMAT, D1) — bouton du bandeau : envoie au banc, un par
  // un, via le geste existant « ↓ banc » (onDropJoueurSurBanc : numéro libre
  // du format, état base/modifié, rechargement). Arrêt si le banc est plein.
  async function onMettreHorsFormatAuBanc() {
    const liste = _titulairesHorsFormat().slice();
    for (const cj of liste) {
      if (prochainNumeroBancLibre() == null) {
        alert('Le banc est complet (' + _nbRemplacantsCourant() + ' remplaçants) : libérez une place puis recommencez.');
        return;
      }
      await onDropJoueurSurBanc(cj.joueur_id);
    }
  }

  function compteurs() {
    const _horsFmt = new Set(_titulairesHorsFormat().map(cj => cj.id));
    const titulaires = State.compoJoueurs.filter(cj => cj.role === 'titulaire' && !_horsFmt.has(cj.id)).length;
    const remplacants = State.compoJoueurs.filter(cj => cj.role === 'remplacant').length;
    const modifs = State.compoJoueurs.filter(cj => etatDeriveJoueur(cj) !== 'base').length;
    return { titulaires, remplacants, modifs };
  }
  function cssClassEtatJoueur(etat) { return 'etat-' + (etat || 'base'); }

  // v3.21 — état d'affichage DÉRIVÉ d'un joueur de la compo courante.
  // Corrige le bug « rouge figé » : l'état base/modifié n'est plus lu du champ
  // stocké etat_joueur (qui restait 'modifie' même après retour au choix de
  // base), mais CALCULÉ par comparaison à la compo de BASE.
  //  • Les états explicites 'blesse' / 'independant' sont PRÉSERVÉS (posés
  //    volontairement par l'éducateur, ils priment).
  //  • Sur une compo de BASE (ou hors contexte de comparaison), l'état stocké
  //    est rendu tel quel (la base est sa propre référence).
  //  • Sur une compo de MATCH : 'base' si le poste est tenu par le MÊME joueur
  //    AVEC le même rôle qu'en base ; sinon 'modifie'. (Comparaison par poste
  //    + rôle, décisions Manu.)
  function etatDeriveJoueur(cj) {
    if (!cj) return 'base';
    if (cj.etat_joueur === 'blesse' || cj.etat_joueur === 'independant') {
      return cj.etat_joueur;
    }
    const compoCourante = State.compos.find(c => c.id === State.selectedCompoId);
    if (!compoCourante || compoCourante.type_compo !== 'match') {
      return cj.etat_joueur || 'base';
    }
    // Compo de match : comparer à la base (par poste + rôle).
    const enBase = (State.baseJoueurs || []).find(b => b.poste_id === cj.poste_id);
    if (enBase && enBase.joueur_id === cj.joueur_id && enBase.role === cj.role) {
      return 'base';
    }
    return 'modifie';
  }
  // v3.13 (6c-6 fix) — état par défaut d'un joueur qu'on place MAINTENANT,
  // selon le type de la compo courante : dans une compo de MATCH, tout joueur
  // ajouté/remplacé est une modification par rapport à la base → 'modifie'
  // (coloré « Modifié pour ce match », compté dans « N modifications vs base »).
  // Dans la compo de base (ou hors contexte), reste 'base'. Centralise la
  // logique pour les 2 chemins de placement (onPickJoueurPourSlot +
  // onPickPostePourJoueur), qui posaient 'base' en dur (bug : un remplacement
  // dans une compo de match restait marqué BASE, compteur à 0).
  function etatJoueurPourCompoCourante() {
    const compo = State.compos.find(c => c.id === State.selectedCompoId);
    return (compo && compo.type_compo === 'match') ? 'modifie' : 'base';
  }
  function libelleEtatJoueurCourt(etat) {
    if (etat === 'base')        return 'Base';
    if (etat === 'modifie')     return 'Modifié';
    if (etat === 'independant') return 'Indép.';
    if (etat === 'blesse')      return 'Blessé';
    return '';
  }
  function escapeHtml(s) {
    if (s === null || s === undefined) return '';
    return String(s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#039;');
  }

  // ============================================================
  // 4. RENDUS — banner, sélecteur, onglets, indicateur
  // ============================================================

  // v3.11 — Barre de parcours : « ← Fiche évènement » (deep-link
  // evenements.html?fiche=<id>) + « ← Groupe de base » (groupe-base.html?
  // evenement_equipe=<id>). Révélée seulement en mode U-N3 (contexte équipe
  // engagée présent), car hors de ce mode l'écran n'a pas d'évènement_equipe
  // ni d'évènement unique de référence.
  function renderParcours() {
    const bar = DOM.compoParcours();
    if (!bar) return;
    const ctx = State.evenementEquipeContext;
    const evId = ctx && ctx.evenement && ctx.evenement.id;
    const evtEqId = State.evenementEquipeId;
    if (!evtEqId || !evId) { bar.style.display = 'none'; return; }
    const navFiche = DOM.compoNavFiche();
    const navGroupe = DOM.compoNavGroupe();
    if (navFiche)  navFiche.setAttribute('href', 'evenements.html?fiche=' + encodeURIComponent(evId));
    if (navGroupe) navGroupe.setAttribute('href', 'groupe-base.html?evenement_equipe=' + encodeURIComponent(evtEqId));
    bar.style.display = 'flex';
  }

  function renderEventBanner() {
    renderParcours();
    const evt = State.evenements.find(e => e.id === State.selectedEvenementId);
    if (!evt) {
      DOM.eventBannerType().textContent  = '—';
      DOM.eventBannerLabel().textContent = 'Aucun événement à venir';
      DOM.eventBannerMeta().textContent  = '';
      DOM.eventBannerState().textContent = '';
      DOM.eventBannerState().className   = 'event-banner__state';
      return;
    }
    DOM.eventBannerType().textContent  = libelleTypeEvenement(evt.type_evenement);
    // v3.8 — en mode U-N3, le libellé court de l'équipe engagée
    // s'ajoute discrètement après la date pour clarifier qu'on édite
    // la feuille d'UNE équipe précise (3 dimensions évènement / équipe
    // / état). En legacy : libellé strictement inchangé (preuve diff).
    let labelText = libelleEvenement(evt) + ' · ' + formatDateLong(evt.date_debut);
    if (State.evenementEquipeId && State.evenementEquipeContext &&
        State.evenementEquipeContext.equipe) {
      const eqLabel = State.evenementEquipeContext.equipe.nom_officiel ||
                      State.evenementEquipeContext.equipe.libelle_court ||
                      State.evenementEquipeContext.equipe.code || '';
      if (eqLabel) labelText += ' — ' + eqLabel;
    }
    // ADVERSAIRE-MATCH-SIMPLE (demande Manu 20/07) : pour un match à un
    // SEUL adversaire (mono-adversaire, sans match enfant — le nom vit sur
    // evenement_adversaires, jamais affiché nulle part dans ce cas), on
    // l'ajoute au bandeau. Si plusieurs adversaires (plateau/poule), on
    // n'affiche rien ici : déjà visible correctement match par match sur
    // les onglets (appendMatchTab, inchangé).
    if (State.evenementEquipeId && State.evenementEquipeContext &&
        State.evenementEquipeContext.evenement_equipe &&
        Array.isArray(State.evenementEquipeContext.evenement_equipe.adversaires) &&
        State.evenementEquipeContext.evenement_equipe.adversaires.length === 1) {
      const advNom = State.evenementEquipeContext.evenement_equipe.adversaires[0].adversaire_nom;
      if (advNom && advNom.trim()) labelText += ' · vs ' + advNom.trim();
    }
    DOM.eventBannerLabel().textContent = labelText;
    DOM.eventBannerMeta().textContent  = evt.site_libelle_court || '';

    const compoBase = State.compos.find(c => c.type_compo === 'base');
    const stateEl = DOM.eventBannerState();
    if (compoBase) {
      stateEl.textContent = libelleEtatCompo(compoBase.etat);
      stateEl.className   = 'event-banner__state state-' + compoBase.etat;
    } else {
      stateEl.textContent = 'Aucune compo';
      stateEl.className   = 'event-banner__state';
    }

    renderCompoValidation();
  }

  // Voie 2 (lot 6) — catégorie de la compo courante, pour le masquage
  // par capability (puisJeFaire). En mode U-N3 : ctx.entente.categorie_id
  // (voie déjà utilisée par loadVivier). En legacy mono-catégorie : la
  // constante M14 (cohérent avec tout le reste du fichier, pas une
  // invention). null si rien de résolu → le masquage est fail-safe.
  function _categorieCourante() {
    const ctx = State.evenementEquipeContext;
    if (ctx && ctx.entente && ctx.entente.categorie_id) return ctx.entente.categorie_id;
    if (State.evenementEquipeId) return null; // U-N3 sans entente résolue : prudence
    // legacy : catégorie active du périmètre (résolue au boot), repli null
    // fail-safe — fin du repli M14 en dur (COMPO-REPLI-M14-CATEGORIE).
    return (State.perimetreCat && State.perimetreCat.active) || null;
  }

  // Catégorie de référence pour le calcul « hors catégorie » en mode
  // legacy (pose de joueur + rendu vivier). Point de vérité unique des
  // 5 sites de comparaison, tous déjà gardés en amont par
  // `if (State.evenementEquipeId)` (U-N3 lit `_horsGroupe`, pas ceci).
  // Repli null fail-safe : catégorie non résolue → aucun warning inventé
  // (cf. COMPO-REPLI-M14-CATEGORIE, variante A+).
  function _categorieReference() {
    return (State.perimetreCat && State.perimetreCat.active) || null;
  }

  // Vrai si `joueur` est hors de la catégorie de référence legacy.
  // false si la catégorie n'est pas résolue (fail-safe) — on ne marque
  // jamais un joueur « hors catégorie » sur une référence inconnue.
  function _joueurHorsCategorieLegacy(joueur) {
    const c = _categorieReference();
    return c ? (joueur.categorie_id !== c) : false;
  }

  // Contrôle de validation de la compo (bannière).
  // Cible = compo de base : c'est la compo que le pill d'état ci-dessus
  // reflète déjà (compoBase), pill et bouton restent donc cohérents.
  // La validation passe par valider_composition (RPC capability-gardée,
  // lot 5) ; la dé-validation reste sur unvalidateCompo (hors périmètre lot 5).
  function renderCompoValidation() {
    const host = DOM.compoValidateHost();
    if (!host) return;
    host.innerHTML = '';

    const base = State.compos.find(c => c.type_compo === 'base');
    if (!base) return; // rien à valider tant qu'il n'y a pas de compo de base

    if (base.etat === 'brouillon') {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'compo-validate-btn';
      b.textContent = 'Valider la compo';
      b.addEventListener('click', function () { onValidateCompoClick(base.id); });
      host.appendChild(b);
      // Voie 2 (lot 6) — masquage par capability : seul qui détient
      // valider_compo sur la catégorie de la compo voit le bouton. Le clic
      // passe de toute façon par valider_composition (RPC capability-gardée,
      // lot 5), donc ce masquage est cosmétique et fail-safe : en cas de
      // doute (catégorie non résolue, erreur, pas de droit) on RETIRE le
      // bouton plutôt que de le laisser à tort.
      const _catValid = _categorieCourante();
      if (!_catValid) {
        b.remove();
      } else {
        SupabaseHub.puisJeFaire('valider_compo', _catValid).then(function (ok) {
          if (!ok && b.parentNode) b.remove();
        });
      }
    } else if (base.etat === 'validee') {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'compo-validate-btn compo-validate-btn--undo';
      b.textContent = 'Repasser en brouillon';
      b.addEventListener('click', function () { onUnvalidateCompoClick(base.id); });
      host.appendChild(b);
    }
    // 'utilisee' / 'archivee' : pas de bascule d'état (verrou aval, hors périmètre Compos)

    // v3.11 — le bouton « Retour aux évènements » (ancien, navigation sèche
    // vers la liste, conditionné à l'état validé) est RETIRÉ d'ici : remplacé
    // par la barre de parcours en haut de page (#compo-parcours), toujours
    // visible, avec « ← Fiche évènement » (deep-link ?fiche=<id>, dette
    // SUIVI-COACH-deeplink LEVÉE par evenements-browser v1.54) et « ← Groupe
    // de base ». Voir renderParcours().
  }

  function renderEventSelector() {
    const list = DOM.eventSelectorList();
    if (!list) return;
    list.innerHTML = '';
    if (State.evenements.length === 0) {
      list.innerHTML = '<li class="event-selector__empty">Aucun événement à venir dans les 60 prochains jours</li>';
      return;
    }
    for (const evt of State.evenements) {
      const li = document.createElement('li');
      li.className = 'event-selector__item';
      if (evt.id === State.selectedEvenementId) li.classList.add('is-selected');
      li.innerHTML =
        '<span class="event-selector__date">' + formatDateShort(evt.date_debut) + '</span>' +
        '<span class="event-selector__type">' + libelleTypeEvenement(evt.type_evenement) + '</span>' +
        '<span class="event-selector__label">' + escapeHtml(libelleEvenement(evt)) + '</span>';
      li.addEventListener('click', function () { selectEvenement(evt.id); closeEventSelector(); });
      list.appendChild(li);
    }
  }

  function renderCompoTabs() {
    const container = DOM.compoTabs();
    if (!container) return;
    container.innerHTML = '';

    const compoBase = State.compos.find(c => c.type_compo === 'base');
    const baseTab = document.createElement('button');
    baseTab.type = 'button';
    baseTab.className = 'compo-tabs__tab';
    baseTab.textContent = 'Base';
    if (compoBase) {
      if (compoBase.id === State.selectedCompoId) baseTab.classList.add('is-active');
      baseTab.addEventListener('click', function () { selectCompo(compoBase.id); });
    } else {
      baseTab.classList.add('compo-tabs__tab--placeholder');
      baseTab.title = 'Aucune compo de base créée';
      baseTab.disabled = true;
    }
    container.appendChild(baseTab);

    // v3.12 (6c-6) — ONGLETS PAR MATCH. En mode U-N3 (équipe engagée), on
    // affiche TOUS les matchs de l'équipe (State.matchsDeLequipe) en onglets,
    // même sans compo encore (option A actée). Chaque match est apparié à sa
    // compo éventuelle via compo.evenement_id === match.id (option α). Clic :
    //   - match SANS compo → crée la compo (copie de la base) puis l'ouvre ;
    //   - match AVEC compo → ouvre la compo.
    // Regroupés par phase SI plus d'une phase (sinon à la suite). Un bouton
    // « + » final permet une compo de match « libre » (brouillon, hors match).
    const compoMatchs = State.compos.filter(c => c.type_compo === 'match');
    const compoParMatch = {};   // match.id -> compo
    compoMatchs.forEach(function (c) { if (c.evenement_id) compoParMatch[c.evenement_id] = c; });

    if (State.evenementEquipeId && Array.isArray(State.matchsDeLequipe)) {
      const matchs = State.matchsDeLequipe;
      const phases = [];
      matchs.forEach(function (m) {
        const p = m.phase_libelle || '';
        if (phases.indexOf(p) === -1) phases.push(p);
      });
      const plusieursPhases = phases.filter(Boolean).length > 1;

      const appendMatchTab = function (m) {
        const compo = compoParMatch[m.id] || null;
        const tab = document.createElement('button');
        tab.type = 'button';
        tab.className = 'compo-tabs__tab';
        const libMatch = (m.adversaire_nom && m.adversaire_nom.trim())
          ? ('vs ' + m.adversaire_nom.trim())
          : (m.libelle || 'Match');
        if (compo) {
          if (compo.id === State.selectedCompoId) tab.classList.add('is-active');
          tab.textContent = libMatch;
          tab.title = 'Compo de match : ' + libMatch;
          tab.addEventListener('click', function () { selectCompo(compo.id); });
        } else {
          // Onglet « à faire » : style placeholder, clic = créer (copie base)
          tab.classList.add('compo-tabs__tab--todo');
          tab.textContent = libMatch;
          tab.title = compoBase
            ? 'Créer la compo de ce match (copie de la base)'
            : "Crée d'abord la compo de base";
          tab.disabled = !compoBase;
          tab.addEventListener('click', function () { onCreateMatchCompo(m.id); });
        }
        container.appendChild(tab);
      };

      if (plusieursPhases) {
        phases.forEach(function (p) {
          if (p) {
            const sep = document.createElement('span');
            sep.className = 'compo-tabs__phase';
            sep.textContent = p;
            container.appendChild(sep);
          }
          matchs.filter(function (m) { return (m.phase_libelle || '') === p; })
                .forEach(appendMatchTab);
        });
      } else {
        matchs.forEach(appendMatchTab);
      }

      // ADVERSAIRE-MATCH-SIMPLE (suite, demande Manu 20/07) : quand il n'y a
      // AUCUN match enfant (matchs.length === 0 — cas mono-adversaire créé
      // via le « + » libre, cf. onCreateMatchCompo(null)), la ou les compo(s)
      // de match existantes restaient jusqu'ici invisibles (compoParMatch
      // n'est consulté que par appendMatchTab, jamais appelé dans ce cas).
      // On leur donne un onglet, nommé avec l'adversaire mono-résolu si
      // disponible (même source que le bandeau), repli « Match » sinon.
      if (matchs.length === 0) {
        const advCtx = State.evenementEquipeContext && State.evenementEquipeContext.evenement_equipe
          ? State.evenementEquipeContext.evenement_equipe.adversaires : null;
        const advNomUnique = (Array.isArray(advCtx) && advCtx.length === 1 && advCtx[0].adversaire_nom
          && advCtx[0].adversaire_nom.trim()) ? advCtx[0].adversaire_nom.trim() : null;
        compoMatchs
          .filter(function (c) { return c.evenement_id === State.selectedEvenementId; })
          .forEach(function (c) {
            const tab = document.createElement('button');
            tab.type = 'button';
            tab.className = 'compo-tabs__tab';
            const lib = advNomUnique ? ('vs ' + advNomUnique) : 'Match';
            if (c.id === State.selectedCompoId) tab.classList.add('is-active');
            tab.textContent = lib;
            tab.title = 'Compo de match : ' + lib;
            tab.addEventListener('click', function () { selectCompo(c.id); });
            container.appendChild(tab);
          });
      }
    } else {
      // Mode legacy (pas d'équipe engagée) : onglets compos de match bruts
      compoMatchs.sort((a, b) => (a.created_at || '').localeCompare(b.created_at || ''));
      for (const m of compoMatchs) {
        const tab = document.createElement('button');
        tab.type = 'button';
        tab.className = 'compo-tabs__tab';
        if (m.id === State.selectedCompoId) tab.classList.add('is-active');
        tab.textContent = libelleEvenement(State.evenements.find(e => e.id === m.evenement_id)) || 'Match';
        tab.addEventListener('click', function () { selectCompo(m.id); });
        container.appendChild(tab);
      }
    }

    const addTab = document.createElement('button');
    addTab.type = 'button';
    addTab.className = 'compo-tabs__tab compo-tabs__tab--add';
    addTab.textContent = '+';
    addTab.title = compoBase ? 'Créer une compo de match libre (brouillon, hors match planifié)' : "Crée d'abord une compo de base";
    addTab.disabled = !compoBase;
    addTab.addEventListener('click', function () { onCreateMatchCompo(null); });
    container.appendChild(addTab);
  }

  function renderFillIndicator() {
    const el = DOM.fillIndicator();
    if (!el) return;
    const compo = State.compos.find(c => c.id === State.selectedCompoId);
    if (!compo) {
      el.className = 'fill-indicator';
      el.innerHTML = '<em style="color: var(--ink-mute);">Aucune composition sélectionnée</em>';
      return;
    }
    const c = compteurs();
    // COMPO-MULTI-FORMAT (pt 225) — les dénominateurs suivent le format de la
    // rencontre (15/8 en XV, 7/6 en VII, 5/4 en V…) au lieu des constantes XV.
    const _nbTit   = _postesCourants().length || NB_TITULAIRES_XV;
    const _nbRempl = _nbRemplacantsCourant();
    const ratio = c.titulaires / _nbTit;
    let colorClass = 'fill-low';
    if (ratio >= 0.9)      colorClass = 'fill-high';
    else if (ratio >= 0.6) colorClass = 'fill-mid';
    el.className = 'fill-indicator ' + colorClass;
    el.innerHTML =
      '<strong>' + c.titulaires + ' / ' + _nbTit + ' postes pourvus</strong>' +
      '&nbsp;·&nbsp; ' + c.remplacants + ' / ' + _nbRempl + ' remplaçants' +
      (compo.type_compo === 'match' ? '&nbsp;·&nbsp; ' + c.modifs + ' modification' + (c.modifs > 1 ? 's' : '') + ' vs base' : '');

    // v3.98 (COMPO-HORS-FORMAT, D1) — bandeau + bouton « Mettre sur le banc ».
    const hors = _titulairesHorsFormat();
    if (hors.length) {
      const noms = hors.map(function (cj) {
        const j = getJoueurVivier(cj.joueur_id) || {};
        const p = getPoste(cj.poste_id) || {};
        return escapeHtml(((j.nom || '') + ' ' + (j.prenom || '')).trim() || '?') +
          ' (' + escapeHtml(p.libelle_court || p.code || 'poste ?') + ')';
      }).join(', ');
      el.className = 'fill-indicator fill-low';
      el.innerHTML +=
        '<div class="fill-hors-format" style="margin-top:6px;display:flex;flex-wrap:wrap;align-items:center;gap:8px;">' +
          '<span>⚠ ' + hors.length + ' joueur' + (hors.length > 1 ? 's placés' : ' placé') +
          ' sur un poste de l\'ancien format : ' + noms + '.</span>' +
          '<button type="button" id="btn-hors-format-banc" class="btn">Mettre sur le banc</button>' +
        '</div>';
      const btn = document.getElementById('btn-hors-format-banc');
      if (btn) btn.addEventListener('click', function () {
        btn.disabled = true;
        onMettreHorsFormatAuBanc().finally(function () { btn.disabled = false; });
      });
    }
  }

  // ============================================================
  // 5. RENDU — Vue Liste (XV + Remplaçants)
  // ============================================================

  function renderEditorArea() {
    const el = DOM.editorArea();
    if (!el) return;

    if (!State.selectedEvenementId) {
      el.innerHTML = '<div class="editor-area__placeholder">Sélectionnez un événement pour commencer.</div>';
      return;
    }
    if (State.compos.length === 0) {
      el.innerHTML =
        '<div class="editor-area__empty">' +
          '<p class="editor-area__empty-title">Aucune composition créée pour cet événement.</p>' +
          '<p class="editor-area__empty-text">Commence par créer la compo de base (plan A, J-7).</p>' +
          '<button type="button" id="btn-create-base" class="editor-area__cta">Créer la compo de base</button>' +
        '</div>';
      const btn = document.getElementById('btn-create-base');
      if (btn) btn.addEventListener('click', onCreateBaseClick);
      return;
    }
    const compo = State.compos.find(c => c.id === State.selectedCompoId);
    if (!compo) {
      el.innerHTML = '<div class="editor-area__placeholder">Cliquez sur un onglet de composition pour l\'afficher.</div>';
      return;
    }

    // v3.15 (Vue Terrain, étape A) — aiguillage d'affichage. En mode
    // 'terrain', on projette la compo courante sur le terrain (lecture
    // seule) et on sort. Le chemin 'liste' ci-dessous est strictement
    // inchangé (mêmes gardes au-dessus, même bloc view-liste, même
    // bindSlotHandlers) → invariant recetté préservé.
    if (State.viewMode === 'terrain') {
      renderEditorTerrain(el, compo);
      return;
    }

    // L1 (Suivi live éducateur seul, D1-D4) — aiguillage d'affichage.
    // En mode 'suivi', écran de saisie live (compo de match uniquement,
    // D2). Le chemin 'liste' ci-dessous reste strictement inchangé.
    if (State.viewMode === 'suivi') {
      renderEditorSuivi(el, compo);
      return;
    }

    // pt 53 (Rapport de match v1, lecture seule du déduit) — aiguillage.
    // En mode 'rapport', on lit la chronologie du match et on agrège
    // côté front (score / familles / substitutions / temps de jeu).
    // Aucune écriture. Le chemin 'liste' ci-dessous reste inchangé.
    if (State.viewMode === 'rapport') {
      renderEditorRapport(el, compo);
      return;
    }

    // COMPO-MULTI-FORMAT (pt 225) — la feuille suit le format de la rencontre.
    // Avant : titre « XV de départ » en dur + boucle sur TOUS les postes
    // chargés + NB_REMPLACANTS figé à 8. Depuis sql_207 la table postes porte
    // 24 lignes de terrain (15 latéralisés + 4 génériques + 5 neutres du V) :
    // sans filtre, la feuille affichait 24 slots titulaires quel que soit le
    // format. Décision Manu (Q2) : titre NEUTRE « Titulaires (n) », qui vaut
    // pour tout format y compris le V sans nomenclature de postes.
    const _postesFmt   = _postesCourants();
    const _metaFmt     = _metaFormatCourant();
    const _nbRempl     = _nbRemplacantsCourant();
    const _numDepart   = _numDepartRemplacants();   // 1er numéro de remplaçant (v3.85)

    let html = '<div class="view-liste">';
    html += '<section class="view-liste__section">';
    html +=   '<h3 class="view-liste__title">Titulaires '
            +   '<span class="view-liste__count">(' + _postesFmt.length + ')</span>'
            +   ' <span class="view-liste__fmt">· ' + escapeHtml(_metaFmt.label) + '</span>'
            + '</h3>';
    html +=   '<ul class="view-liste__slots">';
    _postesFmt.forEach(function (poste, idx) { html += renderSlotPoste(poste, _numeroTitulaire(poste, idx)); });
    html +=   '</ul>';
    html += '</section>';

    const remplacants = State.compoJoueurs.filter(cj => cj.role === 'remplacant')
      .sort((a, b) => (a.ordre_remplacement || a.numero_maillot || 99) - (b.ordre_remplacement || b.numero_maillot || 99));
    html += '<section class="view-liste__section">';
    html +=   '<h3 class="view-liste__title">Remplaçants <span class="view-liste__count">(' + remplacants.length + '/' + _nbRempl + ')</span></h3>';
    html +=   '<ul class="view-liste__slots view-liste__slots--remplacants">';
    for (let i = 0; i < _nbRempl; i++) {
      // Numérotation continue après les titulaires du format (16+ en XV,
      // 8+ en VII, 6+ en V…) au lieu d'un 16 codé en dur.
      html += renderSlotRemplacant(_numDepart + i, remplacants[i]);
    }
    html +=   '</ul>';
    html += '</section>';

    // pt 214 — Section STAFF (lecture seule) : le staff convoqué au groupe N2
    // ne joue pas (pas de numéro, pas de poste, pas de DnD), on l'affiche en
    // fin de feuille. Masquée si aucun staff convoqué (hors U-N3 notamment).
    if (State.staffConvoque && State.staffConvoque.length > 0) {
      html += '<section class="view-liste__section view-liste__section--staff">';
      html +=   '<h3 class="view-liste__title">Staff <span class="view-liste__count">(' + State.staffConvoque.length + ')</span></h3>';
      html +=   '<ul class="view-liste__slots view-liste__slots--staff">';
      State.staffConvoque.forEach(function (s) {
        var nomAff = ((s.prenom || '') + ' ' + (s.nom || '')).trim() || '(sans nom)';
        html += '<li class="view-liste__slot view-liste__slot--staff">'
              +   '<span class="view-liste__staff-name">' + escapeHtml(nomAff) + '</span>'
              + '</li>';
      });
      html +=   '</ul>';
      html += '</section>';
    }

    html += '</div>';
    el.innerHTML = html;

    bindSlotHandlers();
  }

  // ════════════════════════════════════════════════════════════
  // L2/3a (Suivi live éducateur seul) — CHRONO de rencontre.
  // D2 : compo de MATCH uniquement. D3 : adversaire résolu via
  // State.matchsDeLequipe (compo.evenement_id === match.id, option α).
  // D4 : ▶ Coup d'envoi fonctionnel. Chrono persistant (C12-n) :
  //   config durées (avant coup d'envoi) + minutes recalculées depuis
  //   les horodatages (survit au rechargement) + pause/reprise/mi-temps/
  //   fin. Mode rebours + score = 3b. Voie coach (actionChronoCoach /
  //   getChronoRencontreCoach). Aucune minute figée (I-esprit).
  // ════════════════════════════════════════════════════════════

  // Objet de contrôle du chrono — état runtime + interval d'affichage.
  // Hors State (transient, lié à l'écran). Cycle de vie : armé à
  // l'entrée de l'onglet Suivi (match en cours), désarmé en sortie /
  // re-rendu — pas de fuite d'interval.
  var SuiviChrono = {
    intervalId: null,
    evtId: null,         // UUID du MATCH piloté
    etat: null,          // dernier état lu (objet RPC) ou null
    score: { mom: 0, adv: 0 },  // L2/3b — score calculé (jamais stocké, I1)
    lignes: [],                 // #3 — dernière chronologie lue (calcul état terrain)
    nomNous: 'Nous',            // amélioration 2 — vrais noms d'équipes
    nomAdv: 'Adversaire',
    busy: false,         // garde anti-double-clic pendant une action

    desarmer: function () {
      if (this.intervalId) { clearInterval(this.intervalId); this.intervalId = null; }
    },

    // Minutes/secondes écoulées de la période courante, en tenant
    // compte des pauses. Recalcul pur depuis les horodatages.
    secondesEcoulees: function () {
      var e = this.etat;
      if (!e || !e.debut_periode_at) return 0;
      var debut = new Date(e.debut_periode_at).getTime();
      var maintenant = Date.now();
      var pauseEnCours = 0;
      if (e.en_pause && e.pause_depuis_at) {
        pauseEnCours = Math.floor((maintenant - new Date(e.pause_depuis_at).getTime()) / 1000);
      }
      var brut = Math.floor((maintenant - debut) / 1000);
      var net = brut - (e.pause_cumul_secondes || 0) - pauseEnCours;
      return net > 0 ? net : 0;
    },

    // L2/3b — durée (secondes) de la période courante, depuis la config.
    dureePeriodeSecondes: function () {
      var e = this.etat;
      if (!e || !Array.isArray(e.durees_periodes)) return 0;
      var idx = (e.periode_courante || 1) - 1;
      var min = e.durees_periodes[idx];
      return (min > 0 ? min : 0) * 60;
    },

    // L2/3b — temps à AFFICHER selon le mode : écoulé, ou rebours
    // (durée période − écoulé, borné à 0). Le mode vient de l'état persistant.
    secondesAffichees: function () {
      var ecoule = this.secondesEcoulees();
      var e = this.etat;
      if (e && e.mode_affichage === 'rebours') {
        var d = this.dureePeriodeSecondes();
        var reste = d - ecoule;
        return reste > 0 ? reste : 0;
      }
      return ecoule;
    },

    estRebours: function () {
      return !!(this.etat && this.etat.mode_affichage === 'rebours');
    }
  };

  function _fmtMMSS(totalSec) {
    var m = Math.floor(totalSec / 60);
    var s = totalSec % 60;
    return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
  }

  // v3.72 (T2) — durées des périodes (minutes) : config du chrono en base,
  // sinon le défaut historique de l'écran de config [30, 30].
  function _dureesPeriodes() {
    var e = SuiviChrono.etat;
    // Chrono jamais lancé : les durées en cours de saisie dans le formulaire
    // de config font foi (sinon la période proposée en manuel serait fausse).
    if ((!e || !e.coup_envoi_at) && document.querySelector('#chrono-durees .chrono-duree')) {
      return _lireDureesConfig();
    }
    return (e && Array.isArray(e.durees_periodes) && e.durees_periodes.length)
      ? e.durees_periodes : [30, 30];
  }
  // Minutes écoulées AVANT la période `per` (somme des durées précédentes).
  function _decalageMinutes(per) {
    var d = _dureesPeriodes();
    var p = (per > 0) ? per : 1;
    var cumul = 0;
    for (var i = 0; i < p - 1 && i < d.length; i++) cumul += (d[i] > 0 ? d[i] : 0);
    return cumul;
  }
  // Période proposée pour une minute cumulée (1' → P1 ; 36' → P2 si 2×35).
  // Au-delà de la durée totale : dernière période. Modifiable par l'utilisateur
  // (le temps additionnel d'une période est indiscernable par la minute seule).
  function _periodeDeMinute(minute) {
    var d = _dureesPeriodes();
    var cumul = 0;
    for (var i = 0; i < d.length; i++) {
      cumul += (d[i] > 0 ? d[i] : 0);
      if (minute <= cumul) return i + 1;
    }
    return d.length || 1;
  }
  // Minute EN COURS lue sur le chrono (cumulée) : 0:10 → 1', 34:30 → 35'.
  function _minuteChrono() {
    var per = (SuiviChrono.etat && SuiviChrono.etat.periode_courante) ? SuiviChrono.etat.periode_courante : 1;
    return _decalageMinutes(per) + Math.floor(SuiviChrono.secondesEcoulees() / 60) + 1;
  }
  // Une période tourne-t-elle (palette « chrono » utilisable) ?
  function _chronoEnCours() {
    var e = SuiviChrono.etat;
    return !!(e && e.coup_envoi_at && e.debut_periode_at && !e.termine_at);
  }

  // Amélioration 1 — texte du chrono avec TEMPS ADDITIONNEL. Au-delà de
  // la durée réglementaire de la période, le chrono ne s'arrête pas :
  //   mode écoulé  : « 30:00 +2:15 » (durée figée + dépassement)
  //   mode rebours : « 00:00 +2:15 » (rebours à 0 + dépassement)
  // Renvoie { principal, additionnel } (additionnel = '' si pas de dépassement).
  function _tempsAffiche() {
    var ecoule = SuiviChrono.secondesEcoulees();
    var d = SuiviChrono.dureePeriodeSecondes();
    var rebours = SuiviChrono.estRebours();
    var depassement = (d > 0 && ecoule > d) ? (ecoule - d) : 0;
    var principal;
    if (rebours) {
      var reste = d - ecoule;
      principal = _fmtMMSS(reste > 0 ? reste : 0);
    } else {
      // v3.72 (T2) — temps CUMULÉ du match : la 2ᵉ période démarre à la
      // durée de la 1ʳᵉ (35:00 en M16), etc. Le rebours reste par période.
      var decalage = _decalageMinutes(SuiviChrono.etat ? SuiviChrono.etat.periode_courante : 1) * 60;
      principal = _fmtMMSS(decalage + (depassement > 0 ? d : ecoule));
    }
    return {
      principal: principal,
      additionnel: depassement > 0 ? ('+' + _fmtMMSS(depassement).replace(/^0/, '')) : ''
    };
  }

  // L2/3b — score calculé (somme valeur_points par camp, hors annulées).
  // Réplique calculerScore de suivi-app.js (I1 : jamais stocké en live).
  function _calculerScore(lignes) {
    var mom = 0, adv = 0;
    if (lignes && lignes.length) {
      for (var i = 0; i < lignes.length; i++) {
        var l = lignes[i];
        if (!l || l.annule === true) continue;
        var pts = (typeof l.valeur_points === 'number') ? l.valeur_points : 0;
        if (!pts) continue;
        if (l.equipe_concernee === 'adverse') adv += pts;
        else mom += pts;
      }
    }
    return { mom: mom, adv: adv };
  }

  // L3a — Référentiel observables Cat A, FETCHÉ une fois depuis
  // data/observables-match.json (cible : éditable en admin plus tard,
  // chantier OBSERVABLES-ADMIN). Mémo runtime ; dégradation honnête si
  // le fetch échoue (palette indisponible, le chrono reste utilisable).
  var SuiviObs = {
    catA: null,        // { score:[], discipline:[], mouvement:[], jeu_collectif:[] } ou null
    catB: null,        // { tranche: [{libelle}, …], … } ou null (L5)
    charge: false,
    enCours: false,
    _cbQueue: [],      // callbacks en attente pendant un chargement (fix pt 55)
    charger: function (cb) {
      if (this.charge) { if (cb) cb(this.catA); return; }
      // FIX pt 55 : si un chargement est déjà en cours, on EMPILE le callback
      // au lieu de le jeter (sinon les appels multiples — tournoi + phases +
      // queue matchs — perdaient leur cb, d'où des zones jamais peintes).
      if (this.enCours) { if (cb) this._cbQueue.push(cb); return; }
      this.enCours = true;
      if (cb) this._cbQueue.push(cb);
      var self = this;
      function _vider(arg) {
        var q = self._cbQueue; self._cbQueue = [];
        for (var i = 0; i < q.length; i++) { try { q[i](arg); } catch (e) {} }
      }
      fetch('data/observables-match.json', { cache: 'no-store' })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (d) {
          self.catA = (d && d.categorie_A) ? d.categorie_A : null;
          self.catB = (d && d.categorie_B_pre_suggestions) ? d.categorie_B_pre_suggestions : null;
          self.charge = true; self.enCours = false;
          _vider(self.catA);
        })
        .catch(function () {
          self.charge = true; self.enCours = false; self.catA = null; self.catB = null;
          _vider(null);
        });
    },
    // L4/L5 — libellé d'un observable par son uuid (catA) ou slug (catB).
    // v3.72 — liste à plat des observables Cat A, avec leur famille. Couvre
    // les familles v1.1 (score, discipline, mouvement, jeu_collectif) ET v1.2
    // (score_rate, conquete.touche/melee, technique). [] si non chargé.
    plats: function () {
      var out = [];
      if (!this.catA) return out;
      var familles = ['score', 'score_rate', 'discipline', 'mouvement', 'jeu_collectif', 'technique',
                      'faute_technique',    // v3.77
                      'actions_marquantes'];   // v3.90 — socle fixe
      for (var f = 0; f < familles.length; f++) {
        var arr = this.catA[familles[f]];
        if (!Array.isArray(arr)) continue;
        for (var i = 0; i < arr.length; i++) if (arr[i] && arr[i].uuid) out.push({ o: arr[i], famille: familles[f] });
      }
      var cq = this.catA.conquete;
      if (cq && typeof cq === 'object') {
        ['touche', 'melee'].forEach(function (ph) {
          if (!Array.isArray(cq[ph])) return;
          cq[ph].forEach(function (o) { if (o && o.uuid) out.push({ o: o, famille: 'conquete' }); });
        });
      }
      // v3.80 — jeu au pied (référentiel v1.3), dans l'ordre des contextes.
      _contextesPied().forEach(function (ctx) {
        var arr = this.catA.jeu_au_pied[ctx.code];
        if (!Array.isArray(arr)) return;
        arr.forEach(function (o) { if (o && o.uuid) out.push({ o: o, famille: 'jeu_au_pied' }); });
      }, this);
      return out;
    },
    // v3.72 — observable Cat A par uuid ({o, famille}) ou null.
    trouver: function (observableId) {
      var p = this.plats();
      for (var i = 0; i < p.length; i++) if (p[i].o.uuid === observableId) return p[i];
      return null;
    },
    libelle: function (observableId) {
      if (!observableId) return null;
      // v3.76 — faute : 'obs-A-faute-<id types_faute>' → libellé de la pioche.
      if (observableId.indexOf(_PREFIXE_FAUTE) === 0) {
        var lf = SuiviFautes.libelles[observableId.slice(_PREFIXE_FAUTE.length)];
        return { libelle: 'Faute — ' + (lf || 'type retiré'), icone: '🚩' };
      }
      // v3.90 — action marquante AJOUTÉE par la catégorie (hors socle).
      if (observableId.indexOf(_PREFIXE_MARQ) === 0 && !(this.catA && this.trouver(observableId))) {
        var lm = SuiviMarq.libelles[observableId.slice(_PREFIXE_MARQ.length)];
        return { libelle: lm || 'Action marquante retirée', icone: '⭐' };
      }
      if (this.catA) {
        var t = this.trouver(observableId);
        if (t) {
          // Conquête : libellé long (« Touche — Gagnée propre ») ; les autres
          // gardent le libellé court historique.
          var lib = ((t.famille === 'conquete' || t.famille === 'jeu_au_pied') && t.o.libelle_long) ? t.o.libelle_long : t.o.libelle_court;
          if (t.famille === 'jeu_au_pied') return { libelle: lib, icone: '🦶' };   // v3.80
          return { libelle: lib, icone: t.o.icone || '' };
        }
      }
      // v4.01 — codes du codage vidéo (js/codage-ref.js).
      if (window.CodageRef && window.CodageRef.estNouveau(observableId)) {
        return { libelle: window.CodageRef.libelle(observableId), icone: '🎬' };
      }
      if (observableId.indexOf('obs-B-') === 0 && this.catB) {
        for (var cle in this.catB) {
          var liste = this.catB[cle];
          if (Array.isArray(liste)) {
            for (var j = 0; j < liste.length; j++) {
              if (liste[j] && _slugObsB(liste[j].libelle) === observableId) {
                return { libelle: liste[j].libelle, icone: '📝' };
              }
            }
          }
        }
        return { libelle: 'Observation', icone: '📝' };
      }
      return null;
    },
    // L5 — observables Cat B pour une équipe (tranche déduite du nom ;
    // repli M-14_F-15). Édition admin = chantier OBSERVABLES-ADMIN.
    observablesB: function (nomEquipe) {
      if (!this.catB) return [];
      var n = (nomEquipe || '').toUpperCase();
      var cle = null;
      if (/M-?16|M-?19/.test(n)) cle = 'M-16_M-19';
      else if (/F-?18/.test(n)) cle = 'F-18';
      else if (/M-?14|F-?15/.test(n)) cle = 'M-14_F-15';
      else if (/M-?6|M-?8|M-?10|M-?12|EDR/.test(n)) cle = 'EDR_M-6_M-8_M-10_M-12';
      else if (/\+ ?18|SENIOR|SEN/.test(n)) cle = 'M+18_F+18';
      if (!cle || !this.catB[cle]) cle = 'M-14_F-15';
      return Array.isArray(this.catB[cle]) ? this.catB[cle] : [];
    }
  };

  // L5 — slug stable d'un observable Cat B depuis son libellé.
  function _slugObsB(libelle) {
    var s = (libelle || '').toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    return 'obs-B-' + (s || 'obs');
  }

  // Résout l'adversaire du match porté par la compo (point parké L1) :
  // l'objet COMPO ne porte pas adversaire_nom — c'est l'objet MATCH
  // (State.matchsDeLequipe) qui le porte, apparié par evenement_id.
  function _adversaireDeCompo(compo) {
    var m = (Array.isArray(State.matchsDeLequipe))
      ? State.matchsDeLequipe.find(function (x) { return x.id === compo.evenement_id; })
      : null;
    if (m && m.adversaire_nom && m.adversaire_nom.trim()) return 'vs ' + m.adversaire_nom.trim();
    if (compo.adversaire_nom && compo.adversaire_nom.trim()) return 'vs ' + compo.adversaire_nom.trim();
    return compo.libelle || 'Match à suivre';
  }

  // Amélioration 2 — noms COURTS des deux équipes pour le score
  // (« MOM/ADV » remplacés par les vrais noms ; MOM est faux pour une
  // entente SAR/ASCS). Notre équipe = contexte de la compo ; adversaire
  // = objet match (State.matchsDeLequipe).
  function _nomNotreEquipe() {
    var c = State.evenementEquipeContext;
    if (c && c.equipe) {
      return (c.equipe.nom_officiel || c.equipe.libelle_court || c.equipe.code || 'Nous');
    }
    return 'Nous';
  }
  function _nomAdversaireCourt(compo) {
    var m = (compo && Array.isArray(State.matchsDeLequipe))
      ? State.matchsDeLequipe.find(function (x) { return x.id === compo.evenement_id; })
      : null;
    if (m && m.adversaire_nom && m.adversaire_nom.trim()) return m.adversaire_nom.trim();
    if (compo && compo.adversaire_nom && compo.adversaire_nom.trim()) return compo.adversaire_nom.trim();
    return 'Adversaire';
  }

  // Habillage du cadre suivi (rappel charte réseaux sociaux) : 'mom' ou
  // 'entente'. Confort d'affichage runtime, défaut 'mom'. Ne touche QUE
  // le bandeau + liseré ; l'intérieur sombre est inchangé.
  var SuiviHabillage = { choix: 'mom' };

  // Helper factorisé (v3.44) : bandeau « charte réseaux » réutilisé par
  // les vues Suivi et Terrain. logo + nom équipe + sous-titre + toggle.
  function _habillageCourant() {
    return (SuiviHabillage.choix === 'entente') ? 'entente' : 'mom';
  }
  function _logoHabillage(hab) {
    return (hab === 'entente') ? 'assets/logo-entente.png' : 'assets/ecusson-mom.png';
  }
  // ── v3.88 — LOGOS-ENTENTE-BANDEAU (retour terrain M16, 09/10/2026) ──
  // En habillage ENTENTE, le bandeau (Suivi, Rapport match/phase/tournoi,
  // PDF = impression du même DOM, Terrain) affiche la rangée des logos des
  // CLUBS de l'entente au lieu de logo-entente.png. Décisions Manu 09/10 :
  //   • source = BASE : ententes.club_principal_id + clubs_partenaires_ids
  //     (exposés par getEvenementEquipeContext, supabase-client v1.90),
  //     résolus en nom_court via SupabaseHub.getClubs() (1 appel, mis en
  //     cache) puis en logo via _CLUBS_ENTENTE (même table que l'export) ;
  //   • exception M16 RÉGIONALE : l'entente M16 porte 6 clubs en base mais
  //     l'équipe Rég n'en engage que 4 → filtre sur _CLUBS_REG (même liste
  //     que l'export compo). Détection : entente.code « ENTENTE-M16-… » ET
  //     libellé/nom officiel de l'équipe contenant « Reg » / « Rég » (mot
  //     entier) — seule donnée disponible, tracée comme telle ;
  //   • appliqué PARTOUT où le bandeau est utilisé (Terrain compris) ;
  //   • recette 09/10 : M16 Nat + Rég VERTES ; périmètre RESTREINT à
  //     l'entente M16 — M14, M18 et autres gardent logo-entente.png.
  // Dégradation honnête : entente Solo / < 2 clubs résolus / clubs pas
  // encore chargés → logo-entente.png comme avant. Club sans logo connu →
  // pastille texte (nom_court), jamais de club omis ni inventé.
  // Ordre d'affichage = _ORDRE_CLUBS (identique à l'export compo).
  var ClubsEntente = { parId: null, enCours: null };
  function _chargerClubsEntente() {
    if (ClubsEntente.parId || ClubsEntente.enCours) return ClubsEntente.enCours;
    if (!window.SupabaseHub || typeof SupabaseHub.getClubs !== 'function') return null;
    ClubsEntente.enCours = Promise.resolve(SupabaseHub.getClubs()).then(function (rows) {
      var m = new Map();
      (Array.isArray(rows) ? rows : []).forEach(function (c) { if (c && c.id) m.set(c.id, c); });
      ClubsEntente.parId = m;
      // Repeint les bandeaux déjà affichés (rendu synchrone avant chargement).
      document.querySelectorAll('[data-logos-entente]').forEach(function (n) {
        n.innerHTML = _logosBandeauHTML(_habillageCourant());
      });
    }).catch(function (err) {
      console.warn('MOM Hub: chargement clubs pour logos entente échoué (non bloquant)', err);
      ClubsEntente.enCours = null;
    });
    return ClubsEntente.enCours;
  }
  function _estEquipeM16Reg(ctx) {
    var ent = ctx && ctx.entente, eq = ctx && ctx.equipe;
    if (!ent || !/^ENTENTE-M16-/i.test(String(ent.code || ''))) return false;
    var lib = [eq && eq.libelle_court, eq && eq.nom_officiel].filter(Boolean).join(' ');
    return /(^|[^a-zà-ÿ])r[ée]g(ionale)?([^a-zà-ÿ]|$)/i.test(lib);
  }
  // Clubs de l'entente du contexte courant : [{ key, nom, asset|null }] ou
  // null si indéterminable (contexte / clubs non chargés).
  function _clubsEntenteCourants() {
    var ctx = State.evenementEquipeContext;
    var ent = ctx && ctx.entente;
    if (!ent) return null;
    if (!ClubsEntente.parId) { _chargerClubsEntente(); return null; }
    var ids = [ent.club_principal_id].concat(Array.isArray(ent.clubs_partenaires_ids) ? ent.clubs_partenaires_ids : []);
    var vus = {}, out = [];
    ids.forEach(function (id) {
      var c = id ? ClubsEntente.parId.get(id) : null;   // (appelé seulement pour M16)
      if (!c) return;
      var k = _clubKey(c.nom_court);
      if (k === 'selestat') k = 'sélestat';
      if (!k || vus[k]) return;
      vus[k] = true;
      out.push({ key: k, nom: c.nom_court, asset: _CLUBS_ENTENTE[k] ? _CLUBS_ENTENTE[k].asset : null });
    });
    if (_estEquipeM16Reg(ctx)) {
      out = out.filter(function (c) { return _CLUBS_REG.indexOf(c.key) !== -1; });
    }
    out.sort(function (a, b) {
      var ia = _ORDRE_CLUBS.indexOf(a.key), ib = _ORDRE_CLUBS.indexOf(b.key);
      return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
    });
    return out;
  }
  // Périmètre (recette Manu 09/10) : logos clubs pour l'entente M16 UNIQUEMENT
  // (Nat + Rég). M14, M18 et autres ententes gardent logo-entente.png.
  function _estEntenteM16(ctx) {
    var ent = ctx && ctx.entente;
    return !!ent && /^ENTENTE-M16-/i.test(String(ent.code || ''));
  }
  function _logosBandeauHTML(hab) {
    if (hab === 'entente' && _estEntenteM16(State.evenementEquipeContext)) {
      var clubs = _clubsEntenteCourants();
      if (clubs && clubs.length >= 2) {
        return clubs.map(function (c) {
          return c.asset
            ? '<img class="view-suivi__logo view-suivi__logo--club" src="' + escapeHtml(c.asset) + '" alt="' + escapeHtml(c.nom) + '" title="' + escapeHtml(c.nom) + '">'
            : '<span class="view-suivi__logo view-suivi__logo--club view-suivi__logo--txt" title="' + escapeHtml(c.nom) + '">' + escapeHtml(c.nom) + '</span>';
        }).join('');
      }
    }
    return '<img class="view-suivi__logo" src="' + _logoHabillage(hab) + '" alt="" aria-hidden="true">';
  }

  function _bandeauHTML(nomEq, sousTitre) {
    var hab = _habillageCourant();
    return '<div class="view-suivi__bandeau">' +
        '<div class="view-suivi__brand">' +
          '<span class="view-suivi__logos" data-logos-entente>' + _logosBandeauHTML(hab) + '</span>' +
          '<div class="view-suivi__brand-txt">' +
            '<div class="view-suivi__brand-eq">' + escapeHtml(nomEq || '') + '</div>' +
            '<div class="view-suivi__brand-sub">' + escapeHtml(sousTitre || '') + '</div>' +
          '</div>' +
        '</div>' +
        '<div class="view-suivi__habillage" role="group" aria-label="Habillage">' +
          '<button type="button" class="view-suivi__hbtn" data-hab="mom"' + (hab === 'mom' ? ' aria-pressed="true"' : '') + '>MOM</button>' +
          '<button type="button" class="view-suivi__hbtn" data-hab="entente"' + (hab === 'entente' ? ' aria-pressed="true"' : '') + '>Entente</button>' +
        '</div>' +
      '</div>';
  }
  // Câble le toggle d'habillage ; au changement, exécute rerender().
  function _bindHabillageToggle(racine, rerender) {
    if (!racine) return;
    racine.querySelectorAll('.view-suivi__hbtn').forEach(function (b) {
      b.addEventListener('click', function () {
        var h = b.getAttribute('data-hab');
        if (h && h !== SuiviHabillage.choix) {
          SuiviHabillage.choix = h;
          if (typeof rerender === 'function') rerender();
        }
      });
    });
  }

  // ════════════════════════════════════════════════════════════
  // v3.61 — LIENS À PARTAGER (SUIVI-LIEN-COACH-MIGRATION).
  // Encart « Liens à partager » de l'onglet Suivi : génère / copie /
  // partage / régénère le lien BÉNÉVOLE (role='saisie') et le lien
  // SPECTATEUR (role='spectateur'). Logique RÉPLIQUÉE fidèlement de la
  // vignette (evenements-browser.js renderSuiviRencontreBloc /
  // renderSpectateurAcces / suivi*/spect* — qui disparaît en v1.60).
  // Isolé dans cet objet : ZÉRO retouche de la saisie live (chrono /
  // score / palette / historique). evtId attendu = compo.evenement_id
  // (UUID du MATCH, option α). Module bénévole suivi.html INTANGIBLE :
  // on n'émet que les liens qu'il consomme (?t=<jeton>).
  // ════════════════════════════════════════════════════════════
  var SuiviLiens = {
    // État courant (un seul match affiché à la fois dans l'éditeur).
    evtId: null,
    // Lien 'saisie' actif : { token, expire_le, url } | null.
    // Pré-rempli au montage via getLienSaisieActif (persistance entre
    // visites) ; mis à jour après génération/régénération.
    saisie: null,
    // Lien 'spectateur' : { token, expire_le, url } | null. Borné
    // session (aucune RPC de relecture spectateur — calque vignette).
    spect: null,
    // Compo prête ? (calculée au montage, transmise par renderEditorSuivi).
    compoPrete: false,

    // URL de saisie du module bénévole (suivi.html?t=…). Contrat
    // documenté (STATE) : suivi.html sans login, lit ?t=. Rien inventé.
    buildUrlSaisie: function (token) {
      var u = new URL('suivi.html', window.location.href);
      u.search = '?t=' + encodeURIComponent(token);
      return u.toString();
    },
    // URL de l'écran spectateur (spectateur.html?t=…). Contrat ?t=
    // posé dans js/spectateur.js / suivi-client.js, réutilisé à l'identique.
    buildUrlSpect: function (token) {
      var u = new URL('spectateur.html', window.location.href);
      u.search = '?t=' + encodeURIComponent(token);
      return u.toString();
    },

    // Rendu de tout le contenu interne de l'encart (sans le <details>).
    // Trois états bénévole + bloc spectateur conditionnel.
    renderInner: function () {
      var h = '';

      // ── Lien BÉNÉVOLE (saisie) ──
      if (this.saisie) {
        // ÉTAT 3 — lien actif
        h += '<div class="view-suivi__liens-bloc">';
        h += '<div class="view-suivi__liens-lbl">Lien de saisie (à transmettre au bénévole)</div>';
        h += '<div class="view-suivi__liens-url">' + escapeHtml(this.saisie.url) + '</div>';
        h += '<div class="view-suivi__liens-exp">Valable jusqu\'au ' + escapeHtml(formatDateShort(this.saisie.expire_le)) + '</div>';
        h += '<div class="view-suivi__liens-actions">';
        h += '<button type="button" class="view-suivi__liens-btn" data-suivi-lien="copier" data-role="saisie">📋 Copier</button>';
        h += '<button type="button" class="view-suivi__liens-btn" data-suivi-lien="partager" data-role="saisie">📤 Partager</button>';
        h += '<button type="button" class="view-suivi__liens-btn view-suivi__liens-btn--danger" data-suivi-lien="regenerer" data-role="saisie">🔄 Régénérer</button>';
        h += '</div>';
        h += '<div class="view-suivi__liens-note">Régénérer crée un nouveau lien : l\'ancien cessera <strong>immédiatement</strong> de fonctionner.</div>';
        h += '</div>';
      } else if (!this.compoPrete) {
        // ÉTAT 1 — compo pas prête
        h += '<div class="view-suivi__liens-bloc">';
        h += '<div class="view-suivi__liens-msg">La composition doit être <strong>validée</strong> avant de pouvoir générer le lien de suivi (pour un tournoi, validez la composition de base).</div>';
        h += '</div>';
      } else {
        // ÉTAT 2 — compo prête → générer
        h += '<div class="view-suivi__liens-bloc">';
        h += '<button type="button" class="view-suivi__liens-btn view-suivi__liens-btn--primary" data-suivi-lien="generer" data-role="saisie">🔗 Générer le lien de suivi</button>';
        h += '<div class="view-suivi__liens-note">Générer peut remplacer un lien émis précédemment pour cette rencontre (l\'ancien serait alors révoqué).</div>';
        h += '</div>';
      }

      // ── Lien SPECTATEUR (dépend du lien bénévole : visible UNIQUEMENT
      //    une fois le lien de saisie actif — dépendance préservée). ──
      if (this.saisie) {
        h += '<div class="view-suivi__liens-bloc view-suivi__liens-bloc--sep">';
        if (this.spect) {
          h += '<div class="view-suivi__liens-lbl">Lien spectateur (lecture seule — familles, public)</div>';
          h += '<div class="view-suivi__liens-url">' + escapeHtml(this.spect.url) + '</div>';
          h += '<div class="view-suivi__liens-exp">Valable jusqu\'au ' + escapeHtml(formatDateShort(this.spect.expire_le)) + '</div>';
          h += '<div class="view-suivi__liens-actions">';
          h += '<button type="button" class="view-suivi__liens-btn" data-suivi-lien="copier" data-role="spectateur">📋 Copier</button>';
          h += '<button type="button" class="view-suivi__liens-btn" data-suivi-lien="partager" data-role="spectateur">📤 Partager</button>';
          h += '<button type="button" class="view-suivi__liens-btn view-suivi__liens-btn--danger" data-suivi-lien="regenerer" data-role="spectateur">🔄 Régénérer</button>';
          h += '</div>';
          h += '<div class="view-suivi__liens-note">Lecture seule : ce lien ne permet jamais de saisir. Régénérer en crée un nouveau (les précédents restent valables jusqu\'à leur expiration).</div>';
        } else {
          h += '<button type="button" class="view-suivi__liens-btn" data-suivi-lien="generer" data-role="spectateur">👁 Lien spectateur (lecture seule)</button>';
          h += '<div class="view-suivi__liens-note">Lien public à transmettre aux familles : suivi en lecture seule, aucune possibilité de saisie.</div>';
        }
        h += '</div>';
      }

      return h;
    },

    // Réinjecte le contenu de l'encart en place + re-câble (sans
    // refermer le <details>, sans toucher chrono/score/historique).
    refresh: function () {
      var host = document.getElementById('suivi-liens-inner');
      if (!host) return;
      host.innerHTML = this.renderInner();
      this.bind();
    },

    // Câble les boutons de l'encart (binding direct par élément, comme
    // le reste de l'éditeur — pas de délégation globale).
    bind: function () {
      var self = this;
      var host = document.getElementById('suivi-liens-inner');
      if (!host) return;
      host.querySelectorAll('[data-suivi-lien]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var action = btn.getAttribute('data-suivi-lien');
          var role = btn.getAttribute('data-role'); // 'saisie' | 'spectateur'
          if (action === 'generer')   { self.generer(role, btn, false); return; }
          if (action === 'regenerer') { self.generer(role, btn, true);  return; }
          if (action === 'copier')    { self.copier(role); return; }
          if (action === 'partager')  { self.partager(role); return; }
        });
      });
    },

    // Génération / régénération. role='saisie' applique la garde PI-7
    // (compo validée) côté RPC : le refus revient en error.message et
    // est retraduit en message métier (jamais réinterprété ici).
    // role='spectateur' : inconditionnel (la RPC n'applique ni PI-7 ni
    // relais pour spectateur), anciens liens inoffensifs (lecture seule).
    generer: function (role, btn, isRegen) {
      var self = this;
      var evtId = this.evtId;
      if (!evtId) return;
      if (!window.SupabaseHub || typeof SupabaseHub.genererLienEphemere !== 'function') {
        alert('Génération de lien indisponible (client non chargé).');
        return;
      }
      if (isRegen && role === 'saisie') {
        var ok = window.confirm(
          'Régénérer le lien de suivi ?\n\n' +
          "L'ancien lien de cette rencontre cessera IMMÉDIATEMENT de " +
          'fonctionner. Le bénévole devra utiliser le nouveau lien.'
        );
        if (!ok) return;
      }
      var labelInitial = btn ? btn.textContent : '';
      if (btn) { btn.disabled = true; btn.textContent = isRegen ? 'Régénération…' : 'Génération…'; }

      SupabaseHub.genererLienEphemere(evtId, role).then(function (res) {
        if (!res || !res.ok) {
          var msg = (res && res.error) || 'erreur inconnue';
          if (role === 'saisie' && /PI-7|composition\s+valid|compo/i.test(msg)) {
            alert(
              "La composition de cette rencontre n'est pas validée côté " +
              'serveur : le suivi ne peut pas démarrer.\n\n' +
              'Validez la composition (la base pour un tournoi) puis réessayez.'
            );
          } else {
            alert('Échec de la génération du lien : ' + msg);
          }
          if (btn) { btn.disabled = false; btn.textContent = labelInitial; }
          return;
        }
        var d = res.data; // { token, role, expire_le }
        if (role === 'spectateur') {
          self.spect = { token: d.token, expire_le: d.expire_le, url: self.buildUrlSpect(d.token) };
        } else {
          self.saisie = { token: d.token, expire_le: d.expire_le, url: self.buildUrlSaisie(d.token) };
        }
        self.refresh();
      }).catch(function (err) {
        console.error('MOM Hub: SuiviLiens.generer()', err);
        alert('Erreur inattendue : ' + (err && err.message ? err.message : err));
        if (btn) { btn.disabled = false; btn.textContent = labelInitial; }
      });
    },

    copier: function (role) {
      var s = (role === 'spectateur') ? this.spect : this.saisie;
      if (!s) return;
      var label = (role === 'spectateur') ? 'Lien spectateur' : 'Lien de saisie';
      navigator.clipboard.writeText(s.url).then(function () {
        alert(label + ' copié dans le presse-papiers.');
      }).catch(function () {
        window.prompt('Copiez le ' + label.toLowerCase() + ' :', s.url);
      });
    },

    partager: function (role) {
      var s = (role === 'spectateur') ? this.spect : this.saisie;
      if (!s) return;
      var titre = (role === 'spectateur') ? 'Suivi de la rencontre (spectateur)' : 'Suivi de la rencontre';
      var texte = (role === 'spectateur') ? 'Lien spectateur — suivi en lecture seule' : 'Lien de saisie du suivi de match';
      if (navigator.share) {
        navigator.share({ title: titre, text: texte, url: s.url }).catch(function () { /* annulé : silencieux */ });
        return;
      }
      navigator.clipboard.writeText(s.url).then(function () {
        alert('Partage non disponible sur cet appareil — lien copié à la place.');
      }).catch(function () {
        window.prompt('Copiez le lien :', s.url);
      });
    },

    // Montage : (ré)initialise l'état pour evtId, rend l'encart, puis
    // relit le lien 'saisie' actif (persistance). compoPrete transmis
    // par renderEditorSuivi (notion déjà connue de la compo courante).
    monter: function (evtId, compoPrete) {
      var self = this;
      this.evtId = evtId || null;
      this.saisie = null;
      this.spect = null;
      this.compoPrete = !!compoPrete;
      this.refresh();
      if (!evtId || !window.SupabaseHub || typeof SupabaseHub.getLienSaisieActif !== 'function') return;
      SupabaseHub.getLienSaisieActif(evtId).then(function (res) {
        if (self.evtId !== evtId) return; // on a changé d'onglet entre-temps
        if (res && res.ok && res.data && res.data.token) {
          self.saisie = {
            token:     res.data.token,
            expire_le: res.data.expire_le,
            url:       self.buildUrlSaisie(res.data.token)
          };
          self.refresh();
        }
      }).catch(function (err) {
        console.error('MOM Hub: SuiviLiens.monter()', err);
      });
    }
  };

  // Compo « prête » côté éditeur. ANTI-INVENTION (DS-1) : l'objet compo
  // de l'éditeur porte `etat` ('brouillon' | 'validee' | …), PAS de
  // compo_status_summary (qui vit sur les évènements, vignette). Ici la
  // notion « prête » = compo validée (etat==='validee'). C'est un simple
  // pré-filtre UX (état 2 vs état 1) : le garde-fou DUR reste la RPC
  // (PI-7 server-side), dont le refus est retraduit dans generer().
  // Pour un match de tournoi, la validation porte sur la compo de BASE
  // (la compo de match hérite — option B pt 51) ; on s'aligne en
  // regardant aussi la base si la compo courante n'est pas elle-même
  // 'validee'. Aucune règle métier dupliquée : on ne fait qu'éviter
  // d'afficher le bouton « Générer » quand un refus PI-7 est certain.
  function _suiviCompoPrete(compo) {
    if (!compo) return false;
    if (compo.etat === 'validee' || compo.etat === 'utilisee') return true;
    // Compo de match d'un tournoi : la base validée suffit (option B).
    var base = Array.isArray(State.compos)
      ? State.compos.find(function (c) { return c.type_compo === 'base'; })
      : null;
    return !!(base && (base.etat === 'validee' || base.etat === 'utilisee'));
  }

  function renderEditorSuivi(el, compo) {
    SuiviChrono.desarmer();

    // D2 — la base ne porte pas d'adversaire : on ne suit pas un match.
    if (!compo || compo.type_compo !== 'match') {
      SuiviChrono.evtId = null; SuiviChrono.etat = null;
      el.innerHTML =
        '<div class="view-suivi">' +
          '<div class="view-suivi__inert">' +
            'Le suivi en direct s\'ouvre sur une <strong>feuille de match</strong>.<br>' +
            'Sélectionne un onglet de match ci-dessus (ou crée-le) pour suivre la rencontre.' +
          '</div>' +
        '</div>';
      return;
    }

    var evtId = compo.evenement_id || null;
    SuiviChrono.evtId = evtId;
    // v3.72 — état de saisie propre à CE match (mode, minute manuelle…).
    SuiviSaisie.reinit(evtId);
    SuiviRegl.charger();
    SuiviFautes.charger(null, true);   // v3.76 — pioche de la catégorie du match
    SuiviMarq.charger(null, true);     // v3.90 — ajouts d'actions marquantes
    SuiviChrono.nomNous = _nomNotreEquipe();
    SuiviChrono.nomAdv = _nomAdversaireCourt(compo);
    var adversaire = _adversaireDeCompo(compo);
    var habillage = _habillageCourant();

    // Rendu initial (chargement), puis lecture asynchrone de l'état.
    // Bandeau + liseré = rappel de la charte « réseaux sociaux »
    // (versions mom / entente, cf. compo-export.js). N'habille QUE le
    // pourtour ; l'intérieur (thème sombre) est inchangé.
    el.innerHTML =
      '<div class="view-suivi view-suivi--' + habillage + '">' +
        _bandeauHTML(SuiviChrono.nomNous, 'Suivi du match — ' + adversaire) +
        '<details class="view-suivi__liens" id="suivi-liens">' +
          '<summary class="view-suivi__liens-summary">' +
            '<span class="view-suivi__liens-summary-lbl">🔗 Liens à partager</span>' +
            '<span class="view-suivi__liens-summary-hint">bénévole · spectateur</span>' +
          '</summary>' +
          '<div class="view-suivi__liens-inner" id="suivi-liens-inner"></div>' +
        '</details>' +
        // v3.93 — GRILLE-VEO (G1) : grille d'analyse VEO à imprimer.
        (evtId
          ? '<div class="view-suivi__grille-veo" style="margin:8px 18px 0;">' +
              '<a href="grille-veo.html?evenement=' + encodeURIComponent(evtId) + '" target="_blank" rel="noopener"' +
              ' style="display:inline-block;padding:8px 14px;border:1px solid #2a323a;border-radius:10px;background:#1c2228;color:#e8edf2;text-decoration:none;font-weight:600;">' +
              '🖨️ Grille VEO à imprimer</a>' +
              '<span style="margin-left:10px;font-size:12px;color:#8a96a3;">aide au visionnage · Avants · 3/4 · 9-10-15</span>' +
            '</div>'
          : '') +
        // v4.01 — CODAGE-VIDEO : page de codage, vidéo intégrée.
        (evtId
          ? '<div id="suivi-codage-video" style="margin:8px 18px 0;">' +
              '<a href="codage-video.html?evenement=' + encodeURIComponent(evtId) + '" target="_blank" rel="noopener"' +
              ' style="display:inline-block;padding:12px 16px;border-radius:10px;background:#f0c44c;color:#13261b;text-decoration:none;font-weight:700;">' +
              '🎬 Coder sur la vidéo</a>' +
              '<span style="margin-left:10px;font-size:12px;color:#8a96a3;">avec le fichier téléchargé depuis VEO</span>' +
            '</div>'
          : '') +
        '<div id="suivi-score" class="suivi-score">' + _scoreHTML() + '</div>' +
        '<div id="suivi-chrono-host" class="suivi-chrono"><div class="view-suivi__hint">Chargement du chrono…</div></div>' +
        '<div id="suivi-palette"></div>' +
        '<div id="suivi-historique" class="suivi-historique"></div>' +
      '</div>';

    SuiviRegl.charger(function () {   // v4.01 (D13) — pas de codage vidéo en école de rugby
      var cv = document.getElementById('suivi-codage-video');
      if (cv && _estEcoleDeRugby()) cv.hidden = true;
    });

    // Toggle d'habillage MOM / entente — ne change QUE le cadre. Re-rend
    // la vue suivi pour réappliquer l'habillage.
    _bindHabillageToggle(el.querySelector('.view-suivi'), function () {
      renderEditorSuivi(el, compo);
    });

    // v3.61 — encart « Liens à partager » : monte l'état + relit le lien
    // de saisie actif (persistance). Indépendant de la saisie live.
    SuiviLiens.monter(evtId, _suiviCompoPrete(compo));

    if (!evtId) {
      var host0 = document.getElementById('suivi-chrono-host');
      if (host0) host0.innerHTML = '<div class="view-suivi__hint">Match non résolu (evenement_id absent).</div>';
      return;
    }

    _rafraichirChrono(evtId, true);
  }

  // ════════════════════════════════════════════════════════════
  // pt 53 — RAPPORT DE MATCH v1 (socle, LECTURE SEULE DU DÉDUIT).
  // Onglet « Rapport » à côté de Suivi. Affiche, pour une feuille de
  // match, le DÉDUIT calculé depuis la chronologie : score (SUM par
  // camp), récap par famille (score/discipline/jeu collectif),
  // substitutions (nominatif), et un panneau temps de jeu REPLIÉ avec
  // libellé d'incertitude permanent (minute_match peu fiable, base de
  // temps = horodatage ; dégradation honnête SUIVI-COACH-7).
  // AUCUNE écriture : pas de stockage du saisi (reporté 2e temps).
  // Agrégation 100 % front (mapping observable_id→famille via SuiviObs,
  // référentiel JSON = seule source ; cf. gouvernance SQL↔JSON).
  // ════════════════════════════════════════════════════════════

  // Famille d'un observable (score|discipline|mouvement|jeu_collectif)
  // dérivée du référentiel chargé. null si inconnu ou non chargé.
  function _familleDeObs(observableId) {
    if (observableId && observableId.indexOf(_PREFIXE_FAUTE) === 0) return 'faute';   // v3.76
    if (observableId && observableId.indexOf(_PREFIXE_MARQ) === 0) return 'action_marquante';   // v3.90
    if (!observableId || !SuiviObs.catA) return null;
    var t = SuiviObs.trouver(observableId);
    if (!t) return null;
    // v3.72 — familles v1.2 rangées dans les sections existantes du rapport :
    // tentatives ratées → Score ; conquête → section « Conquête » (clé
    // jeu_collectif conservée) ; retour d'exclusion → Discipline. Le détail
    // dédié (taux de réussite, conquête par lanceur) = lot L5.
    if (t.famille === 'score_rate') return 'score';
    if (t.famille === 'conquete') return 'jeu_collectif';
    if (t.famille === 'technique') return 'discipline';
    if (t.famille === 'faute_technique') return 'faute_technique';   // v3.77 — section dédiée
    if (t.famille === 'jeu_au_pied') return 'jeu_au_pied';           // v3.80 — section dédiée
    return t.famille;
  }

  // ============================================================
  // RAPPORTS DE PHASE & TOURNOI (pt 55, vues dérivées)
  // ------------------------------------------------------------
  // Phase et tournoi sont des `evenements` à UUID propre (sondes pt 55) :
  // le SAISI se rattache à la MÊME table `rapports` sur leur UUID (mêmes
  // RPC que le match), le DÉDUIT s'agrège front depuis les matchs du
  // niveau. Affichés sur l'onglet « Rapport » d'une compo de BASE.
  // ============================================================

  // Regroupe State.matchsDeLequipe par phase. Une phase = un
  // evenement_parent_id distinct (UUID propre de la phase, sonde a pt 55).
  // Retourne [{ id, libelle, ordre, matchs:[...] }, …] trié.
  function _phasesDeLequipe() {
    var matchs = Array.isArray(State.matchsDeLequipe) ? State.matchsDeLequipe : [];
    var parPhase = {};
    var ordrePhase = [];
    for (var i = 0; i < matchs.length; i++) {
      var m = matchs[i];
      var pid = m.evenement_parent_id || ('__sans__' + (m.phase_libelle || ''));
      if (!parPhase[pid]) {
        parPhase[pid] = {
          id: (m.evenement_parent_id || null),
          libelle: (m.phase_libelle || 'Phase'),
          matchs: []
        };
        ordrePhase.push(pid);
      }
      parPhase[pid].matchs.push(m);
    }
    return ordrePhase.map(function (pid) { return parPhase[pid]; });
  }

  // Déduit agrégé d'un niveau : pour chaque match (par evenement_id), lit
  // la chronologie et somme les scores. Dégradation HONNÊTE : un match
  // sans suivi n'ajoute pas de faux 0, il est compté « non renseigné ».
  // cb({ momTotal, advTotal, nbMatchs, nbRenseignes, details:[{adv, mom, adv_pts, renseigne}] }).
  // Déduit agrégé d'un niveau (enrichi pt 55 / v3.53). Une seule passe de
  // lecture par match en sort : score, essais (obs-A-es) nous/adv, cartons
  // (familles discipline), V/N/D déduit du score, et les agrégats PAR JOUEUR
  // (points via valeur_points, essais via obs-A-es, côté nous uniquement).
  // Dégradation HONNÊTE : un match sans suivi n'ajoute aucun faux chiffre.
  // cb({ momTotal, advTotal, nbMatchs, nbRenseignes, essaisNous, essaisAdv,
  //      cartons, v, n, d, parJoueur:{uuid:{pts,essais}}, details:[…] }).
  function _deduitAgrege(matchsDuNiveau, cb) {
    var matchs = Array.isArray(matchsDuNiveau) ? matchsDuNiveau : [];
    var base = { momTotal: 0, advTotal: 0, nbMatchs: 0, nbRenseignes: 0,
                 essaisNous: 0, essaisAdv: 0, cartons: 0, v: 0, n: 0, d: 0,
                 meleeG: 0, meleeP: 0, toucheG: 0, toucheP: 0,
                 parJoueur: {}, details: [] };
    if (matchs.length === 0) { cb(base); return; }
    if (!window.SupabaseHub || !SupabaseHub.getChronologieRencontreCoach) {
      base.nbMatchs = matchs.length; base.indispo = true; cb(base); return;
    }
    var details = new Array(matchs.length);
    var restant = matchs.length;
    var acc = { momTotal: 0, advTotal: 0, nbRenseignes: 0,
                essaisNous: 0, essaisAdv: 0, cartons: 0, v: 0, n: 0, d: 0,
                meleeG: 0, meleeP: 0, toucheG: 0, toucheP: 0,
                parJoueur: {} };
    // Quelles familles comptent comme « carton » : on s'appuie sur le
    // libellé de l'observable (discipline) contenant « carton ».
    function estCarton(oid) {
      var info = (typeof SuiviObs.libelle === 'function') ? SuiviObs.libelle(oid) : null;
      var lib = (info && info.libelle ? info.libelle : '').toLowerCase();
      return lib.indexOf('carton') !== -1;
    }
    matchs.forEach(function (m, idx) {
      var evt = m.id; // listMatchsDeLequipe : m.id = l'evenement match
      SupabaseHub.getChronologieRencontreCoach(evt, true).then(function (lignes) {
        var arr = Array.isArray(lignes) ? lignes : [];
        var eff = arr.filter(function (l) { return l && l.annule !== true; });
        var renseigne = eff.length > 0;
        var sc = _calculerScore(arr);
        if (renseigne) {
          acc.momTotal += sc.mom; acc.advTotal += sc.adv; acc.nbRenseignes += 1;
          // V/N/D déduit du score de ce match.
          if (sc.mom > sc.adv) acc.v += 1;
          else if (sc.mom < sc.adv) acc.d += 1;
          else acc.n += 1;
          // Compteurs fins + agrégats joueurs (côté nous).
          for (var i = 0; i < eff.length; i++) {
            var l = eff[i];
            var advLigne = (l.equipe_concernee === 'adverse');
            var oid = l.observable_id;
            if (oid === 'obs-A-essai') {
              if (advLigne) acc.essaisAdv += 1; else acc.essaisNous += 1;
            }
            if (!advLigne && estCarton(oid)) acc.cartons += 1;
            // Conquête (côté nous) — UUID distincts du référentiel (sonde pt 55).
            if (!advLigne) {
              if (oid === 'obs-A-melee-gagnee')  acc.meleeG  += 1;
              else if (oid === 'obs-A-melee-perdue')  acc.meleeP  += 1;
              else if (oid === 'obs-A-touche-gagnee') acc.toucheG += 1;
              else if (oid === 'obs-A-touche-perdue') acc.toucheP += 1;
            }
            // Agrégat par joueur (nous, joueur identifié).
            if (!advLigne && l.joueur_uuid) {
              if (!acc.parJoueur[l.joueur_uuid]) acc.parJoueur[l.joueur_uuid] = { pts: 0, essais: 0 };
              var pts = (typeof l.valeur_points === 'number') ? l.valeur_points : 0;
              if (pts) acc.parJoueur[l.joueur_uuid].pts += pts;
              if (oid === 'obs-A-essai') acc.parJoueur[l.joueur_uuid].essais += 1;
            }
          }
        }
        details[idx] = {
          adv: (m.adversaire_nom || m.libelle || '—'),
          mom: sc.mom, adv_pts: sc.adv, renseigne: renseigne
        };
      }).catch(function () {
        details[idx] = { adv: (m.adversaire_nom || m.libelle || '—'), mom: 0, adv_pts: 0, renseigne: false };
      }).then(function () {
        restant -= 1;
        if (restant === 0) {
          cb({ momTotal: acc.momTotal, advTotal: acc.advTotal,
               nbMatchs: matchs.length, nbRenseignes: acc.nbRenseignes,
               essaisNous: acc.essaisNous, essaisAdv: acc.essaisAdv,
               cartons: acc.cartons, v: acc.v, n: acc.n, d: acc.d,
               meleeG: acc.meleeG, meleeP: acc.meleeP,
               toucheG: acc.toucheG, toucheP: acc.toucheP,
               parJoueur: acc.parJoueur, details: details });
        }
      });
    });
  }

  // Éditeur HTML du saisi structuré (classement ordonné + aiguillage
  // descriptif). Champs texte libres, P1. Sérialisé en objet `donnees`
  // par _lireStructureDepuisDOM. Le prefixe rend les ids uniques par
  // niveau (tournoi vs chaque phase).
  function _editeurStructureHTML(prefixe, donnees) {
    var classement = (donnees && Array.isArray(donnees.classement)) ? donnees.classement : [];
    var aiguillage = (donnees && Array.isArray(donnees.aiguillage)) ? donnees.aiguillage : [];
    // rang/nb_equipes ne sont plus saisis ici (v3.56 : dans le hero).

    function ligneClassement(rang, equipe, note) {
      return '<div class="rapnv-row" data-kind="cl">' +
        '<input type="text" class="rapnv-inp rapnv-inp--rang" placeholder="rang" value="' + escapeHtml(rang || '') + '">' +
        '<input type="text" class="rapnv-inp rapnv-inp--eq" placeholder="équipe / classé" value="' + escapeHtml(equipe || '') + '">' +
        '<input type="text" class="rapnv-inp rapnv-inp--note" placeholder="note (facultatif)" value="' + escapeHtml(note || '') + '">' +
        '<button type="button" class="rapnv-del" title="Retirer">✕</button>' +
      '</div>';
    }
    function ligneAiguillage(origine, destination) {
      return '<div class="rapnv-row" data-kind="ai">' +
        '<input type="text" class="rapnv-inp rapnv-inp--ori" placeholder="origine (ex. 1er de poule)" value="' + escapeHtml(origine || '') + '">' +
        '<span class="rapnv-fleche">→</span>' +
        '<input type="text" class="rapnv-inp rapnv-inp--dst" placeholder="destination (ex. Poule de classement)" value="' + escapeHtml(destination || '') + '">' +
        '<button type="button" class="rapnv-del" title="Retirer">✕</button>' +
      '</div>';
    }

    var clHtml = '';
    for (var i = 0; i < classement.length; i++) {
      clHtml += ligneClassement(classement[i].rang, classement[i].equipe, classement[i].note);
    }
    var aiHtml = '';
    for (var j = 0; j < aiguillage.length; j++) {
      aiHtml += ligneAiguillage(aiguillage[j].origine, aiguillage[j].destination);
    }

    // Le rang/nb d'équipes est désormais saisi DANS le hero (v3.56) ;
    // l'éditeur structuré ne porte plus que le détail classement +
    // l'aiguillage, au NIVEAU PHASE uniquement (décision pt 55).
    // Au tournoi, le rang du hero suffit ; l'aiguillage décrit le parcours
    // ENTRE phases, sa place est donc dans le rapport de phase.
    var estTournoi = (_niveauType[prefixe] === 'tournoi');
    var blocPhase = '';
    if (!estTournoi) {
      blocPhase =
        '<div class="rapnv-sub">' +
          '<div class="rapnv-sub__titre">🏆 Détail classement / résultat</div>' +
          '<div class="rapnv-list" id="' + prefixe + '-cl">' + clHtml + '</div>' +
          '<button type="button" class="rapnv-add" data-add="cl" data-prefixe="' + prefixe + '">+ ligne de classement</button>' +
        '</div>' +
        '<div class="rapnv-sub">' +
          '<div class="rapnv-sub__titre">➡️ Aiguillage (où va chaque rang)</div>' +
          '<div class="rapnv-list" id="' + prefixe + '-ai">' + aiHtml + '</div>' +
          '<button type="button" class="rapnv-add" data-add="ai" data-prefixe="' + prefixe + '">+ ligne d\'aiguillage</button>' +
        '</div>';
    }

    return '<div class="rapnv-struct" id="' + prefixe + '-struct">' +
        blocPhase +
      '</div>';
  }

  // Lit l'objet `donnees` { classement:[…], aiguillage:[…] } depuis le DOM
  // de l'éditeur préfixé. Ignore les lignes entièrement vides.
  function _lireStructureDepuisDOM(prefixe) {
    var donnees = { classement: [], aiguillage: [] };
    // Classement final (rang + nb d'équipes) — pilote le hero (v3.54).
    var rangEl = document.getElementById(prefixe + '-rang');
    var nbeqEl = document.getElementById(prefixe + '-nbeq');
    var rangV = rangEl ? (rangEl.value || '').trim() : '';
    var nbeqV = nbeqEl ? (nbeqEl.value || '').trim() : '';
    if (rangV) donnees.rang = rangV;
    if (nbeqV) donnees.nb_equipes = nbeqV;
    var clRoot = document.getElementById(prefixe + '-cl');
    var aiRoot = document.getElementById(prefixe + '-ai');
    if (clRoot) {
      clRoot.querySelectorAll('.rapnv-row').forEach(function (row) {
        var rang = (row.querySelector('.rapnv-inp--rang') || {}).value || '';
        var eq   = (row.querySelector('.rapnv-inp--eq')   || {}).value || '';
        var note = (row.querySelector('.rapnv-inp--note') || {}).value || '';
        if (rang.trim() || eq.trim() || note.trim()) {
          donnees.classement.push({ rang: rang.trim(), equipe: eq.trim(), note: note.trim() });
        }
      });
    }
    if (aiRoot) {
      aiRoot.querySelectorAll('.rapnv-row').forEach(function (row) {
        var ori = (row.querySelector('.rapnv-inp--ori') || {}).value || '';
        var dst = (row.querySelector('.rapnv-inp--dst') || {}).value || '';
        if (ori.trim() || dst.trim()) {
          donnees.aiguillage.push({ origine: ori.trim(), destination: dst.trim() });
        }
      });
    }
    return donnees;
  }

  // Ajoute une ligne vide à un éditeur (clic « + ligne … »).
  function _ajouterLigneStruct(prefixe, kind) {
    var root = document.getElementById(prefixe + '-' + kind);
    if (!root) return;
    var div = document.createElement('div');
    var html;
    if (kind === 'cl') {
      html = '<input type="text" class="rapnv-inp rapnv-inp--rang" placeholder="rang">' +
             '<input type="text" class="rapnv-inp rapnv-inp--eq" placeholder="équipe / classé">' +
             '<input type="text" class="rapnv-inp rapnv-inp--note" placeholder="note (facultatif)">' +
             '<button type="button" class="rapnv-del" title="Retirer">✕</button>';
    } else {
      html = '<input type="text" class="rapnv-inp rapnv-inp--ori" placeholder="origine (ex. 1er de poule)">' +
             '<span class="rapnv-fleche">→</span>' +
             '<input type="text" class="rapnv-inp rapnv-inp--dst" placeholder="destination (ex. Poule de classement)">' +
             '<button type="button" class="rapnv-del" title="Retirer">✕</button>';
    }
    div.className = 'rapnv-row';
    div.setAttribute('data-kind', kind);
    div.innerHTML = html;
    root.appendChild(div);
  }

  // Câble le SAISI d'un niveau (tournoi ou phase) : charge l'existant
  // (bilan + donnees + statut) via getRapportMatch sur l'UUID, branche
  // Enregistrer / Finaliser / Rouvrir. Générique (réutilise les RPC).
  // prefixe = id-namespace DOM ; uuid = evenement du niveau ; libelleNiveau
  // pour les messages. Suit la logique du saisi de match (v3.51).
  function _brancherSaisiNiveau(prefixe, uuid, niveauActif) {
    if (!window.SupabaseHub || !SupabaseHub.getRapportMatch) return;
    var msgEl = document.getElementById(prefixe + '-msg');
    var taEl  = document.getElementById(prefixe + '-bilan');
    var statutEl = document.getElementById(prefixe + '-statut');
    var btnSave = document.getElementById(prefixe + '-save');
    var btnFin  = document.getElementById(prefixe + '-finaliser');
    var btnReo  = document.getElementById(prefixe + '-rouvrir');
    var etat = { statut: 'provisoire' };

    function _msg(txt, cls) {
      if (!msgEl) return;
      msgEl.textContent = txt || '';
      msgEl.className = 'rapport__saisi-msg' + (cls ? ' rapport__saisi-msg--' + cls : '');
    }
    function _appliquerStatut(st) {
      var s2 = (st === 'finalise') ? 'finalise' : 'provisoire';
      etat.statut = s2;
      if (statutEl) {
        statutEl.innerHTML = 'Statut : <span class="badge-statut badge-statut--' + s2 + '">' +
          (s2 === 'finalise' ? 'finalisé' : 'provisoire') + '</span>';
      }
      if (btnFin) btnFin.style.display = (s2 === 'finalise') ? 'none' : '';
      if (btnReo) btnReo.style.display = (s2 === 'finalise') ? '' : 'none';
    }

    // Charge l'existant.
    SupabaseHub.getRapportMatch(uuid).then(function (res) {
      if (!niveauActif()) return;
      if (res && res.ok && res.data) {
        if (taEl) taEl.value = res.data.bilan || '';
        _appliquerStatut(res.data.statut || 'provisoire');
        // Repeindre l'éditeur structuré avec donnees chargé.
        var hote = document.getElementById(prefixe + '-struct-hote');
        if (hote) hote.innerHTML = _editeurStructureHTML(prefixe, res.data.donnees || null);
        var dn = res.data.donnees || null;
        _rangCache[prefixe] = (dn && (dn.rang != null || dn.nb_equipes != null))
          ? { rang: dn.rang, nb_equipes: dn.nb_equipes } : null;
        _repeindreHero(prefixe);
      } else {
        _appliquerStatut('provisoire');
        var hote2 = document.getElementById(prefixe + '-struct-hote');
        if (hote2) hote2.innerHTML = _editeurStructureHTML(prefixe, null);
        _rangCache[prefixe] = null;
        _repeindreHero(prefixe);
      }
    }).catch(function () { _appliquerStatut('provisoire'); });

    // Enregistrer (bilan + structure : on envoie TOUJOURS l'objet complet).
    if (btnSave) btnSave.addEventListener('click', function () {
      var bilan = taEl ? taEl.value : '';
      var donnees = _lireStructureDepuisDOM(prefixe);
      _msg('Enregistrement…', null);
      btnSave.disabled = true;
      SupabaseHub.upsertRapportMatch(uuid, bilan, donnees).then(function (res) {
        btnSave.disabled = false;
        if (res && res.ok) {
          if (res.data && res.data.statut) _appliquerStatut(res.data.statut);
          // Synchronise le hero avec le rang qui vient d'être saisi.
          var dnow = _lireStructureDepuisDOM(prefixe);
          _rangCache[prefixe] = (dnow.rang != null || dnow.nb_equipes != null)
            ? { rang: dnow.rang, nb_equipes: dnow.nb_equipes } : null;
          _repeindreHero(prefixe);
          _msg('Enregistré.', 'ok');
        } else {
          _msg((res && res.error) || 'Échec de l\'enregistrement.', 'err');
        }
      });
    });

    // Finaliser (enregistre d'abord pour ne rien perdre, puis finalise).
    if (btnFin) btnFin.addEventListener('click', function () {
      var bilan = taEl ? taEl.value : '';
      var donnees = _lireStructureDepuisDOM(prefixe);
      _msg('Finalisation…', null);
      btnFin.disabled = true;
      SupabaseHub.upsertRapportMatch(uuid, bilan, donnees).then(function () {
        return SupabaseHub.finaliserRapport(uuid);
      }).then(function (res) {
        btnFin.disabled = false;
        if (res && res.ok) {
          _appliquerStatut((res.data && res.data.statut) || 'finalise');
          _msg('Rapport finalisé.', 'ok');
        } else {
          _msg((res && res.error) || 'Échec de la finalisation.', 'err');
        }
      });
    });

    // Rouvrir (bilan ET donnees conservés côté SQL).
    if (btnReo) btnReo.addEventListener('click', function () {
      _msg('Réouverture…', null);
      btnReo.disabled = true;
      SupabaseHub.rouvrirRapport(uuid).then(function (res) {
        btnReo.disabled = false;
        if (res && res.ok) {
          _appliquerStatut((res.data && res.data.statut) || 'provisoire');
          _msg('Rapport rouvert (provisoire).', 'ok');
        } else {
          _msg((res && res.error) || 'Échec de la réouverture.', 'err');
        }
      });
    });
  }

  // Bloc HTML d'un niveau (tournoi ou phase) : titre + saisi (bilan +
  // structure) + zone déduit (remplie en asynchrone).
  function _blocNiveauHTML(prefixe, titre, sousTitre, estTournoi) {
    _niveauType[prefixe] = estTournoi ? 'tournoi' : 'phase';
    return '<section class="rapnv-niveau" id="' + prefixe + '-niveau">' +
        '<header class="rapnv-niveau__head">' +
          '<div class="rapnv-niveau__titre">' + escapeHtml(titre) + '</div>' +
          (sousTitre ? '<div class="rapnv-niveau__sous">' + escapeHtml(sousTitre) + '</div>' : '') +
          '<div class="rapport__statut" id="' + prefixe + '-statut">Statut : <span class="badge-statut badge-statut--provisoire">provisoire</span></div>' +
        '</header>' +
        '<div class="rapnv-hero-zone" id="' + prefixe + '-hero">' +
          '<div class="rapnv-hero rapnv-hero--load">Calcul de la synthèse…</div>' +
        '</div>' +
        '<div class="rapnv-actions-zone" id="' + prefixe + '-actions"></div>' +
        '<div class="rapport__saisi">' +
          '<div class="rapport__saisi-titre">Avis du coach</div>' +
          '<textarea id="' + prefixe + '-bilan" class="rapport__bilan" ' +
            'placeholder="Bilan du niveau : déroulé, points forts, axes…"></textarea>' +
          '<div id="' + prefixe + '-struct-hote">' + _editeurStructureHTML(prefixe, null) + '</div>' +
          '<div class="rapport__saisi-actions">' +
            '<button type="button" id="' + prefixe + '-save" class="rapport__btn rapport__btn--primary">💾 Enregistrer</button>' +
            '<button type="button" id="' + prefixe + '-finaliser" class="rapport__btn">✓ Finaliser</button>' +
            '<button type="button" id="' + prefixe + '-rouvrir" class="rapport__btn" style="display:none;">↻ Rouvrir</button>' +
            '<span id="' + prefixe + '-msg" class="rapport__saisi-msg"></span>' +
          '</div>' +
        '</div>' +
        '<div class="rapnv-deduit" id="' + prefixe + '-deduit">' +
          '<div class="view-suivi__hint">Calcul du déduit…</div>' +
        '</div>' +
      '</section>';
  }

  // Peint la zone déduit d'un niveau à partir du résultat _deduitAgrege.
  // Peint la zone déduit d'un niveau (v3.53) : bandeau de synthèse condensé
  // (essais, points, diff, cartons) + V/N/D déduit + Top scoreur / Top
  // marqueur (résolus en async via _resolveNoms) + détail par match.
  // Dégradation HONNÊTE partout : un chiffre n'apparaît que s'il a une base.
  // Caches par niveau (v3.54) : dernier deduit + rang saisi, pour
  // recomposer le HERO des que l'une OU l'autre source arrive (ordre
  // asynchrone indifferent : getRapportMatch et _deduitAgrege courent
  // en parallele).
  var _deduitCache = {};
  var _nomNousCache = {};
  var _rangCache = {};
  var _niveauType = {};   // prefixe -> 'tournoi' | 'phase' (pilote l'éditeur contextuel)

  function _repeindreHero(prefixe) {
    var res = _deduitCache[prefixe];
    if (!res) return;
    var heroZone = document.getElementById(prefixe + '-hero');
    if (!heroZone) return;
    var nomNous = _nomNousCache[prefixe] || 'Nous';
    var rang = _rangCache[prefixe] || null;
    heroZone.innerHTML = _heroHTML(nomNous, res, rang, prefixe);
    // Sauvegarde immédiate quand on quitte un champ rang du hero (blur).
    var champs = heroZone.querySelectorAll('.rapnv-hero__inp');
    champs.forEach(function (c) {
      c.addEventListener('change', function () {
        _rangCache[prefixe] = {
          rang: (document.getElementById(prefixe + '-rang') || {}).value || '',
          nb_equipes: (document.getElementById(prefixe + '-nbeq') || {}).value || ''
        };
      });
    });
  }

  function _heroHTML(nomNous, res, rang, prefixe) {
    if (!res || res.indispo) {
      return '<div class="rapnv-hero rapnv-hero--vide">Lecture du suivi indisponible.</div>';
    }
    var aSuivi = res.nbRenseignes > 0;
    var diff = res.momTotal - res.advTotal;
    var diffTxt = (diff > 0 ? '+' : '') + diff;

    function ordinalFr(n) {
      var v = parseInt(n, 10);
      if (isNaN(v)) return escapeHtml(String(n));
      return v + (v === 1 ? 'er' : 'e');
    }
    function carte(valeur, label, classe) {
      return '<div class="rapnv-hero__case' + (classe ? ' ' + classe : '') + '">' +
               '<div class="rapnv-hero__val">' + valeur + '</div>' +
               '<div class="rapnv-hero__lbl">' + label + '</div>' +
             '</div>';
    }

    var rangVal = (rang && rang.rang != null) ? String(rang.rang) : '';
    var nbeqVal = (rang && rang.nb_equipes != null) ? String(rang.nb_equipes) : '';
    var pfx = prefixe || '';

    var html = '<div class="rapnv-hero">';
    html += '<div class="rapnv-hero__left">';
    html += '<div class="rapnv-hero__rang-lbl">Classement final</div>';
    // ÉCRAN : champs éditables intégrés au bandeau (point 4). IMPRESSION :
    // les champs deviennent du texte (CSS @media print), rendu propre.
    html += '<div class="rapnv-hero__rang-edit">' +
              '<input type="text" inputmode="numeric" id="' + pfx + '-rang" ' +
                'class="rapnv-hero__inp rapnv-hero__inp--rang" placeholder="–" value="' + escapeHtml(rangVal) + '">' +
              '<span class="rapnv-hero__sur">/</span>' +
              '<input type="text" inputmode="numeric" id="' + pfx + '-nbeq" ' +
                'class="rapnv-hero__inp rapnv-hero__inp--nbeq" placeholder="N" value="' + escapeHtml(nbeqVal) + '">' +
            '</div>';
    // Rendu lecture/impression : ordinal si rang saisi, sinon tiret.
    html += '<div class="rapnv-hero__rang-print">' +
              (rangVal ? (ordinalFr(rangVal) + (nbeqVal ? ' / ' + escapeHtml(nbeqVal) : '')) : '—') +
            '</div>';
    if (aSuivi) {
      html += '<div class="rapnv-hero__record">' +
                '<span class="rapnv-hero__rec-item"><b>' + res.nbRenseignes + '</b> joue' + (res.nbRenseignes > 1 ? 's' : '') + '</span>' +
                '<span class="rapnv-hero__rec-item rapnv-hero__rec-item--v"><b>' + res.v + '</b> V</span>' +
                '<span class="rapnv-hero__rec-item rapnv-hero__rec-item--n"><b>' + res.n + '</b> N</span>' +
                '<span class="rapnv-hero__rec-item rapnv-hero__rec-item--d"><b>' + res.d + '</b> D</span>' +
              '</div>';
    } else {
      html += '<div class="rapnv-hero__record rapnv-hero__record--na">Pas encore de match suivi</div>';
    }
    html += '</div>';

    html += '<div class="rapnv-hero__cards">';
    if (aSuivi) {
      html += carte(res.essaisNous + ' / ' + res.essaisAdv, 'Essais (p./c.)');
      html += carte(res.momTotal + ' / ' + res.advTotal, 'Points (p./c.)');
      html += carte(diffTxt, 'Diff.', (diff >= 0 ? 'rapnv-hero__case--pos' : 'rapnv-hero__case--neg'));
      if (res.cartons > 0) html += carte(String(res.cartons), 'Cartons');
    } else {
      html += '<div class="rapnv-hero__cards-na">Les chiffres apparaitront avec le suivi des matchs.</div>';
    }
    html += '</div>';
    html += '</div>';

    if (aSuivi && res.nbRenseignes < res.nbMatchs) {
      html += '<div class="rapnv-hero__note">Chiffres calcules sur ' + res.nbRenseignes +
              ' match' + (res.nbRenseignes > 1 ? 's' : '') + ' suivi' + (res.nbRenseignes > 1 ? 's' : '') +
              ' sur ' + res.nbMatchs + '.</div>';
    }
    return html;
  }

  function _peindreDeduitNiveau(prefixe, nomNous, res) {
    var zone = document.getElementById(prefixe + '-deduit');
    if (!zone) return;
    if (res.indispo) {
      zone.innerHTML = '<div class="view-suivi__hint">Lecture du suivi indisponible.</div>';
      return;
    }
    if (res.nbMatchs === 0) {
      zone.innerHTML = '<div class="rapport__vide">Aucun match rattaché à ce niveau.</div>';
      return;
    }
    // Le HERO vit dans sa propre zone (prefixe-hero), peinte par
    // _repeindreHero (combine déduit + rang saisi, ordre async indifférent).
    // Ici, la zone -deduit porte : tops + détail par match.
    _deduitCache[prefixe] = res;
    _nomNousCache[prefixe] = nomNous;
    _repeindreHero(prefixe);

    // Cas sans suivi : pas de tops ni de tableau (le hero affiche déjà
    // « pas encore de match suivi »). On vide la zone déduit.
    if (res.nbRenseignes === 0) {
      zone.innerHTML = '<div class="rapport__vide">Aucun match suivi pour le moment ' +
        '(' + res.nbMatchs + ' match' + (res.nbMatchs > 1 ? 's' : '') + ' sans saisie).</div>';
      return;
    }

    // --- 2e BANDEAU « actions marquantes » → zone dédiée, AU-DESSUS de
    //     l'avis du coach, en style hero sombre (v3.56, points 5). ---
    var actionsZone = document.getElementById(prefixe + '-actions');
    if (actionsZone) {
      var ah = '<div class="rapnv-actions">';
      ah += '<div class="rapnv-actions__titre">⚡ Actions marquantes</div>';
      ah += '<div class="rapnv-conq">';
      ah += _conquHTML('Mêlées', res.meleeG, res.meleeP, '🟢');
      ah += _conquHTML('Touches', res.toucheG, res.toucheP, '🔵');
      if (res.cartons > 0) {
        ah += '<div class="rapnv-conq__case rapnv-conq__case--carton">' +
                '<div class="rapnv-conq__val">' + res.cartons + '</div>' +
                '<div class="rapnv-conq__lbl">Cartons</div>' +
              '</div>';
      }
      ah += '</div>'; // .rapnv-conq
      ah += '<div class="rapnv-tops" id="' + prefixe + '-tops"></div>';
      ah += '</div>'; // .rapnv-actions
      actionsZone.innerHTML = ah;
    }

    // --- Zone -deduit : seulement le détail par match ---
    var html = '';
    html += '<div class="rapnv-deduit__titre">Détail par match</div>';
    html += '<table class="rapport-tab"><thead><tr><th>Match</th><th>' +
      escapeHtml(nomNous || 'Nous') + '</th><th>Adv.</th></tr></thead><tbody>';
    for (var i = 0; i < res.details.length; i++) {
      var d = res.details[i];
      if (!d) continue;
      if (d.renseigne) {
        html += '<tr><td>' + escapeHtml(d.adv) + '</td>' +
          '<td class="rapport-tab__n">' + d.mom + '</td>' +
          '<td class="rapport-tab__n">' + d.adv_pts + '</td></tr>';
      } else {
        html += '<tr class="rapnv-tr--vide"><td>' + escapeHtml(d.adv) + '</td>' +
          '<td class="rapport-tab__n" colspan="2">non renseigné</td></tr>';
      }
    }
    html += '</tbody></table>';
    zone.innerHTML = html;

    // --- Tops joueurs : résolution des noms en lot, puis peinture ---
    _peindreTopsJoueurs(prefixe, res.parJoueur);
  }

  // Carte conquête (mêlées ou touches) : gagnées / perdues + % de réussite.
  // Dégradation honnête : si aucune donnée (0 tentative), affiche « — ».
  function _conquHTML(label, gagnees, perdues, puce) {
    var total = (gagnees || 0) + (perdues || 0);
    var pct = total > 0 ? Math.round((gagnees / total) * 100) : null;
    var valeur = total > 0 ? (gagnees + ' / ' + total) : '—';
    var pctTxt = (pct != null) ? ('<span class="rapnv-conq__pct">' + pct + '%</span>') : '';
    return '<div class="rapnv-conq__case">' +
             '<div class="rapnv-conq__val">' + valeur + ' ' + pctTxt + '</div>' +
             '<div class="rapnv-conq__lbl">' + (puce ? puce + ' ' : '') + escapeHtml(label) + ' gagnées</div>' +
           '</div>';
  }

  // Top scoreur (points) + Top marqueur (essais) d'un niveau. Agrégats déjà
  // calculés par joueur_uuid (_deduitAgrege) ; on résout les noms en lot via
  // _resolveNoms (RGPD-safe), repli #id. Dégradation honnête : rien si vide.
  function _peindreTopsJoueurs(prefixe, parJoueur) {
    var zone = document.getElementById(prefixe + '-tops');
    if (!zone) return;
    var uuids = parJoueur ? Object.keys(parJoueur) : [];
    if (uuids.length === 0) { zone.innerHTML = ''; return; }

    // Classements (top 3 chacun), en ignorant les zéros.
    var scoreurs = uuids.filter(function (u) { return parJoueur[u].pts > 0; })
      .sort(function (a, b) { return parJoueur[b].pts - parJoueur[a].pts; }).slice(0, 3);
    var marqueurs = uuids.filter(function (u) { return parJoueur[u].essais > 0; })
      .sort(function (a, b) { return parJoueur[b].essais - parJoueur[a].essais; }).slice(0, 3);
    if (scoreurs.length === 0 && marqueurs.length === 0) { zone.innerHTML = ''; return; }

    function peindre(nomDe) {
      var h = '<div class="rapnv-tops__grid">';
      if (scoreurs.length > 0) {
        h += '<div class="rapnv-tops__col"><div class="rapnv-tops__titre">⭐ Top scoreurs</div><ol class="rapnv-tops__list">';
        for (var i = 0; i < scoreurs.length; i++) {
          h += '<li>' + escapeHtml(nomDe(scoreurs[i])) +
               ' <span class="rapnv-tops__n">' + parJoueur[scoreurs[i]].pts + ' pts</span></li>';
        }
        h += '</ol></div>';
      }
      if (marqueurs.length > 0) {
        h += '<div class="rapnv-tops__col"><div class="rapnv-tops__titre">🏉 Top marqueurs</div><ol class="rapnv-tops__list">';
        for (var j = 0; j < marqueurs.length; j++) {
          var e = parJoueur[marqueurs[j]].essais;
          h += '<li>' + escapeHtml(nomDe(marqueurs[j])) +
               ' <span class="rapnv-tops__n">' + e + ' essai' + (e > 1 ? 's' : '') + '</span></li>';
        }
        h += '</ol></div>';
      }
      h += '</div>';
      zone.innerHTML = h;
    }

    function nomDepuisMap(map, uuid) {
      var ent = map && map.get ? map.get(uuid) : null;
      if (ent) {
        var p = (ent.prenom || '').trim();
        var n = (ent.nom || '').trim();
        var label = (p + ' ' + n).trim();
        if (label) return label;
      }
      return _idCourt(uuid);
    }

    if (window.SupabaseHub && typeof SupabaseHub._resolveNoms === 'function') {
      SupabaseHub._resolveNoms(uuids).then(function (map) {
        peindre(function (u) { return nomDepuisMap(map, u); });
      }).catch(function () {
        peindre(function (u) { return _idCourt(u); });
      });
    } else {
      peindre(function (u) { return _idCourt(u); });
    }
  }

  // RENDU des rapports de niveaux supérieurs (tournoi + phases), sur une
  // compo de BASE. Empile : tournoi (racine) puis chaque phase de l'équipe.
  function renderRapportNiveauxSuperieurs(el, compo) {
    SuiviChrono.desarmer();
    SuiviRegl.charger();   // v3.78 — code catégorie pour le nom du PDF

    var ctx = State.evenementEquipeContext;
    var racine = (ctx && ctx.evenement) ? ctx.evenement : null;
    var nomNous = _nomNotreEquipe();
    var habillage = _habillageCourant();
    var phases = _phasesDeLequipe();

    // Garde-fou : besoin de la racine du tournoi + de matchs chargés.
    if (!racine || !racine.id) {
      el.innerHTML =
        '<div class="view-rapport view-rapport--' + habillage + '">' +
          _bandeauHTML(nomNous, 'Rapports phase & tournoi') +
          '<div class="view-rapport__inert">Contexte du tournoi indisponible. ' +
          'Ouvre cette feuille depuis la fiche de l\'évènement.</div>' +
        '</div>';
      return;
    }

    var estTournoi = phases.length > 0; // un tournoi a des phases ; sinon, match simple
    var titrePrefixe = estTournoi ? 'Rapports — ' : 'Rapport — ';

    var html =
      '<div class="view-rapport view-rapport--' + habillage + '">' +
        _bandeauHTML(nomNous, titrePrefixe + (racine.libelle || 'Tournoi')) +
        // Bloc TOURNOI (racine)
        _blocNiveauHTML('rapnv-t', '🏆 Tournoi · ' + (racine.libelle || ''),
                        (racine.date_debut ? _formatDateFr(racine.date_debut) : ''), true);

    // Blocs PHASE (un par phase de l'équipe) — seulement si phases connues.
    for (var p = 0; p < phases.length; p++) {
      var ph = phases[p];
      var pfx = 'rapnv-p' + p;
      // Si la phase n'a pas d'UUID propre (cas dégénéré), on n'offre pas le saisi.
      var sousT = ph.matchs.length + ' match' + (ph.matchs.length > 1 ? 's' : '');
      html += _blocNiveauHTML(pfx, '📋 Phase · ' + (ph.libelle || ''), sousT, false);
    }

    // Queue : rapports de match détaillés (un par page à l'impression),
    // rendus en asynchrone après chargement de chaque chronologie (pt 55).
    var tousMatchsHtml = '';
    var tousM = Array.isArray(State.matchsDeLequipe) ? State.matchsDeLequipe : [];
    if (tousM.length > 0) {
      tousMatchsHtml += '<div class="rapnv-matchs" id="rapnv-matchs">';
      for (var mi = 0; mi < tousM.length; mi++) {
        var mm = tousM[mi];
        var advm = mm.adversaire_nom || mm.libelle || 'Adversaire';
        tousMatchsHtml +=
          '<section class="rapnv-match" id="rapnv-match-' + mi + '">' +
            '<div class="rapnv-match__titre">📄 Rapport de match — ' + escapeHtml(advm) + '</div>' +
            '<div class="rapport__corps" id="rapnv-match-corps-' + mi + '">' +
              '<div class="view-suivi__hint">Chargement…</div>' +
            '</div>' +
          '</section>';
      }
      tousMatchsHtml += '</div>';
    }
    html += tousMatchsHtml;

    html +=
        '<div class="rapport__actions">' +
          '<button type="button" id="btn-rapnv-print" class="rapport__btn" title="Imprimer ou enregistrer en PDF">🖨 Imprimer / PDF</button>' +
        '</div>' +
      '</div>';

    el.innerHTML = html;

    // Habillage toggle (re-rend ce même écran).
    _bindHabillageToggle(el.querySelector('.view-rapport'), function () {
      renderRapportNiveauxSuperieurs(el, compo);
    });

    // Délégation : ajout de lignes (+ classement / + aiguillage) et retrait (✕).
    var root = el.querySelector('.view-rapport');
    if (root) {
      root.addEventListener('click', function (ev) {
        var add = ev.target.closest ? ev.target.closest('.rapnv-add') : null;
        if (add) {
          _ajouterLigneStruct(add.getAttribute('data-prefixe'), add.getAttribute('data-add'));
          return;
        }
        var del = ev.target.closest ? ev.target.closest('.rapnv-del') : null;
        if (del) {
          var row = del.closest('.rapnv-row');
          if (row) row.parentNode.removeChild(row);
        }
      });
    }

    // Bouton imprimer (réutilise la classe body printing-rapport).
    var btnPrint = document.getElementById('btn-rapnv-print');
    if (btnPrint) {
      btnPrint.addEventListener('click', function () {
        document.body.classList.add('printing-rapport');
        // v3.78 — nom du PDF : « Bilan <cat> - <tournoi> - <date> ».
        _imprimerAvecTitre(_titrePdfRapport(racine.libelle || 'Tournoi'), function () {
          document.body.classList.remove('printing-rapport');
        });
      });
    }

    // Sentinelle « toujours sur ce rendu » : on est en mode rapport, compo
    // de base courante. (Pas d'id de compo à comparer pour les niveaux.)
    function niveauActif() {
      return State.viewMode === 'rapport' && State.selectedCompoId === compo.id;
    }

    // SAISI tournoi (racine).
    _brancherSaisiNiveau('rapnv-t', racine.id, niveauActif);
    // DÉDUIT tournoi = tous les matchs de l'équipe (tous niveaux confondus).
    var tousMatchs = Array.isArray(State.matchsDeLequipe) ? State.matchsDeLequipe : [];
    SuiviObs.charger(function () {
      _deduitAgrege(tousMatchs, function (res) {
        if (!niveauActif()) return;
        _peindreDeduitNiveau('rapnv-t', nomNous, res);
      });
    });

    // SAISI + DÉDUIT par phase.
    for (var q = 0; q < phases.length; q++) {
      (function (ph, idx) {
        var pfx = 'rapnv-p' + idx;
        if (ph.id) {
          _brancherSaisiNiveau(pfx, ph.id, niveauActif);
        } else {
          // Phase sans UUID propre : masque le saisi (dégradation honnête).
          var sect = document.getElementById(pfx + '-niveau');
          if (sect) {
            var sa = sect.querySelector('.rapport__saisi');
            if (sa) sa.innerHTML = '<div class="view-suivi__hint">Saisi indisponible (phase sans identifiant propre).</div>';
          }
        }
        SuiviObs.charger(function () {
          _deduitAgrege(ph.matchs, function (res) {
            if (!niveauActif()) return;
            _peindreDeduitNiveau(pfx, nomNous, res);
          });
        });
      })(phases[q], q);
    }

    // QUEUE : rapport détaillé de chaque match (réutilise le rendu match
    // factorisé _rendreRapportMatchDans, ids suffixés par l'index → pas de
    // collision). nomAdv passé explicitement. Dégradation honnête : un match
    // sans suivi affiche le vide standard de _rendreRapportMatchDans.
    if (tousM.length > 0) {
      SuiviObs.charger(function () {
        for (var mj = 0; mj < tousM.length; mj++) {
          (function (mm, idx) {
            var cible = document.getElementById('rapnv-match-corps-' + idx);
            if (!cible) return;
            var advm = mm.adversaire_nom || mm.libelle || 'Adversaire';
            if (!window.SupabaseHub || !SupabaseHub.getChronologieRencontreCoach) {
              cible.innerHTML = '<div class="rapport__vide">Suivi indisponible.</div>';
              return;
            }
            _lireChronologie(mm.id).then(function (lignes) {   // v3.91
              if (!niveauActif()) return;
              var arr = Array.isArray(lignes) ? lignes : [];
              _rendreRapportMatchDans(cible, arr, nomNous, advm, '-m' + idx, mm.id);
            }).catch(function () {
              cible.innerHTML = '<div class="rapport__vide">Lecture du suivi impossible.</div>';
            });
          })(tousM[mj], mj);
        }
      });
    }
  }

  // Format date courte FR (réutilisable). YYYY-MM-DD → « dim. 7 juin 2026 ».
  function _formatDateFr(iso) {
    if (!iso) return '';
    try {
      var d = new Date(iso);
      if (isNaN(d.getTime())) return iso;
      return d.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' });
    } catch (e) { return iso; }
  }


  // v3.78 — nom du PDF du rapport. Le navigateur propose document.title
  // comme nom de fichier : on le force le temps de l'impression.
  function _dateIsoLocale(iso) {
    if (!iso) return '';
    var d = new Date(iso);
    if (isNaN(d.getTime())) return '';
    var mm = String(d.getMonth() + 1), jj = String(d.getDate());
    return d.getFullYear() + '-' + (mm.length < 2 ? '0' + mm : mm) + '-' + (jj.length < 2 ? '0' + jj : jj);
  }
  function _titrePdfRapport(objet) {
    var code = SuiviRegl.code();
    var ctx = State.evenementEquipeContext;
    var date = (ctx && ctx.evenement) ? _dateIsoLocale(ctx.evenement.date_debut) : '';
    var t = ['Bilan' + (code ? ' ' + code : ''), (objet || '').trim(), date]
      .filter(function (x) { return !!x; }).join(' - ');
    return t.replace(/[\\/:*?"<>|]+/g, '-').replace(/\s+/g, ' ').trim();
  }
  function _imprimerAvecTitre(titre, apres) {
    var titreOriginal = document.title;
    var restaure = false;
    function restaurer() {
      if (restaure) return;
      restaure = true;
      document.title = titreOriginal;
      window.removeEventListener('afterprint', restaurer);
    }
    if (titre) document.title = titre;
    window.addEventListener('afterprint', restaurer);
    window.print();
    setTimeout(function () { if (typeof apres === 'function') apres(); }, 0);
    // Filet si afterprint ne se déclenche pas.
    setTimeout(restaurer, 1500);
  }

  function renderEditorRapport(el, compo) {
    SuiviChrono.desarmer();
    SuiviRegl.charger();   // v3.78 — code catégorie pour le nom du PDF

    // Onglet « Rapport » CONTEXTUEL (pt 55, décision Manu option 2) :
    //   • compo de MATCH  → rapport de match (le code ci-dessous, INTACT) ;
    //   • compo de BASE   → rapports de TOURNOI + PHASE(s) (niveaux
    //     supérieurs : ces evenements ont un UUID propre, mêmes RPC).
    if (!compo || compo.type_compo !== 'match') {
      renderRapportNiveauxSuperieurs(el, compo);
      return;
    }

    var evtId = compo.evenement_id || null;
    var nomNous = _nomNotreEquipe();
    var nomAdv = _nomAdversaireCourt(compo);
    var adversaire = _adversaireDeCompo(compo);
    var habillage = _habillageCourant();

    el.innerHTML =
      '<div class="view-rapport view-rapport--' + habillage + '">' +
        // En-tête : bandeau + statut COMPACT (badge en coin, plus de pleine
        //   ligne — point 3). Le déduit suit directement.
        '<div class="rapport__entete">' +
          _bandeauHTML(nomNous, 'Rapport de match — ' + adversaire) +
          '<div class="rapport__statut rapport__statut--compact" id="rapport-statut">' +
            '<span class="badge-statut badge-statut--provisoire">provisoire</span>' +
          '</div>' +
        '</div>' +
        // Déduit (lecture) en premier ; il porte le score + le détail.
        '<div id="rapport-corps" class="rapport__corps">' +
          '<div class="view-suivi__hint">Chargement du rapport…</div>' +
        '</div>' +
        // ── Bloc SAISI « Avis du coach » EN BAS (points 2). C13-a / pt 53.
        '<div class="rapport__saisi" id="rapport-saisi">' +
          '<div class="rapport__saisi-titre">Avis du coach</div>' +
          '<textarea id="rapport-bilan" class="rapport__bilan" ' +
            'placeholder="Ton verdict sur le match : ce qui a marché, les axes de travail, le ressenti…"></textarea>' +
          '<div id="rapport-bilan-lu" class="rapport__bilan-lu" style="display:none;"></div>' +
          '<div class="rapport__saisi-actions" id="rapport-saisi-actions">' +
            '<button type="button" id="btn-rapport-save" class="rapport__btn rapport__btn--primary">💾 Enregistrer le bilan</button>' +
            '<button type="button" id="btn-rapport-finaliser" class="rapport__btn">✓ Finaliser</button>' +
            '<button type="button" id="btn-rapport-rouvrir" class="rapport__btn" style="display:none;">↻ Rouvrir</button>' +
            '<span id="rapport-saisi-msg" class="rapport__saisi-msg"></span>' +
          '</div>' +
        '</div>' +
        '<div class="rapport__actions">' +
          '<button type="button" id="btn-rapport-print" class="rapport__btn" title="Imprimer ou enregistrer en PDF">🖨 Imprimer / PDF</button>' +
        '</div>' +
      '</div>';

    _bindHabillageToggle(el.querySelector('.view-rapport'), function () {
      renderEditorRapport(el, compo);
    });

    // Bouton Imprimer / PDF — pose une classe sur <body> le temps de
    // l'impression (le @media print masque tout sauf le rapport, boutons
    // d'export inclus), puis window.print(). Le navigateur gère le PDF.
    var btnPrint = document.getElementById('btn-rapport-print');
    if (btnPrint) {
      btnPrint.addEventListener('click', function () {
        document.body.classList.add('printing-rapport');
        // Déplier le panneau temps de jeu pour l'impression (l'attribut
        // open est la voie fiable ; CSS ne force pas l'ouverture d'un
        // <details>). On mémorise l'état pour le restaurer après.
        var det = document.querySelector('.view-rapport details.rapport-tdj');
        var etaitOuvert = det ? det.open : null;
        if (det) det.open = true;
        // v3.78 — nom du PDF : « Bilan <cat> - <nous> vs <adv> - <date> ».
        // Nettoyage après le dialogue d'impression.
        _imprimerAvecTitre(_titrePdfRapport(nomNous + ' vs ' + nomAdv), function () {
          document.body.classList.remove('printing-rapport');
          if (det && etaitOuvert === false) det.open = false;
        });
      });
    }

    if (!evtId) {
      var corps0 = document.getElementById('rapport-corps');
      if (corps0) corps0.innerHTML = '<div class="view-suivi__hint">Match non résolu (evenement_id absent).</div>';
      var saisi0 = document.getElementById('rapport-saisi');
      if (saisi0) saisi0.style.display = 'none';
      return;
    }

    // ── SAISI (C13-a) : charge le bilan + statut, câble les handlers.
    //    Indépendant du déduit (chargé plus bas). Si les wrappers ne sont
    //    pas là (vieux client), on masque le bloc (dégradation honnête).
    if (!window.SupabaseHub || !SupabaseHub.getRapportMatch) {
      var saisi1 = document.getElementById('rapport-saisi');
      if (saisi1) saisi1.style.display = 'none';
    } else {
      var msgEl = document.getElementById('rapport-saisi-msg');
      var taEl  = document.getElementById('rapport-bilan');
      // État local du rapport saisi (statut courant), porté par la closure.
      var etatSaisi = { statut: 'provisoire' };

      // Charge l'existant.
      SupabaseHub.getRapportMatch(evtId).then(function (res) {
        if (State.viewMode !== 'rapport' || State.selectedCompoId !== compo.id) return;
        if (res && res.ok && res.data) {
          if (taEl) taEl.value = res.data.bilan || '';
          etatSaisi.statut = res.data.statut || 'provisoire';
        } else {
          etatSaisi.statut = 'provisoire';
        }
        _appliquerEtatRapportSaisi(etatSaisi.statut);
      }).catch(function () {
        _appliquerEtatRapportSaisi('provisoire');
      });

      function _msg(txt, cls) {
        if (!msgEl) return;
        msgEl.textContent = txt || '';
        msgEl.className = 'rapport__saisi-msg' + (cls ? ' rapport__saisi-msg--' + cls : '');
      }

      // Enregistrer le bilan (upsert ; marche quel que soit le statut).
      var btnSave = document.getElementById('btn-rapport-save');
      if (btnSave) btnSave.addEventListener('click', function () {
        var val = taEl ? taEl.value : '';
        _msg('Enregistrement…', null);
        btnSave.disabled = true;
        SupabaseHub.upsertRapportMatch(evtId, val).then(function (res) {
          btnSave.disabled = false;
          if (res && res.ok) {
            if (res.data && res.data.statut) {
              etatSaisi.statut = res.data.statut;
              _appliquerEtatRapportSaisi(etatSaisi.statut);
            }
            _msg('Bilan enregistré.', 'ok');
          } else {
            _msg((res && res.error) || 'Échec de l\'enregistrement.', 'err');
          }
        });
      });

      // Finaliser (mention, jamais un cadenas : le bilan reste éditable).
      var btnFin = document.getElementById('btn-rapport-finaliser');
      if (btnFin) btnFin.addEventListener('click', function () {
        _msg('Finalisation…', null);
        btnFin.disabled = true;
        // Enregistre d'abord le bilan courant pour ne pas perdre une frappe
        // non sauvegardée, puis finalise.
        var val = taEl ? taEl.value : '';
        SupabaseHub.upsertRapportMatch(evtId, val).then(function () {
          return SupabaseHub.finaliserRapport(evtId);
        }).then(function (res) {
          btnFin.disabled = false;
          if (res && res.ok) {
            etatSaisi.statut = (res.data && res.data.statut) || 'finalise';
            _appliquerEtatRapportSaisi(etatSaisi.statut);
            _msg('Rapport finalisé.', 'ok');
          } else {
            _msg((res && res.error) || 'Échec de la finalisation.', 'err');
          }
        });
      });

      // Rouvrir (repasse en provisoire ; le bilan est conservé).
      var btnReo = document.getElementById('btn-rapport-rouvrir');
      if (btnReo) btnReo.addEventListener('click', function () {
        _msg('Réouverture…', null);
        btnReo.disabled = true;
        SupabaseHub.rouvrirRapport(evtId).then(function (res) {
          btnReo.disabled = false;
          if (res && res.ok) {
            etatSaisi.statut = (res.data && res.data.statut) || 'provisoire';
            _appliquerEtatRapportSaisi(etatSaisi.statut);
            _msg('Rapport rouvert (provisoire).', 'ok');
          } else {
            _msg((res && res.error) || 'Échec de la réouverture.', 'err');
          }
        });
      });
    }

    if (!window.SupabaseHub || !SupabaseHub.getChronologieRencontreCoach) {
      var corps1 = document.getElementById('rapport-corps');
      if (corps1) corps1.innerHTML = '<div class="view-suivi__hint">Lecture du suivi indisponible.</div>';
      return;
    }

    // Charge le référentiel (familles/libellés) ET la chronologie, puis
    // peint. Le référentiel est mémo (SuiviObs.charger idempotent).
    SuiviObs.charger(function () {
      _lireChronologie(evtId).then(function (lignes) {   // v3.91 — avec joueurs associés
        // Anti-périmé : si on a quitté l'onglet entre-temps, ne rien peindre.
        if (State.viewMode !== 'rapport' || State.selectedCompoId !== compo.id) return;
        var arr = Array.isArray(lignes) ? lignes : [];
        _peindreRapport(arr, nomNous, nomAdv, evtId);
      }).catch(function () {
        var c = document.getElementById('rapport-corps');
        if (c) c.innerHTML = '<div class="view-suivi__hint">Lecture du suivi impossible.</div>';
      });
    });
  }

  // Met à jour l'affichage du bloc saisi selon le statut courant
  // (pastille, boutons Finaliser/Rouvrir, rendu lecture pour l'impression).
  // Ne touche PAS la valeur du textarea (préserve la frappe en cours).
  // Le statut est une MENTION, jamais un cadenas (pt 52) : le textarea et
  // « Enregistrer » restent actifs même en finalisé.
  function _appliquerEtatRapportSaisi(statut) {
    var st = (statut === 'finalise') ? 'finalise' : 'provisoire';
    var statutEl = document.getElementById('rapport-statut');
    if (statutEl) {
      var libelle = (st === 'finalise') ? 'finalisé' : 'provisoire';
      statutEl.innerHTML = '<span class="badge-statut badge-statut--' + st + '">' +
        libelle + '</span>';
    }
    var btnFin = document.getElementById('btn-rapport-finaliser');
    var btnReo = document.getElementById('btn-rapport-rouvrir');
    if (btnFin) btnFin.style.display = (st === 'finalise') ? 'none' : '';
    if (btnReo) btnReo.style.display = (st === 'finalise') ? '' : 'none';

    // Rendu lecture du bilan (utilisé à l'impression ; le @media print
    // masque le textarea et montre ce div). Maintenu en phase à chaque
    // changement d'état + à la frappe (listener ci-dessous).
    _syncBilanLecture();
  }

  // Recopie le contenu du textarea dans le div lecture (pre-wrap), pour
  // que l'impression montre le bilan même si le navigateur n'imprime pas
  // proprement un <textarea>. Appelé à l'init, aux actions et à la frappe.
  function _syncBilanLecture() {
    var ta = document.getElementById('rapport-bilan');
    var lu = document.getElementById('rapport-bilan-lu');
    if (!ta || !lu) return;
    var v = (ta.value || '').trim();
    if (v) {
      lu.textContent = ta.value;
      lu.className = 'rapport__bilan-lu';
    } else {
      lu.textContent = '— Aucun bilan saisi —';
      lu.className = 'rapport__bilan-lu rapport__bilan-vide';
    }
    if (!ta._bilanSyncBound) {
      ta.addEventListener('input', _syncBilanLecture);
      ta._bilanSyncBound = true;
    }
  }

  // Agrège la chronologie et peint le corps du rapport. Lecture pure.
  function _peindreRapport(lignes, nomNous, nomAdv, evtId) {
    // Wrapper historique (chemin match) : peint dans #rapport-corps, ids
    // non suffixés. Le rendu réel est factorisé dans _rendreRapportMatchDans
    // (réutilisé en série pour la queue du rapport tournoi, pt 55).
    var corps = document.getElementById('rapport-corps');
    if (!corps) return;
    _rendreRapportMatchDans(corps, lignes, nomNous, nomAdv, '', evtId);
  }

  // Rendu d'un rapport de match dans un ÉLÉMENT donné, avec un SUFFIX d'ids
  // (vide pour le chemin match historique → ids 'rapport-subs'/'rapport-fil'/
  // 'rapport-tdj-detail' inchangés ; suffixé pour chaque match de la queue
  // tournoi → ids uniques). nomAdv passé explicitement (série multi-matchs).
  function _rendreRapportMatchDans(corps, lignes, nomNous, nomAdv, suffix, evtId) {
    if (!corps) return;
    suffix = suffix || '';
    // v3.74 (L5) — ids des blocs asynchrones (buteurs, notes, temps de jeu).
    var idBut   = 'rapport-buteurs' + suffix;
    var idFroid = 'rapport-froid' + suffix;
    var idSubs = 'rapport-subs' + suffix;
    var idFil  = 'rapport-fil' + suffix;
    var idTdj  = 'rapport-tdj-detail' + suffix;

    // Lignes effectives (annulées exclues du déduit).
    var eff = [];
    for (var i = 0; i < lignes.length; i++) {
      if (lignes[i] && lignes[i].annule !== true) eff.push(lignes[i]);
    }

    if (eff.length === 0) {
      corps.innerHTML =
        '<div class="rapport__vide">Aucune action enregistrée pour ce match.<br>' +
        'Le rapport se remplira à partir du suivi (onglet « Suivi »).</div>';
      return;
    }

    // 1) Score (réutilise la logique SUM par camp, hors annulées).
    var score = _calculerScore(lignes);

    // 2) Décompte par observable et par camp.
    //    compte[observable_id] = { nous, adv }
    var compte = {};
    var subs = [];        // substitutions effectives (sortant→entrant)
    var conq = [];        // v3.74 — lignes conquête v1.2 {l, o}
    var fautes = [];      // v3.76 — lignes « obs-A-faute-<id> »
    var idFautes = 'rapport-fautes' + suffix;
    var ftech = [];       // v3.77 — en-avant / passe en avant
    var pied = [];        // v3.80 — jeu au pied {l, o}
    var marq = [];        // v3.90 — actions marquantes (lignes)
    var collec = [];      // v4.01 — 22 m, maul, renvoi, en-but (codage vidéo)
    var idMarq = 'rapport-marq' + suffix;
    var idPied = 'rapport-pied' + suffix;
    var idFtech = 'rapport-ftech' + suffix;
    var buteurs = {};     // v3.74 — {uuid: {transfo:[réussies,tentées], penalite:[…], drop:[…]}}
    var BUT = {
      'obs-A-transfo':        { k: 'transfo',  ok: true },
      'obs-A-transfo-ratee':  { k: 'transfo',  ok: false },
      'obs-A-penalite':       { k: 'penalite', ok: true },
      'obs-A-penalite-ratee': { k: 'penalite', ok: false },
      'obs-A-drop':           { k: 'drop',     ok: true }
    };
    for (var j = 0; j < eff.length; j++) {
      var l = eff[j];
      var oid = l.observable_id;
      if (!oid) continue;
      if (oid === 'obs-A-substitution') {
        subs.push(l);
        continue;
      }
      // v4.01 — codes du codage vidéo : sections dédiées (cartons bleus et drops ratés : familles).
      if (window.CodageRef && window.CodageRef.estNouveau(oid) && oid !== 'obs-A-bleu' && oid !== 'obs-A-drop-rate') {
        if (window.CodageRef.lire(oid).ty === 'co') collec.push(l);
        continue;   // gestes : _rapportGestesHTML relit toutes les lignes
      }
      // v3.76 — fautes : section dédiée (type × équipe, par joueur).
      if (oid.indexOf(_PREFIXE_FAUTE) === 0) { fautes.push(l); continue; }
      // v3.90 — actions marquantes (socle + ajouts) : section dédiée, nous.
      if (oid.indexOf(_PREFIXE_MARQ) === 0) { if (l.equipe_concernee !== 'adverse') marq.push(l); continue; }
      // v3.74 (L5) — conquête v1.2 : section dédiée (lanceur × issue).
      var tq = SuiviObs.trouver(oid);
      if (tq && tq.famille === 'conquete') { conq.push({ l: l, o: tq.o }); continue; }
      // v3.77 — en-avant / passe en avant : section dédiée, hors fautes.
      if (tq && tq.famille === 'faute_technique') { ftech.push({ l: l, o: tq.o }); continue; }
      // v3.80 — jeu au pied : section dédiée.
      if (tq && tq.famille === 'jeu_au_pied') { pied.push({ l: l, o: tq.o }); continue; }
      // v3.74 (L5) — tentatives au pied de NOTRE équipe, par buteur.
      if (BUT[oid] && l.equipe_concernee !== 'adverse' && l.joueur_uuid) {
        var bj = buteurs[l.joueur_uuid] || (buteurs[l.joueur_uuid] = { transfo: [0, 0], penalite: [0, 0], drop: [0, 0] });
        var bc = bj[BUT[oid].k];
        bc[1] += 1;
        if (BUT[oid].ok) bc[0] += 1;
      }
      if (!compte[oid]) compte[oid] = { nous: 0, adv: 0 };
      if (l.equipe_concernee === 'adverse') compte[oid].adv += 1;
      else compte[oid].nous += 1;
    }

    // 3) Regroupe par famille pour l'affichage.
    var ordreFam = ['score', 'discipline', 'jeu_collectif'];
    // v3.74 : la conquête v1.2 a sa propre section ; ici ne restent que les
    // anciens identifiants (suivi bénévole / Mode Vidéo / matchs passés).
    var titreFam = { score: 'Score', discipline: 'Discipline', jeu_collectif: 'Jeu collectif (ancien suivi)' };
    var parFamille = { score: [], discipline: [], jeu_collectif: [], autre: [] };
    for (var oid2 in compte) {
      if (!compte.hasOwnProperty(oid2)) continue;
      var fam = _familleDeObs(oid2);
      var info = (typeof SuiviObs.libelle === 'function') ? SuiviObs.libelle(oid2) : null;
      var ligne = {
        libelle: (info && info.libelle) ? info.libelle : oid2,
        icone: (info && info.icone) ? info.icone : '',
        nous: compte[oid2].nous,
        adv: compte[oid2].adv
      };
      if (fam === 'score') parFamille.score.push(ligne);
      else if (fam === 'discipline') parFamille.discipline.push(ligne);
      else if (fam === 'jeu_collectif') parFamille.jeu_collectif.push(ligne);
      else if (fam === 'mouvement') { /* substitution déjà sortie ; blessure → mouvement */ parFamille.discipline.push(ligne); }
      else parFamille.autre.push(ligne);
    }

    var html = '';

    // SCORE en grand (le déduit phare).
    html += '<div class="rapport-score">' +
              '<div class="rapport-score__side">' +
                '<div class="rapport-score__eq">' + escapeHtml(nomNous || 'Nous') + '</div>' +
                '<div class="rapport-score__pts">' + score.mom + '</div>' +
              '</div>' +
              '<div class="rapport-score__sep">—</div>' +
              '<div class="rapport-score__side">' +
                '<div class="rapport-score__eq">' + escapeHtml(nomAdv || 'Adversaire') + '</div>' +
                '<div class="rapport-score__pts">' + score.adv + '</div>' +
              '</div>' +
            '</div>';

    // RÉCAP PAR FAMILLE (tableau Nous / Adverse).
    for (var f = 0; f < ordreFam.length; f++) {
      var key = ordreFam[f];
      var liste = parFamille[key];
      if (!liste || liste.length === 0) continue;
      html += '<section class="rapport-bloc">' +
                '<h4 class="rapport-bloc__titre">' + titreFam[key] + '</h4>' +
                '<table class="rapport-tab">' +
                  '<thead><tr><th>Action</th><th>' + escapeHtml(nomNous || 'Nous') + '</th><th>' + escapeHtml(nomAdv || 'Adv.') + '</th></tr></thead>' +
                  '<tbody>';
      for (var k = 0; k < liste.length; k++) {
        var r = liste[k];
        html += '<tr>' +
                  '<td>' + (r.icone ? (escapeHtml(r.icone) + ' ') : '') + escapeHtml(r.libelle) + '</td>' +
                  '<td class="rapport-tab__n">' + r.nous + '</td>' +
                  '<td class="rapport-tab__n">' + r.adv + '</td>' +
                '</tr>';
      }
      html += '</tbody></table></section>';
    }

    // v3.74 (L5) — CONQUÊTE détaillée : par phase, issue × lanceur.
    html += _rapportConqueteHTML(conq, nomNous, nomAdv);

    html += _rapportCollectifHTML(collec, nomNous, nomAdv) + _rapportGestesHTML(eff, nomNous, nomAdv);   // v4.01

    // v3.76 — FAUTES (libellés de la pioche, noms : asynchrones).
    if (fautes.length) {
      html += '<section class="rapport-bloc">' +
                '<h4 class="rapport-bloc__titre">🚩 Fautes <span class="rapport-bloc__n">(' + fautes.length + ')</span></h4>' +
                '<div id="' + idFautes + '"><p class="view-suivi__hint">Chargement…</p></div>' +
              '</section>';
    }

    // v3.80 — JEU AU PIED (contexte × issue ; botteurs en asynchrone).
    if (pied.length) {
      html += '<section class="rapport-bloc">' +
                '<h4 class="rapport-bloc__titre">🦶 Jeu au pied <span class="rapport-bloc__n">(' + pied.length + ')</span></h4>' +
                _rapportPiedHTML(pied, nomNous, nomAdv) +
                '<div id="' + idPied + '"></div>' +
              '</section>';
    }

    // v3.90 — ACTIONS MARQUANTES (libellés + noms : asynchrones).
    if (marq.length) {
      html += '<section class="rapport-bloc">' +
                '<h4 class="rapport-bloc__titre">⭐ Actions marquantes <span class="rapport-bloc__n">(' + marq.length + ')</span></h4>' +
                '<div id="' + idMarq + '"><p class="view-suivi__hint">Chargement…</p></div>' +
              '</section>';
    }

    // v3.77 — EN-AVANT / PASSE EN AVANT (comptés à part des fautes).
    if (ftech.length) {
      html += '<section class="rapport-bloc">' +
                '<h4 class="rapport-bloc__titre">✋ En-avant / passe en avant <span class="rapport-bloc__n">(' + ftech.length + ')</span></h4>' +
                '<div id="' + idFtech + '">' + _fautesTechTableHTML(ftech, nomNous, nomAdv) + '</div>' +
              '</section>';
    }

    // v3.74 (L5) — BUTEURS : réussite au pied par joueur (noms asynchrones).
    if (Object.keys(buteurs).length) {
      html += '<section class="rapport-bloc">' +
                '<h4 class="rapport-bloc__titre">🎯 Buteurs</h4>' +
                '<div id="' + idBut + '"><p class="view-suivi__hint">Résolution des noms…</p></div>' +
              '</section>';
    }

    // v3.74 (L5) — OBSERVATIONS À FROID + remarque conquête (asynchrone).
    if (evtId) {
      html += '<section class="rapport-bloc" id="' + idFroid + '" hidden></section>';
    }
    // v3.83 — DÉBRIEF VIDÉO (rapport de match seul ; asynchrone).
    if (evtId && !suffix) {
      html += '<section class="rapport-bloc" id="rapport-debrief" hidden></section>';
    }

    // SUBSTITUTIONS (nominatif sortant → entrant, côté nous).
    if (subs.length > 0) {
      html += '<section class="rapport-bloc">' +
                '<h4 class="rapport-bloc__titre">🔄 Substitutions <span class="rapport-bloc__n">(' + subs.length + ')</span></h4>' +
                '<ul id="' + idSubs + '" class="rapport-subs">' +
                  '<li class="view-suivi__hint">Résolution des noms…</li>' +
                '</ul>' +
              '</section>';
    }

    // FIL CHRONOLOGIQUE (le « comment » du match) — toutes les actions
    // effectives, groupées par période, ordonnées par horodatage. Noms
    // résolus en asynchrone (comme les substitutions). Le récap par
    // famille ci-dessus donne le « combien » ; ce fil donne le déroulé.
    html += '<section class="rapport-bloc">' +
              '<h4 class="rapport-bloc__titre">📋 Déroulé du match <span class="rapport-bloc__n">(' + eff.length + ')</span></h4>' +
              '<div id="' + idFil + '-veo"></div>' +   // v3.81 — lien VEO (asynchrone)
              '<div id="' + idFil + '" class="rapport-fil">' +
                '<p class="view-suivi__hint">Résolution des noms…</p>' +
              '</div>' +
            '</section>';

    // TEMPS DE JEU — panneau replié, incertitude assumée (SUIVI-COACH-7).
    // v3.74 (L5) — calcul sur la MINUTE DE MATCH (RPC C14-b), asynchrone.
    html += '<details class="rapport-tdj">' +
              '<summary class="rapport-tdj__sum">⏱ Temps de jeu</summary>' +
              '<div class="rapport-tdj__corps">' +
                '<p class="rapport-tdj__avert">Calcul sur la <strong>minute de match</strong> : arrondi à la minute, ' +
                'temps additionnel non compté, exclusion temporaire déduite seulement si son retour est saisi. ' +
                'Fiable si tous les remplacements et cartons sont saisis (import FFR ou VEO).</p>' +
                '<div id="' + idTdj + '">' +
                  '<p class="view-suivi__hint">' + (evtId ? 'Calcul…' : 'Indisponible pour ce match.') + '</p>' +
                '</div>' +
              '</div>' +
            '</details>';

    corps.innerHTML = html;

    // Résolution asynchrone des noms pour les substitutions (RPC en lot
    // get_noms_personnes). Dégradation honnête : repli #id si non résolu.
    if (subs.length > 0) _peindreSubsRapport(subs, idSubs);

    // Fil chronologique (noms résolus en asynchrone, même voie).
    _peindreFilRapport(eff, idFil, nomAdv);

    // v3.74 (L5) — blocs asynchrones.
    if (Object.keys(buteurs).length) _peindreButeursRapport(buteurs, idBut);
    if (fautes.length) _peindreFautesRapport(fautes, idFautes, nomNous, nomAdv);   // v3.76
    if (ftech.length) _peindreFautesTechRapport(ftech, idFtech, nomNous, nomAdv);  // v3.77
    if (pied.length) _peindreBotteursPied(pied, idPied, nomNous);                  // v3.80
    if (marq.length) _peindreMarqRapport(marq, idMarq);                             // v3.90
    if (evtId && !suffix) _peindreDebrief(evtId, 'rapport-debrief', lignes);      // v3.83
    if (evtId) {
      // v3.81 / v3.82 — lien VEO ; si des repères VEO sont rapprochés, le
      // déroulé est repeint avec leurs « ▶ ».
      _peindreFroidRapport(evtId, idFroid, idFil + '-veo', function () {
        _peindreFilRapport(eff, idFil, nomAdv, evtId);
      });
      _peindreTdjRapport(evtId, idTdj);
    }
  }

  // ════════════════════════════════════════════════════════════
  // v3.74 — SUIVI-VEO lot L5 : blocs du rapport de match.
  // ════════════════════════════════════════════════════════════

  // ════════════════════════════════════════════════════════════
  // v3.80 — JEU AU PIED (FAIT FOI Conception-JEU-AU-PIED-v1). Référentiel
  // v1.3 : jeu_au_pied.contextes (ordre, libellés) + une liste d'issues par
  // contexte (grille). Ligne : 'obs-A-pied-<contexte>-<issue>', 0 point.
  // ════════════════════════════════════════════════════════════
  function _contextesPied() {
    var jp = SuiviObs.catA && SuiviObs.catA.jeu_au_pied;
    return (jp && Array.isArray(jp.contextes)) ? jp.contextes : [];
  }
  function _libCtxPied(code) {
    var c = _contextesPied().filter(function (x) { return x.code === code; })[0];
    return c ? c.libelle : code;
  }
  // J6-A — rubrique masquée en école de rugby (M6 → M12).
  function _estEcoleDeRugby() {
    var code = (typeof SuiviRegl !== 'undefined' && SuiviRegl.code) ? SuiviRegl.code() : null;
    return ['M6', 'M8', 'M10', 'M12'].indexOf(code) >= 0;
  }
  // Écran des issues d'un contexte, groupées réussi / moyen / raté.
  function _ouvrirPied(evtId, perCourante, ctx) {
    var pal = document.getElementById('suivi-palette');
    var jp = SuiviObs.catA && SuiviObs.catA.jeu_au_pied;
    var issues = (jp && Array.isArray(jp[ctx])) ? jp[ctx] : [];
    if (!pal || !issues.length) return;
    var adverse = (SuiviSaisie.campPied === 'adverse');
    var h = '<div class="suivi-attrib">';
    h += '<div class="suivi-attrib__title">🦶 ' + escapeHtml(_libCtxPied(ctx)) + ' — ' +
         escapeHtml(adverse ? (SuiviChrono.nomAdv || 'Adversaire') : (SuiviChrono.nomNous || 'Nous')) + '</div>';
    [['reussi', '✅ Réussi'], ['moyen', '⚠️ Moyen'], ['rate', '❌ Raté']].forEach(function (g) {
      var liste = issues.filter(function (o) { return o.nature === g[0]; });
      if (!liste.length) return;
      h += '<div class="suivi-palette__lbl" style="margin-top:12px;font-weight:600">' + g[1] + '</div>';
      h += '<div class="suivi-obsb__grid">';
      liste.forEach(function (o) {
        h += '<button type="button" class="suivi-obsb__btn" data-pied-obs="' + escapeHtml(o.uuid) + '">' + escapeHtml(o.libelle_court) + '</button>';
      });
      h += '</div>';
    });
    h += '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">' +
         '<button type="button" class="suivi-chrono__btn" id="pied-retour">↩ Retour</button></div>';
    h += '</div>';
    pal.innerHTML = h;
    document.getElementById('pied-retour').addEventListener('click', function () { _peindrePalette(evtId, perCourante); });
    pal.querySelectorAll('[data-pied-obs]').forEach(function (b) {
      b.addEventListener('click', function () {
        var uuid = b.getAttribute('data-pied-obs');
        var obs = issues.filter(function (o) { return o.uuid === uuid; })[0];
        if (!obs) return;
        if (adverse) {
          var ms = _minuteSaisie();
          if (!ms) return;
          _saisirObservable(evtId, {
            observableId: obs.uuid, categorieObs: 'A', valeurPoints: 0,
            equipeConcernee: 'adverse', minuteMatch: ms.minute, periode: ms.periode
          }, function () { _peindrePalette(evtId, perCourante); });
        } else {
          _ouvrirAttribution(evtId, perCourante,
            { uuid: obs.uuid, libelle_court: obs.libelle_long || obs.libelle_court, icone: '🦶', points: 0 },
            { sansJoueur: true,
              surRetour: function () { _ouvrirPied(evtId, perCourante, ctx); },
              apresSaisie: function () { _peindrePalette(evtId, perCourante); } });
        }
      });
    });
  }
  // Rapport : par équipe, contexte × tentés / réussis (%) / moyens / ratés,
  // puis la répartition par nature. Synchrone.
  // v4.01 — CODAGE-VIDEO : jeu collectif (entrées dans les 22, maul, renvoi, en-but).
  function _rapportCollectifHTML(collec, nomNous, nomAdv) {
    if (!collec.length) return '';
    var R = window.CodageRef, h = '<section class="rapport-bloc"><h4 class="rapport-bloc__titre">🎬 Jeu collectif</h4>' +
      '<table class="rapport-tab"><thead><tr><th>Action</th><th>' + escapeHtml(nomNous || 'Nous') + '</th><th>' + escapeHtml(nomAdv || 'Adv.') + '</th></tr></thead><tbody>';
    [5, 2, 3, 4].forEach(function (i) {
      R.CO[i][3].forEach(function (oid, k) {
        var a = collec.filter(function (l) { return l.observable_id === oid; });
        if (!a.length) return;
        var adv = a.filter(function (l) { return l.equipe_concernee === 'adverse'; }).length;
        h += '<tr><td>' + escapeHtml(R.CO[i][0] + ' : ' + R.CO[i][2][k].toLowerCase()) + '</td><td class="rapport-tab__n">' +
             (a.length - adv) + '</td><td class="rapport-tab__n">' + adv + '</td></tr>';
      });
    });
    return h + '</tbody></table></section>';
  }
  // v4.01 — gestes notés (niveaux 0 à 3), match codé sur la vidéo seulement (D12).
  // Bilan d'équipe : pas de classement entre joueurs (D10).
  function _rapportGestesHTML(eff, nomNous, nomAdv) {
    var R = window.CodageRef, n = 0, corps = '';
    if (!R) return '';
    [['notre', nomNous || 'Nous'], ['adverse', nomAdv || 'Adversaire']].forEach(function (eq) {
      var t = {};
      eff.forEach(function (l) {
        if (l.source_saisie !== 'video' || (l.equipe_concernee === 'adverse') !== (eq[0] === 'adverse')) return;
        var g = R.geste(l.observable_id);
        if (!g) return;
        if (!t[g.h]) t[g.h] = [0, 0, 0, 0];
        t[g.h][g.k] += 1; n += 1;
      });
      var hs = Object.keys(t);
      if (!hs.length) return;
      corps += '<table class="rapport-tab"><thead><tr><th>' + escapeHtml(eq[1]) + '</th><th>0</th><th>1</th><th>2</th><th>3</th><th>2 ou 3</th></tr></thead><tbody>' +
        hs.map(function (h) {
          var c = t[h], tot = c[0] + c[1] + c[2] + c[3];
          return '<tr><td>' + escapeHtml(R.H[h][0]) + '</td>' + c.map(function (x) { return '<td class="rapport-tab__n">' + x + '</td>'; }).join('') +
                 '<td class="rapport-tab__n">' + (c[2] + c[3]) + ' sur ' + tot + ' (' + Math.round(100 * (c[2] + c[3]) / tot) + ' %)</td></tr>';
        }).join('') + '</tbody></table>';
    });
    if (!n) return '';
    return '<section class="rapport-bloc"><h4 class="rapport-bloc__titre">🎬 Gestes notés <span class="rapport-bloc__n">(' + n + ')</span></h4>' +
           '<p class="view-suivi__hint" style="text-align:left">Niveau 2 = ce qu\'on attend, 3 = l\'action crée un avantage.</p>' + corps + '</section>';
  }
  function _rapportPiedHTML(pied, nomNous, nomAdv) {
    var html = '';
    [['notre', nomNous || 'Nous'], ['adverse', nomAdv || 'Adversaire']].forEach(function (eq) {
      var lignes = pied.filter(function (p) { return (p.l.equipe_concernee === 'adverse') === (eq[0] === 'adverse'); });
      if (!lignes.length) return;
      var parCtx = {}, tot = { t: 0, r: 0, m: 0, x: 0 };
      lignes.forEach(function (p) {
        var c = p.o.contexte;
        if (!parCtx[c]) parCtx[c] = { t: 0, r: 0, m: 0, x: 0, nat: {} };
        var k = (p.o.nature === 'reussi') ? 'r' : (p.o.nature === 'moyen' ? 'm' : 'x');
        parCtx[c].t += 1; parCtx[c][k] += 1; tot.t += 1; tot[k] += 1;
        if (p.o.nature !== 'moyen') parCtx[c].nat[p.o.libelle_court] = (parCtx[c].nat[p.o.libelle_court] || 0) + 1;
      });
      function pct(a, b) { return b ? Math.round(100 * a / b) + ' %' : '—'; }
      html += '<table class="rapport-tab"><thead><tr><th>' + escapeHtml(eq[1]) + '</th><th>Tentés</th><th>Réussis</th><th>Moyens</th><th>Ratés</th></tr></thead><tbody>';
      _contextesPied().forEach(function (ctx) {
        var c = parCtx[ctx.code];
        if (!c) return;
        var det = Object.keys(c.nat).map(function (k) { return k + ' ' + c.nat[k]; }).join(' · ');
        html += '<tr><td>' + escapeHtml(ctx.libelle) + (det ? '<br><small style="opacity:.75">' + escapeHtml(det) + '</small>' : '') + '</td>' +
                '<td class="rapport-tab__n">' + c.t + '</td>' +
                '<td class="rapport-tab__n">' + c.r + ' (' + pct(c.r, c.t) + ')</td>' +
                '<td class="rapport-tab__n">' + c.m + '</td><td class="rapport-tab__n">' + c.x + '</td></tr>';
      });
      html += '<tr><td><strong>Total</strong></td><td class="rapport-tab__n"><strong>' + tot.t + '</strong></td>' +
              '<td class="rapport-tab__n"><strong>' + tot.r + ' (' + pct(tot.r, tot.t) + ')</strong></td>' +
              '<td class="rapport-tab__n"><strong>' + tot.m + '</strong></td><td class="rapport-tab__n"><strong>' + tot.x + '</strong></td></tr>';
      html += '</tbody></table>';
    });
    return html;
  }
  // Rapport : botteurs (nous), tentés / réussis par joueur. Noms asynchrones.
  function _peindreBotteursPied(pied, cibleId, nomNous) {
    var par = {};
    pied.forEach(function (p) {
      if (p.l.equipe_concernee === 'adverse' || !p.l.joueur_uuid) return;
      var b = par[p.l.joueur_uuid] || (par[p.l.joueur_uuid] = { t: 0, r: 0, ctx: {} });
      b.t += 1; if (p.o.nature === 'reussi') b.r += 1;
      b.ctx[p.o.contexte] = (b.ctx[p.o.contexte] || 0) + 1;
    });
    var ids = Object.keys(par);
    if (!ids.length) return;
    var pNoms = (window.SupabaseHub && typeof SupabaseHub._resolveNoms === 'function')
      ? SupabaseHub._resolveNoms(ids).catch(function () { return new Map(); }) : Promise.resolve(new Map());
    pNoms.then(function (map) {
      var box = document.getElementById(cibleId);
      if (!box) return;
      var rows = ids.map(function (u) {
        var e = map && map.get ? map.get(u) : null;
        var n = e ? (((e.prenom || '').trim() + ' ' + (e.nom || '').trim()).trim()) : '';
        return { nom: n || _idCourt(u), b: par[u] };
      }).sort(function (a, b) { return b.b.t - a.b.t; });
      var h = '<table class="rapport-tab"><thead><tr><th>Botteurs (' + escapeHtml(nomNous || 'nous') + ')</th><th>Tentés</th><th>Réussis</th><th>Contextes</th></tr></thead><tbody>';
      rows.forEach(function (r) {
        var ctx = Object.keys(r.b.ctx).map(function (c) { return _libCtxPied(c) + ' ' + r.b.ctx[c]; }).join(' · ');
        h += '<tr><td>' + escapeHtml(r.nom) + '</td><td class="rapport-tab__n">' + r.b.t + '</td>' +
             '<td class="rapport-tab__n">' + r.b.r + ' (' + Math.round(100 * r.b.r / r.b.t) + ' %)</td>' +
             '<td><small>' + escapeHtml(ctx) + '</small></td></tr>';
      });
      box.innerHTML = h + '</tbody></table>';
    });
  }

  // Conquête v1.2 : pour chaque phase, issue (lignes) × lanceur (colonnes),
  // plus le taux de ballons gagnés sur chaque lancer. Synchrone.
  function _rapportConqueteHTML(conq, nomNous, nomAdv) {
    if (!conq || !conq.length || !SuiviObs.catA || !SuiviObs.catA.conquete) return '';
    var ref = SuiviObs.catA.conquete;
    var html = '<section class="rapport-bloc"><h4 class="rapport-bloc__titre">Conquête</h4>';
    [['touche', 'Touche', 'lancer'], ['melee', 'Mêlée', 'introduction']].forEach(function (ph) {
      var issues = Array.isArray(ref[ph[0]]) ? ref[ph[0]] : [];
      var lignes = conq.filter(function (c) { return c.o.phase === ph[0]; });
      if (!lignes.length) return;
      var n = {}, totN = 0, totA = 0, gagN = 0, gagA = 0;
      lignes.forEach(function (c) {
        var adv = (c.l.equipe_concernee === 'adverse');
        var k = c.o.uuid;
        if (!n[k]) n[k] = { nous: 0, adv: 0 };
        // v3.91 (D5) — mêlée : pénalité / coup franc obtenus par l'équipe qui
        // introduit = gagnée par elle (pour_nous est vu de NOTRE côté).
        var gagne = (c.o.issue === 'gagnee') ||
          (ph[0] === 'melee' && (c.o.issue === 'penalite' || c.o.issue === 'coup_franc') && c.o.pour_nous === !adv);
        if (adv) { n[k].adv += 1; totA += 1; if (gagne) gagA += 1; }
        else { n[k].nous += 1; totN += 1; if (gagne) gagN += 1; }
      });
      function pct(a, b) { return b ? (' (' + Math.round(100 * a / b) + ' %)') : ''; }
      html += '<table class="rapport-tab"><thead><tr><th>' + ph[1] + '</th>' +
              '<th>' + escapeHtml((nomNous || 'Nous') + ' — ' + ph[2]) + '</th>' +
              '<th>' + escapeHtml((nomAdv || 'Adv.') + ' — ' + ph[2]) + '</th></tr></thead><tbody>';
      issues.forEach(function (o) {
        var c = n[o.uuid];
        if (!c) return;
        html += '<tr><td>' + escapeHtml(o.libelle_court) + '</td>' +
                '<td class="rapport-tab__n">' + c.nous + '</td><td class="rapport-tab__n">' + c.adv + '</td></tr>';
      });
      html += '<tr><td><strong>' + (ph[0] === 'melee'                                   // v3.91 (D4)
                ? 'Gagnées par l\'équipe qui a introduit</strong><br><small>ballon, pénalité ou coup franc obtenus</small>'
                : 'Gagnées par l\'équipe qui a lancé</strong>') + '</td>' +
              '<td class="rapport-tab__n"><strong>' + gagN + '/' + totN + pct(gagN, totN) + '</strong></td>' +
              '<td class="rapport-tab__n"><strong>' + gagA + '/' + totA + pct(gagA, totA) + '</strong></td></tr>';
      html += '</tbody></table>';
    });
    return html + '</section>';
  }

  // Buteurs : réussite par joueur (transformations, pénalités, drops réussis).
  function _peindreButeursRapport(buteurs, cibleId) {
    var box = document.getElementById(cibleId);
    if (!box) return;
    var ids = Object.keys(buteurs);
    function cell(c) {
      if (!c[1]) return '—';
      return c[0] + '/' + c[1] + ' (' + Math.round(100 * c[0] / c[1]) + ' %)';
    }
    function peindre(map) {
      var rows = ids.map(function (id) {
        var e = map && map.get ? map.get(id) : null;
        var nom = e ? (((e.prenom || '').trim() + ' ' + (e.nom || '').trim()).trim()) : '';
        return { nom: nom || _idCourt(id), b: buteurs[id] };
      }).sort(function (a, b) {
        return (b.b.transfo[1] + b.b.penalite[1]) - (a.b.transfo[1] + a.b.penalite[1]);
      });
      var h = '<table class="rapport-tab"><thead><tr><th>Joueur</th><th>Transformations</th><th>Pénalités</th><th>Drops</th></tr></thead><tbody>';
      rows.forEach(function (r) {
        h += '<tr><td>' + escapeHtml(r.nom) + '</td>' +
             '<td class="rapport-tab__n">' + cell(r.b.transfo) + '</td>' +
             '<td class="rapport-tab__n">' + cell(r.b.penalite) + '</td>' +
             '<td class="rapport-tab__n">' + (r.b.drop[0] ? String(r.b.drop[0]) : '—') + '</td></tr>';
      });
      h += '</tbody></table><p class="view-suivi__hint" style="text-align:left">Réussies / tentées. ' +
           'Les tentatives ratées ne sont connues que si elles ont été saisies (VEO) ; la feuille FFR ne les donne pas.</p>';
      box.innerHTML = h;
    }
    if (window.SupabaseHub && typeof SupabaseHub._resolveNoms === 'function') {
      SupabaseHub._resolveNoms(ids).then(peindre).catch(function () { peindre(new Map()); });
    } else {
      peindre(new Map());
    }
  }

  // Observations à froid + remarque conquête (rapports.donnees du match).
  function _peindreFroidRapport(evtId, cibleId, idVeo, onVeo) {
    var box = document.getElementById(cibleId);
    var hub = window.SupabaseHub;
    if (!box || !hub || typeof hub.getRapportMatch !== 'function') return;
    var catId = _categorieCourante();
    var pListe = (catId && typeof hub.listerObservablesFroid === 'function')
      ? hub.listerObservablesFroid(catId, true).catch(function () { return { ok: false }; })
      : Promise.resolve({ ok: false });
    Promise.all([hub.getRapportMatch(evtId), pListe]).then(function (res) {
      var d = (res[0] && res[0].ok && res[0].data && res[0].data.donnees) ? res[0].data.donnees : null;
      var notes = (d && d.notes_froid && typeof d.notes_froid === 'object') ? d.notes_froid : {};
      var remq = (d && typeof d.remarque_conquete === 'string') ? d.remarque_conquete.trim() : '';
      var remp = (d && typeof d.remarque_jeu_pied === 'string') ? d.remarque_jeu_pied.trim() : '';   // v3.80
      // v3.81 — lien vers la vidéo VEO du match, en tête du déroulé.
      var boxVeo = idVeo ? document.getElementById(idVeo) : null;
      if (d && d.veo && typeof d.veo === 'object') {   // v3.82 — repères pour les « ▶ » du déroulé
        _veoCacheRapport[evtId] = d.veo;
        if (typeof onVeo === 'function' && Array.isArray(d.veo.reperes) &&
            d.veo.reperes.some(function (r) { return r && r.lg; })) onVeo();
      }
      if (boxVeo && d && d.veo && typeof d.veo.url === 'string' && /^https:\/\//i.test(d.veo.url)) {
        boxVeo.innerHTML = '<p class="view-suivi__hint" style="text-align:left"><a href="' + escapeHtml(d.veo.url) +
          '" target="_blank" rel="noopener">🎥 Ouvrir la vidéo VEO du match</a> — « ▶ mm:ss » = temps à atteindre dans la vidéo.</p>';
      }
      var libs = {};
      ((res[1] && res[1].ok && Array.isArray(res[1].data)) ? res[1].data : []).forEach(function (o) {
        libs[o.id] = o;
      });
      var ids = Object.keys(notes).filter(function (k) { return String(notes[k] || '').trim(); });
      if (!ids.length && !remq && !remp) return;   // rien à montrer : la section reste masquée
      ids.sort(function (a, b) {
        var oa = libs[a] ? libs[a].ordre : 9999, ob = libs[b] ? libs[b].ordre : 9999;
        return oa - ob;
      });
      var h = '<h4 class="rapport-bloc__titre">📝 Observations à froid</h4>';
      ids.forEach(function (k) {
        var lib = libs[k] ? libs[k].libelle : 'Observable retiré';
        h += '<p style="margin:8px 0"><strong>' + escapeHtml(lib) + '</strong><br>' +
             escapeHtml(String(notes[k])).replace(/\n/g, '<br>') + '</p>';
      });
      if (remq) {
        h += '<p style="margin:8px 0"><strong>Conquête — remarque générale</strong><br>' +
             escapeHtml(remq).replace(/\n/g, '<br>') + '</p>';
      }
      if (remp) {   // v3.80
        h += '<p style="margin:8px 0"><strong>Jeu au pied — remarque générale</strong><br>' +
             escapeHtml(remp).replace(/\n/g, '<br>') + '</p>';
      }
      box.innerHTML = h;
      box.removeAttribute('hidden');
    }).catch(function () { /* section optionnelle : silence */ });
  }

  // Temps de jeu (RPC C14-b, minute de match) + règle « tous les inscrits
  // doivent entrer en jeu » de la catégorie (règlement, ex. M16).
  function _peindreTdjRapport(evtId, cibleId) {
    var box = document.getElementById(cibleId);
    var hub = window.SupabaseHub;
    if (!box || !hub || typeof hub.getTempsDeJeuRencontre !== 'function') return;
    SuiviRegl.charger(function () {
      hub.getTempsDeJeuRencontre(evtId).then(function (res) {
        if (!res || !res.ok) {
          box.innerHTML = '<p class="view-suivi__hint">Temps de jeu indisponible : ' + escapeHtml((res && res.error) || 'erreur') + '</p>';
          return null;
        }
        var lignes = Array.isArray(res.data) ? res.data : [];
        var p = (typeof hub._resolveNoms === 'function')
          ? hub._resolveNoms(lignes.map(function (l) { return l.out_joueur_id; })).catch(function () { return new Map(); })
          : Promise.resolve(new Map());
        return p.then(function (map) {
          function nom(id) {
            var e = map && map.get ? map.get(id) : null;
            var t = e ? (((e.prenom || '').trim() + ' ' + (e.nom || '').trim()).trim()) : '';
            return t || _idCourt(id);
          }
          var complet = lignes.some(function (l) { return l.out_chrono_complet === true; });
          var h = '';
          if (!complet) {
            h += '<p class="view-suivi__hint" style="text-align:left">Durées des périodes non configurées : ' +
                 'renseigne-les dans l\'onglet Suivi pour obtenir les minutes.</p>';
          }
          h += '<table class="rapport-tab"><thead><tr><th>N°</th><th>Joueur</th><th>Temps</th></tr></thead><tbody>';
          lignes.forEach(function (l) {
            var t = !l.out_est_entre ? 'non entré'
                  : (complet ? ('~' + Math.round(Number(l.out_minutes_jeu) || 0) + ' min') : 'entré');
            h += '<tr><td class="rapport-tab__n">' + escapeHtml(l.out_numero_maillot != null ? String(l.out_numero_maillot) : '—') + '</td>' +
                 '<td>' + escapeHtml(nom(l.out_joueur_id)) + '</td>' +
                 '<td class="rapport-tab__n">' + escapeHtml(t) + '</td></tr>';
          });
          h += '</tbody></table>';
          var regle = SuiviRegl.regle();
          var nonEntres = lignes.filter(function (l) { return !l.out_est_entre; });
          if (regle && regle.tous_inscrits_entrent === true && nonEntres.length) {
            h += '<p class="rapport-tdj__avert">⚠ Règlement ' + escapeHtml(SuiviRegl.code() || '') +
                 ' : tous les joueurs inscrits doivent entrer en jeu. Non entré(s) : ' +
                 escapeHtml(nonEntres.map(function (l) { return nom(l.out_joueur_id); }).join(', ')) + '.</p>';
          }
          box.innerHTML = h;
        });
      }).catch(function () {
        box.innerHTML = '<p class="view-suivi__hint">Temps de jeu indisponible pour le moment.</p>';
      });
    });
  }

  // Résout les noms (sortant/entrant) des substitutions via la RPC en
  // lot get_noms_personnes (SupabaseHub._resolveNoms → Map uuid→{nom,
  // prenom}), puis peint la liste. Lecture pure, jamais d'écriture.
  // NB : la voie compo-réduite-coach n'existe PAS en base (seule la voie
  // jeton get_compo_reduite_rencontre est déployée) ; _resolveNoms est
  // la voie RGPD-safe dédiée (gardée has_role admin|coach, déployée),
  // et elle couvre titulaires ET remplaçants (résout par UUID, pas par
  // appartenance à une compo).
  function _peindreSubsRapport(subs, cibleId) {
    var ul = document.getElementById(cibleId || 'rapport-subs');
    if (!ul) return;

    function peindre(resolveNom) {
      var h = '';
      for (var i = 0; i < subs.length; i++) {
        var s = subs[i];
        var sortant = resolveNom(s.joueur_uuid);
        var entrant = resolveNom(s.joueur_uuid_entrant);
        var min = (typeof s.minute_match === 'number') ? (' · ' + s.minute_match + '\'') : '';
        h += '<li class="rapport-sub">' +
               '<span class="rapport-sub__out">' + escapeHtml(sortant) + '</span>' +
               '<span class="rapport-sub__arr">→</span>' +
               '<span class="rapport-sub__in">' + escapeHtml(entrant) + '</span>' +
               '<span class="rapport-sub__min">' + escapeHtml(min) + '</span>' +
             '</li>';
      }
      ul.innerHTML = h || '<li class="view-suivi__hint">Aucune substitution.</li>';
    }

    // Compose « Prénom NOM » depuis l'entrée Map de _resolveNoms ; repli
    // sur le fragment d'UUID si la personne n'est pas résolue (honnêteté).
    function nomDepuisMap(map, uuid) {
      if (!uuid) return '—';
      var e = map && map.get ? map.get(uuid) : null;
      if (e) {
        var p = (e.prenom || '').trim();
        var n = (e.nom || '').trim();
        var label = (p + ' ' + n).trim();
        if (label) return label;
      }
      return _idCourt(uuid);
    }

    // Lot d'UUID uniques (sortants + entrants).
    var uuids = [];
    for (var i = 0; i < subs.length; i++) {
      if (subs[i].joueur_uuid) uuids.push(subs[i].joueur_uuid);
      if (subs[i].joueur_uuid_entrant) uuids.push(subs[i].joueur_uuid_entrant);
    }

    if (window.SupabaseHub && typeof SupabaseHub._resolveNoms === 'function') {
      SupabaseHub._resolveNoms(uuids).then(function (map) {
        peindre(function (uuid) { return nomDepuisMap(map, uuid); });
      }).catch(function () {
        peindre(function (uuid) { return _idCourt(uuid); });
      });
    } else {
      peindre(function (uuid) { return _idCourt(uuid); });
    }
  }

  // Repli ultime quand le nom n'est pas résolvable : fragment d'UUID
  // (jamais un faux nom). Honnêteté : on montre qu'on ne sait pas.
  function _idCourt(uuid) {
    if (!uuid) return '—';
    return '#' + String(uuid).slice(0, 4);
  }

  // Fil chronologique du match : toutes les actions effectives, groupées
  // par période, ordonnées par horodatage. Pour chaque ligne : minute (si
  // cohérente), action (libellé + icône via SuiviObs.libelle), camp/joueur,
  // points (si > 0). Noms résolus via _resolveNoms (repli #id). Lecture
  // pure. La minute n'est affichée QUE si elle est strictement croissante
  // dans la période (sinon minute_match peu fiable → omise, jamais un
  // faux « 0' » ; même honnêteté que le panneau temps de jeu).
  function _peindreFilRapport(eff, cibleId, nomAdvParam, evtIdFil) {
    var box = document.getElementById(cibleId || 'rapport-fil');
    if (!box) return;
    // nomAdv : paramètre explicite (série multi-matchs) sinon SuiviChrono.nomAdv
    // (chemin match historique). Évite d'afficher le mauvais adversaire en série.
    var _nomAdvFil = (nomAdvParam != null) ? nomAdvParam : (SuiviChrono.nomAdv || 'Adversaire');

    // v3.74 (L5) — ordre de JEU (période → minute → horodatage) : une
    // action ajoutée après coup (VEO, import FFR) se range à sa place.
    // v3.89 (D1-A) — puis temps VEO prioritaire (saisi ou rapproché).
    var arr = _ordreFilVeo(eff, evtIdFil);

    // Substitution : on a besoin du nom de l'entrant aussi.
    var uuids = [];
    for (var i = 0; i < arr.length; i++) {
      if (arr[i].joueur_uuid) uuids.push(arr[i].joueur_uuid);
      if (arr[i].joueur_uuid_entrant) uuids.push(arr[i].joueur_uuid_entrant);
      (arr[i].joueurs_associes || []).forEach(function (u) { if (u) uuids.push(u); });   // v3.91
    }

    function nomDe(map, uuid) {
      if (!uuid) return '';
      var e = map && map.get ? map.get(uuid) : null;
      if (e) {
        var lbl = ((e.prenom || '').trim() + ' ' + (e.nom || '').trim()).trim();
        if (lbl) return lbl;
      }
      return _idCourt(uuid);
    }

    function peindre(map) {
      var html = '';
      var periodeCourante = null;
      for (var i = 0; i < arr.length; i++) {
        var l = arr[i];
        var per = (typeof l.periode === 'number') ? l.periode : 1;

        // Intertitre de période au changement.
        if (per !== periodeCourante) {
          periodeCourante = per;
          html += '<div class="rapport-fil__periode">' + escapeHtml(_libellePeriode(per)) + '</div>';
        }

        var info = (typeof SuiviObs.libelle === 'function') ? SuiviObs.libelle(l.observable_id) : null;
        var icone = (info && info.icone) ? info.icone : '';
        var libelle = (info && info.libelle) ? info.libelle : (l.observable_id || 'Action');

        // Minute : affichée seulement si > 0 (0 = chrono non lancé sur nos
        // données réelles → omise plutôt que trompeuse).
        var min = (typeof l.minute_match === 'number' && l.minute_match > 0)
          ? (l.minute_match + '\'') : '';

        // Acteur : substitution = sortant → entrant ; sinon joueur ou camp.
        var acteur;
        if (l.observable_id === 'obs-A-substitution') {
          acteur = nomDe(map, l.joueur_uuid) + ' → ' + nomDe(map, l.joueur_uuid_entrant);
        } else if (l.equipe_concernee === 'adverse') {
          acteur = escapeHtml(_nomAdvFil);
        } else if (l.joueur_uuid) {
          acteur = _joueursDeLigne(l).map(function (u) { return nomDe(map, u); }).join(', ');   // v3.91
        } else {
          acteur = ''; // fait d'équipe sans joueur nommé (ex. mêlée gagnée)
        }

        var pts = (typeof l.valeur_points === 'number' && l.valeur_points > 0)
          ? ('+' + l.valeur_points) : '';

        html += '<div class="rapport-fil__ligne">' +
                  '<span class="rapport-fil__min">' + escapeHtml(min) + '</span>' +
                  '<span class="rapport-fil__act">' + (icone ? (escapeHtml(icone) + ' ') : '') + escapeHtml(libelle) +
                    _tcLigneHTML(l, null, evtIdFil) + '</span>' +   // v3.81 / v3.82
                  '<span class="rapport-fil__who">' + escapeHtml(acteur) + '</span>' +
                  '<span class="rapport-fil__pts">' + escapeHtml(pts) + '</span>' +
                '</div>';
      }
      box.innerHTML = html || '<p class="view-suivi__hint">Aucune action.</p>';
    }

    if (window.SupabaseHub && typeof SupabaseHub._resolveNoms === 'function') {
      SupabaseHub._resolveNoms(uuids).then(function (map) { peindre(map); })
        .catch(function () { peindre(new Map()); });
    } else {
      peindre(new Map());
    }
  }

  // Libellé de période (vocabulaire rugby ; au-delà de 2 = « Période N »).
  function _libellePeriode(p) {
    if (p === 1) return '1re période';
    if (p === 2) return '2e période';
    return 'Période ' + p;
  }

  // Lit l'état en base puis (re)peint l'écran. Si armerInterval, lance
  // le tick d'affichage chaque seconde (uniquement si chrono actif).
  function _rafraichirChrono(evtId, armerInterval) {
    if (!window.SupabaseHub || !SupabaseHub.getChronoRencontreCoach) return;
    // L4 — charge score + historique (chronologie de jeu), en parallèle.
    _rafraichirScoreEtHistorique(evtId);
    SupabaseHub.getChronoRencontreCoach(evtId).then(function (etat) {
      if (SuiviChrono.evtId !== evtId) return; // on a changé d'onglet entre-temps
      SuiviChrono.etat = etat; // peut être null (chrono pas encore initialisé)
      _peindreChrono();
      SuiviChrono.desarmer();
      var actif = SuiviChrono.etat && SuiviChrono.etat.coup_envoi_at && !SuiviChrono.etat.termine_at;
      if (armerInterval && actif) {
        SuiviChrono.intervalId = setInterval(_peindreChronoTick, 1000);
      }
    });
  }

  // Bloc score (calculé, jamais stocké — I1). Adversaire abrégé « ADV ».
  function _scoreHTML() {
    var nous = escapeHtml(SuiviChrono.nomNous || 'Nous');
    var adv = escapeHtml(SuiviChrono.nomAdv || 'Adversaire');
    return '<div class="suivi-score__side">' +
             '<div class="suivi-score__eq">' + nous + '</div>' +
             '<div class="suivi-score__pts">' + SuiviChrono.score.mom + '</div>' +
           '</div>' +
           '<div class="suivi-score__sep">—</div>' +
           '<div class="suivi-score__side">' +
             '<div class="suivi-score__eq">' + adv + '</div>' +
             '<div class="suivi-score__pts">' + SuiviChrono.score.adv + '</div>' +
           '</div>';
  }

  // L4 — recharge la chronologie (annulées incluses) puis met à jour
  // le score ET l'historique. Source unique de rafraîchissement.
  function _rafraichirScoreEtHistorique(evtId) {
    if (!window.SupabaseHub || !SupabaseHub.getChronologieRencontreCoach) return;
    _lireChronologie(evtId).then(function (lignes) {   // v3.91 — avec joueurs associés
      if (SuiviChrono.evtId !== evtId) return;
      var arr = Array.isArray(lignes) ? lignes : [];
      SuiviChrono.lignes = arr; // #3 — mémo pour le calcul d'état terrain (substitutions)
      SuiviChrono.score = _calculerScore(arr);
      var sc = document.getElementById('suivi-score');
      if (sc) sc.innerHTML = _scoreHTML();
      _peindreHistorique(evtId, arr);
    });
  }

  // L4 — historique annulable. Lignes anti-chronologiques (récent en
  // haut) ; annulées barrées sans bouton ; actives avec « annuler ».
  // v3.72 (T3/T4) : ordre de JEU (période → minute → horodatage, plus récent
  // en tête) — une action ajoutée après coup se range à sa place ; lignes
  // annulées masquées par défaut (bouton d'affichage) ; « modifier » sur
  // chaque ligne active ; remplacement affiché sortant → entrant ; conquête
  // affichée avec le lanceur.
  function _peindreHistorique(evtId, lignes) {
    var box = document.getElementById('suivi-historique');
    if (!box) return;
    // Le référentiel (libellés Cat A/B) doit être chargé pour afficher les
    // libellés et non les identifiants bruts. S'il ne l'est pas encore, on
    // le charge puis on re-peint (corrige l'affichage brut au 1er rendu).
    if (!SuiviObs.charge) {
      SuiviObs.charger(function () { _peindreHistorique(evtId, lignes); });
      return;
    }
    var toutes = (lignes || []).slice();
    toutes.sort(function (a, b) { return _ordreChrono(b, a); });
    if (!toutes.length) { box.innerHTML = ''; return; }
    var nbAnnulees = toutes.filter(function (l) { return l && l.annule === true; }).length;
    var visibles = SuiviSaisie.voirAnnulees
      ? toutes
      : toutes.filter(function (l) { return l && l.annule !== true; });

    var html = '<div class="suivi-histo">';
    html += '<div class="suivi-histo__title" style="display:flex;justify-content:space-between;align-items:center;gap:8px">' +
              '<span>Actions du match</span>' +
              (nbAnnulees
                ? '<button type="button" class="suivi-histo__annuler" id="histo-voir-annulees" style="border-color:#3a4650;color:#aab8c4">' +
                    (SuiviSaisie.voirAnnulees ? 'Masquer les annulées' : ('Voir les annulées (' + nbAnnulees + ')')) + '</button>'
                : '') +
            '</div>';
    html += '<div class="suivi-histo__list">';
    visibles.forEach(function (l) {
      var ref = (typeof SuiviObs.libelle === 'function') ? SuiviObs.libelle(l.observable_id) : null;
      var lib = ref ? ((ref.icone ? ref.icone + ' ' : '') + ref.libelle) : (l.observable_id || 'Action');
      var t = SuiviObs.trouver(l.observable_id);
      var qui;
      if (t && t.famille === 'conquete') {
        qui = (l.equipe_concernee === 'adverse') ? 'lancer adverse' : 'notre lancer';
      } else if (l.equipe_concernee === 'adverse') {
        qui = 'Adverse';
      } else if (l.observable_id === 'obs-A-substitution' && (l.nom_court || l.nom_court_entrant)) {
        qui = escapeHtml(l.nom_court || '?') + ' → ' + escapeHtml(l.nom_court_entrant || '?');
      } else {
        qui = l.nom_court ? escapeHtml(l.nom_court) : 'Nous';
        // v3.91 — joueurs associés (faute à plusieurs).
        if (Array.isArray(l.joueurs_associes) && l.joueurs_associes.length) {
          qui += ', ' + l.joueurs_associes.map(function (u) { return escapeHtml(_nomDansEffectif(u) || _idCourt(u)); }).join(', ');
        }
      }
      var min = (l.minute_match != null) ? (l.minute_match + "'") : '';
      var pts = (l.valeur_points ? ' (+' + l.valeur_points + ')' : '');
      var annulee = (l.annule === true);
      html += '<div class="suivi-histo__row' + (annulee ? ' suivi-histo__row--annulee' : '') + '">';
      html +=   '<span class="suivi-histo__txt">' + (min ? '<b>' + min + '</b> ' : '') + escapeHtml(lib) + pts + ' · ' + qui +
                  _tcLigneHTML(l, (_veoMatch(evtId) || {}).url, evtId) + '</span>';   // v3.81 / v3.82
      if (!annulee) {
        html += '<span style="display:flex;gap:6px">' +
                  '<button type="button" class="suivi-histo__annuler suivi-histo__modifier" data-mod="' + escapeHtml(l.id) + '" style="border-color:#3a4650;color:#aab8c4">modifier</button>' +
                  '<button type="button" class="suivi-histo__annuler" data-id="' + escapeHtml(l.id) + '">annuler</button>' +
                '</span>';
      } else {
        html += '<span class="suivi-histo__badge">annulée</span>';
      }
      html += '</div>';
    });
    html += '</div></div>';
    box.innerHTML = html;

    var voir = document.getElementById('histo-voir-annulees');
    if (voir) voir.addEventListener('click', function () {
      SuiviSaisie.voirAnnulees = !SuiviSaisie.voirAnnulees;
      _peindreHistorique(evtId, lignes);
    });
    box.querySelectorAll('[data-mod]').forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-mod');
        var ligne = (lignes || []).filter(function (x) { return x && x.id === id; })[0];
        if (ligne) _ouvrirEdition(evtId, ligne);
      });
    });
    box.querySelectorAll('.suivi-histo__annuler[data-id]').forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-id');
        if (!id || SuiviChrono.busy) return;
        if (!window.SupabaseHub || !SupabaseHub.annulerObservableCoach) return;
        SuiviChrono.busy = true;
        SupabaseHub.annulerObservableCoach(evtId, id).then(function (res) {
          SuiviChrono.busy = false;
          if (!res || !res.ok) {
            window.alert('Annulation impossible : ' + ((res && res.error) || 'erreur inconnue'));
            return;
          }
          _rafraichirScoreEtHistorique(evtId);
        });
      });
    });
  }

  // Tick léger : ne touche qu'au temps affiché (pas de re-render complet,
  // pas d'appel réseau). Le re-render complet est réservé aux actions.
  function _peindreChronoTick() {
    var t = document.getElementById('suivi-chrono-time');
    if (!t || !SuiviChrono.etat) return;
    if (SuiviChrono.etat.en_pause) return; // figé en pause
    var ta = _tempsAffiche();
    t.innerHTML = ta.principal + (ta.additionnel ? ' <span class="suivi-chrono__add">' + ta.additionnel + '</span>' : '');
  }

  // Peint l'écran complet selon l'état (config / prêt / en cours /
  // pause / terminé). Câble les boutons.
  // Vocabulaire adaptatif selon le nombre de périodes (D : 1/2/3…).
  //   1 → « période unique » ; 2 → mi-temps ; 3 → tiers-temps ; sinon période.
  function _termePeriode(nbPeriodes) {
    if (nbPeriodes === 2) return 'mi-temps';
    if (nbPeriodes === 3) return 'tiers-temps';
    return 'période';
  }
  function _ordinalFr(n) {
    if (n === 1) return '1re';
    return n + 'e';
  }
  // Libellé d'une période : « 2e mi-temps », « 1er tiers-temps », « période unique »…
  function _libellePeriode(n, nbPeriodes) {
    if (nbPeriodes <= 1) return 'Période unique';
    var terme = _termePeriode(nbPeriodes);
    // « tiers-temps » → ordinal masculin (1er) ; « mi-temps » → 1re/2e
    if (terme === 'tiers-temps') return (n === 1 ? '1er' : n + 'e') + ' ' + terme;
    return _ordinalFr(n) + ' ' + terme;
  }

  // Bouton « Réinitialiser » (action destructrice du chrono seul, avec
  // confirmation). Disponible dès qu'un chrono est lancé/terminé.
  function _btnReset() {
    return '<button type="button" class="suivi-chrono__btn suivi-chrono__btn--danger" id="chrono-reset">↺ Réinitialiser</button>';
  }
  function _bindReset(evtId) {
    var b = document.getElementById('chrono-reset');
    if (!b) return;
    b.addEventListener('click', function () {
      if (window.confirm('Réinitialiser le chrono ? La configuration des durées est conservée, mais le temps écoulé et la période sont remis à zéro. Les actions de match déjà saisies ne sont PAS touchées.')) {
        _actionChrono(evtId, 'reset', null, null);
      }
    });
  }

  // v3.72 (T1) — peint le bloc chrono PUIS décide de la palette : visible
  // si une période tourne (mode chrono) OU en minute manuelle, quel que
  // soit l'état du chrono (avant, entre périodes, après la fin).
  function _peindreChrono() {
    _peindreChronoBloc();
    var pal = document.getElementById('suivi-palette');
    if (!pal || !SuiviChrono.evtId) return;
    var e = SuiviChrono.etat;
    var perCourante = (e && e.periode_courante) ? e.periode_courante : 1;
    if (_chronoEnCours() || _modeSaisie() === 'manuel') {
      _peindrePalette(SuiviChrono.evtId, perCourante);
    } else {
      pal.innerHTML = _barreModeHTML() +
        '<div class="view-suivi__hint">Aucune période en cours : démarre le chrono ou passe en « Minute manuelle » pour saisir après coup.</div>';
      _bindBarreMode(SuiviChrono.evtId, perCourante);
    }
  }

  function _peindreChronoBloc() {
    var host = document.getElementById('suivi-chrono-host');
    if (!host) return;
    var e = SuiviChrono.etat;
    var evtId = SuiviChrono.evtId;

    var durees = (e && Array.isArray(e.durees_periodes) && e.durees_periodes.length)
      ? e.durees_periodes : [30, 30];
    var nbPeriodes = durees.length;
    var perCourante = (e && e.periode_courante) ? e.periode_courante : 1;

    // ── Cas TERMINÉ ──
    if (e && e.termine_at) {
      host.innerHTML =
        '<div class="suivi-chrono__periode">Match terminé</div>' +
        '<div class="suivi-chrono__time suivi-chrono__time--paused">--:--</div>' +
        '<div class="suivi-chrono__state suivi-chrono__state--done">Rencontre clôturée</div>' +
        '<div class="suivi-chrono__controls">' + _btnReset() + '</div>';
      _bindReset(evtId);
      return;
    }

    // ── Cas CONFIG (rien n'a jamais démarré : pas de coup_envoi_at) ──
    if (!e || !e.coup_envoi_at) {
      var rows = '';
      for (var i = 0; i < nbPeriodes; i++) {
        rows +=
          '<div class="suivi-chrono__config-row">' +
            '<label for="chrono-d' + i + '">' + _libellePeriode(i + 1, nbPeriodes) + '</label>' +
            '<input id="chrono-d' + i + '" class="chrono-duree" type="number" min="1" max="60" value="' + (durees[i] || 30) + '"></div>';
      }
      host.innerHTML =
        '<div class="suivi-chrono__config">' +
          '<div class="suivi-chrono__config-row">' +
            '<label for="chrono-nb">Nombre de périodes</label>' +
            '<input id="chrono-nb" type="number" min="1" max="5" value="' + nbPeriodes + '"></div>' +
          '<div class="suivi-chrono__config-title">Durée de chaque période (minutes)</div>' +
          '<div id="chrono-durees">' + rows + '</div>' +
        '</div>' +
        '<button type="button" class="suivi-chrono__btn suivi-chrono__btn--primary" id="chrono-demarrer">▶ Démarrer la ' + _libellePeriode(1, nbPeriodes).toLowerCase() + '</button>';

      // Le champ « nombre de périodes » régénère les lignes de durée (sans appel réseau).
      var nb = document.getElementById('chrono-nb');
      if (nb) nb.addEventListener('change', function () {
        var n = parseInt(nb.value, 10); if (!(n > 0)) n = 1; if (n > 5) n = 5;
        // Conserver les durées déjà saisies, compléter à 30 par défaut.
        var cur = _lireDureesConfig();
        var next = [];
        for (var k = 0; k < n; k++) next.push(cur[k] || 30);
        // Mémo transitoire dans l'état pour re-rendu cohérent.
        SuiviChrono.etat = Object.assign({}, e || {}, { durees_periodes: next, periode_courante: 1 });
        _peindreChrono();
      });

      var bd = document.getElementById('chrono-demarrer');
      if (bd) bd.addEventListener('click', function () {
        var dd = _lireDureesConfig();
        // Config (nb périodes + durées) PUIS démarrage de la 1re période.
        _actionChrono(evtId, 'config', { durees: dd }, function () {
          _actionChrono(evtId, 'demarrer_periode', null, null);
        });
      });
      return;
    }

    // ── Cas PÉRIODE ARMÉE (coup d'envoi déjà donné, mais période pas lancée) ──
    if (!e.debut_periode_at) {
      host.innerHTML =
        '<div class="suivi-chrono__periode">' + _libellePeriode(perCourante, nbPeriodes) + '</div>' +
        '<div class="suivi-chrono__time suivi-chrono__time--paused">' + _fmtMMSS(0) + '</div>' +
        '<div class="suivi-chrono__state suivi-chrono__state--paused">En attente — prêt à démarrer</div>' +
        '<div class="suivi-chrono__controls">' +
          '<button type="button" class="suivi-chrono__btn suivi-chrono__btn--primary" id="chrono-demarrer-p">▶ Démarrer la ' + _libellePeriode(perCourante, nbPeriodes).toLowerCase() + '</button>' +
          _btnReset() +
          '<button type="button" class="suivi-chrono__btn suivi-chrono__btn--danger" id="chrono-fin">⏹ Fin du match</button>' +
        '</div>';
      var bdp = document.getElementById('chrono-demarrer-p');
      if (bdp) bdp.addEventListener('click', function () { _actionChrono(evtId, 'demarrer_periode', null, null); });
      _bindReset(evtId);
      var bfa = document.getElementById('chrono-fin');
      if (bfa) bfa.addEventListener('click', function () {
        if (window.confirm('Terminer le match ?')) _actionChrono(evtId, 'fin', null, null);
      });
      return;
    }

    // ── Cas EN COURS (période lancée, avec ou sans pause) ──
    var ta = _tempsAffiche();
    var enPause = !!e.en_pause;
    var rebours = SuiviChrono.estRebours();
    var estDerniere = (perCourante >= nbPeriodes);
    var html =
      '<div class="suivi-chrono__periode">' + _libellePeriode(perCourante, nbPeriodes) + (rebours ? ' · à rebours' : '') + '</div>' +
      '<div id="suivi-chrono-time" class="suivi-chrono__time' + (enPause ? ' suivi-chrono__time--paused' : '') + '">' + ta.principal + (ta.additionnel ? ' <span class="suivi-chrono__add">' + ta.additionnel + '</span>' : '') + '</div>' +
      '<div class="suivi-chrono__state' + (enPause ? ' suivi-chrono__state--paused' : '') + '">' + (enPause ? '⏸ En pause' : '● En cours') + '</div>' +
      '<div class="suivi-chrono__controls">';
    if (enPause) {
      html += '<button type="button" class="suivi-chrono__btn suivi-chrono__btn--primary" id="chrono-reprise">▶ Reprise</button>';
    } else {
      html += '<button type="button" class="suivi-chrono__btn" id="chrono-pause">⏸ Pause</button>';
    }
    if (!estDerniere) {
      html += '<button type="button" class="suivi-chrono__btn" id="chrono-periode">Fin de la ' + _libellePeriode(perCourante, nbPeriodes).toLowerCase() + '</button>';
    }
    html += '<button type="button" class="suivi-chrono__btn" id="chrono-mode">' + (rebours ? '⏱ Afficher écoulé' : '⏳ Afficher rebours') + '</button>';
    html += _btnReset();
    html += '<button type="button" class="suivi-chrono__btn suivi-chrono__btn--danger" id="chrono-fin">⏹ Fin du match</button>';
    html += '</div>';
    host.innerHTML = html;

    var bmode = document.getElementById('chrono-mode');
    if (bmode) bmode.addEventListener('click', function () {
      _actionChrono(evtId, 'set_mode', { modeAffichage: (rebours ? 'ecoule' : 'rebours') }, null);
    });
    var bp = document.getElementById('chrono-pause');
    if (bp) bp.addEventListener('click', function () { _actionChrono(evtId, 'pause', null, null); });
    var br = document.getElementById('chrono-reprise');
    if (br) br.addEventListener('click', function () { _actionChrono(evtId, 'reprise', null, null); });
    var bper = document.getElementById('chrono-periode');
    if (bper) bper.addEventListener('click', function () {
      var suiv = _libellePeriode(perCourante + 1, nbPeriodes).toLowerCase();
      if (window.confirm('Terminer la ' + _libellePeriode(perCourante, nbPeriodes).toLowerCase() + ' ? La ' + suiv + ' sera prête à démarrer manuellement.')) {
        _actionChrono(evtId, 'periode_suivante', null, null);
      }
    });
    var bf = document.getElementById('chrono-fin');
    if (bf) bf.addEventListener('click', function () {
      if (window.confirm('Terminer le match ? Le chrono s\'arrête définitivement.')) {
        _actionChrono(evtId, 'fin', null, null);
      }
    });
    _bindReset(evtId);
    // v3.72 — la palette est peinte par _peindreChrono (wrapper, T1).
  }

  // L3b — effectif de la compo courante pour l'attribution, trié
  // (titulaires 1→15 par numero_xv, puis remplaçants). Réutilise
  // getJoueurVivier (le nom n'est PAS sur cj — RLS bloque cj.personnes).
  function _effectifPourSaisie() {
    if (!Array.isArray(State.compoJoueurs)) return [];
    var tit = State.compoJoueurs
      .filter(function (cj) { return cj.role === 'titulaire'; })
      .map(function (cj) {
        var p = (typeof getPoste === 'function' ? getPoste(cj.poste_id) : null) || {};
        var j = (typeof getJoueurVivier === 'function' ? getJoueurVivier(cj.joueur_id) : null) || {};
        return {
          uuid: cj.joueur_id,
          num: (cj.numero_maillot != null ? cj.numero_maillot : (p.numero_xv || '')),
          ordre: p.numero_xv || 99,
          nom: (j.nom || '').trim(),
          prenom: (j.prenom || '').trim()
        };
      })
      .sort(function (a, b) { return a.ordre - b.ordre; });
    var rem = State.compoJoueurs
      .filter(function (cj) { return cj.role === 'remplacant'; })
      .sort(function (a, b) {
        return (a.ordre_remplacement || a.numero_maillot || 99) -
               (b.ordre_remplacement || b.numero_maillot || 99);
      })
      .map(function (cj, idx) {
        var j = (typeof getJoueurVivier === 'function' ? getJoueurVivier(cj.joueur_id) : null) || {};
        return {
          uuid: cj.joueur_id,
          num: (cj.numero_maillot != null ? cj.numero_maillot : (16 + idx)),
          ordre: 100 + idx,
          nom: (j.nom || '').trim(),
          prenom: (j.prenom || '').trim()
        };
      });
    return tit.concat(rem);
  }

  // L3b — nom affiché « Prénom NOM » (nom en avant choisi par Manu :
  // on met le nom de famille en majuscules, prénom derrière).
  function _nomJoueur(jo) {
    var nom = (jo.nom || '').toUpperCase();
    var prenom = jo.prenom || '';
    var plein = (nom + (prenom ? ' ' + prenom : '')).trim();
    return plein || ('Joueur ' + (jo.num || '?'));
  }

  // ════════════════════════════════════════════════════════════
  // v3.72 — SUIVI-VEO (lot L2). Saisie en différé : mode de minute (T1),
  // règlement des exclusions par catégorie (T6, T11), conquête (T7),
  // correction de ligne (T3). Aucun stockage navigateur : état runtime,
  // réinitialisé à chaque changement de match.
  // ════════════════════════════════════════════════════════════
  var SuiviSaisie = {
    evtId: null,
    choix: null,          // null = automatique ; 'chrono' | 'manuel' (bascule explicite)
    minute: null,         // minute manuelle courante (cumulée), null = non saisie
    periode: null,        // période manuelle choisie, null = proposée d'après la minute
    campConquete: 'notre',// qui lance / introduit (T7)
    voirAnnulees: false,  // historique : lignes annulées affichées (T4)
    reinit: function (evtId) {
      if (this.evtId === evtId) return;
      this.evtId = evtId;
      this.choix = null; this.minute = null; this.periode = null;
      this.campConquete = 'notre'; this.voirAnnulees = false;
      this.campFaute = 'notre';   // v3.76
      this.campFtech = 'notre';   // v3.77
      this.campPied = 'notre';    // v3.80
      this.tvideo = null;         // v3.81 — temps VEO saisi (secondes), lié à la minute courante
    }
  };

  // Mode effectif : bascule explicite, sinon chrono si une période tourne,
  // manuel sinon (T1).
  function _modeSaisie() {
    if (SuiviSaisie.choix) return SuiviSaisie.choix;
    return _chronoEnCours() ? 'chrono' : 'manuel';
  }

  // Minute + période à enregistrer pour une action. null (avec alerte) si la
  // minute manuelle n'est pas renseignée.
  function _minuteSaisie() {
    if (_modeSaisie() === 'chrono' && _chronoEnCours()) {
      return { minute: _minuteChrono(), periode: SuiviChrono.etat.periode_courante || 1 };
    }
    var m = SuiviSaisie.minute;
    if (!(typeof m === 'number' && m >= 0)) {
      window.alert('Indique d\'abord la minute de l\'action (champ « Minute », lue sur la vidéo).');
      return null;
    }
    return { minute: m, periode: SuiviSaisie.periode || _periodeDeMinute(m) };
  }

  // v3.81 — temps VEO à joindre à une saisie : seulement en mode manuel, si
  // la minute envoyée est bien celle calculée depuis le temps VEO saisi.
  function _timecodeCourant(obs) {
    if (_modeSaisie() !== 'manuel' || typeof SuiviSaisie.tvideo !== 'number') return null;
    if (!obs || obs.minuteMatch !== SuiviSaisie.minute) return null;
    return _secVersInterval(SuiviSaisie.tvideo);
  }

  var _STYLE_SELECT = 'padding:6px 8px;border-radius:6px;background:#14181c;color:#f6f3e8;border:1px solid #2a323a;font-size:14px;font-family:inherit';

  // ════════════════════════════════════════════════════════════
  // v3.81 — SYNCHRO VEO, lot L1. Le lecteur VEO affiche un temps vidéo
  // continu (« 41:27 / 88:42 ») ; un lien VEO ne peut pas viser un moment
  // (testé : ?t= ignoré, « Partager » sans option de temps).
  //   • rapports.donnees.veo = { url, coups_envoi: [sec P1, sec P2, …] }
  //   • temps VEO d'une action créée dans le Hub → timecode_video (INTERVAL)
  // ════════════════════════════════════════════════════════════
  // « 41:27 », « 64:51 », « 1:04:51 » → secondes ; null si illisible.
  function _parseTempsVeo(txt) {
    var m = /^\s*(?:(\d{1,2}):)?(\d{1,3}):(\d{2})\s*$/.exec(String(txt || ''));
    if (!m || +m[3] > 59) return null;
    return (m[1] ? +m[1] * 3600 : 0) + (+m[2]) * 60 + (+m[3]);
  }
  // secondes → « 41:27 » (minutes au-delà de 59 comme le lecteur VEO : 64:51).
  function _fmtTempsVeo(sec) {
    if (typeof sec !== 'number' || !(sec >= 0)) return '';
    var mm = Math.floor(sec / 60), ss = Math.floor(sec % 60);
    return mm + ':' + (ss < 10 ? '0' : '') + ss;
  }
  // INTERVAL Postgres (« 00:41:27 », « 01:04:51 », « 00:41:27.5 ») → secondes.
  function _intervalVersSec(v) {
    if (v === null || v === undefined || v === '') return null;
    var m = /(?:(\d+) days? )?(\d+):(\d{2}):(\d{2})(?:\.\d+)?/.exec(String(v));
    if (!m) return null;
    return (m[1] ? +m[1] * 86400 : 0) + (+m[2]) * 3600 + (+m[3]) * 60 + (+m[4]);
  }
  function _secVersInterval(sec) {
    var h = Math.floor(sec / 3600), mn = Math.floor((sec % 3600) / 60), ss = Math.floor(sec % 60);
    function d2(x) { return (x < 10 ? '0' : '') + x; }
    return d2(h) + ':' + d2(mn) + ':' + d2(ss);
  }
  // Réglages VEO du match courant (chargés avec les notes : SuiviFroid).
  function _veoMatch(evtId) {
    var v = (SuiviFroid.estPour(evtId) && SuiviFroid.veo) ? SuiviFroid.veo : null;
    return (v && typeof v === 'object') ? v : null;
  }
  function _veoPret(evtId) {
    var v = _veoMatch(evtId);
    return !!(v && Array.isArray(v.coups_envoi) && typeof v.coups_envoi[0] === 'number');
  }
  // Temps VEO → { minute (cumulée), periode } ; null si avant le 1er coup d'envoi.
  // v3.82 — A2 : minute RÉVOLUE (convention FFR : 1:50 écoulée → 1') ;
  // A1 : recalage par interpolation entre ancres (coup d'envoi + faits
  // officiels rapprochés de la période) → arrêts de jeu absorbés.
  // sansAncres = calcul linéaire depuis le coup d'envoi ; vDirect = réglages
  // à utiliser (brouillon en cours d'enregistrement).
  function _minuteDepuisVeo(evtId, sec, sansAncres, vDirect, durees) {   // v3.83 : durees (rapport)
    var v = vDirect || _veoMatch(evtId);
    if (!v || !Array.isArray(v.coups_envoi) || typeof sec !== 'number') return null;
    var per = null;
    for (var p = 1; p <= v.coups_envoi.length; p++) {
      var ke = v.coups_envoi[p - 1];
      if (typeof ke === 'number' && ke <= sec) per = p;
    }
    if (!per) return null;
    var A = [{ t: v.coups_envoi[per - 1], m: (Array.isArray(durees) ? _decalageDurees(durees, per) : _decalageMinutes(per)) }];
    if (!sansAncres) {
      (Array.isArray(v.reperes) ? v.reperes : []).forEach(function (r) {
        if (r && r.st === 'lie' && typeof r.ma === 'number' && r.pe === per && r.t > A[0].t) A.push({ t: r.t, m: r.ma });
      });
      A.sort(function (a, b) { return a.t - b.t; });
      // ancres strictement croissantes en temps ET en minute (sécurité)
      A = A.filter(function (a, i, arr) { return i === 0 || (a.t > arr[i - 1].t && a.m >= arr[i - 1].m); });
    }
    var i = 0;
    while (i + 1 < A.length && A[i + 1].t <= sec) i++;
    var a = A[i], b = A[i + 1];
    var mf = b ? a.m + (sec - a.t) * (b.m - a.m) / (b.t - a.t) : a.m + (sec - a.t) / 60;
    var minute = Math.floor(mf + 1e-9);
    if (per === 1 && minute < 1) minute = 1;
    return { minute: minute, periode: per };
  }
  // « ▶ 41:27 » d'une ligne (clic : ouvre le match VEO si le lien est connu).
  function _tcLigneHTML(l, url, evtId) {
    var sec = _intervalVersSec(l && l.timecode_video);
    if (sec === null && evtId && l) sec = _veoTempsLigne(evtId, l.id);   // v3.82 — ligne rapprochée
    if (sec === null) return '';
    var txt = '▶ ' + _fmtTempsVeo(sec);
    if (url) {
      return ' <a href="' + escapeHtml(url) + '" target="_blank" rel="noopener" class="veo-tc" ' +
             'title="Ouvrir la vidéo VEO, puis se placer à ' + escapeHtml(_fmtTempsVeo(sec)) + '" ' +
             'style="color:#5ec8a0;text-decoration:none;white-space:nowrap">' + escapeHtml(txt) + '</a>';
    }
    return ' <span class="veo-tc" style="color:#5ec8a0;white-space:nowrap">' + escapeHtml(txt) + '</span>';
  }
  // ════════════════════════════════════════════════════════════
  // v3.82 — SYNCHRO VEO, lot L2 : import des clips (noms de fichiers),
  // rapprochement, coups d'envoi proposés, file « à compléter ».
  // Repère (rapports.donnees.veo.reperes[]) :
  //   { id: 'HHMMSS|LIBELLÉ', n, t (s), lib, k: melee|touche|essai|transfo|
  //     penalite|drop|ke|fin|perso, st: lie|fait|a_completer|a_qualifier|
  //     ignore|perso|ke, lg: id ligne, ma: minute d'ancre (A1), pe: période }
  // ════════════════════════════════════════════════════════════
  var _veoCacheRapport = {};   // evtId → donnees.veo lu par le rapport
  var _VEO_OFFICIELS = {
    essai: ['obs-A-essai'], transfo: ['obs-A-transfo', 'obs-A-transfo-ratee'],
    penalite: ['obs-A-penalite', 'obs-A-penalite-ratee'], drop: ['obs-A-drop']
  };
  var _VEO_LIB_K = { essai: 'Essai', transfo: 'Transformation', penalite: 'Pénalité', drop: 'Drop',
                     melee: 'Mêlée', touche: 'Touche', ke: 'Début de mi-temps', fin: 'Fin de mi-temps' };
  function _veoKind(lib) {
    var n = _normFfr(lib);
    if (n === 'MELEE') return 'melee';
    if (n === 'TOUCHE') return 'touche';
    if (n === 'ESSAI') return 'essai';
    if (n === 'TRANSFORMATION') return 'transfo';
    if (n === 'PENALITE' || n === 'TIR AU BUT') return 'penalite';
    if (n === 'DROP' || n === 'DROP GOAL') return 'drop';
    if (n === 'DEBUT DE MI TEMPS' || n === 'COUP D ENVOI') return 'ke';
    if (n === 'FIN DE MI TEMPS' || n === 'FIN DE MATCH') return 'fin';
    return 'perso';
  }
  // « …\46 010300_-_Mêlée.mp4 » → { n:46, t:3780, lib:'Mêlée', k:'melee', id }
  function _parserClipsVeo(texte) {
    var out = [], vus = {};
    String(texte || '').split(/\r?\n/).forEach(function (ligne) {
      var nom = ligne.replace(/["']/g, '').trim().split(/[\\/]/).pop();
      var m = /^(\d+)\s+(\d{2})(\d{2})(\d{2})_-_(.*?)(?:\.mp4)?$/i.exec(nom);
      if (!m) return;
      var lib = m[5].replace(/_/g, ' ').replace(/^[\s-]+/, '').replace(/\s+/g, ' ').trim() || 'Clip';
      var t = (+m[2]) * 3600 + (+m[3]) * 60 + (+m[4]);
      var id = m[2] + m[3] + m[4] + '|' + _normFfr(lib);
      if (vus[id]) return;
      vus[id] = true;
      out.push({ id: id, n: +m[1], t: t, lib: lib, k: _veoKind(lib) });
    });
    return out.sort(function (a, b) { return a.t - b.t; });
  }
  function _veoCompter(evtId, st) {
    var v = _veoMatch(evtId);
    return (v && Array.isArray(v.reperes)) ? v.reperes.filter(function (r) { return r && r.st === st; }).length : 0;
  }
  // Temps VEO (s) d'une ligne rapprochée ; null sinon.
  function _veoTempsLigne(evtId, ligneId) {
    var v = _veoMatch(evtId) || _veoCacheRapport[evtId];
    if (!v || !Array.isArray(v.reperes) || !ligneId) return null;
    for (var i = 0; i < v.reperes.length; i++) {
      var r = v.reperes[i];
      if (r && r.lg === ligneId && (r.st === 'lie' || r.st === 'fait')) return r.t;
    }
    return null;
  }
  function _veoKindDeLigne(l) {
    var oid = (l && l.observable_id) || '';
    for (var k in _VEO_OFFICIELS) if (_VEO_OFFICIELS[k].indexOf(oid) >= 0) return k;
    return null;
  }
  // Coups d'envoi : marqueurs « Début de mi-temps » sinon estimation par les
  // faits officiels (mode des décalages à ±90 s, ≥ 2 concordances).
  function _veoEstimerCoupsEnvoi(reps, lignes) {
    var nb = _dureesPeriodes().length || 2;
    var ke = reps.filter(function (r) { return r.k === 'ke'; }).map(function (r) { return r.t; }).sort(function (a, b) { return a - b; });
    if (ke.length) return ke.slice(0, nb);
    var res = [];
    var act = (lignes || []).filter(function (l) { return l && l.annule !== true && _veoKindDeLigne(l); });
    for (var p = 1; p <= nb; p++) {
      var dec = _decalageMinutes(p), cands = [];
      act.forEach(function (l) {
        if ((l.periode || 1) !== p) return;
        var k = _veoKindDeLigne(l), lm = _tCumule(l);
        reps.forEach(function (r) {
          if (r.k !== k) return;
          var off = r.t - ((lm - dec) * 60 + 30);
          if (off >= 0 && (p === 1 || (typeof res[p - 2] === 'number' && off > res[p - 2] + 60))) cands.push(off);
        });
      });
      var meilleur = null, nbMax = 1;
      cands.forEach(function (c) {
        var proches = cands.filter(function (x) { return Math.abs(x - c) <= 90; });
        if (proches.length > nbMax) { nbMax = proches.length; meilleur = proches; }
      });
      if (meilleur) {
        meilleur.sort(function (a, b) { return a - b; });
        res.push(Math.round(meilleur[Math.floor(meilleur.length / 2)]));
      } else res.push(null);
    }
    return res;
  }
  // Rapprochement (S5) — modifie v.reperes en place. Jamais de ligne créée.
  function _veoRapprocher(evtId, v, lignes) {
    var reps = Array.isArray(v.reperes) ? v.reperes : [];
    var act = (lignes || []).filter(function (l) { return l && l.annule !== true; });
    var parId = {};
    act.forEach(function (l) { parId[l.id] = l; });
    // liens cassés (ligne annulée / remplacée, ex. import FFR) → réévalués
    reps.forEach(function (r) {
      if ((r.st === 'lie' || r.st === 'fait') && (!r.lg || !parId[r.lg])) { r.st = null; delete r.lg; delete r.ma; delete r.pe; }
    });
    var pris = {};
    reps.forEach(function (r) { if (r.lg) pris[r.lg] = true; });
    reps.sort(function (a, b) { return a.t - b.t; });
    // 1) faits officiels — calcul linéaire (sans ancres), tolérance ±3'
    reps.forEach(function (r) {
      if (!_VEO_OFFICIELS[r.k]) return;
      if (r.st && r.st !== 'a_qualifier') return;
      var mm = _minuteDepuisVeo(evtId, r.t, true, v);
      var best = null, bd = 99;
      if (mm) act.forEach(function (l) {
        if (pris[l.id] || _VEO_OFFICIELS[r.k].indexOf(l.observable_id) < 0 || (l.periode || 1) !== mm.periode) return;
        var d = Math.abs(_tCumule(l) - mm.minute);
        if (d <= 3 && d < bd) { bd = d; best = l; }
      });
      if (best) {
        r.st = 'lie'; r.lg = best.id; r.ma = _tCumule(best) + 0.5; r.pe = mm.periode;
        pris[best.id] = true;
      } else r.st = 'a_qualifier';
    });
    // 2) conquête — avec ancres (A1), ±20 s de temps VEO ou ±1'
    reps.forEach(function (r) {
      if (r.k !== 'melee' && r.k !== 'touche') return;
      if (r.st && r.st !== 'a_completer') return;
      var mm = _minuteDepuisVeo(evtId, r.t, false, v);
      var pref = 'obs-A-' + r.k + '-';
      var best = null, bd = 1e9;
      act.forEach(function (l) {
        if (pris[l.id] || String(l.observable_id || '').indexOf(pref) !== 0) return;
        var tc = _intervalVersSec(l.timecode_video), d;
        if (tc !== null) d = Math.abs(tc - r.t) <= 20 ? Math.abs(tc - r.t) / 60 : null;
        else if (mm && (l.periode || 1) === mm.periode) d = Math.abs(_tCumule(l) - mm.minute) <= 1 ? Math.abs(_tCumule(l) - mm.minute) : null;
        else d = null;
        if (d !== null && d < bd) { bd = d; best = l; }
      });
      if (best) { r.st = 'lie'; r.lg = best.id; pris[best.id] = true; }
      else r.st = 'a_completer';
    });
    reps.forEach(function (r) {
      if (r.k === 'ke' || r.k === 'fin') r.st = 'ke';
      else if (r.k === 'perso' && !r.st) r.st = 'perso';
    });
    v.reperes = reps;
    return v;
  }
  function _veoLireLignes(evtId) {
    var hub = window.SupabaseHub;
    if (!hub || typeof hub.getChronologieRencontreCoach !== 'function') return Promise.resolve(SuiviChrono.lignes || []);
    return Promise.resolve(hub.getChronologieRencontreCoach(evtId, true)).then(function (l) {
      return Array.isArray(l) ? l : [];
    }).catch(function () { return SuiviChrono.lignes || []; });
  }
  // Après un import FFR : si des repères existent, rapprochement relancé.
  function _veoRapprocherApresImport(evtId) {
    SuiviFroid.charger(evtId, function () {
      var v = _veoMatch(evtId);
      if (!v || !Array.isArray(v.reperes) || !v.reperes.length) return;
      _veoLireLignes(evtId).then(function (lignes) {
        _enregistrerDonneesMatch(evtId, function (d) {
          if (!d.veo || !Array.isArray(d.veo.reperes)) return;
          _veoRapprocher(evtId, d.veo, lignes);
        }, function () { _peindreChrono(); });
      });
    }, true);
  }

  // Écran d'import : coller la liste ou sélectionner les fichiers (noms seuls).
  function _ouvrirImportClipsVeo(evtId, perCourante) {
    var pal = document.getElementById('suivi-palette');
    if (!pal) return;
    var h = '<div class="suivi-attrib">';
    h += '<div class="suivi-attrib__title">🎥 Importer les clips VEO</div>';
    h += '<div class="view-suivi__hint" style="text-align:left">Dans VEO, télécharge les clips du match. Dans le dossier : <strong>Ctrl + A</strong>, ' +
         '<strong>Maj + clic droit</strong> → « Copier en tant que chemin d\'accès », puis colle ci-dessous. Ou sélectionne les fichiers. ' +
         '<strong>Seuls les noms sont lus</strong> : aucune vidéo n\'est envoyée.</div>';
    h += '<textarea id="veo-clips-texte" style="' + _STYLE_TEXTAREA + '" placeholder="…\\01 000313_-_Mêlée.mp4&#10;…\\02 000411_-_Pénalité.mp4"></textarea>';
    h += '<div style="margin-top:8px"><input type="file" id="veo-clips-fichiers" multiple accept="video/mp4,.mp4"></div>';
    h += '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">' +
         '<button type="button" class="suivi-chrono__btn suivi-chrono__btn--primary" id="veo-clips-lire">Lire la liste</button>' +
         '<button type="button" class="suivi-chrono__btn" id="veo-clips-retour">↩ Retour</button></div>';
    h += '</div>';
    pal.innerHTML = h;
    var ta = document.getElementById('veo-clips-texte');
    document.getElementById('veo-clips-retour').addEventListener('click', function () { _peindreChrono(); });
    document.getElementById('veo-clips-fichiers').addEventListener('change', function (e) {
      var f = (e.target && e.target.files) ? Array.prototype.map.call(e.target.files, function (x) { return x.name; }) : [];
      ta.value = (ta.value ? ta.value + '\n' : '') + f.join('\n');
    });
    document.getElementById('veo-clips-lire').addEventListener('click', function () {
      var reps = _parserClipsVeo(ta.value);
      if (!reps.length) { window.alert('Aucun clip VEO reconnu (noms attendus : « 01 000313_-_Mêlée.mp4 »).'); return; }
      _veoLireLignes(evtId).then(function (lignes) { _ouvrirCoupsEnvoiVeo(evtId, perCourante, reps, lignes); });
    });
  }

  // Coups d'envoi proposés → confirmés ; puis fusion + rapprochement + enregistrement.
  function _ouvrirCoupsEnvoiVeo(evtId, perCourante, repsNeufs, lignes) {
    var pal = document.getElementById('suivi-palette');
    if (!pal) return;
    var v = _veoMatch(evtId) || {};
    var nb = _dureesPeriodes().length || 2;
    var estim = _veoEstimerCoupsEnvoi(repsNeufs, lignes);
    var parMarqueur = repsNeufs.some(function (r) { return r.k === 'ke'; });
    var cpt = {};
    repsNeufs.forEach(function (r) { var k = r.k === 'perso' ? 'perso' : (_VEO_LIB_K[r.k] || r.k); cpt[k] = (cpt[k] || 0) + 1; });
    var h = '<div class="suivi-attrib">';
    h += '<div class="suivi-attrib__title">🎥 ' + repsNeufs.length + ' clips lus</div>';
    h += '<div class="view-suivi__hint" style="text-align:left">' +
         Object.keys(cpt).map(function (k) { return escapeHtml(k === 'perso' ? 'Clips perso' : k) + ' ' + cpt[k]; }).join(' · ') + '</div>';
    h += '<div class="view-suivi__hint" style="text-align:left">Coups d\'envoi ' +
         (parMarqueur ? 'lus dans les marqueurs « Début de mi-temps ».' :
          'estimés d\'après les faits déjà saisis. <strong>Vérifie-les dans VEO</strong> (marqueurs « Début de mi-temps » de la liste des clips) et corrige si besoin.') + '</div>';
    h += '<div class="suivi-chrono__config" style="max-width:none">';
    for (var p = 1; p <= nb; p++) {
      var deja = (Array.isArray(v.coups_envoi) && typeof v.coups_envoi[p - 1] === 'number') ? v.coups_envoi[p - 1] : null;
      var prop = (deja !== null && !parMarqueur) ? deja : estim[p - 1];
      h += '<div class="suivi-chrono__config-row"><label for="veo-cke-' + p + '">Coup d\'envoi — ' + escapeHtml(_libellePeriode(p, nb)) +
           (deja === null && typeof prop === 'number' && !parMarqueur ? ' <small>(estimé)</small>' : '') + '</label>' +
           '<input id="veo-cke-' + p + '" type="text" inputmode="numeric" placeholder="mm:ss" value="' +
           escapeHtml(typeof prop === 'number' ? _fmtTempsVeo(prop) : '') + '" style="' + _STYLE_SELECT + ';width:90px"></div>';
    }
    h += '</div>';
    h += '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">' +
         '<button type="button" class="suivi-chrono__btn suivi-chrono__btn--primary" id="veo-cke-ok">Valider et rapprocher</button>' +
         '<button type="button" class="suivi-chrono__btn" id="veo-cke-retour">↩ Retour</button></div>';
    h += '</div>';
    pal.innerHTML = h;
    document.getElementById('veo-cke-retour').addEventListener('click', function () { _ouvrirImportClipsVeo(evtId, perCourante); });
    document.getElementById('veo-cke-ok').addEventListener('click', function () {
      var ke = [], prec = -1;
      for (var p2 = 1; p2 <= nb; p2++) {
        var raw = (document.getElementById('veo-cke-' + p2).value || '').trim();
        var sec = _parseTempsVeo(raw);
        if (sec === null) { window.alert('Indique le coup d\'envoi de ' + _libellePeriode(p2, nb) + ' (mm:ss).'); return; }
        if (sec <= prec) { window.alert('Les coups d\'envoi doivent se suivre dans le temps.'); return; }
        prec = sec; ke.push(sec);
      }
      _enregistrerDonneesMatch(evtId, function (d) {
        var cur = (d.veo && typeof d.veo === 'object') ? d.veo : {};
        cur.coups_envoi = ke;
        var exist = {};
        (Array.isArray(cur.reperes) ? cur.reperes : []).forEach(function (r) { if (r && r.id) exist[r.id] = r; });
        repsNeufs.forEach(function (r) { if (!exist[r.id]) exist[r.id] = r; });   // idempotent
        cur.reperes = Object.keys(exist).map(function (k) { return exist[k]; });
        // coups d'envoi changés → ancres à recalculer : liens officiels revus
        cur.reperes.forEach(function (r) { if (r.st === 'lie' && _VEO_OFFICIELS[r.k]) { r.st = null; delete r.lg; delete r.ma; delete r.pe; } });
        _veoRapprocher(evtId, cur, lignes);
        d.veo = cur;
      }, function () { _ouvrirBilanVeo(evtId, perCourante); });
    });
  }

  // Bilan : compteurs + accès aux files.
  function _ouvrirBilanVeo(evtId, perCourante) {
    var pal = document.getElementById('suivi-palette');
    var v = _veoMatch(evtId);
    if (!pal || !v) return;
    var reps = Array.isArray(v.reperes) ? v.reperes : [];
    function n(st) { return reps.filter(function (r) { return r.st === st; }).length; }
    var h = '<div class="suivi-attrib">';
    h += '<div class="suivi-attrib__title">🎥 Clips VEO du match (' + reps.length + ')</div>';
    h += '<div class="view-suivi__hint" style="text-align:left">Coups d\'envoi : ' +
         (Array.isArray(v.coups_envoi) ? v.coups_envoi.map(function (t, i) { return _libellePeriode(i + 1, v.coups_envoi.length) + ' ' + _fmtTempsVeo(t); }).join(' · ') : '—') + '</div>';
    h += '<ul style="margin:8px 0;padding-left:18px;line-height:1.7">' +
         '<li>✅ <strong>' + (n('lie') + n('fait')) + '</strong> rapproché(s) d\'une action du Hub (▶ affiché)</li>' +
         '<li>✍ <strong>' + n('a_completer') + '</strong> mêlée(s) / touche(s) à compléter</li>' +
         '<li>❓ <strong>' + n('a_qualifier') + '</strong> à qualifier (fait officiel non retrouvé)</li>' +
         '<li>🎬 <strong>' + n('perso') + '</strong> clip(s) perso (débrief vidéo)</li>' +
         (n('ignore') ? '<li>⏭ ' + n('ignore') + ' ignoré(s)</li>' : '') + '</ul>';
    h += '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">' +
         (n('a_completer') ? '<button type="button" class="suivi-chrono__btn suivi-chrono__btn--primary" id="veo-b-comp">✍ À compléter (' + n('a_completer') + ')</button>' : '') +
         (n('a_qualifier') ? '<button type="button" class="suivi-chrono__btn" id="veo-b-qual">❓ À qualifier (' + n('a_qualifier') + ')</button>' : '') +
         '<button type="button" class="suivi-chrono__btn" id="veo-b-import">📥 Réimporter / ajouter des clips</button>' +
         '<button type="button" class="suivi-chrono__btn" id="veo-b-retour">↩ Retour</button></div>';
    if (n('perso')) {
      h += '<div class="view-suivi__hint" style="text-align:left;margin-top:10px">Clips perso : ' +
           reps.filter(function (r) { return r.st === 'perso'; }).map(function (r) { return escapeHtml(_fmtTempsVeo(r.t) + ' ' + r.lib); }).join(' · ') + '</div>';
    }
    h += '</div>';
    pal.innerHTML = h;
    var b;
    if ((b = document.getElementById('veo-b-comp'))) b.addEventListener('click', function () { _ouvrirReperVeo(evtId, perCourante, 'a_completer', null); });
    if ((b = document.getElementById('veo-b-qual'))) b.addEventListener('click', function () { _ouvrirReperVeo(evtId, perCourante, 'a_qualifier', null); });
    document.getElementById('veo-b-import').addEventListener('click', function () { _ouvrirImportClipsVeo(evtId, perCourante); });
    document.getElementById('veo-b-retour').addEventListener('click', function () { _peindreChrono(); });
  }

  // File « à compléter » / « à qualifier » : un repère par écran (S6).
  function _ouvrirReperVeo(evtId, perCourante, st, apresId) {
    var pal = document.getElementById('suivi-palette');
    var v = _veoMatch(evtId);
    if (!pal || !v) return;
    var file = (v.reperes || []).filter(function (r) { return r.st === st; }).sort(function (a, b) { return a.t - b.t; });
    var r = null;
    for (var i = 0; i < file.length; i++) { if (apresId === null || file[i].t > apresId) { r = file[i]; break; } }
    if (!r) { _ouvrirBilanVeo(evtId, perCourante); return; }
    var mm = _minuteDepuisVeo(evtId, r.t);
    var reste = file.length;
    var titre = (_VEO_LIB_K[r.k] || r.lib) + ' · ▶ ' + _fmtTempsVeo(r.t) +
                (mm ? ' · ' + mm.minute + '\' (' + _libellePeriode(mm.periode, (v.coups_envoi || []).length || 2) + ')' : '');
    var h = '<div class="suivi-attrib">';
    h += '<div class="suivi-attrib__title">' + (st === 'a_completer' ? '✍ ' : '❓ ') + escapeHtml(titre) + '</div>';
    h += '<div class="view-suivi__hint" style="text-align:left">' + reste + ' restant(s). Place-toi à ' + escapeHtml(_fmtTempsVeo(r.t)) + ' dans VEO.</div>';
    var opts = [];   // { lib, obs, eq, pts }
    var catA = SuiviObs.catA || {};
    if (r.k === 'melee' || r.k === 'touche') {
      var cq = (catA.conquete && Array.isArray(catA.conquete[r.k])) ? catA.conquete[r.k] : [];
      [['notre', (r.k === 'melee' ? 'Notre introduction' : 'Notre lancer')], ['adverse', (r.k === 'melee' ? 'Introduction adverse' : 'Lancer adverse')]].forEach(function (c) {
        h += '<div class="suivi-palette__lbl" style="margin-top:12px;font-weight:600">' + c[1] + '</div><div class="suivi-obsb__grid">';
        cq.forEach(function (o) {
          opts.push({ obs: o.uuid, eq: c[0], pts: 0 });
          h += '<button type="button" class="suivi-obsb__btn" data-vr="' + (opts.length - 1) + '">' + escapeHtml(o.libelle_court) + '</button>';
        });
        h += '</div>';
      });
    } else {
      // v3.84 — aucun fait qui marque des points (FAIT FOI S1 / S5) : relier
      // à un fait existant, ou fait sans points (ratée, pénaltouche).
      var choix = [];
      if (r.k === 'penalite') {
        choix = [['Pénalité ratée — Nous', 'obs-A-penalite-ratee', 'notre', 0], ['Pénalité ratée — Adversaire', 'obs-A-penalite-ratee', 'adverse', 0],
                 ['Pénaltouche — Nous', 'obs-A-pied-penaltouche-reussi-touche', 'notre', 0], ['Pénaltouche — Adversaire', 'obs-A-pied-penaltouche-reussi-touche', 'adverse', 0]];
      } else if (r.k === 'transfo') {
        choix = [['Transformation ratée — Nous', 'obs-A-transfo-ratee', 'notre', 0], ['Transformation ratée — Adversaire', 'obs-A-transfo-ratee', 'adverse', 0]];
      }
      var liesAilleurs = {};
      (v.reperes || []).forEach(function (x) { if (x.id !== r.id && x.lg && (x.st === 'lie' || x.st === 'fait')) liesAilleurs[x.lg] = true; });
      var cands = (Array.isArray(SuiviChrono.lignes) ? SuiviChrono.lignes : []).filter(function (l) {
        return l && l.annule !== true && !liesAilleurs[l.id] && (_VEO_OFFICIELS[r.k] || []).indexOf(l.observable_id) >= 0;
      }).sort(function (a, b) {
        var ma = mm ? Math.abs(_tCumule(a) - mm.minute) : 0, mb = mm ? Math.abs(_tCumule(b) - mm.minute) : 0;
        return (ma - mb) || (_tCumule(a) - _tCumule(b));
      });
      h += '<div class="view-suivi__hint" style="text-align:left">Ce clip n\'a pas été rapproché automatiquement. ' +
           'Les faits qui marquent des points viennent uniquement de la feuille FFR : relie le clip au bon fait, ' +
           'ou qualifie-le sans points.</div>';
      h += '<div class="suivi-palette__lbl" style="margin-top:12px;font-weight:600">Relier à un fait existant</div>';
      if (cands.length) {
        h += '<div class="suivi-obsb__grid">';
        cands.forEach(function (l) {
          var info = (typeof SuiviObs.libelle === 'function') ? SuiviObs.libelle(l.observable_id) : null;
          var lib = (info && info.libelle) ? info.libelle : l.observable_id;
          h += '<button type="button" class="suivi-obsb__btn" data-vr-lien="' + escapeHtml(l.id) + '">' +
               escapeHtml(lib + ' — ' + (l.equipe_concernee === 'adverse' ? 'Adversaire' : 'Nous') + ' · ' + _tCumule(l) + '\'' +
               (l.source_saisie === 'ffr' ? ' (FFR)' : '')) + '</button>';
        });
        h += '</div>';
      } else {
        h += '<div class="view-suivi__hint" style="text-align:left">Aucun fait de ce type à relier (importe la feuille FFR : le rapprochement se refera).</div>';
      }
      if (choix.length) h += '<div class="suivi-palette__lbl" style="margin-top:12px;font-weight:600">Fait sans points</div>';
      h += '<div class="suivi-obsb__grid">';
      choix.forEach(function (c) {
        opts.push({ obs: c[1], eq: c[2], pts: c[3] });
        h += '<button type="button" class="suivi-obsb__btn" data-vr="' + (opts.length - 1) + '">' + escapeHtml(c[0]) + '</button>';
      });
      h += '</div>';
    }
    h += '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">' +
         '<button type="button" class="suivi-chrono__btn" id="vr-passer">⏭ Passer</button>' +
         '<button type="button" class="suivi-chrono__btn" id="vr-ignorer">🚫 Ignorer ce clip</button>' +
         '<button type="button" class="suivi-chrono__btn" id="vr-fin">↩ Terminer</button></div>';
    h += '</div>';
    pal.innerHTML = h;
    function marquer(patchR, suite) {
      _enregistrerDonneesMatch(evtId, function (d) {
        if (!d.veo || !Array.isArray(d.veo.reperes)) return;
        d.veo.reperes.forEach(function (x) { if (x.id === r.id) patchR(x); });
      }, suite);
    }
    document.getElementById('vr-passer').addEventListener('click', function () { _ouvrirReperVeo(evtId, perCourante, st, r.t); });
    document.getElementById('vr-fin').addEventListener('click', function () { _ouvrirBilanVeo(evtId, perCourante); });
    document.getElementById('vr-ignorer').addEventListener('click', function () {
      marquer(function (x) { x.st = 'ignore'; }, function () { _ouvrirReperVeo(evtId, perCourante, st, r.t); });
    });
    pal.querySelectorAll('[data-vr-lien]').forEach(function (b) {   // v3.84 — lien manuel
      b.addEventListener('click', function () {
        if (SuiviChrono.busy) return;
        var idL = b.getAttribute('data-vr-lien');
        var l = (SuiviChrono.lignes || []).filter(function (x) { return x && x.id === idL; })[0];
        if (!l) return;
        marquer(function (x) {
          x.st = 'lie'; x.lg = l.id; x.ma = _tCumule(l) + 0.5; x.pe = l.periode || 1;
        }, function () { _ouvrirReperVeo(evtId, perCourante, st, r.t); });
      });
    });
    pal.querySelectorAll('[data-vr]').forEach(function (b) {
      b.addEventListener('click', function () {
        var o = opts[+b.getAttribute('data-vr')];
        if (!o || !mm || SuiviChrono.busy) { if (!mm) window.alert('Repère avant le coup d\'envoi : vérifie les coups d\'envoi.'); return; }
        var hub = window.SupabaseHub;
        if (!hub || !hub.insererObservableCoach) return;
        SuiviChrono.busy = true;
        hub.insererObservableCoach(evtId, {
          observableId: o.obs, categorieObs: 'A', valeurPoints: o.pts, equipeConcernee: o.eq,
          minuteMatch: mm.minute, periode: mm.periode, timecodeVideo: _secVersInterval(r.t)
        }).then(function (res) {
          SuiviChrono.busy = false;
          if (!res || !res.ok) { window.alert('Saisie impossible : ' + ((res && res.error) || 'erreur inconnue')); return; }
          var idL = res.data && res.data.id;
          marquer(function (x) { x.st = 'fait'; if (idL) x.lg = idL; }, function () {
            _rafraichirScoreEtHistorique(evtId);
            _ouvrirReperVeo(evtId, perCourante, st, r.t);
          });
        });
      });
    });
  }

  // Écran « 🎥 VEO » : lien du match + temps vidéo de chaque coup d'envoi.
  function _ouvrirReglageVeo(evtId, perCourante) {
    var pal = document.getElementById('suivi-palette');
    if (!pal) return;
    if (!SuiviFroid.estPour(evtId)) { SuiviFroid.charger(evtId, function () { _ouvrirReglageVeo(evtId, perCourante); }); return; }
    var v = _veoMatch(evtId) || {};
    var nb = _dureesPeriodes().length || 2;
    var h = '<div class="suivi-attrib">';
    h += '<div class="suivi-attrib__title">🎥 Synchro VEO</div>';
    h += '<div class="view-suivi__hint" style="text-align:left">Relève sur le lecteur VEO le temps de la vidéo à chaque coup d\'envoi. ' +
         'Tu pourras ensuite saisir une action avec le temps VEO : le Hub calcule la minute. ' +
         'VEO ne permet pas d\'ouvrir la vidéo à un moment précis : le lien ouvre le match, à toi de te placer au temps indiqué.</div>';
    h += '<div class="suivi-chrono__config" style="max-width:none">';
    h += '<div class="suivi-chrono__config-row"><label for="veo-url">Lien du match VEO</label>' +
         '<input id="veo-url" type="url" placeholder="https://app.veo.co/matches/…" value="' + escapeHtml(v.url || '') + '" style="' + _STYLE_SELECT + ';width:60%"></div>';
    for (var p = 1; p <= nb; p++) {
      var ke = (Array.isArray(v.coups_envoi) && typeof v.coups_envoi[p - 1] === 'number') ? _fmtTempsVeo(v.coups_envoi[p - 1]) : '';
      h += '<div class="suivi-chrono__config-row"><label for="veo-ke-' + p + '">Coup d\'envoi — ' + escapeHtml(_libellePeriode(p, nb)) + '</label>' +
           '<input id="veo-ke-' + p + '" class="veo-ke" type="text" inputmode="numeric" placeholder="mm:ss" value="' + escapeHtml(ke) + '" style="' + _STYLE_SELECT + ';width:90px"></div>';
    }
    h += '</div>';
    h += '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">' +
         '<button type="button" class="suivi-chrono__btn suivi-chrono__btn--primary" id="veo-ok">Enregistrer</button>' +
         '<button type="button" class="suivi-chrono__btn" id="veo-retour">↩ Retour</button></div>';
    h += '</div>';
    pal.innerHTML = h;
    document.getElementById('veo-retour').addEventListener('click', function () { _peindreChrono(); });
    document.getElementById('veo-ok').addEventListener('click', function () {
      var url = (document.getElementById('veo-url').value || '').trim();
      if (url && !/^https:\/\//i.test(url)) { window.alert('Le lien doit commencer par https://'); return; }
      var ke = [], prec = -1;
      for (var p2 = 1; p2 <= nb; p2++) {
        var raw = (document.getElementById('veo-ke-' + p2).value || '').trim();
        if (!raw) { ke.push(null); continue; }
        var sec = _parseTempsVeo(raw);
        if (sec === null) { window.alert('Temps illisible pour ' + _libellePeriode(p2, nb) + ' : « ' + raw + ' » (format mm:ss).'); return; }
        if (sec <= prec) { window.alert('Les coups d\'envoi doivent se suivre dans le temps.'); return; }
        prec = sec; ke.push(sec);
      }
      while (ke.length && ke[ke.length - 1] === null) ke.pop();
      // v3.84 — coups d'envoi changés + repères présents → rapprochement des
      // faits officiels recalculé (lignes lues avant l'écriture).
      var keAvant = JSON.stringify(Array.isArray(v.coups_envoi) ? v.coups_envoi : []);
      var aRecaler = keAvant !== JSON.stringify(ke) && Array.isArray(v.reperes) && v.reperes.length > 0;
      (aRecaler ? _veoLireLignes(evtId) : Promise.resolve(null)).then(function (lignes) {
        _enregistrerDonneesMatch(evtId, function (d) {
          var cur = (d.veo && typeof d.veo === 'object') ? d.veo : {};
          if (url) cur.url = url; else delete cur.url;
          if (ke.length) cur.coups_envoi = ke; else delete cur.coups_envoi;
          if (lignes && Array.isArray(cur.reperes) && ke.length) {
            cur.reperes.forEach(function (r) { if (r.st === 'lie' && _VEO_OFFICIELS[r.k]) { r.st = null; delete r.lg; delete r.ma; delete r.pe; } });
            _veoRapprocher(evtId, cur, lignes);
          }
          if (Object.keys(cur).length) d.veo = cur; else delete d.veo;
        }, function () { _peindreChrono(); });
      });
    });
  }

  // ════════════════════════════════════════════════════════════
  // v3.83 — SYNCHRO VEO, lot L3 : DÉBRIEF VIDÉO (FAIT FOI S8).
  //   • rapports.donnees.veo.debrief = { items: [{ id, msg, th, j: [uuid] }],
  //     retires: [id] } — id = id du repère VEO ('HHMMSS|LIBELLÉ').
  //   • Liste effective = items (ordre de la séance) + clips perso (coachs)
  //     ni présents ni retirés, ajoutés dans l'ordre du match. Sans débrief
  //     enregistré : tous les clips perso, dans l'ordre du match.
  //   • Mode présentation : dossier des clips choisi SUR LE PC, lecture
  //     locale (URL.createObjectURL) — aucune vidéo envoyée sur Internet.
  // ════════════════════════════════════════════════════════════
  var Debrief = { evtId: null, cibleId: null, v: null, themes: [], durees: null, lignes: [], edit: null, ajout: false };

  function _decalageDurees(durees, per) {
    var cumul = 0;
    for (var i = 0; i < per - 1 && i < durees.length; i++) cumul += (durees[i] > 0 ? durees[i] : 0);
    return cumul;
  }
  function _debriefRepere(v, id) {
    var reps = (v && Array.isArray(v.reperes)) ? v.reperes : [];
    for (var i = 0; i < reps.length; i++) if (reps[i] && reps[i].id === id) return reps[i];
    return null;
  }
  // Liste effective [{id, msg, th, j}] (repères existants seulement).
  function _debriefListe(v) {
    var db = (v && v.debrief && typeof v.debrief === 'object') ? v.debrief : {};
    var items = Array.isArray(db.items) ? db.items : [];
    var retires = Array.isArray(db.retires) ? db.retires : [];
    var out = [], vus = {};
    items.forEach(function (it) {
      if (!it || !it.id || vus[it.id] || !_debriefRepere(v, it.id)) return;
      vus[it.id] = true;
      out.push({ id: it.id, msg: it.msg || '', th: it.th || null, j: Array.isArray(it.j) ? it.j.slice() : [] });
    });
    var reps = (v && Array.isArray(v.reperes)) ? v.reperes.slice() : [];
    reps.sort(function (a, b) { return a.t - b.t; });
    reps.forEach(function (r) {
      if (r && r.k === 'perso' && !vus[r.id] && retires.indexOf(r.id) < 0) {
        vus[r.id] = true;
        out.push({ id: r.id, msg: '', th: null, j: [] });
      }
    });
    return out;
  }
  // Applique une opération sur le débrief de v (objet veo frais, en place).
  function _debriefAppliquer(v, op) {
    var liste = _debriefListe(v);
    var db = (v.debrief && typeof v.debrief === 'object') ? v.debrief : {};
    var retires = Array.isArray(db.retires) ? db.retires.slice() : [];
    var idx = -1;
    for (var i = 0; i < liste.length; i++) if (liste[i].id === op.id) idx = i;
    if (op.type === 'monter' && idx > 0) {
      liste.splice(idx - 1, 0, liste.splice(idx, 1)[0]);
    } else if (op.type === 'descendre' && idx >= 0 && idx < liste.length - 1) {
      liste.splice(idx + 1, 0, liste.splice(idx, 1)[0]);
    } else if (op.type === 'retirer' && idx >= 0) {
      liste.splice(idx, 1);
      if (retires.indexOf(op.id) < 0) retires.push(op.id);
    } else if (op.type === 'ajouter' && idx < 0) {
      var r = _debriefRepere(v, op.id);
      if (!r) return;
      var pos = liste.length;
      for (var k = 0; k < liste.length; k++) {
        var rk = _debriefRepere(v, liste[k].id);
        if (rk && rk.t > r.t) { pos = k; break; }
      }
      liste.splice(pos, 0, { id: op.id, msg: '', th: null, j: [] });
      retires = retires.filter(function (x) { return x !== op.id; });
    } else if (op.type === 'modifier' && idx >= 0) {
      liste[idx].msg = op.msg || '';
      liste[idx].th = op.th || null;
      liste[idx].j = Array.isArray(op.j) ? op.j : [];
    }
    v.debrief = {
      items: liste.map(function (it) {
        var o = { id: it.id };
        if (it.msg) o.msg = it.msg;
        if (it.th) o.th = it.th;
        if (it.j && it.j.length) o.j = it.j;
        return o;
      }),
      retires: retires
    };
  }
  // Libellé d'un repère : action Hub liée (ex. « Mêlée volée ») sinon titre VEO.
  function _debriefLibelle(r) {
    if (r && r.lg && (r.st === 'lie' || r.st === 'fait')) {
      for (var i = 0; i < Debrief.lignes.length; i++) {
        var l = Debrief.lignes[i];
        if (l && l.id === r.lg && l.annule !== true) {
          var info = (typeof SuiviObs.libelle === 'function') ? SuiviObs.libelle(l.observable_id) : null;
          if (info && info.libelle) return info.libelle;
        }
      }
    }
    return (r && r.lib) || 'Clip';
  }
  function _debriefMinute(r) {
    if (!r) return '';
    if (r.st === 'lie' && typeof r.ma === 'number') return Math.floor(r.ma) + '\'';
    var m = _minuteDepuisVeo(Debrief.evtId, r.t, false, Debrief.v, Debrief.durees);
    return m ? (m.minute + '\'') : '';
  }
  function _debriefTheme(id) {
    for (var i = 0; i < Debrief.themes.length; i++) if (Debrief.themes[i].id === id) return Debrief.themes[i].libelle;
    return id ? 'Thème retiré' : '';
  }
  function _debriefNoms(uuids) {
    var eff = _effectifPourSaisie(), parId = {};
    eff.forEach(function (jo) { parId[jo.uuid] = jo; });
    return (uuids || []).map(function (u) { return parId[u] ? _nomJoueur(parId[u]) : null; })
      .filter(function (x) { return !!x; });
  }

  // Charge (rapport + thèmes + durées) puis peint la section du rapport.
  function _peindreDebrief(evtId, cibleId, lignes) {
    var box = document.getElementById(cibleId);
    var hub = window.SupabaseHub;
    if (!box || !hub || typeof hub.getRapportMatch !== 'function') return;
    var catId = _categorieCourante();
    var pTh = (catId && typeof hub.listerObservablesFroid === 'function')
      ? hub.listerObservablesFroid(catId, true).catch(function () { return { ok: false }; })
      : Promise.resolve({ ok: false });
    var pCh = (typeof hub.getChronoRencontreCoach === 'function')
      ? hub.getChronoRencontreCoach(evtId).catch(function () { return null; }) : Promise.resolve(null);
    Promise.all([hub.getRapportMatch(evtId), pTh, pCh]).then(function (res) {
      var d = (res[0] && res[0].ok && res[0].data && res[0].data.donnees) ? res[0].data.donnees : null;
      var v = (d && d.veo && typeof d.veo === 'object') ? d.veo : null;
      if (Debrief.evtId !== evtId) { Debrief.edit = null; Debrief.ajout = false; }
      Debrief.evtId = evtId;
      Debrief.cibleId = cibleId;
      Debrief.v = v;
      Debrief.lignes = Array.isArray(lignes) ? lignes : Debrief.lignes;
      Debrief.themes = (res[1] && res[1].ok && Array.isArray(res[1].data)) ? res[1].data : [];
      var ch = res[2];
      Debrief.durees = (ch && Array.isArray(ch.durees_periodes) && ch.durees_periodes.length) ? ch.durees_periodes : null;
      _rendreDebrief();
    }).catch(function () { /* section optionnelle : silence */ });
  }

  function _rendreDebrief() {
    var box = document.getElementById(Debrief.cibleId);
    if (!box) return;
    var v = Debrief.v;
    if (!v || !Array.isArray(v.reperes) || !v.reperes.length) { box.setAttribute('hidden', ''); box.innerHTML = ''; return; }
    var liste = _debriefListe(v);
    var url = (typeof v.url === 'string' && /^https:\/\//i.test(v.url)) ? v.url : null;
    var h = '<h4 class="rapport-bloc__titre">🎬 Débrief vidéo <span class="rapport-bloc__n">(' + liste.length + ' clip' + (liste.length > 1 ? 's' : '') + ')</span></h4>';
    h += '<div class="rapport__saisi-actions" style="margin:0 0 8px">' +
         '<button type="button" class="rapport__btn rapport__btn--primary" id="dbf-lancer"' + (liste.length ? '' : ' disabled') + '>▶ Lancer le débrief</button>' +
         '<button type="button" class="rapport__btn" id="dbf-ajout">' + (Debrief.ajout ? '✕ Fermer l\'ajout' : '＋ Ajouter un clip VEO') + '</button>' +
         '</div>';
    h += '<p class="view-suivi__hint rapport__saisi-actions" style="text-align:left;margin:0 0 8px">Clips des coachs dans l\'ordre du match, puis ceux ajoutés. ' +
         '« Lancer » : choisis le dossier des clips téléchargés depuis VEO — lecture sur ce PC, aucune vidéo envoyée sur Internet. ' +
         'Clavier / télécommande : → suivant, ← précédent, ↑ revoir, espace pause, M message, F plein écran, Échap quitter.</p>';
    if (Debrief.ajout) h += _debriefAjoutHTML(v, liste);
    if (!liste.length) {
      h += '<p class="view-suivi__hint" style="text-align:left">Aucun clip au débrief.</p>';
    } else {
      h += '<ol style="margin:0;padding-left:22px">';
      liste.forEach(function (it, i) {
        var r = _debriefRepere(v, it.id);
        var tc = '▶ ' + _fmtTempsVeo(r.t);
        var tcH = url ? '<a href="' + escapeHtml(url) + '" target="_blank" rel="noopener" style="color:#5ec8a0;text-decoration:none">' + escapeHtml(tc) + '</a>'
                      : '<span style="color:#5ec8a0">' + escapeHtml(tc) + '</span>';
        var mn = _debriefMinute(r);
        var lib = _debriefLibelle(r);
        h += '<li style="margin:0 0 10px" data-dbf-item="' + escapeHtml(it.id) + '">';
        h += '<div><strong>' + escapeHtml(lib) + '</strong>' + (lib !== r.lib ? ' <span style="opacity:.7">(' + escapeHtml(r.lib) + ')</span>' : '') +
             ' · ' + tcH + (mn ? ' · ' + escapeHtml(mn) : '') + (r.k === 'perso' ? ' · <span style="opacity:.7">clip coach</span>' : '') + '</div>';
        if (it.msg) h += '<div style="margin-top:2px">💬 ' + escapeHtml(it.msg).replace(/\n/g, '<br>') + '</div>';
        var th = _debriefTheme(it.th), noms = _debriefNoms(it.j);
        if (th || noms.length) {
          h += '<div style="margin-top:2px;opacity:.85;font-size:.92em">' +
               (th ? '🏷 ' + escapeHtml(th) : '') + (th && noms.length ? ' · ' : '') +
               (noms.length ? '👤 ' + escapeHtml(noms.join(', ')) : '') + '</div>';
        }
        h += '<div class="rapport__saisi-actions" style="margin-top:4px;gap:4px">' +
             '<button type="button" class="rapport__btn" data-dbf-op="modifier" data-id="' + escapeHtml(it.id) + '">✎ Message</button>' +
             '<button type="button" class="rapport__btn" data-dbf-op="monter" data-id="' + escapeHtml(it.id) + '"' + (i === 0 ? ' disabled' : '') + ' title="Monter">↑</button>' +
             '<button type="button" class="rapport__btn" data-dbf-op="descendre" data-id="' + escapeHtml(it.id) + '"' + (i === liste.length - 1 ? ' disabled' : '') + ' title="Descendre">↓</button>' +
             '<button type="button" class="rapport__btn" data-dbf-op="retirer" data-id="' + escapeHtml(it.id) + '" title="Retirer du débrief">✕</button>' +
             '</div>';
        if (Debrief.edit === it.id) h += _debriefFormHTML(it);
        h += '</li>';
      });
      h += '</ol>';
    }
    box.innerHTML = h;
    box.removeAttribute('hidden');
    _brancherDebrief(box, liste);
  }

  function _debriefAjoutHTML(v, liste) {
    var dans = {};
    liste.forEach(function (it) { dans[it.id] = true; });
    var dispo = v.reperes.filter(function (r) { return r && !dans[r.id] && r.k !== 'ke' && r.k !== 'fin'; })
      .sort(function (a, b) { return a.t - b.t; });
    var h = '<div class="rapport__saisi-actions" style="display:block;margin:0 0 10px;padding:8px;border:1px solid #2a323a;border-radius:8px">';
    if (!dispo.length) return h + '<p class="view-suivi__hint">Tous les clips sont déjà au débrief.</p></div>';
    h += '<div style="max-height:300px;overflow:auto">';
    dispo.forEach(function (r) {
      var mn = _debriefMinute(r);
      h += '<div style="display:flex;align-items:center;gap:8px;margin:2px 0">' +
           '<button type="button" class="rapport__btn" data-dbf-op="ajouter" data-id="' + escapeHtml(r.id) + '">＋</button>' +
           '<span>' + escapeHtml(_fmtTempsVeo(r.t)) + (mn ? ' · ' + escapeHtml(mn) : '') + ' · ' + escapeHtml(_debriefLibelle(r)) +
           (r.k === 'perso' ? ' <span style="opacity:.7">(clip coach retiré)</span>' : '') + '</span></div>';
    });
    return h + '</div></div>';
  }

  function _debriefFormHTML(it) {
    var h = '<div class="rapport__saisi-actions" style="display:block;margin-top:6px;padding:8px;border:1px solid #2a323a;border-radius:8px">';
    h += '<label style="display:block;margin-bottom:4px">Message clé</label>';
    h += '<textarea id="dbf-msg" maxlength="600" style="' + _STYLE_TEXTAREA + ';min-height:70px" placeholder="Ce que les joueurs doivent retenir de ce clip…">' +
         escapeHtml(it.msg || '') + '</textarea>';
    h += '<label style="display:block;margin:8px 0 4px">Thème (observations à froid)</label>';
    h += '<select id="dbf-th" style="width:100%;padding:6px;border-radius:6px"><option value="">— aucun —</option>';
    Debrief.themes.forEach(function (t) {
      if (t.actif === false && t.id !== it.th) return;
      h += '<option value="' + escapeHtml(t.id) + '"' + (t.id === it.th ? ' selected' : '') + '>' + escapeHtml(t.libelle) + '</option>';
    });
    h += '</select>';
    var eff = _effectifPourSaisie();
    if (eff.length) {
      h += '<label style="display:block;margin:8px 0 4px">Joueurs concernés (facultatif)</label>';
      h += '<div style="display:flex;flex-wrap:wrap;gap:4px 12px">';
      eff.forEach(function (jo) {
        h += '<label style="white-space:nowrap"><input type="checkbox" data-dbf-j="' + escapeHtml(jo.uuid) + '"' +
             ((it.j || []).indexOf(jo.uuid) >= 0 ? ' checked' : '') + '> ' + escapeHtml((jo.num ? jo.num + ' · ' : '') + _nomJoueur(jo)) + '</label>';
      });
      h += '</div>';
    }
    h += '<div style="display:flex;gap:8px;margin-top:10px">' +
         '<button type="button" class="rapport__btn rapport__btn--primary" id="dbf-ok">💾 Enregistrer</button>' +
         '<button type="button" class="rapport__btn" id="dbf-annuler">Annuler</button></div>';
    return h + '</div>';
  }

  function _brancherDebrief(box, liste) {
    var evtId = Debrief.evtId;
    var bL = box.querySelector('#dbf-lancer');
    if (bL) bL.addEventListener('click', function () { _lancerDebrief(); });
    var bA = box.querySelector('#dbf-ajout');
    if (bA) bA.addEventListener('click', function () { Debrief.ajout = !Debrief.ajout; _rendreDebrief(); });
    box.querySelectorAll('[data-dbf-op]').forEach(function (b) {
      b.addEventListener('click', function () {
        var op = b.getAttribute('data-dbf-op'), id = b.getAttribute('data-id');
        if (op === 'modifier') { Debrief.edit = (Debrief.edit === id) ? null : id; _rendreDebrief(); return; }
        if (op === 'retirer' && !window.confirm('Retirer ce clip du débrief ?')) return;
        _enregistrerDebrief(evtId, { type: op, id: id });
      });
    });
    var ok = box.querySelector('#dbf-ok');
    if (ok) ok.addEventListener('click', function () {
      var js = [];
      box.querySelectorAll('[data-dbf-j]').forEach(function (c) { if (c.checked) js.push(c.getAttribute('data-dbf-j')); });
      var id = Debrief.edit;
      Debrief.edit = null;
      _enregistrerDebrief(evtId, {
        type: 'modifier', id: id,
        msg: (box.querySelector('#dbf-msg').value || '').trim(),
        th: box.querySelector('#dbf-th').value || null,
        j: js
      });
    });
    var an = box.querySelector('#dbf-annuler');
    if (an) an.addEventListener('click', function () { Debrief.edit = null; _rendreDebrief(); });
  }

  // Écriture : relit le rapport (fusion), applique l'opération, upsert.
  function _enregistrerDebrief(evtId, op) {
    SuiviFroid.charger(evtId, function () {
      _enregistrerDonneesMatch(evtId, function (d) {
        if (!d.veo || typeof d.veo !== 'object') return;
        _debriefAppliquer(d.veo, op);
      }, function () {
        Debrief.v = (SuiviFroid.estPour(evtId) && SuiviFroid.veo) ? SuiviFroid.veo : Debrief.v;
        _veoCacheRapport[evtId] = Debrief.v;
        _rendreDebrief();
      });
    });
  }

  // ── Mode présentation (lecture locale des clips) ───────────────────
  function _lancerDebrief() {
    var inp = document.createElement('input');
    inp.type = 'file';
    inp.multiple = true;
    inp.setAttribute('webkitdirectory', '');
    inp.setAttribute('directory', '');
    inp.style.display = 'none';
    document.body.appendChild(inp);
    inp.addEventListener('change', function () {
      var fichiers = Array.prototype.slice.call(inp.files || []);
      document.body.removeChild(inp);
      _ouvrirPresentation(fichiers);
    });
    inp.click();
  }

  function _ouvrirPresentation(fichiers) {
    var v = Debrief.v;
    var parId = {};
    fichiers.forEach(function (f) {
      var p = _parserClipsVeo(f.name);
      if (p.length && !parId[p[0].id]) parId[p[0].id] = f;
    });
    var liste = _debriefListe(v).map(function (it) {
      var r = _debriefRepere(v, it.id);
      return { it: it, r: r, f: parId[it.id] || null };
    });
    var trouves = liste.filter(function (x) { return !!x.f; }).length;
    var P = { liste: liste, i: 0, urls: [], texte: true, ecran: null, video: null };

    var ecran = document.createElement('div');
    ecran.id = 'debrief-ecran';
    ecran.setAttribute('style', 'position:fixed;inset:0;z-index:100000;background:#000;color:#f6f3e8;' +
      'display:flex;flex-direction:column;font-family:inherit');
    document.body.appendChild(ecran);
    P.ecran = ecran;

    function fermer() {
      document.removeEventListener('keydown', clavier, true);
      P.urls.forEach(function (u) { try { URL.revokeObjectURL(u); } catch (e) { /* rien */ } });
      if (document.fullscreenElement && document.exitFullscreen) { try { document.exitFullscreen(); } catch (e) { /* rien */ } }
      if (ecran.parentNode) ecran.parentNode.removeChild(ecran);
    }
    function pleinEcran() {
      if (document.fullscreenElement) { if (document.exitFullscreen) document.exitFullscreen(); return; }
      if (ecran.requestFullscreen) { try { var pr = ecran.requestFullscreen(); if (pr && pr.catch) pr.catch(function () {}); } catch (e) { /* rien */ } }
    }
    function bouton(id, txt, titre) {
      return '<button type="button" id="' + id + '" title="' + escapeHtml(titre) + '" style="background:rgba(255,255,255,.12);color:#fff;' +
             'border:1px solid rgba(255,255,255,.25);border-radius:8px;padding:8px 14px;font-size:18px;cursor:pointer">' + txt + '</button>';
    }
    function accueil() {
      var h = '<div style="margin:auto;max-width:640px;padding:24px;text-align:center">' +
              '<div style="font-size:28px;font-weight:700;margin-bottom:12px">🎬 Débrief vidéo</div>' +
              '<div style="font-size:18px;margin-bottom:12px">' + liste.length + ' clip' + (liste.length > 1 ? 's' : '') +
              ' — ' + trouves + ' trouvé' + (trouves > 1 ? 's' : '') + ' dans le dossier (' + fichiers.length + ' fichier' + (fichiers.length > 1 ? 's' : '') + ').</div>';
      var manq = liste.filter(function (x) { return !x.f; });
      if (manq.length) {
        h += '<div style="text-align:left;font-size:14px;opacity:.85;margin:0 auto 12px;max-height:180px;overflow:auto">Introuvables (le message sera affiché sans vidéo) :<br>' +
             manq.map(function (x) { return escapeHtml(_fmtTempsVeo(x.r.t) + ' · ' + x.r.lib); }).join('<br>') + '</div>';
      }
      h += '<div style="display:flex;gap:10px;justify-content:center">' + bouton('dbe-go', '▶ Démarrer', 'Démarrer en plein écran') +
           bouton('dbe-x', '✕ Fermer', 'Fermer') + '</div></div>';
      ecran.innerHTML = h;
      ecran.querySelector('#dbe-go').addEventListener('click', function () { pleinEcran(); montrer(0); });
      ecran.querySelector('#dbe-x').addEventListener('click', fermer);
    }
    function montrer(i) {
      if (i < 0 || i >= liste.length) return;
      P.i = i;
      var x = liste[i];
      var mn = _debriefMinute(x.r);
      var th = _debriefTheme(x.it.th), noms = _debriefNoms(x.it.j);
      var h = '<div style="position:relative;flex:1;min-height:0;display:flex;align-items:center;justify-content:center">';
      if (x.f) {
        var u = URL.createObjectURL(x.f);
        P.urls.push(u);
        h += '<video id="dbe-video" src="' + escapeHtml(u) + '" autoplay playsinline style="max-width:100%;max-height:100%;width:100%;height:100%;object-fit:contain"></video>';
      } else {
        h += '<div style="font-size:20px;opacity:.7">Clip introuvable dans le dossier choisi.</div>';
      }
      h += '<div id="dbe-haut" style="position:absolute;top:0;left:0;right:0;padding:12px 16px;background:linear-gradient(rgba(0,0,0,.75),rgba(0,0,0,0));font-size:20px;font-weight:700' + (P.texte ? '' : ';display:none') + '">' +
           escapeHtml((i + 1) + ' / ' + liste.length + (mn ? ' · ' + mn : '') + ' · ' + _debriefLibelle(x.r)) +
           ' <span style="font-weight:400;opacity:.75;font-size:16px">▶ ' + escapeHtml(_fmtTempsVeo(x.r.t)) + '</span></div>';
      if (x.it.msg || th || noms.length) {
        h += '<div id="dbe-bas" style="position:absolute;left:0;right:0;bottom:0;padding:16px 20px 64px;background:linear-gradient(rgba(0,0,0,0),rgba(0,0,0,.85))' + (P.texte ? '' : ';display:none') + '">' +
             (x.it.msg ? '<div style="font-size:26px;font-weight:700;line-height:1.3">' + escapeHtml(x.it.msg).replace(/\n/g, '<br>') + '</div>' : '') +
             ((th || noms.length) ? '<div style="font-size:16px;opacity:.85;margin-top:6px">' + (th ? '🏷 ' + escapeHtml(th) : '') +
               (th && noms.length ? ' · ' : '') + (noms.length ? '👤 ' + escapeHtml(noms.join(', ')) : '') + '</div>' : '') + '</div>';
      }
      h += '</div>';
      h += '<div style="position:absolute;right:12px;bottom:12px;display:flex;gap:6px">' +
           bouton('dbe-prec', '◀', 'Précédent (←)') + bouton('dbe-revoir', '↻', 'Revoir (↑)') + bouton('dbe-pause', '⏯', 'Pause / lecture (espace)') +
           bouton('dbe-suiv', '▶', 'Suivant (→)') + bouton('dbe-txt', '💬', 'Masquer / afficher le message (M)') +
           bouton('dbe-fs', '⛶', 'Plein écran (F)') + bouton('dbe-x', '✕', 'Quitter (Échap)') + '</div>';
      ecran.innerHTML = h;
      P.video = ecran.querySelector('#dbe-video');
      if (P.video && P.video.play) { try { var pp = P.video.play(); if (pp && pp.catch) pp.catch(function () {}); } catch (e) { /* rien */ } }
      ecran.querySelector('#dbe-prec').addEventListener('click', function () { montrer(P.i - 1); });
      ecran.querySelector('#dbe-suiv').addEventListener('click', function () { montrer(P.i + 1); });
      ecran.querySelector('#dbe-revoir').addEventListener('click', revoir);
      ecran.querySelector('#dbe-pause').addEventListener('click', pause);
      ecran.querySelector('#dbe-txt').addEventListener('click', texte);
      ecran.querySelector('#dbe-fs').addEventListener('click', pleinEcran);
      ecran.querySelector('#dbe-x').addEventListener('click', fermer);
    }
    function revoir() {
      if (!P.video) return;
      P.video.currentTime = 0;
      try { var pp = P.video.play(); if (pp && pp.catch) pp.catch(function () {}); } catch (e) { /* rien */ }
    }
    function pause() {
      if (!P.video) return;
      if (P.video.paused) { try { var pp = P.video.play(); if (pp && pp.catch) pp.catch(function () {}); } catch (e) { /* rien */ } }
      else P.video.pause();
    }
    function texte() {
      P.texte = !P.texte;
      ['#dbe-haut', '#dbe-bas'].forEach(function (s) { var e = ecran.querySelector(s); if (e) e.style.display = P.texte ? '' : 'none'; });
    }
    function clavier(ev) {
      if (!ecran.parentNode) return;
      var k = ev.key;
      var enCours = !!ecran.querySelector('#dbe-suiv');
      if (k === 'Escape') { ev.preventDefault(); fermer(); return; }
      if (!enCours) return;
      if (k === 'ArrowRight' || k === 'PageDown' || k === 'Enter') { ev.preventDefault(); montrer(P.i + 1); }
      else if (k === 'ArrowLeft' || k === 'PageUp') { ev.preventDefault(); montrer(P.i - 1); }
      else if (k === 'ArrowUp' || k === 'r' || k === 'R') { ev.preventDefault(); revoir(); }
      else if (k === ' ' || k === 'Spacebar') { ev.preventDefault(); pause(); }
      else if (k === 'm' || k === 'M') { ev.preventDefault(); texte(); }
      else if (k === 'f' || k === 'F') { ev.preventDefault(); pleinEcran(); }
    }
    document.addEventListener('keydown', clavier, true);
    accueil();
  }

  function _optionsPeriodes(choisie) {
    var nb = _dureesPeriodes().length || 1;
    var h = '';
    for (var p = 1; p <= nb; p++) {
      h += '<option value="' + p + '"' + (p === choisie ? ' selected' : '') + '>' +
             escapeHtml(_libellePeriode(p, nb)) + '</option>';
    }
    return h;
  }

  // Barre « Saisie » en tête de palette : bascule chrono / manuel et, en
  // manuel, minute + période.
  // v4.01 (D2) — match codé sur la vidéo : l'ancien outillage VEO n'a plus lieu d'être.
  function _codeSurVideo() {
    return (SuiviChrono.lignes || []).some(function (l) { return l && l.annule !== true && l.source_saisie === 'video'; });
  }
  function _barreModeHTML() {
    var mode = _modeSaisie();
    var h = '<div class="suivi-palette" style="margin-top:12px">';
    h += '<div class="suivi-palette__title">Saisie</div>';
    h += '<div style="display:flex;gap:8px;flex-wrap:wrap">';
    h += '<button type="button" class="suivi-chrono__btn' + (mode === 'chrono' ? ' suivi-chrono__btn--primary' : '') +
         '" data-saisie-mode="chrono" aria-pressed="' + (mode === 'chrono') + '">⏱ Minute du chrono</button>';
    h += '<button type="button" class="suivi-chrono__btn' + (mode === 'manuel' ? ' suivi-chrono__btn--primary' : '') +
         '" data-saisie-mode="manuel" aria-pressed="' + (mode === 'manuel') + '">✍ Minute manuelle</button>';
    // v3.74 (L6) — import de la feuille FFR (copier-coller Mon Club House).
    h += '<button type="button" class="suivi-chrono__btn" id="saisie-import-ffr">📥 Importer la feuille FFR</button>';
    // v3.81 — synchro VEO (lien + coups d'envoi).
    var evtB = SuiviChrono.evtId;
    h += '<button type="button" class="suivi-chrono__btn" id="saisie-veo">🎥 VEO' + (_veoPret(evtB) ? ' ✓' : '') + '</button>';
    // v3.82 — import des clips VEO + file « à compléter ».
    var nbAf = _veoCompter(evtB, 'a_completer') + _veoCompter(evtB, 'a_qualifier');
    if (!_codeSurVideo()) h += '<button type="button" class="suivi-chrono__btn" id="saisie-veo-clips">🎥 Clips VEO' + (nbAf ? ' (' + nbAf + ' à traiter)' : '') + '</button>';
    h += '</div>';
    if (mode === 'manuel') {
      var m = SuiviSaisie.minute;
      var per = SuiviSaisie.periode || ((typeof m === 'number') ? _periodeDeMinute(m) : 1);
      h += '<div class="suivi-chrono__config" style="max-width:none;margin-top:12px">';
      // v3.81 — temps VEO (si les coups d'envoi sont réglés) → minute + période.
      if (_veoPret(evtB) && !_codeSurVideo()) {
        h += '<div class="suivi-chrono__config-row"><label for="saisie-tveo">Temps VEO (mm:ss)</label>' +
               '<input id="saisie-tveo" type="text" inputmode="numeric" placeholder="ex. 41:27" value="' +
               escapeHtml(typeof SuiviSaisie.tvideo === 'number' ? _fmtTempsVeo(SuiviSaisie.tvideo) : '') +
               '" style="' + _STYLE_SELECT + ';width:110px"></div>';
      }
      h += '<div class="suivi-chrono__config-row"><label for="saisie-minute">Minute (lue sur la vidéo)</label>' +
             '<input id="saisie-minute" type="number" min="0" max="200" inputmode="numeric" value="' +
             ((typeof m === 'number') ? m : '') + '"></div>';
      h += '<div class="suivi-chrono__config-row"><label for="saisie-periode">Période</label>' +
             '<select id="saisie-periode" style="' + _STYLE_SELECT + '">' + _optionsPeriodes(per) + '</select></div>';
      h += '<div class="view-suivi__hint" style="text-align:left">' +
           (_veoPret(evtB) && !_codeSurVideo() ? 'Tape le temps affiché par le lecteur VEO : minute et période se calculent seules (temps mémorisé sur l\'action). Ou saisis directement la minute. ' : '') +
           'Minute du match en continu (2ᵉ mi-temps de 35\' : 36\', 37\'…). ' +
           'La période est proposée d\'après la minute ; corrige-la pour le temps additionnel.</div>';
      h += '</div>';
    }
    h += '</div>';
    return h;
  }

  function _bindBarreMode(evtId, perCourante) {
    var pal = document.getElementById('suivi-palette');
    if (!pal) return;
    pal.querySelectorAll('[data-saisie-mode]').forEach(function (b) {
      b.addEventListener('click', function () {
        SuiviSaisie.choix = b.getAttribute('data-saisie-mode');
        _peindreChrono();
      });
    });
    var ffr = document.getElementById('saisie-import-ffr');
    if (ffr) ffr.addEventListener('click', function () { _ouvrirImportFfr(evtId, perCourante); });
    // v3.81 — synchro VEO : réglages chargés avec les notes du match ; au
    // premier chargement, re-rendu si des repères existent (champ temps VEO).
    var bVeo = document.getElementById('saisie-veo');
    if (bVeo) bVeo.addEventListener('click', function () { _ouvrirReglageVeo(evtId, perCourante); });
    var bClips = document.getElementById('saisie-veo-clips');
    if (bClips) bClips.addEventListener('click', function () {
      if (Array.isArray((_veoMatch(evtId) || {}).reperes) && _veoMatch(evtId).reperes.length) _ouvrirBilanVeo(evtId, perCourante);
      else _ouvrirImportClipsVeo(evtId, perCourante);
    });
    if (!SuiviFroid.estPour(evtId)) {
      SuiviFroid.charger(evtId, function () { if (_veoMatch(evtId)) _peindreChrono(); });
    }
    var mi = document.getElementById('saisie-minute');
    var ps = document.getElementById('saisie-periode');
    var tv = document.getElementById('saisie-tveo');
    if (tv) tv.addEventListener('input', function () {
      var sec = _parseTempsVeo(tv.value);
      var r = (sec !== null) ? _minuteDepuisVeo(evtId, sec) : null;
      tv.style.borderColor = (tv.value && !r) ? '#c0392b' : '';
      if (!r) { SuiviSaisie.tvideo = null; return; }
      SuiviSaisie.tvideo = sec;
      SuiviSaisie.minute = r.minute;
      SuiviSaisie.periode = r.periode;
      if (mi) mi.value = String(r.minute);
      if (ps) ps.value = String(r.periode);
    });
    if (mi) mi.addEventListener('input', function () {
      SuiviSaisie.tvideo = null;                 // v3.81 — minute tapée : plus de temps VEO
      if (tv) tv.value = '';
      var v = parseInt(mi.value, 10);
      SuiviSaisie.minute = (v >= 0 && v <= 200) ? v : null;
      SuiviSaisie.periode = null;  // la période suit la minute tant qu'on ne la force pas
      if (ps && SuiviSaisie.minute !== null) ps.value = String(_periodeDeMinute(SuiviSaisie.minute));
    });
    if (ps) ps.addEventListener('change', function () {
      var v = parseInt(ps.value, 10);
      SuiviSaisie.periode = (v > 0) ? v : null;
    });
  }

  // ── Règlement des exclusions (T6) + catégorie du match (T11) ──
  var SuiviRegl = {
    data: null, categories: null, charge: false, enCours: false, _cb: [],
    charger: function (cb) {
      if (this.charge) { if (cb) cb(); return; }
      if (cb) this._cb.push(cb);
      if (this.enCours) return;
      this.enCours = true;
      var self = this;
      var pRegl = fetch('data/reglement-exclusions.json', { cache: 'no-store' })
        .then(function (r) { return r.ok ? r.json() : null; })
        .catch(function () { return null; });
      var pCat = (window.SupabaseHub && typeof SupabaseHub.getCategories === 'function')
        ? Promise.resolve().then(function () { return SupabaseHub.getCategories(); }).catch(function () { return null; })
        : Promise.resolve(null);
      Promise.all([pRegl, pCat]).then(function (res) {
        self.data = res[0]; self.categories = Array.isArray(res[1]) ? res[1] : null;
        self.charge = true; self.enCours = false;
        var q = self._cb; self._cb = [];
        for (var i = 0; i < q.length; i++) { try { q[i](); } catch (e) {} }
      });
    },
    // Code de la catégorie du match (categories.code), null si non résolu.
    code: function () {
      var id = _categorieCourante();
      if (!id || !this.categories) return null;
      for (var i = 0; i < this.categories.length; i++) {
        if (this.categories[i] && this.categories[i].id === id) return this.categories[i].code || null;
      }
      return null;
    },
    regle: function () {
      var c = this.code();
      return (c && this.data && this.data.categories && this.data.categories[c]) || null;
    },
    // Durée (min) d'exclusion temporaire pour un blanc / jaune ; null = non paramétré.
    duree: function (obsId) {
      var r = this.regle();
      if (!r) return null;
      var v = (obsId === 'obs-A-blanc') ? r.duree_blanc_min : r.duree_jaune_min;
      return (typeof v === 'number' && v > 0) ? v : null;
    }
  };

  // Ordre de jeu d'une ligne : période → minute → horodatage (T4).
  // v3.91 (SUIVI-THEO D2-A) — chronologie (annulées incluses) avec, sur
  // chaque ligne, joueurs_associes (C18-b) ; [] si service indisponible.
  function _lireChronologie(evtId) {
    var hub = window.SupabaseHub;
    var pL = Promise.resolve(hub.getChronologieRencontreCoach(evtId, true));
    var pA = (typeof hub.listerJoueursAssocies === 'function')
      ? Promise.resolve(hub.listerJoueursAssocies(evtId)).catch(function () { return null; })
      : Promise.resolve(null);
    return Promise.all([pL, pA]).then(function (r) {
      var arr = Array.isArray(r[0]) ? r[0] : [];
      var m = (r[1] && r[1].ok && r[1].data && typeof r[1].data.get === 'function') ? r[1].data : null;
      arr.forEach(function (l) {
        if (l && !Array.isArray(l.joueurs_associes)) l.joueurs_associes = (m && m.get(l.id)) || [];
      });
      return arr;
    });
  }
  // Tous les joueurs d'une ligne (principal puis associés).
  function _joueursDeLigne(l) {
    var out = [];
    if (l && l.joueur_uuid) out.push(l.joueur_uuid);
    ((l && l.joueurs_associes) || []).forEach(function (u) { if (u && out.indexOf(u) < 0) out.push(u); });
    return out;
  }

  // v3.89 (SUIVI-THEO D1-A) — ordre du déroulé : par période, temps VEO
  // (saisi : timecode_video ; sinon repère VEO rapproché si evtId fourni) ;
  // une ligne sans temps VEO est fusionnée à sa minute (placée avant la
  // première ligne datée de la même période dont la minute est supérieure).
  function _ordreFilVeo(lignes, evtId) {
    var dates = [], sans = [];
    (lignes || []).forEach(function (l) {
      var t = _intervalVersSec(l && l.timecode_video);
      if (t === null && evtId && l) t = _veoTempsLigne(evtId, l.id);
      if (t === null) sans.push(l); else dates.push({ l: l, t: t });
    });
    if (!dates.length) return sans.sort(_ordreChrono);
    dates.sort(function (a, b) {
      var pa = a.l.periode || 1, pb = b.l.periode || 1;
      if (pa !== pb) return pa - pb;
      return (a.t - b.t) || _ordreChrono(a.l, b.l);
    });
    sans.sort(_ordreChrono);
    function minute(l) { return (l.minute_match != null) ? l.minute_match : -1; }
    // u (sans temps) passe avant d (daté) ?
    function avant(u, d) {
      var pu = u.periode || 1, pd = d.periode || 1;
      if (pu !== pd) return pu < pd;
      return minute(u) < minute(d);
    }
    var out = [], i = 0, j = 0;
    while (i < sans.length || j < dates.length) {
      if (j >= dates.length || (i < sans.length && avant(sans[i], dates[j].l))) out.push(sans[i++]);
      else out.push(dates[j++].l);
    }
    return out;
  }

  function _ordreChrono(a, b) {
    var pa = a.periode || 1, pb = b.periode || 1;
    if (pa !== pb) return pa - pb;
    var ma = (a.minute_match != null) ? a.minute_match : -1;
    var mb = (b.minute_match != null) ? b.minute_match : -1;
    if (ma !== mb) return ma - mb;
    return new Date(a.horodatage).getTime() - new Date(b.horodatage).getTime();
  }

  function _nomDansEffectif(uuid) {
    if (!uuid) return '';
    var eff = _effectifPourSaisie();
    for (var i = 0; i < eff.length; i++) if (eff[i].uuid === uuid) return _nomJoueur(eff[i]);
    return '';
  }

  // L3b/c — ouvre la liste d'attribution dans #suivi-palette pour une
  // action « Nous » à 1 joueur ; au tap, enregistre puis revient à la palette.
  // opts.estBlessure : passe le flag (mouvement blessure).
  // v3.72 : minute via _minuteSaisie (chrono ou manuelle) ; opts.surJoueur
  // (uuid, ms) remplace l'enregistrement par défaut (discipline, T6).
  function _ouvrirAttribution(evtId, perCourante, obs, opts) {
    opts = opts || {};
    var pal = document.getElementById('suivi-palette');
    if (!pal) return;
    var effectif = _effectifPourSaisie();
    var html = '<div class="suivi-attrib">';
    html += '<div class="suivi-attrib__title">' + (obs.icone || '') + ' ' + escapeHtml(obs.libelle_court) + ' — qui ?</div>';
    if (!effectif.length) {
      html += '<div class="view-suivi__hint">Aucun joueur dans la compo.</div>';
    } else {
      html += '<div class="suivi-attrib__list">';
      effectif.forEach(function (jo) {
        html +=
          '<button type="button" class="suivi-attrib__joueur" data-uuid="' + escapeHtml(jo.uuid || '') + '">' +
            '<span class="suivi-attrib__nom">' + escapeHtml(_nomJoueur(jo)) + '</span>' +
            '<span class="suivi-attrib__num">' + escapeHtml(String(jo.num || '?')) + '</span>' +
          '</button>';
      });
      html += '</div>';
    }
    // v3.76 — opts.sansJoueur : fait d'équipe possible (ex. faute non attribuée).
    if (opts.sansJoueur) {
      html += '<button type="button" class="suivi-chrono__btn suivi-attrib__joueur" data-uuid="" style="margin:8px 8px 0 0">— Équipe (sans joueur) —</button>';
    }
    html += '<button type="button" class="suivi-chrono__btn" id="attrib-annuler">↩ Retour</button>';
    html += '</div>';
    pal.innerHTML = html;

    var annul = document.getElementById('attrib-annuler');
    if (annul) annul.addEventListener('click', function () { (opts.surRetour || function () { _peindrePalette(evtId, perCourante); })(); });

    pal.querySelectorAll('.suivi-attrib__joueur').forEach(function (b) {
      b.addEventListener('click', function () {
        var uuid = b.getAttribute('data-uuid') || null;
        var ms = _minuteSaisie();
        if (!ms) return;
        if (typeof opts.surJoueur === 'function') { opts.surJoueur(uuid, ms); return; }
        var payload = {
          observableId: obs.uuid,
          categorieObs: (obs._categorieObs === 'B') ? 'B' : 'A',
          valeurPoints: (typeof obs.points === 'number' ? obs.points : 0),
          equipeConcernee: 'notre',
          joueurUuid: uuid,
          minuteMatch: ms.minute,
          periode: ms.periode
        };
        if (opts.estBlessure) payload.estBlessure = true;
        _saisirObservable(evtId, payload, function () {
          (opts.apresSaisie || function () { _peindrePalette(evtId, perCourante); })();   // v3.76
        });
      });
    });
  }

  // v3.72 (T6) — discipline : attribution, 2ᵉ jaune → rouge proposé, puis
  // minute de retour proposée pour un blanc / jaune.
  function _aDejaJaune(uuid) {
    return (SuiviChrono.lignes || []).some(function (l) {
      return l && l.annule !== true && l.observable_id === 'obs-A-jaune' &&
             l.equipe_concernee !== 'adverse' && l.joueur_uuid === uuid;
    });
  }

  function _saisirDiscipline(evtId, perCourante, obs, catA) {
    _ouvrirAttribution(evtId, perCourante, obs, {
      surJoueur: function (uuid, ms) {
        var o = obs;
        if (obs.uuid === 'obs-A-jaune' && uuid && _aDejaJaune(uuid)) {
          var r = SuiviRegl.regle();
          var rouge = (Array.isArray(catA.discipline) ? catA.discipline : [])
            .filter(function (x) { return x && x.uuid === 'obs-A-rouge'; })[0];
          if (rouge && (!r || r.deux_jaunes_rouge !== false) &&
              window.confirm('Ce joueur a déjà un carton jaune dans ce match.\n\n' +
                             'OK = enregistrer un CARTON ROUGE (exclusion définitive)\n' +
                             'Annuler = garder un 2ᵉ jaune')) {
            o = rouge;
          }
        }
        _saisirObservable(evtId, {
          observableId: o.uuid,
          categorieObs: 'A',
          valeurPoints: 0,
          equipeConcernee: 'notre',
          joueurUuid: uuid,
          minuteMatch: ms.minute,
          periode: ms.periode
        }, function () {
          if (uuid && (o.uuid === 'obs-A-blanc' || o.uuid === 'obs-A-jaune')) {
            _ouvrirRetour(evtId, perCourante, o, uuid, ms);
          } else {
            _peindrePalette(evtId, perCourante);
          }
        });
      }
    });
  }

  // Formulaire « retour en jeu » : minute proposée = sanction + durée du
  // règlement de la catégorie ; modifiable ; « Plus tard » possible (le
  // retour reste saisissable depuis Discipline → Retour d'exclusion).
  function _ouvrirRetour(evtId, perCourante, obsCarton, uuid, ms) {
    var pal = document.getElementById('suivi-palette');
    if (!pal) return;
    if (!SuiviRegl.charge) {
      SuiviRegl.charger(function () { _ouvrirRetour(evtId, perCourante, obsCarton, uuid, ms); });
      return;
    }
    var duree = SuiviRegl.duree(obsCarton.uuid);
    var code = SuiviRegl.code();
    var proposee = (duree !== null) ? (ms.minute + duree) : null;
    var nom = _nomDansEffectif(uuid) || 'Le joueur';
    var html = '<div class="suivi-attrib">';
    html += '<div class="suivi-attrib__title">↩ Retour en jeu — ' + escapeHtml(nom) + '</div>';
    html += '<div class="view-suivi__hint" style="text-align:left">' +
      escapeHtml((obsCarton.libelle_court || 'Carton') + ' à ' + ms.minute + '\'. ') +
      (duree !== null
        ? escapeHtml('Exclusion de ' + duree + ' min minimum (règlement ' + (code || '?') + ', arrêts de jeu en plus) : vérifie la minute sur la vidéo.')
        : escapeHtml('Durée non paramétrée pour la catégorie ' + (code || 'du match') + ' : indique la minute de retour.')) +
      '</div>';
    html += '<div class="suivi-chrono__config" style="max-width:none">';
    html += '<div class="suivi-chrono__config-row"><label for="retour-minute">Minute de retour</label>' +
            '<input id="retour-minute" type="number" min="0" max="200" value="' + (proposee !== null ? proposee : '') + '"></div>';
    html += '<div class="suivi-chrono__config-row"><label for="retour-periode">Période</label>' +
            '<select id="retour-periode" style="' + _STYLE_SELECT + '">' +
            _optionsPeriodes(proposee !== null ? _periodeDeMinute(proposee) : ms.periode) + '</select></div>';
    html += '</div>';
    html += '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">' +
            '<button type="button" class="suivi-chrono__btn suivi-chrono__btn--primary" id="retour-ok">Enregistrer le retour</button>' +
            '<button type="button" class="suivi-chrono__btn" id="retour-plus-tard">Plus tard</button></div>';
    html += '</div>';
    pal.innerHTML = html;

    var inp = document.getElementById('retour-minute');
    var sel = document.getElementById('retour-periode');
    if (inp && sel) inp.addEventListener('input', function () {
      var v = parseInt(inp.value, 10);
      if (v >= 0) sel.value = String(_periodeDeMinute(v));
    });
    var plusTard = document.getElementById('retour-plus-tard');
    if (plusTard) plusTard.addEventListener('click', function () { _peindrePalette(evtId, perCourante); });
    var ok = document.getElementById('retour-ok');
    if (ok) ok.addEventListener('click', function () {
      var v = parseInt(inp && inp.value, 10);
      if (!(v >= 0)) { window.alert('Indique la minute de retour.'); return; }
      _saisirObservable(evtId, {
        observableId: 'obs-A-retour-exclusion',
        categorieObs: 'A',
        valeurPoints: 0,
        equipeConcernee: 'notre',
        joueurUuid: uuid,
        minuteMatch: v,
        periode: parseInt(sel && sel.value, 10) || _periodeDeMinute(v)
      }, function () { _peindrePalette(evtId, perCourante); });
    });
  }

  // L3c — substitution : double sélection « Qui sort ? » → « Qui entre ? ».
  // joueur_uuid = sortant, joueur_uuid_entrant = entrant (cf. C12-m).
  // #3 — reconstitue l'état du terrain à l'instant T à partir de l'effectif
  // (titulaires sur le terrain, remplaçants au banc) et des SUBSTITUTIONS
  // non annulées (ordre chrono). Retourne { surTerrain:Set, auBanc:Set } d'uuid.
  // Version simple : ne tient compte que des substitutions (pas blessures/cartons).
  // v3.72 : ordre de JEU (période → minute), et `jusqua` {minute, periode}
  // optionnel = état du terrain à cet instant (saisie d'un oubli en différé).
  function _etatTerrain(jusqua) {
    var surTerrain = {}, auBanc = {};
    (State.compoJoueurs || []).forEach(function (cj) {
      if (cj.role === 'titulaire') surTerrain[cj.joueur_id] = true;
      else if (cj.role === 'remplacant') auBanc[cj.joueur_id] = true;
    });
    // Substitutions dans l'ordre de jeu croissant.
    var subs = (SuiviChrono.lignes || [])
      .filter(function (l) { return l && l.observable_id === 'obs-A-substitution' && l.annule !== true; })
      .filter(function (l) {
        if (!jusqua) return true;
        var p = l.periode || 1;
        if (p !== jusqua.periode) return p < jusqua.periode;
        return (l.minute_match != null ? l.minute_match : 0) <= jusqua.minute;
      })
      .slice()
      .sort(_ordreChrono);
    subs.forEach(function (l) {
      var sortant = l.joueur_uuid, entrant = l.joueur_uuid_entrant;
      if (sortant) { delete surTerrain[sortant]; auBanc[sortant] = true; }
      if (entrant) { delete auBanc[entrant]; surTerrain[entrant] = true; }
    });
    return { surTerrain: surTerrain, auBanc: auBanc };
  }

  function _ouvrirSubstitution(evtId, perCourante, obs) {
    var pal = document.getElementById('suivi-palette');
    if (!pal) return;
    // v3.72 : minute fixée À L'OUVERTURE (le terrain affiché est celui de cet
    // instant — utile pour un remplacement oublié saisi en différé).
    var ms = _minuteSaisie();
    if (!ms) return;
    var effectif = _effectifPourSaisie();
    var etat = _etatTerrain(_modeSaisie() === 'manuel' ? ms : null);
    var sortants = effectif.filter(function (jo) { return etat.surTerrain[jo.uuid]; });
    var entrants = effectif.filter(function (jo) { return etat.auBanc[jo.uuid]; });

    function rendreEtape(titre, liste, vide, onPick) {
      var html = '<div class="suivi-attrib">';
      html += '<div class="suivi-attrib__title">' + (obs.icone || '') + ' ' + titre + ' (' + ms.minute + '\')</div>';
      if (!liste.length) {
        html += '<div class="view-suivi__hint">' + vide + '</div>';
      } else {
        html += '<div class="suivi-attrib__list">';
        liste.forEach(function (jo) {
          html +=
            '<button type="button" class="suivi-attrib__joueur" data-uuid="' + escapeHtml(jo.uuid || '') + '">' +
              '<span class="suivi-attrib__nom">' + escapeHtml(_nomJoueur(jo)) + '</span>' +
              '<span class="suivi-attrib__num">' + escapeHtml(String(jo.num || '?')) + '</span>' +
            '</button>';
        });
        html += '</div>';
      }
      html += '<button type="button" class="suivi-chrono__btn" id="attrib-annuler">↩ Retour</button>';
      html += '</div>';
      pal.innerHTML = html;
      var annul = document.getElementById('attrib-annuler');
      if (annul) annul.addEventListener('click', function () { _peindrePalette(evtId, perCourante); });
      pal.querySelectorAll('.suivi-attrib__joueur').forEach(function (b) {
        b.addEventListener('click', function () { onPick(b.getAttribute('data-uuid') || null); });
      });
    }

    // Étape 1 : qui sort ? (joueurs sur le terrain)
    rendreEtape('Substitution — qui SORT ?', sortants, 'Aucun joueur sur le terrain.', function (sortant) {
      // Étape 2 : qui entre ? (joueurs au banc)
      rendreEtape('Substitution — qui ENTRE ?', entrants, 'Aucun joueur disponible au banc.', function (entrant) {
        _saisirObservable(evtId, {
          observableId: obs.uuid,
          categorieObs: 'A',
          valeurPoints: 0,
          equipeConcernee: 'notre',
          joueurUuid: sortant,
          joueurUuidEntrant: entrant,
          minuteMatch: ms.minute,
          periode: ms.periode
        }, function () { _peindrePalette(evtId, perCourante); });
      });
    });
  }

  // L3a — Palette de saisie Cat A, rendue sous le chrono dans #suivi-palette.
  // v3.72 : barre « Saisie » (T1) en tête, tentatives ratées (T5), discipline
  // avec retour d'exclusion (T6), section Conquête (T7 ; repli legacy « Jeu
  // collectif » si le référentiel n'a pas la famille).
  function _peindrePalette(evtId, perCourante) {
    var pal = document.getElementById('suivi-palette');
    if (!pal) return;
    // non bloquant : prêt pour le retour d'exclusion. v3.80 — une fois la
    // catégorie connue, retire le bloc Jeu au pied en école de rugby (J6-A).
    // (Rappel unique au premier chargement seulement : déjà chargé, le rendu
    // ci-dessous lit directement la catégorie — pas de boucle de re-rendu.)
    if (SuiviRegl.charge) SuiviRegl.charger();
    else SuiviRegl.charger(function () {
      if (_estEcoleDeRugby() && document.querySelector('#suivi-palette [data-pied-ctx]')) _peindrePalette(evtId, perCourante);
    });
    SuiviFautes.charger();  // v3.76 — non bloquant : pioche des fautes
    SuiviMarq.charger();    // v3.90 — non bloquant : ajouts d'actions marquantes
    SuiviObs.charger(function (catA) {
      if (SuiviChrono.evtId !== evtId) return;
      if (!catA || !Array.isArray(catA.score)) {
        pal.innerHTML = _barreModeHTML() + '<div class="view-suivi__hint">Palette indisponible (référentiel non chargé).</div>';
        _bindBarreMode(evtId, perCourante);
        return;
      }
      var rates = Array.isArray(catA.score_rate) ? catA.score_rate : [];
      var html = _barreModeHTML();
      html += '<div class="suivi-palette">';
      html += '<div class="suivi-palette__title">Score</div>';
      html += '<div class="suivi-palette__grid">';
      catA.score.forEach(function (obs, idx) {
        html +=
          '<div class="suivi-palette__action suivi-palette__action--score">' +
            '<button type="button" class="suivi-palette__btn suivi-palette__btn--nous" data-fam="score" data-idx="' + idx + '">Nous</button>' +
            '<span class="suivi-palette__lbl suivi-palette__lbl--center">' + (obs.icone || '') + ' ' + escapeHtml(obs.libelle_court) + ' <em>+' + obs.points + '</em></span>' +
            '<button type="button" class="suivi-palette__btn suivi-palette__btn--adv" data-obs="' + escapeHtml(obs.uuid) + '" data-pts="' + obs.points + '">Adverse</button>' +
          '</div>';
      });
      html += '</div>'; // fin grid score
      // T5 — tentatives ratées (0 point), Nous = buteur.
      if (rates.length) {
        html += '<div class="suivi-palette__title suivi-palette__title--sep">Tentatives ratées</div>';
        html += '<div class="suivi-palette__grid">';
        rates.forEach(function (obs, idx) {
          html +=
            '<div class="suivi-palette__action suivi-palette__action--score">' +
              '<button type="button" class="suivi-palette__btn suivi-palette__btn--nous" data-fam="score_rate" data-idx="' + idx + '">Nous</button>' +
              '<span class="suivi-palette__lbl suivi-palette__lbl--center">' + (obs.icone || '') + ' ' + escapeHtml(obs.libelle_court) + '</span>' +
              '<button type="button" class="suivi-palette__btn suivi-palette__btn--adv" data-obs="' + escapeHtml(obs.uuid) + '" data-pts="0">Adverse</button>' +
            '</div>';
        });
        html += '</div>';
      }
      // L3c — section Mouvement (substitution, blessure) côté nous.
      var mvt = Array.isArray(catA.mouvement) ? catA.mouvement : [];
      if (mvt.length) {
        html += '<div class="suivi-palette__title suivi-palette__title--sep">Mouvement</div>';
        html += '<div class="suivi-palette__grid">';
        mvt.forEach(function (obs, idx) {
          html +=
            '<div class="suivi-palette__action">' +
              '<span class="suivi-palette__lbl">' + (obs.icone || '') + ' ' + escapeHtml(obs.libelle_court) + '</span>' +
              '<div class="suivi-palette__btns">' +
                '<button type="button" class="suivi-palette__btn suivi-palette__btn--mvt" data-midx="' + idx + '">Saisir</button>' +
              '</div>' +
            '</div>';
        });
        html += '</div>';
      }
      // L3d / v3.72 — Discipline (cartons dont blanc, avertissement) +
      // « Retour d'exclusion » (famille technique) : attribution joueur.
      var disc = (Array.isArray(catA.discipline) ? catA.discipline : [])
        .concat(Array.isArray(catA.technique) ? catA.technique : []);
      if (disc.length) {
        html += '<div class="suivi-palette__title suivi-palette__title--sep">Discipline</div>';
        html += '<div class="suivi-palette__grid">';
        // v3.76 — Faute (pioche de la catégorie), Nous ou Adverse.
        html += '<div class="suivi-palette__action">' +
                  '<span class="suivi-palette__lbl">🚩 Faute</span>' +
                  '<div class="suivi-palette__btns">' +
                    '<button type="button" class="suivi-palette__btn suivi-palette__btn--disc" id="pal-faute">Saisir…</button>' +
                  '</div>' +
                '</div>';
        // v3.77 — En-avant / passe en avant (comptés à part des fautes).
        if (Array.isArray(catA.faute_technique) && catA.faute_technique.length) {
          html += '<div class="suivi-palette__action">' +
                    '<span class="suivi-palette__lbl">✋ En-avant / passe en avant</span>' +
                    '<div class="suivi-palette__btns">' +
                      '<button type="button" class="suivi-palette__btn suivi-palette__btn--disc" id="pal-ftech">Saisir…</button>' +
                    '</div>' +
                  '</div>';
        }
        disc.forEach(function (obs, idx) {
          html +=
            '<div class="suivi-palette__action">' +
              '<span class="suivi-palette__lbl">' + (obs.icone || '') + ' ' + escapeHtml(obs.libelle_court) + '</span>' +
              '<div class="suivi-palette__btns">' +
                '<button type="button" class="suivi-palette__btn suivi-palette__btn--disc" data-didx="' + idx + '">Joueur…</button>' +
              '</div>' +
            '</div>';
        });
        html += '</div>';
      }
      // T7 — Conquête : qui lance / introduit, puis l'issue (1 tap = 1 ligne).
      var cq = (catA.conquete && typeof catA.conquete === 'object') ? catA.conquete : null;
      var jc = Array.isArray(catA.jeu_collectif) ? catA.jeu_collectif : [];
      if (cq) {
        var campN = (SuiviSaisie.campConquete !== 'adverse');
        var actif = 'background:#1d9e75;border-color:#1d9e75;color:#fff';
        html += '<div class="suivi-palette__title suivi-palette__title--sep">Conquête</div>';
        html += '<div class="suivi-palette__action">' +
                  '<span class="suivi-palette__lbl">Lancer / introduction</span>' +
                  '<div class="suivi-palette__btns">' +
                    '<button type="button" class="suivi-palette__btn suivi-palette__btn--nous" data-cq-camp="notre" aria-pressed="' + campN + '"' + (campN ? ' style="' + actif + '"' : '') + '>Nous</button>' +
                    '<button type="button" class="suivi-palette__btn suivi-palette__btn--adv" data-cq-camp="adverse" aria-pressed="' + (!campN) + '"' + (!campN ? ' style="' + actif + '"' : '') + '>Adversaire</button>' +
                  '</div>' +
                '</div>';
        [['touche', 'Touche'], ['melee', 'Mêlée']].forEach(function (ph) {
          var liste = Array.isArray(cq[ph[0]]) ? cq[ph[0]] : [];
          if (!liste.length) return;
          html += '<div class="suivi-palette__lbl" style="margin-top:12px;font-weight:600">' + ph[1] +
                  (campN ? ' — notre lancer' : ' — lancer adverse').replace('lancer', ph[0] === 'melee' ? 'introduction' : 'lancer') + '</div>';
          html += '<div class="suivi-obsb__grid">';
          liste.forEach(function (o) {
            html += '<button type="button" class="suivi-obsb__btn" data-cq="' + escapeHtml(o.uuid) + '">' + escapeHtml(o.libelle_court) + '</button>';
          });
          html += '</div>';
        });
        // T10 — remarque générale sur la conquête (stockée dans le rapport).
        html += '<div style="margin-top:12px"><button type="button" class="suivi-chrono__btn" id="cq-remarque">📝 Remarque générale conquête' +
                (SuiviFroid.estPour(evtId) && SuiviFroid.remarqueConquete ? ' ✓' : '') + '</button></div>';
      } else if (jc.length) {
        // Repli legacy (référentiel v1.1) : section « Jeu collectif » historique.
        html += '<div class="suivi-palette__title suivi-palette__title--sep">Jeu collectif</div>';
        html += '<div class="suivi-palette__grid">';
        jc.forEach(function (obs, idx) {
          html +=
            '<div class="suivi-palette__action">' +
              '<span class="suivi-palette__lbl">' + escapeHtml(obs.libelle_court) + '</span>' +
              '<div class="suivi-palette__btns">' +
                '<button type="button" class="suivi-palette__btn suivi-palette__btn--jc" data-jidx="' + idx + '">Saisir</button>' +
              '</div>' +
            '</div>';
        });
        html += '</div>';
      }
      // v3.90 — Actions marquantes (nous, joueur obligatoire).
      if (Array.isArray(catA.actions_marquantes) && catA.actions_marquantes.length) {
        html += '<div class="suivi-palette__title suivi-palette__title--sep">⭐ Actions marquantes</div>';
        html += '<div class="suivi-palette__action">' +
                  '<span class="suivi-palette__lbl">Grattage, plaquage offensif, franchissement…</span>' +
                  '<div class="suivi-palette__btns">' +
                    '<button type="button" class="suivi-palette__btn suivi-palette__btn--nous" id="pal-marq">Saisir…</button>' +
                  '</div>' +
                '</div>';
      }
      // v3.80 — Jeu au pied : botteur (Nous / Adversaire), puis contexte →
      // écran des issues. Masqué en école de rugby (J6-A).
      var ctxPied = _contextesPied();
      if (ctxPied.length && !_estEcoleDeRugby()) {
        var campP = (SuiviSaisie.campPied !== 'adverse');
        var actifP = 'background:#1d9e75;border-color:#1d9e75;color:#fff';
        html += '<div class="suivi-palette__title suivi-palette__title--sep">🦶 Jeu au pied</div>';
        html += '<div class="suivi-palette__action">' +
                  '<span class="suivi-palette__lbl">Botteur</span>' +
                  '<div class="suivi-palette__btns">' +
                    '<button type="button" class="suivi-palette__btn suivi-palette__btn--nous" data-pied-camp="notre"' + (campP ? ' style="' + actifP + '"' : '') + '>Nous</button>' +
                    '<button type="button" class="suivi-palette__btn suivi-palette__btn--adv" data-pied-camp="adverse"' + (!campP ? ' style="' + actifP + '"' : '') + '>Adversaire</button>' +
                  '</div>' +
                '</div>';
        html += '<div class="suivi-obsb__grid" style="margin-top:8px">';
        ctxPied.forEach(function (c) {
          html += '<button type="button" class="suivi-obsb__btn" data-pied-ctx="' + escapeHtml(c.code) + '">' +
                  escapeHtml((c.icone ? c.icone + ' ' : '') + c.libelle) + '</button>';
        });
        html += '</div>';
        html += '<div style="margin-top:12px"><button type="button" class="suivi-chrono__btn" id="pied-remarque">📝 Remarque générale jeu au pied' +
                (SuiviFroid.estPour(evtId) && SuiviFroid.remarquePied ? ' ✓' : '') + '</button></div>';
      }
      // v3.73 (T9) — Observations « à froid » : rendues de façon asynchrone
      // dans cet hôte (liste par catégorie + notes du match), sans bloquer
      // la palette. Repli legacy (Cat B du référentiel) si la liste n'est
      // pas disponible.
      html += '<div id="suivi-froid-host"></div>';
      html += '</div>'; // fin suivi-palette
      pal.innerHTML = html;
      _bindBarreMode(evtId, perCourante);

      // L3b — boutons « Nous » (score et ratées) : attribution nominative.
      pal.querySelectorAll('.suivi-palette__btn--nous[data-idx]').forEach(function (b) {
        b.addEventListener('click', function () {
          var idx = parseInt(b.getAttribute('data-idx'), 10);
          var arr = (b.getAttribute('data-fam') === 'score_rate') ? rates : catA.score;
          var obs = arr[idx];
          if (obs) _ouvrirAttribution(evtId, perCourante, obs);
        });
      });
      // L3a — boutons « Adverse » (score et ratées) : sans attribution.
      pal.querySelectorAll('.suivi-palette__btn--adv[data-obs]').forEach(function (b) {
        b.addEventListener('click', function () {
          var obsId = b.getAttribute('data-obs');
          var pts = parseInt(b.getAttribute('data-pts'), 10) || 0;
          var ms = _minuteSaisie();
          if (!ms) return;
          _saisirObservable(evtId, {
            observableId: obsId,
            categorieObs: 'A',
            valeurPoints: pts,
            equipeConcernee: 'adverse',
            minuteMatch: ms.minute,
            periode: ms.periode
          });
        });
      });
      // L3c — boutons « Mouvement » : substitution (double choix) ou blessure.
      pal.querySelectorAll('.suivi-palette__btn--mvt').forEach(function (b) {
        b.addEventListener('click', function () {
          var idx = parseInt(b.getAttribute('data-midx'), 10);
          var obs = mvt[idx];
          if (!obs) return;
          if (obs.uuid === 'obs-A-substitution') {
            _ouvrirSubstitution(evtId, perCourante, obs);
          } else {
            // Blessure (et tout mouvement à 1 joueur) : attribution simple.
            _ouvrirAttribution(evtId, perCourante, obs, { estBlessure: (obs.uuid === 'obs-A-blessure') });
          }
        });
      });
      // L3d / v3.72 — Discipline : cartons (T6) ; retour d'exclusion et
      // avertissement = attribution simple.
      pal.querySelectorAll('.suivi-palette__btn--disc').forEach(function (b) {
        b.addEventListener('click', function () {
          var idx = parseInt(b.getAttribute('data-didx'), 10);
          var obs = disc[idx];
          if (!obs) return;
          if (obs.uuid === 'obs-A-jaune' || obs.uuid === 'obs-A-blanc') _saisirDiscipline(evtId, perCourante, obs, catA);
          else _ouvrirAttribution(evtId, perCourante, obs);
        });
      });
      // T7 — Conquête : choix du lanceur (re-rendu) puis issue (1 tap).
      pal.querySelectorAll('[data-cq-camp]').forEach(function (b) {
        b.addEventListener('click', function () {
          SuiviSaisie.campConquete = (b.getAttribute('data-cq-camp') === 'adverse') ? 'adverse' : 'notre';
          _peindrePalette(evtId, perCourante);
        });
      });
      pal.querySelectorAll('[data-cq]').forEach(function (b) {
        b.addEventListener('click', function () {
          var ms = _minuteSaisie();
          if (!ms) return;
          _saisirObservable(evtId, {
            observableId: b.getAttribute('data-cq'),
            categorieObs: 'A',
            valeurPoints: 0,
            equipeConcernee: (SuiviSaisie.campConquete === 'adverse') ? 'adverse' : 'notre',
            minuteMatch: ms.minute,
            periode: ms.periode
          });
        });
      });
      // Repli legacy — boutons « Jeu collectif » : fait d'équipe, 1 clic.
      pal.querySelectorAll('.suivi-palette__btn--jc').forEach(function (b) {
        b.addEventListener('click', function () {
          var idx = parseInt(b.getAttribute('data-jidx'), 10);
          var obs = jc[idx];
          if (!obs) return;
          var ms = _minuteSaisie();
          if (!ms) return;
          _saisirObservable(evtId, {
            observableId: obs.uuid,
            categorieObs: 'A',
            valeurPoints: 0,
            equipeConcernee: 'notre',
            minuteMatch: ms.minute,
            periode: ms.periode
          });
        });
      });
      // v3.76 — Faute.
      var bFaute = document.getElementById('pal-faute');
      if (bFaute) bFaute.addEventListener('click', function () { _ouvrirFaute(evtId, perCourante); });
      // v3.90 — Actions marquantes.
      var bMarq = document.getElementById('pal-marq');
      if (bMarq) bMarq.addEventListener('click', function () { _ouvrirMarq(evtId, perCourante); });
      // v3.77 — En-avant / passe en avant.
      var bFtech = document.getElementById('pal-ftech');
      if (bFtech) bFtech.addEventListener('click', function () { _ouvrirFauteTech(evtId, perCourante); });
      // v3.80 — Jeu au pied : botteur (re-rendu), contexte → issues, remarque.
      pal.querySelectorAll('[data-pied-camp]').forEach(function (b) {
        b.addEventListener('click', function () {
          SuiviSaisie.campPied = (b.getAttribute('data-pied-camp') === 'adverse') ? 'adverse' : 'notre';
          _peindrePalette(evtId, perCourante);
        });
      });
      pal.querySelectorAll('[data-pied-ctx]').forEach(function (b) {
        b.addEventListener('click', function () { _ouvrirPied(evtId, perCourante, b.getAttribute('data-pied-ctx')); });
      });
      var remPied = document.getElementById('pied-remarque');
      if (remPied) remPied.addEventListener('click', function () { _ouvrirRemarquePied(evtId, perCourante); });
      // T10 — remarque générale Conquête (note du match).
      var remBtn = document.getElementById('cq-remarque');
      if (remBtn) remBtn.addEventListener('click', function () { _ouvrirRemarqueConquete(evtId, perCourante); });
      // T9 — observations « à froid » (asynchrone).
      _peindreFroid(evtId, perCourante);
    });
  }

  // ════════════════════════════════════════════════════════════
  // v3.73 — SUIVI-VEO lot L3. Observations « à froid » (T9) et remarque
  // générale Conquête (T10).
  //   • LISTE : table observables_froid par catégorie (C14-a, D1-A), lue
  //     via listerObservablesFroid ; éditable ici (« ⚙ Gérer la liste »),
  //     droits portés par la RPC (admin | bureau | catégorie écrivable).
  //   • NOTES : rapports.donnees du MATCH (D2-A, zéro DDL) :
  //       { notes_froid: { <id observable>: texte }, remarque_conquete: texte }
  //     Écriture = relire le rapport, fusionner, upsert en RENVOYANT le
  //     bilan courant (upsert_rapport_match écrase bilan, COALESCE donnees).
  //   • Repli : liste indisponible (RPC absente / catégorie non résolue)
  //     → anciens boutons Cat B du référentiel (attribution joueur).
  // ════════════════════════════════════════════════════════════
  var SuiviFroid = {
    evtId: null,
    catId: null,
    liste: null,          // observables actifs [{id, libelle, ordre, actif}] ; null = indisponible
    erreurListe: null,
    notes: {},            // { id: texte }
    remarqueConquete: '',
    remarquePied: '',     // v3.80 — remarque générale jeu au pied
    veo: null,            // v3.81 — { url, coups_envoi: [sec, …] } (rapports.donnees.veo)
    charge: false,
    estPour: function (evtId) { return this.charge && this.evtId === evtId; },
    // Charge (ou recharge) liste + notes pour le match.
    charger: function (evtId, cb, force) {
      var self = this;
      if (!force && this.estPour(evtId)) { if (cb) cb(); return; }
      this.evtId = evtId;
      this.catId = _categorieCourante();
      var hub = window.SupabaseHub;
      var pListe = (this.catId && hub && typeof hub.listerObservablesFroid === 'function')
        ? hub.listerObservablesFroid(this.catId, false).catch(function (e) { return { ok: false, error: String(e) }; })
        : Promise.resolve({ ok: false, error: this.catId ? 'client' : 'categorie' });
      var pRap = (hub && typeof hub.getRapportMatch === 'function')
        ? hub.getRapportMatch(evtId).catch(function () { return { ok: false }; })
        : Promise.resolve({ ok: false });
      Promise.all([pListe, pRap]).then(function (res) {
        if (self.evtId !== evtId) return;
        self.liste = (res[0] && res[0].ok) ? res[0].data : null;
        self.erreurListe = (res[0] && !res[0].ok) ? res[0].error : null;
        var d = (res[1] && res[1].ok && res[1].data && res[1].data.donnees) ? res[1].data.donnees : null;
        self.notes = (d && d.notes_froid && typeof d.notes_froid === 'object') ? Object.assign({}, d.notes_froid) : {};
        self.remarqueConquete = (d && typeof d.remarque_conquete === 'string') ? d.remarque_conquete : '';
        self.remarquePied = (d && typeof d.remarque_jeu_pied === 'string') ? d.remarque_jeu_pied : '';   // v3.80
        self.veo = (d && d.veo && typeof d.veo === 'object') ? d.veo : null;                               // v3.81
        self.charge = true;
        if (cb) cb();
      });
    }
  };

  // Enregistre une modification des notes du match dans rapports.donnees.
  // patch(donnees) modifie l'objet en place. onOk / onErr optionnels.
  function _enregistrerDonneesMatch(evtId, patch, onOk) {
    var hub = window.SupabaseHub;
    if (!hub || typeof hub.getRapportMatch !== 'function' || typeof hub.upsertRapportMatch !== 'function') {
      window.alert('Enregistrement indisponible (client non chargé).');
      return;
    }
    if (SuiviChrono.busy) return;
    SuiviChrono.busy = true;
    hub.getRapportMatch(evtId).then(function (res) {
      if (!res || !res.ok) throw new Error((res && res.error) || 'lecture du rapport impossible');
      var r = res.data || {};
      var donnees = (r.donnees && typeof r.donnees === 'object') ? JSON.parse(JSON.stringify(r.donnees)) : {};
      patch(donnees);
      var bilan = (typeof r.bilan === 'string') ? r.bilan : null;   // renvoyé tel quel (sinon écrasé)
      return hub.upsertRapportMatch(evtId, bilan, donnees);
    }).then(function (res2) {
      SuiviChrono.busy = false;
      if (!res2 || !res2.ok) {
        window.alert('Enregistrement impossible : ' + ((res2 && res2.error) || 'erreur inconnue'));
        return;
      }
      var d = (res2.data && res2.data.donnees) ? res2.data.donnees : null;
      if (d) {
        SuiviFroid.notes = (d.notes_froid && typeof d.notes_froid === 'object') ? Object.assign({}, d.notes_froid) : {};
        SuiviFroid.remarqueConquete = (typeof d.remarque_conquete === 'string') ? d.remarque_conquete : '';
        SuiviFroid.remarquePied = (typeof d.remarque_jeu_pied === 'string') ? d.remarque_jeu_pied : '';   // v3.80
        SuiviFroid.veo = (d.veo && typeof d.veo === 'object') ? d.veo : null;                               // v3.81
      }
      if (typeof onOk === 'function') onOk();
    }).catch(function (e) {
      SuiviChrono.busy = false;
      window.alert('Enregistrement impossible : ' + (e && e.message ? e.message : e));
    });
  }

  var _STYLE_TEXTAREA = 'width:100%;min-height:140px;box-sizing:border-box;padding:10px;border-radius:8px;' +
    'background:#14181c;color:#f6f3e8;border:1px solid #2a323a;font-size:14px;font-family:inherit;line-height:1.4';

  // Peint la section « Observations (à froid) » dans #suivi-froid-host.
  function _peindreFroid(evtId, perCourante) {
    var host = document.getElementById('suivi-froid-host');
    if (!host) return;
    if (!SuiviFroid.estPour(evtId)) {
      SuiviFroid.charger(evtId, function () { _peindreFroid(evtId, perCourante); });
      return;
    }
    var h = '<details class="suivi-obsb"' + (SuiviFroid.ouvert ? ' open' : '') + '>';
    h += '<summary class="suivi-obsb__summary">Observations (à froid)</summary>';
    if (Array.isArray(SuiviFroid.liste)) {
      if (!SuiviFroid.liste.length) {
        h += '<div class="view-suivi__hint" style="text-align:left">Aucun observable pour cette catégorie.</div>';
      }
      h += '<div class="suivi-obsb__grid">';
      SuiviFroid.liste.forEach(function (o) {
        var aNote = !!(SuiviFroid.notes[o.id] && String(SuiviFroid.notes[o.id]).trim());
        h += '<button type="button" class="suivi-obsb__btn" data-froid="' + escapeHtml(o.id) + '"' +
             (aNote ? ' style="border-color:#1d9e75"' : '') + '>' + (aNote ? '✓ ' : '') + escapeHtml(o.libelle) + '</button>';
      });
      h += '</div>';
      h += '<div style="margin-top:10px"><button type="button" class="suivi-chrono__btn" id="froid-gerer">⚙ Gérer la liste</button></div>';
    } else {
      // Repli legacy : Cat B du référentiel (attribution joueur).
      var obsB = SuiviObs.observablesB(SuiviChrono.nomNous);
      h += '<div class="view-suivi__hint" style="text-align:left">Liste par catégorie indisponible' +
           (SuiviFroid.erreurListe === 'categorie' ? ' (catégorie du match non résolue)' : '') +
           ' : anciens observables, à attribuer à un joueur.</div>';
      h += '<div class="suivi-obsb__grid">';
      obsB.forEach(function (o, idx) {
        h += '<button type="button" class="suivi-obsb__btn" data-bidx="' + idx + '">' + escapeHtml(o.libelle) + '</button>';
      });
      h += '</div>';
      host._obsB = obsB;
    }
    h += '</details>';
    host.innerHTML = h;

    var det = host.querySelector('details');
    if (det) det.addEventListener('toggle', function () { SuiviFroid.ouvert = det.open; });
    host.querySelectorAll('[data-froid]').forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-froid');
        var o = (SuiviFroid.liste || []).filter(function (x) { return x.id === id; })[0];
        if (o) _ouvrirNoteFroid(evtId, perCourante, o);
      });
    });
    var gerer = document.getElementById('froid-gerer');
    if (gerer) gerer.addEventListener('click', function () { _ouvrirGestionFroid(evtId, perCourante); });
    host.querySelectorAll('[data-bidx]').forEach(function (b) {
      b.addEventListener('click', function () {
        var o = (host._obsB || [])[parseInt(b.getAttribute('data-bidx'), 10)];
        if (!o) return;
        _ouvrirAttribution(evtId, perCourante, {
          uuid: _slugObsB(o.libelle), libelle_court: o.libelle, icone: '📝', points: 0, _categorieObs: 'B'
        });
      });
    });
  }

  // Formulaire de note générique (observable à froid ou remarque conquête).
  function _ouvrirFormNote(titre, valeur, onEnregistrer, onRetour) {
    var pal = document.getElementById('suivi-palette');
    if (!pal) return;
    var h = '<div class="suivi-attrib">';
    h += '<div class="suivi-attrib__title">📝 ' + escapeHtml(titre) + '</div>';
    h += '<textarea id="note-texte" style="' + _STYLE_TEXTAREA + '" maxlength="4000" placeholder="Ta remarque…">' +
         escapeHtml(valeur || '') + '</textarea>';
    h += '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">' +
         '<button type="button" class="suivi-chrono__btn suivi-chrono__btn--primary" id="note-ok">Enregistrer</button>' +
         (valeur ? '<button type="button" class="suivi-chrono__btn suivi-chrono__btn--danger" id="note-effacer">Effacer</button>' : '') +
         '<button type="button" class="suivi-chrono__btn" id="note-retour">↩ Retour</button></div>';
    h += '</div>';
    pal.innerHTML = h;
    if (pal.scrollIntoView) pal.scrollIntoView({ behavior: 'smooth', block: 'start' });
    var ta = document.getElementById('note-texte');
    if (ta) ta.focus();
    document.getElementById('note-retour').addEventListener('click', onRetour);
    document.getElementById('note-ok').addEventListener('click', function () { onEnregistrer((ta.value || '').trim()); });
    var eff = document.getElementById('note-effacer');
    if (eff) eff.addEventListener('click', function () {
      if (window.confirm('Effacer cette remarque ?')) onEnregistrer('');
    });
  }

  function _ouvrirNoteFroid(evtId, perCourante, obs) {
    var retour = function () { _peindrePalette(evtId, perCourante); };
    _ouvrirFormNote(obs.libelle, SuiviFroid.notes[obs.id] || '', function (texte) {
      _enregistrerDonneesMatch(evtId, function (d) {
        if (!d.notes_froid || typeof d.notes_froid !== 'object') d.notes_froid = {};
        if (texte) d.notes_froid[obs.id] = texte; else delete d.notes_froid[obs.id];
      }, retour);
    }, retour);
  }

  function _ouvrirRemarqueConquete(evtId, perCourante) {
    var retour = function () { _peindrePalette(evtId, perCourante); };
    var ouvrir = function () {
      _ouvrirFormNote('Remarque générale — conquête', SuiviFroid.remarqueConquete || '', function (texte) {
        _enregistrerDonneesMatch(evtId, function (d) {
          if (texte) d.remarque_conquete = texte; else delete d.remarque_conquete;
        }, retour);
      }, retour);
    };
    if (SuiviFroid.estPour(evtId)) ouvrir(); else SuiviFroid.charger(evtId, ouvrir);
  }

  // v3.80 — remarque générale jeu au pied (rapports.donnees.remarque_jeu_pied).
  function _ouvrirRemarquePied(evtId, perCourante) {
    var retour = function () { _peindrePalette(evtId, perCourante); };
    var ouvrir = function () {
      _ouvrirFormNote('Remarque générale — jeu au pied', SuiviFroid.remarquePied || '', function (texte) {
        _enregistrerDonneesMatch(evtId, function (d) {
          if (texte) d.remarque_jeu_pied = texte; else delete d.remarque_jeu_pied;
        }, retour);
      }, retour);
    };
    if (SuiviFroid.estPour(evtId)) ouvrir(); else SuiviFroid.charger(evtId, ouvrir);
  }

  // « ⚙ Gérer la liste » — observables de la catégorie du match : renommer,
  // monter / descendre, retirer / réactiver, ajouter. Jamais de suppression.
  // v3.76 — `cfg` optionnel : la même gestion sert à la pioche des fautes
  // (_cfgGestionFautes). Sans cfg : observables à froid (comportement v3.73).
  function _ouvrirGestionFroid(evtId, perCourante, cfg) {
    var pal = document.getElementById('suivi-palette');
    var hub = window.SupabaseHub;
    cfg = cfg || {
      fnLister: 'listerObservablesFroid', fnEnregistrer: 'enregistrerObservableFroid',
      titre: 'Observables à froid',
      note: 'La liste vaut pour toute la catégorie. Retirer ne supprime pas les notes déjà écrites.',
      placeholder: 'Nouvel observable (ex. Circulation offensive)',
      retour: function () { SuiviFroid.charger(evtId, function () { _peindrePalette(evtId, perCourante); }, true); }
    };
    if (!pal || !hub || typeof hub[cfg.fnLister] !== 'function') return;
    var catId = SuiviFroid.catId || _categorieCourante();
    if (!catId) { window.alert('Catégorie du match non résolue.'); return; }
    var retour = cfg.retour;
    pal.innerHTML = '<div class="suivi-attrib"><div class="view-suivi__hint">Chargement de la liste…</div></div>';
    hub[cfg.fnLister](catId, true).then(function (res) {
      if (!res || !res.ok) {
        pal.innerHTML = '<div class="suivi-attrib"><div class="view-suivi__hint">Liste indisponible : ' +
          escapeHtml((res && res.error) || 'erreur') + '</div><button type="button" class="suivi-chrono__btn" id="gf-retour">↩ Retour</button></div>';
        document.getElementById('gf-retour').addEventListener('click', retour);
        return;
      }
      var liste = res.data.slice().sort(function (a, b) {
        if (a.actif !== b.actif) return a.actif ? -1 : 1;
        return (a.ordre - b.ordre) || String(a.libelle).localeCompare(String(b.libelle));
      });
      var actifs = liste.filter(function (o) { return o.actif; });
      var h = '<div class="suivi-attrib">';
      h += '<div class="suivi-attrib__title">⚙ ' + escapeHtml(cfg.titre) + ' — ' + escapeHtml(SuiviRegl.code() || 'catégorie du match') + '</div>';
      h += '<div class="view-suivi__hint" style="text-align:left">' + escapeHtml(cfg.note) + '</div>';
      liste.forEach(function (o) {
        var iA = actifs.indexOf(o);
        h += '<div class="suivi-palette__action" style="margin-top:8px' + (o.actif ? '' : ';opacity:.55') + '">' +
               '<input type="text" maxlength="120" data-gf-lib="' + escapeHtml(o.id) + '" value="' + escapeHtml(o.libelle) + '" style="' + _STYLE_SELECT + ';flex:1;min-width:160px">' +
               '<div class="suivi-palette__btns">' +
                 (o.actif
                   ? '<button type="button" class="suivi-palette__btn" data-gf-up="' + escapeHtml(o.id) + '"' + (iA <= 0 ? ' disabled' : '') + '>↑</button>' +
                     '<button type="button" class="suivi-palette__btn" data-gf-down="' + escapeHtml(o.id) + '"' + (iA >= actifs.length - 1 ? ' disabled' : '') + '>↓</button>'
                   : '') +
                 '<button type="button" class="suivi-palette__btn" data-gf-save="' + escapeHtml(o.id) + '">Renommer</button>' +
                 '<button type="button" class="suivi-palette__btn" data-gf-actif="' + escapeHtml(o.id) + '">' + (o.actif ? 'Retirer' : 'Réactiver') + '</button>' +
               '</div>' +
             '</div>';
      });
      h += '<div class="suivi-palette__action" style="margin-top:14px">' +
             '<input type="text" maxlength="120" id="gf-nouveau" placeholder="' + escapeHtml(cfg.placeholder) + '" style="' + _STYLE_SELECT + ';flex:1;min-width:160px">' +
             '<div class="suivi-palette__btns"><button type="button" class="suivi-palette__btn suivi-palette__btn--nous" id="gf-ajouter">Ajouter</button></div>' +
           '</div>';
      h += '<div style="margin-top:12px"><button type="button" class="suivi-chrono__btn" id="gf-retour">↩ Retour</button></div>';
      h += '</div>';
      pal.innerHTML = h;

      var parId = {};
      liste.forEach(function (o) { parId[o.id] = o; });
      function envoyer(o, champs) {
        if (SuiviChrono.busy) return Promise.resolve(false);
        SuiviChrono.busy = true;
        return hub[cfg.fnEnregistrer](Object.assign({ categorieId: catId }, champs)).then(function (r) {
          SuiviChrono.busy = false;
          if (!r || !r.ok) { window.alert('Modification refusée : ' + ((r && r.error) || 'erreur inconnue')); return false; }
          return true;
        });
      }
      var rafraichir = function (ok) { if (ok) _ouvrirGestionFroid(evtId, perCourante, cfg); };
      document.getElementById('gf-retour').addEventListener('click', retour);
      document.getElementById('gf-ajouter').addEventListener('click', function () {
        var v = (document.getElementById('gf-nouveau').value || '').trim();
        if (!v) { window.alert('Indique le libellé.'); return; }
        envoyer(null, { libelle: v }).then(rafraichir);
      });
      pal.querySelectorAll('[data-gf-save]').forEach(function (b) {
        b.addEventListener('click', function () {
          var o = parId[b.getAttribute('data-gf-save')];
          var inp = pal.querySelector('[data-gf-lib="' + o.id + '"]');
          var v = (inp && inp.value || '').trim();
          if (!v || v === o.libelle) return;
          envoyer(o, { id: o.id, libelle: v }).then(rafraichir);
        });
      });
      pal.querySelectorAll('[data-gf-actif]').forEach(function (b) {
        b.addEventListener('click', function () {
          var o = parId[b.getAttribute('data-gf-actif')];
          envoyer(o, { id: o.id, libelle: o.libelle, actif: !o.actif }).then(rafraichir);
        });
      });
      // Monter / descendre : échange des ordres avec le voisin actif (2 appels).
      function echanger(o, sens) {
        var i = actifs.indexOf(o), j = i + sens;
        if (i < 0 || j < 0 || j >= actifs.length) return;
        var v = actifs[j];
        var oa = o.ordre, ob = v.ordre;
        if (oa === ob) { ob = oa + sens; }   // ordres égaux : on les départage
        envoyer(o, { id: o.id, libelle: o.libelle, ordre: ob }).then(function (ok) {
          if (!ok) return;
          envoyer(v, { id: v.id, libelle: v.libelle, ordre: oa }).then(function () { _ouvrirGestionFroid(evtId, perCourante, cfg); });
        });
      }
      pal.querySelectorAll('[data-gf-up]').forEach(function (b) {
        b.addEventListener('click', function () { echanger(parId[b.getAttribute('data-gf-up')], -1); });
      });
      pal.querySelectorAll('[data-gf-down]').forEach(function (b) {
        b.addEventListener('click', function () { echanger(parId[b.getAttribute('data-gf-down')], 1); });
      });
    });
  }

  // ════════════════════════════════════════════════════════════
  // v3.74 — SUIVI-VEO lot L6 : IMPORT FFR par copier-coller (Mon Club
  // House, onglets « Résumé » et « Statistiques »). Aucune lecture
  // automatique du site (robots.txt) : l'utilisateur colle le texte.
  //   • Parse : périodes (Début de match / Mi-temps / Fin de match),
  //     minutes cumulées, points réussis + buteur, remplacements
  //     « ENTRANT (SORTANT) », cartons (sans joueur ni équipe côté FFR).
  //   • Équipe d'un fait : rapprochement des noms (« C. BEAUDOIN ») avec
  //     la compo de match puis le vivier ; contrôle par le score FFR.
  //   • Aperçu OBLIGATOIRE, modifiable, anomalies signalées.
  //   • D6-A : les faits officiels déjà saisis (points réussis, cartons,
  //     remplacements) sont ANNULÉS après l'insertion des faits FFR ; le
  //     joueur d'un carton déjà saisi à ±2' est repris. Conquête, ratées,
  //     blessures, retours d'exclusion, notes : jamais touchés.
  //   • D5-A : lignes marquées source 'ffr' (C14-c, marquerSourceFfr).
  // ════════════════════════════════════════════════════════════
  var FFR_POINTS = {
    'ESSAI': { obs: 'obs-A-essai', pts: 5, lib: 'Essai' },
    'TRANSFORMATION': { obs: 'obs-A-transfo', pts: 2, lib: 'Transformation' },
    'PENALITE': { obs: 'obs-A-penalite', pts: 3, lib: 'Pénalité' },
    'DROP': { obs: 'obs-A-drop', pts: 3, lib: 'Drop' },
    'ESSAI DE PENALITE': { obs: null, pts: 7, lib: 'Essai de pénalité' }
  };
  var FFR_CARTONS = { 'JAUNE': 'obs-A-jaune', 'BLANC': 'obs-A-blanc', 'ROUGE': 'obs-A-rouge' };
  var FFR_OFFICIELS = ['obs-A-essai', 'obs-A-transfo', 'obs-A-penalite', 'obs-A-drop',
                       'obs-A-jaune', 'obs-A-blanc', 'obs-A-rouge', 'obs-A-substitution'];

  function _normFfr(s) {
    return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '')
      .toUpperCase().replace(/[^A-Z0-9]+/g, ' ').replace(/\s+/g, ' ').trim();
  }
  // « C. BEAUDOIN » → « C BEAUDOIN » ; « Jules » + « JUNG » → « J JUNG ».
  function _cleNomFfr(txt) { return _normFfr(txt); }
  function _cleJoueur(prenom, nom) { return (_normFfr(prenom).charAt(0) + ' ' + _normFfr(nom)).trim(); }

  function _lignesTexteFfr(texte) {
    var brutes = String(texte || '').split(/\r?\n/).map(function (l) {
      return l.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')   // liens markdown éventuels
              .replace(/[\u00a0\t]+/g, ' ')
              .replace(/^\s*[*•\-]\s*/, '').trim();
    }).filter(function (l) { return l.length > 0; });
    return _fusionnerLignesFfr(brutes);
  }

  // v3.75 — un collage depuis le navigateur peut éclater un fait sur
  // plusieurs lignes (bloc par élément HTML). On recolle :
  //   « C. BEAUDOIN » + « (Pénalité) »      → « C. BEAUDOIN(Pénalité) »
  //   « C. BEAUDOIN » + « Pénalité »        → « C. BEAUDOIN(Pénalité) »
  //   « T. BOUVIER »  + « (M. BACOUEL) »    → « T. BOUVIER(M. BACOUEL) »
  //   « 3 » + « Mi-temps » + « 9 »          → « 3Mi-temps9 » (idem Fin de match)
  var _RE_TYPE_FFR = /^(essai de p[ée]nalit[ée]|essai|transformation|p[ée]nalit[ée]|drop)$/i;
  // v3.92 — minute « 0 » publiée SANS apostrophe par la FFR (match du
  // 14/11/2026) : un nombre seul sur sa ligne est aussi une minute.
  function _estMinuteFfr(l) { return /^\d{1,3}\s*['’]?$/.test(l); }
  function _fusionnerLignesFfr(ls) {
    var out = [];
    for (var i = 0; i < ls.length; i++) {
      var l = ls[i], prec = out.length ? out[out.length - 1] : null;
      if (prec !== null && !_estMinuteFfr(prec) && /^\(.*\)$/.test(l)) { out[out.length - 1] = prec + l; continue; }
      if (prec !== null && !_estMinuteFfr(prec) && _RE_TYPE_FFR.test(l) && !/\)$/.test(prec)) {
        out[out.length - 1] = prec + '(' + l + ')'; continue;
      }
      if (/^(mi-temps|fin de match)$/i.test(l) && prec !== null && /^\d+$/.test(prec) &&
          i + 1 < ls.length && /^\d+$/.test(ls[i + 1])) {
        out[out.length - 1] = prec + l + ls[i + 1]; i++; continue;
      }
      out.push(l);
    }
    return out;
  }

  function _lireFaitFfr(l) {
    var m;
    if ((m = /^carton\s+(jaune|blanc|rouge)\b/i.exec(l))) {
      return { genre: 'carton', couleur: _normFfr(m[1]) };
    }
    if ((m = /^(.+?)\s*\(\s*(essai de p[ée]nalit[ée]|essai|transformation|p[ée]nalit[ée]|drop)\s*\)\s*$/i.exec(l))) {
      return { genre: 'points', nom: m[1].trim(), quoi: _normFfr(m[2]) };
    }
    if ((m = /^(.+?)\s*\(\s*(.+?)\s*\)\s*$/.exec(l))) {
      return { genre: 'remplacement', entrant: m[1].trim(), sortant: m[2].trim() };
    }
    return null;
  }

  function _parserResumeFfr(texte) {
    var res = { faits: [], ignorees: [], scoreMT: null, scoreFin: null, recues: _lignesTexteFfr(texte) };
    var periode = 1, minute = null;
    _lignesTexteFfr(texte).forEach(function (l) {
      var m;
      if (/^d[ée]but de match$/i.test(l)) return;
      if ((m = /^(\d+)\s*mi-temps\s*(\d+)$/i.exec(l))) { res.scoreMT = [+m[1], +m[2]]; periode = 2; minute = null; return; }
      if ((m = /^(\d+)\s*fin de match\s*(\d+)$/i.exec(l))) { res.scoreFin = [+m[1], +m[2]]; minute = null; return; }
      if ((m = /^(\d{1,3})\s*['’]\s*(.*)$/.exec(l)) || (m = /^(\d{1,3})()$/.exec(l))) {
        minute = +m[1];
        l = m[2].trim();
        if (!l) return;
      }
      if (minute === null) { res.ignorees.push(l); return; }
      var f = _lireFaitFfr(l);
      if (!f) { res.ignorees.push(minute + "' " + l); return; }
      f.minute = minute; f.periode = periode; f.brut = l;
      res.faits.push(f);
      minute = null;
    });
    // v3.75 — séparateur « Mi-temps » introuvable : période déduite de la
    // minute (durées du chrono) plutôt que tout en 1re période.
    if (!res.scoreMT) {
      res.faits.forEach(function (f) { f.periode = _periodeDeMinute(f.minute); });
    }
    return res;
  }

  // Statistiques : « 2Transformations1 », ou « Essais » puis « 2 » puis « 1 ».
  function _parserStatsFfr(texte) {
    var lignes = _lignesTexteFfr(texte), st = {}, attente = null, vals = [];
    lignes.forEach(function (l) {
      var m = /^(\d+)\s*([^\d].*?)\s*(\d+)$/.exec(l);
      if (m) { st[_normFfr(m[2])] = [+m[1], +m[3]]; attente = null; return; }
      if (/^\d+$/.test(l) && attente) {
        vals.push(+l);
        if (vals.length === 2) { st[attente] = vals; attente = null; vals = []; }
        return;
      }
      if (!/\d/.test(l)) { attente = _normFfr(l); vals = []; }
    });
    return st;   // { 'ESSAIS':[d,e], 'CARTONS JAUNES':[d,e], … } (domicile, extérieur)
  }

  // Index des joueurs connus : compo de match d'abord, puis vivier.
  function _indexJoueursFfr() {
    var idx = {}, infos = {};
    function ajouter(uuid, prenom, nom, source, num) {
      if (!uuid) return;
      var k = _cleJoueur(prenom, nom);
      if (!k.trim()) return;
      if (!idx[k]) idx[k] = [];
      if (idx[k].indexOf(uuid) < 0) idx[k].push(uuid);
      if (!infos[uuid]) infos[uuid] = { nom: _nomJoueur({ nom: nom, prenom: prenom, num: num }), source: source, num: num };
    }
    _effectifPourSaisie().forEach(function (jo) { ajouter(jo.uuid, jo.prenom, jo.nom, 'compo', jo.num); });
    if (State.vivierById && typeof State.vivierById.forEach === 'function') {
      State.vivierById.forEach(function (j, uuid) { ajouter(uuid, j.prenom, j.nom, 'vivier', null); });
    }
    return { idx: idx, infos: infos };
  }

  // Instant cumulé d'une ligne existante (ancienne convention par période).
  function _tCumule(l) {
    var off = _decalageMinutes(l.periode || 1);
    var m = (l.minute_match != null) ? l.minute_match : 0;
    return (m < off) ? off + m : m;
  }

  function _analyserFfr(resume, stats) {
    var J = _indexJoueursFfr();
    function trouver(nomFfr) {
      var cle = _cleNomFfr(nomFfr);
      var c = J.idx[cle] || [];
      var rapproche = false;
      // v3.79 (I1) — nom composé : même initiale, et les mots du nom Hub
      // sont le début des mots du nom FFR (ou l'inverse). Candidat unique.
      if (!c.length) {
        var tf = cle.split(' ');
        if (tf.length >= 2) {
          var vus = [];
          Object.keys(J.idx).forEach(function (k) {
            var th = k.split(' ');
            if (th.length < 2 || th[0] !== tf[0]) return;
            var a = th.slice(1), b = tf.slice(1);
            var court = a.length <= b.length ? a : b, long = a.length <= b.length ? b : a;
            for (var i = 0; i < court.length; i++) if (court[i] !== long[i]) return;
            J.idx[k].forEach(function (u) { if (vus.indexOf(u) < 0) vus.push(u); });
          });
          if (vus.length) { c = vus; rapproche = true; }
        }
      }
      return { uuid: c.length === 1 ? c[0] : null, ambigu: c.length > 1, candidats: c, rapproche: rapproche };
    }
    var lignes = [], ptsNous = 0, ptsAutres = 0;
    resume.faits.forEach(function (f) {
      var L = { f: f, minute: f.minute, periode: f.periode, alertes: [], inclure: true };
      if (f.genre === 'points') {
        var def = FFR_POINTS[f.quoi] || FFR_POINTS.ESSAI;
        var t = trouver(f.nom);
        L.def = def;
        L.joueur = t.uuid;
        L.equipe = (t.uuid || t.ambigu) ? 'notre' : 'adverse';
        if (t.ambigu) L.alertes.push('homonymes : choisis le joueur');
        if (t.rapproche && t.uuid) L.alertes.push('nom rapproché (' + ((J.infos[t.uuid] || {}).nom || '') + ') : vérifie');
        if (!f.quoi || !FFR_POINTS[f.quoi]) L.alertes.push('type inconnu, lu comme essai');
        if (!def.obs) L.alertes.push('enregistré en essai + transformation, sans joueur');
      } else if (f.genre === 'remplacement') {
        var te = trouver(f.entrant), ts = trouver(f.sortant);
        L.entrant = te.uuid; L.sortant = ts.uuid;
        L.equipe = (te.uuid || ts.uuid || te.ambigu || ts.ambigu) ? 'notre' : 'adverse';
        if (L.equipe === 'notre') {
          if (te.rapproche && te.uuid) L.alertes.push('entrant rapproché : vérifie');
          if (ts.rapproche && ts.uuid) L.alertes.push('sortant rapproché : vérifie');
          if (!te.uuid) L.alertes.push('entrant non reconnu : ' + f.entrant);
          if (!ts.uuid) L.alertes.push('sortant non reconnu : ' + f.sortant);
          [te.uuid, ts.uuid].forEach(function (u) {
            if (u && J.infos[u] && J.infos[u].source !== 'compo') L.alertes.push(J.infos[u].nom + ' absent de la compo de match');
          });
        } else {
          L.inclure = false;   // le Hub ne suit pas les joueurs adverses
        }
      } else {
        L.obs = FFR_CARTONS[f.couleur];
        L.equipe = '';         // à déduire des statistiques ou à choisir
      }
      lignes.push(L);
    });

    // Côté (domicile / extérieur) par le score FFR — v3.79 : _controleFfr.
    var K = _controleFfr({ lignes: lignes, resume: resume });
    var cote = K.cote;
    ptsNous = K.ptsNous; ptsAutres = K.ptsAutres;
    // Cartons : équipe déduite des statistiques quand c'est sans ambiguïté.
    if (stats && cote) {
      var iN = (cote === 'domicile') ? 0 : 1, iA = 1 - iN;
      [['JAUNE', 'CARTONS JAUNES'], ['ROUGE', 'CARTONS ROUGES']].forEach(function (c) {
        var s = stats[c[1]];
        if (!s) return;
        lignes.forEach(function (L) {
          if (L.f.genre !== 'carton' || L.f.couleur !== c[0]) return;
          if (s[iN] > 0 && s[iA] === 0) L.equipe = 'notre';
          else if (s[iA] > 0 && s[iN] === 0) L.equipe = 'adverse';
        });
      });
    }
    // Cartons à nous : joueur repris d'un carton déjà saisi à ±2' (D6).
    var existants = (SuiviChrono.lignes || []).filter(function (l) { return l && l.annule !== true; });
    lignes.forEach(function (L) {
      if (L.f.genre !== 'carton') return;
      if (!L.equipe) L.alertes.push('équipe à choisir (la feuille FFR ne la donne pas)');
      var c = existants.filter(function (l) {
        return l.observable_id === L.obs && l.equipe_concernee !== 'adverse' && l.joueur_uuid &&
               Math.abs(_tCumule(l) - L.minute) <= 2;
      })[0];
      if (c) { L.joueur = c.joueur_uuid; if (!L.equipe) L.equipe = 'notre'; }
      else if (L.equipe === 'notre') L.alertes.push('joueur à choisir');
    });
    // Cohérence des remplacements (joueur déjà sorti / déjà entré).
    var surTerrain = {};
    (State.compoJoueurs || []).forEach(function (cj) { if (cj.role === 'titulaire') surTerrain[cj.joueur_id] = true; });
    lignes.forEach(function (L) {
      if (L.f.genre !== 'remplacement' || L.equipe !== 'notre') return;
      if (L.sortant && !surTerrain[L.sortant]) L.alertes.push((J.infos[L.sortant] || {}).nom + ' sort sans être sur le terrain');
      if (L.entrant && surTerrain[L.entrant]) L.alertes.push((J.infos[L.entrant] || {}).nom + ' entre alors qu\'il est déjà sur le terrain');
      if (L.sortant) delete surTerrain[L.sortant];
      if (L.entrant) surTerrain[L.entrant] = true;
    });
    var aRemplacer = existants.filter(function (l) { return FFR_OFFICIELS.indexOf(l.observable_id) >= 0; });
    return { lignes: lignes, cote: cote, ptsNous: ptsNous, ptsAutres: ptsAutres, J: J,
             resume: resume, aRemplacer: aRemplacer, mode: K.mode };
  }

  // v3.79 (I2/I3) — contrôle par le score FFR, recalculé sur l'état courant
  // de l'aperçu (lignes cochées, équipe choisie). mode :
  //   'exact'    : nos points ET ceux de l'adversaire = score FFR ;
  //   'ecartAdv' : nos points = notre côté du score, écart côté adverse
  //                seulement (feuille FFR incohérente) → import permis ;
  //   null       : nos points ne collent à aucun côté → bloqué.
  function _controleFfr(A) {
    var n = 0, a = 0;
    A.lignes.forEach(function (L) {
      if (L.f.genre !== 'points' || L.inclure === false || !L.def) return;
      if (L.equipe === 'notre') n += L.def.pts;
      else if (L.equipe === 'adverse') a += L.def.pts;
    });
    var sc = A.resume && A.resume.scoreFin, cote = null, mode = null;
    if (sc) {
      if (n === sc[0] && a === sc[1]) { cote = 'domicile'; mode = 'exact'; }
      else if (n === sc[1] && a === sc[0]) { cote = 'exterieur'; mode = 'exact'; }
      else if (n === sc[0] && n !== sc[1]) { cote = 'domicile'; mode = 'ecartAdv'; }
      else if (n === sc[1] && n !== sc[0]) { cote = 'exterieur'; mode = 'ecartAdv'; }
    }
    return { ptsNous: n, ptsAutres: a, cote: cote, mode: mode };
  }

  function _ouvrirImportFfr(evtId, perCourante) {
    var pal = document.getElementById('suivi-palette');
    if (!pal) return;
    var h = '<div class="suivi-attrib">';
    h += '<div class="suivi-attrib__title">📥 Importer la feuille de match FFR</div>';
    h += '<div class="view-suivi__hint" style="text-align:left">Sur Mon Club House, ouvre le match, onglet <strong>Résumé</strong> : ' +
         'sélectionne tout le déroulé (de « Début de match » à « Fin de match ») et colle-le ci-dessous. ' +
         'L\'onglet <strong>Statistiques</strong> est facultatif (il aide à attribuer les cartons).</div>';
    h += '<textarea id="ffr-resume" style="' + _STYLE_TEXTAREA + '" placeholder="Début de match&#10;1&#39;&#10;C. BEAUDOIN(Pénalité)&#10;…"></textarea>';
    h += '<textarea id="ffr-stats" style="' + _STYLE_TEXTAREA + ';min-height:70px;margin-top:8px" placeholder="Statistiques (facultatif)"></textarea>';
    h += '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">' +
         '<button type="button" class="suivi-chrono__btn suivi-chrono__btn--primary" id="ffr-analyser">Analyser</button>' +
         '<button type="button" class="suivi-chrono__btn" id="ffr-retour">↩ Retour</button></div>';
    h += '</div>';
    pal.innerHTML = h;
    if (pal.scrollIntoView) pal.scrollIntoView({ behavior: 'smooth', block: 'start' });
    document.getElementById('ffr-retour').addEventListener('click', function () { _peindreChrono(); });
    document.getElementById('ffr-analyser').addEventListener('click', function () {
      var resume = _parserResumeFfr(document.getElementById('ffr-resume').value);
      if (!resume.faits.length) {
        window.alert('Aucun fait de match reconnu. Colle le texte de l\'onglet « Résumé » (minutes et actions).');
        return;
      }
      var stats = _parserStatsFfr(document.getElementById('ffr-stats').value);
      _apercuFfr(evtId, perCourante, _analyserFfr(resume, Object.keys(stats).length ? stats : null));
    });
  }

  function _apercuFfr(evtId, perCourante, A) {
    var pal = document.getElementById('suivi-palette');
    if (!pal) return;
    var eff = _effectifPourSaisie();
    function optJ(choisi) {
      var o = '<option value="">— à choisir —</option>', vu = false;
      eff.forEach(function (jo) {
        var sel = (jo.uuid === choisi); if (sel) vu = true;
        o += '<option value="' + escapeHtml(jo.uuid) + '"' + (sel ? ' selected' : '') + '>' +
             escapeHtml(String(jo.num || '?') + ' · ' + _nomJoueur(jo)) + '</option>';
      });
      if (choisi && !vu) {
        o += '<option value="' + escapeHtml(choisi) + '" selected>' +
             escapeHtml(((A.J.infos[choisi] || {}).nom || 'Joueur') + ' (hors compo)') + '</option>';
      }
      return o;
    }
    var sc = A.resume.scoreFin;
    // v3.75 — CONTRÔLE BLOQUANT : l'import (et l'annulation des anciens
    // faits) n'est possible que si les points lus redonnent EXACTEMENT le
    // score final FFR. Sinon : diagnostic, aucun bouton d'import.
    // v3.79 — recalculé ici à chaque modification (I2) ; écart limité aux
    // points adverses toléré avec avertissement (I3).
    var K = _controleFfr(A);
    A.cote = K.cote; A.mode = K.mode; A.ptsNous = K.ptsNous; A.ptsAutres = K.ptsAutres;
    var controleOk = !!(sc && A.cote);
    var h = '<div class="suivi-attrib">';
    h += '<div class="suivi-attrib__title">📥 Aperçu de l\'import FFR</div>';
    h += '<div class="view-suivi__hint" style="text-align:left">' +
         (sc ? ('Score FFR ' + sc[0] + ' – ' + sc[1] + '. ') : 'Score final FFR non trouvé. ') +
         'Points reconnus pour nous : ' + A.ptsNous + ', pour l\'adversaire : ' + A.ptsAutres + '. ' +
         (A.cote ? ('Nous jouions à <strong>' + (A.cote === 'domicile' ? 'domicile' : 'l\'extérieur') + '</strong> : contrôle OK.')
                 : '<strong>⚠ Les points ne correspondent pas au score FFR : vérifie l\'équipe de chaque fait.</strong>') +
         '</div>';
    if (A.mode === 'ecartAdv') {
      var scAdv = (A.cote === 'domicile') ? sc[1] : sc[0];
      h += '<div class="view-suivi__hint" style="text-align:left;color:#ffcf5a">⚠ <strong>Feuille FFR incohérente côté adverse</strong> : ' +
           'les faits listés donnent ' + A.ptsAutres + ' points à l\'adversaire pour ' + scAdv + ' au score. ' +
           'Nos points sont exacts : l\'import est possible. Décoche le fait adverse en trop si la vidéo te dit lequel.</div>';
    }
    if (!controleOk) {
      h += '<div class="view-suivi__hint" style="text-align:left;color:#ffcf5a">⛔ <strong>Import bloqué</strong> : ' +
           (sc ? 'les points reconnus ne redonnent pas le score FFR.' : 'le score final FFR (« 17Fin de match16 ») est introuvable dans le texte.') +
           ' Rien ne sera modifié. Envoie le diagnostic ci-dessous pour adapter la lecture.</div>';
      h += '<details open><summary class="view-suivi__hint" style="text-align:left;cursor:pointer">Diagnostic — texte reçu (' +
           A.resume.recues.length + ' lignes)</summary><textarea readonly style="' + _STYLE_TEXTAREA + ';min-height:160px">' +
           escapeHtml(A.resume.recues.slice(0, 40).join('\n')) + '</textarea></details>';
    }
    if (controleOk && A.aRemplacer.length) {
      h += '<div class="view-suivi__hint" style="text-align:left">' + A.aRemplacer.length +
           ' fait(s) officiel(s) déjà saisi(s) (points, cartons, remplacements) seront <strong>annulés</strong> et remplacés. ' +
           'Conquête, tentatives ratées, blessures, retours d\'exclusion et notes sont conservés.</div>';
    }
    if (A.resume.ignorees.length) {
      h += '<div class="view-suivi__hint" style="text-align:left">Lignes non reconnues (ignorées) : ' +
           escapeHtml(A.resume.ignorees.slice(0, 6).join(' · ')) + (A.resume.ignorees.length > 6 ? '…' : '') + '</div>';
    }
    h += '<div style="overflow-x:auto"><table class="rapport-tab" style="width:100%;font-size:13px">' +
         '<thead><tr><th></th><th>Min</th><th>Fait</th><th>Équipe</th><th>Joueur(s)</th></tr></thead><tbody>';
    A.lignes.forEach(function (L, i) {
      var f = L.f, lib, joueurs = '';
      var eqSel = '<select data-ffr-eq="' + i + '" style="' + _STYLE_SELECT + '">' +
        '<option value=""' + (!L.equipe ? ' selected' : '') + '>— à choisir —</option>' +
        '<option value="notre"' + (L.equipe === 'notre' ? ' selected' : '') + '>' + escapeHtml(SuiviChrono.nomNous || 'Nous') + '</option>' +
        '<option value="adverse"' + (L.equipe === 'adverse' ? ' selected' : '') + '>' + escapeHtml(SuiviChrono.nomAdv || 'Adversaire') + '</option></select>';
      if (f.genre === 'points') {
        lib = L.def.lib + ' — ' + f.nom;
        joueurs = '<select data-ffr-j="' + i + '" style="' + _STYLE_SELECT + '">' + optJ(L.joueur) + '</select>';
      } else if (f.genre === 'remplacement') {
        lib = '🔄 ' + f.entrant + ' ← ' + f.sortant;
        if (L.equipe === 'adverse') { eqSel = 'Adverse (ignoré)'; joueurs = '—'; }
        else {
          joueurs = 'Sort : <select data-ffr-s="' + i + '" style="' + _STYLE_SELECT + '">' + optJ(L.sortant) + '</select><br>' +
                    'Entre : <select data-ffr-e="' + i + '" style="' + _STYLE_SELECT + '">' + optJ(L.entrant) + '</select>';
        }
      } else {
        lib = 'Carton ' + f.couleur.toLowerCase();
        joueurs = '<select data-ffr-j="' + i + '" style="' + _STYLE_SELECT + '">' + optJ(L.joueur) + '</select>';
      }
      h += '<tr' + (L.alertes.length ? ' style="background:#2e2814"' : '') + '>' +
           '<td><input type="checkbox" data-ffr-on="' + i + '"' + (L.inclure ? ' checked' : '') + (f.genre === 'remplacement' && L.equipe === 'adverse' ? ' disabled' : '') + '></td>' +
           '<td class="rapport-tab__n">' + f.minute + '\'' + (f.periode > 1 ? ' <small>P' + f.periode + '</small>' : '') + '</td>' +
           '<td>' + escapeHtml(lib) + (L.alertes.length ? '<br><small style="color:#ffcf5a">⚠ ' + escapeHtml(L.alertes.join(' · ')) + '</small>' : '') + '</td>' +
           '<td>' + eqSel + '</td><td>' + joueurs + '</td></tr>';
    });
    h += '</tbody></table></div>';
    h += '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">' +
         (controleOk ? '<button type="button" class="suivi-chrono__btn suivi-chrono__btn--primary" id="ffr-importer">Importer</button>' : '') +
         '<button type="button" class="suivi-chrono__btn" id="ffr-retour2">↩ Retour</button></div>';
    h += '</div>';
    pal.innerHTML = h;

    // v3.79 (I2) — équipe ou case modifiée → contrôle recalculé (re-rendu).
    pal.querySelectorAll('[data-ffr-eq]').forEach(function (s) {
      s.addEventListener('change', function () {
        A.lignes[+s.getAttribute('data-ffr-eq')].equipe = s.value;
        _apercuFfr(evtId, perCourante, A);
      });
    });
    pal.querySelectorAll('[data-ffr-j]').forEach(function (s) {
      s.addEventListener('change', function () { A.lignes[+s.getAttribute('data-ffr-j')].joueur = s.value || null; });
    });
    pal.querySelectorAll('[data-ffr-s]').forEach(function (s) {
      s.addEventListener('change', function () { A.lignes[+s.getAttribute('data-ffr-s')].sortant = s.value || null; });
    });
    pal.querySelectorAll('[data-ffr-e]').forEach(function (s) {
      s.addEventListener('change', function () { A.lignes[+s.getAttribute('data-ffr-e')].entrant = s.value || null; });
    });
    pal.querySelectorAll('[data-ffr-on]').forEach(function (c) {
      c.addEventListener('change', function () {
        A.lignes[+c.getAttribute('data-ffr-on')].inclure = c.checked;
        _apercuFfr(evtId, perCourante, A);
      });
    });
    document.getElementById('ffr-retour2').addEventListener('click', function () { _ouvrirImportFfr(evtId, perCourante); });
    var bImp = document.getElementById('ffr-importer');
    if (bImp) bImp.addEventListener('click', function () { _executerImportFfr(evtId, A); });
  }

  function _executerImportFfr(evtId, A) {
    var hub = window.SupabaseHub;
    if (!hub || !hub.insererObservableCoach || !hub.annulerObservableCoach) return;
    var K = _controleFfr(A);   // v3.79 — recalcul sur l'état courant
    if (!(A.resume.scoreFin && K.cote)) {   // v3.75 — garde-fou (double du bouton masqué)
      window.alert('Import bloqué : les points lus ne correspondent pas au score FFR.');
      return;
    }
    var retenues = A.lignes.filter(function (L) { return L.inclure; });
    var manque = retenues.filter(function (L) { return !L.equipe; });
    if (manque.length) {
      window.alert('Choisis l\'équipe pour : ' + manque.map(function (L) { return L.f.minute + '\' ' + L.f.brut; }).join(', '));
      return;
    }
    var payloads = [];
    retenues.forEach(function (L) {
      var base = { categorieObs: 'A', equipeConcernee: L.equipe, minuteMatch: L.f.minute, periode: L.f.periode };
      var j = (L.equipe === 'notre') ? (L.joueur || null) : null;
      if (L.f.genre === 'points') {
        if (L.def.obs) payloads.push(Object.assign({ observableId: L.def.obs, valeurPoints: L.def.pts, joueurUuid: j }, base));
        else {   // essai de pénalité = essai + transformation, sans joueur
          payloads.push(Object.assign({ observableId: 'obs-A-essai', valeurPoints: 5 }, base));
          payloads.push(Object.assign({ observableId: 'obs-A-transfo', valeurPoints: 2 }, base));
        }
      } else if (L.f.genre === 'remplacement') {
        if (L.equipe !== 'notre') return;
        payloads.push(Object.assign({ observableId: 'obs-A-substitution', valeurPoints: 0,
          joueurUuid: L.sortant || null, joueurUuidEntrant: L.entrant || null }, base));
      } else if (L.obs) {
        payloads.push(Object.assign({ observableId: L.obs, valeurPoints: 0, joueurUuid: j }, base));
      }
    });
    if (!window.confirm('Importer ' + payloads.length + ' fait(s) FFR' +
        (A.aRemplacer.length ? (' et annuler ' + A.aRemplacer.length + ' fait(s) officiel(s) déjà saisi(s)') : '') + ' ?' +
        (K.mode === 'ecartAdv' ? ('\n\n⚠ Feuille FFR incohérente côté adverse : le score du Hub sera ' +
          K.ptsNous + ' – ' + K.ptsAutres + ' (score officiel ' + A.resume.scoreFin[0] + ' – ' + A.resume.scoreFin[1] + ').') : ''))) return;
    if (SuiviChrono.busy) return;
    SuiviChrono.busy = true;
    var pal = document.getElementById('suivi-palette');
    function etat(t) { if (pal) pal.innerHTML = '<div class="suivi-attrib"><div class="view-suivi__hint">' + escapeHtml(t) + '</div></div>'; }
    var ids = [], erreurs = [];
    var chaine = Promise.resolve();
    payloads.forEach(function (p, i) {
      chaine = chaine.then(function () {
        etat('Import… ' + (i + 1) + '/' + payloads.length);
        return hub.insererObservableCoach(evtId, p).then(function (r) {
          if (r && r.ok && r.data && r.data.id) ids.push(r.data.id);
          else erreurs.push((r && r.error) || 'erreur');
        });
      });
    });
    chaine.then(function () {
      if (erreurs.length) return null;   // on n'annule rien si l'insertion a échoué
      var marque = (typeof hub.marquerSourceFfr === 'function') ? hub.marquerSourceFfr(evtId, ids) : Promise.resolve({ ok: false });
      return marque.then(function (rm) {
        if (!rm || !rm.ok) erreurs.push('marquage « FFR » non appliqué (' + ((rm && rm.error) || 'RPC absente') + ')');
        var c2 = Promise.resolve();
        A.aRemplacer.forEach(function (l, k) {
          c2 = c2.then(function () {
            etat('Annulation des anciens faits… ' + (k + 1) + '/' + A.aRemplacer.length);
            return hub.annulerObservableCoach(evtId, l.id).then(function (r) {
              if (!r || !r.ok) erreurs.push('annulation ' + l.id + ' : ' + ((r && r.error) || 'erreur'));
            });
          });
        });
        return c2;
      });
    }).then(function () {
      SuiviChrono.busy = false;
      var msg = ids.length + ' fait(s) importé(s).';
      if (erreurs.length) msg += '\n\nProblèmes :\n- ' + erreurs.join('\n- ') +
        (ids.length < payloads.length ? '\n\nAucun ancien fait n\'a été annulé.' : '');
      window.alert(msg);
      _rafraichirChrono(evtId, true);
      _veoRapprocherApresImport(evtId);   // v3.82 — S1 : ordre des imports indifférent
    }).catch(function (e) {
      SuiviChrono.busy = false;
      window.alert('Import interrompu : ' + (e && e.message ? e.message : e));
      _rafraichirChrono(evtId, true);
    });
  }

  // ════════════════════════════════════════════════════════════
  // v3.76 — SUIVI-VEO avenant « Faute » (C14-d). Une faute = fait daté de
  // la palette (Discipline) : équipe fautive, type tiré de la pioche de la
  // catégorie (table types_faute, modifiable ici), joueur facultatif côté
  // nous, minute. Ligne chronologie : observable_id 'obs-A-faute-<id>'.
  // ════════════════════════════════════════════════════════════
  var _PREFIXE_FAUTE = 'obs-A-faute-';
  var SuiviFautes = {
    catId: null, liste: null, libelles: {}, charge: false, enCours: false, _cb: [],
    charger: function (cb, force) {
      var catId = _categorieCourante();
      if (!force && this.charge && this.catId === catId) { if (cb) cb(); return; }
      if (cb) this._cb.push(cb);
      if (this.enCours) return;
      this.enCours = true;
      var self = this, hub = window.SupabaseHub;
      var p = (catId && hub && typeof hub.listerTypesFaute === 'function')
        ? hub.listerTypesFaute(catId, true).catch(function () { return { ok: false }; })
        : Promise.resolve({ ok: false });
      p.then(function (res) {
        self.catId = catId;
        var toutes = (res && res.ok && Array.isArray(res.data)) ? res.data : null;
        self.liste = toutes ? toutes.filter(function (t) { return t.actif; }) : null;
        self.libelles = {};
        (toutes || []).forEach(function (t) { self.libelles[t.id] = t.libelle; });
        self.charge = true; self.enCours = false;
        var q = self._cb; self._cb = [];
        for (var i = 0; i < q.length; i++) { try { q[i](); } catch (e) {} }
      });
    }
  };

  // v3.91 (D2-A) — joueurs fautifs (0 à n) : 1 action, 1er = principal.
  function _ouvrirFauteJoueurs(evtId, perCourante, obs) {
    var pal = document.getElementById('suivi-palette');
    if (!pal) return;
    var effectif = _effectifPourSaisie();
    var choisis = [];
    function peindre() {
      var h = '<div class="suivi-attrib">';
      h += '<div class="suivi-attrib__title">🚩 ' + escapeHtml(obs.libelle_court) + ' — qui ? <small>(un ou plusieurs)</small></div>';
      if (!effectif.length) {
        h += '<div class="view-suivi__hint">Aucun joueur dans la compo.</div>';
      } else {
        h += '<div class="suivi-attrib__list">';
        effectif.forEach(function (jo) {
          var on = choisis.indexOf(jo.uuid) >= 0;
          h += '<button type="button" class="suivi-attrib__joueur" data-fj="' + escapeHtml(jo.uuid || '') + '"' +
               (on ? ' style="background:#1d9e75;border-color:#1d9e75;color:#fff"' : '') + '>' +
                 '<span class="suivi-attrib__nom">' + (on ? '✔ ' : '') + escapeHtml(_nomJoueur(jo)) + '</span>' +
                 '<span class="suivi-attrib__num">' + escapeHtml(String(jo.num || '?')) + '</span>' +
               '</button>';
        });
        h += '</div>';
      }
      h += '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">' +
           '<button type="button" class="suivi-chrono__btn suivi-chrono__btn--primary" id="fj-ok"' + (choisis.length ? '' : ' disabled') + '>✔ Valider (' +
             choisis.length + ' joueur' + (choisis.length > 1 ? 's' : '') + ')</button>' +
           '<button type="button" class="suivi-chrono__btn" id="fj-equipe">— Équipe (sans joueur) —</button>' +
           '<button type="button" class="suivi-chrono__btn" id="fj-retour">↩ Retour</button></div>';
      h += '</div>';
      pal.innerHTML = h;
      pal.querySelectorAll('[data-fj]').forEach(function (b) {
        b.addEventListener('click', function () {
          var u = b.getAttribute('data-fj');
          if (!u) return;
          var i = choisis.indexOf(u);
          if (i >= 0) choisis.splice(i, 1); else choisis.push(u);
          peindre();
        });
      });
      document.getElementById('fj-retour').addEventListener('click', function () { _ouvrirFaute(evtId, perCourante); });
      function enregistrer(liste) {
        var ms = _minuteSaisie();
        if (!ms) return;
        _saisirObservable(evtId, {
          observableId: obs.uuid, categorieObs: 'A', valeurPoints: 0, equipeConcernee: 'notre',
          joueurUuid: liste[0] || null, joueursAssocies: liste.slice(1),
          minuteMatch: ms.minute, periode: ms.periode
        }, function () { _ouvrirFaute(evtId, perCourante); });
      }
      document.getElementById('fj-ok').addEventListener('click', function () { if (choisis.length) enregistrer(choisis.slice()); });
      document.getElementById('fj-equipe').addEventListener('click', function () { enregistrer([]); });
    }
    peindre();
  }

  function _cfgGestionFautes(evtId, perCourante) {
    return {
      fnLister: 'listerTypesFaute', fnEnregistrer: 'enregistrerTypeFaute',
      titre: 'Pioche des fautes',
      note: 'La pioche vaut pour toute la catégorie. Retirer un type ne touche pas aux fautes déjà saisies.',
      placeholder: 'Nouveau type de faute (ex. Hors-jeu sur ruck)',
      retour: function () { SuiviFautes.charger(function () { _ouvrirFaute(evtId, perCourante); }, true); }
    };
  }

  // Écran de saisie d'une faute : équipe fautive, puis type ; côté nous, le
  // joueur (facultatif) ; minute via _minuteSaisie (chrono ou manuelle).
  function _ouvrirFaute(evtId, perCourante) {
    var pal = document.getElementById('suivi-palette');
    if (!pal) return;
    if (!SuiviFautes.charge) { SuiviFautes.charger(function () { _ouvrirFaute(evtId, perCourante); }); return; }
    var campN = (SuiviSaisie.campFaute !== 'adverse');
    var actif = 'background:#1d9e75;border-color:#1d9e75;color:#fff';
    var h = '<div class="suivi-attrib">';
    h += '<div class="suivi-attrib__title">🚩 Faute</div>';
    h += '<div class="suivi-palette__action">' +
           '<span class="suivi-palette__lbl">Équipe fautive</span>' +
           '<div class="suivi-palette__btns">' +
             '<button type="button" class="suivi-palette__btn suivi-palette__btn--nous" data-faute-camp="notre"' + (campN ? ' style="' + actif + '"' : '') + '>' + escapeHtml(SuiviChrono.nomNous || 'Nous') + '</button>' +
             '<button type="button" class="suivi-palette__btn suivi-palette__btn--adv" data-faute-camp="adverse"' + (!campN ? ' style="' + actif + '"' : '') + '>' + escapeHtml(SuiviChrono.nomAdv || 'Adversaire') + '</button>' +
           '</div>' +
         '</div>';
    if (!Array.isArray(SuiviFautes.liste)) {
      h += '<div class="view-suivi__hint">Pioche indisponible (catégorie du match non résolue ou base non à jour).</div>';
    } else {
      if (!SuiviFautes.liste.length) h += '<div class="view-suivi__hint">Pioche vide pour cette catégorie.</div>';
      h += '<div class="suivi-obsb__grid" style="margin-top:10px">';
      SuiviFautes.liste.forEach(function (t) {
        h += '<button type="button" class="suivi-obsb__btn" data-faute="' + escapeHtml(t.id) + '">' + escapeHtml(t.libelle) + '</button>';
      });
      h += '</div>';
    }
    h += '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">' +
         (Array.isArray(SuiviFautes.liste) ? '<button type="button" class="suivi-chrono__btn" id="faute-gerer">⚙ Gérer la pioche</button>' : '') +
         '<button type="button" class="suivi-chrono__btn" id="faute-retour">↩ Retour</button></div>';
    h += '</div>';
    pal.innerHTML = h;

    pal.querySelectorAll('[data-faute-camp]').forEach(function (b) {
      b.addEventListener('click', function () {
        SuiviSaisie.campFaute = (b.getAttribute('data-faute-camp') === 'adverse') ? 'adverse' : 'notre';
        _ouvrirFaute(evtId, perCourante);
      });
    });
    document.getElementById('faute-retour').addEventListener('click', function () { _peindrePalette(evtId, perCourante); });
    var g = document.getElementById('faute-gerer');
    if (g) g.addEventListener('click', function () { _ouvrirGestionFroid(evtId, perCourante, _cfgGestionFautes(evtId, perCourante)); });
    pal.querySelectorAll('[data-faute]').forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-faute');
        var obs = { uuid: _PREFIXE_FAUTE + id, libelle_court: 'Faute — ' + (SuiviFautes.libelles[id] || ''), icone: '🚩', points: 0 };
        if (SuiviSaisie.campFaute === 'adverse') {
          var ms = _minuteSaisie();
          if (!ms) return;
          _saisirObservable(evtId, {
            observableId: obs.uuid, categorieObs: 'A', valeurPoints: 0,
            equipeConcernee: 'adverse', minuteMatch: ms.minute, periode: ms.periode
          }, function () { _ouvrirFaute(evtId, perCourante); });
        } else {
          _ouvrirFauteJoueurs(evtId, perCourante, obs);   // v3.91 — 0 à n joueurs
        }
      });
    });
  }

  // ════════════════════════════════════════════════════════════
  // v3.90 — SUIVI-THEO D3-A+B. Actions marquantes : actions individuelles
  // à impact positif. Socle FIXE (référentiel v1.4, famille
  // actions_marquantes, 'obs-A-marq-<code>') + AJOUTS de la catégorie
  // (table types_action_marquante C18-a, 'obs-A-marq-<uuid>'). Nous
  // uniquement, joueur obligatoire, 0 point.
  // ════════════════════════════════════════════════════════════
  var _PREFIXE_MARQ = 'obs-A-marq-';
  var SuiviMarq = {
    catId: null, liste: null, libelles: {}, charge: false, enCours: false, _cb: [],
    charger: function (cb, force) {
      var catId = _categorieCourante();
      if (!force && this.charge && this.catId === catId) { if (cb) cb(); return; }
      if (cb) this._cb.push(cb);
      if (this.enCours) return;
      this.enCours = true;
      var self = this, hub = window.SupabaseHub;
      var p = (catId && hub && typeof hub.listerTypesActionMarquante === 'function')
        ? hub.listerTypesActionMarquante(catId, true).catch(function () { return { ok: false }; })
        : Promise.resolve({ ok: false });
      p.then(function (res) {
        self.catId = catId;
        var toutes = (res && res.ok && Array.isArray(res.data)) ? res.data : null;
        self.liste = toutes ? toutes.filter(function (t) { return t.actif; }) : null;
        self.libelles = {};
        (toutes || []).forEach(function (t) { self.libelles[t.id] = t.libelle; });
        self.charge = true; self.enCours = false;
        var q = self._cb; self._cb = [];
        for (var i = 0; i < q.length; i++) { try { q[i](); } catch (e) {} }
      });
    }
  };

  // Libellé court d'une action marquante (socle ou ajout) ; null si autre.
  function _libMarq(observableId) {
    if (!observableId || observableId.indexOf(_PREFIXE_MARQ) !== 0) return null;
    var t = SuiviObs.catA ? SuiviObs.trouver(observableId) : null;
    if (t) return t.o.libelle_court;
    return SuiviMarq.libelles[observableId.slice(_PREFIXE_MARQ.length)] || 'Action marquante retirée';
  }

  function _cfgGestionMarq(evtId, perCourante) {
    return {
      fnLister: 'listerTypesActionMarquante', fnEnregistrer: 'enregistrerTypeActionMarquante',
      titre: 'Actions marquantes ajoutées',
      note: 'Ces actions complètent le socle commun (12 actions fixes) pour toute la catégorie. ' +
            'Retirer une action ne touche pas à celles déjà saisies.',
      placeholder: 'Nouvelle action (ex. Ballon porté gagnant)',
      retour: function () { SuiviMarq.charger(function () { _ouvrirMarq(evtId, perCourante); }, true); }
    };
  }

  // Écran de saisie : socle, puis ajouts de la catégorie ; joueur obligatoire.
  function _ouvrirMarq(evtId, perCourante) {
    var pal = document.getElementById('suivi-palette');
    if (!pal) return;
    if (!SuiviObs.charge) { SuiviObs.charger(function () { _ouvrirMarq(evtId, perCourante); }); return; }
    if (!SuiviMarq.charge) { SuiviMarq.charger(function () { _ouvrirMarq(evtId, perCourante); }); return; }
    var socle = (SuiviObs.catA && Array.isArray(SuiviObs.catA.actions_marquantes)) ? SuiviObs.catA.actions_marquantes : [];
    var opts = [];
    var h = '<div class="suivi-attrib">';
    h += '<div class="suivi-attrib__title">⭐ Action marquante — ' + escapeHtml(SuiviChrono.nomNous || 'Nous') + '</div>';
    h += '<div class="view-suivi__hint" style="text-align:left">Action individuelle qui a eu un impact positif ; le joueur est demandé ensuite.</div>';
    h += '<div class="suivi-obsb__grid" style="margin-top:10px">';
    socle.forEach(function (o) {
      opts.push({ uuid: o.uuid, libelle_court: o.libelle_court, icone: o.icone || '⭐', points: 0 });
      h += '<button type="button" class="suivi-obsb__btn" data-marq="' + (opts.length - 1) + '" title="' + escapeHtml(o.libelle_long || o.libelle_court) + '">' +
           escapeHtml((o.icone ? o.icone + ' ' : '') + o.libelle_court) + '</button>';
    });
    h += '</div>';
    if (Array.isArray(SuiviMarq.liste) && SuiviMarq.liste.length) {
      h += '<div class="suivi-palette__lbl" style="margin-top:12px;font-weight:600">Ajouts de la catégorie</div>';
      h += '<div class="suivi-obsb__grid">';
      SuiviMarq.liste.forEach(function (t) {
        opts.push({ uuid: _PREFIXE_MARQ + t.id, libelle_court: t.libelle, icone: '⭐', points: 0 });
        h += '<button type="button" class="suivi-obsb__btn" data-marq="' + (opts.length - 1) + '">' + escapeHtml('⭐ ' + t.libelle) + '</button>';
      });
      h += '</div>';
    }
    h += '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">' +
         (Array.isArray(SuiviMarq.liste) ? '<button type="button" class="suivi-chrono__btn" id="marq-gerer">⚙ Gérer les ajouts</button>' : '') +
         '<button type="button" class="suivi-chrono__btn" id="marq-retour">↩ Retour</button></div>';
    h += '</div>';
    pal.innerHTML = h;
    document.getElementById('marq-retour').addEventListener('click', function () { _peindrePalette(evtId, perCourante); });
    var g = document.getElementById('marq-gerer');
    if (g) g.addEventListener('click', function () { _ouvrirGestionFroid(evtId, perCourante, _cfgGestionMarq(evtId, perCourante)); });
    pal.querySelectorAll('[data-marq]').forEach(function (b) {
      b.addEventListener('click', function () {
        var obs = opts[+b.getAttribute('data-marq')];
        if (!obs) return;
        _ouvrirAttribution(evtId, perCourante, obs, {
          surRetour: function () { _ouvrirMarq(evtId, perCourante); },
          apresSaisie: function () { _ouvrirMarq(evtId, perCourante); }
        });
      });
    });
  }

  // Rapport : action × nombre, puis décompte par joueur (noms asynchrones).
  function _peindreMarqRapport(marq, cibleId) {
    SuiviMarq.charger(function () {
      var parAct = {}, parJ = {};
      marq.forEach(function (l) {
        var lib = _libMarq(l.observable_id) || l.observable_id;
        parAct[lib] = (parAct[lib] || 0) + 1;
        if (l.joueur_uuid) {
          var j = parJ[l.joueur_uuid] || (parJ[l.joueur_uuid] = { t: 0, d: {} });
          j.t += 1; j.d[lib] = (j.d[lib] || 0) + 1;
        }
      });
      var ids = Object.keys(parJ);
      var pNoms = (ids.length && window.SupabaseHub && typeof SupabaseHub._resolveNoms === 'function')
        ? SupabaseHub._resolveNoms(ids).catch(function () { return new Map(); }) : Promise.resolve(new Map());
      pNoms.then(function (map) {
        var box = document.getElementById(cibleId);
        if (!box) return;
        var acts = Object.keys(parAct).sort(function (a, b) { return (parAct[b] - parAct[a]) || a.localeCompare(b); });
        var h = '<table class="rapport-tab"><thead><tr><th>Action</th><th>Nombre</th></tr></thead><tbody>';
        acts.forEach(function (a) {
          h += '<tr><td>' + escapeHtml(a) + '</td><td class="rapport-tab__n">' + parAct[a] + '</td></tr>';
        });
        h += '</tbody></table>';
        if (ids.length) {
          var rows = ids.map(function (u) {
            var e = map && map.get ? map.get(u) : null;
            var n = e ? (((e.prenom || '').trim() + ' ' + (e.nom || '').trim()).trim()) : '';
            return { nom: n || _idCourt(u), j: parJ[u] };
          }).sort(function (a, b) { return (b.j.t - a.j.t) || a.nom.localeCompare(b.nom); });
          h += '<table class="rapport-tab" style="margin-top:8px"><thead><tr><th>Joueur</th><th>Total</th><th>Détail</th></tr></thead><tbody>';
          rows.forEach(function (r) {
            var det = Object.keys(r.j.d).sort(function (a, b) { return r.j.d[b] - r.j.d[a]; })
              .map(function (a) { return a + (r.j.d[a] > 1 ? ' ×' + r.j.d[a] : ''); }).join(' · ');
            h += '<tr><td>' + escapeHtml(r.nom) + '</td><td class="rapport-tab__n">' + r.j.t + '</td><td><small>' + escapeHtml(det) + '</small></td></tr>';
          });
          h += '</tbody></table>';
        }
        box.innerHTML = h;
      });
    });
  }

  // ════════════════════════════════════════════════════════════
  // v3.77 — SUIVI-VEO avenant « En-avant » (C14-e). En-avant et passe en
  // avant = observables du référentiel (famille faute_technique, v1.2.2),
  // saisis comme une faute (équipe, type, joueur facultatif, minute) mais
  // comptés à part. Ligne : 'obs-A-en-avant' / 'obs-A-passe-avant', 0 pt.
  // ════════════════════════════════════════════════════════════
  function _ouvrirFauteTech(evtId, perCourante) {
    var pal = document.getElementById('suivi-palette');
    if (!pal) return;
    if (!SuiviObs.charge) { SuiviObs.charger(function () { _ouvrirFauteTech(evtId, perCourante); }); return; }
    var types = (SuiviObs.catA && Array.isArray(SuiviObs.catA.faute_technique)) ? SuiviObs.catA.faute_technique : [];
    var campN = (SuiviSaisie.campFtech !== 'adverse');
    var actif = 'background:#1d9e75;border-color:#1d9e75;color:#fff';
    var h = '<div class="suivi-attrib">';
    h += '<div class="suivi-attrib__title">✋ En-avant / passe en avant</div>';
    h += '<div class="suivi-palette__action">' +
           '<span class="suivi-palette__lbl">Équipe</span>' +
           '<div class="suivi-palette__btns">' +
             '<button type="button" class="suivi-palette__btn suivi-palette__btn--nous" data-ftech-camp="notre"' + (campN ? ' style="' + actif + '"' : '') + '>' + escapeHtml(SuiviChrono.nomNous || 'Nous') + '</button>' +
             '<button type="button" class="suivi-palette__btn suivi-palette__btn--adv" data-ftech-camp="adverse"' + (!campN ? ' style="' + actif + '"' : '') + '>' + escapeHtml(SuiviChrono.nomAdv || 'Adversaire') + '</button>' +
           '</div>' +
         '</div>';
    if (!types.length) {
      h += '<div class="view-suivi__hint">Référentiel non à jour (observables-match.json v1.2.2 requis).</div>';
    } else {
      h += '<div class="suivi-obsb__grid" style="margin-top:10px">';
      types.forEach(function (o, idx) {
        h += '<button type="button" class="suivi-obsb__btn" data-ftech="' + idx + '">' +
             escapeHtml((o.icone ? o.icone + ' ' : '') + o.libelle_court) + '</button>';
      });
      h += '</div>';
    }
    h += '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">' +
         '<button type="button" class="suivi-chrono__btn" id="ftech-retour">↩ Retour</button></div>';
    h += '</div>';
    pal.innerHTML = h;

    pal.querySelectorAll('[data-ftech-camp]').forEach(function (b) {
      b.addEventListener('click', function () {
        SuiviSaisie.campFtech = (b.getAttribute('data-ftech-camp') === 'adverse') ? 'adverse' : 'notre';
        _ouvrirFauteTech(evtId, perCourante);
      });
    });
    document.getElementById('ftech-retour').addEventListener('click', function () { _peindrePalette(evtId, perCourante); });
    pal.querySelectorAll('[data-ftech]').forEach(function (b) {
      b.addEventListener('click', function () {
        var obs = types[parseInt(b.getAttribute('data-ftech'), 10)];
        if (!obs) return;
        if (SuiviSaisie.campFtech === 'adverse') {
          var ms = _minuteSaisie();
          if (!ms) return;
          _saisirObservable(evtId, {
            observableId: obs.uuid, categorieObs: 'A', valeurPoints: 0,
            equipeConcernee: 'adverse', minuteMatch: ms.minute, periode: ms.periode
          }, function () { _ouvrirFauteTech(evtId, perCourante); });
        } else {
          _ouvrirAttribution(evtId, perCourante, obs, {
            sansJoueur: true,
            surRetour: function () { _ouvrirFauteTech(evtId, perCourante); },
            apresSaisie: function () { _ouvrirFauteTech(evtId, perCourante); }
          });
        }
      });
    });
  }

  // Rapport : tableau type × équipe + minutes (synchrone).
  function _fautesTechTableHTML(ftech, nomNous, nomAdv) {
    var ordre = [], parType = {}, totN = 0, totA = 0;
    ftech.forEach(function (x) {
      var id = x.o.uuid;
      if (!parType[id]) { parType[id] = { o: x.o, nous: [], adv: [] }; ordre.push(id); }
      var m = (x.l.minute_match != null) ? (x.l.minute_match + "'") : '?';
      if (x.l.equipe_concernee === 'adverse') { parType[id].adv.push(m); totA += 1; }
      else { parType[id].nous.push(m); totN += 1; }
    });
    var h = '<table class="rapport-tab"><thead><tr><th>Action</th><th>' + escapeHtml(nomNous || 'Nous') +
            '</th><th>' + escapeHtml(nomAdv || 'Adv.') + '</th></tr></thead><tbody>';
    ordre.forEach(function (id) {
      var t = parType[id];
      h += '<tr><td>' + escapeHtml((t.o.icone ? t.o.icone + ' ' : '') + t.o.libelle_court) + '</td>' +
           '<td class="rapport-tab__n">' + t.nous.length + '</td><td class="rapport-tab__n">' + t.adv.length + '</td></tr>';
    });
    if (ordre.length > 1) {
      h += '<tr><td><strong>Total</strong></td><td class="rapport-tab__n"><strong>' + totN + '</strong></td>' +
           '<td class="rapport-tab__n"><strong>' + totA + '</strong></td></tr>';
    }
    h += '</tbody></table>';
    ordre.forEach(function (id) {
      var t = parType[id];
      var parts = [];
      if (t.nous.length) parts.push(escapeHtml(nomNous || 'Nous') + ' : ' + escapeHtml(t.nous.join(', ')));
      if (t.adv.length) parts.push(escapeHtml(nomAdv || 'Adv.') + ' : ' + escapeHtml(t.adv.join(', ')));
      h += '<p class="view-suivi__hint" style="text-align:left">' + escapeHtml(t.o.libelle_court) +
           ' — minutes · ' + parts.join(' · ') + '</p>';
    });
    return h;
  }

  // Rapport : ajoute le détail par joueur (nous), noms résolus en asynchrone.
  function _peindreFautesTechRapport(ftech, cibleId, nomNous, nomAdv) {
    var parJoueur = {};
    ftech.forEach(function (x) {
      if (x.l.equipe_concernee !== 'adverse' && x.l.joueur_uuid) {
        parJoueur[x.l.joueur_uuid] = (parJoueur[x.l.joueur_uuid] || 0) + 1;
      }
    });
    var uuids = Object.keys(parJoueur);
    if (!uuids.length) return;
    var pNoms = (window.SupabaseHub && typeof SupabaseHub._resolveNoms === 'function')
      ? SupabaseHub._resolveNoms(uuids).catch(function () { return new Map(); }) : Promise.resolve(new Map());
    pNoms.then(function (map) {
      var box = document.getElementById(cibleId);
      if (!box) return;
      var lst = uuids.sort(function (a, b) { return parJoueur[b] - parJoueur[a]; }).map(function (u) {
        var e = map && map.get ? map.get(u) : null;
        var n = e ? (((e.prenom || '').trim() + ' ' + (e.nom || '').trim()).trim()) : '';
        return (n || _idCourt(u)) + ' ' + parJoueur[u];
      });
      box.insertAdjacentHTML('beforeend', '<p class="view-suivi__hint" style="text-align:left">Par joueur (' +
        escapeHtml(nomNous || 'nous') + ') : ' + escapeHtml(lst.join(' · ')) + '</p>');
    });
  }

  // Rapport : fautes par type (nous / adverse) + par joueur (nous).
  function _peindreFautesRapport(fautes, cibleId, nomNous, nomAdv) {
    var box = document.getElementById(cibleId);
    if (!box) return;
    SuiviFautes.charger(function () {
      var parType = {}, parJoueur = {}, totN = 0, totA = 0;
      fautes.forEach(function (l) {
        var id = l.observable_id.slice(_PREFIXE_FAUTE.length);
        if (!parType[id]) parType[id] = { nous: 0, adv: 0 };
        if (l.equipe_concernee === 'adverse') { parType[id].adv += 1; totA += 1; }
        else {
          parType[id].nous += 1; totN += 1;
          _joueursDeLigne(l).forEach(function (u) { parJoueur[u] = (parJoueur[u] || 0) + 1; });   // v3.91
        }
      });
      var ids = Object.keys(parType).sort(function (a, b) {
        return (parType[b].nous + parType[b].adv) - (parType[a].nous + parType[a].adv);
      });
      var h = '<table class="rapport-tab"><thead><tr><th>Faute</th><th>' + escapeHtml(nomNous || 'Nous') +
              '</th><th>' + escapeHtml(nomAdv || 'Adv.') + '</th></tr></thead><tbody>';
      ids.forEach(function (id) {
        h += '<tr><td>' + escapeHtml(SuiviFautes.libelles[id] || 'Type retiré') + '</td>' +
             '<td class="rapport-tab__n">' + parType[id].nous + '</td><td class="rapport-tab__n">' + parType[id].adv + '</td></tr>';
      });
      h += '<tr><td><strong>Total</strong></td><td class="rapport-tab__n"><strong>' + totN + '</strong></td>' +
           '<td class="rapport-tab__n"><strong>' + totA + '</strong></td></tr></tbody></table>';
      var uuids = Object.keys(parJoueur);
      if (!uuids.length) { box.innerHTML = h; return; }
      var pNoms = (window.SupabaseHub && typeof SupabaseHub._resolveNoms === 'function')
        ? SupabaseHub._resolveNoms(uuids).catch(function () { return new Map(); }) : Promise.resolve(new Map());
      pNoms.then(function (map) {
        var lst = uuids.sort(function (a, b) { return parJoueur[b] - parJoueur[a]; }).map(function (u) {
          var e = map && map.get ? map.get(u) : null;
          var n = e ? (((e.prenom || '').trim() + ' ' + (e.nom || '').trim()).trim()) : '';
          return (n || _idCourt(u)) + ' ' + parJoueur[u];
        });
        box.innerHTML = h + '<p class="view-suivi__hint" style="text-align:left">Par joueur (' +
          escapeHtml(nomNous || 'nous') + ') : ' + escapeHtml(lst.join(' · ')) + '</p>';
      });
    });
  }

  // L3a/b — enregistre un observable (voie coach) puis rafraîchit le score.
  // onApres : callback optionnel après succès (ex. retour à la palette).
  function _saisirObservable(evtId, obs, onApres) {
    if (SuiviChrono.busy) return;
    if (!window.SupabaseHub || !SupabaseHub.insererObservableCoach) return;
    // v3.81 — temps VEO saisi joint à l'action (S3).
    if (obs && obs.timecodeVideo === undefined) {
      var tc = _timecodeCourant(obs);
      if (tc) obs.timecodeVideo = tc;
    }
    // v3.91 — joueurs associés (faute à plusieurs) : posés après l'insertion.
    var assoc = (obs && Array.isArray(obs.joueursAssocies)) ? obs.joueursAssocies.filter(Boolean) : [];
    if (obs) delete obs.joueursAssocies;
    SuiviChrono.busy = true;
    SupabaseHub.insererObservableCoach(evtId, obs).then(function (res) {
      if (!res || !res.ok) {
        SuiviChrono.busy = false;
        window.alert('Saisie impossible : ' + ((res && res.error) || 'erreur inconnue'));
        return;
      }
      var idL = res.data && res.data.id;
      var pAssoc = (assoc.length && idL && typeof SupabaseHub.definirJoueursAssocies === 'function')
        ? SupabaseHub.definirJoueursAssocies(evtId, idL, assoc).then(function (r) {
            if (!r || !r.ok) window.alert('Action enregistrée, mais les autres joueurs n\'ont pas pu être rattachés : ' +
                                          ((r && r.error) || 'erreur inconnue') + '\nCorrige-la avec « modifier ».');
          })
        : Promise.resolve();
      pAssoc.then(function () {
        SuiviChrono.busy = false;
        // L4 — rafraîchir score + historique (relecture chronologie).
        _rafraichirScoreEtHistorique(evtId);
        if (typeof onApres === 'function') onApres();
      });
    });
  }

  // v3.72 (T3) — CORRIGER une ligne : formulaire complet (type, équipe,
  // joueur(s), minute, période). Enregistrer = recréer la ligne corrigée PUIS
  // annuler l'ancienne (jamais de DELETE ; corriger_observable_coach n'existe
  // pas en base — sonde L0 S1). Ordre volontaire : en cas d'échec de
  // l'annulation, on a un doublon visible plutôt qu'une perte.
  function _ouvrirEdition(evtId, ligne) {
    var pal = document.getElementById('suivi-palette');
    if (!pal || !ligne || !ligne.id) return;
    if (!SuiviObs.charge) { SuiviObs.charger(function () { _ouvrirEdition(evtId, ligne); }); return; }
    var plats = SuiviObs.plats().filter(function (p) {
      return !(p.famille === 'jeu_collectif' && p.o.legacy === true) || p.o.uuid === ligne.observable_id;
    });
    var titresFam = { score: 'Score', score_rate: 'Tentatives ratées', discipline: 'Discipline',
                      technique: 'Discipline', mouvement: 'Mouvement', conquete: 'Conquête',
                      jeu_collectif: 'Jeu collectif (ancien)',
                      faute_technique: 'En-avant / passe en avant',     // v3.77
                      jeu_au_pied: 'Jeu au pied',                       // v3.80
                      actions_marquantes: 'Actions marquantes' };       // v3.90
    var connu = plats.some(function (p) { return p.o.uuid === ligne.observable_id; }) ||
      (ligne.observable_id.indexOf(_PREFIXE_FAUTE) === 0 && Array.isArray(SuiviFautes.liste) &&
       SuiviFautes.liste.some(function (t) { return _PREFIXE_FAUTE + t.id === ligne.observable_id; })) ||
      (Array.isArray(SuiviMarq.liste) &&                                                   // v3.90
       SuiviMarq.liste.some(function (t) { return _PREFIXE_MARQ + t.id === ligne.observable_id; }));
    var optType = '';
    if (!connu) {
      var refL = SuiviObs.libelle(ligne.observable_id);
      optType += '<option value="' + escapeHtml(ligne.observable_id) + '" selected>' +
                 escapeHtml((refL && refL.libelle) || ligne.observable_id) + ' (actuel)</option>';
    }
    var famCour = null;
    plats.forEach(function (p) {
      var titre = titresFam[p.famille] || p.famille;
      if (titre !== famCour) {
        if (famCour !== null) optType += '</optgroup>';
        optType += '<optgroup label="' + escapeHtml(titre) + '">';
        famCour = titre;
      }
      var lib = ((p.famille === 'conquete' || p.famille === 'jeu_au_pied') && p.o.libelle_long) ? p.o.libelle_long : p.o.libelle_court;
      optType += '<option value="' + escapeHtml(p.o.uuid) + '"' + (p.o.uuid === ligne.observable_id ? ' selected' : '') + '>' +
                 escapeHtml(lib) + '</option>';
    });
    if (famCour !== null) optType += '</optgroup>';
    // v3.76 — types de faute de la pioche (catégorie du match).
    if (Array.isArray(SuiviFautes.liste) && SuiviFautes.liste.length) {
      optType += '<optgroup label="Fautes">';
      SuiviFautes.liste.forEach(function (t) {
        var v = _PREFIXE_FAUTE + t.id;
        optType += '<option value="' + escapeHtml(v) + '"' + (v === ligne.observable_id ? ' selected' : '') + '>' +
                   escapeHtml('Faute — ' + t.libelle) + '</option>';
      });
      optType += '</optgroup>';
    }
    // v3.90 — actions marquantes ajoutées par la catégorie.
    if (Array.isArray(SuiviMarq.liste) && SuiviMarq.liste.length) {
      optType += '<optgroup label="Actions marquantes (catégorie)">';
      SuiviMarq.liste.forEach(function (t) {
        var v = _PREFIXE_MARQ + t.id;
        optType += '<option value="' + escapeHtml(v) + '"' + (v === ligne.observable_id ? ' selected' : '') + '>' +
                   escapeHtml(t.libelle) + '</option>';
      });
      optType += '</optgroup>';
    }

    var effectif = _effectifPourSaisie();
    function optJoueurs(choisi, nomSecours) {
      var h = '<option value="">— aucun (équipe) —</option>';
      var trouve = false;
      effectif.forEach(function (jo) {
        var sel = (jo.uuid === choisi);
        if (sel) trouve = true;
        h += '<option value="' + escapeHtml(jo.uuid || '') + '"' + (sel ? ' selected' : '') + '>' +
             escapeHtml(String(jo.num || '?') + ' · ' + _nomJoueur(jo)) + '</option>';
      });
      if (choisi && !trouve) {
        h += '<option value="' + escapeHtml(choisi) + '" selected>' + escapeHtml(nomSecours || 'Joueur hors compo') + '</option>';
      }
      return h;
    }
    var minute = (ligne.minute_match != null) ? ligne.minute_match : '';
    var per = ligne.periode || 1;
    var row = function (lbl, id, champ) {
      return '<div class="suivi-chrono__config-row"><label for="' + id + '">' + lbl + '</label>' + champ + '</div>';
    };
    var html = '<div class="suivi-attrib">';
    html += '<div class="suivi-attrib__title">✎ Modifier l\'action</div>';
    html += '<div class="suivi-chrono__config" style="max-width:none">';
    html += row('Action', 'ed-type', '<select id="ed-type" style="' + _STYLE_SELECT + ';max-width:60%">' + optType + '</select>');
    html += row('Équipe <small>(conquête : qui lance)</small>', 'ed-equipe',
      '<select id="ed-equipe" style="' + _STYLE_SELECT + '">' +
        '<option value="notre"' + (ligne.equipe_concernee !== 'adverse' ? ' selected' : '') + '>' + escapeHtml(SuiviChrono.nomNous || 'Nous') + '</option>' +
        '<option value="adverse"' + (ligne.equipe_concernee === 'adverse' ? ' selected' : '') + '>' + escapeHtml(SuiviChrono.nomAdv || 'Adversaire') + '</option>' +
      '</select>');
    html += row('Joueur <small>(sortant pour un remplacement)</small>', 'ed-joueur',
      '<select id="ed-joueur" style="' + _STYLE_SELECT + ';max-width:60%">' + optJoueurs(ligne.joueur_uuid, ligne.nom_court) + '</select>');
    // v3.91 (D2-A) — faute : autres joueurs rattachés.
    var assocL = Array.isArray(ligne.joueurs_associes) ? ligne.joueurs_associes : [];
    html += '<div id="ed-assoc-row">' + row('Autres joueurs <small>(faute)</small>', 'ed-assoc',
      '<div id="ed-assoc" style="display:flex;flex-wrap:wrap;gap:4px 12px;max-width:60%">' +
        effectif.map(function (jo) {
          return '<label style="white-space:nowrap"><input type="checkbox" data-ed-assoc="' + escapeHtml(jo.uuid || '') + '"' +
                 (assocL.indexOf(jo.uuid) >= 0 ? ' checked' : '') + '> ' + escapeHtml(String(jo.num || '?') + ' · ' + _nomJoueur(jo)) + '</label>';
        }).join('') + '</div>') + '</div>';
    html += '<div id="ed-entrant-row">' + row('Entrant', 'ed-entrant',
      '<select id="ed-entrant" style="' + _STYLE_SELECT + ';max-width:60%">' + optJoueurs(ligne.joueur_uuid_entrant, ligne.nom_court_entrant) + '</select>') + '</div>';
    html += row('Minute', 'ed-minute', '<input id="ed-minute" type="number" min="0" max="200" value="' + minute + '">');
    html += row('Période', 'ed-periode', '<select id="ed-periode" style="' + _STYLE_SELECT + '">' + _optionsPeriodes(per) + '</select>');
    // v3.81 — temps VEO de la ligne (conservé à la correction, modifiable).
    var secL = _intervalVersSec(ligne.timecode_video);
    html += row('Temps VEO <small>(mm:ss, facultatif)</small>', 'ed-tveo',
      '<input id="ed-tveo" type="text" inputmode="numeric" placeholder="mm:ss" value="' + escapeHtml(secL !== null ? _fmtTempsVeo(secL) : '') + '">');
    html += '</div>';
    html += '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">' +
            '<button type="button" class="suivi-chrono__btn suivi-chrono__btn--primary" id="ed-ok">Enregistrer la correction</button>' +
            '<button type="button" class="suivi-chrono__btn" id="ed-retour">↩ Retour</button></div>';
    html += '<div class="view-suivi__hint" style="text-align:left">L\'action d\'origine sera annulée (barrée, conservée) et remplacée par la version corrigée.</div>';
    html += '</div>';
    pal.innerHTML = html;
    if (pal.scrollIntoView) pal.scrollIntoView({ behavior: 'smooth', block: 'start' });

    var selType = document.getElementById('ed-type');
    var selEq = document.getElementById('ed-equipe');
    var selJ = document.getElementById('ed-joueur');
    var selE = document.getElementById('ed-entrant');
    var rowE = document.getElementById('ed-entrant-row');
    var inpM = document.getElementById('ed-minute');
    var selP = document.getElementById('ed-periode');
    function majVisibilite() {
      var t = SuiviObs.trouver(selType.value);
      var adverse = (selEq.value === 'adverse');
      var sansJoueur = adverse || (t && t.famille === 'conquete') ||
                       (t && t.famille === 'jeu_collectif');
      selJ.disabled = !!sansJoueur;
      if (rowE) rowE.style.display = (selType.value === 'obs-A-substitution' && !adverse) ? '' : 'none';
      var rowA = document.getElementById('ed-assoc-row');   // v3.91
      if (rowA) rowA.style.display = (selType.value.indexOf(_PREFIXE_FAUTE) === 0 && !adverse) ? '' : 'none';
    }
    selType.addEventListener('change', majVisibilite);
    selEq.addEventListener('change', majVisibilite);
    inpM.addEventListener('input', function () {
      var v = parseInt(inpM.value, 10);
      if (v >= 0) selP.value = String(_periodeDeMinute(v));
    });
    // v3.81 — temps VEO tapé → minute + période recalculées (si repères réglés).
    var inpT = document.getElementById('ed-tveo');
    if (inpT) inpT.addEventListener('input', function () {
      var sec = _parseTempsVeo(inpT.value);
      var r = (sec !== null) ? _minuteDepuisVeo(evtId, sec) : null;
      if (r) { inpM.value = String(r.minute); selP.value = String(r.periode); }
    });
    majVisibilite();

    document.getElementById('ed-retour').addEventListener('click', function () { _peindreChrono(); });
    document.getElementById('ed-ok').addEventListener('click', function () {
      var uuidType = selType.value;
      var t = SuiviObs.trouver(uuidType);
      var m = parseInt(inpM.value, 10);
      if (!(m >= 0)) { window.alert('Indique la minute.'); return; }
      var adverse = (selEq.value === 'adverse');
      var sansJoueur = adverse || (t && (t.famille === 'conquete' || t.famille === 'jeu_collectif'));
      var estSub = (uuidType === 'obs-A-substitution') && !adverse;
      var estFaute = (uuidType.indexOf(_PREFIXE_FAUTE) === 0) ||  // v3.76
                     (!t && uuidType.indexOf(_PREFIXE_MARQ) === 0);  // v3.90 — ajout catégorie : 0 pt
      var payload = {
        observableId: uuidType,
        categorieObs: (uuidType.indexOf('obs-B-') === 0) ? 'B' : ((t || estFaute) ? 'A' : (ligne.categorie_obs || 'A')),
        // Points : ceux du référentiel ; type inconnu (Cat B, ancien) → inchangés.
        valeurPoints: estFaute ? 0 : (t ? ((typeof t.o.points === 'number') ? t.o.points : 0)
                        : ((typeof ligne.valeur_points === 'number') ? ligne.valeur_points : 0)),
        equipeConcernee: adverse ? 'adverse' : 'notre',
        joueurUuid: sansJoueur ? null : (selJ.value || null),
        joueurUuidEntrant: estSub ? (selE.value || null) : null,
        minuteMatch: m,
        periode: parseInt(selP.value, 10) || _periodeDeMinute(m)
      };
      // v3.81 — temps VEO : conservé / corrigé ; vide = aucun.
      var rawT = inpT ? (inpT.value || '').trim() : '';
      if (rawT) {
        var secT = _parseTempsVeo(rawT);
        if (secT === null) { window.alert('Temps VEO illisible : « ' + rawT + ' » (format mm:ss).'); return; }
        payload.timecodeVideo = _secVersInterval(secT);
      }
      // v3.91 — faute de notre équipe : autres joueurs cochés.
      var assocE = [];
      if (estFaute && uuidType.indexOf(_PREFIXE_FAUTE) === 0 && !adverse) {
        pal.querySelectorAll('[data-ed-assoc]').forEach(function (c) {
          var u = c.getAttribute('data-ed-assoc');
          if (c.checked && u && u !== payload.joueurUuid) assocE.push(u);
        });
        if (assocE.length && !payload.joueurUuid) { payload.joueurUuid = assocE.shift(); }
      }
      if (SuiviChrono.busy) return;
      if (!window.SupabaseHub || !SupabaseHub.insererObservableCoach || !SupabaseHub.annulerObservableCoach) return;
      SuiviChrono.busy = true;
      SupabaseHub.insererObservableCoach(evtId, payload).then(function (res) {
        if (!res || !res.ok) {
          SuiviChrono.busy = false;
          window.alert('Correction impossible : ' + ((res && res.error) || 'erreur inconnue'));
          return;
        }
        var idN = res.data && res.data.id;
        var pAs = (assocE.length && idN && typeof SupabaseHub.definirJoueursAssocies === 'function')
          ? SupabaseHub.definirJoueursAssocies(evtId, idN, assocE).catch(function () { return null; })
          : Promise.resolve(null);
        return pAs.then(function () { return SupabaseHub.annulerObservableCoach(evtId, ligne.id); }).then(function (r2) {
          SuiviChrono.busy = false;
          if (!r2 || !r2.ok) {
            window.alert('La version corrigée est enregistrée, mais l\'ancienne ligne n\'a pas pu être annulée : ' +
                         ((r2 && r2.error) || 'erreur inconnue') + '\nAnnule-la à la main dans l\'historique.');
          }
          _rafraichirScoreEtHistorique(evtId);
          _peindreChrono();
        });
      });
    });
  }

  // Lit les durées saisies dans le formulaire de config (champs .chrono-duree).
  function _lireDureesConfig() {
    var inputs = document.querySelectorAll('#chrono-durees .chrono-duree');
    var arr = [];
    inputs.forEach(function (inp) {
      var v = parseInt(inp.value, 10);
      arr.push(v > 0 ? v : 30);
    });
    return arr.length ? arr : [30, 30];
  }

  // Exécute une action chrono (voie coach) puis relit l'état et repeint.
  // Garde anti-double-clic. onApres = callback optionnel après succès.
  function _actionChrono(evtId, action, opts, onApres) {
    if (SuiviChrono.busy) return;
    if (!window.SupabaseHub || !SupabaseHub.actionChronoCoach) return;
    SuiviChrono.busy = true;
    SupabaseHub.actionChronoCoach(evtId, action, opts || undefined).then(function (res) {
      SuiviChrono.busy = false;
      if (!res || !res.ok) {
        window.alert('Action chrono impossible : ' + ((res && res.error) || 'erreur inconnue'));
        return;
      }
      if (typeof onApres === 'function') { onApres(); return; }
      _rafraichirChrono(evtId, true);
    });
  }
  // régénérés) → câblage unique au boot. Clic = set viewMode +
  // is-active + re-rendu de l'éditeur. Le HTML retire le is-active
  // codé en dur (piloté ici). Robuste si les boutons sont absents.
  function bindViewTabs() {
    const tabs = document.querySelectorAll('.view-tabs__tab');
    if (!tabs || tabs.length < 2) return;
    const setMode = function (mode, clickedTab) {
      State.viewMode = mode;
      // L2/3a — en quittant l'onglet Suivi, stopper le tick d'affichage
      // (le chrono continue en base ; l'affichage resync au retour).
      if (mode !== 'suivi' && typeof SuiviChrono !== 'undefined') SuiviChrono.desarmer();
      tabs.forEach(function (t) { t.classList.remove('is-active'); });
      clickedTab.classList.add('is-active');
      renderEditorArea();
    };
    // Convention HTML : 1er onglet = Liste, 2e = Terrain, 3e = Suivi (L1).
    tabs[0].addEventListener('click', function () { setMode('liste', tabs[0]); });
    tabs[1].addEventListener('click', function () { setMode('terrain', tabs[1]); });
    if (tabs[2]) {
      tabs[2].addEventListener('click', function () { setMode('suivi', tabs[2]); });
    }
    // pt 53 — 4e onglet « Rapport » (lecture seule du déduit).
    if (tabs[3]) {
      tabs[3].addEventListener('click', function () { setMode('rapport', tabs[3]); });
    }
    // État initial cohérent avec State.viewMode (défaut 'liste').
    tabs.forEach(function (t) { t.classList.remove('is-active'); });
    var initialTab = tabs[0];
    if (State.viewMode === 'terrain') initialTab = tabs[1];
    else if (State.viewMode === 'suivi' && tabs[2]) initialTab = tabs[2];
    else if (State.viewMode === 'rapport' && tabs[3]) initialTab = tabs[3];
    initialTab.classList.add('is-active');
  }

  // v3.65 — UX-SUIVI-TERRAIN-IMMERSIF : mode plein écran pour TOUS les onglets.
  // Toggle d'une classe body.editor-immersif (le CSS fait tout le masquage :
  // topbar/parcours/onglets compos/effectif cachés, #editor-area pleine largeur,
  // la barre view-tabs reste pour naviguer entre vues). Sortie : ✕ flottant,
  // re-clic sur le bouton (toggle) ou touche Échap. Aucune autre logique touchée.
  function bindFullscreen() {
    var btn = document.getElementById('btn-fullscreen');
    var exitBtn = document.getElementById('btn-immersif-exit');
    if (!btn) return;
    function setImmersif(on) {
      document.body.classList.toggle('editor-immersif', on);
      btn.classList.toggle('is-on', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      btn.textContent = on ? '⛶ Réduire' : '⛶ Plein écran';
    }
    btn.addEventListener('click', function () {
      setImmersif(!document.body.classList.contains('editor-immersif'));
    });
    if (exitBtn) {
      exitBtn.addEventListener('click', function () { setImmersif(false); });
    }
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && document.body.classList.contains('editor-immersif')) {
        setImmersif(false);
      }
    });
  }

  // ════════════════════════════════════════════════════════════
  // v3.23 — EXPORT IMAGE (réseaux sociaux). Bouton « Image » à côté
  // des onglets. Collecte la compo COURANTE (titulaires + remplaçants)
  // et délègue le rendu Canvas au module autonome window.CompoExport.
  // N'altère aucune fonction d'écriture/rendu existante.
  // ════════════════════════════════════════════════════════════
  // Classe un poste en ligne d'affichage : avants (1-8), charnière
  // (9-10), arrières (11-15). Dérivé de numero_xv (robuste, multi-format).
  function _ligneDePoste(poste) {
    var n = poste && poste.numero_xv ? Number(poste.numero_xv) : 99;
    if (n <= 8) return 'av';
    if (n <= 10) return 'ch';
    return 'ar';
  }

  // v4.00 — NOM-FICHIER-EXPORT (17/12/2026, demande Manu : nom de fichier
  // lisible, niveau Nat/Reg visible). Slug = AAAA-MM-JJ (date locale de
  // l'évènement) + équipe en libellé court (« M16 - Nat » → m16-nat, porte le
  // niveau ; repli nom officiel) + « vs-adversaire ». Adversaire : unique en
  // base, sinon texte après « VS » dans le libellé de l'évènement (beaucoup de
  // matchs n'ont pas d'adversaire saisi), sinon libellé de l'évènement
  // (plateau, tournoi). Morceau adversaire limité à 40 caractères. Accents
  // retirés. Compo sans évènement : équipe seule.
  function _slugFichierExport(evt, adversaire, equipe) {
    function sl(t) {
      return String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
        .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    }
    function court(t) { return sl(t).slice(0, 40).replace(/-+$/, ''); }
    var morceaux = [];
    if (evt && evt.date_debut) {
      var d = new Date(evt.date_debut);
      if (!isNaN(d)) {
        morceaux.push(d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') +
          '-' + String(d.getDate()).padStart(2, '0'));
      }
    }
    morceaux.push(sl(equipe || 'compo'));
    var lib = (evt && evt.libelle) ? String(evt.libelle) : '';
    var mVs = lib.match(/\bvs\b\s*(.+)$/i);
    if (adversaire) morceaux.push('vs-' + court(adversaire));
    else if (mVs && mVs[1].trim()) morceaux.push('vs-' + court(mVs[1]));
    else if (lib) morceaux.push(court(lib));
    return morceaux.filter(function (m) { return !!m; }).join('-') || 'compo';
  }

  async function _collecterDonneesExport() {
    var ctx = State.evenementEquipeContext;
    var evt = ctx && ctx.evenement ? ctx.evenement : null;
    var eq  = ctx && ctx.equipe ? ctx.equipe : null;

    // Titulaires triés par numero_xv du poste (1→15) ; remplaçants par ordre.
    // v3.98 (COMPO-HORS-FORMAT, D2) : un titulaire resté sur un poste absent
    // du format de la rencontre n'est pas exporté comme titulaire.
    var _horsFmt = new Set(_titulairesHorsFormat().map(function (cj) { return cj.id; }));
    var tit = State.compoJoueurs
      .filter(function (cj) { return cj.role === 'titulaire' && !_horsFmt.has(cj.id); })
      .map(function (cj) {
        var p = getPoste(cj.poste_id) || {};
        var j = getJoueurVivier(cj.joueur_id) || {};
        return {
          num: (cj.numero_maillot != null ? cj.numero_maillot : (p.numero_xv || '')),
          ordre: p.numero_xv || 99,
          uuid: cj.joueur_id || null,
          nom: (j.nom || '').trim(),
          prenom: (j.prenom || '').trim(),
          poste: (p.libelle_long || p.libelle_court || p.code || ''),
          code: (p.code || ''),
          club: (j.club_principal_nom_court || '').toUpperCase(),
          clubCouleur: (function () { var e = _CLUBS_ENTENTE[_clubKey(j.club_principal_nom_court)]; return e ? e.couleur : null; })(),
          ligne: _ligneDePoste(p),
          capitaine: !!cj.est_capitaine,
          photoUrl: null
        };
      })
      .sort(function (a, b) { return a.ordre - b.ordre; });

    // v3.97 (EXPORT-PLACE-LIBRE, D1) — un poste du format non pourvu reste
    // dans l'export sous forme de place libre (numéro + poste, sans joueur),
    // au lieu de disparaître. Uniquement les postes réellement déclarés pour
    // le format (formats_applicables) : si la base n'en déclare aucun, rien
    // n'est ajouté (pas de repli sur tout le référentiel).
    (function () {
      var fmt = _formatCourant();
      var postesFmt = (Array.isArray(State.postes) ? State.postes : []).filter(function (p) {
        return Array.isArray(p.formats_applicables) && p.formats_applicables.indexOf(fmt) !== -1;
      });
      if (!postesFmt.length) return;
      var pourvus = new Set(State.compoJoueurs
        .filter(function (cj) { return cj.role === 'titulaire'; })
        .map(function (cj) { return String(cj.poste_id); }));
      // Même ordre que la feuille (_postesCourants) : rang dans le format.
      var rang = new Map();
      _postesCourants().forEach(function (p, idx) { rang.set(String(p.id), idx); });
      postesFmt.forEach(function (p) {
        if (pourvus.has(String(p.id))) return;
        var idx = rang.has(String(p.id)) ? rang.get(String(p.id)) : 0;
        tit.push({
          num: _numeroTitulaire(p, idx),
          ordre: p.numero_xv || 99,
          uuid: null, nom: '', prenom: '',
          poste: (p.libelle_long || p.libelle_court || p.code || ''),
          code: (p.code || ''),
          club: '', clubCouleur: null,
          ligne: _ligneDePoste(p),
          capitaine: false, photoUrl: null,
          libre: true
        });
      });
      tit.sort(function (a, b) { return a.ordre - b.ordre; });
    })();

    var remBruts = State.compoJoueurs
      .filter(function (cj) { return cj.role === 'remplacant'; })
      .sort(function (a, b) {
        return (a.ordre_remplacement || a.numero_maillot || 99) -
               (b.ordre_remplacement || b.numero_maillot || 99);
      })
      .map(function (cj, idx) {
        var j = getJoueurVivier(cj.joueur_id) || {};
        return {
          num: (cj.numero_maillot != null ? cj.numero_maillot : (_numDepartRemplacants() + idx)),
          nom: nomJoueurCompact(cj),
          nomSeul: (j.nom || '').trim().toUpperCase(),  // v3.94 — modèle « MOM photos »
          uuid: cj.joueur_id || null,                   // v3.95 — drapeau « Formé au MOM »
          formeClub: false
        };
      });
    // v3.97 (EXPORT-PLACE-LIBRE, D3) — compléter jusqu'au banc du FORMAT
    // (10 en XII, 8 en XV…) avec des places libres numérotées comme la
    // feuille (15→24 en XII, 16→23 en XV) au lieu de 8 places 16→23 en dur.
    // Un banc déjà plus garni que le format est transmis en entier.
    var rem = [];
    var nbBanc = Math.max(_nbRemplacantsCourant(), remBruts.length);
    var numBanc0 = _numDepartRemplacants();
    var numsPris = new Set(remBruts.map(function (r) { return r.num; }));
    var numLibre = numBanc0;
    for (var i = 0; i < nbBanc; i++) {
      if (remBruts[i]) { rem.push(remBruts[i]); continue; }
      while (numsPris.has(numLibre)) numLibre++;
      numsPris.add(numLibre);
      rem.push({ num: numLibre, nom: '–', libre: true });
    }

    // Méta : titre, sous-titre (équipe), compétition/date/lieu.
    var titre = (eq && (eq.nom_officiel || eq.libelle_court)) || 'COMPOSITION';
    var sousTitre = (eq && eq.libelle_court) ? eq.libelle_court : '';
    var meta1 = evt ? (evt.libelle || '') : '';
    var dateStr = evt && evt.date_debut ? new Date(evt.date_debut).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
    var meta2 = dateStr;

    // Staff = encadrants de l'évènement (décision Manu : pas de staff propre à la
    // compo en base). Source : getEvenementWithEncadrants (RPC déployée, recettée).
    // Dégradation honnête : si pas d'évènement, pas de RPC ou erreur → staff vide,
    // l'export n'affiche simplement pas de bloc staff.
    var staff = [];
    try {
      if (evt && evt.id && window.SupabaseHub && SupabaseHub.getEvenementWithEncadrants) {
        var evtFull = await SupabaseHub.getEvenementWithEncadrants(evt.id);
        var encs = (evtFull && Array.isArray(evtFull.encadrants)) ? evtFull.encadrants : [];
        staff = encs.map(function (e) {
          return {
            nom: (e.nom || '').trim(),
            prenom: (e.prenom || '').trim(),
            roles: Array.isArray(e.roles_encadrement) ? e.roles_encadrement : []
          };
        }).filter(function (s) { return s.nom; });
      }
    } catch (err) {
      console.warn('MOM Hub: collecte staff export échouée (non bloquant)', err);
      staff = [];
    }

    // Photos titulaires (versions Offload). Chaîne RGPD-safe : getPhotosSignedUrls
    // renvoie une Map ne contenant QUE les joueurs ayant droit + photo. Les autres
    // restent photoUrl=null → repli initiales côté rendu. Dégradation honnête :
    // pas de SupabaseHub / erreur → aucune photo, l'export bascule tout en initiales.
    try {
      if (window.SupabaseHub && SupabaseHub.getPhotosSignedUrls) {
        var idsPhotos = tit.map(function (t) { return t.uuid; })
                           .filter(function (u) { return !!u; });
        if (idsPhotos.length) {
          var mapPhotos = await SupabaseHub.getPhotosSignedUrls(idsPhotos);
          if (mapPhotos && mapPhotos.size) {
            tit.forEach(function (t) {
              if (t.uuid && mapPhotos.has(t.uuid)) t.photoUrl = mapPhotos.get(t.uuid);
            });
          }
        }
      }
    } catch (err) {
      console.warn('MOM Hub: collecte photos export échouée (non bloquant)', err);
    }

    // v3.95 — FORME-AU-MOM L2 : drapeau « Formé au MOM » (astérisque de
    // l'export « MOM photos »). Dégradation honnête : erreur → aucun drapeau.
    tit.forEach(function (t) { t.formeClub = false; });
    try {
      if (window.SupabaseHub && typeof SupabaseHub.getFormesAuClub === 'function') {
        var idsForm = tit.map(function (t) { return t.uuid; })
          .concat(remBruts.map(function (r) { return r.uuid; }))
          .filter(function (u) { return !!u; });
        if (idsForm.length) {
          var setForm = await SupabaseHub.getFormesAuClub(idsForm);
          tit.forEach(function (t) { t.formeClub = !!(t.uuid && setForm.has(t.uuid)); });
          remBruts.forEach(function (r) { r.formeClub = !!(r.uuid && setForm.has(r.uuid)); });
        }
      }
    } catch (err) {
      console.warn('MOM Hub: collecte « Formé au MOM » export échouée (non bloquant)', err);
    }

    // v3.87 — saison active pour le pied de page de l'export (fin du
    // « SAISON 2025/2026 » en dur côté compo-export.js). Dégradation honnête :
    // pas de RPC / erreur → libellé absent, l'export omet simplement la saison.
    var saisonLibelle = '';
    try {
      if (window.SupabaseHub && typeof SupabaseHub.getSaisonActive === 'function') {
        var sa = await SupabaseHub.getSaisonActive();
        if (sa && sa.libelle) saisonLibelle = String(sa.libelle);
      }
    } catch (err) {
      console.warn('MOM Hub: collecte saison export échouée (non bloquant)', err);
    }

    // v3.94 — modèle « MOM photos » : adversaire unique et heure du match.
    // Heure : seulement si date_debut porte une heure (les évènements sans heure
    // sont stockés à minuit UTC) → sinon vide, jamais d'heure inventée.
    var adversaire = '';
    try {
      var advs = ctx && ctx.evenement_equipe && Array.isArray(ctx.evenement_equipe.adversaires)
        ? ctx.evenement_equipe.adversaires : [];
      if (advs.length === 1 && advs[0].adversaire_nom) adversaire = String(advs[0].adversaire_nom).trim();
    } catch (e) { adversaire = ''; }
    var heure = '';
    if (evt && evt.date_debut) {
      var dd = new Date(evt.date_debut);
      if (!isNaN(dd) && (dd.getUTCHours() !== 0 || dd.getUTCMinutes() !== 0)) {
        heure = dd.getHours() + 'H' + (dd.getMinutes() ? String(dd.getMinutes()).padStart(2, '0') : '');
      }
    }

    return {
      sousTitre: sousTitre,
      meta1: meta1,
      meta2: meta2,
      adversaire: adversaire,
      heure: heure,
      dateExport: new Date().toLocaleDateString('fr-FR'),
      // v4.00 — NOM-FICHIER-EXPORT : date + adversaire dans le nom du PNG.
      slug: _slugFichierExport(evt, adversaire, sousTitre || titre),
      titulaires: tit,
      remplacants: rem,
      staff: staff,
      logos: {
        mom: 'assets/ecusson-mom.png',
        entente: 'assets/logo-entente.png',
        entente_nat: 'assets/logo-entente-offload-nat.png',
        entente_reg: 'assets/logo-entente-offload-reg.png'
      },
      logosClubsNat: _logosClubsListe(_CLUBS_NAT),
      logosClubsReg: _logosClubsListe(_CLUBS_REG),
      // v3.87 — table terrain du FORMAT courant (même source que la vue
      // Terrain : terrainPosCourant()) → l'export paysage place X/12/7… comme
      // l'app, au lieu de sa copie XV en dur.
      terrainPos: terrainPosCourant(),
      saisonLibelle: saisonLibelle
    };
  }

  // Table club (nom_court) -> logo asset + couleur d'affiliation (source : base
  // clubs.couleur_affiliation_distinctive). Sert à la grille de logos d'en-tête
  // et à la couleur par club des cartes de l'export photos.
  var _CLUBS_ENTENTE = {
    'sar':      { asset: 'assets/logo-club-sar.png',  couleur: 'Bleu'  },
    'mom':      { asset: 'assets/logo-club-mom.png',  couleur: 'Vert'  },
    'ascs':     { asset: 'assets/logo-club-ascs.png', couleur: 'Jaune' },
    'crig':     { asset: 'assets/logo-club-crig.png', couleur: 'Noir'  },
    'colmar':   { asset: 'assets/logo-club-crc.png',  couleur: 'Rouge' },
    'sélestat': { asset: 'assets/logo-club-rcsg.png', couleur: 'Rouge' },
    'selestat': { asset: 'assets/logo-club-rcsg.png', couleur: 'Rouge' }
  };
  function _clubKey(nomCourt) { return String(nomCourt || '').trim().toLowerCase(); }
  // Ordre d'affichage stable des logos d'en-tête.
  var _ORDRE_CLUBS = ['sar', 'mom', 'ascs', 'crig', 'colmar', 'sélestat'];
  // Composition FIXE de l'entente par niveau (décision Manu : la grille de logos
  // représente l'ENTENTE, pas la sélection du jour → indépendante des joueurs
  // présents/remplaçants). National = 6 clubs ; Régional = 4 clubs.
  var _CLUBS_NAT = ['sar', 'mom', 'ascs', 'crig', 'colmar', 'sélestat'];
  var _CLUBS_REG = ['sar', 'mom', 'ascs', 'crig'];
  function _logosClubsListe(codes) {
    var out = [];
    (codes || []).forEach(function (k) {
      if (_CLUBS_ENTENTE[k]) out.push({ code: k, url: _CLUBS_ENTENTE[k].asset });
    });
    return out;
  }
  // Conservé pour rétrocompat éventuelle (non utilisé pour la grille depuis
  // que les logos sont fixés par version).
  function _logosClubsDepuisEffectif(tit, rem) {
    var present = {};
    (tit || []).concat(rem || []).forEach(function (j) {
      var k = _clubKey(j && j.club);
      if (k && _CLUBS_ENTENTE[k]) present[k === 'selestat' ? 'sélestat' : k] = true;
    });
    var out = [];
    _ORDRE_CLUBS.forEach(function (k) {
      if (present[k]) out.push({ code: k, url: _CLUBS_ENTENTE[k].asset });
    });
    return out;
  }

  function bindExportImage() {
    var btn = document.getElementById('btn-export-image');
    if (!btn) return;
    btn.addEventListener('click', function () {
      if (!window.CompoExport) {
        alert("Le module d'export n'est pas chargé.");
        return;
      }
      if (!State.compoJoueurs || State.compoJoueurs.length === 0) {
        alert('Aucune composition à exporter pour le moment.');
        return;
      }
      // _collecterDonneesExport est async (charge le staff via RPC encadrants).
      _collecterDonneesExport().then(function (data) {
        window.CompoExport.ouvrir(data);
      }).catch(function (err) {
        console.error('MOM Hub: export image — collecte des données échouée', err);
        alert("Impossible de préparer l'export pour le moment.");
      });
    });
  }

  // ════════════════════════════════════════════════════════════
  // v3.15 (Vue Terrain, étape A) — RENDU TERRAIN, LECTURE SEULE
  // ════════════════════════════════════════════════════════════
  // Projection de la compo COURANTE (State.compoJoueurs, qui suit
  // l'onglet base/match sélectionné) sur un terrain. Aucune édition :
  // pour modifier, l'utilisateur repasse en vue Liste. La compo reste
  // la source de vérité.
  //
  // v3.16 (Vue Terrain, étape B) — TERRAIN DESSINÉ + PLACEMENT OBLIQUE.
  // Remplace la grille de l'étape A par un terrain de rugby dessiné (SVG)
  // avec les pastilles positionnées à leurs coordonnées tactiques réelles.
  //
  // Coordonnées XV en % du terrain (left x, top y), dérivées de la maquette
  // validée terrain par Manu (positions : 1ʳᵉ ligne 1-2-3 à plat en haut ;
  // 2ᵉ ligne 4-5 ; flankers 6-7 avancés et écartés ; N°8 à la base ;
  // charnière 9-10 en diagonale ; trois-quarts 11-12-13-14 ALIGNÉS ;
  // arrière 15 centré en bas). PACK EN HAUT → ARRIÈRE EN BAS.
  // Étape B = format XV figé ; les autres formats (VII/XIII/X) auront
  // leur propre table de coordonnées (étape ultérieure ; la base n'a pas
  // de x/y, ces positions sont donc définies ici en dur côté front).
  const TERRAIN_POS_XV = {
    'PG':  { x: 30.0, y: 8.5 },
    'TAL': { x: 45.0, y: 8.5 },
    'PD':  { x: 60.0, y: 8.5 },
    '2LG': { x: 37.5, y: 19.9 },
    '2LD': { x: 52.5, y: 19.9 },
    '3LG': { x: 22.5, y: 28.8 },
    '3LD': { x: 67.5, y: 28.8 },
    'N8':  { x: 45.0, y: 33.2 },
    'DM':  { x: 33.8, y: 51.6 },
    'DO':  { x: 57.0, y: 59.2 },
    'AG':  { x: 12.5, y: 75.9 },
    'CG':  { x: 40.0, y: 75.9 },
    'CD':  { x: 65.0, y: 75.9 },
    'AD':  { x: 87.5, y: 75.9 },
    'AR':  { x: 50.0, y: 93.4 }
  };

  // v3.22 — Tables de coordonnées des AUTRES formats (multi-format vue
  // Terrain, chantier UX-EVT-VUE-TERRAIN). Mêmes conventions que XV :
  // clés = code poste, valeurs = { x:%, y:% } dans le viewBox SVG 100×140,
  // PACK EN HAUT → ARRIÈRE EN BAS. Les postes retenus par format sont
  // alignés sur postes.formats_applicables corrigé en base (sql/70) :
  //   XIII {XV,13} = XV sans les flankers 3LG/3LD (N8 conservé) → 13 postes,
  //                  coordonnées XV RÉUTILISÉES à l'identique (sous-ensemble).
  //   X    {X}     = pack à 5 (1-2-3 + 2L sur les EXTÉRIEURS) + 9-10-12-14-15
  //                  → 10 postes (compo dictée par Manu).
  //   VII  {7}     = 3 avants (1-2-3) + charnière 9-10 + 1 centre (12) +
  //                  1 ailier (11=AG) → 7 postes (compo dictée par Manu).
  // Coordonnées définies en dur côté front (la base postes n'a pas de x/y).
  const TERRAIN_POS_13 = {
    'PG':  { x: 30.0, y: 8.5 },
    'TAL': { x: 45.0, y: 8.5 },
    'PD':  { x: 60.0, y: 8.5 },
    '2LG': { x: 37.5, y: 19.9 },
    '2LD': { x: 52.5, y: 19.9 },
    'N8':  { x: 45.0, y: 33.2 },
    'DM':  { x: 33.8, y: 51.6 },
    'DO':  { x: 57.0, y: 59.2 },
    'AG':  { x: 12.5, y: 75.9 },
    'CG':  { x: 40.0, y: 75.9 },
    'CD':  { x: 65.0, y: 75.9 },
    'AD':  { x: 87.5, y: 75.9 },
    'AR':  { x: 50.0, y: 93.4 }
  };
  // v3.85 — FAIT FOI X-ORIGINE (Manu, 07/10/2026) : table X REFAITE sur la
  // compo d'origine dictée par Manu (sql/70, v3.22), rétablie en base par
  // sql/C17-a : 1-2-3, DEUX 2L sur les EXTÉRIEURS (2LG à gauche, 2LD à
  // droite), charnière 9-10 en diagonale, centre 12 (CG) à gauche, ailier
  // 14 (AD) écarté à droite, arrière 15 dans l'axe. Remplace la table du
  // pt 225 (2LU/3LU/CTU/AIU, compo SAR×MOM). Occupation y 20 → 88 conservée.
  const TERRAIN_POS_X = {
    'PG':  { x: 34.0, y: 20.0 },
    'TAL': { x: 47.0, y: 20.0 },
    'PD':  { x: 60.0, y: 20.0 },
    '2LG': { x: 16.0, y: 31.0 },   // 2L sur l'extérieur gauche (consigne Manu)
    '2LD': { x: 78.0, y: 31.0 },   // 2L sur l'extérieur droit  (consigne Manu)
    'DM':  { x: 36.0, y: 46.0 },
    'DO':  { x: 54.0, y: 55.0 },
    'CG':  { x: 67.0, y: 63.5 },   // v3.87 : 12 au MILIEU EXACT de la diagonale 10 (DO) → 14 (AD) — consigne Manu 08/10/2026
    'AD':  { x: 80.0, y: 72.0 },
    'AR':  { x: 47.0, y: 88.0 }
  };
  // COMPO-MULTI-FORMAT (pt 225) — table VII REFAITE. Deux défauts corrigés :
  //   (1) POSTES PÉRIMÉS — elle référençait 'CG' et 'AG', qui ne font plus
  //       partie du format 7 depuis sql_207 (le VII se joue avec une 3e ligne
  //       unique 3LU et un ailier unique AIU, cf. COMPOS_FORMATS SAR×MOM).
  //       Ces deux postes n'étaient donc jamais placés.
  //   (2) DISPERSION — les coordonnées étaient héritées du XV et s'étalaient
  //       de y=8.5 à y=80, soit 72 % de la hauteur du terrain, pour 7 joueurs.
  //       Le VII se joue sur un terrain réduit avec un bloc resserré
  //       (remontée terrain Manu : « l'équipe devrait être plus resserrée »).
  // Nouvelle occupation : y de 26 à 68 (42 % de la hauteur), largeur bornée
  // à 30-70 %. Structure conservée : 1re ligne groupée devant, 3e ligne en
  // relais, demis en diagonale, ailier écarté, arrière en couverture.
  const TERRAIN_POS_7 = {
    'PG':  { x: 38.0, y: 26.0 },
    'TAL': { x: 50.0, y: 26.0 },
    'PD':  { x: 62.0, y: 26.0 },
    '3LU': { x: 50.0, y: 37.0 },
    'DM':  { x: 40.0, y: 47.0 },
    'DO':  { x: 55.0, y: 56.0 },
    'AIU': { x: 70.0, y: 68.0 }
  };

  // v3.22 — Sélecteur de table par format. Les vocabulaires NE SONT PAS
  // alignés entre les tables (dette MODELE-FORMAT-VOCAB) :
  //   • evenement_equipes_engagees.format_de_jeu : '12', '7' (réels en base)
  //   • postes.formats_applicables                : 'XV','13','X','7'
  //   • dropdown Évènements                        : 'XV','13','12','X','9','8','7'
  // On réconcilie ici par un mapping front explicite. '12' → structure XV
  // (effectif réduit, placement XV conservé — décision Manu). Tout format
  // inconnu / NULL / legacy → XV (dégradation honnête, jamais d'écran vide).
  // ────────────────────────────────────────────────────────────────
  // COMPO-MULTI-FORMAT (pt 227) — tables des formats 12, 9, 8 et 5.
  // Solde la dernière dette technique du chantier : ces 4 formats n'avaient
  // AUCUNE table et retombaient sur TERRAIN_POS_XV — remontée terrain Manu
  // (« la vue terrain pour le jeu à 5 montre un XV »).
  //
  // Postes vérifiés en base (postes.formats_applicables, sql_207) :
  //   12 : PG TAL PD 2LU 3LU DM DO AG CG CD AD AR
  //    9 : PG TAL PD 2LU 3LU DM DO AIU CTU
  //    8 : PG TAL PD 3LU DM DO AIU CTU
  //    5 : J1 J2 J3 J4 J5
  //
  // Principe de placement, cohérent avec les tables existantes : occupation
  // décroissante avec l'effectif (XV 85 %, X 68 %, VII 42 % de la hauteur),
  // 1re ligne groupée devant, relais au centre, ligne de trois-quarts étalée,
  // arrière en couverture quand le format en porte un.
  //
  // NB : dispositions PROPOSÉES par l'agent, à corriger en recette — le
  // placement des joueurs est une décision de coach, pas de développeur.

  // Format 12 — v3.96 (COMPO-XII, D1/D4) : postes 1-5, 8-14 (retour terrain
  // Vivien) — mêlée à 6 (1re ligne + 2LG/2LD + 3LU), pas d'arrière.
  // Placement proposé, à corriger en recette. Occupation ~68 %.
  const TERRAIN_POS_12 = {
    'PG':  { x: 34.0, y: 16.0 },
    'TAL': { x: 47.0, y: 16.0 },
    'PD':  { x: 60.0, y: 16.0 },
    '2LG': { x: 40.0, y: 26.0 },
    '2LD': { x: 54.0, y: 26.0 },
    '3LU': { x: 47.0, y: 35.0 },
    'DM':  { x: 36.0, y: 46.0 },
    'DO':  { x: 52.0, y: 55.0 },
    'CG':  { x: 34.0, y: 68.0 },
    'CD':  { x: 55.0, y: 70.0 },
    'AG':  { x: 15.0, y: 80.0 },
    'AD':  { x: 76.0, y: 80.0 }
  };

  // Format 9 — le X sans l'arrière. Occupation ~55 %.
  const TERRAIN_POS_9 = {
    'PG':  { x: 36.0, y: 22.0 },
    'TAL': { x: 48.0, y: 22.0 },
    'PD':  { x: 60.0, y: 22.0 },
    '2LU': { x: 22.0, y: 32.0 },
    '3LU': { x: 48.0, y: 34.0 },
    'DM':  { x: 38.0, y: 46.0 },
    'DO':  { x: 54.0, y: 55.0 },
    'CTU': { x: 42.0, y: 67.0 },
    'AIU': { x: 72.0, y: 71.0 }
  };

  // Format 8 — le 9 sans la deuxième ligne. Occupation ~48 %.
  const TERRAIN_POS_8 = {
    'PG':  { x: 37.0, y: 24.0 },
    'TAL': { x: 49.0, y: 24.0 },
    'PD':  { x: 61.0, y: 24.0 },
    '3LU': { x: 49.0, y: 35.0 },
    'DM':  { x: 39.0, y: 46.0 },
    'DO':  { x: 55.0, y: 55.0 },
    'CTU': { x: 43.0, y: 65.0 },
    'AIU': { x: 72.0, y: 70.0 }
  };

  // Format 5 — postes NEUTRES (ni mêlée ni touche en JCO/T2S, cf. sql_207 D-C).
  // Disposition en 3 + 2 : trois joueurs en ligne devant, deux en soutien
  // décalé derrière. Bloc TRÈS resserré (occupation ~30 %) — le 5x5 se joue
  // sur 30x25 m, un étalement de type XV n'aurait aucun sens.
  // SAR×MOM tronque FXY7 pour les petits effectifs, ce qui placerait 3 piliers
  // et 2 demis ; le Hub ayant des postes neutres, une disposition propre est
  // possible et préférée.
  const TERRAIN_POS_5 = {
    'J1': { x: 32.0, y: 38.0 },
    'J2': { x: 50.0, y: 34.0 },
    'J3': { x: 68.0, y: 38.0 },
    'J4': { x: 40.0, y: 62.0 },
    'J5': { x: 60.0, y: 62.0 }
  };

  const TERRAIN_POS_PAR_FORMAT = {
    'XV': TERRAIN_POS_XV,
    '15': TERRAIN_POS_XV,
    '13': TERRAIN_POS_13,
    // pt 227 — le '12' pointait sur TERRAIN_POS_XV (repli « structure XV,
    // effectif réduit », v3.22). Il a désormais sa propre table : le repli
    // n'a plus lieu d'être et plaçait des postes absents du format.
    '12': TERRAIN_POS_12,
    'X':  TERRAIN_POS_X,
    '10': TERRAIN_POS_X,
    '9':  TERRAIN_POS_9,
    '8':  TERRAIN_POS_8,
    '7':  TERRAIN_POS_7,
    'VII': TERRAIN_POS_7,
    '5':  TERRAIN_POS_5
  };

  // v3.22 — Table de coordonnées à utiliser pour la compo courante.
  // Lit le format de l'équipe engagée (mode U-N3) ; défaut XV sinon.


  // Délègue désormais à _formatCourant() (source UNIQUE, partagée avec la vue
  // Liste) : elle gère la surcharge, l'héritage depuis equipes.format_jeu_code
  // et les libellés en clair. Avant, ce helper avait sa propre lecture du
  // format et ignorait l'héritage → Terrain et Liste pouvaient diverger.
  // Formats SANS table dédiée → repli XV (dégradation honnête). Depuis le
  // pt 227 les 8 formats ont tous leur table : ce repli ne joue plus que pour
  // une valeur inconnue ou un contexte legacy.
  function terrainPosCourant() {
    const fmt = _formatCourant();
    return TERRAIN_POS_PAR_FORMAT[fmt] || TERRAIN_POS_XV;
  }

  // SVG du terrain de rugby (fond) : en-buts, lignes 22m / 10m / médiane,
  // poteaux haut et bas. viewBox 100×140 (ratio terrain), tracé en blanc
  // semi-transparent sur fond vert. Indépendant des joueurs.
  function pitchSvg() {
    return '' +
      '<svg class="vt-pitch-svg" viewBox="0 0 100 140" preserveAspectRatio="none" aria-hidden="true">' +
        '<rect x="0" y="0" width="100" height="140" fill="#3f9b4f"/>' +
        '<rect x="0" y="0" width="100" height="9" fill="#379247"/>' +
        '<rect x="0" y="131" width="100" height="9" fill="#379247"/>' +
        '<g stroke="#ffffff" stroke-width="0.5" fill="none" opacity="0.85">' +
          '<rect x="5" y="9" width="90" height="122"/>' +
          '<line x1="5" y1="28" x2="95" y2="28"/>' +
          '<line x1="5" y1="112" x2="95" y2="112"/>' +
          '<line x1="5" y1="47" x2="95" y2="47" stroke-dasharray="2 2"/>' +
          '<line x1="5" y1="93" x2="95" y2="93" stroke-dasharray="2 2"/>' +
          '<line x1="5" y1="70" x2="95" y2="70"/>' +
        '</g>' +
        '<g stroke="#cfd3d6" stroke-width="0.8" fill="none">' +
          '<line x1="46" y1="1" x2="47.5" y2="9"/><line x1="54" y1="1" x2="52.5" y2="9"/><line x1="46.5" y1="5" x2="53.5" y2="5"/>' +
          '<line x1="47.5" y1="131" x2="46" y2="139"/><line x1="52.5" y1="131" x2="54" y2="139"/><line x1="46.5" y1="135" x2="53.5" y2="135"/>' +
        '</g>' +
      '</svg>';
  }

  function renderEditorTerrain(el, compo) {
    const posteParCode = new Map();
    for (const p of State.postes) posteParCode.set(p.code, p);

    var habillage = _habillageCourant();
    var sousTitreT = _adversaireDeCompo(compo); // « vs … » ou libellé
    let html = '<div class="view-terrain view-suivi--' + habillage + '" aria-label="Vue terrain de la composition (lecture seule)">';
    html += _bandeauHTML(_nomNotreEquipe(), sousTitreT);
    html += '<div class="view-terrain__pitch">';
    html += pitchSvg();

    // Pastilles positionnées en absolu (left/top %) par-dessus le terrain.
    // v3.22 — table de coordonnées selon le format de l'équipe (défaut XV).
    const TERRAIN_POS = terrainPosCourant();
    // COMPO-MULTI-FORMAT (pt 225) — numérotation ALIGNÉE sur la vue Liste
    // (décision Manu A : séquence 1..N selon le rang du poste dans le format).
    // Avant : la pastille affichait poste.numero_xv, donc 1,2,3,9,10 en VII
    // pendant que la Liste affichait 1..7 — deux numérotations pour la même
    // compo. On construit ici le même index rang→numéro que la Liste, à
    // partir de _postesCourants() (source unique de l'ordre des postes).
    const _numParPosteId = new Map();
    // v3.85 — même règle que la Liste (_numeroTitulaire : maillot en X).
    _postesCourants().forEach(function (p, idx) { _numParPosteId.set(p.id, _numeroTitulaire(p, idx)); });
    for (const code in TERRAIN_POS) {
      const pos = TERRAIN_POS[code];
      const poste = posteParCode.get(code);
      if (!poste) continue; // robustesse : code absent du référentiel
      const cj = joueurDuPoste(poste.id);
      const num = _numParPosteId.has(poste.id)
        ? _numParPosteId.get(poste.id)
        : (poste.numero_xv || '');
      const style = 'left:' + pos.x + '%;top:' + pos.y + '%;';
      const libellePoste = poste.libelle_long || poste.libelle_court || poste.code;
      if (!cj) {
        html += '<div class="vt-mark vt-mark--vide vt-drop" data-poste-id="' + escapeHtml(poste.id) + '" style="' + style + '" title="' +
                  escapeHtml(libellePoste + ' — libre (déposer un joueur ici)') + '">' +
                  '<span class="vt-mark__poste">' + escapeHtml(poste.libelle_court || poste.code) + '</span>' +
                  '<span class="vt-mark__disc"><span class="vt-mark__num">' + escapeHtml(num) + '</span></span>' +
                  '<span class="vt-mark__nom">—</span>' +
                '</div>';
        continue;
      }
      html += '<div class="vt-mark vt-drop vt-drag ' + cssClassEtatJoueur(etatDeriveJoueur(cj)) + '" draggable="true"' +
                ' data-joueur-id="' + escapeHtml(cj.joueur_id) + '"' +
                ' data-poste-id="' + escapeHtml(poste.id) + '"' +
                ' style="' + style + '" title="' +
                escapeHtml(libellePoste + ' · ' + nomJoueurComplet(cj) + ' (glisser pour déplacer)') + '">' +
                '<span class="vt-mark__poste">' + escapeHtml(poste.libelle_court || poste.code) + '</span>' +
                '<span class="vt-mark__disc"><span class="vt-mark__num">' + escapeHtml(num) + '</span></span>' +
                (cj.est_capitaine ? '<span class="vt-mark__capitaine" title="Capitaine">C</span>' : '') +
                '<span class="vt-mark__nom">' + escapeHtml(nomTerrain(cj)) + '</span>' +
              '</div>';
    }

    html += '</div>'; // pitch

    // Bandeau remplaçants sous le terrain (lecture seule, compact)
    const remplacants = State.compoJoueurs.filter(cj => cj.role === 'remplacant')
      .sort((a, b) => (a.ordre_remplacement || a.numero_maillot || 99) - (b.ordre_remplacement || b.numero_maillot || 99));
    html += '<div class="view-terrain__bench vt-bench-drop">';
    html += '<span class="view-terrain__bench-title">Remplaçants</span>';
    if (remplacants.length === 0) {
      html += '<span class="view-terrain__bench-empty">aucun</span>';
    } else {
      for (let i = 0; i < remplacants.length; i++) {
        const cj = remplacants[i];
        html += '<span class="vt-bench-item vt-drag" draggable="true" data-joueur-id="' + escapeHtml(cj.joueur_id) + '" title="' +
                  escapeHtml(nomJoueurComplet(cj) + ' (glisser sur un poste ou hors du banc)') + '">' +
                  '<span class="vt-bench-item__num">' + escapeHtml(cj.numero_maillot != null ? cj.numero_maillot : (16 + i)) + '</span>' +
                  escapeHtml(nomTerrain(cj)) +
                '</span>';
      }
    }
    html += '</div>';

    html += '</div>'; // view-terrain
    el.innerHTML = html;
    bindTerrainDnD(el); // v3.18 — édition au drag (3 gestes + éviction au banc)
    // Toggle d'habillage partagé (v3.44) — re-rend la vue terrain.
    _bindHabillageToggle(el.querySelector('.view-terrain'), function () {
      renderEditorTerrain(el, compo);
    });
    // PHOTOS-JOUEURS (2e temps terrain) — surcouche photo async, additive.
    // Le rendu ci-dessus reste synchrone (numéros affichés d'emblée, DnD intact) ;
    // on remplace ensuite les disques/pastilles des joueurs à droit RGPD + photo.
    _injecterPhotosTerrain(el);
  }

  /**
   * PHOTOS-JOUEURS (2e temps terrain) — après le rendu synchrone de la vue
   * terrain, remplace le disque numéroté par la photo du joueur (variante C :
   * le numéro migre dans l'étiquette de poste « N · Libellé »). Le banc reçoit
   * la même photo ronde dans sa pastille. RGPD REJOUÉ : passe par le wrapper
   * getPhotosSignedUrls → RPC get_photos_courantes (filtre droit_image = true) ;
   * la Map ne contient QUE les ayants-droit avec photo, les autres restent en
   * numéro (repli honnête). data-joueur-id = personne_id (cf. mapping export
   * uuid:cj.joueur_id). Un seul appel batch pour tout le lot (terrain + banc).
   * Dégradation honnête : pas de SupabaseHub / erreur / Map vide → aucun DOM
   * touché, la vue garde ses numéros.
   * @param {HTMLElement} el conteneur de la vue terrain déjà rendue
   */
  async function _injecterPhotosTerrain(el) {
    try {
      if (!el || !window.SupabaseHub || !SupabaseHub.getPhotosSignedUrls) return;
      var marques = Array.prototype.slice.call(
        el.querySelectorAll('[data-joueur-id]'));
      if (!marques.length) return;
      var ids = [];
      marques.forEach(function (m) {
        var id = m.getAttribute('data-joueur-id');
        if (id && ids.indexOf(id) === -1) ids.push(id);
      });
      if (!ids.length) return;
      var mapPhotos = await SupabaseHub.getPhotosSignedUrls(ids);
      if (!mapPhotos || !mapPhotos.size) return;
      marques.forEach(function (m) {
        var id = m.getAttribute('data-joueur-id');
        if (!id || !mapPhotos.has(id)) return; // pas de droit / pas de photo → numéro conservé
        var url = mapPhotos.get(id);
        if (!url) return;
        if (m.classList.contains('vt-mark')) {
          // Terrain : photo dans le disque + numéro basculé dans l'étiquette de poste.
          var disc = m.querySelector('.vt-mark__disc');
          var poste = m.querySelector('.vt-mark__poste');
          if (!disc) return;
          var numSpan = disc.querySelector('.vt-mark__num');
          var num = numSpan ? (numSpan.textContent || '').trim() : '';
          var img = document.createElement('img');
          img.className = 'vt-mark__photo';
          img.src = url;
          img.alt = '';
          img.loading = 'lazy';
          disc.classList.add('vt-mark__disc--photo');
          disc.textContent = '';
          disc.appendChild(img);
          if (poste && num) {
            var libelle = (poste.textContent || '').trim();
            poste.textContent = num + ' · ' + libelle;
          }
        } else if (m.classList.contains('vt-bench-item')) {
          // Banc : photo ronde dans la pastille (le numéro y reste implicite via le titre).
          var pastille = m.querySelector('.vt-bench-item__num');
          if (!pastille) return;
          var bimg = document.createElement('img');
          bimg.className = 'vt-bench-item__photo';
          bimg.src = url;
          bimg.alt = '';
          bimg.loading = 'lazy';
          pastille.classList.add('vt-bench-item__num--photo');
          pastille.textContent = '';
          pastille.appendChild(bimg);
        }
      });
    } catch (err) {
      console.warn('MOM Hub: injection photos terrain échouée (non bloquant)', err);
    }
  }

  // v3.18 — câblage drag & drop du terrain. Source = pastilles draggables
  // (.vt-drag, data-joueur-id) ET items du panneau vivier (.effectif-item
  // [data-joueur-id], rendus draggables par renderEffectifPanel). Cibles =
  // toutes les pastilles (.vt-drop, data-poste-id). Le drop appelle
  // onDropJoueurSurPoste, qui applique la règle d'éviction et écrit via la
  // couche existante.
  function bindTerrainDnD(scope) {
    const root = scope || document;
    // Sources internes au terrain (titulaires déplaçables)
    root.querySelectorAll('.vt-drag[data-joueur-id]').forEach(function (mark) {
      mark.addEventListener('dragstart', function (e) {
        e.dataTransfer.setData('text/plain', mark.dataset.joueurId);
        e.dataTransfer.effectAllowed = 'move';
        mark.classList.add('vt-dragging');
      });
      mark.addEventListener('dragend', function () { mark.classList.remove('vt-dragging'); });
    });
    // Cibles (toutes les pastilles, vides ou occupées)
    root.querySelectorAll('.vt-drop[data-poste-id]').forEach(function (cible) {
      cible.addEventListener('dragover', function (e) {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        cible.classList.add('vt-drop-hover');
      });
      cible.addEventListener('dragleave', function () { cible.classList.remove('vt-drop-hover'); });
      cible.addEventListener('drop', function (e) {
        e.preventDefault();
        cible.classList.remove('vt-drop-hover');
        const joueurId = e.dataTransfer.getData('text/plain');
        if (joueurId) onDropJoueurSurPoste(joueurId, cible.dataset.posteId);
      });
    });
    // v3.19 — le BANC est une zone de drop : déposer un joueur → remplaçant.
    root.querySelectorAll('.vt-bench-drop').forEach(function (bench) {
      bench.addEventListener('dragover', function (e) {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        bench.classList.add('vt-bench-hover');
      });
      bench.addEventListener('dragleave', function () { bench.classList.remove('vt-bench-hover'); });
      bench.addEventListener('drop', function (e) {
        e.preventDefault();
        bench.classList.remove('vt-bench-hover');
        const joueurId = e.dataTransfer.getData('text/plain');
        if (joueurId) onDropJoueurSurBanc(joueurId);
      });
    });
  }

  // Nom compact pour pastille terrain : « INITIALE.NOM » si possible.
  // Nom compact pour pastille terrain : « I.NOM-DE-FAMILLE » en entier.
  // v3.17 — utilise les champs SÉPARÉS prenom/nom du vivier (pas un
  // re-découpage de la chaîne concaténée, qui cassait sur les prénoms
  // composés type « Sidi-Mohamed Chakor » → affichait « S.MOHAMED CHAK… »).
  // Initiale du 1er prénom + nom de famille COMPLET (jamais tronqué).
  function nomJoueurCompact(cj) {
    if (!cj) return '';
    const j = getJoueurVivier(cj.joueur_id) || {};
    const nom = (j.nom || '').trim();
    const prenom = (j.prenom || '').trim();
    if (!nom && !prenom) return '';
    const initiale = prenom ? (prenom.charAt(0) + '.') : '';
    return (initiale + nom).toUpperCase().trim();
  }

  // Nom complet d'un compo_joueur via le vivier (RLS-safe).
  // S'aligne EXACTEMENT sur la vue Liste (renderSlotPoste) : lookup via
  // getJoueurVivier(joueur_id), champs .nom / .prenom.
  function nomJoueurComplet(cj) {
    if (!cj) return '';
    const j = getJoueurVivier(cj.joueur_id) || {};
    return ((j.prenom || '') + ' ' + (j.nom || '')).trim();
  }

  // Libellé PRÉNOM pour les pastilles du terrain (décision Manu : plus lisible
  // sur le terrain qu'« initiale + NOM », surtout sur mobile). Réservé au TERRAIN
  // (renderEditorTerrain) ; nomJoueurCompact reste « X.NOM » pour l'export réseaux.
  // Anti-ambiguïté : si le prénom est partagé par ≥2 joueurs de la compo courante,
  // on désambiguïse avec l'initiale du nom (« FLORIAN S. » vs « FLORIAN B. »).
  function nomTerrain(cj) {
    if (!cj) return '';
    const j = getJoueurVivier(cj.joueur_id) || {};
    const prenom = (j.prenom || '').trim();
    const nom = (j.nom || '').trim();
    if (!prenom && !nom) return '';
    if (!prenom) return nom.toUpperCase();
    // Doublon de prénom dans la compo courante ?
    let homonymes = 0;
    (State.compoJoueurs || []).forEach(function (autre) {
      const ja = getJoueurVivier(autre.joueur_id) || {};
      if ((ja.prenom || '').trim().toLowerCase() === prenom.toLowerCase()) homonymes++;
    });
    if (homonymes > 1 && nom) {
      return (prenom + ' ' + nom.charAt(0) + '.').toUpperCase();
    }
    return prenom.toUpperCase();
  }

  // ════════════════════════════════════════════════════════════
  // v3.18 (Vue Terrain, étape C) — ÉDITION AU DRAG
  // ════════════════════════════════════════════════════════════
  // Règle (décisions Manu) : déposer un joueur sur un poste —
  //  • poste VIDE → placement simple ;
  //  • poste OCCUPÉ → l'occupant part au BANC (remplaçant, prochain
  //    n° 16-23 libre ; si banc plein → sort vers le vivier), puis le
  //    joueur déposé prend le poste.
  // Le joueur déposé peut venir d'une pastille du terrain (titulaire qui
  // se déplace — il libère son ancien poste) ou du panneau vivier.
  // Drag autorisé même sur compo validée. Écriture UNIQUEMENT via la
  // couche existante (addJoueurCompo / updateJoueurCompo / removeJoueurCompo) ;
  // état via etatJoueurPourCompoCourante() (→ 'modifie' en compo de match).
  //
  // v3.99 (BANC-CONTINU, FAIT FOI gelé 24/11/2026, D1/D3) — après un geste
  // qui peut faire sortir un joueur du banc (retrait ×, montée titulaire,
  // glisser depuis le banc), renumérote les remplaçants restants EN CONTINU,
  // dans leur ordre actuel (numéro puis date d'ajout), à partir du premier
  // numéro du format (_numDepartRemplacants : 16 XV, 15 XII, 8 VII…).
  // N'écrit que les numéros qui changent ; recharge seulement si besoin.
  // Jamais appelé à l'ouverture d'une compo (D3) : compos passées intactes (D2).
  async function _tasserBanc() {
    if (!State.selectedCompoId) return;
    const banc = State.compoJoueurs
      .filter(cj => cj.role === 'remplacant')
      .sort(function (a, b) {
        const na = (a.numero_maillot == null ? Infinity : a.numero_maillot);
        const nb = (b.numero_maillot == null ? Infinity : b.numero_maillot);
        if (na !== nb) return na - nb;
        return String(a.created_at || '').localeCompare(String(b.created_at || ''));
      });
    const depart = _numDepartRemplacants();
    let change = false;
    for (let i = 0; i < banc.length; i++) {
      const attendu = depart + i;
      if (banc[i].numero_maillot === attendu) continue;
      const r = await SupabaseHub.updateJoueurCompo(banc[i].id, { numero_maillot: attendu });
      if (!r.ok) { alert('Erreur (renumérotation du banc) : ' + r.error); break; }
      change = true;
    }
    if (change) await loadCompoJoueurs();
  }

  // Calcule le prochain numéro de banc libre ou null si plein.
  // v3.96 (COMPO-XII) : plage calée sur le format (1er numéro après les
  // titulaires, autant de numéros que de remplaçants du format) au lieu
  // de 16..23 codé en dur. XV inchangé (16..23).
  function prochainNumeroBancLibre() {
    const used = new Set(
      State.compoJoueurs
        .filter(cj => cj.role === 'remplacant')
        .map(cj => cj.numero_maillot)
        .filter(n => n != null)
    );
    const debut = _numDepartRemplacants();
    const fin = debut + _nbRemplacantsCourant() - 1;
    for (let n = debut; n <= fin; n++) { if (!used.has(n)) return n; }
    return null; // banc plein
  }

  // Applique un dépôt « joueur → poste cible ». joueurId = joueur déposé.
  // posteCibleId = poste de destination. Réutilise la couche d'écriture.
  async function onDropJoueurSurPoste(joueurId, posteCibleId) {
    if (!joueurId || !posteCibleId) return;
    const compo = State.compos.find(c => c.id === State.selectedCompoId);
    if (!compo) return;

    const joueur = getJoueurVivier(joueurId);
    if (!joueur) return;

    // Occupant actuel du poste cible (titulaire), s'il existe.
    const occupant = State.compoJoueurs.find(
      cj => cj.role === 'titulaire' && cj.poste_id === posteCibleId
    );
    // Si on dépose le joueur sur SON propre poste : rien à faire.
    if (occupant && occupant.joueur_id === joueurId) return;

    const posteCible = getPoste(posteCibleId);
    const numMaillotCible = (posteCible && posteCible.numero_xv) ? posteCible.numero_xv : null;
    const etat = etatJoueurPourCompoCourante();
    const horsCat = State.evenementEquipeId
      ? !!joueur._horsGroupe
      : _joueurHorsCategorieLegacy(joueur);

    // 1) Évincer l'occupant vers le banc (ou le vivier si banc plein).
    if (occupant) {
      const numBanc = prochainNumeroBancLibre();
      if (numBanc == null) {
        // Banc plein → l'occupant sort de la compo (vers le vivier).
        const rOut = await SupabaseHub.removeJoueurCompo(occupant.id);
        if (!rOut.ok) { alert('Erreur (sortie occupant) : ' + rOut.error); return; }
      } else {
        const rBanc = await SupabaseHub.updateJoueurCompo(occupant.id, {
          role: 'remplacant',
          numero_maillot: numBanc,
          etat_joueur: etat
        });
        if (!rBanc.ok) { alert('Erreur (envoi au banc) : ' + rBanc.error); return; }
      }
    }

    // 2) Le joueur déposé est-il déjà dans la compo (déplacement) ou nouveau (vivier) ?
    const existant = State.compoJoueurs.find(cj => cj.joueur_id === joueurId);
    if (existant) {
      // Déplacement : on met à jour son poste/numéro/rôle.
      const rMove = await SupabaseHub.updateJoueurCompo(existant.id, {
        role: 'titulaire',
        poste_id: posteCibleId,
        numero_maillot: numMaillotCible,
        etat_joueur: etat
      });
      if (!rMove.ok) { alert('Erreur (déplacement) : ' + rMove.error); return; }
    } else {
      // Nouveau joueur (depuis le vivier) : ajout sur le poste cible.
      const rAdd = await SupabaseHub.addJoueurCompo({
        composition_id: State.selectedCompoId,
        joueur_id: joueurId,
        role: 'titulaire',
        poste_id: posteCibleId,
        numero_maillot: numMaillotCible,
        etat_joueur: etat,
        est_depannage_hors_categorie: horsCat
      });
      if (!rAdd.ok) { alert('Erreur (ajout) : ' + rAdd.error); return; }
    }

    await loadCompoJoueurs();
    await _tasserBanc();   // v3.99 BANC-CONTINU (D1)
    renderFillIndicator();
    renderEditorArea();
    renderEffectifPanel();
  }

  // v3.19 — dépôt d'un joueur sur le BANC : il devient remplaçant (prochain
  // n° 16-23 libre). S'il était titulaire, son poste se libère. S'il est déjà
  // au banc, rien à faire. Si le banc est plein, on refuse proprement.
  async function onDropJoueurSurBanc(joueurId) {
    if (!joueurId) return;
    const joueur = getJoueurVivier(joueurId);
    if (!joueur) return;

    const existant = State.compoJoueurs.find(cj => cj.joueur_id === joueurId);
    if (existant && existant.role === 'remplacant') return; // déjà au banc

    const numBanc = prochainNumeroBancLibre();
    if (numBanc == null) { alert('Le banc est complet (' + _nbRemplacantsCourant() + ' remplaçants).'); return; }

    const etat = etatJoueurPourCompoCourante();
    const horsCat = State.evenementEquipeId
      ? !!joueur._horsGroupe
      : _joueurHorsCategorieLegacy(joueur);

    if (existant) {
      const r = await SupabaseHub.updateJoueurCompo(existant.id, {
        role: 'remplacant', numero_maillot: numBanc, etat_joueur: etat
      });
      if (!r.ok) { alert('Erreur (envoi au banc) : ' + r.error); return; }
    } else {
      const libres = postesVides();
      const posteId = libres.length > 0 ? libres[0].id : (State.postes[0] && State.postes[0].id);
      const r = await SupabaseHub.addJoueurCompo({
        composition_id: State.selectedCompoId,
        joueur_id: joueurId,
        role: 'remplacant',
        numero_maillot: numBanc,
        poste_id: posteId,
        etat_joueur: etat,
        est_depannage_hors_categorie: horsCat
      });
      if (!r.ok) { alert('Erreur (ajout au banc) : ' + r.error); return; }
    }

    await loadCompoJoueurs();
    await _tasserBanc();   // v3.99 BANC-CONTINU (D1)
    renderFillIndicator();
    renderEditorArea();
    renderEffectifPanel();
  }

  // v3.2 : lookup joueur depuis State.vivierById (RLS-safe via RPC get_vivier_compo)
  function renderSlotPoste(poste, numeroAffiche) {
    // COMPO-MULTI-FORMAT (pt 225) — décision Manu (A) : la feuille est
    // numérotée EN SÉQUENCE 1..N selon le rang du poste dans le format, et
    // non selon poste.numero_xv. En VII, numero_xv donnait 1,2,3,8,9,10,11
    // (numéros du XV, avec des trous) et entrait en COLLISION avec les
    // remplaçants démarrant à 8 — deux numéros 8 sur la même feuille.
    // `numeroAffiche` est fourni par l'appelant (rang+1) ; repli sur
    // numero_xv si absent, pour les appels legacy éventuels.
    const _num = (numeroAffiche != null) ? numeroAffiche : (poste.numero_xv || '');
    const cj = joueurDuPoste(poste.id);
    if (!cj) {
      return (
        '<li class="slot slot--vide" data-poste-id="' + escapeHtml(poste.id) + '" data-role="titulaire">' +
          '<span class="slot__num">' + escapeHtml(_num) + '</span>' +
          '<span class="slot__poste-label">' + escapeHtml(poste.libelle_court || poste.code) + '</span>' +
          '<span class="slot__add">+ Ajouter</span>' +
        '</li>'
      );
    }
    const j = getJoueurVivier(cj.joueur_id) || {};
    return (
      '<li class="slot slot--occupe ' + cssClassEtatJoueur(etatDeriveJoueur(cj)) + '" data-compo-joueur-id="' + escapeHtml(cj.id) + '" data-poste-id="' + escapeHtml(poste.id) + '">' +
        '<span class="slot__num">' + escapeHtml(cj.numero_maillot != null ? cj.numero_maillot : _num) + '</span>' +
        '<span class="slot__poste-label">' + escapeHtml(poste.libelle_court || poste.code) + '</span>' +
        '<span class="slot__joueur">' +
          '<span class="slot__nom">' + escapeHtml(j.nom || '?') + '</span>' +
          '<span class="slot__prenom">' + escapeHtml(j.prenom || '') + '</span>' +
        '</span>' +
        (cj.est_depannage_hors_categorie ? '<span class="slot__warning" title="Joueur hors catégorie M14">⚠</span>' : '') +
        '<span class="slot__etat" title="État du joueur">' + libelleEtatJoueurCourt(etatDeriveJoueur(cj)) + '</span>' +
        '<button class="slot__capitaine' + (cj.est_capitaine ? ' is-capitaine' : '') + '" title="' + (cj.est_capitaine ? 'Capitaine' : 'Désigner capitaine') + '" type="button">C</button>' +
        '<button class="slot__bench" title="Envoyer au banc" type="button">↓ banc</button>' +
        '<button class="slot__remove" title="Retirer totalement de la compo" type="button">×</button>' +
      '</li>'
    );
  }

  // v3.2 : idem
  function renderSlotRemplacant(numeroMaillot, cj) {
    if (!cj) {
      return (
        '<li class="slot slot--vide slot--remplacant" data-role="remplacant" data-numero-maillot="' + numeroMaillot + '">' +
          '<span class="slot__num">' + numeroMaillot + '</span>' +
          '<span class="slot__poste-label">Remp.</span>' +
          '<span class="slot__add">+ Ajouter</span>' +
        '</li>'
      );
    }
    const j = getJoueurVivier(cj.joueur_id) || {};
    return (
      '<li class="slot slot--occupe slot--remplacant ' + cssClassEtatJoueur(etatDeriveJoueur(cj)) + '" data-compo-joueur-id="' + escapeHtml(cj.id) + '">' +
        '<span class="slot__num">' + escapeHtml(cj.numero_maillot || numeroMaillot) + '</span>' +
        '<span class="slot__poste-label">Remp.</span>' +
        '<span class="slot__joueur">' +
          '<span class="slot__nom">' + escapeHtml(j.nom || '?') + '</span>' +
          '<span class="slot__prenom">' + escapeHtml(j.prenom || '') + '</span>' +
        '</span>' +
        (cj.est_depannage_hors_categorie ? '<span class="slot__warning" title="Joueur hors catégorie M14">⚠</span>' : '') +
        '<span class="slot__etat">' + libelleEtatJoueurCourt(etatDeriveJoueur(cj)) + '</span>' +
        '<button class="slot__remove" title="Retirer ce joueur" type="button">×</button>' +
      '</li>'
    );
  }

  function bindSlotHandlers() {
    document.querySelectorAll('.slot--vide').forEach(function (slot) {
      slot.addEventListener('click', function (e) {
        e.stopPropagation();
        const posteId = slot.dataset.posteId || null;
        const role    = slot.dataset.role || 'titulaire';
        const numero  = slot.dataset.numeroMaillot ? parseInt(slot.dataset.numeroMaillot, 10) : null;
        openPickerForSlot(posteId, role, numero);
      });
    });
    document.querySelectorAll('.slot--occupe .slot__remove').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        const cjId = btn.closest('.slot').dataset.compoJoueurId;
        if (cjId) onRemoveJoueurClick(cjId);
      });
    });
    // v3.19→ fix bug 1 : bouton « ↓ banc » = rétrograder un titulaire au banc
    // (≠ croix × qui le sort totalement de la compo, ex. blessure). Réutilise
    // onDropJoueurSurBanc (passe par le joueur_id, pas le compo_joueur_id).
    document.querySelectorAll('.slot--occupe .slot__bench').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        const slot = btn.closest('.slot');
        const cjId = slot.dataset.compoJoueurId;
        const cj = State.compoJoueurs.find(function (x) { return x.id === cjId; });
        if (cj) onDropJoueurSurBanc(cj.joueur_id);
      });
    });
    // Désignation du capitaine (bouton « C »). Un seul par compo, garanti côté
    // base (RPC atomique + index unique). Le clic bascule ce joueur capitaine.
    document.querySelectorAll('.slot--occupe .slot__capitaine').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        const cjId = btn.closest('.slot').dataset.compoJoueurId;
        if (cjId) onCapitaineClick(cjId);
      });
    });
  }

  // ============================================================
  // 6. PANNEAU EFFECTIF
  // ============================================================

  function renderEffectifPanel() {
    const titleEl = DOM.effectifTitle();
    const bodyEl  = DOM.effectifBody();
    if (!bodyEl) return;

    // ────────────────────────────────────────────────────────
    // v3.8 — Dispatch mode U-N3 vs legacy. En legacy, le bloc else
    // est byte-identique au code v3.7 (preuve par diff). En U-N3,
    // mapping différent (Joueurs du groupe / Hors groupe), toggle
    // UN3-3 et visuel orange UN3-4.
    // ────────────────────────────────────────────────────────
    if (State.evenementEquipeId) {
      let vivier = State.vivier;
      if (titleEl) titleEl.textContent = 'Effectif (' + vivier.length + ')';

      if (vivier.length === 0) {
        bodyEl.innerHTML =
          renderToggleHorsGroupeUN3() +
          '<div class="effectif-panel__placeholder"><em>Aucun joueur dans le groupe de base.</em></div>';
        bindToggleHorsGroupeUN3();
        return;
      }

      const placedIds = joueursDejaPlaces();
      const sectionGroupe = { label: 'Joueurs du groupe', items: [] };
      const sectionHors   = { label: 'Hors groupe (dépannage)', items: [] };
      for (const j of vivier) {
        if (j._horsGroupe) sectionHors.items.push(j); else sectionGroupe.items.push(j);
      }
      sectionGroupe.items.sort(compareJoueurs);
      sectionHors.items.sort(compareJoueurs);

      let html = renderToggleHorsGroupeUN3();
      const sections = [sectionGroupe];
      if (sectionHors.items.length > 0) sections.push(sectionHors);
      for (const g of sections) {
        if (g.items.length === 0) continue;
        const isHors = (g === sectionHors);
        html += '<div class="effectif-group">';
        html +=   '<h3 class="effectif-group__title">' + escapeHtml(g.label) +
                  ' <span class="effectif-group__count">(' + g.items.length + ')</span></h3>';
        html +=   '<ul class="effectif-list">';
        for (const j of g.items) {
          const isPlaced = placedIds.has(j.joueur_id);
          const tagHtml = isHors
            ? '<span class="effectif-item__tag effectif-item__tag--renfort" title="Joueur hors du groupe de base (dépannage)">hors groupe</span>'
            : '';
          html += '<li class="effectif-item' + (isPlaced ? ' effectif-item--placed' : '') + (isHors ? ' effectif-item--hors-groupe' : '') + '" data-joueur-id="' + escapeHtml(j.joueur_id) + '" title="' + escapeHtml((j.prenom || '') + ' ' + (j.nom || '')) + (isPlaced ? ' — déjà dans la compo' : (isHors ? ' — hors du groupe de base (dépannage)' : '')) + '">';
          html +=   '<span class="effectif-item__avatar">' + escapeHtml(initiales(j.prenom, j.nom)) + '</span>';
          html +=   '<span class="effectif-item__name">';
          html +=     '<span class="effectif-item__nom">' + escapeHtml(j.nom || '?') + '</span>';
          html +=     '<span class="effectif-item__prenom">' + escapeHtml(j.prenom || '') + '</span>';
          html +=   '</span>';
          html +=   tagHtml;
          html += '</li>';
        }
        html +=   '</ul>';
        html += '</div>';
      }
      bodyEl.innerHTML = html;
      bindToggleHorsGroupeUN3();

      document.querySelectorAll('.effectif-item').forEach(function (item) {
        if (item.classList.contains('effectif-item--placed')) return;
        item.addEventListener('click', function (e) {
          e.stopPropagation();
          const joueurId = item.dataset.joueurId;
          if (joueurId) openPickerForJoueur(joueurId);
        });
        // v3.18 — drag vers le terrain (geste vivier → poste)
        if (item.dataset.joueurId) {
          item.setAttribute('draggable', 'true');
          item.addEventListener('dragstart', function (e) {
            e.dataTransfer.setData('text/plain', item.dataset.joueurId);
            e.dataTransfer.effectAllowed = 'move';
          });
        }
      });
      return;
    }

    // ────────────────────────────────────────────────────────
    // Mode legacy — code v3.7 BYTE-IDENTIQUE (preuve par diff).
    // ────────────────────────────────────────────────────────
    let vivier = State.vivier;
    if (State.filtreHideSAR) vivier = vivier.filter(j => !j.est_partenaire_entente);
    if (titleEl) titleEl.textContent = 'Effectif (' + vivier.length + ')';

    if (vivier.length === 0) {
      bodyEl.innerHTML = '<div class="effectif-panel__placeholder"><em>Aucun joueur dans le vivier.</em></div>';
      return;
    }

    const placedIds = joueursDejaPlaces();
    const groupes = {
      mom:        { label: 'Réguliers MOM',        items: [] },
      partenaire: { label: 'Partenaires entente',  items: [] },
      renfort:    { label: 'Renforts temporaires', items: [] },
      autre:      { label: 'Non-attachés',         items: [] }
    };
    for (const j of vivier) groupes[groupeJoueur(j)].items.push(j);
    for (const k in groupes) groupes[k].items.sort(compareJoueurs);

    let html = '';
    for (const k of ['mom', 'partenaire', 'renfort', 'autre']) {
      const g = groupes[k];
      if (g.items.length === 0) continue;
      html += '<div class="effectif-group">';
      html +=   '<h3 class="effectif-group__title">' + g.label + ' <span class="effectif-group__count">(' + g.items.length + ')</span></h3>';
      html +=   '<ul class="effectif-list">';
      for (const j of g.items) {
        const isPlaced = placedIds.has(j.joueur_id);
        const etq = etiquetteJoueur(j);
        const tagHtml = etq ? '<span class="effectif-item__tag effectif-item__tag--' + etq.kind + '">' + etq.label + '</span>' : '';
        html += '<li class="effectif-item' + (isPlaced ? ' effectif-item--placed' : '') + '" data-joueur-id="' + escapeHtml(j.joueur_id) + '" title="' + escapeHtml((j.prenom || '') + ' ' + (j.nom || '')) + (isPlaced ? ' — déjà dans la compo' : '') + '">';
        html +=   '<span class="effectif-item__avatar">' + escapeHtml(initiales(j.prenom, j.nom)) + '</span>';
        html +=   '<span class="effectif-item__name">';
        html +=     '<span class="effectif-item__nom">' + escapeHtml(j.nom || '?') + '</span>';
        html +=     '<span class="effectif-item__prenom">' + escapeHtml(j.prenom || '') + '</span>';
        html +=   '</span>';
        html +=   tagHtml;
        html += '</li>';
      }
      html +=   '</ul>';
      html += '</div>';
    }
    bodyEl.innerHTML = html;

    document.querySelectorAll('.effectif-item').forEach(function (item) {
      if (item.classList.contains('effectif-item--placed')) return;
      item.addEventListener('click', function (e) {
        e.stopPropagation();
        const joueurId = item.dataset.joueurId;
        if (joueurId) openPickerForJoueur(joueurId);
      });
      // v3.18 — drag vers le terrain (geste vivier → poste)
      if (item.dataset.joueurId) {
        item.setAttribute('draggable', 'true');
        item.addEventListener('dragstart', function (e) {
          e.dataTransfer.setData('text/plain', item.dataset.joueurId);
          e.dataTransfer.effectAllowed = 'move';
        });
      }
    });
  }

  // v3.8 — Toggle UN3-3 : « Piocher hors du groupe de base ».
  // Calque exact du pattern existant pour effectif-filter-sar (CSS
  // classes effectif-panel__filter réutilisées). Rendu inline dans
  // le panneau effectif (pas de modif HTML compositions.html).
  // Annonce de la conséquence dans le label : « élargit la pioche
  // au-delà du groupe » → satisfait UX §3 UN3-3.
  function renderToggleHorsGroupeUN3() {
    return (
      '<label class="effectif-panel__filter" style="margin-bottom:8px;">' +
        '<input type="checkbox" id="un3-toggle-hors-groupe"' +
          (State.includeHorsGroupe ? ' checked' : '') + '>' +
        ' Piocher hors du groupe de base ' +
        '<span style="color: var(--ink-mute); font-size: 11px;">' +
          '(dépannage — élargit la pioche au-delà du groupe)' +
        '</span>' +
      '</label>'
    );
  }

  function bindToggleHorsGroupeUN3() {
    const t = document.getElementById('un3-toggle-hors-groupe');
    if (t) t.addEventListener('change', function (e) { toggleIncludeHorsGroupe(e.target.checked); });
  }

  // ============================================================
  // 7. POPOVER PICKER
  // ============================================================

  function openPickerForSlot(posteId, role, numeroMaillot) {
    if (!State.selectedCompoId) return;
    State.popover = { mode: 'slot-vide', posteId: posteId || null, role: role || 'titulaire', numeroMaillot: numeroMaillot || null, search: '' };
    renderPopover();
  }

  function openPickerForJoueur(joueurId) {
    if (!State.selectedCompoId) return;
    State.popover = { mode: 'joueur-vivier', joueurId: joueurId, search: '' };
    renderPopover();
  }

  function closePopover() {
    State.popover = null;
    renderPopover();
  }

  function renderPopover() {
    const root = DOM.popoverRoot();
    if (!root) return;
    if (!State.popover) { root.innerHTML = ''; root.classList.remove('is-open'); return; }

    if (State.popover.mode === 'slot-vide')      root.innerHTML = renderPopoverSlotVide();
    else if (State.popover.mode === 'joueur-vivier') root.innerHTML = renderPopoverJoueurVivier();
    root.classList.add('is-open');
    bindPopoverHandlers();
  }

  // v3.4 : helper extrait pour pouvoir rafraîchir uniquement la liste
  // sans détruire l'input search (évite l'effet "à l'envers")
  // v3.8 : en mode U-N3, le marquage warning bascule de « hors
  // catégorie M14 » (legacy, comparaison categorie_id) à « hors
  // groupe » (U-N3, lecture du flag _horsGroupe). Le mode legacy
  // reste byte-identique (branche else).
  function popoverListItemsSlotVide() {
    const pv = State.popover;
    const search = (pv.search || '').toLowerCase();
    const placedIds = joueursDejaPlaces();
    const candidates = State.vivier
      .filter(j => !placedIds.has(j.joueur_id))
      .filter(j => !search || ((j.nom || '') + ' ' + (j.prenom || '')).toLowerCase().includes(search))
      .sort(compareJoueurs);

    let html = '';

    // v3.69 — SUGGESTION-POSTE : sur un poste titulaire, les joueurs du
    // vivier aptes (poste déclaré sur la fiche) passent EN TÊTE, sous
    // « Suggérés — <poste> ». Les autres restent listés plus bas.
    let suggeres = [];
    let autres = candidates;
    let labelAutresPose = false;
    if (pv.role === 'titulaire' && pv.posteId) {
      const codes = codesLegacyDuPoste(getPoste(pv.posteId));
      if (codes.size > 0) {
        suggeres = candidates.filter(j => joueurApteAuPoste(j, codes));
        if (suggeres.length > 0) {
          const setSug = new Set(suggeres);
          autres = candidates.filter(j => !setSug.has(j));
          const pSug = getPoste(pv.posteId);
          const libSug = pSug ? (pSug.libelle_court || pSug.code || '') : '';
          html += '<li class="popover__group-label">Suggérés — ' + escapeHtml(libSug) + '</li>';
          html += suggeres.map(renderCandidatSlotVide).join('');
        }
      }
    }

    // v3.19 — section « Remplaçants » : on propose AUSSI les joueurs du banc
    // pour les promouvoir sur ce poste (le clic appelle onPickJoueurPourSlot
    // comme pour le vivier ; addJoueurCompo réaffecte le joueur au poste →
    // il quitte le banc, sa place se libère, banc non recompacté). N'apparaît
    // que pour un poste de titulaire (pas quand on remplit un slot banc).
    if (pv.role === 'titulaire' && pv.posteId) {
      const remps = State.compoJoueurs
        .filter(cj => cj.role === 'remplacant')
        .map(cj => getJoueurVivier(cj.joueur_id))
        .filter(j => j && (!search || ((j.nom || '') + ' ' + (j.prenom || '')).toLowerCase().includes(search)))
        .sort(compareJoueurs);
      if (remps.length > 0) {
        html += '<li class="popover__group-label">Remplaçants (monter au XV)</li>';
        for (const j of remps) {
          html += '<li class="popover__item popover__item--from-bench" data-joueur-id="' + escapeHtml(j.joueur_id) + '">';
          html +=   '<span class="effectif-item__avatar">' + escapeHtml(initiales(j.prenom, j.nom)) + '</span>';
          html +=   '<span class="effectif-item__name">';
          html +=     '<span class="effectif-item__nom">' + escapeHtml(j.nom || '?') + '</span>';
          html +=     '<span class="effectif-item__prenom">' + escapeHtml(j.prenom || '') + '</span>';
          html +=   '</span>';
          html +=   '<span class="effectif-item__tag effectif-item__tag--bench" title="Actuellement remplaçant">banc</span>';
          html += '</li>';
        }
        html += '<li class="popover__group-label">' + (suggeres.length > 0 ? 'Autres joueurs' : 'Vivier') + '</li>';
        labelAutresPose = true;
      }
    }
    // v3.69 : sans section banc mais avec des suggérés, on sépare quand même.
    if (suggeres.length > 0 && autres.length > 0 && !labelAutresPose) {
      html += '<li class="popover__group-label">Autres joueurs</li>';
    }

    if (candidates.length === 0) {
      html += '<li class="popover__empty">Aucun joueur disponible.</li>';
    } else {
      html += autres.map(renderCandidatSlotVide).join('');
    }
    return html;
  }

  // v3.69 : rendu d'un candidat du picker slot-vide, extrait À L'IDENTIQUE
  // de la boucle v3.68 (U-N3 « hors groupe » / legacy « hors catégorie »)
  // pour servir aux sections « Suggérés » et « Autres joueurs ».
  function renderCandidatSlotVide(j) {
    let html = '';
    if (State.evenementEquipeId) {
      // U-N3 : warning = hors du groupe de base (dépannage)
      const horsGroupe = !!j._horsGroupe;
      html += '<li class="popover__item' + (horsGroupe ? ' popover__item--warning' : '') + '" data-joueur-id="' + escapeHtml(j.joueur_id) + '">';
      html +=   '<span class="effectif-item__avatar">' + escapeHtml(initiales(j.prenom, j.nom)) + '</span>';
      html +=   '<span class="effectif-item__name">';
      html +=     '<span class="effectif-item__nom">' + escapeHtml(j.nom || '?') + '</span>';
      html +=     '<span class="effectif-item__prenom">' + escapeHtml(j.prenom || '') + '</span>';
      html +=   '</span>';
      if (horsGroupe) {
        html += '<span class="effectif-item__tag effectif-item__tag--renfort" title="Joueur hors du groupe de base">hors groupe</span>';
        html += '<span class="popover__warning" title="Hors du groupe de base (dépannage)">⚠</span>';
      }
      html += '</li>';
    } else {
      // Legacy : warning = hors catégorie de référence (perimetreCat.active),
      // repli null fail-safe — cf. _joueurHorsCategorieLegacy.
      const horsCat = _joueurHorsCategorieLegacy(j);
      const etq = etiquetteJoueur(j);
      const tagHtml = etq ? '<span class="effectif-item__tag effectif-item__tag--' + etq.kind + '">' + etq.label + '</span>' : '';
      html += '<li class="popover__item' + (horsCat ? ' popover__item--warning' : '') + '" data-joueur-id="' + escapeHtml(j.joueur_id) + '">';
      html +=   '<span class="effectif-item__avatar">' + escapeHtml(initiales(j.prenom, j.nom)) + '</span>';
      html +=   '<span class="effectif-item__name">';
      html +=     '<span class="effectif-item__nom">' + escapeHtml(j.nom || '?') + '</span>';
      html +=     '<span class="effectif-item__prenom">' + escapeHtml(j.prenom || '') + '</span>';
      html +=   '</span>';
      html +=   tagHtml;
      if (horsCat) html += '<span class="popover__warning" title="Hors catégorie M14 (dépannage)">⚠</span>';
      html += '</li>';
    }
    return html;
  }

  function renderPopoverSlotVide() {
    const pv = State.popover;
    let titre;
    if (pv.role === 'titulaire' && pv.posteId) {
      const poste = getPoste(pv.posteId);
      titre = poste ? ('Poste ' + poste.numero_xv + ' — ' + (poste.libelle_long || poste.libelle_court)) : 'Poste inconnu';
    } else {
      titre = 'Remplaçant n°' + (pv.numeroMaillot || '?');
    }

    let html = '<div class="popover" role="dialog" aria-label="Choisir un joueur">';
    html +=   '<div class="popover__header">';
    html +=     '<h3 class="popover__title">' + escapeHtml(titre) + '</h3>';
    html +=     '<button type="button" class="popover__close" data-action="close" aria-label="Fermer">×</button>';
    html +=   '</div>';
    html +=   '<div class="popover__search">';
    html +=     '<input type="text" class="popover__input" id="popover-search" placeholder="Rechercher un joueur…" value="' + escapeHtml(pv.search || '') + '" autocomplete="off">';
    html +=   '</div>';
    html +=   '<ul class="popover__list">';
    html +=     popoverListItemsSlotVide();
    html +=   '</ul>';
    html += '</div>';
    return html;
  }

  // v3.4 : helper extrait pour rafraîchissement ciblé (cf slot-vide)
  function popoverListItemsJoueurVivier() {
    const pv = State.popover;
    const search = (pv.search || '').toLowerCase();
    const postesLibres = postesVides().filter(p =>
      !search || (((p.libelle_long || '') + ' ' + (p.libelle_court || '') + ' ' + (p.code || '')).toLowerCase().includes(search))
    );

    let html = '';
    if (postesLibres.length === 0) {
      html += '<li class="popover__empty">Tous les postes XV sont déjà occupés.</li>';
    } else {
      // v3.70 — SUGGESTION-POSTE (sens joueur → poste) : les postes libres
      // déclarés sur la fiche du joueur passent en tête (« Postes du joueur »),
      // les autres suivent (« Autres postes »). Joueur sans poste connu → liste
      // identique à v3.69.
      const joueur = getJoueurVivier(pv.joueurId);
      const aptes = postesLibres.filter(p => joueurApteAuPoste(joueur, codesLegacyDuPoste(p)));
      const setAptes = new Set(aptes);
      const autresPostes = postesLibres.filter(p => !setAptes.has(p));
      const itemPoste = function (p) {
        return '<li class="popover__item popover__item--poste" data-poste-id="' + escapeHtml(p.id) + '">' +
                 '<span class="slot__num">' + escapeHtml(p.numero_xv) + '</span>' +
                 '<span class="popover__poste-libelle">' + escapeHtml(p.libelle_long || p.libelle_court) + '</span>' +
               '</li>';
      };
      if (aptes.length > 0) {
        html += '<li class="popover__group-label">Postes du joueur</li>';
        html += aptes.map(itemPoste).join('');
        if (autresPostes.length > 0) html += '<li class="popover__group-label">Autres postes</li>';
      }
      html += autresPostes.map(itemPoste).join('');
    }
    html += '<li class="popover__item popover__item--remp" data-mode="remplacant">';
    html +=   '<span class="slot__num">R</span>';
    html +=   '<span class="popover__poste-libelle">→ Mettre dans les remplaçants</span>';
    html += '</li>';
    return html;
  }

  function renderPopoverJoueurVivier() {
    const pv = State.popover;
    const joueur = getJoueurVivier(pv.joueurId);
    if (!joueur) return '';

    let html = '<div class="popover" role="dialog" aria-label="Affecter à un poste">';
    html +=   '<div class="popover__header">';
    html +=     '<h3 class="popover__title">' + escapeHtml((joueur.nom || '') + ' ' + (joueur.prenom || '')) + '</h3>';
    html +=     '<button type="button" class="popover__close" data-action="close" aria-label="Fermer">×</button>';
    html +=   '</div>';
    html +=   '<p class="popover__subtitle">Choisir un poste libre ou la zone des remplaçants.</p>';
    html +=   '<div class="popover__search">';
    html +=     '<input type="text" class="popover__input" id="popover-search" placeholder="Rechercher un poste…" value="' + escapeHtml(pv.search || '') + '" autocomplete="off">';
    html +=   '</div>';
    html +=   '<ul class="popover__list">';
    html +=     popoverListItemsJoueurVivier();
    html +=   '</ul>';
    html += '</div>';
    return html;
  }

  function bindPopoverHandlers() {
    const root = DOM.popoverRoot();
    if (!root) return;

    root.querySelectorAll('[data-action="close"]').forEach(el =>
      el.addEventListener('click', function (e) { e.stopPropagation(); closePopover(); })
    );

    const input = root.querySelector('#popover-search');
    if (input) {
      input.focus();
      // v3.4 : ne pas re-render tout le popover à chaque frappe, sinon
      // l'input est détruit/recréé et le curseur retourne en position 0
      // (effet "à l'envers" : 'obi' devient 'ibo'). On rafraîchit
      // uniquement la liste de résultats.
      input.addEventListener('input', function (e) {
        if (State.popover) State.popover.search = e.target.value;
        refreshPopoverList();
      });
    }

    if (State.popover && State.popover.mode === 'slot-vide') {
      root.querySelectorAll('.popover__item[data-joueur-id]').forEach(function (li) {
        li.addEventListener('click', function (e) {
          e.stopPropagation();
          const joueurId = li.dataset.joueurId;
          // v3.19→ fix : un joueur DÉJÀ dans la compo (remplaçant promu, classe
          // --from-bench) ne peut pas passer par onPickJoueurPourSlot (INSERT →
          // viole l'unicité). On le promeut via onDropJoueurSurPoste qui gère
          // existant→updateJoueurCompo. Les joueurs du vivier (nouveaux) gardent
          // le chemin add historique (onPickJoueurPourSlot, byte-identique).
          if (li.classList.contains('popover__item--from-bench')) {
            const posteId = State.popover && State.popover.posteId;
            closePopover();
            if (posteId) onDropJoueurSurPoste(joueurId, posteId);
          } else {
            onPickJoueurPourSlot(joueurId);
          }
        });
      });
    } else if (State.popover && State.popover.mode === 'joueur-vivier') {
      root.querySelectorAll('.popover__item[data-poste-id]').forEach(li =>
        li.addEventListener('click', function (e) { e.stopPropagation(); onPickPostePourJoueur(li.dataset.posteId); })
      );
      const rempEl = root.querySelector('.popover__item--remp');
      if (rempEl) rempEl.addEventListener('click', function (e) { e.stopPropagation(); onPickPostePourJoueur(null); });
    }
  }

  function bindPopoverOutsideClick() {
    document.addEventListener('click', function (e) {
      const root = DOM.popoverRoot();
      if (!State.popover || !root) return;
      if (root.contains(e.target)) return;
      closePopover();
    });
  }

  // v3.4 : rafraîchir uniquement la liste de résultats sans toucher
  // à l'input de recherche. Évite que le curseur retourne en position 0
  // à chaque frappe ("obi" devenait "ibo").
  function refreshPopoverList() {
    const root = DOM.popoverRoot();
    if (!root || !State.popover) return;
    const ul = root.querySelector('.popover__list');
    if (!ul) return;

    if (State.popover.mode === 'slot-vide') {
      ul.innerHTML = popoverListItemsSlotVide();
      ul.querySelectorAll('.popover__item[data-joueur-id]').forEach(li =>
        li.addEventListener('click', function (e) { e.stopPropagation(); onPickJoueurPourSlot(li.dataset.joueurId); })
      );
    } else if (State.popover.mode === 'joueur-vivier') {
      ul.innerHTML = popoverListItemsJoueurVivier();
      ul.querySelectorAll('.popover__item[data-poste-id]').forEach(li =>
        li.addEventListener('click', function (e) { e.stopPropagation(); onPickPostePourJoueur(li.dataset.posteId); })
      );
      const rempEl = ul.querySelector('.popover__item--remp');
      if (rempEl) rempEl.addEventListener('click', function (e) { e.stopPropagation(); onPickPostePourJoueur(null); });
    }
  }

  // ============================================================
  // 8. ACTIONS
  // ============================================================

  async function selectEvenement(evtId) {
    State.selectedEvenementId = evtId;
    State.compos = [];
    State.selectedCompoId = null;
    State.compoJoueurs = [];
    closePopover();
    renderEventBanner();
    renderCompoTabs();
    renderFillIndicator();
    renderEditorArea();
    renderEffectifPanel();

    await loadComposForCurrentEvent();
    if (State.selectedCompoId) await loadCompoJoueurs();

    renderEventBanner();
    renderCompoTabs();
    renderFillIndicator();
    renderEditorArea();
    renderEffectifPanel();
  }

  async function selectCompo(compoId) {
    State.selectedCompoId = compoId;
    State.compoJoueurs = [];
    closePopover();
    renderCompoTabs();
    renderFillIndicator();
    renderEditorArea();

    await loadCompoJoueurs();

    renderFillIndicator();
    renderEditorArea();
    renderEffectifPanel();
  }

  function toggleEventSelector() {
    const list = DOM.eventSelectorList();
    if (list) list.classList.toggle('is-open');
  }
  function closeEventSelector() {
    const list = DOM.eventSelectorList();
    if (list) list.classList.remove('is-open');
  }
  function toggleFiltreSAR(checked) {
    State.filtreHideSAR = !!checked;
    renderEffectifPanel();
  }

  // v3.8 — Toggle UN3-3 : élargit la pioche au hors-groupe. Recharge
  // le vivier (chemin loadVivier U-N3 lit listJoueursCategorieEntente
  // si State.includeHorsGroupe, sinon listGroupeEngage seul). Le
  // refresh complet effectif + slots est nécessaire car la pioche
  // disponible change.
  async function toggleIncludeHorsGroupe(checked) {
    State.includeHorsGroupe = !!checked;
    await loadVivier();
    renderEffectifPanel();
  }

  async function onCreateBaseClick() {
    if (!State.selectedEvenementId) return;
    // v3.9 — Garde anti-concurrence : si la fonction est déjà en
    // cours d'exécution (double-clic, re-render concurrent), on
    // sort immédiatement. Plus robuste que btn.disabled seul (qui
    // peut être contourné par 2 clics avant propagation DOM ou par
    // un re-render du bouton entre les deux clics).
    if (State.isCreatingBase) return;
    State.isCreatingBase = true;

    const btn = document.getElementById('btn-create-base');
    if (btn) { btn.disabled = true; btn.textContent = 'Création en cours…'; }

    try {
      // v3.8 — en mode U-N3, on propage evenement_equipe_id à la
      // base créée (Q4a actée : geste explicite via CTA existant +
      // option A Q1a : seule la base porte le lien équipe engagée).
      // createCompo v1.27 accepte le paramètre additif (rétro-compat
      // stricte : absent = comportement legacy, NULL en base).
      const params = { evenement_id: State.selectedEvenementId, type_compo: 'base' };
      if (State.evenementEquipeId) {
        params.evenement_equipe_id = State.evenementEquipeId;
      }
      const r = await SupabaseHub.createCompo(params);
      if (!r.ok) {
        alert('Erreur création compo de base : ' + r.error);
        if (btn) { btn.disabled = false; btn.textContent = 'Créer la compo de base'; }
        return;
      }
      await loadComposForCurrentEvent();
      State.selectedCompoId = r.data.id;
      await loadCompoJoueurs();
      renderEventBanner();
      renderCompoTabs();
      renderFillIndicator();
      renderEditorArea();
      renderEffectifPanel();
    } finally {
      // v3.9 — Garde toujours relâchée, même en cas d'erreur ou
      // exception. Indispensable pour permettre une nouvelle
      // tentative si la 1ʳᵉ a échoué pour une raison légitime
      // (réseau, conflit base, etc.).
      State.isCreatingBase = false;
    }
  }

  // v3.12 (6c-6) — Crée une compo de MATCH par duplication de la base.
  //   matchId fourni  → compo rattachée à ce match (evenement_id = matchId,
  //                     option α). Cas onglet « à faire ».
  //   matchId === null → compo « libre » (brouillon) rattachée à la racine
  //                     (bouton « + »). Pas de match précis.
  // Garde anti-double-clic (State.isCreatingMatch + try/finally), patron
  // identique à onCreateBaseClick. Après succès : recharge, sélectionne la
  // nouvelle compo, re-rend.
  async function onCreateMatchCompo(matchId) {
    if (State.isCreatingMatch) return;
    const base = State.compos.find(c => c.type_compo === 'base');
    if (!base) { alert('Crée d\'abord la compo de base.'); return; }
    // evenement_id de la future compo : le match (α) ou la racine (libre).
    // Calculé AVANT la garde pour que la recherche d'existante porte sur la
    // même cible que l'INSERT (sinon collision idx unique côté base).
    const cibleEvenementId = matchId || State.selectedEvenementId;
    // Si une compo de match existe DÉJÀ pour cette cible, on l'ouvre au lieu
    // d'en recréer une. Couvre le cas match (matchId) ET le cas « libre »
    // (matchId null → cible = racine) : l'index unique
    // idx_compositions_active_match_per_base_cote interdit un 2e INSERT actif
    // sur (compo_base_origine_id, evenement_id, cote), donc le « + » doit être
    // idempotent dans les deux cas.
    if (cibleEvenementId) {
      const existante = State.compos.find(
        c => c.type_compo === 'match'
          && c.evenement_id === cibleEvenementId
          && c.compo_base_origine_id === base.id
      );
      if (existante) { selectCompo(existante.id); return; }
    }
    State.isCreatingMatch = true;
    try {
      const r = await SupabaseHub.duplicateCompoFromBase(base.id, cibleEvenementId);
      if (!r || !r.ok) {
        alert('Erreur création compo de match : ' + ((r && r.error) || 'inconnue'));
        return;
      }
      await loadComposForCurrentEvent();
      const newId = r.data && r.data.compo && r.data.compo.id;
      if (newId) State.selectedCompoId = newId;
      await loadCompoJoueurs();
      renderEventBanner();
      renderCompoTabs();
      renderFillIndicator();
      renderEditorArea();
      renderEffectifPanel();
    } finally {
      State.isCreatingMatch = false;
    }
  }

  async function onPickJoueurPourSlot(joueurId) {
    const pv = State.popover;
    if (!pv) return;
    const joueur = getJoueurVivier(joueurId);
    if (!joueur) return;

    // v3.8 — en mode U-N3, est_depannage_hors_categorie reflète
    // « hors du groupe de base » (UN3-4, expose le champ EXISTANT
    // sql/18, non inventé). En legacy, comportement v3.7 préservé
    // (comparaison categorie_id, désormais via _joueurHorsCategorieLegacy).
    const horsCat = State.evenementEquipeId
      ? !!joueur._horsGroupe
      : _joueurHorsCategorieLegacy(joueur);
    const params = {
      composition_id: State.selectedCompoId,
      joueur_id: joueurId,
      role: pv.role || 'titulaire',
      etat_joueur: etatJoueurPourCompoCourante(),
      est_depannage_hors_categorie: horsCat
    };
    if (pv.role === 'titulaire' && pv.posteId) {
      params.poste_id = pv.posteId;
      const p = getPoste(pv.posteId);
      if (p && p.numero_xv) params.numero_maillot = p.numero_xv;
    } else if (pv.role === 'remplacant') {
      const libres = postesVides();
      params.poste_id = libres.length > 0 ? libres[0].id : (State.postes[0] && State.postes[0].id);
      params.numero_maillot = pv.numeroMaillot || 16;
    }

    if (!params.poste_id) {
      alert('Erreur interne : aucun poste disponible en base. Vérifie le chargement du référentiel postes.');
      return;
    }

    const r = await SupabaseHub.addJoueurCompo(params);
    if (!r.ok) { alert('Erreur ajout joueur : ' + r.error); return; }
    closePopover();
    await loadCompoJoueurs();
    await _tasserBanc();   // v3.99 BANC-CONTINU (D1)
    renderFillIndicator();
    renderEditorArea();
    renderEffectifPanel();
  }

  async function onPickPostePourJoueur(posteId) {
    const pv = State.popover;
    if (!pv) return;
    const joueur = getJoueurVivier(pv.joueurId);
    if (!joueur) return;

    // v3.8 — idem onPickJoueurPourSlot ci-dessus : bascule par mode.
    const horsCat = State.evenementEquipeId
      ? !!joueur._horsGroupe
      : _joueurHorsCategorieLegacy(joueur);
    const params = {
      composition_id: State.selectedCompoId,
      joueur_id: pv.joueurId,
      etat_joueur: etatJoueurPourCompoCourante(),
      est_depannage_hors_categorie: horsCat
    };
    if (posteId) {
      params.role = 'titulaire';
      params.poste_id = posteId;
      const p = getPoste(posteId);
      if (p && p.numero_xv) params.numero_maillot = p.numero_xv;
    } else {
      // v3.96 (COMPO-XII) : plage du banc selon le format (helper commun).
      params.role = 'remplacant';
      params.numero_maillot = prochainNumeroBancLibre();
      const libres = postesVides();
      params.poste_id = libres.length > 0 ? libres[0].id : (State.postes[0] && State.postes[0].id);
    }

    if (!params.poste_id) {
      alert('Erreur interne : aucun poste disponible en base. Vérifie le chargement du référentiel postes.');
      return;
    }

    const r = await SupabaseHub.addJoueurCompo(params);
    if (!r.ok) { alert('Erreur ajout joueur : ' + r.error); return; }
    closePopover();
    await loadCompoJoueurs();
    await _tasserBanc();   // v3.99 BANC-CONTINU (D1)
    renderFillIndicator();
    renderEditorArea();
    renderEffectifPanel();
  }

  async function onRemoveJoueurClick(compoJoueurId) {
    const r = await SupabaseHub.removeJoueurCompo(compoJoueurId);
    if (!r.ok) { alert('Erreur retrait : ' + r.error); return; }
    await loadCompoJoueurs();
    await _tasserBanc();   // v3.99 BANC-CONTINU (D1)
    renderFillIndicator();
    renderEditorArea();
    renderEffectifPanel();
  }

  // Désigne le capitaine de la compo courante (bouton « C » d'un titulaire).
  // Atomique côté base (RPC definir_capitaine) : pose ce joueur capitaine et
  // retire l'ancien. renderEditorArea() re-rend la vue courante — liste OU
  // terrain (qui redessine le badge « C » et rejoue _injecterPhotosTerrain) —
  // donc la mise à jour est visible dans les deux vues.
  async function onCapitaineClick(compoJoueurId) {
    if (!State.selectedCompoId || !compoJoueurId) return;
    const r = await SupabaseHub.definirCapitaine(State.selectedCompoId, compoJoueurId);
    if (!r.ok) { alert('Désignation capitaine impossible : ' + r.error); return; }
    await loadCompoJoueurs();
    renderEditorArea();
  }

  // Validation / dé-validation de la compo de base.
  // Le garde-fou d'état est porté par le serveur (validateCompo/
  // unvalidateCompo : .eq('etat',...)), on remonte juste son message.
  async function onValidateCompoClick(compoId) {
    if (!compoId) return;
    // Voie 2 (lot 5) — validation via la RPC dédiée valider_composition :
    // transition brouillon→validee gardée par la capability valider_compo
    // (seul le référent valide ; entr. principal / adjoint refusés en base).
    // Remplace l'UPDATE direct validateCompo, qui ne vérifiait que le droit
    // d'écriture RLS et laissait donc valider quiconque pouvait écrire.
    const r = await SupabaseHub.validerComposition(compoId);
    if (!r.ok) { alert('Validation impossible : ' + r.error); return; }
    await loadComposForCurrentEvent();
    if (State.selectedCompoId) await loadCompoJoueurs();
    renderEventBanner();
    renderCompoTabs();
    renderFillIndicator();
    renderEditorArea();
    renderEffectifPanel();
  }

  async function onUnvalidateCompoClick(compoId) {
    if (!compoId) return;
    if (!window.confirm('Repasser cette compo en brouillon ? Elle ne sera plus considérée comme validée.')) return;
    const r = await SupabaseHub.unvalidateCompo(compoId);
    if (!r.ok) { alert('Action impossible : ' + r.error); return; }
    await loadComposForCurrentEvent();
    if (State.selectedCompoId) await loadCompoJoueurs();
    renderEventBanner();
    renderCompoTabs();
    renderFillIndicator();
    renderEditorArea();
    renderEffectifPanel();
  }

  // ============================================================
  // 9. CHARGEMENTS
  // ============================================================

  async function loadEvenements() {
    // v3.8 — En mode U-N3, l'évènement est fixé par l'URL et résolu
    // via getEvenementEquipeContext (1 seul evt, pas un listing).
    // En legacy : byte-identique v3.7 (listing 60 jours pour M14).
    if (State.evenementEquipeId) {
      const ctx = await SupabaseHub.getEvenementEquipeContext(State.evenementEquipeId);
      if (!ctx || !ctx.ok) {
        console.error('MOM Hub: loadEvenements() U-N3 — contexte introuvable', ctx && ctx.error);
        State.evenements = [];
        State.evenementEquipeContext = null;
        return State.evenements;
      }
      State.evenementEquipeContext = ctx.data;
      if (_estEntenteM16(ctx.data)) _chargerClubsEntente();   // v3.88 — logos clubs du bandeau entente M16 (non bloquant)
      const evt = ctx.data.evenement || null;
      State.evenements = evt ? [{
        id: evt.id,
        code: evt.code,
        libelle: evt.libelle,
        date_debut: evt.date_debut,
        type_evenement: evt.type_evenement
      }] : [];
      return State.evenements;
    }
    // v3.68 (COMPO-RATTACHEMENT-CATEGORIE) : ancre CATÉGORIE — p_equipe_id
    // null, p_categorie_id = _catActive() (filtre natif de la RPC, pt 169).
    // Couvre les évènements rattachés-catégorie (equipe_id NULL) que
    // l'ancre équipe excluait (H1 : pas d'OR de transition dans la RPC).
    State.evenements = await SupabaseHub.getEvenementsAVenir(null, 60, _catActive());
    return State.evenements;
  }
  async function loadComposForCurrentEvent() {
    if (!State.selectedEvenementId) { State.compos = []; return; }
    // v3.8 — En mode U-N3 : compos rattachées à l'équipe engagée
    // courante. Lecture en 2 temps cohérente Q1a (matchs ne portent
    // pas evenement_equipe_id, dérivent via compo_base_origine_id) :
    //   1) getCompoForEvenementEquipe → base de cette équipe engagée
    //   2) listCompositionsByEquipe → matchs filtrés par
    //      compo_base_origine_id === base.id
    // En legacy : code v3.7 byte-identique (listCompositionsByEquipe
    // sur M14_TEAM_UUID, filtre par evenement_id).
    if (State.evenementEquipeId) {
      const liesAEquipe = await SupabaseHub.getCompoForEvenementEquipe(State.evenementEquipeId);
      // base = type_compo='base' (peut être 0 ou 1 ; sql/50 garantit
      // au plus 1 active par (evt, equipe engagée, cote))
      const base = (liesAEquipe || []).find(c => c.type_compo === 'base') || null;
      if (!base) {
        State.compos = [];
        State.selectedCompoId = null;
        State.matchsDeLequipe = [];
        return;
      }
      // v3.12 (6c-6) — charge les MATCHS de cette équipe dans le tournoi
      // (pour les onglets). Racine = evenement de la base ; equipe via ctx.
      const racineId = State.selectedEvenementId;
      const equipeId = State.evenementEquipeContext
                    && State.evenementEquipeContext.equipe
                    && State.evenementEquipeContext.equipe.id;
      State.matchsDeLequipe = (racineId && equipeId)
        ? await SupabaseHub.listMatchsDeLequipe(racineId, equipeId)
        : [];
      // v3.12 (6c-6, option α) — les compos de MATCH dérivées de cette base
      // sont reconnues par compo_base_origine_id === base.id (lien robuste).
      // Leur evenement_id pointe vers le MATCH (plus la racine) → on NE filtre
      // PLUS par evenement_id === racine (ancien filtre v3.8 devenu faux en α).
      // v3.24 — FIX multi-équipes : les feuilles de match portent
      // l'evenement_id du MATCH (equipe_id = équipe ENGAGÉE, ≠ M14), donc
      // listCompositionsByEquipe(M14) les excluait via sa jointure
      // evenements!inner sur equipe_id (bug : onglet match affiché « à faire »
      // alors que la compo existe → re-création → 409 contrainte unique).
      // On lit désormais les matchs par compo_base_origine_id (lien robuste).
      const matchsDeLaBase = await SupabaseHub.listMatchsParBaseOrigine(base.id);
      State.compos = [base].concat(matchsDeLaBase);
      State.selectedCompoId = base.id;
      return;
    }
    // v3.68 (COMPO-RATTACHEMENT-CATEGORIE, D3a) : listing par CATÉGORIE
    // (wrapper v1.78) — les compos d'évènements equipe_id NULL redeviennent
    // visibles (5 compos actives invisibles sondées au 09/07, H1 confirmée).
    const all = await SupabaseHub.listCompositionsByCategorie(_catActive());
    State.compos = all.filter(c => c.evenement_id === State.selectedEvenementId);
    const compoBase = State.compos.find(c => c.type_compo === 'base');
    if (compoBase)                       State.selectedCompoId = compoBase.id;
    else if (State.compos.length > 0)    State.selectedCompoId = State.compos[0].id;
    else                                 State.selectedCompoId = null;
  }
  async function loadCompoJoueurs() {
    if (!State.selectedCompoId) { State.compoJoueurs = []; State.baseJoueurs = []; return; }
    const complet = await SupabaseHub.getCompoComplete(State.selectedCompoId);
    State.compoJoueurs = complet ? complet.joueurs : [];
    // v3.21 — pour dériver l'état (base/modifié) par comparaison, on charge
    // aussi les joueurs de la compo de BASE quand la compo courante est un
    // match. Indexés par poste pour comparaison rapide. Pour la base elle-même
    // (ou hors contexte), baseJoueurs reste vide (pas de comparaison).
    const compoCourante = State.compos.find(c => c.id === State.selectedCompoId);
    if (compoCourante && compoCourante.type_compo === 'match') {
      const base = State.compos.find(c => c.type_compo === 'base');
      if (base) {
        const baseComplet = await SupabaseHub.getCompoComplete(base.id);
        State.baseJoueurs = baseComplet ? baseComplet.joueurs : [];
      } else {
        State.baseJoueurs = [];
      }
    } else {
      State.baseJoueurs = [];
    }
  }

  // pt 214 — Staff convoqué du groupe N2 (role='staff'), pour la section Staff
  // de la vue Liste. Disponible uniquement en mode U-N3 (evenementEquipeId).
  // Dégradation propre : hors U-N3 ou sans staff → liste vide, section masquée.
  async function loadStaffConvoque() {
    State.staffConvoque = [];
    if (!State.evenementEquipeId) return;
    const rows = await SupabaseHub.listGroupeEngage(State.evenementEquipeId) || [];
    State.staffConvoque = rows
      .filter(function (r) {
        return r && r.collectif_membre && r.collectif_membre.role === 'staff';
      })
      .map(function (r) {
        var cm = r.collectif_membre;
        var p = cm.personnes || {};
        return { collectif_membre_id: cm.id, personne_id: cm.personne_id,
                 nom: p.nom || '', prenom: p.prenom || '' };
      })
      .sort(function (a, b) { return (a.nom + a.prenom).localeCompare(b.nom + b.prenom); });
  }

  async function loadVivier() {
    // v3.8 — En mode U-N3, la pioche = groupe N2 de l'équipe engagée
    // (UN3-1), avec filtre role='joueur' (UN3-6, le staff ne joue
    // pas). Toggle UN3-3 : si State.includeHorsGroupe, on élargit
    // via listJoueursCategorieEntente (pioche élargie au collectif
    // de la catégorie), avec marquage _horsGroupe sur les joueurs
    // qui ne sont PAS dans le groupe N2. Normalisation vers la forme
    // legacy {joueur_id, nom, prenom, categorie_id, ...} pour rester
    // compatible avec les helpers de rendu existants (getJoueurVivier,
    // renderSlotPoste etc. — qui lisent .joueur_id et .nom/.prenom).
    // En legacy : code v3.7 byte-identique (getVivierCompo M14).
    if (State.evenementEquipeId) {
      const ctx = State.evenementEquipeContext;
      const ententeId = ctx && ctx.entente ? ctx.entente.id : null;
      const categorieId = ctx && ctx.entente ? ctx.entente.categorie_id : null;

      // Pioche N2 (groupe convoqué)
      const groupe = await SupabaseHub.listGroupeEngage(State.evenementEquipeId);
      const groupeJoueurs = (groupe || []).filter(
        m => m.collectif_membre && m.collectif_membre.role === 'joueur'
      );
      State.groupeIds = new Set();
      const vivier = groupeJoueurs.map(function (m) {
        const cm = m.collectif_membre;
        const personnes = cm.personnes || {};
        State.groupeIds.add(cm.personne_id);
        return {
          joueur_id: cm.personne_id,
          nom: personnes.nom || '',
          prenom: personnes.prenom || '',
          categorie_id: categorieId,
          _horsGroupe: false
        };
      });

      // Pioche élargie si toggle UN3-3 actif
      if (State.includeHorsGroupe && ententeId) {
        const elargi = await SupabaseHub.listJoueursCategorieEntente(ententeId);
        for (const j of (elargi || [])) {
          if (!State.groupeIds.has(j.personne_id)) {
            vivier.push({
              joueur_id: j.personne_id,
              nom: j.nom || '',
              prenom: j.prenom || '',
              categorie_id: categorieId,
              _horsGroupe: true
            });
          }
        }
      }

      // Enrichissement club : la voie "groupe de base" (get_noms_personnes)
      // ne remonte pas le club de rattachement. On le résout via la RPC gardée
      // get_clubs_personnes pour que l'export compo (grille de logos clubs +
      // couleur par club) fonctionne. Dégradation honnête : Map vide → club ''.
      try {
        const clubMap = await SupabaseHub._resolveClubs(
          vivier.map(function (j) { return j.joueur_id; })
        );
        if (clubMap && clubMap.size) {
          vivier.forEach(function (j) {
            if (!j.club_principal_nom_court && clubMap.has(j.joueur_id)) {
              j.club_principal_nom_court = clubMap.get(j.joueur_id);
            }
          });
        }
      } catch (e) {
        console.warn('MOM Hub: enrichissement club vivier échoué (non bloquant)', e);
      }

      // v3.69 — postes déclarés (suggestion au picker), non bloquant.
      // v3.71 — au boot, init lance loadEvenements/loadVivier EN PARALLÈLE
      // (Promise.all) : le contexte peut ne pas être encore posé → catégorie
      // relue ici via getEvenementEquipeContext (lecture seule, locale à
      // l'enrichissement ; aucun autre usage du contexte n'est modifié).
      let catPostes = categorieId;
      if (!catPostes) {
        try {
          const rc = await SupabaseHub.getEvenementEquipeContext(State.evenementEquipeId);
          catPostes = (rc && rc.ok && rc.data && rc.data.entente) ? rc.data.entente.categorie_id : null;
        } catch (e) {
          console.warn('MOM Hub: catégorie pour enrichissement postes introuvable (non bloquant)', e);
        }
      }
      await enrichirPostesVivier(vivier, catPostes);

      State.vivier = vivier;
      State.vivierById = new Map();
      for (const j of State.vivier) State.vivierById.set(j.joueur_id, j);
      return State.vivier;
    }
    // v3.68 (COMPO-RATTACHEMENT-CATEGORIE) : vivier par CATÉGORIE — RPC
    // get_vivier_compo_categorie (pt 186, authenticated only). Même forme
    // de sortie que la voie équipe (colonnes equipe_joueurs à NULL).
    State.vivier = await SupabaseHub.getVivierCompoCategorie(_catActive());
    // v3.69 — postes déclarés (suggestion au picker), non bloquant.
    await enrichirPostesVivier(State.vivier, _catActive());
    State.vivierById = new Map();
    for (const j of State.vivier) State.vivierById.set(j.joueur_id, j);
    return State.vivier;
  }
  async function loadPostes() {
    const all = await SupabaseHub.getPostes();
    // v3.7 — n'expose QUE les vrais postes de terrain. Les lignes
    // est_regroupement=true (PIL/2L/3L/CTR/AIL) sont des regroupements
    // tactiques de substitution, jamais des positions de jeu : exclues
    // du référentiel de slots. Source : dump table postes (20 lignes =
    // 15 est_regroupement=false + 5 true). Corrige le rendu de 20 slots
    // titulaires au lieu de 15. Prédicat défensif (!truthy) : seules les
    // lignes explicitement regroupement sont retirées.
    State.postes = (all || [])
      .filter(p => !p.est_regroupement)
      .sort((a, b) => (a.numero_xv || 99) - (b.numero_xv || 99));
    State.postesById = new Map();
    for (const p of State.postes) State.postesById.set(p.id, p);
    return State.postes;
  }

  // ============================================================
  // 10. INIT
  // ============================================================

  async function init() {
    // v3.8 — Lecture URL ?evenement_equipe=<uuid> au boot (SD-1
    // actée 20/05). Param absent = mode legacy (M14 hard-codé,
    // chemins v3.7 byte-identiques). Param présent = mode U-N3.
    try {
      const params = new URLSearchParams(window.location.search);
      const raw = params.get('evenement_equipe');
      if (raw && raw.trim()) State.evenementEquipeId = raw.trim();
    } catch (_) { /* SSR ou contexte sans window — laisser null */ }

    // Multi-cat — MODE LEGACY UNIQUEMENT : en U-N3 l'équipe est imposée
    // par l'URL, on ne propage rien. En legacy, on résout la catégorie
    // active + son équipe AVANT les chargements (les 3 appels legacy
    // liront _equipeActive()). Repli M14 si socle absent.
    if (_estModeLegacy()) {
      if (typeof SupabaseHub !== 'undefined'
          && typeof SupabaseHub.resoudrePerimetreCategories === 'function') {
        try {
          State.perimetreCat = await SupabaseHub.resoudrePerimetreCategories();
        } catch (e) {
          console.warn('CompositionsEditor: périmètre catégories indisponible.', e);
          State.perimetreCat = null;
        }
      }
      // PERSONA-NON-STAFF-GENERALISATION-D4 (juil. 2026) — garde périmètre
      // vide (MODE LEGACY UNIQUEMENT). Un compte identifié sans catégorie
      // rattachée (mes_categories_autorisees()=0 → resoudrePerimetreCategories
      // renvoie {vide:true}, ex. Jules JUNG) ne doit voir AUCUN geste
      // d'écriture de l'éditeur (CTA « Créer la compo de base », onglet « + »,
      // onglet « à faire » cliquable=créer) ni de repli sur une catégorie qui
      // n'est pas la sienne. Doctrine héritée pt 196 : empty-state honnête,
      // jamais de repli. On sort AVANT tout load*/render* : ces gestes naissent
      // dans renderEditorArea/renderCompoTabs, donc ne rien rendre = tout
      // masquer d'un coup. La lecture est déjà fermée en base (RLS sql_197) ;
      // cette garde est la bretelle d'affichage (front cesse de mentir).
      // Le mode U-N3 (?evenement_equipe=) n'entre PAS dans ce bloc : équipe
      // imposée par l'URL, périmètre légitime (capitaine/staff) — intact.
      if (_composPerimetreEstVide()) {
        _composPeindreEmptyStatePerimetre();
        return;
      }
      State.equipesCategorieActive = await _composResoudreEquipesCategorieActive();
      _composChoisirEquipeActive(); // pose State.equipeActive (null si vide)
    }

    await Promise.all([ loadEvenements(), loadVivier(), loadPostes() ]);
    await loadStaffConvoque();  // pt 214 : staff N2 pour la section Staff (vue Liste)

    if (State.evenements.length > 0) {
      State.selectedEvenementId = State.evenements[0].id;
      await loadComposForCurrentEvent();
      if (State.selectedCompoId) await loadCompoJoueurs();
    }

    // v3.60 — Deep-link match : ?match=<id> cible la compo de match dont
    // evenement_id===<id> (appariement option α, cf. renderCompoTabs v3.12).
    // Posé APRÈS loadComposForCurrentEvent (State.compos peuplé) et AVANT
    // les renders, pour que renderCompoTabs/renderEditorArea reflètent
    // d'emblée la bonne compo. Param absent ou compo introuvable = no-op
    // (chemin v3.59 préservé : on reste sur la compo par défaut déjà
    // sélectionnée). selectCompo recharge déjà loadCompoJoueurs en interne.
    try {
      const matchId = new URLSearchParams(window.location.search).get('match');
      if (matchId && matchId.trim()) {
        const cibleId = matchId.trim();
        const compoMatch = State.compos.find(function (c) {
          return c.type_compo === 'match' && c.evenement_id === cibleId;
        });
        if (compoMatch) await selectCompo(compoMatch.id);
      }
    } catch (_) { /* contexte sans window — ignorer */ }

    renderEventBanner();
    renderEventSelector();
    renderCompoTabs();
    renderFillIndicator();
    renderEditorArea();
    renderEffectifPanel();
    renderPopover();
    bindViewTabs(); // v3.15 — câble les onglets Liste/Terrain (statiques, 1 fois)
    bindExportImage(); // v3.23 — câble le bouton « Image » (export réseaux sociaux)
    bindFullscreen(); // v3.65 — câble le mode plein écran (immersif, tous onglets)

    // Sélecteurs multi-cat — MODE LEGACY UNIQUEMENT (en U-N3 l'équipe
    // est imposée par l'URL). Catégorie (helper UI, si > 1 cat) +
    // équipe (inline, si la catégorie active a > 1 équipe). Mono-cat
    // mono-équipe (cas réel actuel) → aucun sélecteur, UX inchangée.
    if (_estModeLegacy()) {
      if (typeof UXSelecteurCategorie !== 'undefined'
          && typeof UXSelecteurCategorie.monter === 'function'
          && State.perimetreCat) {
        UXSelecteurCategorie.monter({
          perimetre: State.perimetreCat,
          ancreSelector: '.event-banner',
          titreDocument: 'MOM Hub · Compositions',
          wrapId: 'compo-cat-selecteur-wrap',
          selectId: 'compo-cat-selecteur',
          onChange: async function () {
            await _composOnChangementCategorie();
          }
        });
      }
      _monterSelecteurEquipeCompo();
    }

    // v3.25 — Deep-link de mode depuis la fiche évènement : ?vue=terrain
    // ouvre directement la vue Terrain ; ?vue=reseaux ouvre la modale
    // d'export image. Les vignettes « Vue terrain » / « Vue réseaux
    // sociaux » de la fiche évènement (evenements-browser.js) pointent
    // vers compositions.html?evenement_equipe=<id>&vue=<terrain|reseaux>.
    // La compo courante est déjà chargée à ce stade (loadCompoJoueurs
    // ci-dessus) ; si aucune compo n'existe encore, terrain s'affiche
    // vide et l'export prévient « aucune composition » (dégradation
    // honnête, décision Manu).
    try {
      const vue = new URLSearchParams(window.location.search).get('vue');
      if (vue === 'terrain') {
        State.viewMode = 'terrain';
        renderEditorArea();
        const tabs = document.querySelectorAll('.view-tabs__tab');
        if (tabs && tabs.length >= 2) {
          tabs.forEach(function (t) { t.classList.remove('is-active'); });
          tabs[1].classList.add('is-active');
        }
      } else if (vue === 'suivi') {
        // v3.60 — miroir du cas 'terrain' pour l'onglet Suivi (tabs[2],
        // ordre Liste/Terrain/Suivi/Rapport, cf. bindViewTabs). 'suivi'
        // est un viewMode déjà supporté par setMode/renderEditorArea.
        State.viewMode = 'suivi';
        renderEditorArea();
        const tabs = document.querySelectorAll('.view-tabs__tab');
        if (tabs && tabs.length >= 3) {
          tabs.forEach(function (t) { t.classList.remove('is-active'); });
          tabs[2].classList.add('is-active');
        }
      } else if (vue === 'rapport') {
        // v3.63 — miroir du cas 'suivi' pour l'onglet Rapport (tabs[3],
        // ordre Liste/Terrain/Suivi/Rapport, cf. bindViewTabs). 'rapport'
        // est un viewMode déjà supporté par setMode/renderEditorArea
        // (cf. State.viewMode === 'rapport' l.1339). Permet le deep-link
        // depuis la vignette Rapports de la fiche évènement (eb.js).
        State.viewMode = 'rapport';
        renderEditorArea();
        const tabs = document.querySelectorAll('.view-tabs__tab');
        if (tabs && tabs.length >= 4) {
          tabs.forEach(function (t) { t.classList.remove('is-active'); });
          tabs[3].classList.add('is-active');
        }
      } else if (vue === 'reseaux') {
        const btnImg = document.getElementById('btn-export-image');
        if (btnImg) btnImg.click();
      }
    } catch (_) { /* contexte sans window — ignorer */ }

    // v3.8 — A1 : en mode U-N3, l'évènement est fixé par l'URL ;
    // le sélecteur d'évènements n'a pas de sens (retour à la fiche
    // évènement pour changer). On COUPE son handler (plus de toggle).
    // v3.14 (P2) — mais on NE masque plus le bouton : il porte le
    // titre + le type + le lieu de l'évènement (event-type / event-label
    // / event-meta sont ses enfants). Le masquer (display:none, ancien
    // v3.8) effaçait toute référence à l'évènement quand on arrivait
    // depuis un évènement (« aucune réf »). On le rend STATIQUE (classe
    // --static : pas de ▾, pas de hover, curseur normal) → le titre
    // reste visible, le bouton n'agit plus. En legacy : comportement
    // v3.7 byte-identique (handler de toggle attaché, pas de classe).
    const selBtn = DOM.eventSelectorBtn();
    if (State.evenementEquipeId) {
      if (selBtn) selBtn.classList.add('event-banner__btn--static');
    } else {
      if (selBtn) selBtn.addEventListener('click', function (e) { e.stopPropagation(); toggleEventSelector(); });
    }

    const filterEl = DOM.effectifFilter();
    if (filterEl) filterEl.addEventListener('change', function (e) { toggleFiltreSAR(e.target.checked); });

    document.addEventListener('click', function (e) {
      const list = DOM.eventSelectorList();
      const btn = DOM.eventSelectorBtn();
      if (!list || !list.classList.contains('is-open')) return;
      if (e.target === btn || (btn && btn.contains(e.target))) return;
      if (list.contains(e.target)) return;
      closeEventSelector();
    });

    bindPopoverOutsideClick();

    console.log(
      '%c🏉 Compositions Editor v3.65 chargé',
      'color: #2D7D46; font-weight: bold;',
      {
        evenements: State.evenements.length,
        vivier: State.vivier.length,
        postes: State.postes.length,
        compos: State.compos.length,
        compoJoueurs: State.compoJoueurs.length
      }
    );
  }

  window.CompositionsEditor = {
    init: init,
    state: State,
    loadEvenements: loadEvenements,
    loadComposForCurrentEvent: loadComposForCurrentEvent,
    loadCompoJoueurs: loadCompoJoueurs,
    loadVivier: loadVivier,
    loadPostes: loadPostes
  };

})();
