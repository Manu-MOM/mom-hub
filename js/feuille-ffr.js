/* =====================================================================
 * feuille-ffr.js — Lecture de la feuille de match FFR (MOM Hub)
 * ---------------------------------------------------------------------
 * Version : v1.0 — 29 décembre 2026 — CODAGE-VIDEO, lot L3 (D3).
 *   Copie à l'identique de la lecture de js/compositions-editor.js v4.00
 *   (_parserResumeFfr, _parserStatsFfr, _analyserFfr, _controleFfr) :
 *   mêmes règles, même contrôle bloquant par le score. L'éditeur n'est pas
 *   modifié (l'onglet Suivi garde son import). Toute correction de lecture
 *   se fait dans les DEUX fichiers.
 *   FeuilleFfr.creer(ctx) ; ctx = {
 *     joueurs : [{ uuid, prenom, nom, num, compo: bool, titulaire: bool }],
 *     lignes  : chronologie du match (observable_id, minute_match, periode,
 *               equipe_concernee, joueur_uuid, annule),
 *     durees  : [35, 35] }
 *   Aucune écriture, aucun affichage.
 * ===================================================================== */
(function (global) {
  'use strict';
  function creer(ctx) {
  var SuiviChrono = { lignes: ctx.lignes || [] };
  var State = { compoJoueurs: (ctx.joueurs || []).filter(function (j) { return j.compo; }).map(function (j) {
    return { joueur_id: j.uuid, role: j.titulaire ? 'titulaire' : 'remplacant' }; }) };
  var _durees = (Array.isArray(ctx.durees) && ctx.durees.length) ? ctx.durees : [35, 35];
  function _decalageMinutes(per) {
    var c = 0; for (var i = 0; i < (per > 0 ? per : 1) - 1 && i < _durees.length; i++) c += _durees[i]; return c;
  }
  function _periodeDeMinute(minute) {
    var c = 0; for (var i = 0; i < _durees.length; i++) { c += _durees[i]; if (minute <= c) return i + 1; } return _durees.length;
  }
  function _tCumule(l) {
    var off = _decalageMinutes(l.periode || 1), m = (l.minute_match != null) ? l.minute_match : 0;
    return (m < off) ? off + m : m;
  }
  function _indexJoueursFfr() {
    var idx = {}, infos = {};
    (ctx.joueurs || []).forEach(function (j) {
      var k = _cleJoueur(j.prenom, j.nom);
      if (!j.uuid || !k) return;
      if (!idx[k]) idx[k] = [];
      if (idx[k].indexOf(j.uuid) < 0) idx[k].push(j.uuid);
      if (!infos[j.uuid]) infos[j.uuid] = { nom: ((j.nom || '').toUpperCase() + ' ' + (j.prenom || '')).trim(), source: j.compo ? 'compo' : 'vivier', num: j.num };
    });
    return { idx: idx, infos: infos };
  }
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

  // Lignes retenues → faits à enregistrer (même découpage que l'éditeur).
  function _faits(A) {
    var out = [];
    A.lignes.forEach(function (L) {
      if (!L.inclure) return;
      var base = { eq: L.equipe, mi: L.f.minute, pe: L.f.periode }, j = (L.equipe === 'notre') ? (L.joueur || null) : null;
      if (L.f.genre === 'points') {
        if (L.def.obs) out.push(Object.assign({ oid: L.def.obs, j: j }, base));
        else {   // essai de pénalité = essai + transformation, sans joueur
          out.push(Object.assign({ oid: 'obs-A-essai' }, base));
          out.push(Object.assign({ oid: 'obs-A-transfo' }, base));
        }
      } else if (L.f.genre === 'remplacement') {
        if (L.equipe === 'notre') out.push(Object.assign({ oid: 'obs-A-substitution', j: L.sortant || null, je: L.entrant || null }, base));
      } else if (L.obs) out.push(Object.assign({ oid: L.obs, j: j }, base));
    });
    return out;
  }
  return { resume: _parserResumeFfr, stats: _parserStatsFfr, analyser: _analyserFfr, controler: _controleFfr, faits: _faits };
  }
  global.FeuilleFfr = { creer: creer };
})(typeof window !== 'undefined' ? window : globalThis);
