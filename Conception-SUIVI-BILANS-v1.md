# Conception — SUIVI-BILANS v1

**Statut : gelé par Manu le 02/01/2027 (« Je gèle »).** Rédigé le 02/01/2027.
**Demande :** les coachs M16, relayés par Manu, veulent voir d'un coup d'œil les bilans faits et oubliés, par période, club d'origine et niveau joué.
**Maquette :** https://claude.ai/artifact/5HrjSsTVmqZNC2ZrCxrAKT (joueurs fictifs).

## 1. Constats (sondes en lecture seule du 02/01/2027)

- **S1. Bilans.** Table `eval_bilan`, une ligne au plus par joueur, saison et période (`eval_bilan_unique`). Périodes : `pre_saison`, `p1`, `p2`, `p3`. Statuts : `brouillon`, `publie`. RLS active, aucune politique : tout passe par des fonctions.
- **S2. Lecture.** `lister_evals_joueur` lit un seul joueur. Aucune fonction ne liste les bilans d'une catégorie.
- **S3. Droits.** Lecture et écriture suivent la catégorie de la **fiche** du joueur (`personnes.categorie_id`) : admin, bureau, encadrants de la catégorie, responsable du pôle.
- **S4. Écrasement possible.** `enregistrer_eval_bilan` remplace tout le bilan et son auteur, sans vérifier s'il a changé entre-temps. Deux coachs sur le même joueur : le dernier qui enregistre efface l'autre.
- **S5. Bilan publié.** L'enregistrer de nouveau ne le repasse pas en brouillon : la modification est aussitôt visible du joueur.
- **S6. Niveau d'un match.** `_ej_niveau(evenement)` le donne déjà. En championnat M16 : 7 matchs « M16 - Nat », 6 « M16 - Reg ». SR-M a aussi deux niveaux, SR-F un seul.
- **S7. Compos.** 2 joueurs figurent deux fois dans la compo d'un même match : il faut compter des matchs distincts.
- **S8. Collectifs.** 18 M19 sont en renfort temporaire en SR-M, et 3 joueurs du collectif M19 ont une fiche SR-M.
- **S9. Joueurs sans club.** 2 en M16, 32 en SR-M, 20 en SR-F, 19 en M6.
- **S10. Fiche d'évaluation.** `evaluation-joueur.html?joueur=<id>` affiche les 4 périodes à la suite, sans ouverture directe sur l'une d'elles. Elle prévient déjà si l'on quitte avec une saisie non enregistrée.
- **S11. Accès.** `pilotage-categorie.html` porte déjà le lien « Évals match ».
- **S12. Numérotation.** Dernier SQL appliqué : `sql_302`.

## 2. Décisions

### Déjà prises par Manu (02/01/2027)
- **D1 — Pas d'attribution** des joueurs aux coachs, donc pas de filtre « Mes joueurs ».
- **D2 — Statut « Non concerné »**, par joueur et par période. Tout encadrant de la catégorie peut le poser ou l'enlever.
- **D3 — Niveau joué** : celui où le joueur a le plus de matchs ; « Les deux » à égalité ; « Aucun match » sinon. Le détail reste affiché.
- **D4 — Enchaîner** depuis la fiche, avec une liste déroulante pour choisir le joueur suivant.

