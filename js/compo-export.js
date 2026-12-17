/*
 * compo-export.js — Export image d'une composition (feuille « document »)
 * ---------------------------------------------------------------------------
 * NOM-FICHIER-COURT (17/12/2026, demande Manu) : le PNG téléchargé s'appelle
 * « <AAAA-MM-JJ>-<équipe>-vs-<adversaire>.png » (plus de préfixe
 * « compo-<version>-<format>- »). Suffixe court seulement hors version MOM
 * verticale : -entente, -nat, -reg, -photos (omis si l'équipe le porte déjà,
 * ex. « m16-nat » en version Nat), puis -paysage. Rendu inchangé, sauf
 * correctif SAISON-DOUBLON : pied de page « SAISON SAISON 2026/2027 » →
 * « SAISON 2026/2027 » (le libellé en base contient déjà « Saison »).
 * ---------------------------------------------------------------------------
 * EXPORT-PLACE-LIBRE (24/11/2026, FAIT FOI gelé, D3 inclus ; retour terrain
 * compo XII) : un titulaire { libre: true } (poste du format non pourvu,
 * fourni par compositions-editor v3.97) garde sa case dans les 5 versions —
 * carte atténuée « PLACE LIBRE » + numéro + poste + « ? » (MOM/entente
 * vertical et paysage), maillot pointillé « Libre » (terrain paysage), carte
 * grise (Offload, MOM photos). Banc Offload vertical : rangées de 5 au-delà
 * de 8 remplaçants (10 en XII), nom réduit pour tenir ; XV inchangé.
 * ---------------------------------------------------------------------------
 * FORME-AU-MOM L2 (20/11/2026, FAIT FOI gelé, D6 = a) : dans « MOM photos »,
 * astérisque après le NOM des joueurs cochés « Formé au MOM » (titulaires et
 * remplaçants ; drapeau formeClub fourni par l'éditeur). Autres versions
 * inchangées.
 * EXPORT-MOM-PHOTOS (20/11/2026, retour terrain Lohann) : 5ᵉ version « MOM
 * photos » = modèle Canva seniors (Instagram 4:5, grille photos, bandeaux
 * jaunes, remplaçants en 16ᵉ case, « *JOUEUR FORMÉ AU CLUB »). Additif :
 * les 4 versions existantes sont inchangées. Paysage = paysage MOM existant.
 * ---------------------------------------------------------------------------
 * Module AUTONOME, rendu Canvas natif (zéro dépendance), exposé en global
 * window.CompoExport. Reproduit la charte graphique validée (maquette) :
 *   • version 'mom'     : fond vert bouteille, écusson MOM filigrane, accents jaunes
 *   • version 'entente' : fond bleu marine, bloc 3 logos, accents bleu ciel/jaune
 *
 * Périmètre v2 :
 *   • initiales uniquement (pas de photos joueurs — dette EXPORT-PHOTOS-JOUEURS :
 *     aucune source photo en base + droit image réseaux non exploité sur mineurs)
 *   • staff = encadrants de l'évènement (data.staff, via getEvenementWithEncadrants)
 *   • 2 formats : 'vertical' (1680×2380, liste 2 colonnes — v1 inchangée) et
 *     'paysage' (1920×1080, liste+staff à gauche / terrain à droite)
 *   • export PNG téléchargeable
 *
 * EXPORT-RETOUR-TERRAIN-1008 (08/10/2026, retour terrain M16) :
 *   • paysage Offload (entente_nat/entente_reg) : logo entente d'en-tête remplacé
 *     par la rangée des logos clubs ; vignette photo ronde avant chaque nom
 *     (repli initiales). Logo entente conservé en filigrane du terrain.
 *   • vertical Offload (grille photos) : adaptatif au nombre de titulaires
 *     (match à 10, à 12…) — plus de cases « ? » fantômes numérotées 11→15.
 *   • fix : doublon initiales(nom, prenom) supprimé (inversait les pastilles).
 *   • terrain paysage : placement selon la table du FORMAT (data.terrainPos,
 *     fournie par l'éditeur) au lieu du XV en dur → X, 12, 7… corrects.
 *   • pied de page : saison active (data.saisonLibelle) au lieu de 2025/2026 en dur.
 *
 * API publique :
 *   CompoExport.ouvrir(data)  → modale (choix version MOM/entente + format + DL)
 *   CompoExport.rendre(canvas, data, version, format) → dessine (format défaut 'vertical')
 *
 * data = {
 *   titre, sousTitre, meta1, meta2,
 *   titulaires:   [{num, nom, prenom, poste, code, club, ligne}],  // code = code poste (placement terrain), ligne ∈ 'av'|'ch'|'ar'
 *   remplacants:  [{num, nom}],
 *   staff:        [{nom, prenom, roles}],          // roles = roles_encadrement[]
 *   logos: { mom, entente },
 *   terrainPos:   { CODE: {x, y} },               // table terrain du format (repli XV)
 *   saisonLibelle: '…'                            // libellé saison active (pied de page)
 * }
 */
