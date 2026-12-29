/**
 * MOM Hub · Stats de saison
 * =========================
 * Module READ-ONLY. Deux objets (pt 61, doc Conception-Statistiques-Saison-v1) :
 *   - Objet 1 : Fiche stats joueur (restitution famille, un joueur)
 *   - Objet 2 : Vue pilotage (équipe en haut + effectif en lignes triables)
 *
 * Version : 1.9 — 29 déc. 2026. CODAGE-VIDEO, lot L5 (FAIT FOI
 *           Conception-CODAGE-VIDEO-v1, D5) : un duel de niveau 3 compte
 *           comme franchissement ; un coup de pied noté compte dans « Jeu au
 *           pied » (niveau 2 ou 3 = réussi). Les niveaux par habileté ne
 *           sont PAS affichés ici : fiche remise aux familles (D10).
 * Version : 1.8 — 12 oct. 2026. FAIT FOI Conception-SUIVI-THEO-v1, lot L3 :
 *           (D2-A) une faute à plusieurs joueurs compte pour CHACUN dans sa
 *           fiche (joueurs associés lus via listerJoueursAssocies,
 *           supabase-client v1.92 / C18-b ; repli : joueur principal seul).
 *           (D5) conquête du pilotage : une mêlée dont l'issue est une
 *           pénalité ou un coup franc POUR NOUS compte comme mêlée gagnée
 *           (ballon pour nous), CONTRE NOUS comme perdue. Touches inchangées.
 * Version : 1.7 — 12 oct. 2026. Rubrique « Actions marquantes » (FAIT FOI
 *           Conception-SUIVI-THEO-v1, D3-A+B) : fiche joueur, par niveau,
 *           lignes « Actions marquantes » (nombre) et « Détail des actions
 *           marquantes ». Socle obs-A-marq-<code> (libellés du référentiel
 *           v1.4, recopiés ici comme CTX_PIED) ; ajouts obs-A-marq-<uuid>
 *           libellés via listerTypesActionMarquante (supabase-client v1.91,
 *           C18-a) pour les catégories des matchs retenus ; repli « Action
 *           ajoutée » si indisponible.
 * Version : 1.6 — 6 oct. 2026. Rubrique « Jeu au pied » (FAIT FOI
 *           Conception-JEU-AU-PIED-v1, J5-A) : fiche joueur, par niveau,
 *           lignes « Jeu au pied » (réussis / tentés, %) et « Contextes au
 *           pied » (réussis / tentés par contexte). Identifiants
 *           obs-A-pied-<contexte>-<issue> (référentiel v1.3) lus par motif.
 * Version : 1.5 — 4 oct. 2026. Avenant « Retour + niveaux » (R1-A, N1-A…N4-A
 *           de Manu, 04/10 20:52 ; requiert C15-b et supabase-client v1.89) :
 *           niveau d'un match = équipe engagée de sa feuille (M16 - Nat /
 *           M16 - Reg). Fiche joueur : une colonne par niveau ; total pour
 *           la PARTICIPATION seulement (matchs, minutes) — les performances
 *           (points, essais, réussite au pied, cartons, fautes, en-avant) ne
 *           s'additionnent jamais d'un niveau à l'autre ; détail par match
 *           étiqueté. Pilotage catégorie : temps de jeu et points par équipe
 *           dans la colonne « Détail par équipe ».
 * Version : 1.4 — 4 oct. 2026. Avenant « Stats de saison » (S1-A…S5-A de
 *           Manu, 04/10 20:26 ; requiert C15-a et supabase-client v1.88) :
 *           (S1/S2) seuls comptent les matchs de la saison active datés à
 *           partir de la date de départ de leur catégorie (M16 : 03/10/2026 ;
 *           sinon début de saison) — règle serveur meta_evenements_stats ;
 *           réglage de la date dans le pilotage catégorie (référent).
 *           (S3) fiche joueur : faits de jeu alimentés par le suivi (points,
 *           essais, transformations et pénalités réussies / tentées, drops,
 *           cartons, fautes, en-avant, passes en avant) + détail par match.
 *           (S4) temps de jeu : seuls les matchs réellement suivis comptent.
 *           (S5) même filtre pour les deux vues de pilotage.
 *           Correctifs : cartons comptés par identifiant (SuiviObs n'est pas
 *           exposé hors de l'éditeur → 0 carton auparavant) ; pilotage
 *           catégorie : temps de jeu / essais lus avec le bon identifiant
 *           joueur (toujours « — » / 0 auparavant) ; pilotage de base :
 *           categorieId non défini (ReferenceError → écran « Erreur »).
 * Version : 1.3 — 4 oct. 2026. SUIVI-VEO lot L4 : mêlées / touches de la
 *           conquête v1.2 (lanceur + issue) ramenées aux compteurs gagnée /
 *           perdue de notre point de vue (_conqueteNous) ; identifiants
 *           historiques inchangés. Temps de jeu : la RPC (C14-b) calcule
 *           désormais sur la minute de match — aucun changement ici.
 * Version : 1.2 — pt 65. EXTENSION STATS du pilotage catégorie : bloc « Niveau
 *           équipe » (1 carte/équipe via agregerEquipe par lots d'evt disjoints —
 *           V/N/D, points, essais, mêlées/touches, cartons + note matchs
 *           renseignés), colonnes Temps de jeu (fmtTempsJeu, « — » honnête) +
 *           Essais au tableau joueur, bloc Assiduité placeholder (presences vide),
 *           KPI Équipes = réel catégorie (listEquipes) + mention équipes sans compo,
 *           fix noms joueurs à 0 match (résolution de l'union vus+collectif).
 *           agregerEquipe/agregerTempsDeJeu RÉUTILISÉS tels quels (zéro wrapper neuf).
 * Version : 1.1 — pt 63. + renderPilotageCategorie (pilotage catégorie/saison,
 *           collectif M14 toutes équipes, ventilation joueur × équipe × rôle ×
 *           poste, dénominateur N1 best-effort). renderFicheJoueur/renderPilotage
 *           INCHANGÉS. Réutilise helpers (resoudreNoms/labelJoueur/escapeHtml/_bloc/
 *           _kpi). Lignes via SupabaseHub.listPilotageCategorie (RPC pt 63).
 * Version : 1.0 — pt 61. Conception FAIT FOI md5 50012ece.
 *
 * SOCLE PROUVÉ (sondes S61.1→S61.5, lecture compositions-editor.js v3.62 +
 * supabase-client.js v1.47) :
 *   - Lien saison D-FICHE-B : compositions.compo_base_origine_id + cote='mom'
 *     + type_compo='match' + est_active=true. JAMAIS evenement_equipes.equipe_id
 *     (NULL multi-équipes → exclut tout ; prouvé 164 vs 0).
 *     Voie câblée = SupabaseHub.listMatchsParBaseOrigine(baseId) (NE filtre PAS
 *     par equipe_id — commentaire bug 6c-6 multi-équipes).
 *   - composition_joueurs.joueur_id EST un personnes.id (S61.4, true).
 *     Filtre ligne : role ∈ (titulaire, remplacant). NE PAS filtrer sur etat
 *     (compo match test = brouillon, learning pt 60). Filtre compo : est_active.
 *   - Identité RGPD-safe : SupabaseHub._resolveNoms([joueur_id]) → Map
 *     uuid→{nom,prenom}. L'embed personnes(...) de getCompoComplete renvoie NULL
 *     côté client (RLS) → traité en bonus dégradable, jamais comme source sûre.
 *   - Postes : SupabaseHub.getPostes() → SELECT direct (table lisible client).
 *     Colonnes (S61.5) : id, code, libelle_long, libelle_court, numero_xv, ligne.
 *     Affichage = libelle_court || libelle_long || code.
 *   - Agrégat équipe : RÉIMPLÉMENTE _deduitAgrege de l'éditeur (fonction privée,
 *     non exportée → duplication assumée, dette STATS-AGGREGATS-DUP 🟢).
 *     Source : SupabaseHub.getChronologieRencontreCoach(evt, true).
 *     UUIDs Cat A prouvés : obs-A-essai, obs-A-melee-gagnee/-perdue,
 *     obs-A-touche-gagnee/-perdue ; cartons = libellé observable contient 'carton'.
 *   - Temps de jeu : SupabaseHub.getTempsDeJeuRencontre(evt[, evtEquipeId])
 *     → {ok, data:[{out_minutes_jeu, out_chrono_complet, ...}]}. pt 60.
 *
 * DÉGRADATION HONNÊTE (D-FICHE-D) : jamais un faux 0. Temps de jeu / faits de
 * jeu / Cat B prouvés sur 1 seul match test → libellé d'attente explicite.
 * Assiduité (D-FICHE-C) : presences VIDE → placeholder « à constituer ».
 *
 * Décisions tranchées pt 61 (tracées) :
 *   - Effectif pilotage déduit des compos (compo_base_origine_id), PAS
 *     getJoueursEquipe (dette PILOTAGE-EFFECTIF-COMPO 🟢).
 *   - Entrée pilotage = une compo de base (?compo_base=). Multi-base d'une même
 *     équipe = évolution additive (dette PILOTAGE-MULTI-BASE 🟢).
 */
