/* =====================================================================
 * evaluation-joueur.js — Page Évaluation d'un joueur (MOM Hub)
 * ---------------------------------------------------------------------
 * Version : v1.8 — 2 janvier 2027 — SUIVI-BILANS, lot L3
 *   FAIT FOI Conception-SUIVI-BILANS-v1 (gelé 02/01/2027, D12–D14), sql_303.
 *   v1.8 : ouverte depuis le suivi (?depuis=suivi&periode=…), la fiche montre
 *          la période demandée en premier, garde les filtres au retour et
 *          propose d'« Enchaîner » avec un autre joueur (D12, D13). Avant
 *          tout enregistrement, le bilan est relu : s'il a changé depuis
 *          l'ouverture, le coach choisit (D14). Correctif : les clics de la
 *          page n'étaient plus justes après un enregistrement (écouteurs
 *          posés deux fois : un niveau choisi s'effaçait aussitôt).
 * Version : v1.7 — 11 décembre 2026 — LIEN-NOMME (retour terrain de Jean, SR-F)
 *   v1.7 : le lien copié porte le nom du joueur en clair (…?t=<jeton>&joueur=
 *          Prenom-NOM, sans accents), aussi dans le message WhatsApp ;
 *          espace-joueur.js ne lit que t= (aucun effet sur l'accès, aucun
 *          SQL). Jeton gardé en mémoire et préchargé à l'affichage : la
 *          copie part sans attente réseau (certains navigateurs refusent
 *          la copie après une attente). Copie fiabilisée (API presse-
 *          papiers, sinon execCommand, sinon champ manuel signalé en rouge).
 * Version : v1.6 — 1er décembre 2026 — EVAL-JOUEUR Avenant E, lot E3
 *   FAIT FOI §13 (D51–D58), sql_289, js/criteres-eval.js v1.1,
 *   data/criteres-eval.json v1.2.
 *   v1.6 : bilans de période sur 5 niveaux ('1' = meilleur, D51/D52),
 *          libellés et couleurs du référentiel (D56) ; points à travailler
 *          ouverts d'office en 3, 4, 5, possibles en 1 ou 2 par le lien
 *          « + Ajouter un point à travailler » (D53) ; valeur V/O/R déjà
 *          enregistrée affichée « Ancienne échelle » et conservée tant
 *          qu'aucun niveau n'est choisi (D55) ; pastilles des évals match
 *          et frise des auto-évaluations sur les deux échelles.
 * Version : v1.5 — 22 novembre 2026 — EVAL-JOUEUR Avenant C, lot C3
 *   FAIT FOI §11 (D29–D45), sql_286, supabase-client v2.02,
 *   js/criteres-eval.js v1.0, data/criteres-eval.json v1.1.
 *   v1.5 : bilans de période à 6 critères (D31), libellé + rappel FFR
 *          (D30) ; un O ou un R ouvre les points « à travailler » (D39),
 *          message non bloquant dès le seuil (D34) ; « Technique au
 *          poste » : famille de postes à choisir (par défaut celle de la
 *          dernière auto-évaluation) + Buteur, masquages par catégorie
 *          (D44). Frise des auto-évaluations à 6 critères ; poste déclaré
 *          et objectifs du joueur dans la liste (D40–D42).
 * Version : v1.4 — 16 novembre 2026 — EVAL-JOUEUR Avenant B (B6, B7)
 *   v1.4 : bloc « Lien joueur & famille » : état du code perso (défini /
 *          pas encore / bloqué jusqu'à …) et bouton « Réinitialiser le
 *          code » (le lien ne change pas, sql_268). Message WhatsApp :
 *          mention du code à 4 chiffres choisi à la première ouverture.
 *          supabase-client v1.99.
 * Version : v1.3 — 16 novembre 2026 — EVAL-JOUEUR Avenant A, lot A2
 *   FAIT FOI §9 (D16–D27), sql_265 + sql_266.
 *   v1.3 : section « Comment il se voit » (D23) : frise des auto-
 *          évaluations match par critère (tendance de la saison, la plus
 *          ancienne à gauche), le mot du joueur, et ses signalements
 *          blessure / gêne / fatigue en rouge (D24–D26 ; la blessure se
 *          crée depuis la page du match ou la fiche joueur). Compteurs
 *          « auto-évaluations » et « signalements » dans la synthèse.
 *          Lecture seule ; données de lister_evals_joueur.auto_evals.
 * Version : v1.2 — 15 novembre 2026 — EVAL-JOUEUR lot L4
 *   v1.2 : espace joueur en ligne (espace-joueur.html, L4) : retrait de
 *          l'avertissement « n'envoie pas encore le lien ». Aucun autre
 *          changement.
 * Version : v1.1 — 15 novembre 2026 — EVAL-JOUEUR lot L3
 *   v1.1 : section « Évals match » reliée à eval-match.html (L3) : lien
 *          « Évaluer un match » (matchs de la catégorie du joueur) et
 *          chaque éval listée ouvre son match avec le joueur présélectionné
 *          (retour ici via depuis=joueur). Aucun autre changement.
 * Version : v1.0 — 15 novembre 2026 — EVAL-JOUEUR lot L2
 *   FAIT FOI Conception-EVAL-JOUEUR-v1 (gelé par Manu le 15/11/2026),
 *   socle SQL sql_263, supabase-client v1.95.
 *
 * OBJET
 *   Page staff ouverte depuis la fiche joueur
 *   (evaluation-joueur.html?joueur=<personne_id>[&depuis=fiche]) :
 *     1. lien personnel joueur & famille (D1) : créer, copier, envoyer
 *        par WhatsApp, régénérer (l'ancien est révoqué) ;
 *     2. 4 bilans de période (D5 : Pré-saison, P1 sept./déc., P2
 *        janv./mars, P3 avr./juin) × 5 critères fixes (D6) : feu V/O/R +
 *        observation, 1 à 2 objectifs (D7-c) ; brouillon → publié (D2),
 *        dépublier (D13), supprimer un brouillon ; réponse du joueur
 *        affichée (D3) ;
 *     3. évals match du joueur (lecture ; saisie dans eval-match.html, L3).
 *
 * DROITS
 *   La RPC reste la vérité (sql_263). Le drapeau peut_ecrire renvoyé par
 *   lister_evals_joueur ne sert qu'à masquer les commandes d'écriture.
 *
 * NOTE
 *   Le lien ouvre espace-joueur.html?t=<jeton> (lot L4).
 * ===================================================================== */