(function () {
  'use strict';

  // ── Palettes par version ────────────────────────────────────────────────
  var THEMES = {
    mom: {
      bgTop: [16, 40, 22], bgBot: [8, 22, 12],
      card: [20, 46, 26], card2: [14, 34, 18], staffBg: [10, 28, 15],
      headL: [30, 70, 38], headR: [40, 90, 48], headTxt: [255, 255, 255],
      headSub: [190, 220, 180],
      accent: [40, 90, 48], jaune: [240, 216, 0], blanc: [255, 255, 255],
      sub: [170, 210, 150], pied: [120, 150, 110],
      liseroAv: [240, 216, 0], liseroAr: [40, 90, 48],
      logoKey: 'mom', filigraneKey: 'mom', filigraneAlpha: 0.20, filigraneBright: 1.0,
      badge: { SAR: [150, 200, 235], MOM: [240, 216, 0], ASCS: [150, 200, 120] },
      badgeTxt: [8, 22, 12]
    },
    entente: {
      bgTop: [6, 18, 42], bgBot: [2, 8, 22],
      card: [18, 34, 64], card2: [14, 26, 50], staffBg: [6, 16, 40],
      headL: [0, 40, 90], headR: [20, 70, 45], headTxt: [255, 255, 255],
      headSub: [144, 216, 240],
      accent: [40, 80, 130], jaune: [240, 216, 0], blanc: [255, 255, 255],
      sub: [144, 216, 240], pied: [90, 110, 140],
      liseroAv: [144, 216, 240], liseroAr: [240, 216, 0],
      logoKey: 'entente', filigraneKey: null, filigraneAlpha: 0.07, filigraneBright: 1.0,
      badge: { SAR: [144, 216, 240], MOM: [240, 216, 0], ASCS: [120, 170, 220] },
      badgeTxt: [8, 28, 60],
      badgeLabel: null
    },
    // Entente Offload M16 — Nationale (logo 6 clubs) et Régionale (logo 4 clubs).
    // Palette identique au thème 'entente' ; seuls le logo (logoKey) et le
    // badge de niveau (badgeLabel) diffèrent.
    entente_nat: {
      bgTop: [6, 18, 42], bgBot: [2, 8, 22],
      card: [18, 34, 64], card2: [14, 26, 50], staffBg: [6, 16, 40],
      headL: [0, 40, 90], headR: [20, 70, 45], headTxt: [255, 255, 255],
      headSub: [144, 216, 240],
      accent: [40, 80, 130], jaune: [240, 216, 0], blanc: [255, 255, 255],
      sub: [144, 216, 240], pied: [90, 110, 140],
      liseroAv: [144, 216, 240], liseroAr: [240, 216, 0],
      logoKey: 'entente_nat', filigraneKey: null, filigraneAlpha: 0.07, filigraneBright: 1.0,
      badge: { SAR: [144, 216, 240], MOM: [240, 216, 0], ASCS: [120, 170, 220] },
      badgeTxt: [8, 28, 60],
      badgeLabel: 'NATIONALE'
    },
    entente_reg: {
      bgTop: [6, 18, 42], bgBot: [2, 8, 22],
      card: [18, 34, 64], card2: [14, 26, 50], staffBg: [6, 16, 40],
      headL: [0, 40, 90], headR: [20, 70, 45], headTxt: [255, 255, 255],
      headSub: [144, 216, 240],
      accent: [40, 80, 130], jaune: [240, 216, 0], blanc: [255, 255, 255],
      sub: [144, 216, 240], pied: [90, 110, 140],
      liseroAv: [144, 216, 240], liseroAr: [240, 216, 0],
      logoKey: 'entente_reg', filigraneKey: null, filigraneAlpha: 0.07, filigraneBright: 1.0,
      badge: { SAR: [144, 216, 240], MOM: [240, 216, 0], ASCS: [120, 170, 220] },
      badgeTxt: [8, 28, 60],
      badgeLabel: 'RÉGIONALE'
    }
  };

  // ── Placement terrain (format paysage) ───────────────────────────────────
  // REPLI UNIQUEMENT depuis EXPORT-RETOUR-TERRAIN-1008 : le rendu utilise
  // data.terrainPos (table du format courant transmise par l'éditeur).
  // Copie EXACTE de TERRAIN_POS_XV de compositions-editor.js (vue Terrain de
  // l'app) : clés = code poste, valeurs = { x:%, y:% }, PACK EN HAUT → ARRIÈRE
  // EN BAS. Les deux écrans partagent ainsi rigoureusement le même placement.
  // Chaque joueur est posé par SON CODE POSTE (pas son numéro de maillot) :
  // un flanker n°6 (3LG) tombe à gauche, n°7 (3LD) à droite, automatiquement.
  var TERRAIN_POS_XV = {
    'PG':  { x: 30.0, y: 8.5 },  'TAL': { x: 45.0, y: 8.5 },  'PD':  { x: 60.0, y: 8.5 },
    '2LG': { x: 37.5, y: 19.9 }, '2LD': { x: 52.5, y: 19.9 },
    '3LG': { x: 22.5, y: 28.8 }, '3LD': { x: 67.5, y: 28.8 }, 'N8':  { x: 45.0, y: 33.2 },
    'DM':  { x: 33.8, y: 51.6 }, 'DO':  { x: 57.0, y: 59.2 },
    'AG':  { x: 12.5, y: 75.9 }, 'CG':  { x: 40.0, y: 75.9 }, 'CD':  { x: 65.0, y: 75.9 },
    'AD':  { x: 87.5, y: 75.9 }, 'AR':  { x: 50.0, y: 93.4 }
  };

  // Libellés courts des rôles d'encadrement (codes renvoyés par
  // get_evenement_with_encadrants → roles_encadrement[]). Repli = code brut
  // « humanisé » si absent de la table (dégradation honnête, jamais d'écran vide).
  var ROLE_STAFF_LABEL = {
    'coach_principal':   'Entr. principal',
    'coach':             'Entraîneur',
    'coach_adjoint':     'Entr. adjoint',
    'entraineur':        'Entraîneur',
    'entraineur_adjoint':'Entr. adjoint',
    'manager':           'Manager',
    'referent':          'Référent',
    'delegue':           'Délégué',
    'soigneur':          'Soigneur',
    'arbitre':           'Arbitre',
    'dirigeant':         'Dirigeant'
  };
  function libelleRoleStaff(roles) {
    var code = (Array.isArray(roles) && roles.length) ? String(roles[0]) : '';
    if (!code) return 'Staff';
    if (ROLE_STAFF_LABEL[code]) return ROLE_STAFF_LABEL[code];
    return code.charAt(0).toUpperCase() + code.slice(1).replace(/_/g, ' ');
  }

  // Dimensions de référence par format.
  //   vertical : feuille « document » d'origine (v1, inchangée) 1680×2380
  //   paysage  : visuel réseaux liste+staff (gauche) / terrain (droite) 1920×1080
  var DIMS = {
    vertical: { W: 1680, H: 2380 },
    paysage:  { W: 1920, H: 1080 }
  };
  // Compat v1 : le rendu vertical référence W/H comme avant.
  var W = DIMS.vertical.W, H = DIMS.vertical.H;

  // ── Utilitaires couleur / police ─────────────────────────────────────────
  function rgb(c) { return 'rgb(' + c[0] + ',' + c[1] + ',' + c[2] + ')'; }
  // EXPORT-PLACE-LIBRE (D2) : rendu d'un poste non pourvu ({libre: true}).
  var COUL_LIBRE = 'rgb(130,140,135)';
  var TXT_LIBRE = 'PLACE LIBRE';
  function font(px, weight, style) {
    // pile de polices condensées « sport » avec repli sûr
    var w = weight || 700;
    var s = style ? (style + ' ') : '';
    return s + w + ' ' + px + 'px "Arial Narrow", "Roboto Condensed", Arial, sans-serif';
  }
  function initiales(prenom, nom) {
    var p = (prenom || '').trim(), n = (nom || '').trim();
    return ((p ? p[0] : '') + (n ? n[0] : '')).toUpperCase();
  }
  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  // Badge de niveau (NATIONALE / RÉGIONALE) dessiné en haut à droite du header.
  // Ne s'affiche que si le thème définit t.badgeLabel. rightEdge = bord droit
  // du header (largeur canvas), hd = hauteur du bandeau header. fs = taille police.
  function drawBadgeNiveau(ctx, t, rightEdge, hd, fs) {
    if (!t.badgeLabel) return;
    var label = t.badgeLabel;
    ctx.font = font(fs, 700);
    var padX = fs * 0.7, padY = fs * 0.45;
    var tw = ctx.measureText(label).width;
    var bw = tw + padX * 2, bh = fs + padY * 2;
    var bx = rightEdge - bw - fs * 0.9;
    var by = (hd - bh) / 2;
    // pastille jaune, texte bleu marine (contraste fort sur header sombre)
    ctx.fillStyle = rgb(t.jaune);
    roundRect(ctx, bx, by, bw, bh, bh / 2);
    ctx.fill();
    ctx.fillStyle = rgb(t.badgeTxt);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, bx + bw / 2, by + bh / 2 + 1);
    // reset des alignements pour ne pas perturber la suite du rendu
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
  }

  // ── Chargement d'images (logos) avec cache ───────────────────────────────
  var _imgCache = {};
  function loadImage(url) {
    return new Promise(function (resolve) {
      if (!url) { resolve(null); return; }
      if (_imgCache[url]) { resolve(_imgCache[url]); return; }
      var im = new Image();
      im.crossOrigin = 'anonymous';
      im.onload = function () { _imgCache[url] = im; resolve(im); };
      im.onerror = function () { resolve(null); }; // dégradation honnête : pas de logo
      im.src = url;
    });
  }

  // Dessine une image en préservant son ratio, dans une boîte de hauteur h.
  // Halo clair radial derrière un logo (améliore le contraste d'un logo
  // sombre sur fond sombre). Dessiné AVANT le logo.
  function drawHaloLogo(ctx, im, x, y, h) {
    var ratio = im.width / im.height;
    var w = Math.round(h * ratio);
    var cx = x + w / 2, cy = y + h / 2, r = h * 0.62;
    var g = ctx.createRadialGradient(cx, cy, r * 0.4, cx, cy, r);
    g.addColorStop(0, 'rgba(240,244,247,0.92)');
    g.addColorStop(1, 'rgba(240,244,247,0)');
    ctx.save(); ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawImgH(ctx, im, x, y, h, alpha) {
    if (!im) return 0;
    var ratio = im.width / im.height;
    var w = Math.round(h * ratio);
    if (alpha != null) { ctx.save(); ctx.globalAlpha = alpha; }
    ctx.drawImage(im, x, y, w, h);
    if (alpha != null) ctx.restore();
    return w;
  }

  // Pied de page : « titre · SAISON <libellé saison active> ». La saison vient de
  // data.saisonLibelle (SupabaseHub.getSaisonActive, collecte éditeur) — fin du
  // « SAISON 2025/2026 » en dur. Absente → simplement omise (jamais de valeur
  // inventée) ; plus de « · » orphelin quand le titre est vide.
  function piedDePage(data) {
    // SAISON-DOUBLON (17/12/2026) : le libellé en base vaut déjà « Saison
    // 2026/2027 » → on retire un « Saison » de tête avant de préfixer.
    var sais = data.saisonLibelle
      ? ('SAISON ' + String(data.saisonLibelle).replace(/^\s*saison\s+/i, '').toUpperCase()) : '';
    return [data.titre, sais].filter(Boolean).join(' · ');
  }

  // ── Dégradé vertical de fond ──────────────────────────────────────────────
  function fondDegrade(ctx, top, bot) {
    var g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, rgb(top));
    g.addColorStop(1, rgb(bot));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }

  // ── Rendu principal ───────────────────────────────────────────────────────
  // Renvoie une Promise (chargement des logos asynchrone).
  function rendreVertical(canvas, data, version) {
    var t = THEMES[version] || THEMES.mom;
    canvas.width = W; canvas.height = H;
    var ctx = canvas.getContext('2d');
    ctx.textBaseline = 'top';

    var logos = data.logos || {};
    return Promise.all([
      loadImage(logos[t.logoKey]),
      loadImage(logos[t.filigraneKey])
    ]).then(function (imgs) {
      var logoHead = imgs[0];
      var filigrane = imgs[1];

      // 1) Fond
      fondDegrade(ctx, t.bgTop, t.bgBot);

      // 2) Filigrane centré (écusson MOM) — derrière la compo
      if (filigrane) {
        var fh = 1850;
        var fw = Math.round(fh * (filigrane.width / filigrane.height));
        drawImgH(ctx, filigrane, Math.round(W / 2 - fw / 2), 470, fh, t.filigraneAlpha);
      }

      // 3) En-tête (dégradé horizontal)
      var hd = 230;
      var gh = ctx.createLinearGradient(0, 0, W, 0);
      gh.addColorStop(0, rgb(t.headL)); gh.addColorStop(1, rgb(t.headR));
      ctx.fillStyle = gh; ctx.fillRect(0, 0, W, hd);
      ctx.fillStyle = rgb(t.jaune); ctx.fillRect(0, hd - 5, W, 5);

      var logoW = 0;
      if (logoHead) {
        var _lhv = t.badgeLabel ? 220 : 174;
        var _lyv = t.badgeLabel ? Math.round((230 - _lhv) / 2) : 28;
        if (t.badgeLabel) drawHaloLogo(ctx, logoHead, 40, _lyv, _lhv);
        logoW = drawImgH(ctx, logoHead, 40, _lyv, _lhv);
      }
      var tx = 40 + (logoW || 0) + (logoW ? 45 : 0);

      ctx.fillStyle = rgb(t.headTxt);
      ctx.font = font(52, 700);
      ctx.fillText(data.titre || '', tx, 30);
      ctx.font = font(40, 700, 'italic');
      ctx.fillStyle = (version === 'mom') ? rgb(t.headTxt) : rgb(t.jaune);
      ctx.fillText(data.sousTitre || '', tx, 92);
      ctx.fillStyle = rgb(t.headSub);
      ctx.font = font(32, 500);
      ctx.fillText(data.meta1 || '', tx, 148);
      ctx.font = font(30, 500);
      ctx.fillText(data.meta2 || '', tx, 186);
      drawBadgeNiveau(ctx, t, W, hd, 42);

      // 4) Titre de section
      var top = hd + 40;
      ctx.fillStyle = rgb(t.jaune);
      ctx.font = font(42, 700);
      ctx.fillText('LE XV DE DÉPART', 40, top);
      ctx.fillStyle = rgb(t.accent);
      ctx.fillRect(40, top + 58, W - 80, 4);

      // 5) Cartes joueurs (2 colonnes, réparties pour remplir la hauteur)
      var titulaires = data.titulaires || [];
      var remplacants = data.remplacants || [];
      var staff = (data.staff || []).filter(function (s) { return s && s.nom; });
      var yCards = top + 90;
      // Bloc bas = remplaçants + (staff si présent), ancré au-dessus du pied.
      // remplaçants : titre + filet (82) + remRows × 64.
      // staff : titre (40) + staffRows × 40 (2 colonnes).
      var remRows = Math.ceil(Math.max(remplacants.length, 1) / 2);
      var blocRemplH = 82 + remRows * 64;
      var staffRows = staff.length ? Math.ceil(staff.length / 2) : 0;
      var blocStaffH = staff.length ? (40 + staffRows * 40) : 0;
      var basH = blocRemplH + (blocStaffH ? blocStaffH + 16 : 0);
      var yRemplTitre = H - 70 - basH;
      var nbRows = Math.ceil(Math.max(titulaires.length, 1) / 2);
      var zone = yRemplTitre - 40 - yCards;
      var rowh = Math.floor(zone / Math.max(nbRows, 1));
      var ch = rowh - 16;
      var cw = Math.floor((W - 40 - 40 - 30) / 2);

      function carte(x, y, j) {
        if (j && j.libre) { carteLibre(x, y, j); return; }
        ctx.fillStyle = rgb(t.card);
        roundRect(ctx, x, y, cw, ch, 14); ctx.fill();
        // liseré ligne
        var lis = (j.ligne === 'av') ? t.liseroAv : t.liseroAr;
        ctx.fillStyle = rgb(lis);
        ctx.fillRect(x, y + 8, 8, ch - 16);
        // numéro
        ctx.fillStyle = rgb(t.jaune);
        ctx.font = font(58, 700);
        ctx.fillText(String(j.num != null ? j.num : ''), x + 34, y + ch / 2 - 36);
        // pastille initiales
        var cx = x + 165, cy = y + ch / 2, rr = 46;
        ctx.fillStyle = rgb(t.card2);
        ctx.beginPath(); ctx.arc(cx, cy, rr, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = rgb(version === 'mom' ? t.jaune : t.sub);
        ctx.font = font(34, 700);
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(initiales(j.prenom, j.nom), cx, cy + 2);
        ctx.textAlign = 'left'; ctx.textBaseline = 'top';
        // nom + sous-ligne
        ctx.fillStyle = rgb(t.blanc);
        ctx.font = font(38, 700);
        ctx.fillText((j.nom || '').toUpperCase(), x + 235, y + ch / 2 - 42);
        ctx.fillStyle = rgb(t.sub);
        ctx.font = font(24, 400);
        var sous = (j.prenom || '') + (j.poste ? ('  ·  ' + j.poste) : '');
        ctx.fillText(sous, x + 235, y + ch / 2 + 4);
        // badge club
        var club = (j.club || '').toUpperCase();
        if (club) {
          var bc = t.badge[club] || t.accent;
          ctx.font = font(22, 700);
          var bw = ctx.measureText(club).width + 28;
          ctx.fillStyle = rgb(bc);
          roundRect(ctx, x + cw - bw - 20, y + ch / 2 - 17, bw, 34, 7); ctx.fill();
          ctx.fillStyle = rgb(t.badgeTxt);
          ctx.fillText(club, x + cw - bw - 6, y + ch / 2 - 14);
        }
      }

      // EXPORT-PLACE-LIBRE (D2) : poste du format non pourvu → carte atténuée
      // « PLACE LIBRE » (numéro + poste conservés, pastille « ? »).
      function carteLibre(x, y, j) {
        ctx.fillStyle = rgb(t.card2);
        roundRect(ctx, x, y, cw, ch, 14); ctx.fill();
        ctx.fillStyle = COUL_LIBRE;
        ctx.font = font(58, 700);
        ctx.fillText(String(j.num != null ? j.num : ''), x + 34, y + ch / 2 - 36);
        var cx = x + 165, cy = y + ch / 2, rr = 46;
        ctx.save();
        ctx.setLineDash([8, 6]); ctx.lineWidth = 3; ctx.strokeStyle = COUL_LIBRE;
        ctx.beginPath(); ctx.arc(cx, cy, rr, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
        ctx.fillStyle = COUL_LIBRE; ctx.font = font(34, 700);
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('?', cx, cy + 2);
        ctx.textAlign = 'left'; ctx.textBaseline = 'top';
        ctx.font = font(38, 700);
        ctx.fillText(TXT_LIBRE, x + 235, y + ch / 2 - 42);
        ctx.font = font(24, 400);
        ctx.fillText(j.poste || '', x + 235, y + ch / 2 + 4);
      }

      var y = yCards, i;
      for (i = 0; i < titulaires.length; i += 2) {
        carte(40, y, titulaires[i]);
        if (i + 1 < titulaires.length) carte(40 + cw + 30, y, titulaires[i + 1]);
        y += rowh;
      }

      // 6) Remplaçants
      ctx.fillStyle = rgb(t.jaune);
      ctx.font = font(38, 700);
      ctx.fillText('REMPLAÇANTS', 40, yRemplTitre);
      ctx.fillStyle = rgb(t.accent);
      ctx.fillRect(40, yRemplTitre + 54, W - 80, 3);
      var ry = yRemplTitre + 78, remh = 64;
      for (i = 0; i < remplacants.length; i++) {
        var r = remplacants[i];
        var col = i % 2, row = Math.floor(i / 2);
        var rx = 40 + col * (cw + 30), yy = ry + row * remh;
        var vide = (!r.nom || r.nom === '–');
        ctx.fillStyle = rgb(t.card2);
        roundRect(ctx, rx, yy, cw, remh - 12, 10); ctx.fill();
        ctx.fillStyle = vide ? 'rgb(110,110,90)' : rgb(t.jaune);
        ctx.font = font(32, 700);
        ctx.fillText(String(r.num != null ? r.num : ''), rx + 26, yy + 10);
        var pcx = rx + 118, pcy = yy + (remh - 12) / 2, prr = 22;
        ctx.fillStyle = rgb(vide ? t.card2 : t.card);
        ctx.beginPath(); ctx.arc(pcx, pcy, prr, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = vide ? 'rgb(110,110,90)' : rgb(t.blanc);
        ctx.font = font(30, 700);
        ctx.fillText(vide ? '–' : r.nom, rx + 158, yy + 12);
      }

      // 6bis) Staff (encadrants de l'évènement) — 2 colonnes, SOUS les remplaçants.
      // Position calculée depuis yRemplTitre + blocRemplH (la réserve basse a été
      // dimensionnée pour ne pas chevaucher, cf. basH plus haut). staff déjà filtré.
      if (staff.length) {
        var syTitre = yRemplTitre + blocRemplH + 16;
        ctx.fillStyle = rgb(t.jaune); ctx.font = font(34, 700);
        ctx.fillText('STAFF', 40, syTitre);
        var sy0 = syTitre + 44, srh = 40;
        for (i = 0; i < staff.length; i++) {
          var s = staff[i];
          var sc = i % 2, srow = Math.floor(i / 2);
          var sx = 40 + sc * (cw + 30), syy = sy0 + srow * srh;
          ctx.fillStyle = rgb(t.card2);
          roundRect(ctx, sx, syy, cw, srh - 8, 8); ctx.fill();
          ctx.fillStyle = rgb(t.sub); ctx.font = font(22, 500);
          ctx.fillText(libelleRoleStaff(s.roles), sx + 16, syy + 7);
          ctx.fillStyle = rgb(t.blanc); ctx.font = font(24, 700);
          var pr = (s.prenom || '').trim();
          var nm = (pr ? (pr.charAt(0).toUpperCase() + '. ') : '') + (s.nom || '').toUpperCase();
          ctx.fillText(nm, sx + 200, syy + 6);
        }
      }

      // 7) Pied de page
      ctx.fillStyle = rgb(t.pied);
      ctx.font = font(20, 400);
      ctx.fillText(piedDePage(data), 40, H - 40);
      ctx.textAlign = 'right';
      ctx.fillText(data.dateExport || '', W - 40, H - 40);
      ctx.textAlign = 'left';

      return canvas;
    });
  }

  // Label terrain : « Prénom N. ». Le prénom est abrégé en « P. » au-delà
  // de maxLen caractères (évite le débordement sur les maillots voisins du
  // pack). maxLen = 9 (couvre Agathe, Nathan, Marvin, Gabriel, Benjamin ;
  // abrège « Sidi Mohamed » → « Sidi M. »… → ici prénom composé : 1er mot + .).
  function labelTerrain(prenom, nom) {
    var p = (prenom || '').trim();
    var n = (nom || '').trim();
    var initNom = n ? (n.charAt(0).toUpperCase() + '.') : '';
    if (!p) return initNom;
    // prénom composé (espace) trop long → 1er mot + initiale du 2e
    if (p.length > 9) {
      var mots = p.split(/\s+/);
      if (mots.length > 1) {
        p = mots[0] + ' ' + mots[1].charAt(0).toUpperCase() + '.';
        if (p.length > 11) p = mots[0].slice(0, 8) + '.';
      } else {
        p = p.slice(0, 8) + '.';
      }
    }
    return (p + ' ' + initNom).trim();
  }

  // ── Maillot/jersey stylisé (avatar terrain) ──────────────────────────────
  // Dessine une forme de maillot centrée en (cx, cy), hauteur ~h, avec le
  // numéro dessus et les initiales sous le col. avant=true → maillot plein
  // (couleur jaune charte), sinon contour (arrières). Canvas pur, lisible petit.
  function dessinerMaillot(ctx, cx, cy, h, j, t, version, avant) {
    var w = h * 0.92;
    var x = cx - w / 2, y = cy - h / 2;
    // points du maillot (épaules, manches, corps)
    var sh = h * 0.22;           // hauteur d'épaule
    var nk = w * 0.30;           // demi-encolure
    ctx.beginPath();
    ctx.moveTo(x + w * 0.28, y);                 // épaule gauche haut
    ctx.lineTo(cx - nk, y + sh * 0.55);          // encolure gauche
    ctx.quadraticCurveTo(cx, y + sh * 0.95, cx + nk, y + sh * 0.55); // col
    ctx.lineTo(x + w * 0.72, y);                 // épaule droite haut
    ctx.lineTo(x + w, y + sh);                   // manche droite
    ctx.lineTo(x + w * 0.80, y + sh * 1.6);      // dessous manche droite
    ctx.lineTo(x + w * 0.80, y + h);             // bas droit
    ctx.lineTo(x + w * 0.20, y + h);             // bas gauche
    ctx.lineTo(x + w * 0.20, y + sh * 1.6);      // dessous manche gauche
    ctx.lineTo(x, y + sh);                       // manche gauche
    ctx.closePath();
    var coul = (version === 'mom') ? t.jaune : (avant ? t.jaune : t.sub);
    if (j && j.libre) {
      // EXPORT-PLACE-LIBRE (D2) : maillot en pointillé atténué, n° + « Libre ».
      ctx.save();
      ctx.fillStyle = rgb(t.card2); ctx.fill();
      ctx.setLineDash([Math.max(4, h * 0.08), Math.max(3, h * 0.06)]);
      ctx.lineWidth = Math.max(2, h * 0.04); ctx.strokeStyle = COUL_LIBRE; ctx.stroke();
      ctx.restore();
      ctx.fillStyle = COUL_LIBRE;
      ctx.font = font(Math.round(h * 0.42), 700);
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(String(j.num != null ? j.num : ''), cx, y + h * 0.60);
      ctx.font = font(Math.round(h * 0.24), 700);
      ctx.fillText('Libre', cx, y + h + h * 0.20);
      ctx.textAlign = 'left'; ctx.textBaseline = 'top';
      return;
    }
    if (avant) {
      ctx.fillStyle = rgb(t.jaune); ctx.fill();
      ctx.lineWidth = Math.max(2, h * 0.04); ctx.strokeStyle = rgb(t.bgBot); ctx.stroke();
    } else {
      ctx.fillStyle = rgb(t.card); ctx.fill();
      ctx.lineWidth = Math.max(2, h * 0.05); ctx.strokeStyle = rgb(coul); ctx.stroke();
    }
    // numéro sur le maillot
    ctx.fillStyle = avant ? rgb(t.bgBot) : rgb(coul);
    ctx.font = font(Math.round(h * 0.42), 700);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(String(j.num != null ? j.num : ''), cx, y + h * 0.60);
    // label sous le maillot : « Prénom N. » (prénom abrégé si long)
    ctx.fillStyle = rgb(t.blanc);
    ctx.font = font(Math.round(h * 0.24), 700);
    ctx.fillText(labelTerrain(j.prenom, j.nom), cx, y + h + h * 0.20);
    ctx.textAlign = 'left'; ctx.textBaseline = 'top';
  }

  // ── Rendu PAYSAGE (1920×1080) : liste+staff à gauche, terrain à droite ────
  // Réutilise les mêmes helpers/THEMES que le vertical. Le terrain place les
  // joueurs par CODE POSTE via TERRAIN_POS_XV (placement = vue Terrain de l'app).
  function rendrePaysage(canvas, data, version) {
    var t = THEMES[version] || THEMES.mom;
    var PW = DIMS.paysage.W, PH = DIMS.paysage.H;
    canvas.width = PW; canvas.height = PH;
    var ctx = canvas.getContext('2d');
    ctx.textBaseline = 'top';

    var logos = data.logos || {};
    // EXPORT-RETOUR-TERRAIN-1008 — versions Offload (entente_nat / entente_reg) :
    //   • en-tête : le logo entente est remplacé par la rangée des logos clubs
    //     (même liste FIXE par version que l'export vertical photos) ;
    //   • liste : vignette photo ronde (cerclée couleur club) avant chaque nom,
    //     repli initiales si pas de photo (RGPD : photoUrl filtré en amont).
    // Le logo entente reste utilisé en filigrane du terrain. Versions MOM /
    // entente historique : rendu inchangé.
    var offload = (version === 'entente_nat' || version === 'entente_reg');
    var logosClubs = offload
      ? ((version === 'entente_reg' ? data.logosClubsReg : data.logosClubsNat) || data.logosClubs || [])
      : [];
    var titPre = data.titulaires || [];
    var aCharger = [
      loadImage(logos[t.logoKey]),
      loadImage(logos[t.filigraneKey] || logos[t.logoKey])
    ];
    logosClubs.forEach(function (l) { aCharger.push(loadImage(l.url)); });
    if (offload) titPre.forEach(function (j) { aCharger.push(loadImage(j && j.photoUrl)); });
    return Promise.all(aCharger).then(function (imgs) {
      var logoHead = imgs[0];
      var filigrane = imgs[1];
      var logoClubImgs = imgs.slice(2, 2 + logosClubs.length);
      var photoDe = new Map();
      if (offload) {
        titPre.forEach(function (j, k) { photoDe.set(j, imgs[2 + logosClubs.length + k] || null); });
      }

      // 1) Fond
      var g = ctx.createLinearGradient(0, 0, 0, PH);
      g.addColorStop(0, rgb(t.bgTop)); g.addColorStop(1, rgb(t.bgBot));
      ctx.fillStyle = g; ctx.fillRect(0, 0, PW, PH);

      // 2) En-tête
      var hd = 132;
      var gh = ctx.createLinearGradient(0, 0, PW, 0);
      gh.addColorStop(0, rgb(t.headL)); gh.addColorStop(1, rgb(t.headR));
      ctx.fillStyle = gh; ctx.fillRect(0, 0, PW, hd);
      ctx.fillStyle = rgb(t.jaune); ctx.fillRect(0, hd - 5, PW, 5);
      var logoW = 0;
      if (offload && logosClubs.length) {
        // Rangée de logos clubs en pastilles blanches (style export vertical photos)
        var ls = 84, lgap = 24, lhalo = 8;
        var lcy = hd / 2 - 2;
        for (var li = 0; li < logosClubs.length; li++) {
          var lcx = 36 + lhalo + ls / 2 + li * (ls + lgap);
          ctx.save();
          ctx.shadowColor = 'rgba(0,0,0,0.4)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 3;
          ctx.fillStyle = '#ffffff';
          ctx.beginPath(); ctx.arc(lcx, lcy, ls / 2 + lhalo, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
          var lim = logoClubImgs[li];
          if (lim) {
            ctx.save();
            ctx.beginPath(); ctx.arc(lcx, lcy, ls / 2 + 2, 0, Math.PI * 2); ctx.clip();
            var lr = lim.width / lim.height, ldw, ldh;
            if (lr > 1) { ldw = ls; ldh = ls / lr; } else { ldh = ls; ldw = ls * lr; }
            ctx.drawImage(lim, lcx - ldw / 2, lcy - ldh / 2, ldw, ldh);
            ctx.restore();
          }
        }
        logoW = logosClubs.length * ls + (logosClubs.length - 1) * lgap + 2 * lhalo;
      } else if (logoHead) {
        var _lh = t.badgeLabel ? 150 : 96;      // versions Offload : logo agrandi
        var _ly = t.badgeLabel ? Math.round((hd - _lh) / 2) : 20;
        if (t.badgeLabel) drawHaloLogo(ctx, logoHead, 36, _ly, _lh);
        logoW = drawImgH(ctx, logoHead, 36, _ly, _lh);
      }
      var tx = 36 + (logoW || 0) + (logoW ? 30 : 0);
      ctx.textBaseline = 'top';
      ctx.fillStyle = rgb(t.headTxt); ctx.font = font(46, 700);
      ctx.fillText(data.titre || '', tx, 22);
      ctx.font = font(30, 700, 'italic');
      ctx.fillStyle = (version === 'mom') ? rgb(t.headTxt) : rgb(t.jaune);
      ctx.fillText(data.sousTitre || '', tx, 72);
      ctx.fillStyle = rgb(t.headSub); ctx.font = font(26, 500);
      var metaLine = [data.meta1, data.meta2].filter(Boolean).join('  ·  ');
      ctx.fillText(metaLine, tx + (data.sousTitre ? 150 : 0), 78);
      drawBadgeNiveau(ctx, t, PW, hd, 34);

      // Géométrie 2 colonnes principales (gauche = liste, droite = terrain)
      var leftW = Math.round(PW * 0.52);
      var rightX = leftW, rightW = PW - leftW;
      ctx.fillStyle = rgb(t.accent);
      ctx.fillRect(leftW, hd + 14, 2, PH - hd - 34);

      // 3) COLONNE GAUCHE — liste (2 colonnes internes) + remplaçants + staff
      var pad = 28;
      var lx = pad;
      var lw = leftW - pad * 2;
      var y = hd + 24;
      ctx.fillStyle = rgb(t.jaune); ctx.font = font(30, 700);
      ctx.fillText('LE XV DE DÉPART', lx, y);
      ctx.fillStyle = rgb(t.accent); ctx.fillRect(lx, y + 38, lw, 3);
      y += 50;

      var titulaires = data.titulaires || [];
      var remplacants = data.remplacants || [];
      var staff = (data.staff || []).filter(function (s) { return s && s.nom; });

      // Réserve bas : remplaçants (2 col) + staff (2 col)
      var remRows = Math.ceil(Math.max(remplacants.length, 1) / 2);
      var staffRows = staff.length ? Math.ceil(staff.length / 2) : 0;
      var hRem = 30 + remRows * 34;
      var hStaff = staff.length ? (30 + staffRows * 30) : 0;
      var basReserve = hRem + hStaff + 20;

      // Liste sur 2 colonnes internes : col gauche 1→8, col droite 9→15
      var innerGap = 16;
      var colW = Math.floor((lw - innerGap) / 2);
      // EXPORT-RETOUR-TERRAIN-1008 : coupure équilibrée selon le format
      // (XV → 8/7 inchangé ; à 12 → 6/6 ; à 10 → 5/5) et hauteur de ligne
      // plafonnée à celle d'un XV pour ne pas étirer les cartes.
      var coupe = Math.min(8, Math.ceil(titulaires.length / 2));
      var col1 = titulaires.slice(0, coupe);
      var col2 = titulaires.slice(coupe);
      var nbRows = Math.max(col1.length, col2.length, 1);
      var zone = (PH - 30 - basReserve) - y;
      var rowh = Math.max(30, Math.min(Math.floor(zone / 8), Math.floor(zone / nbRows)));
      var ch = rowh - 5;

      function carteL(cx0, yy, j) {
        if (!j) return;
        if (j.libre) {
          // EXPORT-PLACE-LIBRE (D2) : carte atténuée, numéro + poste, « ? ».
          ctx.fillStyle = rgb(t.card2);
          roundRect(ctx, cx0, yy, colW, ch, 7); ctx.fill();
          ctx.fillStyle = COUL_LIBRE; ctx.font = font(Math.min(24, ch - 6), 700);
          ctx.fillText(String(j.num != null ? j.num : ''), cx0 + 12, yy + ch / 2 - Math.min(24, ch - 6) / 2);
          var lrr = offload ? Math.max(12, Math.min(27, (ch - 10) / 2)) : Math.min(15, (ch - 6) / 2);
          var lcx = offload ? cx0 + 46 + lrr : cx0 + 52, lcy = yy + ch / 2;
          ctx.save();
          ctx.setLineDash([5, 4]); ctx.lineWidth = 2; ctx.strokeStyle = COUL_LIBRE;
          ctx.beginPath(); ctx.arc(lcx, lcy, lrr, 0, Math.PI * 2); ctx.stroke();
          ctx.restore();
          ctx.fillStyle = COUL_LIBRE; ctx.font = font(Math.max(10, Math.round(lrr * 0.8)), 700);
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText('?', lcx, lcy + 1);
          ctx.textAlign = 'left'; ctx.textBaseline = 'top';
          var lnX = lcx + lrr + 10;
          ctx.font = font(Math.min(19, ch - 10), 700);
          ctx.fillText(TXT_LIBRE, lnX, yy + (ch - 14) / 2 - 7);
          ctx.font = font(Math.min(13, ch - 14), 400);
          ctx.fillText((j.poste || ''), lnX, yy + ch / 2 + 3);
          return;
        }
        ctx.fillStyle = rgb(t.card);
        roundRect(ctx, cx0, yy, colW, ch, 7); ctx.fill();
        var lis = (j.ligne === 'av') ? t.liseroAv : t.liseroAr;
        ctx.fillStyle = rgb(lis); ctx.fillRect(cx0, yy + 3, 5, ch - 6);
        // numéro
        ctx.fillStyle = rgb(t.jaune); ctx.font = font(Math.min(24, ch - 6), 700);
        ctx.fillText(String(j.num != null ? j.num : ''), cx0 + 12, yy + ch / 2 - Math.min(24, ch - 6) / 2);
        // pastille : vignette photo (Offload) ou initiales
        var rr, pcx, pcy = yy + ch / 2;
        if (offload) {
          rr = Math.max(12, Math.min(27, (ch - 10) / 2));
          pcx = cx0 + 46 + rr;
          // cerclage couleur club
          ctx.fillStyle = couleurClubPhoto(j);
          ctx.beginPath(); ctx.arc(pcx, pcy, rr + 3, 0, Math.PI * 2); ctx.fill();
          var ph = photoDe.get(j);
          ctx.save();
          ctx.beginPath(); ctx.arc(pcx, pcy, rr, 0, Math.PI * 2); ctx.clip();
          if (ph) {
            // cover, cadré haut (photos déjà recadrées visage à l'import)
            var d = rr * 2, pr0 = ph.width / ph.height, pdw, pdh;
            if (pr0 > 1) { pdh = d; pdw = d * pr0; } else { pdw = d; pdh = d / pr0; }
            ctx.drawImage(ph, pcx - pdw / 2, pcy - rr, pdw, pdh);
          } else {
            ctx.fillStyle = rgb(t.card2); ctx.fillRect(pcx - rr, pcy - rr, rr * 2, rr * 2);
            ctx.fillStyle = rgb(t.sub);
            ctx.font = font(Math.max(10, Math.round(rr * 0.8)), 700);
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText(initiales(j.prenom, j.nom), pcx, pcy + 1);
          }
          ctx.restore();
        } else {
          rr = Math.min(15, (ch - 6) / 2);
          pcx = cx0 + 52;
          ctx.fillStyle = rgb(t.card2);
          ctx.beginPath(); ctx.arc(pcx, pcy, rr, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = rgb(version === 'mom' ? t.jaune : t.sub);
          ctx.font = font(Math.max(10, rr - 1), 700);
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(initiales(j.prenom, j.nom), pcx, pcy + 1);
        }
        ctx.textAlign = 'left'; ctx.textBaseline = 'top';
        // nom + sous-ligne
        var nX = pcx + rr + 10;
        ctx.fillStyle = rgb(t.blanc); ctx.font = font(Math.min(19, ch - 10), 700);
        ctx.fillText((j.nom || '').toUpperCase(), nX, yy + (ch - 14) / 2 - 7);
        ctx.fillStyle = rgb(t.sub); ctx.font = font(Math.min(13, ch - 14), 400);
        ctx.fillText((j.poste || ''), nX, yy + ch / 2 + 3);
      }
      for (var r = 0; r < nbRows; r++) {
        var yy = y + r * rowh;
        carteL(lx, yy, col1[r]);
        carteL(lx + colW + innerGap, yy, col2[r]);
      }

      // Remplaçants (2 colonnes)
      var yRem = PH - 30 - basReserve + 4;
      ctx.fillStyle = rgb(t.jaune); ctx.font = font(22, 700);
      ctx.fillText('REMPLAÇANTS', lx, yRem);
      var ry = yRem + 28;
      for (var i = 0; i < remplacants.length; i++) {
        var rm = remplacants[i];
        var c = i % 2, rr2 = Math.floor(i / 2);
        var rx = lx + c * (colW + innerGap), ey = ry + rr2 * 34;
        var vide = (!rm.nom || rm.nom === '–');
        ctx.fillStyle = rgb(t.card2); roundRect(ctx, rx, ey, colW, 28, 6); ctx.fill();
        ctx.fillStyle = vide ? 'rgb(110,110,90)' : rgb(t.jaune); ctx.font = font(18, 700);
        ctx.fillText(String(rm.num != null ? rm.num : ''), rx + 10, ey + 6);
        ctx.fillStyle = vide ? 'rgb(110,110,90)' : rgb(t.blanc); ctx.font = font(17, 700);
        ctx.fillText(vide ? '–' : rm.nom, rx + 44, ey + 7);
      }

      // Staff (2 colonnes, sous les remplaçants)
      if (staff.length) {
        var ys = ry + remRows * 34 + 8;
        ctx.fillStyle = rgb(t.jaune); ctx.font = font(22, 700);
        ctx.fillText('STAFF', lx, ys); ys += 26;
        for (i = 0; i < staff.length; i++) {
          var s = staff[i];
          var c2 = i % 2, sr = Math.floor(i / 2);
          var sx = lx + c2 * (colW + innerGap), sy = ys + sr * 30;
          ctx.fillStyle = rgb(t.card2); roundRect(ctx, sx, sy, colW, 26, 6); ctx.fill();
          ctx.fillStyle = rgb(t.sub); ctx.font = font(13, 500);
          ctx.fillText(libelleRoleStaff(s.roles), sx + 10, sy + 6);
          ctx.fillStyle = rgb(t.blanc); ctx.font = font(15, 700);
          var pr = (s.prenom || '').trim();
          var nm = (pr ? (pr.charAt(0).toUpperCase() + '. ') : '') + (s.nom || '').toUpperCase();
          ctx.fillText(nm, sx + 96, sy + 5);
        }
      }

      // 4) COLONNE DROITE — terrain
      var rpad = 26;
      var tX0c = rightX + rpad, tY0 = hd + 24;
      var tW = rightW - rpad * 2;
      ctx.fillStyle = rgb(t.jaune); ctx.font = font(28, 700);
      ctx.textAlign = 'center';
      ctx.fillText('SUR LE TERRAIN', rightX + rightW / 2, tY0);
      ctx.textAlign = 'left';
      var fieldY = tY0 + 40;
      var fieldH = PH - 30 - fieldY;
      ctx.fillStyle = rgb(t.card2);
      roundRect(ctx, tX0c, fieldY, tW, fieldH, 12); ctx.fill();
      ctx.save();
      roundRect(ctx, tX0c, fieldY, tW, fieldH, 12); ctx.clip();
      // filigrane derrière le terrain — MOM gardé, ENTENTE réduit (retour terrain)
      if (filigrane) {
        var frac = (version === 'mom') ? 0.70 : (t.badgeLabel ? 0.62 : 0.46);
        var alph = (version === 'mom') ? 0.16 : (t.badgeLabel ? 0.10 : 0.12);
        var ffh = Math.round(fieldH * frac);
        var ffw = Math.round(ffh * (filigrane.width / filigrane.height));
        drawImgH(ctx, filigrane, Math.round(tX0c + tW / 2 - ffw / 2),
                 Math.round(fieldY + fieldH / 2 - ffh / 2), ffh, alph);
      }
      ctx.strokeStyle = rgb(t.accent); ctx.globalAlpha = 0.5; ctx.lineWidth = 2;
      [0.14, 0.86].forEach(function (fx) {
        ctx.beginPath(); ctx.moveTo(tX0c + tW * fx, fieldY); ctx.lineTo(tX0c + tW * fx, fieldY + fieldH); ctx.stroke();
      });
      ctx.beginPath(); ctx.moveTo(tX0c, fieldY + fieldH / 2); ctx.lineTo(tX0c + tW, fieldY + fieldH / 2); ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.restore();

      // maillots joueurs par CODE POSTE — table du FORMAT de la compo
      // (EXPORT-RETOUR-TERRAIN-1008 : data.terrainPos fourni par l'éditeur =
      // terrainPosCourant(), même table que la vue Terrain de l'app pour tous
      // les formats XV/13/12/X/9/8/7/5). Repli TERRAIN_POS_XV si absent.
      var posTerrain = (data.terrainPos && typeof data.terrainPos === 'object')
        ? data.terrainPos : TERRAIN_POS_XV;
      var mH = Math.max(48, Math.min(72, Math.round(tW / 9)));
      function placerMaillot(j) {
        var pos = j.code ? posTerrain[j.code] : null;
        if (!pos) return;
        var px = tX0c + tW * (pos.x / 100);
        var py = fieldY + fieldH * (pos.y / 100);
        dessinerMaillot(ctx, px, py - mH * 0.15, mH, j, t, version, (j.ligne === 'av'));
      }
      for (i = 0; i < titulaires.length; i++) placerMaillot(titulaires[i]);

      // 5) Pied de page
      ctx.fillStyle = rgb(t.pied); ctx.font = font(18, 400);
      ctx.fillText(piedDePage(data), 36, PH - 26);
      ctx.textAlign = 'right';
      ctx.fillText(data.dateExport || '', PW - 36, PH - 26);
      ctx.textAlign = 'left';

      return canvas;
    });
  }


  // ── Rendu "grille de portraits" (versions Offload, format vertical) ──────────
  // Grille 4 colonnes de photos joueurs (titulaires), header bleu ciel, logo
  // agrandi, cartes numéro + nom + poste, case remplaçants en liste, pied de page.
  // RGPD : data.titulaires[i].photoUrl n'est renseigné QUE pour les joueurs ayant
  // droit + photo (filtre fait en amont). Sinon repli initiales. Dégradation
  // honnête : photo qui ne charge pas → repli initiales, jamais de trou.
  // (EXPORT-RETOUR-TERRAIN-1008 : doublon de initiales(nom, prenom) supprimé ici —
  //  déclaré après celui du haut, il l'écrasait par hoisting avec les arguments
  //  inversés → pastilles « NP » au lieu de « PN ». Le rendu photos utilise
  //  initialesPhoto(j), non concerné.)

  // ── Rendu "grille de portraits" v2 (design Éclats — versions Offload) ────────
  // Fond navy dégradé + rayons/cercles filigrane + bande néon multi-clubs.
  // En-tête : grille des logos clubs (data.logosClubs) en pastilles blanches.
  // Cartes photo blanches (photos déjà recadrées au visage à l'import) avec
  // triangle numéro + pastille poste COLORÉS par le club du joueur, badge
  // capitaine « C » (j.capitaine, jamais le n°8), bande remplaçants en bas.
  // RGPD : photoUrl présent seulement si droit accordé → sinon repli initiales.
  //
  // Couleur club : libellé couleur_affiliation_distinctive du club (« Noir »,
  // « Rouge »…) traduit en hex via COULEUR_PHOTO_HEX (aligné joueurs-browser).
  // Fourni par data.titulaires[i].clubCouleur ; fallback via nom court.
  const COULEUR_PHOTO_HEX = {
    'noir': '#1a1a1a', 'rouge': '#a4161a', 'bleu': '#2e63a8',
    'vert': '#2D7D46', 'jaune': '#c9a227', 'terre': '#8a5a3a',
    'gris': '#5f6b75', 'blanc': '#8a8f96'
  };
  const COULEUR_PAR_NOMCOURT = {
    'ascs': 'jaune', 'colmar': 'rouge', 'crig': 'noir',
    'mom': 'vert', 'sar': 'bleu', 'sélestat': 'rouge', 'selestat': 'rouge'
  };
  function couleurClubPhoto(j) {
    var lib = j && j.clubCouleur ? String(j.clubCouleur).trim().toLowerCase() : '';
    if (!lib && j && j.club) lib = COULEUR_PAR_NOMCOURT[String(j.club).trim().toLowerCase()] || '';
    return COULEUR_PHOTO_HEX[lib] || '#3b5ba5'; // fallback bleu neutre
  }
  function initialesPhoto(j) {
    var p = (j.prenom || '').trim(), n = (j.nom || '').trim();
    return ((p ? p.charAt(0) : '') + (n ? n.charAt(0) : '')).toUpperCase() || '?';
  }
  function texteSurCouleur(hex) {
    // texte foncé sur jaune/clair, blanc sinon
    return (hex === '#c9a227' || hex === '#8a8f96' || hex === '#8a5a3a') ? '#12203a' : '#ffffff';
  }

  function rendrePhotos(canvas, data, version) {
    var t = THEMES[version] || THEMES.entente_nat;
    canvas.width = W; canvas.height = H;
    var ctx = canvas.getContext('2d');
    ctx.textBaseline = 'alphabetic';

    var logos = data.logos || {};
    // Grille de logos d'en-tête : FIXE par version (l'entente, pas la sélection).
    // entente_reg → 4 clubs ; sinon (entente_nat) → 6 clubs. Fallback rétrocompat
    // sur data.logosClubs si les listes par version ne sont pas fournies.
    var logosClubs = (version === 'entente_reg' ? data.logosClubsReg : data.logosClubsNat)
                     || data.logosClubs || [];   // [{code, url}] pour la grille d'en-tête
    var tit = (data.titulaires || []).slice(0, 15);
    var rem = data.remplacants || [];

    // pré-charge : logos clubs (en-tête) + photos titulaires
    var toLoad = [];
    logosClubs.forEach(function (l) { toLoad.push(loadImage(l.url)); });
    var nLogos = logosClubs.length;
    tit.forEach(function (j) { toLoad.push(loadImage(j.photoUrl)); });

    return Promise.all(toLoad).then(function (imgs) {
      var logoImgs = imgs.slice(0, nLogos);
      var photos = imgs.slice(nLogos);

      var NAVY = '#0e1a32', DARK = '#07101f', YELLOW = '#f0d800', SKY = '#90d8f0', WHITE = '#ffffff';
      var x0 = 66, gap = 22, cols = 4;
      var cw = Math.floor((W - 2 * x0 - (cols - 1) * gap) / cols);

      // 1) Fond dégradé navy
      var g = ctx.createLinearGradient(0, 0, W * 0.5, H);
      g.addColorStop(0, '#16295a'); g.addColorStop(0.45, '#1e3a6e'); g.addColorStop(1, '#0c1730');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      // rayons obliques filigrane (coin haut-droit)
      var rc = ['#8FD3E8', '#F2C500', '#2E7D46', '#D42E2E', '#3B5BA5', '#C4161C'];
      var cx = W + 180, cy = -180, R = W * 2.4;
      ctx.save(); ctx.globalAlpha = 0.06;
      for (var k = 0; k < 16; k++) {
        var a0 = (95 + k * 7) * Math.PI / 180, a1 = (95 + k * 7 + 4) * Math.PI / 180;
        ctx.fillStyle = rc[k % rc.length];
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + R * Math.cos(a0), cy + R * Math.sin(a0));
        ctx.lineTo(cx + R * Math.cos(a1), cy + R * Math.sin(a1));
        ctx.closePath(); ctx.fill();
      }
      ctx.restore();
      // grands cercles filigrane
      ctx.save(); ctx.globalAlpha = 0.05;
      ctx.fillStyle = '#8FD3E8'; ctx.beginPath(); ctx.arc(-90, H - 380, 480, 0, 7); ctx.fill();
      ctx.fillStyle = '#F2C500'; ctx.beginPath(); ctx.arc(W + 60, H - 900, 360, 0, 7); ctx.fill();
      ctx.restore();

      // 2) En-tête : grille de logos clubs (pastilles blanches)
      var ls = 138, lgap = 26;
      var totalL = nLogos * ls + (nLogos - 1) * lgap;
      var lsx = (W - totalL) / 2, lsy = 44;
      for (var i = 0; i < nLogos; i++) {
        var lx = lsx + i * (ls + lgap), lcx = lx + ls / 2, lcy = lsy + ls / 2;
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.4)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 5;
        ctx.fillStyle = WHITE; ctx.beginPath(); ctx.arc(lcx, lcy, ls / 2 + 10, 0, 7); ctx.fill();
        ctx.restore();
        var li = logoImgs[i];
        if (li) {
          ctx.save();
          ctx.beginPath(); ctx.arc(lcx, lcy, ls / 2 + 2, 0, 7); ctx.clip();
          // logo contenu dans le cercle (contain)
          var lr = li.width / li.height, dw, dh;
          if (lr > 1) { dw = ls; dh = ls / lr; } else { dh = ls; dw = ls * lr; }
          ctx.drawImage(li, lcx - dw / 2, lcy - dh / 2, dw, dh);
          ctx.restore();
        }
      }
      // titre
      ctx.fillStyle = WHITE; ctx.font = 'italic 900 84px Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('COMPOSITION', W / 2, lsy + ls + 92);
      ctx.fillStyle = YELLOW; ctx.font = '800 34px Arial, sans-serif';
      var sub = (data.sousTitre ? data.sousTitre + ' · ' : '') + [data.meta1, data.meta2].filter(Boolean).join(' · ');
      ctx.fillText(sub || (data.titre || ''), W / 2, lsy + ls + 140);
      ctx.textAlign = 'left';
      // bande néon multi-clubs
      var neon = ctx.createLinearGradient(x0, 0, W - x0, 0);
      neon.addColorStop(0, '#8FD3E8'); neon.addColorStop(0.3, '#F2C500');
      neon.addColorStop(0.55, '#2E7D46'); neon.addColorStop(0.8, '#D42E2E'); neon.addColorStop(1, '#111');
      var neonY = lsy + ls + 168;
      ctx.fillStyle = neon; roundRect(ctx, x0, neonY, W - 2 * x0, 8, 4); ctx.fill();

      // 3) Grille des titulaires — ADAPTATIVE au format (à 10, à 12, à XV…).
      // EXPORT-RETOUR-TERRAIN-1008 : la grille ne boucle plus en dur sur 15 cases
      // (cases « ? » numérotées 11→15 sur un match à 10). On ne dessine que les
      // titulaires réels ; la hauteur de carte s'adapte au nombre de rangées dans
      // la même zone qu'un XV (4 rangées × 376 px), plafonnée pour garder des
      // portraits proportionnés, et la grille est centrée. Dernière rangée
      // incomplète centrée horizontalement. Bande remplaçants à position fixe.
      var nTit = tit.length;
      var vgap = 22;
      var gridTop = neonY + 40;
      var zoneH = 4 * 376 + 3 * vgap;                       // zone d'un XV (référence v2)
      var nRows = Math.max(1, Math.ceil(nTit / cols));
      var ch = Math.min(520, Math.floor((zoneH - (nRows - 1) * vgap) / nRows));
      var phH = ch - 84;
      var gridH = nRows * ch + (nRows - 1) * vgap;
      var y0 = gridTop + Math.max(0, Math.round((zoneH - gridH) / 2));
      for (var idx = 0; idx < nTit; idx++) {
        var r = Math.floor(idx / cols), c = idx % cols;
        var nDansRangee = Math.min(cols, nTit - r * cols);
        var xDecal = Math.round((cols - nDansRangee) * (cw + gap) / 2);
        var x = x0 + xDecal + c * (cw + gap), y = y0 + r * (ch + vgap);
        var j = tit[idx] || {};
        var num = (j.num != null && j.num !== '') ? j.num : (idx + 1);
        var col = j.libre ? '#8a8f96' : couleurClubPhoto(j);   // EXPORT-PLACE-LIBRE : gris neutre
        // carte blanche + ombre
        ctx.save();
        ctx.shadowColor = 'rgba(10,26,58,0.30)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 6;
        ctx.fillStyle = WHITE; roundRect(ctx, x, y, cw, ch, 18); ctx.fill();
        ctx.restore();
        // photo (recadrée en amont → cover simple)
        var pxx = x + 12, pxy = y + 12, pxw = cw - 24, pxh = phH - 12;
        ctx.save(); roundRect(ctx, pxx, pxy, pxw, pxh, 12); ctx.clip();
        var im = photos[idx];
        if (im) {
          var ir = im.width / im.height, tr = pxw / pxh, dw2, dh2, dx2, dy2;
          if (ir > tr) { dh2 = pxh; dw2 = pxh * ir; dx2 = pxx - (dw2 - pxw) / 2; dy2 = pxy; }
          else { dw2 = pxw; dh2 = pxw / ir; dx2 = pxx; dy2 = pxy - (dh2 - pxh) / 2; }
          ctx.drawImage(im, dx2, dy2, dw2, dh2);
        } else {
          var ig = ctx.createLinearGradient(pxx, pxy, pxx, pxy + pxh);
          ig.addColorStop(0, '#2c4066'); ig.addColorStop(1, '#1a2a48');
          ctx.fillStyle = ig; ctx.fillRect(pxx, pxy, pxw, pxh);
          ctx.fillStyle = 'rgba(144,216,240,0.9)'; ctx.font = '900 120px Arial, sans-serif';
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(initialesPhoto(j), pxx + pxw / 2, pxy + pxh / 2);
          ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
        }
        // triangle numéro couleur club (coin haut-gauche)
        ctx.fillStyle = col;
        ctx.beginPath(); ctx.moveTo(pxx, pxy); ctx.lineTo(pxx + 96, pxy); ctx.lineTo(pxx, pxy + 96); ctx.closePath(); ctx.fill();
        // barre couleur bas de photo
        ctx.fillStyle = col; ctx.fillRect(pxx, pxy + pxh - 9, pxw, 9);
        ctx.restore();
        // chiffre dans le triangle
        ctx.fillStyle = texteSurCouleur(col); ctx.font = '900 40px Arial, sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(String(num), x + 40, y + 42);
        // badge capitaine (haut-droite) si flag réel
        if (j.capitaine === true) {
          ctx.beginPath(); ctx.arc(x + cw - 40, y + 40, 26, 0, 7);
          ctx.fillStyle = YELLOW; ctx.fill();
          ctx.lineWidth = 3; ctx.strokeStyle = NAVY; ctx.stroke();
          ctx.fillStyle = NAVY; ctx.font = '900 30px Arial, sans-serif';
          ctx.fillText('C', x + cw - 40, y + 42);
        }
        ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
        // nom + pastille poste couleur club
        var by = y + phH;
        ctx.fillStyle = j.libre ? '#8a8f96' : NAVY; ctx.font = '900 30px Arial, sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(j.libre ? TXT_LIBRE : (j.nom || '').toUpperCase(), x + cw / 2, by + 34);
        var poste = (j.poste || j.code || '').toUpperCase();
        if (poste) {
          ctx.font = '700 18px Arial, sans-serif';
          var pw = ctx.measureText(poste).width + 28, px = x + cw / 2 - pw / 2, py = by + 46;
          ctx.fillStyle = col; roundRect(ctx, px, py, pw, 28, 14); ctx.fill();
          ctx.fillStyle = texteSurCouleur(col);
          ctx.textBaseline = 'middle'; ctx.fillText(poste, x + cw / 2, py + 15); ctx.textBaseline = 'alphabetic';
        }
        ctx.textAlign = 'left';
      }

      // 4) Bande remplaçants
      var ry = gridTop + zoneH + vgap + 6;   // = position v2 d'origine (XV), indépendante du format
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.3)'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 5;
      ctx.fillStyle = WHITE; roundRect(ctx, x0, ry, W - 2 * x0, 210, 18); ctx.fill();
      ctx.restore();
      ctx.fillStyle = NAVY; roundRect(ctx, x0, ry, W - 2 * x0, 60, 18); ctx.fill();
      ctx.fillRect(x0, ry + 40, W - 2 * x0, 20);
      ctx.fillStyle = YELLOW; ctx.font = '900 30px Arial, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('REMPLAÇANTS', W / 2, ry + 40); ctx.textAlign = 'left';
      // EXPORT-PLACE-LIBRE (D3) : banc du format (10 en XII) — rangées de 4
      // jusqu'à 8 remplaçants (XV inchangé), de 5 au-delà (2 rangées tiennent
      // dans la bande). Nom réduit si besoin pour tenir dans sa colonne.
      var per = rem.length > 8 ? 5 : 4, cwr = (W - 2 * x0 - 60) / per;
      for (var m = 0; m < rem.length && m < 2 * per; m++) {
        var rj = rem[m] || {}, rr = Math.floor(m / per), rcx = m % per;
        var rxp = x0 + 30 + rcx * cwr, ryp = ry + 108 + rr * 56;
        var rcol = couleurClubPhoto(rj);
        ctx.fillStyle = rcol; ctx.beginPath(); ctx.arc(rxp + 18, ryp - 8, 20, 0, 7); ctx.fill();
        ctx.fillStyle = texteSurCouleur(rcol); ctx.font = '900 20px Arial, sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(String(rj.num != null ? rj.num : (16 + m)), rxp + 18, ryp - 7);
        ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
        ctx.fillStyle = NAVY;
        var rfs = 24, rTxt = (rj.nom || '–');
        ctx.font = '800 ' + rfs + 'px Arial, sans-serif';
        while (ctx.measureText(rTxt).width > cwr - 56 && rfs > 14) {
          rfs -= 1; ctx.font = '800 ' + rfs + 'px Arial, sans-serif';
        }
        ctx.fillText(rTxt, rxp + 48, ryp);
      }
      return canvas;
    });
  }

  // ── Rendu "MOM photos" (EXPORT-MOM-PHOTOS, retour terrain Lohann 20/11/2026) ─
  // Reprise du modèle Canva seniors de Lohann : publication Instagram 4:5
  // (1080×1350), fond gris à pois jaunes, titre « COMPOSITION DU MOM », ligne
  // match (libellé // MOM vs adversaire // heure), écusson MOM en haut à droite,
  // mention « *JOUEUR FORMÉ AU CLUB » (décision Manu : gardée telle quelle, le
  // marquage JIFF par joueur viendra d'un chantier fiches joueurs), grille 4
  // colonnes de cartes photo blanches (n° en haut à gauche, NOM sur bandeau
  // jaune, pastille rouge « C » sur le capitaine réel uniquement), remplaçants
  // « 16-NOM » dans la case qui suit le dernier titulaire. Grille adaptative
  // (match à 10, à 12, à XV). RGPD : photoUrl n'existe que si droit + photo ;
  // sinon repli initiales. Police : pile condensée du module (la police Canva
  // n'est pas disponible côté navigateur).
  var MP = { W: 1080, H: 1350 };
  function fondMomPhotos(ctx) {
    var g = ctx.createLinearGradient(0, 0, MP.W, MP.H);
    g.addColorStop(0, '#9aa5a2'); g.addColorStop(1, '#848f8c');
    ctx.fillStyle = g; ctx.fillRect(0, 0, MP.W, MP.H);
    // trame de pois jaunes dégressive (coin haut-gauche et coin bas-droit)
    function trame(cx, cy, rayon) {
      for (var y = cy - rayon; y <= cy + rayon; y += 16) {
        for (var x = cx - rayon; x <= cx + rayon; x += 16) {
          var d = Math.sqrt((x - cx) * (x - cx) + (y - cy) * (y - cy)) / rayon;
          if (d >= 1 || x < 0 || y < 0 || x > MP.W || y > MP.H) continue;
          var r = 3.6 * (1 - d);
          if (r < 0.6) continue;
          ctx.beginPath(); ctx.arc(x, y, r, 0, 7);
          ctx.fillStyle = 'rgba(240,216,0,' + (0.9 * (1 - d)).toFixed(2) + ')';
          ctx.fill();
        }
      }
    }
    trame(0, 120, 330);
    trame(MP.W, MP.H - 60, 300);
  }
  function rendreMomPhotos(canvas, data) {
    canvas.width = MP.W; canvas.height = MP.H;
    var ctx = canvas.getContext('2d');
    var JAUNE = '#f0d800', NOIR = '#111111', VERT = '#1d5a2a', ROUGE = '#d9342b';
    var tit = (data.titulaires || []).slice(0, 15);
    var rem = (data.remplacants || []).filter(function (r) {
      return r && (r.nomSeul || (r.nom && r.nom !== '–'));
    });
    var logos = data.logos || {};
    var toLoad = [loadImage(logos.mom)];
    tit.forEach(function (j) { toLoad.push(loadImage(j.photoUrl)); });
    return Promise.all(toLoad).then(function (imgs) {
      var logoMom = imgs[0], photos = imgs.slice(1);
      fondMomPhotos(ctx);

      // En-tête
      ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
      ctx.fillStyle = NOIR; ctx.font = font(48, 900);
      ctx.fillText('COMPOSITION DU MOM', 56, 78);
      var ligne = [data.meta1, data.adversaire ? ('MOM VS ' + data.adversaire) : '', data.heure]
        .filter(Boolean).join(' // ').toUpperCase();
      if (ligne) {
        // taille suivie dans une variable (ne dépend pas du format de ctx.font)
        var fsL = 36, maxW = 740;
        ctx.font = font(fsL, 700);
        while (ctx.measureText(ligne).width > maxW && fsL > 20) {
          fsL -= 1; ctx.font = font(fsL, 700);
        }
        ctx.fillText(ligne, 76, 128);
      }
      if (logoMom) drawImgH(ctx, logoMom, MP.W - 56 - Math.round(130 * logoMom.width / logoMom.height), 28, 130);
      ctx.fillStyle = VERT; ctx.font = font(22, 700); ctx.textAlign = 'right';
      ctx.fillText('*JOUEUR FORMÉ AU CLUB', MP.W - 50, 192);
      ctx.textAlign = 'left';

      // Grille : titulaires + 1 case remplaçants, 4 colonnes
      var cols = 4, gx = 56, gw = MP.W - 2 * gx, gap = 18;
      var nCases = tit.length + 1;
      var nRows = Math.ceil(nCases / cols);
      var top = 214, bottom = MP.H - 28;
      var cw = Math.floor((gw - (cols - 1) * gap) / cols);
      var ch = Math.min(Math.round(cw * 1.2), Math.floor((bottom - top - (nRows - 1) * gap) / nRows));
      var bandH = Math.round(ch * 0.14);
      var y0 = top + Math.max(0, Math.round((bottom - top - (nRows * ch + (nRows - 1) * gap)) / 2));

      for (var idx = 0; idx < nCases; idx++) {
        var r = Math.floor(idx / cols), c = idx % cols;
        var x = gx + c * (cw + gap), y = y0 + r * (ch + gap);
        if (idx === tit.length) {
          // Case remplaçants
          ctx.fillStyle = JAUNE; ctx.fillRect(x, y, cw, ch);
          ctx.fillStyle = NOIR;
          var lh = Math.min(34, Math.floor((ch - 24) / Math.max(1, rem.length)));
          var lignesR = rem.map(function (rp) {
            return rp.num + '-' + (rp.nomSeul || rp.nom || '').toUpperCase()
              + (rp.formeClub === true ? '*' : '');   // FORME-AU-MOM L2
          });
          // une seule taille pour toute la liste : la plus grande qui fait tenir
          // la ligne la plus longue (jamais de nom tronqué)
          var fsR = Math.min(28, lh - 4);
          ctx.font = font(fsR, 900);
          var plusLarge = function () {
            return lignesR.reduce(function (m, l) { return Math.max(m, ctx.measureText(l).width); }, 0);
          };
          while (plusLarge() > cw - 20 && fsR > 12) { fsR -= 1; ctx.font = font(fsR, 900); }
          lignesR.forEach(function (txt, k) {
            ctx.fillText(txt, x + 12, y + 14 + lh * (k + 1) - 8);
          });
          continue;
        }
        var j = tit[idx] || {};
        // carte blanche
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.22)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 4;
        ctx.fillStyle = '#ffffff'; ctx.fillRect(x, y, cw, ch);
        ctx.restore();
        // photo (déjà recadrée au visage → cover cadré haut)
        var px = x, py = y, pw = cw, phh = ch - bandH;
        ctx.save(); ctx.beginPath(); ctx.rect(px, py, pw, phh); ctx.clip();
        var im = photos[idx];
        if (im) {
          var s = Math.max(pw / im.width, phh / im.height);
          var dw = im.width * s, dh = im.height * s;
          ctx.drawImage(im, px + (pw - dw) / 2, py, dw, dh);
        } else {
          ctx.fillStyle = '#e6eae9'; ctx.fillRect(px, py, pw, phh);
          ctx.fillStyle = '#9aa5a2'; ctx.font = font(96, 900);
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(j.libre ? '?' : initiales(j.prenom, j.nom), px + pw / 2, py + phh / 2);
          ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
        }
        ctx.restore();
        // numéro (haut-gauche)
        var num = (j.num != null && j.num !== '') ? j.num : (idx + 1);
        ctx.fillStyle = NOIR; ctx.font = font(34, 900);
        ctx.fillText(String(num), x + 10, y + 38);
        // capitaine (haut-droite) — flag réel uniquement
        if (j.capitaine === true) {
          ctx.fillStyle = ROUGE; roundRect(ctx, x + cw - 50, y + 8, 42, 34, 4); ctx.fill();
          ctx.fillStyle = '#ffffff'; ctx.font = font(28, 900); ctx.textAlign = 'center';
          ctx.fillText('C', x + cw - 29, y + 35); ctx.textAlign = 'left';
        }
        // bandeau nom
        // EXPORT-PLACE-LIBRE (D2) : bandeau gris « PLACE LIBRE » pour un poste non pourvu
        ctx.fillStyle = j.libre ? '#d5dad8' : JAUNE; ctx.fillRect(x, y + ch - bandH, cw, bandH);
        var nom = j.libre ? TXT_LIBRE
          : (j.nom || '').toUpperCase() + (j.formeClub === true ? '*' : '');   // FORME-AU-MOM L2
        var fs = Math.round(bandH * 0.62);
        ctx.font = font(fs, 900);
        while (ctx.measureText(nom).width > cw - 12 && fs > 14) { fs -= 1; ctx.font = font(fs, 900); }
        ctx.fillStyle = NOIR; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(nom, x + cw / 2, y + ch - bandH / 2 + 1);
        ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      }
    });
  }

  // ── Dispatcher de rendu (rétrocompat : format défaut = 'vertical') ────────
  function rendre(canvas, data, version, format) {
    // EXPORT-MOM-PHOTOS : en paysage, la version « MOM photos » reprend le
    // paysage MOM existant ; en vertical, le modèle Instagram 4:5.
    if (version === 'mom_photos') {
      return format === 'paysage' ? rendrePaysage(canvas, data, 'mom') : rendreMomPhotos(canvas, data);
    }
    if (format === 'paysage') return rendrePaysage(canvas, data, version);
    // Versions Offload (entente_nat/entente_reg) : le vertical devient la grille
    // de portraits photos. Les autres versions gardent le vertical historique.
    if (version === 'entente_nat' || version === 'entente_reg') {
      return rendrePhotos(canvas, data, version);
    }
    return rendreVertical(canvas, data, version);
  }

  // ── Modale (choix version + aperçu + téléchargement) ──────────────────────
  function ouvrir(data) {
    var overlay = document.createElement('div');
    overlay.className = 'compo-export-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.innerHTML =
      '<div class="compo-export-modal">' +
        '<div class="compo-export-head">' +
          '<span class="compo-export-title">Exporter la composition</span>' +
          '<button type="button" class="compo-export-close" aria-label="Fermer">✕</button>' +
        '</div>' +
        '<div class="compo-export-tabs">' +
          '<button type="button" class="compo-export-vtab is-active" data-version="mom">Version MOM</button>' +
          '<button type="button" class="compo-export-vtab" data-version="entente">Version entente</button>' +
          '<button type="button" class="compo-export-vtab" data-version="entente_nat">Entente M16 Nat</button>' +
          '<button type="button" class="compo-export-vtab" data-version="entente_reg">Entente M16 Rég</button>' +
          '<button type="button" class="compo-export-vtab" data-version="mom_photos">MOM photos</button>' +
        '</div>' +
        '<div class="compo-export-tabs compo-export-ftabs">' +
          '<button type="button" class="compo-export-ftab is-active" data-format="vertical">Vertical</button>' +
          '<button type="button" class="compo-export-ftab" data-format="paysage">Paysage (terrain)</button>' +
        '</div>' +
        '<div class="compo-export-preview"><canvas class="compo-export-canvas"></canvas></div>' +
        '<div class="compo-export-actions">' +
          '<button type="button" class="compo-export-dl">⬇ Télécharger l\'image (PNG)</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(overlay);

    var canvas = overlay.querySelector('.compo-export-canvas');
    var version = 'mom';
    var format = 'vertical';

    function refresh() {
      rendre(canvas, data, version, format);
    }
    refresh();

    overlay.querySelectorAll('.compo-export-vtab').forEach(function (tab) {
      tab.addEventListener('click', function () {
        overlay.querySelectorAll('.compo-export-vtab').forEach(function (t) { t.classList.remove('is-active'); });
        tab.classList.add('is-active');
        version = tab.getAttribute('data-version');
        refresh();
      });
    });

    overlay.querySelectorAll('.compo-export-ftab').forEach(function (tab) {
      tab.addEventListener('click', function () {
        overlay.querySelectorAll('.compo-export-ftab').forEach(function (t) { t.classList.remove('is-active'); });
        tab.classList.add('is-active');
        format = tab.getAttribute('data-format');
        refresh();
      });
    });

    function close() { if (overlay.parentNode) overlay.parentNode.removeChild(overlay); }
    overlay.querySelector('.compo-export-close').addEventListener('click', close);
    overlay.addEventListener('click', function (e) { if (e.target === overlay) close(); });

    overlay.querySelector('.compo-export-dl').addEventListener('click', function () {
      // s'assurer que le rendu est terminé avant l'extraction
      rendre(canvas, data, version, format).then(function () {
        // NOM-FICHIER-COURT (17/12/2026, demande Manu) : nom court
        // « <AAAA-MM-JJ>-<équipe>-vs-<adversaire>.png » (slug fourni par
        // compositions-editor v4.00). Version MOM verticale = nom nu ; les
        // autres gardent un suffixe court pour ne pas se marcher dessus.
        var TAG_VERSION = { entente: 'entente', entente_nat: 'nat', entente_reg: 'reg', mom_photos: 'photos' };
        var base = data.slug || 'compo';
        var tag = TAG_VERSION[version];
        // tag déjà porté par l'équipe (« m16-nat » + version Nat) → pas de doublon
        if (tag && ('-' + base + '-').indexOf('-' + tag + '-') !== -1) tag = '';
        var suffixe = (tag ? '-' + tag : '') + (format === 'paysage' ? '-paysage' : '');
        var nom = base + suffixe + '.png';
        canvas.toBlob(function (blob) {
          if (!blob) return;
          var a = document.createElement('a');
          a.href = URL.createObjectURL(blob);
          a.download = nom;
          document.body.appendChild(a); a.click();
          document.body.removeChild(a);
          setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
        }, 'image/png');
      });
    });
  }

  window.CompoExport = { ouvrir: ouvrir, rendre: rendre };
})();
