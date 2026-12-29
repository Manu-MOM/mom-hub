/* =====================================================================
 * eval-match.js — Saisie des évals match (MOM Hub)
 * ---------------------------------------------------------------------
 * Version : v1.11 — 29 décembre 2026 — CODAGE-VIDEO, lot L4
 *   FAIT FOI Conception-CODAGE-VIDEO-v1.md (D9, D10), sql_300,
 *   supabase-client v2.04, js/codage-ref.js v1.0.
 *   v1.11 : sous « Revoir tes actions », les actions vidéo du joueur : le
 *          coach coche celles à montrer (5 au plus), minute et libellé se
 *          remplissent seuls (5 s avant l'action, 12 s pour des points) et
 *          restent modifiables. « Repères du suivi » : gestes par habileté,
 *          seulement pour un match codé sur la vidéo (D12). Aucune note
 *          automatique, rien de plus côté joueur. Lien « Coder la vidéo ».
 * Version : v1.10 — 13 décembre 2026 — LIEN-STATUT v1
 *   FAIT FOI Conception-LIEN-STATUT-v1.md (gelé par Manu le 13/12/2026),
 *   lot unique L1, front seul (aucun SQL, supabase-client inchangé).
 *   v1.10 : (LS5) etat.liens garde l'objet complet renvoyé par
 *          get_lien_espace_joueur (jeton, dernière consultation, code),
 *          plus seulement le jeton ; un seul appel par joueur, comme avant.
 *          (LS1/LS2) statut affiché dans le bloc « Lien joueur & famille » :
 *          ⚪ aucun lien · 🟠 lien envoyé, jamais ouvert · 🟢 espace ouvert
 *          (dernière consultation) ; note si le code est bloqué. Statut du
 *          moment où la fiche est ouverte (recharger pour actualiser).
 *          (LS3) message WhatsApp selon le statut, par priorité : avis
 *          d'abord (inchangé) > 🟢 + éval publiée : « nouvelle éval » >
 *          🟢 : « ton espace » > 🟠 : message de première fois + rappel du
 *          code perso. Le lien reste toujours dans le message.
 * Version : v1.9 — 11 décembre 2026 — LIEN-NOMME (retour terrain de Jean, SR-F)
 *   v1.9 : le lien copié porte le nom du joueur en clair (…?t=<jeton>&joueur=
 *          Prenom-NOM, sans accents) pour éviter d'envoyer le lien d'un
 *          joueur à un autre ; espace-joueur.js ne lit que t= et efface
 *          l'adresse à l'ouverture (aucun effet sur l'accès, aucun SQL).
 *          Copie fiabilisée : API presse-papiers, sinon copie classique
 *          (execCommand), sinon champ à copier à la main signalé en rouge
 *          (le presse-papiers peut encore contenir le lien précédent).
 *          Message de confirmation nommant le joueur copié.
 * Version : v1.8 — 1er décembre 2026 — EVAL-JOUEUR Avenant E, lot E3
 *   FAIT FOI §13 (D51–D58), sql_289, js/criteres-eval.js v1.1,
 *   data/criteres-eval.json v1.2.
 *   v1.8 : (D51) note du match et 6 critères sur 5 niveaux ('1' = meilleur),
 *          libellés et couleurs du référentiel (D56) ; (D53) points à
 *          travailler ouverts d'office en 3, 4, 5 ; en 1 ou 2, lien
 *          « + Ajouter un point à travailler » (repliable) ; (D55) une
 *          valeur V/O/R déjà enregistrée s'affiche « Ancienne échelle »
 *          sans bouton allumé et est conservée tant qu'aucun niveau n'est
 *          choisi ; écart coach / joueur seulement sur la même échelle ;
 *          (D58) « Joueur suivant » (et le choix dans la feuille) ramène
 *          en haut de la fiche ; bandeau fixe « En cours d'évaluation ».
 * Version : v1.7 — 22 novembre 2026 — EVAL-JOUEUR Avenant D, lot D2
 *   FAIT FOI §12 (D46–D50), sql_287, supabase-client v2.03.
 *   v1.7 : (D46) fenêtre « Vidéo du match » en tête de la feuille : un lien
 *          VEO saisi une fois pour le match (Enregistrer / Ouvrir / Effacer,
 *          RPC definir_video_match) ; (D47) le champ « lien VEO » disparaît
 *          de l'éval individuelle, les moments à revoir restent par joueur
 *          et s'appuient sur le lien du match, ou à défaut sur l'ancien lien
 *          de l'éval (repli, en lecture) ; sans aucun lien, les moments sont
 *          grisés. (D50) effacer le lien vaut pour tous, après confirmation.
 *          Le lien n'est plus envoyé avec l'éval (la base garde l'ancien).
 * Version : v1.6 — 22 novembre 2026 — EVAL-JOUEUR Avenant C, lot C3
 *   FAIT FOI §11 (D29–D44), sql_286, supabase-client v2.02,
 *   js/criteres-eval.js v1.0, data/criteres-eval.json v1.1.
 *   v1.6 : 6 critères alignés sur les ressources FFR (libellé + rappel
 *          FFR, D29/D30) lus dans le référentiel ; un O ou un R ouvre les
 *          points « à travailler » (cases, D33), message non bloquant dès
 *          le seuil (D34) ; « Technique au poste » : liste de la famille
 *          de postes (déclarée par le joueur, sinon poste de compo du
 *          titulaire, sinon à choisir, D35/D36) + Buteur, masquages par
 *          catégorie (D37/D44). Avis du joueur : ses sous-critères, son
 *          poste, ses objectifs pour le prochain match et le bilan de ses
 *          objectifs précédents (D40/D41/D42).
 * Version : v1.5 — 17 novembre 2026 — RECAP-EVALS-MATCH v1 (FAIT FOI
 *   Conception-RECAP-EVALS-MATCH-v1.md, gelé par Manu le 17/11/2026)
 *   v1.5 : (R7) bouton « 🖨 Récap du match » dans l'en-tête de la feuille
 *          (rendreMatch, bloc ev-actions) → recap-evals-match.html
 *          ?evenement=<id>, nouvel onglet. Ajout pur, rien d'autre modifié.
 * Version : v1.4 — 16 novembre 2026 — EVAL-JOUEUR D28 (retour terrain,
 *   choix de Manu : 1 lien VEO du match + jusqu'à 5 moments)
 *   v1.4 : « Revoir tes actions » : lien VEO du match + 5 lignes fixes
 *          (minute 10 car. + libellé facultatif 60 car.) ; lignes vides
 *          ignorées. Envoi veo_moments (supabase-client v1.98, sql_267).
 * Version : v1.3 — 16 novembre 2026 — EVAL-JOUEUR Avenant A (retour
 *   recette de Manu : « obtenir le lien depuis l'éval match »)
 *   v1.3 : bloc « Lien joueur & famille » sous la saisie : Copier le lien,
 *          Envoyer par WhatsApp (message adapté : si l'éval est publiée et
 *          verrouillée, invite à donner son avis d'abord), ou Créer le lien
 *          s'il n'existe pas. Mêmes RPC que la page Évaluation joueur
 *          (get_lien_espace_joueur / generer_lien_espace_joueur), mêmes
 *          droits. La régénération reste sur la page Évaluation joueur.
 * Version : v1.2 — 16 novembre 2026 — EVAL-JOUEUR Avenant A, lot A2
 *   FAIT FOI §9 (D16–D27), sql_265 + sql_266, supabase-client v1.97.
 *   v1.2 : (D17) 5 critères V/O/R FACULTATIFS dans la saisie (re-clic =
 *          effacer), publication inchangée (feu + point fort).
 *          (D23) avis du joueur affiché à côté de chaque critère quand il
 *          a envoyé son auto-évaluation, + son mot ; sinon « pas encore ».
 *          (D19) rappel : l'éval publiée ne s'ouvre au joueur qu'après son
 *          auto-évaluation (évals antérieures à l'avenant : libres, D22).
 *          (D24–D26) signalement blessure / gêne / fatigue : badge ⚠ sur
 *          la feuille, compteur en tête, encart rouge avec le texte du
 *          joueur, blessures en cours (lecture), bouton « Créer une
 *          blessure » (saisie existante saveBlessure, préremplie). Jamais
 *          de blessure créée automatiquement.
 * Version : v1.1 — 15 novembre 2026 — EVAL-JOUEUR lot L5
 *   v1.1 : (D8) bloc « Repères du suivi » sous la saisie, en lecture seule,
 *          pour aider à rédiger : repères complets du joueur sur le match
 *          (reperes_match_joueur, sql_264 ; supabase-client v1.96). Chargé
 *          à la sélection du joueur, mis en cache ; masqué si le client est
 *          trop ancien ; « match non suivi » si aucune donnée.
 * Version : v1.0 — 15 novembre 2026 — EVAL-JOUEUR lot L3
 *   FAIT FOI Conception-EVAL-JOUEUR-v1 (gelé par Manu le 15/11/2026),
 *   socle SQL sql_263, supabase-client v1.95.
 *
 * DEUX MODES
 *   ?categorie=<id>   liste des matchs de la catégorie (saison active),
 *                     avancement publiées / brouillons → clic = un match.
 *   ?evenement=<id>   feuille du match (D9 : compo de match active, quel que
 *                     soit son état, + joueurs déjà évalués ; sans compo :
 *                     ajout depuis les joueurs de la catégorie) et saisie
 *                     de l'éval du joueur sélectionné (D7-a/b) : feu,
 *                     point fort (obligatoire pour publier, D7-f), axe de
 *                     travail, mot du coach, moments VEO (v1.4) ; lien VEO
 *                     saisi une fois pour le match en tête de page (v1.7).
 *   Paramètres optionnels : joueur=<id> (joueur présélectionné),
 *   depuis=joueur (retour vers la page Évaluation de ce joueur).
 *
 * DROITS
 *   La RPC reste la vérité (sql_263) : un refus s'affiche tel quel.
 * ===================================================================== */
