/* =====================================================================
 * suivi-bilans-commun.js — Règles partagées du suivi des bilans (MOM Hub)
 * ---------------------------------------------------------------------
 * Version : v1.0 — 2 janvier 2027 — SUIVI-BILANS
 *   FAIT FOI Conception-SUIVI-BILANS-v1 (gelé par Manu le 02/01/2027),
 *   sql_303. Chargé par suivi-bilans.html (tableau) et par
 *   evaluation-joueur.html (bloc « Enchaîner ») : mêmes règles aux deux
 *   endroits. Aucun accès au DOM ni à la base.
 *   Données : réponse de lister_suivi_bilans (joueurs : id, nom, prenom,
 *   club, peut_ecrire, matchs { niveau: nb }, bilans { periode: {...} },
 *   non_concerne [periode]).
 * ===================================================================== */
(function () {
  'use strict';

  var PERIODES = [
    { code: 'pre_saison', nom: 'Pré-saison' },
    { code: 'p1', nom: 'Septembre / décembre' },
    { code: 'p2', nom: 'Janvier / mars' },
    { code: 'p3', nom: 'Avril / juin' }
  ];
  var STATUTS = ['faire', 'brouillon', 'publie', 'nc'];
  var NOMS_STATUT = { faire: 'À faire', brouillon: 'Brouillon', publie: 'Publié', nc: 'Non concerné' };
  var LES_DEUX = 'Les deux';
  var AUCUN = 'Aucun match';
  var SANS_CLUB = 'Sans club';

  // D8 : un bloc se bilante souvent juste après sa fin.
  function periodeDuJour(date) {
    var m = (date || new Date()).getMonth() + 1;
    if (m === 9) return 'pre_saison';
    if (m >= 10 || m === 1) return 'p1';
    if (m >= 2 && m <= 4) return 'p2';
    return 'p3';
  }
  function periodeValide(code) {
    return PERIODES.some(function (p) { return p.code === code; });
  }

  // « M16 - Nat » → « Nationale » ; les autres libellés restent tels quels.
  function nomNiveau(libelle) {
    var court = String(libelle || '').replace(/^.*\s-\s/, '').trim();
    if (/^nat/i.test(court)) return 'Nationale';
    if (/^r[ée]g/i.test(court)) return 'Régionale';
    return court || String(libelle || '');
  }

  // D3 : niveau où le joueur a le plus de matchs ; « Les deux » à égalité.
  function niveauDe(joueur) {
    var m = joueur.matchs || {};
    var l = Object.keys(m).filter(function (k) { return m[k] > 0; })
      .sort(function (a, b) { return m[b] - m[a] || a.localeCompare(b, 'fr'); });
    if (!l.length) return AUCUN;
    if (l.length > 1 && m[l[0]] === m[l[1]]) return LES_DEUX;
    return nomNiveau(l[0]);
  }
  function detailMatchs(joueur) {
    var m = joueur.matchs || {};
    return Object.keys(m).sort(function (a, b) { return a.localeCompare(b, 'fr'); })
      .map(function (k) { return m[k] + ' en ' + nomNiveau(k); }).join(' · ');
  }

  function clubDe(joueur) { return joueur.club || SANS_CLUB; }

  // D10 : un bilan saisi l'emporte sur « Non concerné ».
  function statutDe(joueur, periode) {
    var b = (joueur.bilans || {})[periode];
    if (b) return b.statut === 'publie' ? 'publie' : 'brouillon';
    return (joueur.non_concerne || []).indexOf(periode) >= 0 ? 'nc' : 'faire';
  }

  function parNom(a, b) {
    return String(a.nom).localeCompare(String(b.nom), 'fr')
      || String(a.prenom).localeCompare(String(b.prenom), 'fr')
      || String(a.id).localeCompare(String(b.id));
  }

  // Filtres club et niveau (le statut ne compte pas pour l'enchaînement, D13).
  function filtrer(joueurs, f) {
    return (joueurs || []).filter(function (j) {
      return (!f.club || clubDe(j) === f.club) && (!f.niveau || niveauDe(j) === f.niveau);
    });
  }

  // D13 : « À faire » puis brouillons ; proposé = prochain « À faire » par nom.
  function file(joueurs, f, periode, joueurCourant) {
    var autres = filtrer(joueurs, f).filter(function (j) { return j.peut_ecrire && j.id !== joueurCourant; }).sort(parNom);
    var faire = autres.filter(function (j) { return statutDe(j, periode) === 'faire'; });
    var brouillons = autres.filter(function (j) { return statutDe(j, periode) === 'brouillon'; });
    var moi = (joueurs || []).filter(function (j) { return j.id === joueurCourant; })[0];
    var apres = moi ? faire.filter(function (j) { return parNom(j, moi) > 0; })[0] : null;
    var liste = faire.concat(brouillons);
    return { liste: liste, aFaire: faire.length, propose: apres || liste[0] || null };
  }

  // Filtres portés par l'adresse : identifiants, club et niveau, jamais de nom (D15).
  var CLES = ['periode', 'club', 'niveau', 'statut', 'groupe', 'nc'];
  function lireFiltres(params) {
    var f = { categorie: params.get('categorie') || '' };
    CLES.forEach(function (k) { f[k] = params.get(k) || ''; });
    if (!periodeValide(f.periode)) f.periode = periodeDuJour();
    if (STATUTS.indexOf(f.statut) < 0) f.statut = '';
    if (['club', 'niveau'].indexOf(f.groupe) < 0) f.groupe = '';
    return f;
  }
  function ecrireFiltres(f) {
    var p = new URLSearchParams();
    if (f.categorie) p.set('categorie', f.categorie);
    CLES.forEach(function (k) { if (f[k]) p.set(k, f[k]); });
    return p.toString();
  }
  function adresseSuivi(f) { return 'suivi-bilans.html?' + ecrireFiltres(f); }
  function adresseFiche(joueurId, f) {
    return 'evaluation-joueur.html?joueur=' + encodeURIComponent(joueurId) + '&depuis=suivi&' + ecrireFiltres(f);
  }

  window.SuiviBilansCommun = {
    PERIODES: PERIODES, STATUTS: STATUTS, NOMS_STATUT: NOMS_STATUT,
    LES_DEUX: LES_DEUX, AUCUN: AUCUN, SANS_CLUB: SANS_CLUB,
    periodeDuJour: periodeDuJour, nomNiveau: nomNiveau, niveauDe: niveauDe,
    detailMatchs: detailMatchs, clubDe: clubDe, statutDe: statutDe, parNom: parNom,
    filtrer: filtrer, file: file, lireFiltres: lireFiltres,
    adresseSuivi: adresseSuivi, adresseFiche: adresseFiche
  };
})();
