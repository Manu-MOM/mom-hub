/* =====================================================================
 * criteres-eval.js — Référentiel des critères d'évaluation (MOM Hub)
 * ---------------------------------------------------------------------
 * Version : v1.1 — 1er décembre 2026 — EVAL-JOUEUR Avenant E, lot E2
 *   FAIT FOI Conception-EVAL-JOUEUR-v1.md §13 (D51–D58, gelé le
 *   01/12/2026), sql_289, data/criteres-eval.json v1.2.
 *   v1.1 : échelle à 5 niveaux ('1' = meilleur) pour la note du match et
 *          les critères (D51), libellés et couleurs lus dans la section
 *          « niveaux » du référentiel (D56) ; ancienne échelle V/O/R
 *          toujours lisible (D55) ; règles des points à travailler (D53) :
 *          ouverts d'office en 3, 4, 5 (et O, R), possibles en 1 et 2,
 *          jamais sous V ni sans note. Ajout pur : API v1.0 inchangée.
 * Version : v1.0 — 22 novembre 2026 — EVAL-JOUEUR Avenant C, lot C3
 *   FAIT FOI Conception-EVAL-JOUEUR-v1.md §11 (D29–D44, gelé le
 *   22/11/2026), sql_286, data/criteres-eval.json v1.1.
 *
 * OBJET
 *   Lecture partagée du référentiel data/criteres-eval.json par les pages
 *   staff (évaluation joueur, évals match, récap) et l'espace joueur :
 *     - les 6 critères (clé = colonne feu_<cle> en base), libellé et
 *       rappel de la ressource FFR (D29, D30) ;
 *     - les sous-critères « à travailler » d'un critère (D33), avec, pour
 *       « Technique au poste », la liste de la famille de postes + Buteur
 *       (D35) et les masquages par catégorie (D37, D44) ;
 *     - la famille d'un code de poste de compo (D36) ;
 *     - le seuil et les messages d'alerte non bloquants (D34).
 *
 * DÉGRADATION
 *   Si le fichier ne se charge pas, les 6 critères restent affichés
 *   (libellés de repli ci-dessous) sans sous-critères ni familles.
 *
 * Aucune dépendance. Expose window.CriteresEval.
 * ===================================================================== */