(function () {
  'use strict';

  // ---- Constantes observables Cat A (prouvées, sonde pt 55) ----
  var OBS_ESSAI = 'obs-A-essai';
  var OBS_MELEE_G = 'obs-A-melee-gagnee';
  var OBS_MELEE_P = 'obs-A-melee-perdue';
  var OBS_TOUCHE_G = 'obs-A-touche-gagnee';
  var OBS_TOUCHE_P = 'obs-A-touche-perdue';

  // v1.3 (SUIVI-VEO L4) — conquête v1.2 (data/observables-match.json) :
  // equipe_concernee = qui lance / introduit ; issue lue du côté du lanceur.
  // Ramenée aux compteurs historiques « gagnée / perdue » DE NOTRE POINT DE
  // VUE : ballon pour nous = (notre lancer & gagnée) ou (lancer adverse &
  // volée) ; ballon pour eux = (notre lancer & volée) ou (lancer adverse &
  // gagnée). Pénalités, coups francs, lancers pas droits : non comptés ici.
  function _conqueteNous(l) {
    // v1.8 (D5) — mêlée : pénalité / coup franc pour nous = ballon pour nous.
    var mp = /^obs-A-melee-(pen|cf)-(pour|contre)$/.exec(l.observable_id || '');
    if (mp) return { phase: 'melee', pourNous: (mp[2] === 'pour') };
    var m = /^obs-A-(touche|melee)-(gagnee-propre|gagnee-sale|volee)$/.exec(l.observable_id || '');
    if (!m) return null;
    var phase = m[1];
    var gagneeParLanceur = (m[2] !== 'volee');
    var notreLancer = (l.equipe_concernee !== 'adverse');
    return { phase: phase, pourNous: (gagneeParLanceur === notreLancer) };
  }

  // v1.4 — identifiants Cat A comptés par joueur (référentiel v1.2.2).
  var OBS_CARTONS = { 'obs-A-blanc': 'blanc', 'obs-A-jaune': 'jaune', 'obs-A-rouge': 'rouge' };
  var PREFIXE_FAUTE = 'obs-A-faute-';
  // v1.6 — jeu au pied : 'obs-A-pied-<contexte>-<reussi|moyen|rate>-…'.
  var RE_PIED = /^obs-A-pied-([a-z0-9]+)-(reussi|moyen|rate)\b/;
  var CTX_PIED = { box: 'Box kick', degagement: 'Dégagement', occupation: 'Occupation', '5022': '50/22',
                   penaltouche: 'Pénaltouche', pression: 'Pression', rasant: 'Rasant / transv.', renvoi: 'Envoi / renvoi' };
  var ORDRE_PIED = ['box', 'degagement', 'occupation', '5022', 'penaltouche', 'pression', 'rasant', 'renvoi'];
  // v1.7 — actions marquantes : socle (référentiel v1.4) + ajouts (C18-a).
  var PREFIXE_MARQ = 'obs-A-marq-';
  var LIB_MARQ = { 'grattage': 'Grattage', 'plaquage-offensif': 'Plaquage offensif', 'plaquage-decisif': 'Plaquage décisif',
                   'ras': 'Départ au ras efficace', 'penalite-vite': 'Pénalité vite jouée', 'franchissement': 'Franchissement',
                   'offload': 'Passe après contact', 'interception': 'Interception', 'contre-ruck': 'Contre-ruck gagné',
                   'ballon-haut': 'Ballon haut récupéré', 'contre-pied': 'Coup de pied contré', 'arrache': 'Ballon arraché' };
  var LIB_MARQ_AJ = {};   // id ajout → libellé (rempli par chargerLibMarq)
  function _libMarq(oid) {
    var code = oid.slice(PREFIXE_MARQ.length);
    return LIB_MARQ[code] || LIB_MARQ_AJ[code] || 'Action ajoutée';
  }
  function chargerLibMarq(catIds) {
    var hub = _hub();
    if (!hub || typeof hub.listerTypesActionMarquante !== 'function' || !catIds.length) return Promise.resolve();
    return Promise.all(catIds.map(function (c) {
      return Promise.resolve(hub.listerTypesActionMarquante(c, true)).catch(function () { return null; });
    })).then(function (rs) {
      rs.forEach(function (r) {
        ((r && r.ok && Array.isArray(r.data)) ? r.data : []).forEach(function (t) { LIB_MARQ_AJ[t.id] = t.libelle; });
      });
    });
  }

  // ---- Utilitaires ----
  function _hub() {
    return (typeof window !== 'undefined' && window.SupabaseHub) ? window.SupabaseHub : null;
  }

  // Résout le libellé court d'une catégorie (« M14 ») à partir de son
  // UUID, via getCategories() du socle. Cache simple (la liste ne
  // change pas dans une session). Repli : null → l'appelant met un
  // texte neutre plutôt qu'un « M14 » en dur potentiellement faux.
  var _catLibCache = null;
  function _libelleCategorie(categorieId) {
    if (!categorieId) return Promise.resolve(null);
    var hub = _hub();
    if (!hub || typeof hub.getCategories !== 'function') return Promise.resolve(null);
    var p = _catLibCache
      ? Promise.resolve(_catLibCache)
      : Promise.resolve(hub.getCategories()).then(function (cats) {
          _catLibCache = Array.isArray(cats) ? cats : [];
          return _catLibCache;
        }).catch(function () { return []; });
    return p.then(function (cats) {
      var c = (cats || []).find(function (x) { return x && x.id === categorieId; });
      return c ? (c.libelle_court || c.code || null) : null;
    });
  }

  // ============================================================
  // v1.4 — PÉRIMÈTRE DES STATS (C15-a) : métadonnées d'évènements (date et
  // catégorie effectives, dans_stats calculé serveur) + chronologies en
  // cache (une lecture par match pour toute la page).
  // ============================================================
  var _metaCache = {};
  function chargerMeta(ids) {
    var hub = _hub();
    var manquants = (ids || []).filter(function (id) { return id && !_metaCache[id]; });
    if (!hub || typeof hub.metaEvenementsStats !== 'function') return Promise.resolve({ ok: false, map: _metaCache });
    if (!manquants.length) return Promise.resolve({ ok: true, map: _metaCache });
    return Promise.resolve(hub.metaEvenementsStats(manquants)).then(function (res) {
      if (!res || !res.ok) return { ok: false, map: _metaCache };
      Object.keys(res.data || {}).forEach(function (k) { _metaCache[k] = res.data[k]; });
      return { ok: true, map: _metaCache };
    }).catch(function () { return { ok: false, map: _metaCache }; });
  }
  // Garde les évènements « dans les stats ». Service absent → tout est gardé
  // (filtre = false : l'appelant l'affiche honnêtement).
  function filtrerDansStats(ids) {
    var uniques = [];
    (ids || []).forEach(function (id) { if (id && uniques.indexOf(id) < 0) uniques.push(id); });
    return chargerMeta(uniques).then(function (r) {
      if (!r.ok) return { ids: uniques, exclus: [], meta: r.map, filtre: false };
      var gardes = [], exclus = [];
      uniques.forEach(function (id) {
        var m = r.map[id];
        if (m && m.dans_stats === true) gardes.push(id); else exclus.push(id);
      });
      return { ids: gardes, exclus: exclus, meta: r.map, filtre: true };
    });
  }
  var _chronoCache = {};
  function chargerChrono(evt) {
    if (_chronoCache[evt]) return _chronoCache[evt];
    var hub = _hub();
    // v1.8 (D2-A) — joueurs associés (C18-b) posés sur chaque ligne.
    var pA = (hub && typeof hub.listerJoueursAssocies === 'function')
      ? Promise.resolve(hub.listerJoueursAssocies(evt)).catch(function () { return null; })
      : Promise.resolve(null);
    var p = (hub && typeof hub.getChronologieRencontreCoach === 'function')
      ? Promise.all([Promise.resolve(hub.getChronologieRencontreCoach(evt, true)), pA])
          .then(function (r) {
            var m = (r[1] && r[1].ok && r[1].data && typeof r[1].data.get === 'function') ? r[1].data : null;
            return (Array.isArray(r[0]) ? r[0] : []).filter(function (x) { return x && x.annule !== true; })
              .map(function (x) { x.joueurs_associes = (m && m.get(x.id)) || []; return x; });
          })
          .catch(function () { return []; })
      : Promise.resolve([]);
    _chronoCache[evt] = p;
    return p;
  }
  // v1.5 — niveau (équipe engagée) de chaque match, en cache.
  var _niveauCache = {};
  function chargerNiveaux(ids) {
    var hub = _hub();
    var manquants = (ids || []).filter(function (id) { return id && !_niveauCache[id]; });
    if (!hub || typeof hub.niveauEvenementsStats !== 'function' || !manquants.length) return Promise.resolve(_niveauCache);
    return Promise.resolve(hub.niveauEvenementsStats(manquants)).then(function (res) {
      if (res && res.ok) Object.keys(res.data || {}).forEach(function (k) { _niveauCache[k] = res.data[k]; });
      return _niveauCache;
    }).catch(function () { return _niveauCache; });
  }

  // « 2026-10-03 » → « 3 oct. 2026 ».
  function fmtDate(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || ''));
    if (!m) return '';
    try {
      return new Date(+m[1], +m[2] - 1, +m[3]).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
    } catch (e) { return m[3] + '/' + m[2] + '/' + m[1]; }
  }

  function escapeHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  // Label charte « Prénom + Initiale. » (cf. export v2 « Agathe T. »).
  function labelJoueur(nom, prenom) {
    var p = (prenom || '').trim();
    var n = (nom || '').trim();
    if (!p && !n) return null;
    var initiale = n ? (n.charAt(0).toUpperCase() + '.') : '';
    return (p + (initiale ? ' ' + initiale : '')).trim();
  }

  // ---- Chargement des postes (indexés par id) ----
  var _postesIndex = null;
  function chargerPostes() {
    if (_postesIndex) return Promise.resolve(_postesIndex);
    var hub = _hub();
    if (!hub || typeof hub.getPostes !== 'function') {
      _postesIndex = {};
      return Promise.resolve(_postesIndex);
    }
    return Promise.resolve(hub.getPostes()).then(function (rows) {
      var idx = {};
      (Array.isArray(rows) ? rows : []).forEach(function (p) {
        if (p && p.id) idx[p.id] = p;
      });
      _postesIndex = idx;
      return idx;
    }).catch(function () {
      _postesIndex = {};
      return _postesIndex;
    });
  }

  function libellePoste(posteId) {
    if (!posteId) return '—';
    var p = _postesIndex ? _postesIndex[posteId] : null;
    if (!p) return '#' + String(posteId).slice(0, 8); // repli honnête
    return p.libelle_court || p.libelle_long || p.code || ('#' + String(posteId).slice(0, 8));
  }
  function numeroXvPoste(posteId) {
    var p = _postesIndex ? _postesIndex[posteId] : null;
    return (p && typeof p.numero_xv === 'number') ? p.numero_xv : 9999;
  }

  // ---- Résolution des noms en lot (RGPD-safe) ----
  function resoudreNoms(uuids) {
    var hub = _hub();
    if (!hub || typeof hub._resolveNoms !== 'function') return Promise.resolve(new Map());
    return Promise.resolve(hub._resolveNoms(uuids)).catch(function () { return new Map(); });
  }

  // ============================================================
  // LECTURE DES COMPOS MATCH D'UNE BASE (lien saison D-FICHE-B)
  // ------------------------------------------------------------
  // listMatchsParBaseOrigine renvoie TOUTES les compos de la base (sans filtre
  // est_active) → on filtre est_active ici. type_compo='match' déjà filtré par
  // le wrapper. On garde l'evenement_id (nécessaire chrono + temps de jeu).
  // ============================================================
  function listerComposMatch(baseId) {
    var hub = _hub();
    if (!hub || typeof hub.listMatchsParBaseOrigine !== 'function') return Promise.resolve([]);
    return Promise.resolve(hub.listMatchsParBaseOrigine(baseId)).then(function (rows) {
      return (Array.isArray(rows) ? rows : []).filter(function (c) {
        return c && c.est_active === true && c.type_compo === 'match';
      });
    }).catch(function () { return []; });
  }

  // Charge les lignes composition_joueurs effectives d'une compo (titulaire /
  // remplaçant). NE filtre PAS sur etat (learning pt 60). L'embed personnes(...)
  // est NULL côté client (RLS) → on ne lit que les colonnes propres.
  function lignesEffectives(compoId) {
    var hub = _hub();
    if (!hub || typeof hub.getCompoComplete !== 'function') return Promise.resolve([]);
    return Promise.resolve(hub.getCompoComplete(compoId)).then(function (res) {
      if (!res || !Array.isArray(res.joueurs)) return [];
      return res.joueurs.filter(function (l) {
        return l && (l.role === 'titulaire' || l.role === 'remplacant');
      });
    }).catch(function () { return []; });
  }

  // ============================================================
  // AGRÉGAT EFFECTIF SAISON (par joueur, sur toutes les compos match de la base)
  // ------------------------------------------------------------
  // Retourne { parJoueur: { joueurId: {
  //   postes:{posteId:count}, matchs, titulaire, remplacant, depannage } },
  //   nbMatchs, evenements:[evtId], compoParEvt:{evtId:compoId} }.
  // Le COUNT par poste/rôle est un COUNT DE LIGNES (1 ligne = 1 présence en
  // compo match), pas un DISTINCT (S61.1 : 4 lignes/joueur/base = 4 matchs).
  // ============================================================
  function agregerEffectifSaison(baseId) {
    return listerComposMatch(baseId).then(function (toutes) {
      // v1.4 (S5) — périmètre des stats (saison active, date de départ).
      return filtrerDansStats(toutes.map(function (c) { return c.evenement_id; })).then(function (F) {
        var gardes = {};
        F.ids.forEach(function (id) { gardes[id] = true; });
        var compos = toutes.filter(function (c) { return gardes[c.evenement_id]; });
        var categorieId = null;
        F.ids.forEach(function (id) { if (!categorieId && F.meta[id]) categorieId = F.meta[id].categorie_id; });
        return { compos: compos, exclus: toutes.length - compos.length, filtre: F.filtre, categorieId: categorieId };
      });
    }).then(function (P) {
      var compos = P.compos;
      var nbMatchs = compos.length;
      var evenements = [];
      var compoParEvt = {};
      compos.forEach(function (c) {
        if (c.evenement_id) { evenements.push(c.evenement_id); compoParEvt[c.evenement_id] = c.id; }
      });
      return Promise.all(compos.map(function (c) {
        return lignesEffectives(c.id);
      })).then(function (toutesLignes) {
        var parJoueur = {};
        toutesLignes.forEach(function (lignes) {
          lignes.forEach(function (l) {
            var jid = l.joueur_id;
            if (!jid) return;
            if (!parJoueur[jid]) {
              parJoueur[jid] = { postes: {}, matchs: 0, titulaire: 0, remplacant: 0, depannage: false };
            }
            var rec = parJoueur[jid];
            rec.matchs += 1;
            if (l.role === 'titulaire') rec.titulaire += 1;
            else if (l.role === 'remplacant') rec.remplacant += 1;
            if (l.poste_id) rec.postes[l.poste_id] = (rec.postes[l.poste_id] || 0) + 1;
            if (l.est_depannage_hors_categorie === true) rec.depannage = true;
          });
        });
        return { parJoueur: parJoueur, nbMatchs: nbMatchs, evenements: evenements, compoParEvt: compoParEvt,
                 exclus: P.exclus, filtre: P.filtre, categorieId: P.categorieId };   // v1.4
      });
    });
  }

  // Poste principal d'un joueur = poste le plus fréquent (départage par numero_xv).
  function postePrincipal(postesCount) {
    var best = null, bestN = -1;
    for (var pid in postesCount) {
      if (!Object.prototype.hasOwnProperty.call(postesCount, pid)) continue;
      var n = postesCount[pid];
      if (n > bestN || (n === bestN && numeroXvPoste(pid) < numeroXvPoste(best))) {
        best = pid; bestN = n;
      }
    }
    return best;
  }

  // ============================================================
  // AGRÉGAT ÉQUIPE (réimplémentation de _deduitAgrege, dette STATS-AGGREGATS-DUP)
  // ------------------------------------------------------------
  // Dégradation honnête : un match sans chronologie n'ajoute AUCUN chiffre
  // (compté nbRenseignes, jamais un faux 0). cartons = libellé contient 'carton'.
  // ============================================================
  function _libelleObs(oid) {
    // Réutilise SuiviObs si l'éditeur est chargé sur la page ; sinon repli null.
    if (typeof window !== 'undefined' && window.SuiviObs && typeof window.SuiviObs.libelle === 'function') {
      return window.SuiviObs.libelle(oid);
    }
    return null;
  }
  function _estCarton(oid) {
    if (OBS_CARTONS[oid]) return true;   // v1.4 — par identifiant (fiable)
    var info = _libelleObs(oid);
    var lib = (info && info.libelle ? info.libelle : '').toLowerCase();
    return lib.indexOf('carton') !== -1;
  }

  function agregerEquipe(evenements) {
    var hub = _hub();
    var base = {
      momTotal: 0, advTotal: 0, nbMatchs: (evenements || []).length, nbRenseignes: 0,
      essaisNous: 0, essaisAdv: 0, cartons: 0, v: 0, n: 0, d: 0,
      meleeG: 0, meleeP: 0, toucheG: 0, toucheP: 0, parJoueur: {}, indispo: false
    };
    if (!hub || typeof hub.getChronologieRencontreCoach !== 'function') {
      base.indispo = true; return Promise.resolve(base);
    }
    if (!evenements || evenements.length === 0) return Promise.resolve(base);

    return Promise.all(evenements.map(function (evt) {
      return chargerChrono(evt);   // v1.4 — cache partagé
    })).then(function (parMatch) {
      parMatch.forEach(function (arr) {
        var eff = arr.filter(function (l) { return l && l.annule !== true; });
        if (eff.length === 0) return; // match non renseigné → rien (honnête)
        base.nbRenseignes += 1;
        var mom = 0, adv = 0;
        eff.forEach(function (l) {
          var advLigne = (l.equipe_concernee === 'adverse');
          var oid = l.observable_id;
          var pts = (typeof l.valeur_points === 'number') ? l.valeur_points : 0;
          if (pts) { if (advLigne) adv += pts; else mom += pts; }
          if (oid === OBS_ESSAI) { if (advLigne) base.essaisAdv += 1; else base.essaisNous += 1; }
          if (!advLigne && _estCarton(oid)) base.cartons += 1;
          var cq = _conqueteNous(l);
          if (cq) {
            if (cq.phase === 'melee') { if (cq.pourNous) base.meleeG += 1; else base.meleeP += 1; }
            else { if (cq.pourNous) base.toucheG += 1; else base.toucheP += 1; }
          } else if (!advLigne) {
            if (oid === OBS_MELEE_G) base.meleeG += 1;
            else if (oid === OBS_MELEE_P) base.meleeP += 1;
            else if (oid === OBS_TOUCHE_G) base.toucheG += 1;
            else if (oid === OBS_TOUCHE_P) base.toucheP += 1;
          }
          if (!advLigne && l.joueur_uuid) {
            if (!base.parJoueur[l.joueur_uuid]) base.parJoueur[l.joueur_uuid] = { pts: 0, essais: 0 };
            if (pts) base.parJoueur[l.joueur_uuid].pts += pts;
            if (oid === OBS_ESSAI) base.parJoueur[l.joueur_uuid].essais += 1;
          }
        });
        base.momTotal += mom; base.advTotal += adv;
        if (mom > adv) base.v += 1; else if (mom < adv) base.d += 1; else base.n += 1;
      });
      return base;
    });
  }

  // ============================================================
  // TEMPS DE JEU (pt 60) — par joueur, agrégé sur les matchs de la base.
  // out_chrono_complet=false partout aujourd'hui → minutes NULL → « — ».
  // Retourne { parJoueur:{joueurId:{minutes, chronoComplets, matchsChrono}},
  //            auMoinsUnChrono:bool }.
  // ============================================================
  // v1.4 (S4) — seuls les matchs RÉELLEMENT SUIVIS (au moins une ligne de
  // chronologie active) comptent : la RPC renvoie « complet » dès que les
  // durées sont connues, même sans aucune saisie. parEvt = minutes par match.
  function agregerTempsDeJeu(evenements) {
    var hub = _hub();
    var out = { parJoueur: {}, auMoinsUnChrono: false };
    if (!hub || typeof hub.getTempsDeJeuRencontre !== 'function' || !evenements || !evenements.length) {
      return Promise.resolve(out);
    }
    return Promise.all(evenements.map(function (evt) {
      return chargerChrono(evt).then(function (chrono) {
        if (!chrono.length) return [];   // match non suivi → rien (jamais un faux chiffre)
        return Promise.resolve(hub.getTempsDeJeuRencontre(evt))
          .then(function (res) { return (res && res.ok && Array.isArray(res.data)) ? res.data : []; })
          .catch(function () { return []; });
      });
    })).then(function (parMatch) {
      parMatch.forEach(function (lignes, i) {
        var evt = evenements[i];
        lignes.forEach(function (l) {
          var jid = l.joueur_id || l.out_joueur_id || l.personne_id;
          if (!jid) return;
          if (!out.parJoueur[jid]) out.parJoueur[jid] = { minutes: 0, chronoComplets: 0, matchsChrono: 0, parEvt: {} };
          var rec = out.parJoueur[jid];
          var complet = (l.out_chrono_complet === true);
          if (complet) {
            out.auMoinsUnChrono = true;
            rec.chronoComplets += 1;
            var m = Number(l.out_minutes_jeu);
            if (!isFinite(m)) m = 0;
            rec.minutes += m;
            rec.matchsChrono += 1;
            rec.parEvt[evt] = m;
          }
        });
      });
      return out;
    });
  }

  function fmtTempsJeu(rec) {
    // Dégradation honnête (D-FICHE-D) : jamais 0 si aucun chrono complet.
    if (!rec || rec.chronoComplets === 0) return '—';
    return rec.minutes + ' min';
  }

  // ============================================================
  // OBJET 1 — FICHE STATS JOUEUR (famille)
  // ------------------------------------------------------------
  // Agrège un joueur sur TOUTE sa saison via listComposMatchDuJoueur (pt 61,
  // wrapper v1.48) : ses lignes de compo match mom actives, toutes bases
  // confondues, sans jointure equipe_id (D-FICHE-B). Entrée = ?joueur_id= seul.
  // ============================================================
  function _agregerJoueurSaison(lignes) {
    // lignes = sortie listComposMatchDuJoueur (1 ligne = 1 présence en compo
    // match). COUNT de lignes (pas distinct) : 1 ligne ⇒ 1 match (S61.6 : 4
    // lignes = 4 compos match distinctes pour ce joueur).
    var rec = { postes: {}, matchs: 0, titulaire: 0, remplacant: 0, depannage: false };
    var evenements = [];
    var seenEvt = {};
    (Array.isArray(lignes) ? lignes : []).forEach(function (l) {
      rec.matchs += 1;
      if (l.role === 'titulaire') rec.titulaire += 1;
      else if (l.role === 'remplacant') rec.remplacant += 1;
      if (l.poste_id) rec.postes[l.poste_id] = (rec.postes[l.poste_id] || 0) + 1;
      if (l.est_depannage_hors_categorie === true) rec.depannage = true;
      var c = l.compositions || {};
      if (c.evenement_id && !seenEvt[c.evenement_id]) {
        seenEvt[c.evenement_id] = true;
        evenements.push(c.evenement_id);
      }
    });
    return { rec: rec, evenements: evenements };
  }

  // v1.4 (S3) — faits de jeu d'UN joueur sur les chronologies des matchs
  // retenus. Lignes de NOTRE équipe attribuées au joueur (joueur_uuid).
  function _faitsJoueur(joueurId, evenements, chronos) {
    var f = { pts: 0, essais: 0, transfo: [0, 0], penalite: [0, 0], drops: 0,
              blanc: 0, jaune: 0, rouge: 0, fautes: 0, enAvant: 0, passeAvant: 0, parEvt: {},
              pied: [0, 0], piedCtx: {},     // v1.6 — [réussis, tentés]
              marq: 0, marqDet: {} };        // v1.7 — actions marquantes
    evenements.forEach(function (evt, i) {
      var pe = { pts: 0 };
      (chronos[i] || []).forEach(function (l) {
        if (l.equipe_concernee === 'adverse') return;
        if (l.joueur_uuid !== joueurId) {
          // v1.8 (D2-A) — faute à plusieurs : comptée aussi pour les associés.
          if (String(l.observable_id || '').indexOf(PREFIXE_FAUTE) === 0 &&
              Array.isArray(l.joueurs_associes) && l.joueurs_associes.indexOf(joueurId) >= 0) f.fautes += 1;
          return;
        }
        var oid = l.observable_id || '';
        var pts = (typeof l.valeur_points === 'number') ? l.valeur_points : 0;
        f.pts += pts; pe.pts += pts;
        // v1.9 (CODAGE-VIDEO D5) — gestes notés sur la vidéo.
        if (oid === 'obs-A-geste-duel-3') {   // un franchissement = duel 3
          f.marq += 1; f.marqDet['obs-A-marq-franchissement'] = (f.marqDet['obs-A-marq-franchissement'] || 0) + 1;
        }
        var gp = /^obs-A-geste-pied-([0-3])$/.exec(oid);
        if (gp) { f.pied[1] += 1; if (+gp[1] >= 2) f.pied[0] += 1; }
        if (oid === OBS_ESSAI) f.essais += 1;
        else if (oid === 'obs-A-transfo') { f.transfo[0] += 1; f.transfo[1] += 1; }
        else if (oid === 'obs-A-transfo-ratee') f.transfo[1] += 1;
        else if (oid === 'obs-A-penalite') { f.penalite[0] += 1; f.penalite[1] += 1; }
        else if (oid === 'obs-A-penalite-ratee') f.penalite[1] += 1;
        else if (oid === 'obs-A-drop') f.drops += 1;
        else if (OBS_CARTONS[oid]) f[OBS_CARTONS[oid]] += 1;
        else if (oid.indexOf(PREFIXE_FAUTE) === 0) f.fautes += 1;
        else if (oid === 'obs-A-en-avant') f.enAvant += 1;
        else if (oid === 'obs-A-passe-avant') f.passeAvant += 1;
        else if (oid.indexOf(PREFIXE_MARQ) === 0) { f.marq += 1; f.marqDet[oid] = (f.marqDet[oid] || 0) + 1; }   // v1.7
        else {
          var mp = RE_PIED.exec(oid);   // v1.6 — jeu au pied
          if (mp) {
            var pc = f.piedCtx[mp[1]] || (f.piedCtx[mp[1]] = [0, 0]);
            f.pied[1] += 1; pc[1] += 1;
            if (mp[2] === 'reussi') { f.pied[0] += 1; pc[0] += 1; }
          }
        }
      });
      f.parEvt[evt] = pe;
    });
    return f;
  }

  // v1.4 — « M16 : depuis le 3 oct. 2026 » par catégorie rencontrée.
  function _periodeTexte(meta, ids) {
    var vus = {}, parts = [];
    ids.forEach(function (id) {
      var m = meta[id];
      if (!m || !m.categorie_code || vus[m.categorie_code]) return;
      vus[m.categorie_code] = true;
      parts.push(m.categorie_code + ' depuis le ' + fmtDate(m.date_depart));
    });
    return parts.join(' · ');
  }

  function renderFicheJoueur(joueurId, mount) {
    var el = (typeof mount === 'string') ? document.getElementById(mount) : mount;
    if (!el) return Promise.resolve();
    if (!joueurId) { el.innerHTML = _bloc('Paramètre manquant', '<p>Aucun joueur indiqué (?joueur_id=).</p>'); return Promise.resolve(); }
    el.innerHTML = '<p class="ss-load">Chargement de la fiche…</p>';

    var hub = _hub();
    return chargerPostes().then(function () {
      var pDetail = (hub && typeof hub.getJoueurDetail === 'function')
        ? Promise.resolve(hub.getJoueurDetail(joueurId)).catch(function () { return null; })
        : Promise.resolve(null);
      var pNoms = resoudreNoms([joueurId]);
      var pLignes = (hub && typeof hub.listComposMatchDuJoueur === 'function')
        ? Promise.resolve(hub.listComposMatchDuJoueur(joueurId)).catch(function () { return []; })
        : Promise.resolve([]);
      return Promise.all([pDetail, pNoms, pLignes]);
    }).then(function (r) {
      var detail = r[0];
      var noms = r[1] || new Map();
      var toutes = r[2] || [];
      var nm = noms.get(joueurId) || {};
      var nom = (detail && detail.nom) || nm.nom || '';
      var prenom = (detail && detail.prenom) || nm.prenom || '';
      var label = labelJoueur(nom, prenom) || ('#' + String(joueurId).slice(0, 8));
      var evtsTous = toutes.map(function (l) { return (l.compositions || {}).evenement_id; });

      // v1.4 (S2) — périmètre : saison active, à partir de la date de départ
      // de la catégorie du match.
      return filtrerDansStats(evtsTous).then(function (F) {
        var gardes = {};
        F.ids.forEach(function (id) { gardes[id] = true; });
        var lignes = toutes.filter(function (l) { return gardes[(l.compositions || {}).evenement_id]; });
        var agg = _agregerJoueurSaison(lignes);
        var rec = agg.rec;
        var periode = F.filtre ? _periodeTexte(F.meta, F.ids.length ? F.ids : F.exclus) : '';
        var nbExclus = toutes.length - lignes.length;

        el.innerHTML =
          '<header class="ss-fiche-head">' +
            '<h1>' + escapeHtml(label) + '</h1>' +
            '<p class="ss-sub">Saison en cours' + (periode ? ' · ' + escapeHtml(periode) : '') + '</p>' +
          '</header>' +
          '<div id="ss-fiche-body"><p class="ss-load">Calcul des statistiques…</p></div>';
        var body = document.getElementById('ss-fiche-body');

        // v1.7 — libellés des actions marquantes ajoutées (catégories des matchs).
        var catsMarq = [];
        agg.evenements.forEach(function (evt) {
          var c = (F.meta[evt] || {}).categorie_id;
          if (c && catsMarq.indexOf(c) < 0) catsMarq.push(c);
        });
        return Promise.all([
          agregerTempsDeJeu(agg.evenements),
          Promise.all(agg.evenements.map(chargerChrono)),
          chargerNiveaux(agg.evenements),
          chargerLibMarq(catsMarq).catch(function () { return null; })
        ]).then(function (rr) {
          var tdj = rr[0], chronos = rr[1], niveaux = rr[2] || {};
          var recT = tdj.parJoueur[joueurId] || null;

          // v1.5 (N3) — regroupement par niveau (équipe engagée), ordonné
          // par numéro d'équipe (1 = Nationale, 2 = Régionale…).
          var NIV = {}, ordre = [];
          function niv(evt) {
            var n = niveaux[evt] || {};
            var k = n.equipe_id || '_';
            if (!NIV[k]) {
              NIV[k] = { lib: n.equipe_libelle || 'Niveau non déterminé', num: (typeof n.numero_equipe === 'number' ? n.numero_equipe : 99),
                         evts: [], chronos: [], matchs: 0, tit: 0, rempl: 0 };
              ordre.push(k);
            }
            return NIV[k];
          }
          agg.evenements.forEach(function (evt, i) { var N = niv(evt); N.evts.push(evt); N.chronos.push(chronos[i]); });
          lignes.forEach(function (l) {
            var N = niv((l.compositions || {}).evenement_id);
            N.matchs += 1;
            if (l.role === 'titulaire') N.tit += 1; else if (l.role === 'remplacant') N.rempl += 1;
          });
          ordre.sort(function (x, y) { return NIV[x].num - NIV[y].num; });
          var cols = ordre.map(function (k) {
            var N = NIV[k];
            N.faits = _faitsJoueur(joueurId, N.evts, N.chronos);
            N.suivis = N.chronos.filter(function (c) { return (c || []).length > 0; }).length;
            N.min = 0; N.nbMin = 0;
            N.evts.forEach(function (evt) {
              if (recT && recT.parEvt && typeof recT.parEvt[evt] === 'number') { N.min += recT.parEvt[evt]; N.nbMin += 1; }
            });
            return N;
          });
          var faitsTous = _faitsJoueur(joueurId, agg.evenements, chronos);

          // §2 Postes occupés (ordonnés par numero_xv)
          var postesIds = Object.keys(rec.postes).sort(function (a, b) { return numeroXvPoste(a) - numeroXvPoste(b); });
          var postesHtml = postesIds.length
            ? '<ul class="ss-list">' + postesIds.map(function (pid) {
                return '<li>' + escapeHtml(libellePoste(pid)) + ' · <strong>' + rec.postes[pid] + '</strong> match' + (rec.postes[pid] > 1 ? 's' : '') + '</li>';
              }).join('') + '</ul>' + (rec.depannage ? '<p class="ss-flag">⚠️ A dépanné hors catégorie sur la saison.</p>' : '')
            : '<p class="ss-attente">Aucune apparition en feuille de match sur la période.</p>';

          var notes = (nbExclus > 0 ? '<p class="ss-attente">' + nbExclus + ' feuille' + (nbExclus > 1 ? 's' : '') +
              ' de match hors période (saison précédente ou avant la date de départ) non comptée' + (nbExclus > 1 ? 's' : '') + '.</p>' : '') +
            (F.filtre ? '' : '<p class="ss-flag">⚠️ Filtre de période indisponible : toutes les feuilles sont comptées.</p>');

          body.innerHTML =
            _bloc('Postes occupés', postesHtml) +
            (cols.length
              ? _sectionParticipation(cols, notes) + _sectionFaitsNiveaux(cols)
              : _bloc('Matchs en compo', '<p><strong>0</strong> match en compo sur la période.</p>' + notes)) +
            _sectionDetailMatchs(agg.evenements, F.meta, chronos, faitsTous, recT, niveaux) +
            _sectionAssiduite();
        });
      });
    }).catch(function (e) {
      if (typeof console !== 'undefined') console.error('StatsSaison.renderFicheJoueur', e);
      el.innerHTML = _bloc('Erreur', '<p>Impossible de charger la fiche.</p>');
    });
  }

  // v1.5 (N3) — tableau « niveau en colonnes ». Total : participation seule.
  function _tableNiveaux(cols, lignes, total) {
    var h = '<table class="ss-table"><thead><tr><th></th>' +
      cols.map(function (N) { return '<th class="ss-num">' + escapeHtml(N.lib) + '</th>'; }).join('') +
      (total ? '<th class="ss-num">Total</th>' : '') + '</tr></thead><tbody>';
    lignes.forEach(function (L) {
      h += '<tr><td>' + escapeHtml(L.lib) + '</td>' +
        cols.map(function (N) { return '<td class="ss-num">' + L.val(N) + '</td>'; }).join('') +
        (total ? '<td class="ss-num"><strong>' + (L.total ? L.total() : '') + '</strong></td>' : '') + '</tr>';
    });
    return h + '</tbody></table>';
  }
  function _sectionParticipation(cols, notes) {
    var plusieurs = cols.length > 1;
    function somme(f) { return cols.reduce(function (a, N) { return a + f(N); }, 0); }
    function fmtMin(m, n) { return n ? (m + ' min') : '—'; }
    var lignes = [
      { lib: 'Matchs en compo', val: function (N) { return N.matchs; }, total: function () { return somme(function (N) { return N.matchs; }); } },
      { lib: 'Titulaire / remplaçant', val: function (N) { return N.tit + ' / ' + N.rempl; },
        total: function () { return somme(function (N) { return N.tit; }) + ' / ' + somme(function (N) { return N.rempl; }); } },
      { lib: 'Matchs suivis', val: function (N) { return N.suivis; }, total: function () { return somme(function (N) { return N.suivis; }); } },
      { lib: 'Temps de jeu', val: function (N) { return fmtMin(N.min, N.nbMin); },
        total: function () { return fmtMin(somme(function (N) { return N.min; }), somme(function (N) { return N.nbMin; })); } },
      { lib: 'Moyenne par match suivi', val: function (N) { return N.nbMin ? (Math.round(N.min / N.nbMin) + ' min') : '—'; },
        total: function () { var n = somme(function (N) { return N.nbMin; }); return n ? (Math.round(somme(function (N) { return N.min; }) / n) + ' min') : '—'; } }
    ];
    return _bloc('Matchs et temps de jeu', _tableNiveaux(cols, lignes, plusieurs) +
      '<p class="ss-attente">Temps de jeu compté sur les seuls matchs suivis (saisie, VEO ou import FFR).</p>' + notes);
  }
  // v1.5 (N3) — performances par niveau, JAMAIS additionnées.
  function _sectionFaitsNiveaux(cols) {
    var suivis = cols.reduce(function (a, N) { return a + N.suivis; }, 0);
    if (!suivis) {
      return _bloc('Faits de jeu',
        '<p class="ss-attente">Aucun match suivi sur la période : les faits de jeu apparaîtront dès qu\'un match sera saisi.</p>');
    }
    function ratio(t) { return t[1] ? (t[0] + ' / ' + t[1] + ' (' + Math.round(100 * t[0] / t[1]) + ' %)') : '—'; }
    function si(N, v) { return N.suivis ? v : '—'; }
    var lignes = [
      { lib: 'Points', val: function (N) { return si(N, N.faits.pts); } },
      { lib: 'Essais', val: function (N) { return si(N, N.faits.essais); } },
      { lib: 'Transformations', val: function (N) { return si(N, ratio(N.faits.transfo)); } },
      { lib: 'Pénalités', val: function (N) { return si(N, ratio(N.faits.penalite)); } },
      { lib: 'Drops', val: function (N) { return si(N, N.faits.drops); } },
      { lib: 'Cartons (blanc / jaune / rouge)', val: function (N) { return si(N, N.faits.blanc + ' / ' + N.faits.jaune + ' / ' + N.faits.rouge); } },
      { lib: 'Fautes', val: function (N) { return si(N, N.faits.fautes); } },
      { lib: 'En-avant', val: function (N) { return si(N, N.faits.enAvant); } },
      { lib: 'Passes en avant', val: function (N) { return si(N, N.faits.passeAvant); } },
      // v1.6 — jeu au pied (réussis / tentés).
      { lib: 'Jeu au pied (réussis / tentés)', val: function (N) { return si(N, ratio(N.faits.pied)); } },
      { lib: 'Contextes au pied', val: function (N) {
          if (!N.suivis) return '—';
          var parts = ORDRE_PIED.filter(function (c) { return N.faits.piedCtx[c]; }).map(function (c) {
            var t = N.faits.piedCtx[c];
            return escapeHtml(CTX_PIED[c] || c) + ' ' + t[0] + '/' + t[1];
          });
          return parts.length ? '<small>' + parts.join('<br>') + '</small>' : '—';
        } },
      // v1.7 — actions marquantes.
      { lib: 'Actions marquantes', val: function (N) { return si(N, N.faits.marq); } },
      { lib: 'Détail des actions marquantes', val: function (N) {
          if (!N.suivis) return '—';
          var d = N.faits.marqDet;
          var parts = Object.keys(d).sort(function (a, b) { return d[b] - d[a]; }).map(function (oid) {
            return escapeHtml(_libMarq(oid)) + ' ' + d[oid];
          });
          return parts.length ? '<small>' + parts.join('<br>') + '</small>' : '—';
        } }
    ];
    return _bloc('Faits de jeu', _tableNiveaux(cols, lignes, false) +
      '<p class="ss-attente">' + (cols.length > 1 ? 'Les performances ne s\'additionnent pas d\'un niveau à l\'autre. ' : '') +
      'Seuls les faits attribués au joueur sont comptés (une faute saisie « équipe » ne l\'est pas).</p>');
  }
  // v1.4 (S3) / v1.5 — une ligne par match retenu, étiquetée par niveau.
  function _sectionDetailMatchs(evenements, meta, chronos, f, recT, niveaux) {
    if (!evenements.length) return '';
    var rows = evenements.map(function (evt, i) {
      var m = meta[evt] || {};
      var n = (niveaux || {})[evt] || {};
      return { d: m.date_match || '', lib: m.adversaire_nom ? ('vs ' + m.adversaire_nom) : (m.libelle || 'Match'),
               niv: n.equipe_libelle || '',
               suivi: (chronos[i] || []).length > 0,
               min: (recT && recT.parEvt && typeof recT.parEvt[evt] === 'number') ? recT.parEvt[evt] : null,
               pts: (f && f.parEvt[evt]) ? f.parEvt[evt].pts : 0 };
    }).sort(function (a, b) { return a.d < b.d ? -1 : (a.d > b.d ? 1 : 0); });
    return _bloc('Détail par match', '<ul class="ss-list">' + rows.map(function (r) {
      var info = r.suivi
        ? ((r.min !== null ? r.min + ' min' : 'temps de jeu indisponible') + ' · ' + r.pts + ' pt' + (r.pts > 1 ? 's' : ''))
        : 'non suivi';
      return '<li>' + (r.niv ? '<span class="ss-niv">' + escapeHtml(r.niv) + '</span> ' : '') +
        escapeHtml(fmtDate(r.d)) + ' · ' + escapeHtml(r.lib) + ' — <strong>' + escapeHtml(info) + '</strong></li>';
    }).join('') + '</ul>');
  }
  function _sectionAssiduite() {
    return _bloc('Assiduité',
      '<p class="ss-attente">À constituer : la prise de présence n\'est pas encore activée.</p>');
  }

  function _bloc(titre, corpsHtml) {
    return '<section class="ss-bloc"><h2>' + escapeHtml(titre) + '</h2>' + corpsHtml + '</section>';
  }

  // ============================================================
  // OBJET 2 — VUE PILOTAGE (équipe + effectif)
  // ============================================================
  function renderPilotage(baseId, mount) {
    var el = (typeof mount === 'string') ? document.getElementById(mount) : mount;
    if (!el) return Promise.resolve();
    if (!baseId) { el.innerHTML = _bloc('Paramètre manquant', '<p>Aucune feuille de base indiquée (?compo_base=).</p>'); return Promise.resolve(); }
    el.innerHTML = '<p class="ss-load">Chargement du pilotage…</p>';

    return chargerPostes().then(function () {
      return agregerEffectifSaison(baseId);
    }).then(function (effectif) {
      var joueurIds = Object.keys(effectif.parJoueur);
      return Promise.all([
        agregerEquipe(effectif.evenements),
        agregerTempsDeJeu(effectif.evenements),
        resoudreNoms(joueurIds)
      ]).then(function (r) {
        var equipe = r[0], tdj = r[1], noms = r[2] || new Map();
        _peindrePilotage(el, effectif, equipe, tdj, noms);
      });
    }).catch(function (e) {
      if (typeof console !== 'undefined') console.error('StatsSaison.renderPilotage', e);
      el.innerHTML = _bloc('Erreur', '<p>Impossible de charger la vue pilotage.</p>');
    });
  }

  function _peindrePilotage(el, effectif, equipe, tdj, noms) {
    // ----- Étage ÉQUIPE -----
    var renseignes = equipe.nbRenseignes;
    var equipeHtml;
    if (equipe.indispo) {
      equipeHtml = '<p class="ss-attente">Agrégat d\'équipe indisponible (suivi non chargé).</p>';
    } else if (renseignes === 0) {
      equipeHtml = '<p class="ss-attente">Aucun match suivi sur ce périmètre. Les indicateurs d\'équipe se constitueront au fil des matchs renseignés (' + equipe.nbMatchs + ' match' + (equipe.nbMatchs > 1 ? 's' : '') + ' au calendrier).</p>';
    } else {
      var diff = equipe.momTotal - equipe.advTotal;
      equipeHtml =
        '<div class="ss-kpis">' +
          _kpi('Bilan', equipe.v + 'V · ' + equipe.n + 'N · ' + equipe.d + 'D') +
          _kpi('Points', equipe.momTotal + ' / ' + equipe.advTotal) +
          _kpi('Différentiel', (diff >= 0 ? '+' : '') + diff) +
          _kpi('Essais', equipe.essaisNous + ' / ' + equipe.essaisAdv) +
          _kpi('Mêlées G/P', equipe.meleeG + ' / ' + equipe.meleeP) +
          _kpi('Touches G/P', equipe.toucheG + ' / ' + equipe.toucheP) +
          _kpi('Cartons', String(equipe.cartons)) +
        '</div>' +
        '<p class="ss-note">' + renseignes + ' / ' + equipe.nbMatchs + ' match' + (equipe.nbMatchs > 1 ? 's' : '') + ' renseigné' + (renseignes > 1 ? 's' : '') + '. Les matchs non suivis ne sont pas comptés (aucun faux 0).</p>' +
        '<p class="ss-attente">Enrichissement pédagogique (observables Cat B) : mécanisme prêt, saisi à ce jour sur le seul match test — donnée de saison à venir.</p>';
    }

    // ----- Étage JOUEUR (effectif triable) -----
    var lignes = Object.keys(effectif.parJoueur).map(function (jid) {
      var rec = effectif.parJoueur[jid];
      var nm = noms.get(jid) || {};
      var label = labelJoueur(nm.nom, nm.prenom) || ('#' + String(jid).slice(0, 8));
      var pp = postePrincipal(rec.postes);
      var recT = tdj.parJoueur[jid] || null;
      return {
        label: label,
        poste: pp ? libellePoste(pp) : '—',
        posteNum: pp ? numeroXvPoste(pp) : 9999,
        matchs: rec.matchs,
        titulaire: rec.titulaire,
        minutesVal: (recT && recT.chronoComplets > 0) ? recT.minutes : -1, // -1 = non chrono (tri en bas)
        minutesAff: fmtTempsJeu(recT)
      };
    });
    // Tri central visé = par temps de jeu (repérer les peu utilisés). Les non
    // chronométrés (-1) restent groupés ; tant que rien n'est chrono, le tri par
    // défaut retombe sur matchs en compo (proxy d'activité).
    var auMoinsUnChrono = tdj.auMoinsUnChrono;
    lignes.sort(function (a, b) {
      if (auMoinsUnChrono) {
        if (b.minutesVal !== a.minutesVal) return b.minutesVal - a.minutesVal;
      }
      if (b.matchs !== a.matchs) return b.matchs - a.matchs;
      return a.posteNum - b.posteNum;
    });

    var corpsLignes = lignes.length ? lignes.map(function (l) {
      return '<tr>' +
        '<td>' + escapeHtml(l.label) + '</td>' +
        '<td>' + escapeHtml(l.poste) + '</td>' +
        '<td class="ss-num">' + l.matchs + '</td>' +
        '<td class="ss-num">' + l.titulaire + '</td>' +
        '<td class="ss-num">' + escapeHtml(l.minutesAff) + '</td>' +
      '</tr>';
    }).join('') : '<tr><td colspan="5" class="ss-attente">Aucun joueur en feuille de match sur ce périmètre.</td></tr>';

    var tjEntete = auMoinsUnChrono ? 'Temps de jeu' : 'Temps de jeu (à venir)';
    var effectifHtml =
      '<table class="ss-table"><thead><tr>' +
        '<th>Joueur</th><th>Poste principal</th><th class="ss-num">Matchs</th><th class="ss-num">Titulaire</th><th class="ss-num">' + tjEntete + '</th>' +
      '</tr></thead><tbody>' + corpsLignes + '</tbody></table>' +
      (auMoinsUnChrono ? '' : '<p class="ss-note">Le tri par temps de jeu s\'activera dès le 1ᵉʳ match chronométré ; tri actuel = matchs en compo.</p>');

    el.innerHTML =
      '<header class="ss-pilot-head"><h1>Pilotage de saison</h1><p class="ss-sub" id="ss-pilot-soustitre">vue staff + équipe</p></header>' +
      '<section class="ss-bloc ss-bloc--equipe"><h2>Niveau équipe</h2>' + equipeHtml + '</section>' +
      '<section class="ss-bloc ss-bloc--effectif"><h2>Effectif</h2>' + effectifHtml + '</section>' +
      (effectif.exclus ? '<p class="ss-note">' + effectif.exclus + ' match' + (effectif.exclus > 1 ? 's' : '') +
        ' hors période (avant la date de départ de la catégorie ou hors saison) non compté' + (effectif.exclus > 1 ? 's' : '') + '.</p>' : '');

    // Résout le vrai libellé de la catégorie pilotée et préfixe le
    // sous-titre (« M14 · vue staff + équipe »). Post-render async,
    // dégradation honnête : si le libellé est introuvable, le
    // sous-titre reste neutre (« vue staff + équipe »), jamais un
    // « M14 » faux quand on pilote une autre catégorie.
    // v1.4 — categorieId n'était pas défini ici (ReferenceError) : on prend
    // la catégorie des matchs retenus (meta_evenements_stats).
    _libelleCategorie(effectif.categorieId || null).then(function (lib) {
      if (!lib) return;
      var st = document.getElementById('ss-pilot-soustitre');
      if (st) st.textContent = lib + ' · vue staff + équipe';
    });
  }

  // v1.4 (S1) — réglage de la date de départ des stats de la catégorie.
  // Écriture réservée (RPC enregistrer_debut_stats : admin, bureau ou
  // référent de la catégorie) ; un refus est affiché tel quel.
  function _peindreDebutStats(el, categorieId) {
    var box = document.getElementById('ss-debut-stats');
    var hub = _hub();
    if (!box) return;
    if (!hub || typeof hub.listerDebutStats !== 'function') { box.parentNode.removeChild(box); return; }
    Promise.resolve(hub.listerDebutStats()).then(function (res) {
      var r = (res && res.ok) ? (res.data || []).filter(function (x) { return x.categorie_id === categorieId; })[0] : null;
      if (!r) { box.innerHTML = '<p class="ss-attente">Période des statistiques indisponible.</p>'; return; }
      box.innerHTML =
        '<h2>Période des statistiques</h2>' +
        '<p>Saison ' + escapeHtml(r.saison_code || '') + ' : matchs comptés à partir du <strong>' + escapeHtml(fmtDate(r.date_effective)) + '</strong>' +
        (r.date_reglee ? '' : ' (début de saison)') + '.</p>' +
        '<div style="display:flex;gap:.5rem;flex-wrap:wrap;align-items:center;margin-top:.5rem">' +
          '<input type="date" id="ss-debut-date" value="' + escapeHtml(r.date_effective || '') + '" min="' + escapeHtml(r.saison_debut || '') +
            '" max="' + escapeHtml(r.saison_fin || '') + '" style="padding:.3rem .5rem;border:1px solid #d8dee5;border-radius:6px">' +
          '<button type="button" id="ss-debut-ok" style="padding:.35rem .8rem;border-radius:6px;border:1px solid #2D7D46;background:#2D7D46;color:#fff;cursor:pointer">Enregistrer</button>' +
          (r.date_reglee ? '<button type="button" id="ss-debut-raz" style="padding:.35rem .8rem;border-radius:6px;border:1px solid #d8dee5;background:#fff;cursor:pointer">Revenir au début de saison</button>' : '') +
          '<span id="ss-debut-msg" class="ss-note" style="margin:0"></span>' +
        '</div>' +
        '<p class="ss-note">Les matchs antérieurs (présaison) restent dans le Hub ; ils ne comptent simplement pas dans les statistiques.</p>';
      function enregistrer(val) {
        var msg = document.getElementById('ss-debut-msg');
        if (msg) msg.textContent = 'Enregistrement…';
        Promise.resolve(hub.enregistrerDebutStats(categorieId, val)).then(function (w) {
          if (!w || !w.ok) { if (msg) msg.textContent = '⚠ ' + ((w && w.error) || 'Enregistrement impossible'); return; }
          _metaCache = {};   // la règle a changé : métadonnées à relire
          renderPilotageCategorie(categorieId, el);
        });
      }
      document.getElementById('ss-debut-ok').addEventListener('click', function () {
        var v = document.getElementById('ss-debut-date').value;
        if (!v) return;
        enregistrer(v);
      });
      var raz = document.getElementById('ss-debut-raz');
      if (raz) raz.addEventListener('click', function () { enregistrer(null); });
    }).catch(function () { box.innerHTML = '<p class="ss-attente">Période des statistiques indisponible.</p>'; });
  }

  function _kpi(label, valeur) {
    return '<div class="ss-kpi"><span class="ss-kpi__v">' + escapeHtml(valeur) + '</span><span class="ss-kpi__l">' + escapeHtml(label) + '</span></div>';
  }

  // ============================================================
  // PILOTAGE CATÉGORIE (pt 63) — collectif M14, toutes équipes
  // ------------------------------------------------------------
  // Maille = la catégorie (N équipes), pas une compo de base. Source
  // des lignes = RPC pilotage_categorie_lignes via SupabaseHub
  // .listPilotageCategorie (poste DÉJÀ résolu : numero_xv + poste_court).
  // Dénominateur = collectif N1 (D-PILOT-CAT-2), chargé en best-effort
  // (chaîne saison active → entente → collectif) ; si indisponible,
  // dégradation honnête (on affiche les joueurs vus, note explicite).
  // Compétition uniquement (la RPC ne renvoie que type_compo='match').
  // Ventilation par joueur : équipe × rôle × poste (idée Manu, S6/S10).
  // ============================================================

  // Agrège les lignes brutes de la RPC en { parJoueur, equipes, nbMatchs }.
  // - matchs distincts par joueur = nb d'evenement_id distincts (rotation
  //   intra-match → plusieurs lignes même évènement, on dédoublonne).
  // - parEquipe[nom] = { matchs(set evt), titulaire, remplacant, postes{} }.
  function _agregerCategorie(lignes) {
    var parJoueur = {};
    var equipesSet = {};
    var evtGlobal = {};
    var evtParEquipe = {}; // equipe_nom -> { evt_id: true } (pt 65, stats équipe)
    (Array.isArray(lignes) ? lignes : []).forEach(function (l) {
      var jid = l.joueur_id;
      if (!jid) return;
      var eq = l.equipe_nom || '—';
      equipesSet[eq] = true;
      if (l.evenement_id) evtGlobal[l.evenement_id] = true;
      if (l.evenement_id) {
        if (!evtParEquipe[eq]) evtParEquipe[eq] = {};
        evtParEquipe[eq][l.evenement_id] = true;
      }

      if (!parJoueur[jid]) parJoueur[jid] = { evts: {}, parEquipe: {}, depannage: false };
      var rec = parJoueur[jid];
      if (l.evenement_id) rec.evts[l.evenement_id] = true;
      if (l.depannage === true) rec.depannage = true;

      if (!rec.parEquipe[eq]) rec.parEquipe[eq] = { evts: {}, titulaire: 0, remplacant: 0, postes: {} };
      var re = rec.parEquipe[eq];
      if (l.evenement_id) re.evts[l.evenement_id] = true;
      if (l.role === 'titulaire') re.titulaire += 1;
      else if (l.role === 'remplacant') re.remplacant += 1;
      // poste résolu par la RPC : on indexe par numero_xv (ordre XV) +
      // libellé court. poste_id peut être NULL (LEFT JOIN) → on ignore.
      if (l.poste_id) {
        var key = (typeof l.numero_xv === 'number' ? l.numero_xv : 9999) + '|' + (l.poste_court || '?');
        re.postes[key] = (re.postes[key] || 0) + 1;
      }
    });
    var equipes = Object.keys(equipesSet).sort();
    return {
      parJoueur: parJoueur, equipes: equipes,
      nbMatchs: Object.keys(evtGlobal).length,
      evtParEquipe: evtParEquipe
    };
  }

  // Charge le collectif N1 (dénominateur) en best-effort. Renvoie une
  // Map<joueur_id, true> des membres actifs, OU null si indisponible.
  function _chargerCollectifN1(categorieId) {
    var hub = _hub();
    if (!hub || typeof hub.getSaisonActive !== 'function'
        || typeof hub.getEntenteCadre !== 'function'
        || typeof hub.listCollectifMembres !== 'function') {
      return Promise.resolve(null);
    }
    return Promise.resolve(hub.getSaisonActive()).then(function (saison) {
      if (!saison || !saison.id) return null;
      return Promise.resolve(hub.getEntenteCadre(categorieId, saison.id)).then(function (res) {
        if (!res || !res.ok || !res.data || !res.data.id) return null;
        return Promise.resolve(
          hub.listCollectifMembres(res.data.id, { role: 'joueur', actifsSeuls: true })
        ).then(function (membres) {
          var set = new Map();
          (Array.isArray(membres) ? membres : []).forEach(function (m) {
            if (m && m.personne_id) set.set(m.personne_id, true);
          });
          return set;
        });
      });
    }).catch(function () { return null; });
  }

  function renderPilotageCategorie(categorieId, mount) {
    var el = (typeof mount === 'string') ? document.getElementById(mount) : mount;
    if (!el) return Promise.resolve();
    if (!categorieId) {
      el.innerHTML = _bloc('Accès réservé',
        '<p>Ces informations sont réservées aux encadrants d\'une catégorie.</p>');
      return Promise.resolve();
    }
    el.innerHTML = '<p class="ss-load">Chargement du pilotage de saison…</p>';

    var hub = _hub();
    if (!hub || typeof hub.listPilotageCategorie !== 'function') {
      el.innerHTML = _bloc('Erreur', '<p>Service de pilotage indisponible.</p>');
      return Promise.resolve();
    }

    return Promise.resolve(hub.listPilotageCategorie(categorieId)).then(function (brutes) {
      brutes = Array.isArray(brutes) ? brutes : [];
      // v1.4 (S5) — périmètre des stats (saison active, date de départ).
      return filtrerDansStats(brutes.map(function (l) { return l.evenement_id; })).then(function (F) {
        var gardes = {};
        F.ids.forEach(function (id) { gardes[id] = true; });
        return { lignes: brutes.filter(function (l) { return gardes[l.evenement_id]; }), F: F };
      });
    }).then(function (P) {
      var lignes = P.lignes;
      var agg = _agregerCategorie(lignes);
      agg.categorieId = categorieId;
      agg.nbExclus = P.F.exclus.length;
      agg.filtre = P.F.filtre;
      // Charger le collectif N1 D'ABORD, puis résoudre les noms de l'UNION
      // (joueurs vus en compo + joueurs du collectif à 0 match) — sinon les
      // joueurs à 0 match, absents de agg.parJoueur, n'ont pas de nom résolu
      // et s'affichent en #id (bug pt 64 corrigé).
      // En parallèle : nombre RÉEL d'équipes de la catégorie via listEquipes
      // (pt 65). agg.equipes ne contient que les équipes VUES en compo (2),
      // alors que la catégorie en a 3 (M14-3 sans compo) ; on affiche le réel.
      return Promise.all([
        Promise.resolve(_chargerCollectifN1(categorieId)),
        (typeof hub.listEquipes === 'function'
          ? Promise.resolve(hub.listEquipes(categorieId)).catch(function () { return null; })
          : Promise.resolve(null))
      ]).then(function (r) {
        var collectifSet = r[0];
        var equipesCat = Array.isArray(r[1]) ? r[1] : null;
        // nb total d'équipes de la catégorie (repli : équipes vues en compo)
        agg.nbEquipesCategorie = equipesCat ? equipesCat.length : agg.equipes.length;
        var idsSet = {};
        Object.keys(agg.parJoueur).forEach(function (jid) { idsSet[jid] = true; });
        if (collectifSet && collectifSet.size > 0) {
          collectifSet.forEach(function (_v, jid) { idsSet[jid] = true; });
        }
        var tousIds = Object.keys(idsSet);
        // pt 65 — extension stats : agréger par équipe (V/N/D, points, faits)
        // + temps de jeu global. agregerEquipe NE distingue pas 2 équipes MOM
        // dans un même lot → on l'appelle par équipe (lots d'evt disjoints).
        var evtParEquipe = agg.evtParEquipe || {};
        var nomsEquipes = Object.keys(evtParEquipe).sort();
        var evtTous = [];
        nomsEquipes.forEach(function (eq) {
          Object.keys(evtParEquipe[eq]).forEach(function (id) { evtTous.push(id); });
        });
        var pStatsEquipes = (typeof agregerEquipe === 'function')
          ? Promise.all(nomsEquipes.map(function (eq) {
              var evts = Object.keys(evtParEquipe[eq]);
              return Promise.resolve(agregerEquipe(evts)).then(function (st) {
                return { equipe: eq, stats: st };
              }).catch(function () { return { equipe: eq, stats: null }; });
            }))
          : Promise.resolve([]);
        var pTempsJeu = (typeof agregerTempsDeJeu === 'function')
          ? Promise.resolve(agregerTempsDeJeu(evtTous)).catch(function () { return { parJoueur: {}, auMoinsUnChrono: false }; })
          : Promise.resolve({ parJoueur: {}, auMoinsUnChrono: false });

        return Promise.all([
          Promise.resolve(resoudreNoms(tousIds)),
          pStatsEquipes,
          pTempsJeu
        ]).then(function (rr) {
          var noms = rr[0] || new Map();
          // fusionner faits de jeu (essais/cartons via parJoueur de chaque équipe)
          var faitsJoueur = {}; // jid -> { essais, pts }
          (rr[1] || []).forEach(function (blocEq) {
            var pj = (blocEq.stats && blocEq.stats.parJoueur) || {};
            Object.keys(pj).forEach(function (jid) {
              if (!faitsJoueur[jid]) faitsJoueur[jid] = { essais: 0, pts: 0 };
              faitsJoueur[jid].essais += (pj[jid].essais || 0);
              faitsJoueur[jid].pts += (pj[jid].pts || 0);
            });
          });
          agg.statsEquipes = rr[1] || [];
          agg.tempsJeu = rr[2] || { parJoueur: {}, auMoinsUnChrono: false };
          agg.faitsJoueur = faitsJoueur;
          _peindrePilotageCategorie(el, agg, noms, collectifSet);
          _peindreDebutStats(el, categorieId);   // v1.4 (S1)
        });
      });
    }).catch(function (e) {
      if (typeof console !== 'undefined') console.error('StatsSaison.renderPilotageCategorie', e);
      el.innerHTML = _bloc('Erreur', '<p>Impossible de charger le pilotage de saison.</p>');
    });
  }

  function _peindrePilotageCategorie(el, agg, noms, collectifSet) {
    // résumé des postes d'une équipe : "n°9 Demi ×4, n°10 Ouv ×2"
    function postesEquipe(postesMap) {
      var keys = Object.keys(postesMap).sort(function (a, b) {
        return parseInt(a, 10) - parseInt(b, 10);
      });
      if (!keys.length) return '—';
      return keys.map(function (k) {
        var parts = k.split('|');
        var num = parts[0];
        var court = parts[1] || '?';
        var n = postesMap[k];
        var prefixe = (num !== '9999') ? ('n°' + num + ' ') : '';
        return prefixe + court + (n > 1 ? ' ×' + n : '');
      }).join(', ');
    }

    // v1.5 (N4) — temps de jeu et points par équipe (niveau).
    var ptsParEquipe = {};
    (agg.statsEquipes || []).forEach(function (b) { ptsParEquipe[b.equipe] = (b.stats && b.stats.parJoueur) || {}; });
    function perfEquipe(eq, re, jid) {
      var t = ((agg.tempsJeu && agg.tempsJeu.parJoueur) || {})[jid];
      var min = 0, n = 0;
      Object.keys(re.evts).forEach(function (evt) {
        if (t && t.parEvt && typeof t.parEvt[evt] === 'number') { min += t.parEvt[evt]; n += 1; }
      });
      var pj = (ptsParEquipe[eq] || {})[jid];
      var parts = [];
      if (n) parts.push(min + ' min');
      if (n || pj) {
        parts.push(((pj && pj.pts) || 0) + ' pt' + ((pj && pj.pts) > 1 ? 's' : ''));
        parts.push(((pj && pj.essais) || 0) + ' essai' + ((pj && pj.essais) > 1 ? 's' : ''));
      }
      return parts.length ? '<div class="ss-cat-eq__p"><strong>' + escapeHtml(parts.join(' · ')) + '</strong></div>' : '';
    }
    // détail par équipe pour un joueur
    function detailEquipes(parEquipe, jid) {
      var eqNames = Object.keys(parEquipe).sort();
      return eqNames.map(function (eq) {
        var re = parEquipe[eq];
        var nbM = Object.keys(re.evts).length;
        var roleTxt = [];
        if (re.titulaire) roleTxt.push(re.titulaire + ' tit.');
        if (re.remplacant) roleTxt.push(re.remplacant + ' rempl.');
        return '<div class="ss-cat-eq">' +
          '<span class="ss-cat-eq__nom">' + escapeHtml(eq) + '</span> ' +
          '<span class="ss-cat-eq__m">' + nbM + ' match' + (nbM > 1 ? 's' : '') + '</span> ' +
          '<span class="ss-cat-eq__r">' + escapeHtml(roleTxt.join(' · ')) + '</span>' +
          '<div class="ss-cat-eq__p">' + escapeHtml(postesEquipe(re.postes)) + '</div>' +
          perfEquipe(eq, re, jid) +
        '</div>';
      }).join('');
    }

    // construire la liste des joueurs : collectif N1 si dispo (D-PILOT-CAT-2),
    // sinon les joueurs vus. Un joueur du collectif à 0 match apparaît.
    var ids;
    var denomNote;
    if (collectifSet && collectifSet.size > 0) {
      ids = Array.from(collectifSet.keys());
      // ajouter d'éventuels joueurs vus mais hors collectif (dépannage)
      Object.keys(agg.parJoueur).forEach(function (jid) {
        if (!collectifSet.has(jid)) ids.push(jid);
      });
      denomNote = collectifSet.size + ' joueurs au collectif (N1). ' +
        'Les joueurs sans match disputé apparaissent à 0 — c\'est volontaire.';
    } else {
      ids = Object.keys(agg.parJoueur);
      denomNote = 'Effectif du collectif (N1) indisponible — liste limitée aux joueurs ayant disputé au moins un match. ' +
        Object.keys(agg.parJoueur).length + ' joueur(s) vu(s) en compétition.';
    }

    var lignes = ids.map(function (jid) {
      var rec = agg.parJoueur[jid] || { evts: {}, parEquipe: {}, depannage: false };
      var nm = noms.get(jid) || {};
      var label = labelJoueur(nm.nom, nm.prenom) || ('#' + String(jid).slice(0, 8));
      var nbM = Object.keys(rec.evts).length;
      return { label: label, nbMatchs: nbM, rec: rec, joueur_id: jid };   // v1.4 — joueur_id manquait
    });
    // tri : plus de matchs d'abord, puis alpha
    lignes.sort(function (a, b) {
      if (b.nbMatchs !== a.nbMatchs) return b.nbMatchs - a.nbMatchs;
      return a.label.localeCompare(b.label);
    });

    var nbJoues = lignes.filter(function (l) { return l.nbMatchs > 0; }).length;
    var nbZero = lignes.length - nbJoues;

    // Nombre d'équipes : réel de la catégorie (listEquipes, pt 65) ; repli sur
    // les équipes vues en compo. Mention si certaines n'ont pas encore de compo.
    var nbEqVues = agg.equipes.length;
    var nbEq = (typeof agg.nbEquipesCategorie === 'number' && agg.nbEquipesCategorie > 0)
      ? agg.nbEquipesCategorie : nbEqVues;
    var ecartEqNote = (nbEq > nbEqVues)
      ? ' ' + (nbEq - nbEqVues) + ' équipe' + ((nbEq - nbEqVues) > 1 ? 's' : '') +
        ' sans composition à ce jour.'
      : '';

    // pt 65 — temps de jeu + faits de jeu par joueur (dégradation honnête)
    var tj = (agg.tempsJeu && agg.tempsJeu.parJoueur) || {};
    var faits = agg.faitsJoueur || {};
    // NB : cartons NON ventilés par joueur (agregerEquipe ne les compte qu'au
    // niveau équipe) → pas de colonne cartons joueur (éviterait un « — » partout).
    // Les cartons figurent dans le bloc Niveau équipe.

    var corps = lignes.length ? lignes.map(function (l) {
      var detail = (l.nbMatchs > 0)
        ? detailEquipes(l.rec.parEquipe, l.joueur_id)
        : '<span class="ss-attente">Aucun match disputé</span>';
      var dep = l.rec.depannage ? ' <span class="ss-cat-dep" title="A dépanné hors catégorie">⤴</span>' : '';
      var recTj = tj[l.joueur_id];
      var tjTxt = (typeof fmtTempsJeu === 'function') ? fmtTempsJeu(recTj) : '—';
      var essais = (faits[l.joueur_id] && faits[l.joueur_id].essais) ? faits[l.joueur_id].essais : 0;
      var essaisTxt = (l.nbMatchs > 0) ? String(essais) : '—';
      var pts = (faits[l.joueur_id] && faits[l.joueur_id].pts) ? faits[l.joueur_id].pts : 0;
      var ptsTxt = (l.nbMatchs > 0) ? String(pts) : '—';
      return '<tr>' +
        '<td>' + escapeHtml(l.label) + dep + '</td>' +
        '<td class="ss-num">' + l.nbMatchs + '</td>' +
        '<td>' + detail + '</td>' +
        '<td class="ss-num">' + tjTxt + '</td>' +
      '</tr>';   // v1.5 — essais / points : par niveau dans le détail (jamais additionnés)
    }).join('') : '<tr><td colspan="4" class="ss-attente">Aucune donnée de compétition sur la catégorie.</td></tr>';

    // pt 65 — bloc Niveau équipe (1 carte par équipe)
    function blocEquipeHtml(blocEq) {
      var s = blocEq.stats;
      if (!s || s.indispo) {
        return '<div class="ss-eq-carte"><h3>' + escapeHtml(blocEq.equipe) + '</h3>' +
          '<p class="ss-attente">Statistiques d\'équipe indisponibles.</p></div>';
      }
      if (s.nbRenseignes === 0) {
        return '<div class="ss-eq-carte"><h3>' + escapeHtml(blocEq.equipe) + '</h3>' +
          '<p class="ss-attente">Aucun match renseigné pour le moment (' + s.nbMatchs + ' programmé' + (s.nbMatchs > 1 ? 's' : '') + ').</p></div>';
      }
      var bilan = s.v + 'V · ' + s.n + 'N · ' + s.d + 'D';
      return '<div class="ss-eq-carte">' +
        '<h3>' + escapeHtml(blocEq.equipe) + '</h3>' +
        '<div class="ss-kpis">' +
          _kpi('Bilan', bilan) +
          _kpi('Points', s.momTotal + ' / ' + s.advTotal) +
          _kpi('Essais', s.essaisNous + ' / ' + s.essaisAdv) +
          _kpi('Mêlées G/P', s.meleeG + ' / ' + s.meleeP) +
          _kpi('Touches G/P', s.toucheG + ' / ' + s.toucheP) +
          _kpi('Cartons', String(s.cartons)) +
        '</div>' +
        '<p class="ss-note">' + s.nbRenseignes + ' / ' + s.nbMatchs + ' match' + (s.nbMatchs > 1 ? 's' : '') + ' renseigné' + (s.nbRenseignes > 1 ? 's' : '') + '.</p>' +
      '</div>';
    }
    var statsEquipes = agg.statsEquipes || [];
    var blocEquipes = statsEquipes.length
      ? statsEquipes.map(blocEquipeHtml).join('')
      : '<p class="ss-attente">Aucune équipe avec des matchs sur la catégorie.</p>';

    // pt 65 — note temps de jeu (dégradation honnête globale)
    var tjGlobalNote = (agg.tempsJeu && agg.tempsJeu.auMoinsUnChrono)
      ? ''
      : '<p class="ss-note">Temps de jeu : « — » tant qu\'aucun match n\'est chronométré de bout en bout (la donnée se renseignera au fil des matchs suivis).</p>';

    el.innerHTML =
      '<header class="ss-pilot-head"><h1>Pilotage de saison</h1>' +
        '<p class="ss-sub">Catégorie · collectif complet · ' + nbEq + ' équipe' + (nbEq > 1 ? 's' : '') + '</p></header>' +
      '<section class="ss-bloc" id="ss-debut-stats"><p class="ss-load">Période des statistiques…</p></section>' +
      '<section class="ss-bloc">' +
        '<div class="ss-kpis">' +
          _kpi('Joueurs', String(lignes.length)) +
          _kpi('Ont joué', String(nbJoues)) +
          _kpi('À 0 match', String(nbZero)) +
          _kpi('Matchs (cat.)', String(agg.nbMatchs)) +
          _kpi('Équipes', String(nbEq)) +
        '</div>' +
        '<p class="ss-note">' + escapeHtml(denomNote) + ecartEqNote + '</p>' +
        (agg.nbExclus ? '<p class="ss-note">' + agg.nbExclus + ' match' + (agg.nbExclus > 1 ? 's' : '') +
          ' hors période (avant la date de départ ou hors saison) non compté' + (agg.nbExclus > 1 ? 's' : '') + '.</p>' : '') +
        (agg.filtre === false ? '<p class="ss-note">⚠️ Filtre de période indisponible : tous les matchs sont comptés.</p>' : '') +
      '</section>' +
      '<section class="ss-bloc">' +
        '<h2>Niveau équipe</h2>' +
        '<div class="ss-eq-grid">' + blocEquipes + '</div>' +
      '</section>' +
      '<section class="ss-bloc">' +
        '<h2>Participation par joueur</h2>' +
        '<table class="ss-table"><thead><tr>' +
          '<th>Joueur</th><th class="ss-num">Matchs</th><th>Détail par équipe · rôle · poste</th>' +
          '<th class="ss-num">Temps de jeu (total)</th>' +
        '</tr></thead><tbody>' + corps + '</tbody></table>' +
        tjGlobalNote +
        '<p class="ss-note">Compétition uniquement (matchs &amp; tournois). Un joueur peut figurer dans plusieurs équipes — chaque ligne d\'équipe détaille rôle, postes, temps de jeu, points et essais à ce niveau (les performances ne s\'additionnent pas d\'un niveau à l\'autre).</p>' +
      '</section>' +
      '<section class="ss-bloc">' +
        '<h2>Assiduité</h2>' +
        '<p class="ss-attente">À constituer : la prise de présence aux entraînements et matchs n\'est pas encore activée. Cet axe se remplira dès que les présences seront saisies.</p>' +
      '</section>';
  }

  // ---- API publique ----
  window.StatsSaison = {
    version: '1.6',
    renderFicheJoueur: renderFicheJoueur,
    renderPilotage: renderPilotage,
    renderPilotageCategorie: renderPilotageCategorie,
    // exposés pour test / réutilisation éventuelle
    _agregerEffectifSaison: agregerEffectifSaison,
    _agregerEquipe: agregerEquipe,
    _agregerTempsDeJeu: agregerTempsDeJeu,
    _agregerCategorie: _agregerCategorie
  };
})();