(function () {
  'use strict';

  var PERIODES = [
    { code: 'pre_saison', num: '01', titre: 'PRÉ-SAISON' },
    { code: 'p1', num: '02', titre: 'PÉRIODE 1 — SEPTEMBRE / DÉCEMBRE' },
    { code: 'p2', num: '03', titre: 'PÉRIODE 2 — JANVIER / MARS' },
    { code: 'p3', num: '04', titre: 'PÉRIODE 3 — AVRIL / JUIN' }
  ];
  // v1.5 (Avenant C, D29/D31) : les 6 critères viennent du référentiel
  // (js/criteres-eval.js), renseignés au démarrage ; repli ci-dessous.
  var CE = window.CriteresEval || null;
  var CRITERES = [
    { cle: 'tech_indiv', nom: 'Technique' }, { cle: 'physique', nom: 'Physique' },
    { cle: 'comprehension', nom: 'Lecture du jeu' }, { cle: 'etat_esprit', nom: 'Engagement & collectif' },
    { cle: 'mental', nom: 'Mental' }, { cle: 'tech_poste', nom: 'Technique au poste' }
  ];
  // v1.6 (Avenant E, D51/D56) : niveaux 1 à 5 du référentiel ; V/O/R lisibles (D55).
  function niveauxCritere() { return CE ? CE.niveaux('critere') : []; }
  function styleNiv(v, type) { return CE ? CE.styleNiveau(v, type) : ''; }
  function estAncien(v) { return v === 'V' || v === 'O' || v === 'R'; }
  function pastilleNiv(v, type, titre) {
    if (!v) return '<span class="ev-pastille ev-pastille-vide">·</span>';
    var i = CE ? CE.infoNiveau(v, type) : null;
    return '<span class="ev-pastille ev-pastille-niv" style="' + esc(styleNiv(v, type)) + '" title="'
      + esc((titre ? titre + ' — ' : '') + v + (i ? ' · ' + i.libelle : '')) + '">' + esc(v) + '</span>';
  }
  function htmlAncien(v, cible) {
    if (!estAncien(v)) return '';
    var i = CE ? CE.infoNiveau(v, 'critere') : null;
    return '<span class="ev-ancien" data-ancien="' + esc(cible) + '" data-v="' + esc(v) + '">Ancienne échelle : '
      + pastilleNiv(v, 'critere') + (i ? ' ' + esc(i.libelle) : '') + '</span>';
  }
  // L4 : page publique de l'espace joueur (jeton dans ?t=).
  var PAGE_ESPACE = 'espace-joueur.html';
  // v1.8 : règles partagées avec le tableau de suivi (js/suivi-bilans-commun.js).
  var SBC = window.SuiviBilansCommun || null;

  var etat = {
    joueurId: null,
    dossier: null,     // réponse de lister_evals_joueur
    modifies: {},      // periode -> true si saisie non enregistrée
    familles: {},      // v1.5 : periode -> famille de postes choisie (Technique au poste)
    jeton: null,       // v1.7 : jeton du lien actif, gardé en mémoire (null = à relire)
    lus: {},           // v1.8 (D14) : periode -> empreinte du bilan lu en base
    suivi: null,       // v1.8 (D12) : { f: filtres, joueurs } si l'on vient du suivi
    branche: false     // v1.8 : écouteurs de la page posés une seule fois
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
  function dateFr(iso, avecHeure) {
    if (!iso) return '';
    var d = new Date(iso);
    if (isNaN(d.getTime())) return '';
    var opts = avecHeure
      ? { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }
      : { day: '2-digit', month: '2-digit', year: 'numeric' };
    return d.toLocaleString('fr-FR', opts);
  }
  function dateCourte(iso) {
    var s = String(iso || '').slice(0, 10).split('-');
    return s.length === 3 ? s[2] + '/' + s[1] + '/' + s[0] : '';
  }
  function bilanDe(periode) {
    var b = etat.dossier && Array.isArray(etat.dossier.bilans) ? etat.dossier.bilans : [];
    for (var i = 0; i < b.length; i++) { if (b[i].periode === periode) return b[i]; }
    return null;
  }
  function peutEcrire() { return !!(etat.dossier && etat.dossier.peut_ecrire); }
  // v1.7 (LIEN-NOMME) : « Prenom-NOM » sans accents ni espaces, lisible
  // dans le lien collé. Paramètre ignoré par l'espace joueur (seul t= compte).
  function nomPourLien() {
    var j = (etat.dossier && etat.dossier.joueur) || {};
    var s = (j.prenom || '') + '-' + (j.nom || '');
    if (typeof s.normalize === 'function') s = s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    return s.replace(/[^A-Za-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  }
  function lienEspace(token) {
    var base = window.location.href.split('?')[0].split('#')[0];
    base = base.substring(0, base.lastIndexOf('/') + 1);
    var nom = nomPourLien();
    return base + PAGE_ESPACE + '?t=' + encodeURIComponent(token) + (nom ? '&joueur=' + nom : '');
  }
  // v1.7 : copie fiable — API presse-papiers, sinon copie classique.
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
  function message(zoneId, texte, ok) {
    var z = $(zoneId);
    if (!z) return;
    z.innerHTML = texte ? '<div class="' + (ok ? 'ev-ok' : 'ev-erreur') + '">' + esc(texte) + '</div>' : '';
  }

  // ------------------------------------------------------------------
  // Rendu
  // ------------------------------------------------------------------
  function rendre() {
    var d = etat.dossier;
    var j = d.joueur || {};
    var params = new URLSearchParams(window.location.search);
    var depuisFiche = params.get('depuis') === 'fiche';
    var retourHref = depuisFiche ? 'joueurs.html?fiche=' + encodeURIComponent(etat.joueurId) : 'joueurs.html';
    var retourTxt = depuisFiche ? '← Retour à la fiche joueur' : '← Joueurs';
    if (etat.suivi) { // v1.8 (D12)
      retourHref = SBC.adresseSuivi(etat.suivi.f);
      retourTxt = '← Retour au suivi des bilans';
    }
    var sousTitre = [j.categorie_code, j.annee_naissance ? 'Né(e) en ' + j.annee_naissance : null, j.club,
      d.saison && d.saison.code ? 'Saison ' + d.saison.code : null].filter(Boolean).join(' · ');

    var html = ''
      + '<a class="ev-retour" href="' + esc(retourHref) + '">' + esc(retourTxt) + '</a>'
      + '<div class="ev-head"><div>'
      + '<h1>' + esc((j.nom || '') + ' ' + (j.prenom || '')) + ' · Évaluation</h1>'
      + '<p class="ev-sub">' + esc(sousTitre) + '</p></div>'
      + '<div class="ev-actions"><button type="button" class="ev-btn ev-btn-discret" id="ev-imprimer">Imprimer</button></div>'
      + '</div>'
      + (etat.suivi ? PERIODES.filter(demandee).map(rendrePeriode).join('') + rendreSuite() : '') // v1.8 (D12)
      + rendreLien()
      + rendreSynthese()
      + PERIODES.filter(function (p) { return !demandee(p); }).map(rendrePeriode).join('')
      + rendreMatchs()
      + rendreAutoEvals();
    $('ev-page').innerHTML = html;
    brancher();
    if (d.lien && !etat.jeton) prechargerJeton(); // v1.7
  }

  // v1.8 (D12/D13) : période demandée par le suivi, puis bloc « Enchaîner ».
  function demandee(p) { return !!etat.suivi && p.code === etat.suivi.f.periode; }

  function rendreSuite() {
    if (!peutEcrire() || !etat.suivi.joueurs) return '';
    var periode = etat.suivi.f.periode;
    var q = SBC.file(etat.suivi.joueurs, etat.suivi.f, periode, etat.joueurId);
    var filtres = [etat.suivi.f.club, etat.suivi.f.niveau].filter(Boolean).join(' · ');
    var b = bilanDe(periode);
    var corps = !q.liste.length
      ? '<p>Plus aucun autre joueur à évaluer' + (filtres ? ' avec tes filtres (' + esc(filtres) + ')' : '') + '.</p>'
      : '<div class="ev-suite-ligne"><label>Joueur suivant<select id="ev-suite-choix">'
        + q.liste.map(function (j) {
          return '<option value="' + esc(j.id) + '"' + (j === q.propose ? ' selected' : '') + '>'
            + esc(j.nom + ' ' + j.prenom + ' · ' + SBC.clubDe(j) + ' · ' + SBC.NOMS_STATUT[SBC.statutDe(j, periode)]) + '</option>';
        }).join('') + '</select></label>'
        + '<button type="button" class="ev-btn ev-btn-primaire" id="ev-suite-go">Enregistrer et passer au suivant</button></div>'
        + '<p>' + q.aFaire + (q.aFaire > 1 ? ' autres joueurs' : ' autre joueur') + ' à faire'
        + (filtres ? ' (' + esc(filtres) + ')' : '') + '. '
        + (b && b.statut === 'publie' ? 'Ce bilan est publié : une modification enregistrée est visible du joueur tout de suite.'
          : 'Le bilan en cours est enregistré en brouillon.') + '</p>';
    return '<section class="ev-suite"><h2>Enchaîner</h2>' + corps + '</section>';
  }

  async function passerAuSuivant(bouton) {
    var choix = $('ev-suite-choix');
    var periode = etat.suivi.f.periode;
    if (!choix || !choix.value) return;
    var cible = choix.value; // gardé : l'enregistrement redessine la page
    bouton.disabled = true;
    // Sans saisie, rien n'est enregistré : pas de bilan vide (D13).
    if (etat.modifies[periode] && !(await agirPeriode('enregistrer', periode, bouton))) {
      bouton.disabled = false;
      var z = $('ev-msg-' + periode);
      if (z && z.scrollIntoView) z.scrollIntoView({ block: 'center' });
      return;
    }
    window.location.href = SBC.adresseFiche(cible, etat.suivi.f);
  }

  // v1.8 (D14) : empreinte de ce que le coach saisit (la réponse du joueur n'en fait pas partie).
  function empreinte(b) {
    return b ? JSON.stringify([b.id, b.statut, b.objectif_1, b.objectif_2, b.feux, b.obs, b.sous_criteres, b.redige_par]) : '';
  }
  function noterLus() {
    PERIODES.forEach(function (p) { etat.lus[p.code] = empreinte(bilanDe(p.code)); });
  }
  // true = la voie est libre ; sinon un message (et un choix) est affiché.
  async function verifierAvantEnregistrement(periode, action) {
    var r = await SupabaseHub.listEvalsJoueur(etat.joueurId, etat.dossier.saison ? etat.dossier.saison.id : null);
    if (!r.ok || !r.data) { message('ev-msg-' + periode, 'Rien n’est enregistré : ' + (r.error || 'connexion impossible') + '. Réessaie.'); return false; }
    var actuel = (r.data.bilans || []).filter(function (x) { return x.periode === periode; })[0] || null;
    if (empreinte(actuel) === etat.lus[periode]) return true;
    etat.conflit = { periode: periode, actuel: actuel, action: action };
    var texte = actuel
      ? 'Ce bilan a été modifié' + (actuel.redige_par_nom ? ' par ' + actuel.redige_par_nom : '')
        + (actuel.updated_at ? ' (' + dateFr(actuel.updated_at, true) + ')' : '') + ' depuis que tu as ouvert la fiche. Ta saisie n’est pas encore enregistrée.'
      : 'Ce bilan a été supprimé depuis que tu as ouvert la fiche. Ta saisie n’est pas encore enregistrée.';
    $('ev-msg-' + periode).innerHTML = '<div class="ev-erreur ev-conflit">' + esc(texte)
      + '<div class="ev-actions"><button type="button" class="ev-btn" data-conflit="voir">Voir ' + (actuel ? 'sa version' : 'la fiche à jour') + ' (ma saisie est perdue)</button>'
      + '<button type="button" class="ev-btn ev-btn-danger" data-conflit="remplacer">Remplacer par ma saisie</button></div></div>';
    return false;
  }
  function trancherConflit(choix, bouton) {
    var c = etat.conflit;
    if (!c) return;
    etat.conflit = null;
    etat.lus[c.periode] = empreinte(c.actuel);
    if (choix === 'remplacer') { etat.modifies[c.periode] = true; agirPeriode(c.action, c.periode, bouton); return; }
    etat.dossier.bilans = (etat.dossier.bilans || []).filter(function (x) { return x.periode !== c.periode; });
    if (c.actuel) remplacerBilan(c.actuel);
    delete etat.modifies[c.periode];
    delete etat.familles[c.periode];
    rendre();
  }

  function rendreLien() {
    if (!peutEcrire()) return '';
    var l = etat.dossier.lien;
    var etatTxt = l
      ? 'Lien actif depuis le ' + dateFr(l.date_creation) + ' · '
        + (l.derniere_consultation ? 'dernière consultation le ' + dateFr(l.derniere_consultation, true) : 'jamais consulté')
      : 'Aucun lien créé pour ce joueur.';
    // v1.4 (B7) : état du code perso.
    var codeTxt = !l ? ''
      : (l.code_bloque_jusqua ? 'Code perso : bloqué jusqu’à ' + dateFr(l.code_bloque_jusqua, true) + ' (trop d’essais)'
        : (l.code_defini ? 'Code perso : défini' : 'Code perso : pas encore choisi (il le choisira à la première ouverture)'));
    var boutons = l
      ? '<button type="button" class="ev-btn ev-btn-primaire" id="ev-lien-copier">Copier le lien</button>'
        + '<button type="button" class="ev-btn" id="ev-lien-whatsapp">Envoyer par WhatsApp</button>'
        + (l.code_defini ? '<button type="button" class="ev-btn ev-btn-discret" id="ev-code-reinit">Réinitialiser le code</button>' : '')
        + '<button type="button" class="ev-btn ev-btn-discret" id="ev-lien-regenerer">Régénérer</button>'
      : '<button type="button" class="ev-btn ev-btn-primaire" id="ev-lien-creer">Créer le lien</button>';
    return '<section class="ev-bloc" id="ev-bloc-lien"><div class="ev-bloc-corps">'
      + '<div class="ev-lien"><div>'
      + '<div class="ev-lien-titre">Lien joueur &amp; famille</div>'
      + '<div class="ev-lien-etat">' + esc(etatTxt) + '</div>'
      + (codeTxt ? '<div class="ev-lien-etat">' + esc(codeTxt) + '</div>' : '')
      + '<div class="ev-note">Le joueur et sa famille ne voient que les évaluations publiées.</div>'
      + '</div><div class="ev-actions">' + boutons + '</div></div>'
      + '<div id="ev-lien-msg" aria-live="polite"></div>'
      + '</div></section>';
  }

  function rendreSynthese() {
    var bilans = etat.dossier.bilans || [];
    var nbCriteres = 0, nbPublies = 0, nbReponses = 0;
    bilans.forEach(function (b) {
      CRITERES.forEach(function (c) { if (b.feux && b.feux[c.cle]) nbCriteres++; });
      if (b.statut === 'publie') nbPublies++;
      if (b.reponse_joueur) nbReponses++;
    });
    (etat.dossier.matchs || []).forEach(function (m) { if (m.reponse_joueur) nbReponses++; });
    var autos = etat.dossier.auto_evals || [];
    var nbSignal = autos.filter(function (a) { return a.gene && a.gene.signalee; }).length;
    var total = PERIODES.length * CRITERES.length;
    return '<section class="ev-bloc"><div class="ev-bloc-corps ev-lien">'
      + '<div class="ev-kpis">'
      + '<div><div class="ev-kpi-v">' + nbCriteres + ' / ' + total + '</div><div class="ev-kpi-l">critères évalués</div></div>'
      + '<div><div class="ev-kpi-v">' + nbPublies + '</div><div class="ev-kpi-l">bilan' + (nbPublies > 1 ? 's' : '') + ' publié' + (nbPublies > 1 ? 's' : '') + '</div></div>'
      + '<div><div class="ev-kpi-v">' + nbReponses + '</div><div class="ev-kpi-l">réponse' + (nbReponses > 1 ? 's' : '') + ' du joueur</div></div>'
      + '<div><div class="ev-kpi-v">' + autos.length + '</div><div class="ev-kpi-l">auto-évaluation' + (autos.length > 1 ? 's' : '') + ' match</div></div>'
      + (nbSignal ? '<div><div class="ev-kpi-v" style="color:#a52f2f">⚠ ' + nbSignal + '</div><div class="ev-kpi-l">signalement'
        + (nbSignal > 1 ? 's' : '') + ' santé</div></div>' : '')
      + '</div>'
      + '<p class="ev-legende">' + niveauxCritere().map(function (n) { return '<strong>' + esc(n.code) + '</strong> ' + esc(n.libelle.toLowerCase()); }).join(' · ')
      + ' (1 = meilleur niveau). '
      + 'Le joueur ne voit que ce qui est <strong>publié</strong>.</p>'
      + '</div></section>';
  }

  // ------------------------------------------------------------------
  // v1.5 (Avenant C) — points « à travailler » sous un O ou un R
  // ------------------------------------------------------------------
  function categorieCode() { return etat.dossier && etat.dossier.joueur ? etat.dossier.joueur.categorie_code || null : null; }
  function familleParDefaut() {
    var a = (etat.dossier && etat.dossier.auto_evals) || [];
    for (var i = 0; i < a.length; i++) { if (a[i].poste_famille) return a[i].poste_famille; }
    return null;
  }
  function familleDe(periode, coches) {
    if (Object.prototype.hasOwnProperty.call(etat.familles, periode)) return etat.familles[periode];
    // Bilan déjà saisi : la famille se déduit du préfixe des codes enregistrés.
    if (CE && coches && coches.length) {
      var fams = CE.familles();
      for (var i = 0; i < fams.length; i++) {
        var l = CE.sousCriteres('tech_poste', { famille: fams[i].code });
        if (l.some(function (x) { return x.code !== 'buteur' && coches.indexOf(x.code) >= 0; })) return fams[i].code;
      }
    }
    return familleParDefaut();
  }
  function htmlAlerte(n) {
    var seuil = CE ? CE.seuil() : 3;
    return n >= seuil ? '<div class="ev-sc-alerte" role="status">' + esc(CE ? CE.messageAlerte('coach', n) : '') + '</div>' : '';
  }
  function htmlCases(periode, cle, coches, dis) {
    var opts = { categorie: categorieCode(), famille: cle === 'tech_poste' ? familleDe(periode, coches) : null };
    var l = CE ? CE.sousCriteres(cle, opts) : [];
    if (!l.length) return '<p class="ev-note" style="margin:0">Pas de point à cocher pour ce critère.</p>';
    return '<div class="ev-sc-cases">' + l.map(function (x) {
      return '<label class="ev-sc-case"><input type="checkbox" data-periode="' + periode + '" data-sc="' + cle + '" value="' + esc(x.code) + '"'
        + (coches.indexOf(x.code) >= 0 ? ' checked' : '') + dis + '><span>' + esc(x.libelle) + '</span></label>';
    }).join('') + '</div>';
  }
  // v1.6 (D53) : ouvert d'office en 3, 4, 5 (et O, R) ; en 1 ou 2, ouvert
  // s'il y a déjà des cases cochées, sinon lien « + Ajouter un point ».
  function htmlBlocSous(periode, cle, feu, coches, dis) {
    if (cle === 'tech_poste' && CE && CE.sansSousCriteresPoste(categorieCode())) return '';
    var auto = CE ? CE.ouvreTravail(feu) : false;
    var possible = CE ? CE.travailPossible(feu) : false;
    var ouvert = auto || (possible && coches.length > 0);
    var id = periode + ':' + cle;
    var famille = '';
    if (cle === 'tech_poste') {
      var fam = familleDe(periode, coches);
      famille = '<label class="ev-sc-famille">Famille de postes <select data-periode="' + periode + '" data-famille="1"' + dis + '>'
        + '<option value="">Choisir…</option>' + (CE ? CE.familles() : []).map(function (f) {
          return '<option value="' + esc(f.code) + '"' + (f.code === fam ? ' selected' : '') + '>' + esc(f.nom) + '</option>';
        }).join('') + '</select></label>';
    }
    return '<button type="button" class="ev-sc-lien" data-periode="' + periode + '" data-ouvrir-sc="' + cle + '"'
      + (possible && !ouvert ? '' : ' hidden') + dis + '>+ Ajouter un point à travailler</button>'
      + '<div class="ev-sc" data-bloc-sc="' + id + '"' + (ouvert ? '' : ' hidden') + '>'
      + '<div class="ev-sc-tete"><span class="ev-sc-titre" data-titre-sc="1">' + (auto ? 'À travailler' : 'Un point à travailler quand même')
      + ' <span class="ev-note">(facultatif)</span></span>'
      + '<button type="button" class="ev-sc-replier" data-periode="' + periode + '" data-replier-sc="' + cle + '"'
      + (ouvert && !auto ? '' : ' hidden') + dis + '>Replier</button></div>' + famille
      + '<div data-liste-sc="' + periode + ':' + cle + '">' + htmlCases(periode, cle, coches, dis) + '</div>'
      + '<div data-alerte-sc="' + periode + ':' + cle + '">' + htmlAlerte(coches.length) + '</div></div>';
  }
  // v1.6 (D55) : niveau choisi, sinon l'ancienne valeur V/O/R encore affichée.
  function valeurDe(sec, periode, cle) {
    var actif = sec.querySelector('.ev-feu[data-critere="' + cle + '"][aria-pressed="true"]');
    if (actif) return actif.getAttribute('data-feu');
    var anc = sec.querySelector('[data-ancien="' + periode + ':' + cle + '"]');
    return anc && !anc.hidden ? anc.getAttribute('data-v') : null;
  }
  // v1.6 (D53) : force true = ouvrir (lien), false = replier, undefined = selon l'état.
  function majBlocSous(periode, cle, force) {
    var sec = $('ev-periode-' + periode);
    if (!sec) return;
    var feu = valeurDe(sec, periode, cle);
    var bloc = sec.querySelector('[data-bloc-sc="' + periode + ':' + cle + '"]');
    if (!bloc) return;
    var auto = CE ? CE.ouvreTravail(feu) : false;
    var possible = CE ? CE.travailPossible(feu) : false;
    if (force === false) {
      Array.prototype.forEach.call(bloc.querySelectorAll('input[data-sc]'), function (x) { x.checked = false; });
    }
    if (force === true) bloc.setAttribute('data-force', '1');
    if (force === false || !possible) bloc.removeAttribute('data-force');
    var nb = bloc.querySelectorAll('input[data-sc]:checked').length;
    var ouvert = auto || (possible && (nb > 0 || bloc.getAttribute('data-force') === '1'));
    bloc.hidden = !ouvert;
    if (!ouvert) {
      Array.prototype.forEach.call(bloc.querySelectorAll('input[data-sc]'), function (x) { x.checked = false; });
    }
    majAlerte(periode, cle);
    var lien = sec.querySelector('[data-ouvrir-sc="' + cle + '"]');
    if (lien) lien.hidden = !(possible && !ouvert);
    var rep = bloc.querySelector('[data-replier-sc]');
    if (rep) rep.hidden = !(ouvert && !auto);
    var titre = bloc.querySelector('[data-titre-sc]');
    if (titre) titre.firstChild.nodeValue = auto ? 'À travailler ' : 'Un point à travailler quand même ';
  }
  function majAlerte(periode, cle) {
    var sec = $('ev-periode-' + periode);
    var z = sec ? sec.querySelector('[data-alerte-sc="' + periode + ':' + cle + '"]') : null;
    if (!z) return;
    z.innerHTML = htmlAlerte(sec.querySelectorAll('input[data-sc="' + cle + '"]:checked').length);
  }
  function changerFamille(select) {
    var periode = select.getAttribute('data-periode');
    etat.familles[periode] = select.value || null;
    var sec = $('ev-periode-' + periode);
    var z = sec ? sec.querySelector('[data-liste-sc="' + periode + ':tech_poste"]') : null;
    if (z) z.innerHTML = htmlCases(periode, 'tech_poste', [], peutEcrire() ? '' : ' disabled');
    majAlerte(periode, 'tech_poste');
  }

  function rendrePeriode(p) {
    var b = bilanDe(p.code);
    var ecrire = peutEcrire();
    var badge = !b
      ? '<span class="ev-badge ev-badge-vide">Non commencé</span>'
      : (b.statut === 'publie'
        ? '<span class="ev-badge ev-badge-publie">Publié le ' + esc(dateFr(b.publie_le)) + '</span>'
        : '<span class="ev-badge ev-badge-brouillon">Brouillon · invisible pour le joueur</span>');
    var dis = ecrire ? '' : ' disabled';

    var objectifs = '<div class="ev-objectifs">'
      + [1, 2].map(function (n) {
        var v = b ? b['objectif_' + n] : '';
        return '<label class="ev-champ">Objectif ' + n + (n === 2 ? ' <span class="ev-note">(facultatif)</span>' : '')
          + '<input type="text" maxlength="200" data-periode="' + p.code + '" data-objectif="' + n + '" value="' + esc(v || '') + '"' + dis + '></label>';
      }).join('')
      + '</div>';

    var criteres = CRITERES.map(function (c) {
      var feu = b && b.feux ? b.feux[c.cle] : null;
      var obs = b && b.obs ? b.obs[c.cle] : '';
      var boutons = niveauxCritere().map(function (n) {
        return '<button type="button" class="ev-feu ev-niv" style="' + esc(styleNiv(n.code, 'critere')) + '" title="' + esc(n.code + ' · ' + n.libelle) + '"'
          + ' aria-pressed="' + (feu === n.code ? 'true' : 'false') + '"'
          + ' data-periode="' + p.code + '" data-critere="' + c.cle + '" data-feu="' + esc(n.code) + '"' + dis + '>' + esc(n.code) + '</button>';
      }).join('');
      var coches = b && b.sous_criteres && Array.isArray(b.sous_criteres[c.cle]) ? b.sous_criteres[c.cle] : [];
      return '<div class="ev-critere-bloc"><div class="ev-critere">'
        + '<span class="ev-critere-nom">' + esc(c.nom) + (c.ffr ? '<span class="ev-ffr">' + esc(c.ffr) + '</span>' : '') + '</span>'
        + '<div class="ev-feux-zone"><div class="ev-feux" role="group" aria-label="' + esc('Niveau — ' + c.nom) + '">' + boutons + '</div>'
        + htmlAncien(feu, p.code + ':' + c.cle) + '</div>'
        + '<textarea class="ev-obs" rows="2" aria-label="' + esc('Observation — ' + c.nom) + '"'
        + ' data-periode="' + p.code + '" data-obs="' + c.cle + '"' + dis
        + ' placeholder="Observation (visible du joueur et de sa famille une fois publiée)">' + esc(obs || '') + '</textarea>'
        + '</div>' + htmlBlocSous(p.code, c.cle, feu, coches, dis) + '</div>';
    }).join('');

    var reponse = b && b.reponse_joueur
      ? '<div class="ev-reponse"><div class="ev-reponse-titre">Réponse du joueur'
        + (b.reponse_le ? ' · ' + esc(dateFr(b.reponse_le, true)) : '') + '</div><p>' + esc(b.reponse_joueur) + '</p></div>'
      : '';

    var info = b
      ? (b.redige_par_nom ? 'Rédigé par ' + b.redige_par_nom : '')
        + (b.updated_at ? (b.redige_par_nom ? ' · ' : '') + 'modifié le ' + dateFr(b.updated_at, true) : '')
      : 'Rien d’enregistré pour cette période.';
    var pied = '';
    if (ecrire) {
      var actions = '<button type="button" class="ev-btn" data-action="enregistrer" data-periode="' + p.code + '">Enregistrer</button>';
      if (b && b.statut === 'publie') {
        actions = '<button type="button" class="ev-btn ev-btn-discret" data-action="depublier" data-periode="' + p.code + '">Dépublier</button>'
          + '<button type="button" class="ev-btn ev-btn-primaire" data-action="enregistrer" data-periode="' + p.code + '">Enregistrer</button>';
      } else {
        if (b) actions = '<button type="button" class="ev-btn ev-btn-danger" data-action="supprimer" data-periode="' + p.code + '">Supprimer le brouillon</button>' + actions;
        actions += '<button type="button" class="ev-btn ev-btn-primaire" data-action="publier" data-periode="' + p.code + '">Publier au joueur</button>';
      }
      pied = '<div class="ev-pied"><span class="ev-pied-info" id="ev-info-' + p.code + '">' + esc(info) + '</span>'
        + '<div class="ev-actions">' + actions + '</div></div>';
    } else if (b) {
      pied = '<div class="ev-pied"><span class="ev-pied-info">' + esc(info) + '</span></div>';
    }

    return '<section class="ev-bloc" id="ev-periode-' + p.code + '">'
      + '<div class="ev-periode-tete"><h2><span class="ev-num">' + p.num + '</span>' + esc(p.titre) + '</h2>' + badge + '</div>'
      + '<div class="ev-bloc-corps">' + objectifs + criteres + reponse
      + '<div id="ev-msg-' + p.code + '" aria-live="polite"></div></div>'
      + pied + '</section>';
  }

  function rendreMatchs() {
    var ms = etat.dossier.matchs || [];
    var j = etat.dossier.joueur || {};
    var suffixe = '&depuis=joueur&joueur=' + encodeURIComponent(etat.joueurId);
    var corps;
    if (ms.length === 0) {
      corps = '<p class="ev-note">Aucune éval match pour ce joueur cette saison.</p>';
    } else {
      corps = '<ul class="ev-matchs">' + ms.map(function (m) {
        var x = m.match || {};
        var titre = x.adversaire ? 'vs ' + x.adversaire : (x.libelle || 'Match');
        var pastille = pastilleNiv(m.feu, 'match');
        var statut = m.statut === 'publie'
          ? '<span class="ev-badge ev-badge-publie">Publiée</span>'
          : '<span class="ev-badge ev-badge-brouillon">Brouillon</span>';
        return '<li>' + pastille
          + '<div class="ev-match-texte"><a style="color:inherit" href="eval-match.html?evenement='
          + encodeURIComponent(m.evenement_id) + suffixe + '"><strong>' + esc(titre) + '</strong></a>'
          + '<div class="ev-match-meta">' + esc(dateCourte(x.date))
          + (m.point_fort ? ' · Point fort : ' + esc(m.point_fort) : '') + '</div>'
          + (m.reponse_joueur ? '<div class="ev-match-meta">Réponse du joueur : ' + esc(m.reponse_joueur) + '</div>' : '')
          + '</div>'
          + (x.niveau ? '<span class="ev-niveau">' + esc(x.niveau) + '</span>' : '')
          + statut + '</li>';
      }).join('') + '</ul>';
    }
    var lienEvaluer = j.categorie_id
      ? '<a class="ev-btn" style="display:inline-flex;align-items:center;text-decoration:none" href="eval-match.html?categorie='
        + encodeURIComponent(j.categorie_id) + suffixe + '">Évaluer un match →</a>'
      : '';
    return '<section class="ev-bloc"><div class="ev-bloc-corps">'
      + '<div class="ev-lien" style="margin-bottom:.4rem"><h2 class="ev-titre-section" style="margin:0">Évals match</h2>'
      + '<div class="ev-actions">' + lienEvaluer + '</div></div>' + corps + '</div></section>';
  }

  // ------------------------------------------------------------------
  // v1.3 (Avenant A, D23–D26) — auto-évaluations du joueur
  // ------------------------------------------------------------------
  function titreAuto(a) {
    var x = a.match || {};
    return (x.adversaire ? 'vs ' + x.adversaire : (x.libelle || 'Match')) + (x.date ? ' · ' + dateCourte(x.date) : '');
  }

  function rendreAutoEvals() {
    var autos = (etat.dossier.auto_evals || []).slice();
    var corps;
    if (autos.length === 0) {
      corps = '<p class="ev-note">Aucune auto-évaluation match cette saison.</p>';
    } else {
      // Frise : du plus ancien au plus récent (la RPC renvoie le plus récent d'abord).
      var chrono = autos.slice().reverse();
      var frise = CRITERES.map(function (c) {
        var points = chrono.map(function (a) {
          var f = a.feux ? a.feux[c.cle] : null;
          return pastilleNiv(f, 'critere', titreAuto(a));
        }).join('');
        return '<div class="ev-critere" style="grid-template-columns:minmax(170px,230px) minmax(0,1fr)">'
          + '<span class="ev-critere-nom">' + esc(c.nom) + '</span>'
          + '<div style="display:flex;flex-wrap:wrap;gap:.3rem">' + points + '</div></div>';
      }).join('');
      var liste = '<ul class="ev-matchs" style="margin-top:.8rem">' + autos.map(function (a) {
        var g = a.gene || {};
        return '<li style="display:block">'
          + '<div class="ev-match-texte"><strong>' + esc(titreAuto(a)) + '</strong>'
          + '<span class="ev-match-meta"> · envoyée le ' + esc(dateFr(a.envoye_le)) + '</span></div>'
          + (a.poste_famille && CE ? '<div class="ev-match-meta">Poste déclaré : ' + esc(CE.libelleFamille(a.poste_famille) || a.poste_famille) + '</div>' : '')
          + (a.commentaire ? '<div class="ev-match-meta">Son mot : ' + esc(a.commentaire) + '</div>' : '')
          + (Array.isArray(a.objectifs) && a.objectifs.length ? '<div class="ev-match-meta">Ses objectifs pour le match suivant : '
            + esc(a.objectifs.join(' · ')) + '</div>' : '')
          + (g.signalee ? '<div style="margin-top:.35rem;background:#fdecea;border:1px solid #c73e3e;border-radius:8px;padding:.45rem .65rem;'
            + 'color:#5c120d;font-size:.88rem"><strong>⚠ Blessure, gêne ou fatigue signalée :</strong> ' + esc(g.detail || '') + '</div>' : '')
          + '</li>';
      }).join('') + '</ul>';
      corps = '<p class="ev-note" style="margin:0 0 .4rem">Comment le joueur s’est vu, match après match (le plus ancien à gauche).</p>'
        + frise + liste;
    }
    return '<section class="ev-bloc"><div class="ev-bloc-corps">'
      + '<h2 class="ev-titre-section">Comment il se voit · auto-évaluations</h2>' + corps
      + '<p class="ev-note" style="margin:.6rem 0 0">Les signalements santé ne sont visibles que du joueur et des encadrants de la catégorie.</p>'
      + '</div></section>';
  }

  // ------------------------------------------------------------------
  // Interactions
  // ------------------------------------------------------------------
  function brancher() {
    var imp = $('ev-imprimer');
    if (imp) imp.addEventListener('click', function () { window.print(); });

    // v1.8 : #ev-page survit à rendre() ; ses écouteurs ne se posent qu'une fois.
    if (etat.branche) return;
    etat.branche = true;
    var page = $('ev-page');
    page.addEventListener('click', function (ev) {
      var cible = ev.target.closest('button');
      if (!cible || cible.disabled) return;
      if (cible.id === 'ev-suite-go') { passerAuSuivant(cible); return; }
      if (cible.getAttribute('data-conflit')) { trancherConflit(cible.getAttribute('data-conflit'), cible); return; }
      if (cible.classList.contains('ev-feu')) { basculerFeu(cible); return; }
      // v1.6 (D53) : points à travailler en 1 ou 2 (ouvrir / replier).
      var osc = cible.getAttribute('data-ouvrir-sc');
      if (osc) { majBlocSous(cible.getAttribute('data-periode'), osc, true); return; }
      var rsc = cible.getAttribute('data-replier-sc');
      if (rsc) { majBlocSous(cible.getAttribute('data-periode'), rsc, false); marquerModifie(cible.getAttribute('data-periode')); return; }
      var action = cible.getAttribute('data-action');
      if (action) { agirPeriode(action, cible.getAttribute('data-periode'), cible); return; }
      if (cible.id === 'ev-lien-creer') { genererLien(false); return; }
      if (cible.id === 'ev-lien-regenerer') { genererLien(true); return; }
      if (cible.id === 'ev-lien-copier') { copierLien(); return; }
      if (cible.id === 'ev-lien-whatsapp') { envoyerWhatsApp(); return; }
      if (cible.id === 'ev-code-reinit') { reinitialiserCode(); return; }
    });
    page.addEventListener('input', function (ev) {
      var p = ev.target && ev.target.getAttribute('data-periode');
      if (p) marquerModifie(p);
    });
    // v1.5 : cases « à travailler » et famille de postes.
    page.addEventListener('change', function (ev) {
      var t = ev.target;
      var p = t && t.getAttribute && t.getAttribute('data-periode');
      if (!p) return;
      if (t.getAttribute('data-sc')) majAlerte(p, t.getAttribute('data-sc'));
      else if (t.getAttribute('data-famille')) changerFamille(t);
      marquerModifie(p);
    });
  }

  function marquerModifie(periode) {
    etat.modifies[periode] = true;
    var info = $('ev-info-' + periode);
    if (info) info.textContent = 'Modifications non enregistrées';
  }

  function basculerFeu(btn) {
    var periode = btn.getAttribute('data-periode');
    var groupe = btn.parentNode.querySelectorAll('.ev-feu');
    var dejaActif = btn.getAttribute('aria-pressed') === 'true';
    Array.prototype.forEach.call(groupe, function (b) { b.setAttribute('aria-pressed', 'false'); });
    if (!dejaActif) btn.setAttribute('aria-pressed', 'true'); // re-clic = effacer le niveau
    var cle = btn.getAttribute('data-critere');
    if (cle) {
      // v1.6 (D55) : choisir (ou effacer) un niveau remplace l'ancienne valeur.
      var anc = $('ev-periode-' + periode).querySelector('[data-ancien="' + periode + ':' + cle + '"]');
      if (anc) anc.hidden = true;
      majBlocSous(periode, cle);
    }
    marquerModifie(periode);
  }

  function lireFormulaire(periode) {
    var sec = $('ev-periode-' + periode);
    var b = { personne_id: etat.joueurId, periode: periode, feux: {}, obs: {}, sous_criteres: {},
      saison_id: etat.dossier.saison ? etat.dossier.saison.id : null };
    [1, 2].forEach(function (n) {
      var el = sec.querySelector('input[data-objectif="' + n + '"]');
      b['objectif_' + n] = el ? el.value.trim() : '';
    });
    CRITERES.forEach(function (c) {
      b.feux[c.cle] = valeurDe(sec, periode, c.cle); // v1.6 (D55)
      var obs = sec.querySelector('textarea[data-obs="' + c.cle + '"]');
      b.obs[c.cle] = obs ? obs.value.trim() : '';
      // v1.6 (D53) : points à travailler sous tout critère noté (1..5, O, R), bloc ouvert.
      var bloc = sec.querySelector('[data-bloc-sc="' + periode + ':' + c.cle + '"]');
      if (CE && CE.travailPossible(b.feux[c.cle]) && bloc && !bloc.hidden) {
        var codes = Array.prototype.map.call(sec.querySelectorAll('input[data-sc="' + c.cle + '"]:checked'), function (x) { return x.value; });
        if (codes.length) b.sous_criteres[c.cle] = codes;
      }
    });
    return b;
  }

  // v1.8 : renvoie true quand « enregistrer » a abouti (enchaînement, D13).
  async function agirPeriode(action, periode, bouton) {
    var zone = 'ev-msg-' + periode;
    message(zone, '');
    var boutons = $('ev-periode-' + periode).querySelectorAll('.ev-pied button');
    Array.prototype.forEach.call(boutons, function (b) { b.disabled = true; });
    try {
      if (action === 'enregistrer' || action === 'publier') {
        // Publier enregistre d'abord la saisie en cours.
        if (action === 'enregistrer' || etat.modifies[periode] || !bilanDe(periode)) {
          if (!(await verifierAvantEnregistrement(periode, action))) return false; // v1.8 (D14)
          var r = await SupabaseHub.saveEvalBilan(lireFormulaire(periode));
          if (!r.ok) { message(zone, r.error); return false; }
          delete etat.modifies[periode];
          remplacerBilan(r.data);
          etat.lus[periode] = empreinte(bilanDe(periode));
        }
        if (action === 'publier') {
          var b = bilanDe(periode);
          if (!window.confirm('Publier ce bilan ? Le joueur et sa famille pourront le lire.')) { rendre(); return; }
          var rp = await SupabaseHub.statutEvalBilan(b.id, 'publier');
          if (!rp.ok) { rendre(); message(zone, rp.error); return; }
          remplacerBilan(rp.data);
          etat.lus[periode] = empreinte(bilanDe(periode));
        }
        rendre();
        message(zone, action === 'publier' ? 'Bilan publié.' : 'Enregistré.', true);
        return true;
      } else if (action === 'depublier') {
        if (etat.modifies[periode]) {
          message(zone, 'Enregistre d’abord tes modifications.');
          return;
        }
        if (!window.confirm('Dépublier ce bilan ? Il ne sera plus visible du joueur.')) return;
        var rd = await SupabaseHub.statutEvalBilan(bilanDe(periode).id, 'depublier');
        if (!rd.ok) { message(zone, rd.error); return; }
        remplacerBilan(rd.data);
        etat.lus[periode] = empreinte(bilanDe(periode));
        rendre();
        message('ev-msg-' + periode, 'Bilan repassé en brouillon.', true);
      } else if (action === 'supprimer') {
        if (!window.confirm('Supprimer ce brouillon ? Cette action est définitive.')) return;
        var rs = await SupabaseHub.statutEvalBilan(bilanDe(periode).id, 'supprimer');
        if (!rs.ok) { message(zone, rs.error); return; }
        etat.dossier.bilans = (etat.dossier.bilans || []).filter(function (x) { return x.periode !== periode; });
        delete etat.modifies[periode];
        etat.lus[periode] = '';
        rendre();
        message('ev-msg-' + periode, 'Brouillon supprimé.', true);
      }
    } finally {
      var sec = $('ev-periode-' + periode);
      if (sec && sec.contains(bouton)) {
        Array.prototype.forEach.call(sec.querySelectorAll('.ev-pied button'), function (b) { b.disabled = false; });
      }
    }
  }

  function remplacerBilan(nouveau) {
    if (!nouveau || !nouveau.periode) return;
    var liste = (etat.dossier.bilans || []).filter(function (x) { return x.periode !== nouveau.periode; });
    liste.push(nouveau);
    etat.dossier.bilans = liste;
  }

  // ------------------------------------------------------------------
  // Lien personnel (D1)
  // ------------------------------------------------------------------
  async function genererLien(regenerer) {
    if (regenerer && !window.confirm('Régénérer le lien ? L’ancien lien ne fonctionnera plus : il faudra renvoyer le nouveau au joueur.')) return;
    message('ev-lien-msg', '');
    var r = await SupabaseHub.genererLienEspaceJoueur(etat.joueurId);
    if (!r.ok) { message('ev-lien-msg', r.error); return; }
    etat.jeton = null; // v1.7 : nouveau jeton, à relire
    etat.dossier.lien = { actif: true, date_creation: r.data.date_creation, derniere_consultation: null,
      code_defini: false, code_bloque_jusqua: null };
    rendre();
    message('ev-lien-msg', regenerer ? 'Nouveau lien créé. L’ancien ne fonctionne plus.' : 'Lien créé.', true);
  }

  async function lireJeton() {
    if (etat.jeton) return etat.jeton; // v1.7
    var r = await SupabaseHub.getLienEspaceJoueur(etat.joueurId);
    if (!r.ok) { message('ev-lien-msg', r.error); return null; }
    if (!r.data || !r.data.token) { message('ev-lien-msg', 'Aucun lien actif.'); return null; }
    etat.jeton = r.data.token;
    return etat.jeton;
  }
  // v1.7 : lecture silencieuse du jeton dès l'affichage (erreurs ignorées,
  // lireJeton les affichera au clic si besoin).
  async function prechargerJeton() {
    try {
      var r = await SupabaseHub.getLienEspaceJoueur(etat.joueurId);
      if (r.ok && r.data && r.data.token && !etat.jeton) etat.jeton = r.data.token;
    } catch (_) { /* rien */ }
  }

  async function copierLien() {
    message('ev-lien-msg', '');
    var jeton = await lireJeton();
    if (!jeton) return;
    var url = lienEspace(jeton);
    var j = etat.dossier.joueur || {};
    var qui = ((j.prenom || '') + ' ' + (j.nom || '')).trim();
    if (await copierTexte(url)) {
      message('ev-lien-msg', 'Lien de ' + qui + ' copié (son nom figure à la fin du lien).', true);
    } else {
      // Repli : afficher le lien à copier à la main.
      var z = $('ev-lien-msg');
      z.innerHTML = '<div class="ev-erreur">Copie automatique impossible : le presse-papiers contient peut-être encore le lien d’un autre joueur. Lien de '
        + esc(qui) + ' à copier à la main :</div>'
        + '<input type="text" readonly class="ev-obs" id="ev-lien-brut" value="' + esc(url) + '">';
      var champ = $('ev-lien-brut');
      if (champ) { champ.focus(); champ.select(); }
    }
  }

  async function envoyerWhatsApp() {
    message('ev-lien-msg', '');
    var jeton = await lireJeton();
    if (!jeton) return;
    var j = etat.dossier.joueur || {};
    var texte = 'Bonjour ' + (j.prenom || '') + ', voici ton espace joueur MOM pour suivre tes évaluations : '
      + lienEspace(jeton) + ' (lien personnel, à garder pour toi et ta famille ; à la première ouverture, '
      + 'tu choisiras un code à 4 chiffres).';
    window.open('https://wa.me/?text=' + encodeURIComponent(texte), '_blank', 'noopener');
  }

  // v1.4 (Avenant B, B6) : code oublié → nouveau code à la prochaine ouverture, même lien.
  async function reinitialiserCode() {
    if (!window.confirm('Réinitialiser le code perso ? Le lien reste le même ; le joueur choisira un nouveau code à la prochaine ouverture.')) return;
    message('ev-lien-msg', '');
    var r = await SupabaseHub.reinitialiserCodeEspace(etat.joueurId);
    if (!r.ok) { message('ev-lien-msg', r.error); return; }
    etat.dossier.lien.code_defini = false;
    etat.dossier.lien.code_bloque_jusqua = null;
    rendre();
    message('ev-lien-msg', 'Code réinitialisé. Le joueur en choisira un nouveau à sa prochaine ouverture.', true);
  }

  // ------------------------------------------------------------------
  // Démarrage
  // ------------------------------------------------------------------
  async function demarrer() {
    var params = new URLSearchParams(window.location.search);
    etat.joueurId = params.get('joueur');
    var page = $('ev-page');
    if (!etat.joueurId) {
      page.innerHTML = '<section class="ev-bloc"><div class="ev-bloc-corps"><p class="ev-erreur">Aucun joueur indiqué. '
        + 'Ouvre cette page depuis la fiche d’un joueur.</p><a class="ev-retour" href="joueurs.html">← Joueurs</a></div></section>';
      return;
    }
    if (!window.SupabaseHub || typeof SupabaseHub.listEvalsJoueur !== 'function') {
      page.innerHTML = '<section class="ev-bloc"><div class="ev-bloc-corps"><p class="ev-erreur">Client Supabase indisponible (version trop ancienne ?).</p></div></section>';
      return;
    }
    // v1.5 : référentiel des critères (repli sur les 6 libellés s'il manque).
    if (CE) { await CE.charger(); CRITERES = CE.criteres(); }
    var r = await SupabaseHub.listEvalsJoueur(etat.joueurId);
    if (!r.ok || !r.data) {
      page.innerHTML = '<section class="ev-bloc"><div class="ev-bloc-corps"><p class="ev-erreur">'
        + esc(r.error && /Droit insuffisant/.test(r.error)
          ? 'Tu n’as pas accès aux évaluations de ce joueur.'
          : 'Chargement impossible : ' + (r.error || 'erreur inconnue'))
        + '</p><a class="ev-retour" href="joueurs.html">← Joueurs</a></div></section>';
      return;
    }
    etat.dossier = r.data;
    noterLus(); // v1.8 (D14)
    // v1.8 (D12) : ouverture depuis le suivi. Si la liste ne se charge pas,
    // la fiche reste utilisable, sans le bloc « Enchaîner ».
    if (params.get('depuis') === 'suivi' && SBC) {
      etat.suivi = { f: SBC.lireFiltres(params), joueurs: null };
      if (etat.suivi.f.categorie && typeof SupabaseHub.listSuiviBilans === 'function') {
        var rs = await SupabaseHub.listSuiviBilans(etat.suivi.f.categorie);
        if (rs.ok && rs.data) etat.suivi.joueurs = rs.data.joueurs || [];
      }
    }
    rendre();
    window.addEventListener('beforeunload', function (ev) {
      if (Object.keys(etat.modifies).length > 0) { ev.preventDefault(); ev.returnValue = ''; }
    });
  }

  window.EvaluationJoueur = { demarrer: demarrer };
})();
