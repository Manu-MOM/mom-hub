/* =====================================================================
 * codage-ref.js — Référentiel du codage vidéo (MOM Hub)
 * ---------------------------------------------------------------------
 * Version : v1.0 — 29 décembre 2026 — CODAGE-VIDEO (FAIT FOI
 *   Conception-CODAGE-VIDEO-v1.md, gelé par Manu le 29/12/2026 ; D5, D6).
 *   Une seule source pour : codage-video.html, eval-match.js,
 *   compositions-editor.js (rapport), stats-saison.js.
 *   - traduit une ligne de chronologie_suivi en action lisible (lire) ;
 *   - traduit une action de la page en code(s) enregistré(s) (codes) ;
 *   - relie chaque geste à une habileté et à un niveau 0 à 3 (geste).
 *   Aucune lecture en base, aucun affichage.
 * ===================================================================== */
(function (global) {
  'use strict';

  // Habiletés : 4 niveaux chacune (3 = le meilleur).
  var HC = ['duel', 'passe', 'plaquage', 'ruck', 'pied'];
  var H = [
    ['Duel', ['Recule', 'Pas de gain', 'Avance', 'Franchit']],
    ['Passe', ['Ballon perdu', 'Difficile', 'Bonne', 'Fait avancer']],
    ['Plaquage', ['Manqué', 'Recule', 'Neutre', 'Fait reculer']],
    ['Ruck', ['En danger', 'Lent', 'Rapide', 'Très rapide ou gratté']],
    ['Jeu au pied', ['Donné', 'Sans gain', 'Gain de terrain', 'Gain et repris']]
  ];

  // Raccourcis : libellé, habileté, niveau, 1 = réussi / 0 = raté, code, 1 = bouton de la page.
  var G = [
    ['Offload', 1, 3, 1, 'obs-A-marq-offload', 1],
    ['Ballon gratté', 3, 3, 1, 'obs-A-marq-grattage', 1],
    ['Contre-ruck gagné', 3, 3, 1, 'obs-A-marq-contre-ruck', 1],
    ['Plaquage décisif', 2, 3, 1, 'obs-A-marq-plaquage-decisif', 1],
    ['Interception', null, null, 1, 'obs-A-marq-interception', 1],
    ['Ballon arraché', null, null, 1, 'obs-A-marq-arrache', 1],
    ['Ballon haut capté', null, null, 1, 'obs-A-marq-ballon-haut', 1],
    ['Pénalité jouée vite', null, null, 1, 'obs-A-marq-penalite-vite', 1],
    ['Coup de pied contré', null, null, 1, 'obs-A-marq-contre-pied', 1],
    ['Aide au plaquage', null, null, 1, 'obs-A-aide-plaquage', 1],
    ['En-avant', 1, 0, 0, 'obs-A-en-avant', 1],
    ['Passe en avant', 1, 0, 0, 'obs-A-passe-avant', 1],
    ['Passe interceptée', 1, 0, 0, 'obs-A-passe-interceptee', 1],
    ['Se fait arracher le ballon', 0, 0, 0, 'obs-A-ballon-arrache-subi', 1],
    ['Se fait gratter le ballon', 3, 0, 0, 'obs-A-grattage-subi', 1],
    ['Contre-ruck subi', 3, 0, 0, 'obs-A-contre-ruck-subi', 1],
    ['Ballon haut manqué', null, null, 0, 'obs-A-ballon-haut-manque', 1],
    // Codes de l'ancien suivi : lus, plus proposés (la grille les couvre).
    ['Franchissement', 0, 3, 1, 'obs-A-marq-franchissement', 0],
    ['Départ au ras efficace', 0, 2, 1, 'obs-A-marq-ras', 0],
    ['Plaquage offensif', 2, 3, 1, 'obs-A-marq-plaquage-offensif', 0]
  ];
  var G_PAR_CODE = {};
  G.forEach(function (g, i) { G_PAR_CODE[g[4]] = i; });

  var PIED = ['Dégagement', 'Occupation', '50/22', 'Pénaltouche', 'Box kick', 'Pression, à suivre',
              'Rasant, transversal', "Coup d'envoi, renvoi"];
  var CTX_PIED = { box: 'Box kick', degagement: 'Dégagement', occupation: 'Occupation', '5022': '50/22',
                   penaltouche: 'Pénaltouche', pression: 'Pression', rasant: 'Rasant, transversal', renvoi: 'Renvoi' };

  // Collectif : libellé, rôle de l'équipe notée, issues, codes.
  var CO = [
    ['Mêlée', 'Introduction', ['Gagnée propre', 'Gagnée difficile', 'Perdue'],
      ['obs-A-melee-gagnee-propre', 'obs-A-melee-gagnee-sale', 'obs-A-melee-volee']],
    ['Touche', 'Lancer', ['Gagnée propre', 'Gagnée difficile', 'Perdue', 'Pas droit'],
      ['obs-A-touche-gagnee-propre', 'obs-A-touche-gagnee-sale', 'obs-A-touche-volee', 'obs-A-touche-pas-droit']],
    ['Maul', 'Ballon', ['Avance', 'Stoppé', 'Ballon perdu'],
      ['obs-A-maul-avance', 'obs-A-maul-stoppe', 'obs-A-maul-perdu']],
    ["Coup d'envoi, renvoi", 'Botté par', ['Récupéré par nous', 'Récupéré par eux'],
      ['obs-A-renvoi-recup-nous', 'obs-A-renvoi-recup-eux']],
    ['En-but', 'Ballon', ['Aplati en défense', "Porteur retourné dans l'en-but"],
      ['obs-A-enbut-aplati', 'obs-A-enbut-retourne']],
    ['Entrée dans les 22 adverses', 'Attaque', ['Essai', 'Points au pied', 'Ballon perdu', 'Faute, sans point'],
      ['obs-A-22m-essai', 'obs-A-22m-pied', 'obs-A-22m-perdu', 'obs-A-22m-faute']]
  ];
  var CO_PAR_CODE = {
    // ancien suivi (avant la conquête détaillée)
    'obs-A-melee-gagnee': [0, 0], 'obs-A-melee-perdue': [0, 2],
    'obs-A-touche-gagnee': [1, 0], 'obs-A-touche-perdue': [1, 2]
  };
  CO.forEach(function (c, i) { c[3].forEach(function (oid, o) { CO_PAR_CODE[oid] = [i, o]; }); });

  var SA = { P: 'Pénalité', C: 'Coup franc', M: 'Mêlée' };
  // Points : libellé, valeur, codes (l'essai de pénalité = essai + transformation, comme l'import FFR).
  var S = [
    ['Essai', 5, ['obs-A-essai']], ['Essai de pénalité', 7, ['obs-A-essai', 'obs-A-transfo']],
    ['Transformation réussie', 2, ['obs-A-transfo']], ['Transformation ratée', 0, ['obs-A-transfo-ratee']],
    ['Pénalité réussie', 3, ['obs-A-penalite']], ['Pénalité ratée', 0, ['obs-A-penalite-ratee']],
    ['Drop réussi', 3, ['obs-A-drop']], ['Drop raté', 0, ['obs-A-drop-rate']]
  ];
  var S_PAR_CODE = { 'obs-A-essai': 0, 'obs-A-transfo': 2, 'obs-A-transfo-ratee': 3, 'obs-A-penalite': 4,
                     'obs-A-penalite-ratee': 5, 'obs-A-drop': 6, 'obs-A-drop-rate': 7 };
  var D = [['Carton blanc', 'cb', 'obs-A-blanc'], ['Carton jaune', 'cj', 'obs-A-jaune'],
           ['Carton rouge', 'cr', 'obs-A-rouge'], ['Carton bleu', 'cbl', 'obs-A-bleu']];
  var OFFICIELS = ['obs-A-essai', 'obs-A-transfo', 'obs-A-penalite', 'obs-A-drop',
                   'obs-A-jaune', 'obs-A-blanc', 'obs-A-rouge', 'obs-A-substitution'];

  // Geste noté : { h, k } (habileté, niveau) ou null.
  function geste(oid) {
    var m = /^obs-A-geste-([a-z]+)-([0-3])$/.exec(oid || '');
    if (m && HC.indexOf(m[1]) >= 0) return { h: HC.indexOf(m[1]), k: +m[2] };
    var i = G_PAR_CODE[oid];
    return (i !== undefined && G[i][1] !== null) ? { h: G[i][1], k: G[i][2] } : null;
  }

  // Ligne en base → champs d'action. ctx = { fautes: {id: {l,g,sa}}, marquantes: {id: libellé} }.
  // ty : j geste, co collectif, f faute, s points, d carton, r changement, b blessure,
  //      e retour d'exclusion, x autre.
  function lire(oid, pr, sa, ctx) {
    ctx = ctx || {};
    var m, i, g;
    oid = String(oid || '');
    if ((m = /^obs-A-geste-([a-z]+)-([0-3])$/.exec(oid)) && HC.indexOf(m[1]) >= 0) {
      return { ty: 'j', h: HC.indexOf(m[1]), k: +m[2], ctx: pr || undefined };
    }
    if ((i = G_PAR_CODE[oid]) !== undefined) {
      g = G[i];
      return { ty: 'j', g: g[0], h: g[1], k: g[2], b: g[3] };
    }
    if (oid.indexOf('obs-A-marq-') === 0) {
      return { ty: 'j', g: (ctx.marquantes || {})[oid.slice(11)] || 'Action marquante', h: null, k: null, b: 1 };
    }
    if ((m = /^obs-A-pied-([a-z0-9]+)-(reussi|moyen|rate)\b/.exec(oid))) {   // ancien détail du jeu au pied
      return { ty: 'j', g: (CTX_PIED[m[1]] || 'Jeu au pied') + ' ' + { reussi: 'réussi', moyen: 'moyen', rate: 'raté' }[m[2]],
               h: null, k: null, b: m[2] === 'rate' ? 0 : 1 };
    }
    if ((m = /^obs-A-(melee|touche)-(pen|cf)-(pour|contre)$/.exec(oid))) {
      return { ty: 'co', l: m[1] === 'melee' ? 0 : 1, o: null, fc: m[3] === 'pour' ? 'a' : 'n',
               lb: m[3] === 'pour' ? 'Faute adverse' : 'Faute de chez nous', sa: m[2] === 'pen' ? 'P' : 'C', motif: pr || undefined };
    }
    if (CO_PAR_CODE[oid]) return { ty: 'co', l: CO_PAR_CODE[oid][0], o: CO_PAR_CODE[oid][1] };
    if (oid.indexOf('obs-A-faute-') === 0) {
      var t = (ctx.fautes || {})[oid.slice(12)] || { l: 'Faute' };
      return { ty: 'f', l: pr || t.l, g: t.g || 'Autre faute', sa: sa || t.sa || 'P', fid: oid.slice(12), libre: !!pr };
    }
    if (S_PAR_CODE[oid] !== undefined) return { ty: 's', l: S[S_PAR_CODE[oid]][0], p: S[S_PAR_CODE[oid]][1] };
    for (i = 0; i < D.length; i++) if (D[i][2] === oid) return { ty: 'd', l: D[i][0] };
    if (oid === 'obs-A-avertissement') return { ty: 'x', l: 'Avertissement' };
    if (oid === 'obs-A-substitution') return { ty: 'r', r: pr || undefined };
    if (oid === 'obs-A-blessure') return { ty: 'b', l: pr === 'sort' ? 'Blessé, sort' : 'Blessé, reste en jeu', out: pr === 'sort' };
    if (oid === 'obs-A-retour-exclusion') return { ty: 'e', l: "Retour d'exclusion" };
    return { ty: 'x', l: 'Autre action' };
  }

  // Action de la page → [{ oid, pr, sa }].
  function codes(a) {
    var i;
    if (a.ty === 'j') {
      if (a.g) { for (i = 0; i < G.length; i++) if (G[i][0] === a.g) return [{ oid: G[i][4] }]; return []; }
      return [{ oid: 'obs-A-geste-' + HC[a.h] + '-' + a.k, pr: a.ctx }];
    }
    if (a.ty === 'co') {
      if (a.fc) {
        return [{ oid: 'obs-A-' + (a.l === 0 ? 'melee' : 'touche') + '-' + (a.sa === 'C' ? 'cf' : 'pen') + '-' + (a.fc === 'a' ? 'pour' : 'contre'),
                  pr: a.motif, sa: a.sa || 'P' }];
      }
      return [{ oid: CO[a.l][3][a.o] }];
    }
    if (a.ty === 'f') return [{ oid: 'obs-A-faute-' + a.fid, pr: a.libre ? a.l : undefined, sa: a.sa }];
    if (a.ty === 's') { for (i = 0; i < S.length; i++) if (S[i][0] === a.l) return S[i][2].map(function (o) { return { oid: o }; }); return []; }
    if (a.ty === 'd') { for (i = 0; i < D.length; i++) if (D[i][0] === a.l) return [{ oid: D[i][2] }]; return []; }
    if (a.ty === 'r') return [{ oid: 'obs-A-substitution', pr: a.r }];
    if (a.ty === 'b') return [{ oid: 'obs-A-blessure', pr: a.out ? 'sort' : undefined }];
    if (a.ty === 'e') return [{ oid: 'obs-A-retour-exclusion' }];
    return [];
  }

  // Libellé court d'une ligne (« Duel : franchit », « Faute : plaquage haut »…).
  function libelle(oid, pr, ctx) {
    var a = lire(oid, pr, null, ctx);
    if (a.ty === 'j') return a.g || (H[a.h][0] + ' : ' + H[a.h][1][a.k].toLowerCase());
    if (a.ty === 'co') return CO[a.l][0] + ' : ' + (a.lb || CO[a.l][2][a.o]).toLowerCase() + (a.motif ? ' (' + a.motif.toLowerCase() + ')' : '');
    if (a.ty === 'f') return 'Faute : ' + a.l.charAt(0).toLowerCase() + a.l.slice(1);
    if (a.ty === 'r') return 'Changement';
    return a.l;
  }

  // Codes créés par ce chantier (inconnus de data/observables-match.json v1.4).
  function estNouveau(oid) {
    return /^obs-A-(geste-|22m-|maul-|renvoi-|enbut-|passe-interceptee$|ballon-arrache-subi$|grattage-subi$|contre-ruck-subi$|ballon-haut-manque$|aide-plaquage$|bleu$|drop-rate$)/.test(oid || '');
  }

  // Temps vidéo affiché comme dans le lecteur VEO : 41:27, 64:51 (minutes au-delà de 59).
  function tempsVeo(sec) {
    sec = Math.max(0, Math.floor(sec));
    var s = sec % 60;
    return Math.floor(sec / 60) + ':' + (s < 10 ? '0' : '') + s;
  }

  global.CodageRef = { HC: HC, H: H, G: G, PIED: PIED, CO: CO, SA: SA, S: S, D: D, OFFICIELS: OFFICIELS,
                       geste: geste, lire: lire, codes: codes, libelle: libelle, estNouveau: estNouveau, tempsVeo: tempsVeo };
})(typeof window !== 'undefined' ? window : globalThis);