### Proposées, puis gelées par Manu
- **D5 — Page.** Nouvelle page `suivi-bilans.html?categorie=<id>`, ouverte par un lien dans le pilotage de catégorie, sous « Évals match ». Aucun fichier INTERDIT touché.
- **D6 — Joueurs listés.** Joueurs du collectif actif de la catégorie, non archivés, partenaires de l'entente inclus. Les renforts temporaires n'y sont pas : ils sont évalués dans leur catégorie. Un joueur dont la fiche relève d'une autre catégorie est affiché, avec son bouton seulement si le coach a le droit d'écrire.
- **D7 — Filtres** : période, club, niveau, statut (par les compteurs). Regroupement par club ou par niveau. « À faire » en premier. Non concernés masqués par défaut. Le filtre Niveau disparaît si la catégorie n'a qu'un niveau. Les joueurs sans club sont sous « Sans club ».
- **D8 — Période ouverte d'office.** Un bloc se bilante souvent juste après sa fin. Septembre : pré-saison. Octobre à janvier : septembre / décembre. Février à avril : janvier / mars. Mai à août : avril / juin.
- **D9 — Matchs comptés.** Matchs de championnat de toute la saison, non annulés, où le joueur est dans la compo active (titulaire ou remplaçant). Un match compte une fois.
- **D10 — « Non concerné » et bilan.** Impossible à poser si un bilan existe. Si un bilan est saisi ensuite, le bilan l'emporte et le marquage est ignoré. Aucun motif n'est demandé, pour ne pas écrire de donnée de santé.
- **D11 — Avancement.** Bilans saisis (brouillons et publiés) sur joueurs attendus, non concernés exclus.
- **D12 — Fiche d'évaluation.** Trois ajouts, seulement si l'on vient du suivi : ouverture sur la bonne période, lien « Retour au suivi » qui garde les filtres, bloc « Enchaîner ». L'ouverture depuis la fiche joueur ne change pas.
- **D13 — Bloc « Enchaîner ».** Liste selon les filtres club et niveau : « À faire » puis brouillons, avec le prochain par ordre alphabétique déjà choisi. Le bouton enregistre la saisie en cours, puis ouvre le suivant **en haut de sa fiche**. Sans saisie, rien n'est enregistré : pas de bilan vide. Si l'enregistrement échoue, on reste sur la fiche. Sur un bilan publié, le bouton ne change pas le statut et l'écran rappelle que la modification est visible du joueur (S5).
- **D14 — Deux coachs sur le même joueur (S4).** Avant chaque enregistrement, la fiche relit le bilan. S'il a été créé ou modifié par quelqu'un d'autre depuis l'ouverture, elle affiche « Modifié par Jean à 16 h 53 » et laisse choisir : voir sa version ou remplacer. Contrôle fait à l'écran, sans changer la fonction d'enregistrement. Il réduit le risque sans l'annuler si deux coachs enregistrent à la même seconde.
- **D15 — Confidentialité.** Le tableau montre qui a un bilan, pas son contenu. Visible de l'admin, du bureau et des encadrants de la catégorie, jamais des joueurs. Aucun nom ni jeton dans les adresses, seulement des identifiants.

## 3. Lots

| Lot | Contenu | Validation |
|---|---|---|
| **L1** | `sql_303` : table `eval_bilan_non_concerne` (joueur, saison, période, auteur, date), fonctions `lister_suivi_bilans(categorie, saison)` et `marquer_non_concerne(joueur, période, oui/non, saison)` | Essai à blanc, puis **feu vert COMMIT** |
| **L2** | `suivi-bilans.html` et son script, `supabase-client.js`, lien dans `pilotage-categorie.html` | Recette Manu et Jean |
| **L3** | `evaluation-joueur.html` et son script : D12, D13, D14 | Recette Manu et Jean |

Table L1 : RLS active, aucune politique. Fonctions réservées aux comptes connectés, mêmes droits que S3. Aucune fonction existante modifiée.

### Avancement (02/01/2027)
- **L1 :** `sql_303` appliqué sur feu vert COMMIT de Manu.
- **L2 et L3 :** mis en ligne sur feu vert de Manu, testés avec des données fictives. Recette sur de vrais comptes à faire.
- **Précision D12 :** venue du suivi, la fiche montre la période demandée juste sous le nom du joueur, avant les autres.
- **Correctif joint à L3 :** après un premier enregistrement, un niveau choisi sur la fiche s'effaçait aussitôt (écouteurs posés deux fois).

### Recette
1. Les compteurs M16 sont égaux à un comptage direct en base, pour chaque période.
2. Un encadrant M14 n'ouvre pas le suivi M16.
3. Poser puis enlever « Non concerné » ; le refus s'affiche si un bilan existe.
4. Enchaîner trois joueurs avec un filtre, puis revenir : les filtres sont gardés.
5. Ouvrir le même joueur sur deux comptes : l'avertissement D14 s'affiche.
6. Ouverture depuis la fiche joueur : rien n'a changé.
7. Affichage sur téléphone.

## 4. Hors périmètre
Attribution des joueurs, évals de match dans ce tableau, relances automatiques, export, publication groupée, fusion des fiches en double.

## 5. À traiter à part
Une fiche M16 en double, créée par l'import OVAL-E du 02/01/2027, apparaîtra « À faire » tant qu'elle n'est pas fusionnée. Détail gardé hors du dépôt, qui est public.
