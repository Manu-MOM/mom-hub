/* =====================================================================
 * suivi-bilans.js — Suivi des bilans d'une catégorie (MOM Hub)
 * ---------------------------------------------------------------------
 * Version : v1.2 — 2 janvier 2027 — SUIVI-BILANS, retour de Manu
 *   v1.2 : la case « Afficher les non concernés » n'affiche plus qu'eux.
 *          Elle équivaut au compteur « Non concernés » et reste d'accord
 *          avec lui. Remplace l'affichage en tête de liste de la v1.1.
 * Version : v1.1 — 2 janvier 2027 — SUIVI-BILANS, retour de Manu
 *   v1.1 : la case « Afficher les non concernés » les montre en tête de
 *          liste (ils étaient tout en bas) et annule le filtre de statut qui
 *          les masquait ; le message indique leur nombre.
 * Version : v1.0 — 2 janvier 2027 — SUIVI-BILANS, lot L2
 *   FAIT FOI Conception-SUIVI-BILANS-v1 (gelé par Manu le 02/01/2027),
 *   sql_303, supabase-client v2.05, js/suivi-bilans-commun.js v1.0.
 *   suivi-bilans.html?categorie=<id>[&periode=…&club=…&niveau=…&statut=…
 *   &groupe=…]. Qui a son bilan, qui l'attend encore (D5–D11) ;
 *   jamais le contenu du bilan (D15). Droits portés par les RPC.
 * ===================================================================== */