(function () {
  'use strict';

  var URL_REF = 'data/criteres-eval.json';

  // Repli si le référentiel est indisponible (mêmes clés, mêmes libellés).
  var REPLI = [
    { cle: 'tech_indiv', libelle: 'Technique', ressource_ffr: 'Ressources techniques', sous_criteres: [] },
    { cle: 'physique', libelle: 'Physique', ressource_ffr: 'Ressources physiques', sous_criteres: [] },
    { cle: 'comprehension', libelle: 'Lecture du jeu', ressource_ffr: 'Ressources perceptives et décisionnelles', sous_criteres: [] },
    { cle: 'etat_esprit', libelle: 'Engagement & collectif', ressource_ffr: 'Ressources affectives et relationnelles', sous_criteres: [] },
    { cle: 'mental', libelle: 'Mental', ressource_ffr: 'Habiletés mentales', sous_criteres: [] },
    { cle: 'tech_poste', libelle: 'Technique au poste', ressource_ffr: 'Ressources techniques — spécialisation au poste', sous_criteres: [] }
  ];

  var ref = null;        // contenu du JSON, ou null si non chargé
  var promesse = null;

  function charger() {
    if (promesse) return promesse;
    promesse = fetch(URL_REF, { cache: 'no-cache' })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (d) { ref = d; return true; })
      .catch(function (e) { console.error('MOM Hub: criteres-eval.json', e); ref = null; return false; });
    return promesse;
  }

  function criteres() {
    var l = ref && Array.isArray(ref.criteres) ? ref.criteres.slice() : REPLI.slice();
    l.sort(function (a, b) { return (a.ordre || 0) - (b.ordre || 0); });
    return l.map(function (c) { return { cle: c.cle, nom: c.libelle, ffr: c.ressource_ffr }; });
  }

  function familles() {
    return ref && ref.poste && Array.isArray(ref.poste.familles)
      ? ref.poste.familles.map(function (f) { return { code: f.code, nom: f.libelle }; }) : [];
  }

  function familleDe(code) {
    if (!ref || !ref.poste) return null;
    var l = ref.poste.familles || [];
    for (var i = 0; i < l.length; i++) { if (l[i].code === code) return l[i]; }
    return null;
  }

  /** Famille de postes d'un code de poste de compo (PG, DO, …), ou null. */
  function familleDuPoste(codePoste) {
    if (!codePoste || !ref || !ref.poste) return null;
    var l = ref.poste.familles || [];
    for (var i = 0; i < l.length; i++) {
      if ((l[i].postes_codes || []).indexOf(codePoste) >= 0) return l[i].code;
    }
    return null;
  }

  function libelleFamille(code) {
    var f = familleDe(code);
    return f ? f.libelle : '';
  }

  function visible(s, categorie) {
    return !categorie || !Array.isArray(s.categories_masquees) || s.categories_masquees.indexOf(categorie) < 0;
  }

  /** La catégorie n'a pas de sous-critères « Technique au poste » (D44). */
  function sansSousCriteresPoste(categorie) {
    var l = ref && ref.poste && ref.poste.categories_sans_sous_criteres;
    return !!(categorie && Array.isArray(l) && l.indexOf(categorie) >= 0);
  }

  /**
   * Sous-critères proposés pour un critère : [{ code, libelle }].
   * opts = { famille: code de famille (critère tech_poste), categorie: code (M12…) }.
   * Pour tech_poste sans famille connue : seulement Buteur (s'il est visible).
   */
  function sousCriteres(cle, opts) {
    opts = opts || {};
    if (!ref) return [];
    if (cle === 'tech_poste') {
      if (sansSousCriteresPoste(opts.categorie)) return [];
      var f = familleDe(opts.famille);
      var l = f ? (f.sous_criteres || []).filter(function (s) { return visible(s, opts.categorie); }) : [];
      var b = ref.poste && ref.poste.buteur;
      if (b && visible(b, opts.categorie)) l = l.concat([b]);
      return l.map(function (s) { return { code: s.code, libelle: s.libelle }; });
    }
    var c = (ref.criteres || []).filter(function (x) { return x.cle === cle; })[0];
    return c ? (c.sous_criteres || []).filter(function (s) { return visible(s, opts.categorie); })
      .map(function (s) { return { code: s.code, libelle: s.libelle }; }) : [];
  }

  /** Libellé d'un code enregistré (toutes familles confondues ; le code sinon). */
  function libelle(cle, code) {
    if (!ref) return code;
    var listes = [];
    if (cle === 'tech_poste') {
      (ref.poste && ref.poste.familles || []).forEach(function (f) { listes.push(f.sous_criteres || []); });
      if (ref.poste && ref.poste.buteur) listes.push([ref.poste.buteur]);
    } else {
      (ref.criteres || []).forEach(function (c) { if (c.cle === cle) listes.push(c.sous_criteres || []); });
    }
    for (var i = 0; i < listes.length; i++) {
      for (var j = 0; j < listes[i].length; j++) { if (listes[i][j].code === code) return listes[i][j].libelle; }
    }
    return code;
  }

  function seuil() {
    var n = ref && Number(ref.seuil_alerte);
    return n && n > 0 ? n : 3;
  }

  /** Message d'alerte non bloquant (D34) ; qui = 'coach' | 'joueur'. */
  function messageAlerte(qui, n) {
    var m = ref && ref.messages_alerte && ref.messages_alerte[qui];
    if (!m) {
      m = qui === 'joueur'
        ? 'Tu as coché {n} points. Choisis ceux qui comptent le plus pour toi, ce sera plus facile à travailler.'
        : '{n} points à travailler sur ce critère. Pour que le joueur s’y retrouve, mieux vaut en garder 1 ou 2 prioritaires.';
    }
    return m.replace('{n}', String(n));
  }

  /** Libellés des résultats d'objectifs (D41). */
  function resultatsObjectifs() {
    return ref && Array.isArray(ref.resultats_objectifs) ? ref.resultats_objectifs.slice()
      : [{ code: 'atteint', libelle: 'Atteint' }, { code: 'en_partie', libelle: 'En partie' }, { code: 'pas_atteint', libelle: 'Pas atteint' }];
  }

  // ------------------------------------------------------------------
  // v1.1 (Avenant E) — niveaux 1 à 5 et ancienne échelle V/O/R
  // ------------------------------------------------------------------
  var NIV_REPLI = {
    match: [{ code: '1', libelle: 'Match de référence' }, { code: '2', libelle: 'Très bon match' },
      { code: '3', libelle: 'Dans le match' }, { code: '4', libelle: 'Match moyen' }, { code: '5', libelle: 'Match difficile' }],
    critere: [{ code: '1', libelle: 'Point fort' }, { code: '2', libelle: 'Solide' }, { code: '3', libelle: 'Correct' },
      { code: '4', libelle: 'Fragile' }, { code: '5', libelle: 'À travailler' }],
    couleurs: { '1': { fond: '#1f5a32', texte: '#ffffff' }, '2': { fond: '#2f7d3f', texte: '#ffffff' },
      '3': { fond: '#d4a93a', texte: '#0c3d24' }, '4': { fond: '#a85a08', texte: '#ffffff' }, '5': { fond: '#b8341f', texte: '#ffffff' } },
    ouvrent_points_a_travailler: ['3', '4', '5'],
    ancienne_echelle: {
      V: { match: 'Gros match', critere: 'Acquis', fond: '#2d7a3e', texte: '#ffffff' },
      O: { match: 'Dans le match', critere: 'En progrès', fond: '#b86e0a', texte: '#ffffff' },
      R: { match: 'Match difficile', critere: 'À travailler', fond: '#c73e3e', texte: '#ffffff' }
    }
  };
  function niv() {
    var n = ref && ref.niveaux;
    return {
      match: n && Array.isArray(n.match) && n.match.length === 5 ? n.match : NIV_REPLI.match,
      critere: n && Array.isArray(n.critere) && n.critere.length === 5 ? n.critere : NIV_REPLI.critere,
      couleurs: n && n.couleurs ? n.couleurs : NIV_REPLI.couleurs,
      ouvrent: n && Array.isArray(n.ouvrent_points_a_travailler) ? n.ouvrent_points_a_travailler : NIV_REPLI.ouvrent_points_a_travailler,
      ancienne: n && n.ancienne_echelle ? n.ancienne_echelle : NIV_REPLI.ancienne_echelle
    };
  }
  /** '1' à '5' (nouvelle échelle). */
  function estNiveau(v) { return v === '1' || v === '2' || v === '3' || v === '4' || v === '5'; }
  /** 'V', 'O', 'R' (ancienne échelle, D55). */
  function estAncien(v) { return v === 'V' || v === 'O' || v === 'R'; }

  /** Les 5 niveaux d'un type ('match' | 'critere') : [{ code, libelle, fond, texte }]. */
  function niveaux(type) {
    var n = niv();
    var l = type === 'match' ? n.match : n.critere;
    return l.map(function (x) {
      var c = n.couleurs[x.code] || NIV_REPLI.couleurs[x.code] || {};
      return { code: String(x.code), libelle: x.libelle, fond: c.fond, texte: c.texte };
    });
  }

  /**
   * Infos d'une valeur enregistrée (1..5 ou V/O/R), ou null.
   * { code, libelle, fond, texte, ancien }.
   */
  function infoNiveau(v, type) {
    if (estNiveau(v)) {
      var x = niveaux(type).filter(function (y) { return y.code === v; })[0];
      return x ? { code: v, libelle: x.libelle, fond: x.fond, texte: x.texte, ancien: false } : null;
    }
    if (estAncien(v)) {
      var a = niv().ancienne[v] || NIV_REPLI.ancienne_echelle[v];
      return { code: v, libelle: type === 'match' ? a.match : a.critere, fond: a.fond, texte: a.texte, ancien: true };
    }
    return null;
  }

  /** Points à travailler ouverts d'office (3, 4, 5 ; O, R de l'ancienne échelle) — D53. */
  function ouvreTravail(v) { return estAncien(v) ? (v === 'O' || v === 'R') : niv().ouvrent.indexOf(v) >= 0; }
  /** Points à travailler possibles (tout niveau 1..5, O, R ; jamais V ni sans note) — D53, sql_289. */
  function travailPossible(v) { return estNiveau(v) || v === 'O' || v === 'R'; }
  /** Niveau « au vert » (1, 2, ou V). */
  function auVert(v) { return v === '1' || v === '2' || v === 'V'; }
  /** Deux valeurs comparables (même échelle). */
  function comparables(a, b) { return !!(a && b && ((estNiveau(a) && estNiveau(b)) || (estAncien(a) && estAncien(b)))); }
  /** Variables CSS --niv / --niv-txt d'une valeur (chaîne pour l'attribut style), '' si aucune. */
  function styleNiveau(v, type) {
    var i = infoNiveau(v, type || 'critere');
    return i ? '--niv:' + i.fond + ';--niv-txt:' + i.texte : '';
  }

  function estCharge() { return !!ref; }

  window.CriteresEval = {
    charger: charger,
    estCharge: estCharge,
    criteres: criteres,
    familles: familles,
    familleDuPoste: familleDuPoste,
    libelleFamille: libelleFamille,
    sansSousCriteresPoste: sansSousCriteresPoste,
    sousCriteres: sousCriteres,
    libelle: libelle,
    seuil: seuil,
    messageAlerte: messageAlerte,
    resultatsObjectifs: resultatsObjectifs,
    // v1.1 (Avenant E)
    niveaux: niveaux,
    infoNiveau: infoNiveau,
    estNiveau: estNiveau,
    estAncien: estAncien,
    ouvreTravail: ouvreTravail,
    travailPossible: travailPossible,
    auVert: auVert,
    comparables: comparables,
    styleNiveau: styleNiveau
  };
})();