(function () {
  'use strict';

  // v1.6 (Avenant C, D29) : les 6 critères viennent du référentiel
  // (js/criteres-eval.js), renseignés au démarrage.
  var CRITERES = [];
  var CE = window.CriteresEval || null;
  // v1.8 (Avenant E, D51/D56) : niveaux 1 à 5 lus dans le référentiel
  // (CE.niveaux) ; l'ancienne échelle V/O/R reste lisible (D55).
  function niveauxDe(type) { return CE ? CE.niveaux(type) : []; }
  function styleNiv(v, type) { return CE ? CE.styleNiveau(v, type) : ''; }
  function estAncien(v) { return v === 'V' || v === 'O' || v === 'R'; }
  // Bouton d'un niveau : classe ev-niv (couleurs par variables CSS).
  function htmlBoutonNiveau(n, type, actif, attrs, texte) {
    return '<button type="button" class="ev-feu ev-niv" style="' + esc(styleNiv(n.code, type)) + '"'
      + ' title="' + esc(n.code + ' · ' + n.libelle) + '" aria-pressed="' + (actif ? 'true' : 'false') + '"'
      + attrs + ' data-feu="' + esc(n.code) + '">' + esc(texte) + '</button>';
  }
  // D55 : mention de l'ancienne valeur (gardée tant qu'aucun niveau n'est choisi).
  function htmlAncien(v, type, cible) {
    if (!estAncien(v)) return '';
    var i = CE ? CE.infoNiveau(v, type) : null;
    return '<span class="em-ancien" data-ancien="' + esc(cible) + '" data-v="' + esc(v) + '">Ancienne échelle : '
      + '<span class="ev-pastille ev-pastille-niv" style="' + esc(styleNiv(v, type)) + '">' + esc(v) + '</span>'
      + (i ? ' ' + esc(i.libelle) : '') + '</span>';
  }
  function pastilleNiv(v, type) {
    var i = CE ? CE.infoNiveau(v, type) : null;
    return '<span class="ev-pastille ev-pastille-niv" style="' + esc(styleNiv(v, type)) + '"'
      + (i ? ' title="' + esc(v + ' · ' + i.libelle) + '"' : '') + '>' + esc(v) + '</span>';
  }

  // v1.3 : page publique de l'espace joueur (jeton dans ?t=), comme evaluation-joueur.js.
  var PAGE_ESPACE = 'espace-joueur.html';
  var NB_MOMENTS = 5;   // v1.4 (D28)

  var etat = {
    params: null,
    evenementId: null,
    categorieId: null,
    feuille: null,       // réponse de lister_evals_match
    joueurs: [],         // [{personne_id, nom, prenom, numero, club, eval}]
    choisi: null,        // personne_id sélectionné
    modifie: false,
    actions: {},         // v1.11 : personne_id -> { code_video, lignes, fautes, marquantes } | null
    reperes: {},         // v1.1 : personne_id -> repères (ou null si non suivi)
    blessures: {},       // v1.2 : personne_id -> blessures en cours (D26), ou null si refus
    formBlessure: false, // v1.2 : formulaire « Créer une blessure » ouvert
    liens: {},           // v1.10 (LS5) : personne_id -> { token, derniere_consultation, code_defini,
                         //   code_bloque_jusqua } | null (pas de lien) ; absent = inconnu
    categorieCode: null, // v1.6 : code de la catégorie du match (masquages D44)
    familles: {},        // v1.6 : personne_id -> famille de postes choisie par le coach
    videoBrouillon: null // v1.7 : lien VEO du match tapé mais pas encore enregistré
  };

  // ------------------------------------------------------------------
  // Utilitaires
  // ------------------------------------------------------------------
  function esc(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function $(id) { return document.getElementById(id); }
  function dateCourte(iso) {
    var s = String(iso || '').slice(0, 10).split('-');
    return s.length === 3 ? s[2] + '/' + s[1] + '/' + s[0] : '';
  }
  // v1.10 (LS2) : horodatage en heure de Paris, « 13/12 à 18h59 ».
  function dateHeureFr(iso) {
    var d = iso ? new Date(iso) : null;
    if (!d || isNaN(d.getTime())) return '';
    try {
      var o = { timeZone: 'Europe/Paris' };
      var jour = d.toLocaleDateString('fr-FR', { timeZone: o.timeZone, day: '2-digit', month: '2-digit' });
      var h = d.toLocaleTimeString('fr-FR', { timeZone: o.timeZone, hour: '2-digit', minute: '2-digit' });
      return jour + ' à ' + h.replace(':', 'h');
    } catch (_) {
      return dateCourte(iso);
    }
  }
  function titreMatch(m) {
    if (!m) return 'Match';
    return m.adversaire ? 'MOM – ' + m.adversaire : (m.libelle || 'Match');
  }
  function message(texte, ok) {
    var z = $('em-msg');
    if (z) z.innerHTML = texte ? '<div class="' + (ok ? 'ev-ok' : 'ev-erreur') + '">' + esc(texte) + '</div>' : '';
  }
  function erreurPage(texte, retour) {
    $('ev-page').innerHTML = '<section class="ev-bloc"><div class="ev-bloc-corps"><p class="ev-erreur">' + esc(texte)
      + '</p>' + (retour || '') + '</div></section>';
  }
  function etatJoueur(j) {
    if (!j.eval) return { cls: 'em-etat-afaire', txt: 'À faire' };
    if (j.eval.statut === 'publie') return { cls: 'em-etat-publiee', txt: 'Publiée' };
    return { cls: 'em-etat-brouillon', txt: 'Brouillon' };
  }
  // v1.2 (D24) : le joueur a-t-il signalé une blessure / gêne / fatigue ?
  function aSignale(j) {
    return !!(j && j.auto_eval && j.auto_eval.gene && j.auto_eval.gene.signalee);
  }
  function joueurChoisi() {
    for (var i = 0; i < etat.joueurs.length; i++) {
      if (etat.joueurs[i].personne_id === etat.choisi) return etat.joueurs[i];
    }
    return null;
  }
  function lienRetour() {
    var p = etat.params;
    if (p.get('depuis') === 'joueur' && p.get('joueur')) {
      return { href: 'evaluation-joueur.html?joueur=' + encodeURIComponent(p.get('joueur')), txt: '← Évaluation du joueur' };
    }
    if (etat.evenementId && etat.categorieId) {
      return { href: 'eval-match.html?categorie=' + encodeURIComponent(etat.categorieId), txt: '← Matchs de la catégorie' };
    }
    return { href: 'pilotage-categorie.html', txt: '← Pilotage de saison' };
  }
  function htmlRetour() {
    var r = lienRetour();
    return '<a class="ev-retour" href="' + esc(r.href) + '">' + esc(r.txt) + '</a>';
  }

  // ------------------------------------------------------------------
  // Mode liste : matchs d'une catégorie
  // ------------------------------------------------------------------
  async function modeListe() {
    var r = await SupabaseHub.listMatchsEval(etat.categorieId);
    if (!r.ok) {
      erreurPage(/Droit insuffisant/.test(r.error || '') ? 'Tu n’as pas accès aux matchs de cette catégorie.'
        : 'Chargement impossible : ' + (r.error || 'erreur inconnue'), htmlRetour());
      return;
    }
    var ms = Array.isArray(r.data) ? r.data : [];
    var suffixe = etat.params.get('depuis') === 'joueur' && etat.params.get('joueur')
      ? '&depuis=joueur&joueur=' + encodeURIComponent(etat.params.get('joueur')) : '';
    var corps = ms.length === 0
      ? '<div class="ev-bloc-corps"><p class="ev-note">Aucun match pour cette catégorie cette saison.</p></div>'
      : '<ul class="em-matchs">' + ms.map(function (m) {
        var avance = (m.nb_publiees || 0) + ' publiée' + (m.nb_publiees > 1 ? 's' : '')
          + (m.nb_brouillons ? ' · ' + m.nb_brouillons + ' brouillon' + (m.nb_brouillons > 1 ? 's' : '') : '');
        return '<li><a href="eval-match.html?evenement=' + encodeURIComponent(m.evenement_id) + suffixe + '">'
          + '<span class="ev-match-texte"><strong>' + esc(titreMatch(m)) + '</strong>'
          + '<span class="ev-match-meta"> · ' + esc(dateCourte(m.date)) + '</span></span>'
          + (m.niveau ? '<span class="ev-niveau">' + esc(m.niveau) + '</span>' : '')
          + '<span class="ev-match-meta">' + esc(avance) + '</span></a></li>';
      }).join('') + '</ul>';
    $('ev-page').innerHTML = htmlRetour()
      + '<div class="ev-head"><div><h1>Évals match</h1>'
      + '<p class="ev-sub">Choisis un match pour évaluer ses joueurs.</p></div></div>'
      + '<section class="ev-bloc">' + corps + '</section>';
  }

  // ------------------------------------------------------------------
  // Mode match : feuille + saisie
  // ------------------------------------------------------------------
  async function chargerFeuille() {
    var r = await SupabaseHub.listEvalsMatch(etat.evenementId);
    if (!r.ok || !r.data) {
      erreurPage(/Droit insuffisant/.test(r.error || '') ? 'Tu n’as pas accès à ce match.'
        : 'Chargement impossible : ' + (r.error || 'erreur inconnue'), htmlRetour());
      return false;
    }
    etat.feuille = r.data;
    etat.categorieId = r.data.match ? r.data.match.categorie_id : null;
    // Conserve les joueurs ajoutés localement (hors compo) pas encore enregistrés.
    var ajoutes = etat.joueurs.filter(function (j) { return j.ajoute && !j.eval; });
    etat.joueurs = (r.data.joueurs || []).slice();
    ajoutes.forEach(function (a) {
      if (!etat.joueurs.some(function (j) { return j.personne_id === a.personne_id; })) etat.joueurs.push(a);
    });
    return true;
  }

  function rendreMatch() {
    var m = etat.feuille.match || {};
    var nb = { afaire: 0, brouillon: 0, publiee: 0 };
    var nbSignal = 0, nbAuto = 0;
    etat.joueurs.forEach(function (j) {
      var e = etatJoueur(j);
      if (e.cls === 'em-etat-afaire') nb.afaire++; else if (e.cls === 'em-etat-brouillon') nb.brouillon++; else nb.publiee++;
      if (j.auto_eval) nbAuto++;
      if (aSignale(j)) nbSignal++;
    });
    var score = (m.score_mom != null && m.score_adverse != null) ? ' · ' + m.score_mom + ' – ' + m.score_adverse : '';
    var sous = [m.niveau, dateCourte(m.date)].filter(Boolean).join(' · ') + score;

    var tete = htmlRetour()
      + '<div class="ev-head"><div><h1>' + esc(titreMatch(m)) + '</h1>'
      + '<p class="ev-sub">' + esc(sous) + '</p></div>'
      + '<div class="ev-actions"><span class="ev-note">' + nb.publiee + ' publiée(s) · ' + nb.brouillon + ' brouillon(s) · '
      + nb.afaire + ' à faire · ' + nbAuto + ' auto-éval' + (nbAuto > 1 ? 's' : '') + '</span>'
      + (nbSignal ? '<span class="em-badge-gene">⚠ ' + nbSignal + ' signalement' + (nbSignal > 1 ? 's' : '') + '</span>' : '')
      + '<button type="button" class="ev-btn" id="em-publier-tous"' + (nb.brouillon ? '' : ' disabled') + '>Publier tous les brouillons</button>'
      // v1.5 (RECAP-EVALS-MATCH R7) : récap du match à l'écran / à imprimer.
      + '<a class="ev-btn" href="recap-evals-match.html?evenement=' + encodeURIComponent(etat.evenementId) + '"'
      + ' target="_blank" rel="noopener" style="display:inline-flex;align-items:center;text-decoration:none;">🖨 Récap du match</a>'
      + '</div></div>';

    var liste = etat.joueurs.map(function (j) {
      var e = etatJoueur(j);
      return '<button type="button" class="em-joueur" data-joueur="' + esc(j.personne_id) + '"'
        + ' aria-current="' + (j.personne_id === etat.choisi ? 'true' : 'false') + '">'
        + '<span class="em-num">' + esc(j.numero != null ? j.numero : '') + '</span>'
        + '<span class="em-nom">' + esc((j.nom || '') + ' ' + (j.prenom || ''))
        + (j.club ? '<span class="em-club">' + esc(j.club) + '</span>' : '') + '</span>'
        + (aSignale(j) ? '<span class="em-badge-gene" title="Blessure, gêne ou fatigue signalée par le joueur">⚠</span>' : '')
        + '<span class="em-etat ' + e.cls + '">' + e.txt + '</span></button>';
    }).join('');
    if (etat.joueurs.length === 0) {
      liste = '<div class="ev-bloc-corps"><p class="ev-note">Aucun joueur sur la feuille.</p></div>';
    }
    var ajout = '';
    var vivier = (etat.feuille.joueurs_categorie || []).filter(function (p) {
      return !etat.joueurs.some(function (j) { return j.personne_id === p.personne_id; });
    });
    if (!etat.feuille.avec_compo) {
      ajout = '<div class="em-ajout"><label class="ev-note" for="em-ajout-sel">Pas de compo pour ce match : ajoute les joueurs.</label>'
        + '<select id="em-ajout-sel"><option value="">Choisir un joueur…</option>'
        + vivier.map(function (p) {
          return '<option value="' + esc(p.personne_id) + '">' + esc((p.nom || '') + ' ' + (p.prenom || '')
            + (p.club ? ' (' + p.club + ')' : '')) + '</option>';
        }).join('')
        + '</select><button type="button" class="ev-btn" id="em-ajout-btn">Ajouter</button></div>';
    }
    var feuille = '<aside class="ev-bloc em-feuille">'
      + '<div class="ev-periode-tete"><h2>Feuille de match</h2></div>' + liste + ajout + '</aside>';

    $('ev-page').innerHTML = tete + '<div id="em-msg" aria-live="polite"></div>'
      + (typeof SupabaseHub.definirVideoMatch === 'function'
        ? '<section class="ev-bloc em-video" id="em-video">' + rendreVideo() + '</section>' : '')
      + '<div class="em-grille">' + feuille + '<section class="em-saisie" id="em-saisie">' + rendreBandeau() + rendreSaisie() + '</section></div>';
    afficherReperes();
    afficherActionsVideo();
    afficherBlessures();
    afficherLien();
  }

  // v1.8 (D58) : bandeau fixe du joueur en cours d'évaluation.
  function rendreBandeau() {
    var j = joueurChoisi();
    if (!j) return '';
    var rang = etat.joueurs.indexOf(j) + 1;
    return '<div class="em-bandeau" role="status"><span class="em-bandeau-titre">En cours d’évaluation</span>'
      + '<strong>' + esc((j.numero != null ? 'N° ' + j.numero + ' · ' : '') + (j.nom || '') + ' ' + (j.prenom || '')) + '</strong>'
      + '<span class="em-bandeau-rang">Joueur ' + rang + ' / ' + etat.joueurs.length + '</span></div>';
  }

  // ------------------------------------------------------------------
  // v1.3 — lien personnel du joueur depuis l'éval match
  // ------------------------------------------------------------------
  // v1.9 (LIEN-NOMME) : « Prenom-NOM » sans accents ni espaces, lisible
  // dans le lien collé. Paramètre ignoré par l'espace joueur (seul t= compte).
  function nomPourLien(j) {
    var s = ((j && j.prenom) || '') + '-' + ((j && j.nom) || '');
    if (typeof s.normalize === 'function') s = s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    return s.replace(/[^A-Za-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  }
  function urlEspace(jeton, j) {
    var base = window.location.href.split('?')[0].split('#')[0];
    base = base.substring(0, base.lastIndexOf('/') + 1);
    var nom = nomPourLien(j);
    return base + PAGE_ESPACE + '?t=' + encodeURIComponent(jeton) + (nom ? '&joueur=' + nom : '');
  }
  // v1.9 : copie fiable — API presse-papiers, sinon copie classique.
  async function copierTexte(texte) {
    try {
      if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(texte); return true; }
    } catch (_) { /* repli ci-dessous */ }
    var ta = null;
    try {
      ta = document.createElement('textarea');
      ta.value = texte;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed'; ta.style.top = '-1000px'; ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      return !!document.execCommand('copy');
    } catch (_) {
      return false;
    } finally {
      if (ta && ta.parentNode) ta.parentNode.removeChild(ta);
    }
  }
  function msgLien(texte, ok) {
    var z = $('em-lien-msg');
    if (z) z.innerHTML = texte ? '<div class="' + (ok ? 'ev-ok' : 'ev-erreur') + '">' + esc(texte) + '</div>' : '';
  }
  // v1.10 (LS2) : statut du lien → { icone, txt }.
  function statutLien(l) {
    if (!l || !l.token) return { cle: 'aucun', icone: '⚪', txt: 'Aucun lien pour ce joueur.' };
    if (!l.derniere_consultation) return { cle: 'jamais', icone: '🟠', txt: 'Lien envoyé, jamais ouvert' };
    return { cle: 'ouvert', icone: '🟢', txt: 'Espace ouvert · dernière consultation le ' + dateHeureFr(l.derniere_consultation) };
  }
  function rendreLien(pid) {
    var z = $('em-lien-actions');
    if (!z || etat.choisi !== pid) return;
    var l = etat.liens[pid];
    if (l === undefined) { z.innerHTML = '<span class="ev-note">Lien indisponible pour toi.</span>'; return; }
    var st = statutLien(l);
    var html = '<span class="em-lien-statut" data-statut="' + st.cle + '">' + st.icone + ' ' + esc(st.txt) + '</span>';
    if (l && l.code_bloque_jusqua) {
      html += '<span class="ev-note">Code bloqué jusqu’au ' + esc(dateHeureFr(l.code_bloque_jusqua))
        + ' (trop d’essais) — réinitialisation sur la page Évaluation joueur.</span>';
    }
    html += (l && l.token)
      ? '<button type="button" class="ev-btn" data-lien="copier">Copier le lien</button>'
        + '<button type="button" class="ev-btn" data-lien="whatsapp">Envoyer par WhatsApp</button>'
      : '<button type="button" class="ev-btn" data-lien="creer">Créer le lien</button>';
    z.innerHTML = html;
  }
  async function afficherLien() {
    var pid = etat.choisi;
    if (!pid || typeof SupabaseHub.getLienEspaceJoueur !== 'function') { var z = $('em-lien'); if (z) z.hidden = true; return; }
    if (Object.prototype.hasOwnProperty.call(etat.liens, pid)) { rendreLien(pid); return; }
    var r = await SupabaseHub.getLienEspaceJoueur(pid);
    if (r.ok) etat.liens[pid] = (r.data && r.data.token) ? r.data : null;
    rendreLien(pid);
  }
  // v1.10 (LS3) : message selon le statut, par ordre de priorité.
  function texteWhatsApp(j, url) {
    var m = (etat.feuille && etat.feuille.match) || {};
    var e = j.eval;
    var adv = m.adversaire ? ' contre ' + m.adversaire : '';
    var prenom = j.prenom || '';
    if (e && e.statut === 'publie' && e.auto_eval_requise && !j.auto_eval) {
      return 'Salut ' + prenom + ', ton coach a évalué ton match' + adv
        + '. Donne d’abord ton avis sur ton match pour découvrir le sien : ' + url;
    }
    var st = statutLien(etat.liens[j.personne_id]);
    if (st.cle === 'ouvert') {
      if (e && e.statut === 'publie') {
        return 'Salut ' + prenom + ', nouvelle éval de ton match' + adv
          + ' disponible dans ton espace joueur MOM : ' + url;
      }
      return 'Salut ' + prenom + ', ton espace joueur MOM : ' + url;
    }
    return 'Salut ' + prenom + ', voici ton espace joueur MOM pour suivre tes évaluations : ' + url
      + ' (lien personnel, à garder pour toi et ta famille). À la première ouverture, tu choisiras ton code perso.';
  }
  async function agirLien(action, bouton) {
    var j = joueurChoisi();
    if (!j) return;
    msgLien('');
    if (action === 'creer') {
      bouton.disabled = true;
      var r = await SupabaseHub.genererLienEspaceJoueur(j.personne_id);
      if (!r.ok) { bouton.disabled = false; msgLien(r.error); return; }
      // v1.10 (LS5) : lien neuf = jamais ouvert, code pas encore choisi (🟠).
      if (r.data && r.data.token) {
        etat.liens[j.personne_id] = { token: r.data.token, date_creation: r.data.date_creation,
          derniere_consultation: null, code_defini: false, code_bloque_jusqua: null };
      } else {
        delete etat.liens[j.personne_id]; // relire au prochain affichage
      }
      await afficherLien();
      msgLien('Lien créé.', true);
      return;
    }
    var l = etat.liens[j.personne_id];
    if (!l || !l.token) return;
    var url = urlEspace(l.token, j);
    if (action === 'whatsapp') {
      window.open('https://wa.me/?text=' + encodeURIComponent(texteWhatsApp(j, url)), '_blank', 'noopener');
      return;
    }
    var qui = ((j.prenom || '') + ' ' + (j.nom || '')).trim();
    if (await copierTexte(url)) {
      msgLien('Lien de ' + qui + ' copié (son nom figure à la fin du lien).', true);
    } else {
      var z = $('em-lien-msg');
      z.innerHTML = '<div class="ev-erreur">Copie automatique impossible : le presse-papiers contient peut-être encore le lien d’un autre joueur. Lien de '
        + esc(qui) + ' à copier à la main :</div>'
        + '<input type="text" readonly class="ev-obs" id="em-lien-brut" value="' + esc(url) + '">';
      var champ = $('em-lien-brut');
      if (champ) { champ.focus(); champ.select(); }
    }
  }

  // ------------------------------------------------------------------
  // v1.7 (Avenant D, D46/D50) — vidéo du match, un lien pour tous
  // ------------------------------------------------------------------
  function lienMatch() {
    return (etat.feuille && etat.feuille.match && etat.feuille.match.veo_url) || null;
  }
  function lienSur(url) {
    // Lien affiché seulement s'il est en https:// (même contrôle que la base).
    return /^https:\/\//i.test(String(url || '')) ? url : null;
  }
  function rendreVideo() {
    var url = lienMatch();
    var valeur = etat.videoBrouillon !== null ? etat.videoBrouillon : (url || '');
    var ouvrir = lienSur(url)
      ? '<a class="ev-btn" href="' + esc(url) + '" target="_blank" rel="noopener"'
        + ' style="display:inline-flex;align-items:center;text-decoration:none;">Ouvrir la vidéo ↗</a>' : '';
    return '<div class="ev-bloc-corps em-video-corps">'
      + '<div class="em-video-tete"><span class="ev-lien-titre">Vidéo du match</span>'
      + '<span class="em-aide">' + (url
        ? 'Lien enregistré : il sert à l’éval de chaque joueur et s’affiche dans l’espace joueur de toute la feuille.'
        : 'Colle le lien VEO une seule fois : il servira à l’éval de chaque joueur et s’affichera dans l’espace joueur de toute la feuille.')
      + '</span></div>'
      + '<div class="em-video-ligne">'
      + '<input type="url" id="em-video-url" inputmode="url" maxlength="500" placeholder="https://app.veo.co/matches/…"'
      + ' aria-label="Lien VEO du match" value="' + esc(valeur) + '">'
      + '<div class="ev-actions"><button type="button" class="ev-btn ev-btn-primaire" data-video="enregistrer">Enregistrer le lien</button>'
      + ouvrir
      + (['M6', 'M8', 'M10', 'M12'].indexOf(etat.categorieCode) >= 0 ? ''   // v1.11 (D1, D13)
        : '<a class="ev-btn" href="codage-video.html?evenement=' + esc(encodeURIComponent(etat.evenementId)) + '"'
          + ' style="display:inline-flex;align-items:center;text-decoration:none;">Coder la vidéo</a>')
      + (url ? '<button type="button" class="ev-btn ev-btn-discret" data-video="effacer">Effacer</button>' : '')
      + '</div></div>'
      + '<div id="em-video-msg" aria-live="polite"></div></div>';
  }
  function msgVideo(texte, ok) {
    var z = $('em-video-msg');
    if (z) z.innerHTML = texte ? '<div class="' + (ok ? 'ev-ok' : 'ev-erreur') + '">' + esc(texte) + '</div>' : '';
  }
  async function agirVideo(action, bouton) {
    msgVideo('');
    var champ = $('em-video-url');
    var url = action === 'effacer' ? '' : (champ ? champ.value.trim() : '');
    if (action === 'enregistrer') {
      if (!url) { msgVideo(lienMatch() ? 'Le champ est vide : utilise « Effacer » pour retirer le lien.' : 'Colle d’abord le lien VEO du match.'); return; }
      if (!/^https:\/\//i.test(url)) { msgVideo('Le lien VEO doit commencer par https://'); return; }
    } else if (!window.confirm('Effacer le lien VEO du match ? Il disparaît pour tous les joueurs du match.')) {
      return;
    }
    bouton.disabled = true;
    var r = await SupabaseHub.definirVideoMatch(etat.evenementId, url);
    if (!r.ok) {
      bouton.disabled = false;
      msgVideo(/Droit insuffisant/.test(r.error || '') ? 'Tu n’as pas le droit de modifier la vidéo de ce match.' : r.error);
      return;
    }
    if (etat.feuille.match) etat.feuille.match.veo_url = r.data ? r.data.veo_url || null : null;
    etat.videoBrouillon = null;
    await relireLiensEvals();
    var z = $('em-video');
    if (z) z.innerHTML = rendreVideo();
    majVeoSaisie();
    msgVideo(action === 'effacer' ? 'Lien du match effacé.' : 'Lien du match enregistré.', true);
  }

  // Le lien renvoyé avec chaque éval est « lien du match, sinon ancien lien
  // de l'éval » : après un changement, on relit ces liens (sans redessiner
  // la saisie en cours). En cas d'échec, on garde l'état local.
  async function relireLiensEvals() {
    var r = await SupabaseHub.listEvalsMatch(etat.evenementId);
    if (!r.ok || !r.data) return;
    var parId = {};
    (r.data.joueurs || []).forEach(function (x) { parId[x.personne_id] = x; });
    etat.joueurs.forEach(function (j) {
      var x = parId[j.personne_id];
      if (j.eval && x && x.eval) j.eval.veo_url = x.eval.veo_url || null;
    });
  }

  // ------------------------------------------------------------------
  // v1.4 (D28) — moments à revoir (jusqu'à 5) ; v1.7 (D47) : le lien
  // vient du match (repli : ancien lien de l'éval), plus de champ ici.
  // ------------------------------------------------------------------
  function lienEval(e) {
    return lienMatch() || (e && e.veo_url) || null;
  }
  function etatVeo(e) {
    var m = lienMatch();
    if (m) {
      return 'Vidéo du match'
        + (lienSur(m) ? ' : <a href="' + esc(m) + '" target="_blank" rel="noopener">ouvrir ↗</a>' : ' enregistrée.');
    }
    if (e && e.veo_url) {
      return 'Lien de cette éval (saisi avant la vidéo du match)'
        + (lienSur(e.veo_url) ? ' : <a href="' + esc(e.veo_url) + '" target="_blank" rel="noopener">ouvrir ↗</a>' : '.');
    }
    return 'Ajoute d’abord le lien VEO du match, en haut de la page, pour noter des moments.';
  }
  function rendreVeo(e) {
    var moments = Array.isArray(e.veo_moments) ? e.veo_moments : [];
    var inactif = lienEval(e) ? '' : ' disabled';
    var lignes = '';
    for (var i = 0; i < NB_MOMENTS; i++) {
      var m = moments[i] || {};
      lignes += '<div class="em-moment" style="display:grid;grid-template-columns:minmax(80px,110px) minmax(0,1fr);gap:.5rem">'
        + '<input type="text" data-moment-minute="' + i + '" maxlength="10" placeholder="' + (i === 0 ? '24:10' : 'mm:ss') + '"'
        + ' aria-label="' + esc('Moment ' + (i + 1) + ' — minute') + '" value="' + esc(m.minute || '') + '"' + inactif + '>'
        + '<input type="text" data-moment-libelle="' + i + '" maxlength="60" placeholder="' + (i === 0 ? 'Ex. ton plaquage sur le 10' : 'Libellé (facultatif)') + '"'
        + ' aria-label="' + esc('Moment ' + (i + 1) + ' — libellé') + '" value="' + esc(m.libelle || '') + '"' + inactif + '>'
        + '</div>';
    }
    return '<div id="em-veo" style="display:flex;flex-direction:column;gap:.5rem;background:var(--feedback-info-bg,#eaf1fa);border-radius:10px;padding:.8rem .9rem">'
      + '<div class="ev-champ" style="margin:0">Revoir tes actions — moments à revoir <span class="em-aide">Facultatif · jusqu’à ' + NB_MOMENTS + ' : minute + ce qu’il doit regarder</span></div>'
      + '<p class="ev-note" id="em-veo-etat" style="margin:0">' + etatVeo(e) + '</p>'
      + lignes + '<div id="em-actions-video"></div></div>';
  }
  // v1.7 : après un changement du lien du match, met à jour la saisie en
  // cours sans la redessiner (les moments tapés sont conservés).
  function majVeoSaisie() {
    var j = joueurChoisi();
    var e = (j && j.eval) || {};
    var z = $('em-veo-etat');
    if (z) z.innerHTML = etatVeo(e);
    var actif = !!lienEval(e);
    Array.prototype.forEach.call(document.querySelectorAll('#em-saisie [data-moment-minute], #em-saisie [data-moment-libelle]'),
      function (x) { x.disabled = !actif; });
    rendreActionsVideo();
  }
  function lireMoments() {
    var out = [];
    for (var i = 0; i < NB_MOMENTS; i++) {
      var mi = document.querySelector('#em-saisie [data-moment-minute="' + i + '"]');
      var li = document.querySelector('#em-saisie [data-moment-libelle="' + i + '"]');
      var minute = mi ? mi.value.trim() : '';
      var libelle = li ? li.value.trim() : '';
      if (minute || libelle) out.push({ minute: minute, libelle: libelle || null });
    }
    return out;
  }
  function ecrireMoments(moments) {
    for (var i = 0; i < NB_MOMENTS; i++) {
      var m = moments[i] || {};
      var mi = document.querySelector('#em-saisie [data-moment-minute="' + i + '"]');
      var li = document.querySelector('#em-saisie [data-moment-libelle="' + i + '"]');
      if (mi) mi.value = m.minute || '';
      if (li) li.value = m.libelle || '';
    }
  }

  // ------------------------------------------------------------------
  // v1.11 (CODAGE-VIDEO D9) — actions vidéo du joueur, à cocher
  // ------------------------------------------------------------------
  function contexteActions(d) {
    var f = {};
    (d.fautes || []).forEach(function (x) { f[x.id] = x; });
    return { fautes: f, marquantes: d.marquantes || {} };
  }
  // Moment proposé : un peu avant l'action, pour qu'il la voie se préparer.
  function momentDe(l, ctx) {
    var a = CodageRef.lire(l.oid, l.pr, l.sa, ctx);
    return { minute: CodageRef.tempsVeo(Math.max(0, l.t - (a.ty === 's' ? 12 : 5))),
             libelle: CodageRef.libelle(l.oid, l.pr, ctx).slice(0, 60) };
  }
  function actionsMontrables(d) {
    var ctx = contexteActions(d);
    return (d.lignes || []).filter(function (l) {
      return l.t !== null && l.j === etat.choisi && 'jfsd'.indexOf(CodageRef.lire(l.oid, l.pr, l.sa, ctx).ty) >= 0;
    });
  }
  function rendreActionsVideo() {
    var z = $('em-actions-video');
    if (!z || !window.CodageRef) return;
    var d = etat.actions[etat.choisi];
    var L = d ? actionsMontrables(d) : [];
    if (!L.length) { z.innerHTML = ''; return; }
    var ctx = contexteActions(d), j = joueurChoisi(), actif = !!lienEval((j && j.eval) || {});
    var pris = {};
    lireMoments().forEach(function (m) { pris[m.minute] = true; });
    z.innerHTML = '<details' + (z.querySelector('details[open]') ? ' open' : '') + '><summary style="min-height:44px;display:flex;align-items:center;cursor:pointer;font-weight:600">'
      + 'Choisir dans ses ' + L.length + ' action' + (L.length > 1 ? 's' : '') + ' du match</summary>'
      + (actif ? '' : '<p class="ev-note" style="margin:0 0 .4rem">Ajoute d’abord le lien VEO du match pour pouvoir cocher.</p>')
      + '<div style="max-height:300px;overflow:auto">' + L.map(function (l) {
        var m = momentDe(l, ctx), g = CodageRef.geste(l.oid);
        return '<label style="display:flex;gap:.6rem;align-items:center;min-height:44px;border-top:1px solid var(--ev-bord)">'
          + '<input type="checkbox" data-action-video="' + esc(l.id) + '" style="width:22px;height:22px;flex:none"'
          + (pris[m.minute] ? ' checked' : '') + (actif ? '' : ' disabled') + '>'
          + '<span>' + esc(CodageRef.tempsVeo(l.t)) + ' · ' + esc(m.libelle) + (g ? ' <span class="ev-note">(niveau ' + g.k + ' sur 3)</span>' : '') + '</span></label>';
      }).join('') + '</div></details>';
  }
  function basculerAction(c) {
    var d = etat.actions[etat.choisi];
    var l = d && (d.lignes || []).filter(function (x) { return x.id === c.getAttribute('data-action-video'); })[0];
    if (!l) return;
    var m = momentDe(l, contexteActions(d)), M = lireMoments();
    if (c.checked) {
      if (M.length >= NB_MOMENTS) { c.checked = false; message(NB_MOMENTS + ' moments au plus : décoche ou efface-en un d’abord.'); return; }
      M.push(m);
    } else {
      M = M.filter(function (x) { return x.minute !== m.minute; });
    }
    ecrireMoments(M);
    marquerModifie();
    rendreActionsVideo();
  }
  // Gestes par habileté (D12 : seulement si le match est codé sur la vidéo).
  function texteGestes(d) {
    if (!d || !d.code_video || !window.CodageRef) return '';
    var t = {};
    (d.lignes || []).forEach(function (l) {
      if (l.j !== etat.choisi) return;
      var g = CodageRef.geste(l.oid);
      if (!g) return;
      if (!t[g.h]) t[g.h] = [0, 0];
      t[g.h][1] += 1;
      if (g.k >= 2) t[g.h][0] += 1;
    });
    return Object.keys(t).map(function (h) { return CodageRef.H[h][0] + ' ' + t[h][0] + ' sur ' + t[h][1]; }).join(' · ');
  }
  async function afficherActionsVideo() {
    var pid = etat.choisi;
    if (!pid || !window.CodageRef || !window.SupabaseHub || typeof SupabaseHub.listerActionsVideoJoueur !== 'function') return;
    if (!Object.prototype.hasOwnProperty.call(etat.actions, pid)) {
      var r = await SupabaseHub.listerActionsVideoJoueur(etat.evenementId, pid);
      if (!r.ok) return;   // aide facultative : en cas d'erreur, rien n'est affiché
      etat.actions[pid] = r.data || null;
    }
    if (etat.choisi !== pid) return;
    rendreActionsVideo();
    if (Object.prototype.hasOwnProperty.call(etat.reperes, pid)) rendreReperes(etat.reperes[pid]);
  }

  // ------------------------------------------------------------------
  // v1.2 (Avenant A) — critères du coach + avis du joueur (D17, D23)
  // ------------------------------------------------------------------
  // v1.6 (D36) : famille de postes retenue pour « Technique au poste ».
  function familleDe(j) {
    if (!j) return null;
    if (etat.familles[j.personne_id]) return etat.familles[j.personne_id];
    if (j.auto_eval && j.auto_eval.poste_famille) return j.auto_eval.poste_famille;
    return CE ? CE.familleDuPoste(j.poste_compo) : null;
  }
  function sousCriteresDe(cle, j) {
    if (!CE) return [];
    return CE.sousCriteres(cle, { famille: cle === 'tech_poste' ? familleDe(j) : null, categorie: etat.categorieCode });
  }
  function htmlAlerte(cle, n) {
    var seuil = CE ? CE.seuil() : 3;
    return n >= seuil
      ? '<div class="em-sc-alerte" role="status">' + esc(CE ? CE.messageAlerte('coach', n) : '') + '</div>' : '';
  }
  function htmlCases(cle, j, coches) {
    var l = sousCriteresDe(cle, j);
    if (!l.length) return '<p class="ev-note" style="margin:0">Pas de point à cocher pour ce critère.</p>';
    return '<div class="em-sc-cases">' + l.map(function (x) {
      return '<label class="em-sc-case"><input type="checkbox" data-sc="' + cle + '" value="' + esc(x.code) + '"'
        + (coches.indexOf(x.code) >= 0 ? ' checked' : '') + '><span>' + esc(x.libelle) + '</span></label>';
    }).join('') + '</div>';
  }
  function htmlFamille(j) {
    var fam = familleDe(j);
    var options = (CE ? CE.familles() : []).map(function (f) {
      return '<option value="' + esc(f.code) + '"' + (f.code === fam ? ' selected' : '') + '>' + esc(f.nom) + '</option>';
    }).join('');
    return '<label class="em-sc-famille">Famille de postes '
      + '<select data-famille="1"><option value="">Choisir…</option>' + options + '</select></label>';
  }
  // v1.8 (D53) : ouvert d'office en 3, 4, 5 (et O, R) ; en 1 ou 2, ouvert
  // s'il y a déjà des cases cochées, sinon lien « + Ajouter un point ».
  function htmlBlocSous(c, j, feu, coches) {
    var poste = c.cle === 'tech_poste';
    var sansPoste = poste && CE && CE.sansSousCriteresPoste(etat.categorieCode);
    if (sansPoste) return '';
    var auto = CE ? CE.ouvreTravail(feu) : false;
    var possible = CE ? CE.travailPossible(feu) : false;
    var ouvert = auto || (possible && coches.length > 0);
    return '<button type="button" class="em-sc-lien" data-ouvrir-sc="' + c.cle + '"' + (possible && !ouvert ? '' : ' hidden') + '>'
      + '+ Ajouter un point à travailler</button>'
      + '<div class="em-sc" data-bloc-sc="' + c.cle + '"' + (ouvert ? '' : ' hidden') + '>'
      + '<div class="em-sc-tete"><span class="em-sc-titre" data-titre-sc="' + c.cle + '">' + (auto ? 'À travailler' : 'Un point à travailler quand même')
      + ' <span class="em-aide">Facultatif</span></span>'
      + '<button type="button" class="em-sc-replier" data-replier-sc="' + c.cle + '"' + (ouvert && !auto ? '' : ' hidden') + '>Replier</button></div>'
      + (poste ? htmlFamille(j) : '')
      + '<div data-liste-sc="' + c.cle + '">' + htmlCases(c.cle, j, coches) + '</div>'
      + '<div data-alerte-sc="' + c.cle + '">' + htmlAlerte(c.cle, coches.length) + '</div></div>';
  }
  function libSous(cle, codes) {
    return (codes || []).map(function (x) { return CE ? CE.libelle(cle, x) : x; });
  }

  function rendreCriteres(e, auto, requise, j) {
    var crit = e.criteres || {};
    var scCoach = e.sous_criteres || {};
    var feuxJoueur = auto && auto.feux ? auto.feux : null;
    var scJoueur = auto && auto.sous_criteres ? auto.sous_criteres : {};
    var lignes = CRITERES.map(function (c) {
      var boutons = niveauxDe('critere').map(function (n) {
        return htmlBoutonNiveau(n, 'critere', crit[c.cle] === n.code, ' data-critere="' + c.cle + '"', n.code);
      }).join('');
      var fj = feuxJoueur ? feuxJoueur[c.cle] : null;
      var avis = fj
        ? '<span class="em-avis">Le joueur : ' + pastilleNiv(fj, 'critere')
          + '<span class="em-ecart" data-ecart="' + c.cle + '"' + (ecartAvec(crit[c.cle], fj) ? '' : ' hidden') + '>vous voyez ça différemment</span></span>'
        : '';
      var veut = libSous(c.cle, scJoueur[c.cle]);
      var chips = veut.length
        ? '<div class="em-veut"><span class="ev-note">Le joueur veut travailler :</span>'
          + veut.map(function (x) { return '<span class="em-chip">' + esc(x) + '</span>'; }).join('') + '</div>'
        : '';
      return '<div class="em-critere-bloc"><div class="em-critere"><span class="em-critere-nom">' + esc(c.nom)
        + (c.ffr ? '<span class="em-ffr">' + esc(c.ffr) + '</span>' : '') + '</span>'
        + '<div class="ev-feux" role="group" aria-label="' + esc('Critère — ' + c.nom) + '">' + boutons + '</div>'
        + '<span class="em-avis-zone">' + avis + htmlAncien(crit[c.cle], 'critere', c.cle) + '</span></div>' + chips + htmlBlocSous(c, j, crit[c.cle], scCoach[c.cle] || []) + '</div>';
    }).join('');
    var etatAuto;
    if (auto) {
      var objs = Array.isArray(auto.objectifs) ? auto.objectifs : [];
      var bilan = Array.isArray(auto.bilan_objectifs) ? auto.bilan_objectifs : [];
      var libRes = {};
      (CE ? CE.resultatsObjectifs() : []).forEach(function (r) { libRes[r.code] = r.libelle; });
      etatAuto = '<p class="ev-note" style="margin:.4rem 0 0">Auto-évaluation envoyée le ' + esc(dateCourte(auto.envoye_le)) + '.'
        + (auto.poste_famille ? ' Poste déclaré : ' + esc(CE ? CE.libelleFamille(auto.poste_famille) || auto.poste_famille : auto.poste_famille) + '.' : '')
        + '</p>'
        + (auto.commentaire ? '<div class="ev-reponse" style="margin-top:.4rem"><div class="ev-reponse-titre">Le mot du joueur</div><p>'
          + esc(auto.commentaire) + '</p></div>' : '')
        + (objs.length ? '<div class="ev-reponse" style="margin-top:.4rem"><div class="ev-reponse-titre">Ses objectifs pour le prochain match</div><ol class="em-objectifs">'
          + objs.map(function (o) { return '<li>' + esc(o) + '</li>'; }).join('') + '</ol></div>' : '')
        + (bilan.length ? '<div class="ev-reponse" style="margin-top:.4rem"><div class="ev-reponse-titre">Ses objectifs du match précédent</div>'
          + bilan.map(function (b) {
            return '<div class="em-bilan-obj"><span>' + esc(b.objectif) + '</span><strong class="em-res-' + esc(b.resultat) + '">'
              + esc(libRes[b.resultat] || b.resultat) + '</strong></div>';
          }).join('') + '</div>' : '');
    } else {
      etatAuto = '<p class="ev-note" style="margin:.4rem 0 0">Le joueur n’a pas encore envoyé son auto-évaluation.'
        + (requise ? ' Ton éval publiée ne s’ouvrira pour lui qu’après.' : '') + '</p>';
    }
    return '<div><div class="ev-champ" id="em-crit-label">Les ' + CRITERES.length + ' critères <span class="em-aide">Facultatif — 1 = meilleur niveau · re-clic pour effacer · de 3 à 5, les points à travailler s’ouvrent ; en 1 ou 2, ils restent possibles</span></div>'
      + '<div class="em-criteres" role="group" aria-labelledby="em-crit-label">' + lignes + '</div>' + etatAuto + '</div>';
  }

  // v1.8 (D55) : valeur retenue d'un critère (cle) ou de la note du match
  // ('match') : niveau choisi, sinon l'ancienne valeur V/O/R encore affichée.
  function valeurDe(cible) {
    var sel = cible === 'match' ? '#em-feux-match .ev-feu[aria-pressed="true"]'
      : '#em-saisie .ev-feu[data-critere="' + cible + '"][aria-pressed="true"]';
    var actif = document.querySelector(sel);
    if (actif) return actif.getAttribute('data-feu');
    var anc = document.querySelector('#em-saisie [data-ancien="' + cible + '"]');
    return anc && !anc.hidden ? anc.getAttribute('data-v') : null;
  }
  // Un clic sur un niveau remplace l'ancienne valeur (mention masquée).
  function majAncien(cible, valeur) {
    var anc = document.querySelector('#em-saisie [data-ancien="' + cible + '"]');
    if (anc) anc.hidden = anc.getAttribute('data-v') !== valeur;
  }
  function ecartAvec(coach, joueur) {
    return !!(CE && CE.comparables(coach, joueur) && coach !== joueur);
  }
  // v1.8 (D53) : ouvre / ferme le bloc « à travailler » d'un critère selon son niveau.
  // force : true = ouvrir (lien), false = replier, undefined = selon l'état.
  function majBlocSous(cle, force) {
    var feu = valeurDe(cle);
    var bloc = document.querySelector('#em-saisie [data-bloc-sc="' + cle + '"]');
    if (bloc) {
      var auto = CE ? CE.ouvreTravail(feu) : false;
      var possible = CE ? CE.travailPossible(feu) : false;
      if (force === false) {
        Array.prototype.forEach.call(bloc.querySelectorAll('input[data-sc]'), function (x) { x.checked = false; });
      }
      var nb = bloc.querySelectorAll('input[data-sc]:checked').length;
      // data-force : ouvert à la main en 1 ou 2 (lien), jusqu'à « Replier ».
      if (force === true) bloc.setAttribute('data-force', '1');
      if (force === false || !possible) bloc.removeAttribute('data-force');
      var ouvert = auto || (possible && (nb > 0 || bloc.getAttribute('data-force') === '1'));
      bloc.hidden = !ouvert;
      if (!ouvert) {
        Array.prototype.forEach.call(bloc.querySelectorAll('input[data-sc]'), function (x) { x.checked = false; });
        majAlerte(cle);
      }
      var lien = document.querySelector('#em-saisie [data-ouvrir-sc="' + cle + '"]');
      if (lien) lien.hidden = !(possible && !ouvert);
      var rep = bloc.querySelector('[data-replier-sc]');
      if (rep) rep.hidden = !(ouvert && !auto);
      var titre = bloc.querySelector('[data-titre-sc]');
      if (titre) titre.firstChild.nodeValue = auto ? 'À travailler ' : 'Un point à travailler quand même ';
    }
    var ecart = document.querySelector('#em-saisie [data-ecart="' + cle + '"]');
    var j = joueurChoisi();
    if (ecart && j && j.auto_eval && j.auto_eval.feux) ecart.hidden = !ecartAvec(feu, j.auto_eval.feux[cle]);
  }
  function majAlerte(cle) {
    var z = document.querySelector('#em-saisie [data-alerte-sc="' + cle + '"]');
    if (!z) return;
    var n = document.querySelectorAll('#em-saisie input[data-sc="' + cle + '"]:checked').length;
    z.innerHTML = htmlAlerte(cle, n);
  }
  function changerFamille(select) {
    var j = joueurChoisi();
    if (!j) return;
    etat.familles[j.personne_id] = select.value || null;
    var z = document.querySelector('#em-saisie [data-liste-sc="tech_poste"]');
    if (z) z.innerHTML = htmlCases('tech_poste', j, []);
    majAlerte('tech_poste');
  }

  // ------------------------------------------------------------------
  // v1.2 (D24–D26) — signalement blessure / gêne / fatigue
  // ------------------------------------------------------------------
  function rendreSignalement(j) {
    if (!aSignale(j)) return '';
    var g = j.auto_eval.gene;
    var form = '';
    if (etat.formBlessure) {
      var m = (etat.feuille && etat.feuille.match) || {};
      var d = String(m.date || '').slice(0, 10);
      form = '<div class="em-blessure-form">'
        + '<label class="ev-champ">Libellé<input type="text" id="em-bl-libelle" maxlength="120" placeholder="Ex. entorse cheville droite"></label>'
        + '<label class="ev-champ">Début<input type="date" id="em-bl-debut" value="' + esc(d) + '"></label>'
        + '<label class="ev-champ">Retour prévu <span class="em-aide">Facultatif</span><input type="date" id="em-bl-fin"></label>'
        + '<label class="ev-champ em-bl-notes">Notes<textarea id="em-bl-notes" rows="2">'
        + esc('Signalé par le joueur après le match du ' + dateCourte(m.date) + ' : ' + (g.detail || '')) + '</textarea></label>'
        + '<div class="ev-actions"><button type="button" class="ev-btn ev-btn-discret" data-blessure="annuler">Annuler</button>'
        + '<button type="button" class="ev-btn ev-btn-primaire" data-blessure="creer">Enregistrer la blessure</button></div></div>';
    }
    return '<div class="em-alerte" role="note">'
      + '<div class="em-alerte-titre">⚠ Le joueur signale une blessure, une gêne ou une fatigue</div>'
      + '<p>' + esc(g.detail || '') + '</p>'
      + '<div id="em-blessures" class="ev-note"></div>'
      + (etat.formBlessure ? form
        : '<div class="ev-actions"><button type="button" class="ev-btn" data-blessure="ouvrir">Créer une blessure</button></div>')
      + '<p class="em-aide" style="margin:.4rem 0 0">Visible du joueur et des encadrants de la catégorie seulement. Rien n’est créé automatiquement.</p>'
      + '</div>';
  }

  function rendreBlessures(liste) {
    var z = $('em-blessures');
    if (!z) return;
    if (liste === null) { z.textContent = ''; return; }
    var actives = (liste || []).filter(function (b) { return b.est_active; });
    z.textContent = actives.length
      ? 'Blessure' + (actives.length > 1 ? 's' : '') + ' en cours : ' + actives.map(function (b) {
        return b.libelle + ' (depuis le ' + dateCourte(b.date_debut) + ')';
      }).join(' · ')
      : 'Aucune blessure en cours enregistrée pour ce joueur.';
  }

  async function afficherBlessures() {
    var j = joueurChoisi();
    if (!aSignale(j) || typeof SupabaseHub.listBlessuresJoueur !== 'function') return;
    var pid = j.personne_id;
    if (Object.prototype.hasOwnProperty.call(etat.blessures, pid)) { rendreBlessures(etat.blessures[pid]); return; }
    var l = await SupabaseHub.listBlessuresJoueur(pid); // null si refus ou erreur
    etat.blessures[pid] = l;
    if (etat.choisi === pid) rendreBlessures(l);
  }

  async function creerBlessure(bouton) {
    var j = joueurChoisi();
    if (!j) return;
    var b = {
      personne_id: j.personne_id,
      libelle: $('em-bl-libelle').value.trim(),
      date_debut: $('em-bl-debut').value,
      date_fin: $('em-bl-fin').value || null,
      notes: $('em-bl-notes').value.trim()
    };
    if (!b.libelle || !b.date_debut) { message('Le libellé et la date de début sont obligatoires.'); return; }
    bouton.disabled = true;
    var r = await SupabaseHub.saveBlessure(b);
    if (!r.ok) {
      bouton.disabled = false;
      message(/Droit insuffisant/.test(r.error || '') ? 'Tu n’as pas le droit d’enregistrer une blessure pour ce joueur.' : r.error);
      return;
    }
    etat.formBlessure = false;
    delete etat.blessures[j.personne_id];
    rendreMatch();
    message('Blessure enregistrée.', true);
  }

  // ------------------------------------------------------------------
  // v1.1 (L5, D8) — repères du suivi (lecture seule, aide à la rédaction)
  // ------------------------------------------------------------------
  function texteReperes(r) {
    if (!r) return null;
    var c = r.cartons || {};
    var buteur = [];
    if (r.transformations || r.transformations_ratees) buteur.push('transfo ' + r.transformations + '/' + (r.transformations + (r.transformations_ratees || 0)));
    if (r.penalites || r.penalites_ratees) buteur.push('pénalités ' + r.penalites + '/' + (r.penalites + (r.penalites_ratees || 0)));
    if (r.drops) buteur.push('drops ' + r.drops);
    var positifs = [
      r.points ? r.points + ' pt' + (r.points > 1 ? 's' : '') : null,
      r.essais ? r.essais + ' essai' + (r.essais > 1 ? 's' : '') : null,
      buteur.length ? buteur.join(', ') : null,
      r.pied_tentes ? 'jeu au pied ' + r.pied_reussis + ' réussi' + (r.pied_reussis > 1 ? 's' : '') + ' / ' + r.pied_tentes : null
    ].filter(Boolean);
    var actions = (r.actions || []).map(function (a) { return a.libelle + (a.nombre > 1 ? ' ×' + a.nombre : ''); });
    var cartons = ['blanc', 'jaune', 'rouge'].filter(function (k) { return c[k]; })
      .map(function (k) { return c[k] + ' ' + k; });
    var vigilance = [
      r.fautes ? r.fautes + ' faute' + (r.fautes > 1 ? 's' : '') : null,
      r.en_avant ? r.en_avant + ' en-avant' : null,
      r.passe_avant ? r.passe_avant + ' passe' + (r.passe_avant > 1 ? 's' : '') + ' en avant' : null,
      cartons.length ? 'carton' + (cartons.length > 1 ? 's' : '') + ' : ' + cartons.join(', ') : null
    ].filter(Boolean);
    return { positifs: positifs, actions: actions, vigilance: vigilance };
  }

  function rendreReperes(r) {
    var z = $('em-reperes');
    if (!z) return;
    var t = texteReperes(r);
    var corps;
    if (!t) {
      corps = '<p style="margin:.25rem 0 0">Match non suivi : pas de repères.</p>';
    } else {
      corps = '<p style="margin:.25rem 0 0"><strong>Positif :</strong> ' + esc(t.positifs.length ? t.positifs.join(' · ') : 'rien de noté au suivi') + '</p>'
        + (t.actions.length ? '<p style="margin:.25rem 0 0"><strong>Actions marquantes :</strong> ' + esc(t.actions.join(' · ')) + '</p>' : '')
        + (texteGestes(etat.actions[etat.choisi]) ? '<p style="margin:.25rem 0 0"><strong>Gestes de niveau 2 ou 3 :</strong> ' + esc(texteGestes(etat.actions[etat.choisi])) + '</p>' : '')
        + (t.vigilance.length ? '<p style="margin:.25rem 0 0"><strong>À surveiller :</strong> ' + esc(t.vigilance.join(' · ')) + '</p>' : '');
    }
    z.innerHTML = '<div class="ev-bloc" style="margin:0;border-style:dashed"><div class="ev-bloc-corps" style="font-size:.88rem">'
      + '<span class="ev-lien-titre">Repères du suivi · visibles du staff seulement</span>' + corps
      + '<p class="ev-note" style="margin:.35rem 0 0">Le joueur ne verra que les repères positifs.</p></div></div>';
  }

  async function afficherReperes() {
    var pid = etat.choisi;
    if (!pid || !window.SupabaseHub || typeof SupabaseHub.reperesMatchJoueur !== 'function') return;
    if (Object.prototype.hasOwnProperty.call(etat.reperes, pid)) { rendreReperes(etat.reperes[pid]); return; }
    var r = await SupabaseHub.reperesMatchJoueur(etat.evenementId, pid);
    if (!r.ok) return; // repères facultatifs : en cas d'erreur, rien n'est affiché
    etat.reperes[pid] = r.data || null;
    if (etat.choisi === pid) rendreReperes(etat.reperes[pid]);
  }

  function rendreSaisie() {
    var j = joueurChoisi();
    if (!j) {
      return '<div class="ev-bloc"><div class="ev-bloc-corps"><p class="ev-note">Choisis un joueur dans la feuille de match.</p></div></div>';
    }
    var e = j.eval || {};
    var badge = !j.eval ? '<span class="ev-badge ev-badge-vide">Pas encore évalué</span>'
      : (e.statut === 'publie' ? '<span class="ev-badge ev-badge-publie">Publiée</span>'
        : '<span class="ev-badge ev-badge-brouillon">Brouillon · invisible pour le joueur</span>');
    var feux = niveauxDe('match').map(function (n) {
      return htmlBoutonNiveau(n, 'match', e.feu === n.code, '', n.code + ' · ' + n.libelle);
    }).join('');
    var actions;
    if (j.eval && e.statut === 'publie') {
      actions = '<button type="button" class="ev-btn ev-btn-discret" data-action="depublier">Dépublier</button>'
        + '<button type="button" class="ev-btn" data-action="enregistrer">Enregistrer</button>';
    } else {
      actions = (j.eval ? '<button type="button" class="ev-btn ev-btn-danger" data-action="supprimer">Supprimer le brouillon</button>' : '')
        + '<button type="button" class="ev-btn" data-action="enregistrer">Enregistrer</button>'
        + '<button type="button" class="ev-btn ev-btn-primaire" data-action="publier">Publier au joueur</button>';
    }
    actions += '<button type="button" class="ev-btn" data-action="suivant">Joueur suivant →</button>';
    var reponse = e.reponse_joueur
      ? '<div class="ev-reponse"><div class="ev-reponse-titre">Réponse du joueur</div><p>' + esc(e.reponse_joueur) + '</p></div>' : '';
    var info = j.eval
      ? (e.redige_par_nom ? 'Rédigé par ' + e.redige_par_nom : '')
      : 'Rien d’enregistré pour ce joueur.';
    // v1.6 (D36) : poste de compo (titulaires) et poste déclaré par le joueur.
    var posteCompo = j.poste_compo && CE ? (CE.libelleFamille(CE.familleDuPoste(j.poste_compo)) || j.poste_compo) : (j.poste_compo || '');
    var posteDeclare = j.auto_eval && j.auto_eval.poste_famille && CE ? CE.libelleFamille(j.auto_eval.poste_famille) : '';
    var lignePoste = (posteCompo || posteDeclare)
      ? '<p class="ev-note" style="margin:0">' + (posteCompo ? 'Poste (compo) : <strong>' + esc(posteCompo) + '</strong>' : 'Remplaçant ou sans compo')
        + (posteDeclare ? ' · Poste déclaré par le joueur : <strong>' + esc(posteDeclare) + '</strong>' : '') + '</p>'
      : '';

    return '<div class="ev-bloc">'
      + '<div class="ev-periode-tete"><h2>' + esc((j.numero != null ? 'N° ' + j.numero + ' · ' : '') + (j.nom || '') + ' ' + (j.prenom || '')) + '</h2>' + badge + '</div>'
      + '<div class="ev-bloc-corps" style="display:flex;flex-direction:column;gap:1rem">'
      + lignePoste
      + rendreSignalement(j)
      + '<div><div class="ev-champ" id="em-feu-label">Le match du joueur <span class="em-aide">Obligatoire pour publier — 1 = match de référence</span></div>'
      + '<div class="em-feux-match" id="em-feux-match" role="group" aria-labelledby="em-feu-label">' + feux + '</div>'
      + htmlAncien(e.feu, 'match', 'match') + '</div>'
      + '<div class="em-deux">'
      + '<label class="ev-champ em-pf">Ton point fort du match <span class="em-aide">Obligatoire pour publier — toujours au moins un positif</span>'
      + '<textarea id="em-point-fort" rows="3">' + esc(e.point_fort || '') + '</textarea></label>'
      + '<label class="ev-champ em-axe">Ton axe de travail <span class="em-aide">Un seul, concret</span>'
      + '<textarea id="em-axe" rows="3">' + esc(e.axe_travail || '') + '</textarea></label>'
      + '</div>'
      + '<label class="ev-champ">Le mot du coach <span class="em-aide">Facultatif</span>'
      + '<textarea id="em-mot" rows="2">' + esc(e.mot_coach || '') + '</textarea></label>'
      + rendreVeo(e)
      + rendreCriteres(e, j.auto_eval || null, !j.eval || !!e.auto_eval_requise, j)
      + reponse
      + '<div id="em-reperes" aria-live="polite"></div>'
      + '<div class="em-lien" id="em-lien" style="display:flex;flex-wrap:wrap;gap:.6rem;align-items:center;border-top:1px dashed var(--ev-bord);padding-top:.8rem">'
      + '<span class="ev-lien-titre">Lien joueur &amp; famille</span>'
      + '<div class="ev-actions" id="em-lien-actions"><span class="ev-note">Chargement…</span></div>'
      + '<div id="em-lien-msg" aria-live="polite" style="flex-basis:100%"></div></div>'
      + '</div>'
      + '<div class="ev-pied"><span class="ev-pied-info" id="em-info">' + esc(info) + '</span>'
      + '<div class="ev-actions">' + actions + '</div></div></div>';
  }

  function lireSaisie() {
    var criteres = {};
    var sous = {};
    CRITERES.forEach(function (c) {
      // v1.8 (D55) : niveau choisi, sinon ancienne valeur conservée.
      criteres[c.cle] = valeurDe(c.cle);
      // v1.8 (D53) : points à travailler sous tout critère noté (1..5, O, R), bloc ouvert.
      var bloc = document.querySelector('#em-saisie [data-bloc-sc="' + c.cle + '"]');
      if (CE && CE.travailPossible(criteres[c.cle]) && bloc && !bloc.hidden) {
        var codes = Array.prototype.map.call(document.querySelectorAll('#em-saisie input[data-sc="' + c.cle + '"]:checked'),
          function (x) { return x.value; });
        if (codes.length) sous[c.cle] = codes;
      }
    });
    return {
      personne_id: etat.choisi,
      evenement_id: etat.evenementId,
      feu: valeurDe('match'),
      point_fort: $('em-point-fort').value.trim(),
      axe_travail: $('em-axe').value.trim(),
      mot_coach: $('em-mot').value.trim(),
      // v1.7 (D47) : plus de lien VEO par éval ; la base garde l'ancien.
      veo_moments: lireMoments(),
      criteres: criteres,
      sous_criteres: sous
    };
  }

  function majEval(nouvelle) {
    var j = joueurChoisi();
    if (j) j.eval = nouvelle;
  }

  function choisir(personneId, toujours) {
    etat.choisi = personneId;
    etat.modifie = false;
    etat.formBlessure = false;
    rendreMatch();
    montrerFiche(toujours);
  }

  // v1.8 (D58) : ramène le haut de la fiche à l'écran — toujours après
  // « Joueur suivant » (on restait en bas de la fiche), et après un choix
  // dans la feuille si le haut de la fiche n'est pas visible (téléphone).
  function montrerFiche(toujours) {
    var z = $('em-saisie');
    if (!z || typeof z.scrollIntoView !== 'function') return;
    var haut = z.getBoundingClientRect().top;
    if (toujours || haut < 0 || haut > window.innerHeight * 0.6) z.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  async function enregistrer() {
    var r = await SupabaseHub.saveEvalMatch(lireSaisie());
    if (!r.ok) { message(r.error); return false; }
    majEval(r.data);
    etat.modifie = false;
    return true;
  }

  async function agir(action, bouton) {
    message('');
    var j = joueurChoisi();
    if (!j) return;
    bouton.disabled = true;
    try {
      if (action === 'enregistrer') {
        if (await enregistrer()) { rendreMatch(); message('Enregistré.', true); }
      } else if (action === 'publier') {
        var s = lireSaisie();
        if (!s.feu || !s.point_fort) { message('La note du match et le point fort sont obligatoires pour publier.'); return; }
        if (etat.modifie || !j.eval) { if (!(await enregistrer())) return; }
        var rp = await SupabaseHub.statutEvalMatch(j.eval.id, 'publier');
        if (!rp.ok) { message(rp.error); return; }
        majEval(rp.data);
        rendreMatch();
        message(rp.data && rp.data.auto_eval_requise && !j.auto_eval
          ? 'Éval publiée. Le joueur la découvrira après son auto-évaluation.' : 'Éval publiée.', true);
      } else if (action === 'depublier') {
        if (etat.modifie) { message('Enregistre d’abord tes modifications.'); return; }
        if (!window.confirm('Dépublier cette éval ? Elle ne sera plus visible du joueur.')) return;
        var rd = await SupabaseHub.statutEvalMatch(j.eval.id, 'depublier');
        if (!rd.ok) { message(rd.error); return; }
        majEval(rd.data);
        rendreMatch();
        message('Éval repassée en brouillon.', true);
      } else if (action === 'supprimer') {
        if (!window.confirm('Supprimer ce brouillon ? Cette action est définitive.')) return;
        var rs = await SupabaseHub.statutEvalMatch(j.eval.id, 'supprimer');
        if (!rs.ok) { message(rs.error); return; }
        j.eval = null;
        etat.modifie = false;
        rendreMatch();
        message('Brouillon supprimé.', true);
      } else if (action === 'suivant') {
        // Enregistre la saisie en cours (brouillon) avant de passer au suivant.
        if (etat.modifie) { if (!(await enregistrer())) return; }
        var i = etat.joueurs.indexOf(j);
        var suivant = etat.joueurs[(i + 1) % etat.joueurs.length];
        choisir(suivant.personne_id, true); // v1.8 (D58) : retour en haut de la fiche
      }
    } finally {
      if (document.body.contains(bouton)) bouton.disabled = false;
    }
  }

  async function publierTous(bouton) {
    message('');
    if (etat.modifie) { message('Enregistre d’abord la saisie en cours.'); return; }
    if (!window.confirm('Publier tous les brouillons complets (note du match + point fort) de ce match ?')) return;
    bouton.disabled = true;
    var r = await SupabaseHub.publierBrouillonsMatch(etat.evenementId);
    if (!r.ok) { bouton.disabled = false; message(r.error); return; }
    if (await chargerFeuille()) {
      rendreMatch();
      var d = r.data || {};
      message((d.publiees || 0) + ' éval(s) publiée(s)'
        + (d.brouillons_restants ? ' · ' + d.brouillons_restants + ' brouillon(s) incomplet(s) restant(s)' : '') + '.', true);
    }
  }

  function ajouterJoueur() {
    var sel = $('em-ajout-sel');
    if (!sel || !sel.value) return;
    var p = (etat.feuille.joueurs_categorie || []).filter(function (x) { return x.personne_id === sel.value; })[0];
    if (!p) return;
    etat.joueurs.push({ personne_id: p.personne_id, nom: p.nom, prenom: p.prenom, club: p.club, numero: null, eval: null, ajoute: true });
    choisir(p.personne_id);
  }

  function brancher() {
    var page = $('ev-page');
    page.addEventListener('click', function (ev) {
      var b = ev.target.closest('button');
      if (!b || b.disabled) return;
      if (b.classList.contains('em-joueur')) {
        var cible = b.getAttribute('data-joueur');
        if (cible === etat.choisi) return;
        if (etat.modifie && !window.confirm('Saisie non enregistrée pour ce joueur. Changer quand même ?')) return;
        choisir(cible);
        return;
      }
      var li = b.getAttribute('data-lien');
      if (li) { agirLien(li, b); return; }
      var vi = b.getAttribute('data-video');
      if (vi) { agirVideo(vi, b); return; }
      var bl = b.getAttribute('data-blessure');
      if (bl) {
        if (bl === 'ouvrir') { etat.formBlessure = true; garderSaisie(); }
        else if (bl === 'annuler') { etat.formBlessure = false; garderSaisie(); }
        else if (bl === 'creer') { creerBlessure(b); }
        return;
      }
      if (b.classList.contains('ev-feu')) {
        var actif = b.getAttribute('aria-pressed') === 'true';
        Array.prototype.forEach.call(b.parentNode.querySelectorAll('.ev-feu'), function (x) { x.setAttribute('aria-pressed', 'false'); });
        if (!actif) b.setAttribute('aria-pressed', 'true');
        // v1.8 (D55) : choisir (ou effacer) un niveau remplace l'ancienne valeur.
        var cibleNiv = b.getAttribute('data-critere') || 'match';
        majAncien(cibleNiv, actif ? '' : b.getAttribute('data-feu'));
        if (b.getAttribute('data-critere')) majBlocSous(b.getAttribute('data-critere'));
        marquerModifie();
        return;
      }
      // v1.8 (D53) : points à travailler en 1 ou 2 (ouvrir / replier).
      var osc = b.getAttribute('data-ouvrir-sc');
      if (osc) { majBlocSous(osc, true); return; }
      var rsc = b.getAttribute('data-replier-sc');
      if (rsc) { majBlocSous(rsc, false); marquerModifie(); return; }
      var action = b.getAttribute('data-action');
      if (action) { agir(action, b); return; }
      if (b.id === 'em-publier-tous') { publierTous(b); return; }
      if (b.id === 'em-ajout-btn') { ajouterJoueur(); return; }
    });
    page.addEventListener('input', function (ev) {
      // v1.7 : lien VEO du match tapé, gardé si la page se redessine.
      if (ev.target.id === 'em-video-url') { etat.videoBrouillon = ev.target.value; return; }
      // Le formulaire blessure n'est pas la saisie de l'éval.
      if (ev.target.closest && ev.target.closest('#em-saisie') && !ev.target.closest('.em-blessure-form')) marquerModifie();
    });
    // v1.7 : Entrée dans le champ du lien du match = Enregistrer le lien.
    page.addEventListener('keydown', function (ev) {
      if (ev.key !== 'Enter' || ev.target.id !== 'em-video-url') return;
      ev.preventDefault();
      var b = document.querySelector('#em-video [data-video="enregistrer"]');
      if (b && !b.disabled) agirVideo('enregistrer', b);
    });
    // v1.6 : cases « à travailler » et famille de postes.
    page.addEventListener('change', function (ev) {
      var t = ev.target;
      if (t.getAttribute && t.getAttribute('data-action-video')) { basculerAction(t); return; }   // v1.11
      if (t.getAttribute && t.getAttribute('data-sc')) { majAlerte(t.getAttribute('data-sc')); marquerModifie(); }
      else if (t.getAttribute && t.getAttribute('data-famille')) { changerFamille(t); marquerModifie(); }
    });
    window.addEventListener('beforeunload', function (ev) {
      if (etat.modifie || (etat.videoBrouillon !== null && etat.videoBrouillon.trim() !== (lienMatch() || ''))) {
        ev.preventDefault(); ev.returnValue = '';
      }
    });
  }

  // v1.2 : ouvre / ferme le formulaire blessure sans perdre la saisie de
  // l'éval en cours (relue puis réinjectée après le rendu).
  function garderSaisie() {
    var s = etat.modifie ? lireSaisie() : null;
    rendreMatch();
    if (!s) return;
    $('em-point-fort').value = s.point_fort; $('em-axe').value = s.axe_travail; $('em-mot').value = s.mot_coach;
    ecrireMoments(s.veo_moments);
    Array.prototype.forEach.call(document.querySelectorAll('#em-feux-match .ev-feu'), function (x) {
      x.setAttribute('aria-pressed', x.getAttribute('data-feu') === s.feu ? 'true' : 'false');
    });
    majAncien('match', s.feu || '');
    CRITERES.forEach(function (c) {
      Array.prototype.forEach.call(document.querySelectorAll('#em-saisie .ev-feu[data-critere="' + c.cle + '"]'), function (x) {
        x.setAttribute('aria-pressed', x.getAttribute('data-feu') === s.criteres[c.cle] ? 'true' : 'false');
      });
      majAncien(c.cle, s.criteres[c.cle] || '');
      var codes = (s.sous_criteres || {})[c.cle] || [];
      Array.prototype.forEach.call(document.querySelectorAll('#em-saisie input[data-sc="' + c.cle + '"]'), function (x) {
        x.checked = codes.indexOf(x.value) >= 0;
      });
      majBlocSous(c.cle, codes.length > 0 ? true : undefined);
      majAlerte(c.cle);
    });
    marquerModifie();
  }

  function marquerModifie() {
    etat.modifie = true;
    var info = $('em-info');
    if (info) info.textContent = 'Modifications non enregistrées';
  }

  // ------------------------------------------------------------------
  // Démarrage
  // ------------------------------------------------------------------
  async function demarrer() {
    etat.params = new URLSearchParams(window.location.search);
    etat.evenementId = etat.params.get('evenement');
    etat.categorieId = etat.params.get('categorie');
    if (!window.SupabaseHub || typeof SupabaseHub.listEvalsMatch !== 'function') {
      erreurPage('Client Supabase indisponible (version trop ancienne ?).');
      return;
    }
    // v1.6 : référentiel des critères (repli sur les 6 libellés s'il manque).
    if (CE) { await CE.charger(); CRITERES = CE.criteres(); }
    else {
      CRITERES = [{ cle: 'tech_indiv', nom: 'Technique' }, { cle: 'physique', nom: 'Physique' },
        { cle: 'comprehension', nom: 'Lecture du jeu' }, { cle: 'etat_esprit', nom: 'Engagement & collectif' },
        { cle: 'mental', nom: 'Mental' }, { cle: 'tech_poste', nom: 'Technique au poste' }];
    }
    if (etat.evenementId) {
      if (!(await chargerFeuille())) return;
      // v1.6 (D44) : code de la catégorie du match, pour les masquages.
      if (etat.categorieId && typeof SupabaseHub.getCategories === 'function') {
        try {
          var cats = await SupabaseHub.getCategories();
          var cat = (cats || []).filter(function (c) { return c.id === etat.categorieId; })[0];
          etat.categorieCode = cat ? cat.code : null;
        } catch (_) { etat.categorieCode = null; }
      }
      var pre = etat.params.get('joueur');
      etat.choisi = pre && etat.joueurs.some(function (j) { return j.personne_id === pre; })
        ? pre : (etat.joueurs[0] ? etat.joueurs[0].personne_id : null);
      rendreMatch();
      brancher();
    } else if (etat.categorieId) {
      await modeListe();
    } else {
      erreurPage('Aucun match ni catégorie indiqué. Ouvre cette page depuis le pilotage de saison ou la page Évaluation d’un joueur.',
        '<a class="ev-retour" href="pilotage-categorie.html">← Pilotage de saison</a>');
    }
  }

  window.EvalMatch = { demarrer: demarrer };
})();