(function () {
  'use strict';

  var C = window.SuiviBilansCommun;
  var etat = { f: null, donnees: null, occupe: false };

  function $(id) { return document.getElementById(id); }
  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function options(liste, choisi) {
    return liste.map(function (o) {
      return '<option value="' + esc(o[0]) + '"' + (o[0] === choisi ? ' selected' : '') + '>' + esc(o[1]) + '</option>';
    }).join('');
  }
  function uniques(l) { return l.filter(function (x, i) { return l.indexOf(x) === i; }); }
  function erreurPage(texte) {
    $('sb-page').innerHTML = '<p class="sb-erreur">' + esc(texte) + '</p>'
      + '<a class="sb-retour" href="pilotage-categorie.html">← Pilotage de la catégorie</a>';
  }
  function annoncer(texte, erreur) {
    var z = $('sb-message');
    if (!z) return;
    z.textContent = texte;
    z.classList.toggle('sb-message--erreur', !!erreur);
  }

  // ------------------------------------------------------------------
  // Rendu : le cadre une fois, puis les parties qui changent
  // ------------------------------------------------------------------
  function rendreCadre() {
    var d = etat.donnees, f = etat.f;
    var clubs = uniques(d.joueurs.map(C.clubDe)).sort(function (a, b) {
      return (a === C.SANS_CLUB) - (b === C.SANS_CLUB) || a.localeCompare(b, 'fr');
    });
    var aNiveaux = (d.niveaux || []).length > 1; // D7
    if (!aNiveaux) { f.niveau = ''; if (f.groupe === 'niveau') f.groupe = ''; }
    if (f.club && clubs.indexOf(f.club) < 0) f.club = '';
    etat.clubs = clubs;
    etat.niveaux = uniques((d.niveaux || []).map(C.nomNiveau)).concat([C.LES_DEUX, C.AUCUN]);
    if (f.niveau && etat.niveaux.indexOf(f.niveau) < 0) f.niveau = '';
    etat.aNiveaux = aNiveaux;
    var code = d.categorie ? d.categorie.code : '';
    document.title = 'Suivi des bilans ' + code + ' · MOM Hub';

    $('sb-page').innerHTML = '<a class="sb-retour" href="pilotage-categorie.html">← Pilotage de la catégorie</a>'
      + '<div class="sb-tete"><div><h1>Suivi des bilans ' + esc(code) + '</h1>'
      + '<p class="sb-sous">' + (d.saison && d.saison.code ? 'Saison ' + esc(d.saison.code) : '') + '</p></div>'
      + '<div class="sb-avance"><div class="sb-avance-txt"><span>Bilans saisis</span><span id="sb-avance-n"></span></div>'
      + '<div class="sb-barre"><div id="sb-barre"></div></div></div></div>'
      + '<div class="sb-compteurs" id="sb-compteurs"></div>'
      + '<div class="sb-filtres">'
      + '<label>Période<select id="sb-periode">' + options(C.PERIODES.map(function (p) { return [p.code, p.nom]; }), f.periode) + '</select></label>'
      + '<label>Club d’origine<select id="sb-club">' + options([['', 'Tous les clubs']].concat(clubs.map(function (c) { return [c, c]; })), f.club) + '</select></label>'
      + (aNiveaux ? '<label>Niveau joué<select id="sb-niveau">' + options([['', 'Tous les niveaux']].concat(etat.niveaux.map(function (n) { return [n, n]; })), f.niveau) + '</select></label>' : '')
      + '<label>Regrouper par<select id="sb-groupe">' + options([['', 'Sans groupe'], ['club', 'Club']].concat(aNiveaux ? [['niveau', 'Niveau']] : []), f.groupe) + '</select></label>'
      + '<button type="button" class="sb-btn" id="sb-effacer">Effacer les filtres</button></div>'
      + '<div class="sb-ligne"><p id="sb-message" aria-live="polite"></p>'
      + '<label class="sb-case"><input type="checkbox" id="sb-nc"' + (f.statut === 'nc' ? ' checked' : '') + '> Afficher les non concernés</label></div>'
      + '<div id="sb-tableaux"></div>'
      + '<p class="sb-note">' + (aNiveaux ? 'Niveau joué : celui où le joueur a le plus de matchs de championnat cette saison. À égalité, « Les deux ». ' : '')
      + 'Un brouillon n’est pas visible du joueur. Les non concernés ne comptent pas dans l’avancement.</p>';
    rendreListe();
  }

  function ligne(j) {
    var s = C.statutDe(j, etat.f.periode);
    var b = (j.bilans || {})[etat.f.periode];
    var nom = esc(j.nom + ' ' + j.prenom);
    var href = esc(C.adresseFiche(j.id, etat.f));
    var verbe = !j.peut_ecrire ? 'Voir' : { faire: 'Évaluer', brouillon: 'Continuer', publie: 'Voir' }[s];
    var actions = '';
    if (s !== 'nc' && (j.peut_ecrire || b)) {
      actions += '<a class="sb-btn' + (s === 'faire' ? ' sb-btn--fort' : '') + '" href="' + href + '" aria-label="' + esc(verbe) + ' ' + nom + '">' + verbe + '</a>';
    }
    if (j.peut_ecrire && (s === 'faire' || s === 'nc')) {
      actions += '<button type="button" class="sb-lien" data-nc="' + (s === 'nc' ? '0' : '1') + '" data-joueur="' + esc(j.id) + '">'
        + (s === 'nc' ? 'Remettre à faire' : 'Non concerné ?') + '</button>';
    }
    var detail = C.detailMatchs(j);
    return '<tr><th scope="row"><a href="' + href + '">' + nom + '</a></th>'
      + '<td data-l="Club">' + esc(C.clubDe(j)) + '</td>'
      + (etat.aNiveaux ? '<td data-l="Niveau joué"><span class="sb-niv">' + esc(C.niveauDe(j)) + '</span>'
        + (detail ? '<span class="sb-detail">' + esc(detail) + '</span>' : '') + '</td>' : '')
      + '<td data-l="Bilan"><span class="sb-statut sb-statut--' + s + '">' + C.NOMS_STATUT[s] + '</span></td>'
      + '<td data-l="Évalué par">' + esc(b && b.par ? b.par : '–') + '</td>'
      + '<td><div class="sb-actions">' + actions + '</div></td></tr>';
  }

  function rendreListe() {
    var f = etat.f, p = f.periode;
    var base = C.filtrer(etat.donnees.joueurs, f);
    function nb(l, s) { return l.filter(function (j) { return C.statutDe(j, p) === s; }).length; }
    function saisis(l) { return nb(l, 'brouillon') + nb(l, 'publie'); }
    function attendus(l) { return l.length - nb(l, 'nc'); }

    $('sb-avance-n').textContent = saisis(base) + ' sur ' + attendus(base);
    $('sb-barre').style.width = (attendus(base) ? Math.round(100 * saisis(base) / attendus(base)) : 0) + '%';

    var noms = { faire: 'À faire', brouillon: 'Brouillons', publie: 'Publiés', nc: 'Non concernés' };
    $('sb-compteurs').innerHTML = C.STATUTS.map(function (s) {
      return '<button type="button" class="sb-compteur sb-compteur--' + s + '" data-statut="' + s + '" aria-pressed="' + (f.statut === s) + '">'
        + '<strong>' + nb(base, s) + '</strong><span>' + noms[s] + '</span></button>';
    }).join('');

    var vus = base.filter(function (j) {
      var s = C.statutDe(j, p);
      return f.statut ? s === f.statut : s !== 'nc';
    }).sort(function (a, b) {
      return C.STATUTS.indexOf(C.statutDe(a, p)) - C.STATUTS.indexOf(C.statutDe(b, p)) || C.parNom(a, b);
    });
    var cles = f.groupe === 'club' ? etat.clubs : (f.groupe === 'niveau' ? etat.niveaux : ['']);
    var de = f.groupe === 'club' ? C.clubDe : C.niveauDe;
    var entete = '<thead><tr><th scope="col">Joueur</th><th scope="col">Club</th>'
      + (etat.aNiveaux ? '<th scope="col">Niveau joué</th>' : '')
      + '<th scope="col">Bilan</th><th scope="col">Évalué par</th><th scope="col">Action</th></tr></thead>';
    var html = cles.map(function (k) {
      var dans = function (j) { return !k || de(j) === k; };
      var l = vus.filter(dans);
      if (!l.length) return '';
      var g = base.filter(dans);
      return '<section class="sb-groupe">'
        + (k ? '<div class="sb-groupe-tete"><h2>' + esc(k) + '</h2><span>' + saisis(g) + ' sur ' + attendus(g) + ' saisis</span></div>' : '')
        + '<table class="sb-table">' + entete + '<tbody>' + l.map(ligne).join('') + '</tbody></table></section>';
    }).join('');
    $('sb-tableaux').innerHTML = html || '<p class="sb-vide">Aucun joueur ne correspond à ces filtres.</p>';
    annoncer(vus.length + (vus.length > 1 ? ' joueurs affichés' : ' joueur affiché'));
    $('sb-nc').checked = f.statut === 'nc'; // v1.2 : case et compteur d'accord
    history.replaceState(null, '', C.adresseSuivi(f)); // le retour garde les filtres
  }

  // ------------------------------------------------------------------
  // Actions
  // ------------------------------------------------------------------
  async function marquer(bouton) {
    if (etat.occupe) return;
    var id = bouton.getAttribute('data-joueur');
    var nc = bouton.getAttribute('data-nc') === '1';
    var periode = etat.f.periode;
    var j = etat.donnees.joueurs.filter(function (x) { return x.id === id; })[0];
    if (!j) return;
    etat.occupe = true;
    bouton.disabled = true;
    try {
      var r = await SupabaseHub.marquerNonConcerne(id, periode, nc, etat.donnees.saison ? etat.donnees.saison.id : null);
      if (!r.ok) {
        // Un bilan a pu être saisi entre-temps : on relit avant d'afficher le refus.
        await charger();
        rendreListe();
        annoncer(j.nom + ' ' + j.prenom + ' : ' + r.error, true);
        return;
      }
      j.non_concerne = (j.non_concerne || []).filter(function (x) { return x !== periode; }).concat(nc ? [periode] : []);
      rendreListe();
      annoncer(j.nom + ' ' + j.prenom + (nc ? ' est marqué non concerné pour cette période.' : ' est de nouveau à faire.'));
    } finally {
      etat.occupe = false;
      bouton.disabled = false;
    }
  }

  function brancher() {
    var page = $('sb-page');
    page.addEventListener('change', function (ev) {
      var k = { 'sb-periode': 'periode', 'sb-club': 'club', 'sb-niveau': 'niveau', 'sb-groupe': 'groupe' }[ev.target.id];
      if (k) etat.f[k] = ev.target.value;
      else if (ev.target.id === 'sb-nc') {
        etat.f.statut = ev.target.checked ? 'nc' : ''; // v1.2
      }
      else return;
      rendreListe();
    });
    page.addEventListener('click', function (ev) {
      var b = ev.target.closest('button');
      if (!b) return;
      var s = b.getAttribute('data-statut');
      if (s) {
        etat.f.statut = etat.f.statut === s ? '' : s;
        rendreListe();
        var meme = page.querySelector('[data-statut="' + s + '"]');
        if (meme) meme.focus();
      } else if (b.id === 'sb-effacer') {
        ['club', 'niveau', 'statut', 'groupe'].forEach(function (k) { etat.f[k] = ''; });
        rendreCadre();
      } else if (b.hasAttribute('data-nc')) {
        marquer(b);
      }
    });
    // Retour arrière du navigateur : la page sort du cache, on relit la base.
    window.addEventListener('pageshow', function (ev) { if (ev.persisted) window.location.reload(); });
  }

  async function charger() {
    var r = await SupabaseHub.listSuiviBilans(etat.f.categorie);
    if (r.ok && r.data) etat.donnees = r.data;
    return r;
  }

  async function demarrer() {
    etat.f = C.lireFiltres(new URLSearchParams(window.location.search));
    if (etat.f.nc) { etat.f.statut = 'nc'; etat.f.nc = ''; } // v1.2 : anciennes adresses (nc=1)
    if (!etat.f.categorie) { erreurPage('Aucune catégorie indiquée. Ouvre cette page depuis le pilotage de la catégorie.'); return; }
    if (!window.SupabaseHub || typeof SupabaseHub.listSuiviBilans !== 'function') {
      erreurPage('Client Supabase indisponible (version trop ancienne ?).'); return;
    }
    var r = await charger();
    if (!r.ok || !r.data) {
      erreurPage(/Droit insuffisant/.test(r.error || '') ? 'Tu n’as pas accès aux bilans de cette catégorie.'
        : 'Chargement impossible : ' + (r.error || 'erreur inconnue'));
      return;
    }
    brancher();
    rendreCadre();
  }

  window.SuiviBilans = { demarrer: demarrer };
})();
