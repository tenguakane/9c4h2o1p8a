/* wk-static-js v1115: wk-v22-js */

/* ===================================================================
   Обновление v22 (06.11.2026 · 96):
   — «Награды»: без режима «Карточки» и без золотого блика; один эффект на все карточки наград
     (окно «Оформление» с живым превью на первом постере);
   — генератор плакатов WANTED: шаблон + актуальное фото персонажа + имя + награда, свой шрифт имени;
   — «Полезное»: привязка Дьявольского плода; оружие показывается в главной карточке владельцев;
   — редактор статей: компактные поля, которые растут вместе с текстом, подсказки по кнопке.
   =================================================================== */
(function () {
  'use strict'; var num = __wkU.num; var canEdit = __wkU.canEdit; var raw = __wkU.rawOf; var arr = __wkU.gArr; var esc = __wkU.esc;
  var MAP_KEY = 'onePieceWikiMedalArtV1', STORAGE_KEY = 'onePieceWikiLocalContentV1';
  var TPL = './assets/webp/ui/wanted_template.webp';
  document.documentElement.style.setProperty('--wk-wp-tpl', 'url("' + TPL + '")');

  
  
  
  
  function locked(rec, type) { try { return window.__wikiIsSpoilerActive ? !!window.__wikiIsSpoilerActive(rec, type) : !!rec.__wikiSpoiler; } catch (e) { return false; } }
  var _rmC = null, _rmT = 0;
  function readMap() { var now = Date.now(); if (_rmC && now - _rmT < 400) return _rmC; var r; try { var v = JSON.parse(localStorage.getItem(MAP_KEY) || '{}'); r = v && typeof v === 'object' ? v : {}; } catch (e) { r = {}; } _rmC = r; _rmT = now; return r; }
  function writeMap(map) {
    _rmC = null;
    try { localStorage.setItem(MAP_KEY, JSON.stringify(map)); } catch (e) {}
    try { var s = localStorage.getItem(STORAGE_KEY); if (s) { var d = JSON.parse(s); d.medalArt = map; d.updatedAt = new Date().toISOString(); localStorage.setItem(STORAGE_KEY, JSON.stringify(d)); } } catch (e) {}
    window.__wkRwLookCache = null; cfgCache = null;
  }
  
  function toast(t) { var n = document.createElement('div'); n.className = 'wk-qe-toast'; n.setAttribute('role', 'status'); n.textContent = t; document.body.appendChild(n); setTimeout(function () { n.remove(); }, 2600); }

  /* =========================================================
     1. ПЛАКАТЫ WANTED
     ========================================================= */
  var FONTS = [
    { v: 'playfairsc', n: 'Playfair Display SC', f: "'Playfair Display SC'", g: 'Playfair+Display+SC:wght@900', w: 900 },
    { v: 'oranienbaum', n: 'Oranienbaum', f: "'Oranienbaum'", g: 'Oranienbaum', w: 400, size: 1.12 },
    { v: 'oldstandard', n: 'Old Standard TT', f: "'Old Standard TT'", g: 'Old+Standard+TT:wght@700', w: 700 },
    { v: 'bonanova', n: 'Bona Nova SC', f: "'Bona Nova SC'", g: 'Bona+Nova+SC:wght@700', w: 700 },
    { v: 'cormorantsc', n: 'Cormorant SC', f: "'Cormorant SC'", g: 'Cormorant+SC:wght@700', w: 700, size: 1.06 },
    { v: 'spectralsc', n: 'Spectral SC', f: "'Spectral SC'", g: 'Spectral+SC:wght@800', w: 800 },
    { v: 'ptserif', n: 'PT Serif', f: "'PT Serif'", g: 'PT+Serif:wght@700', w: 700 },
    { v: 'prata', n: 'Prata', f: "'Prata'", g: 'Prata', w: 400 },
    { v: 'yeseva', n: 'Yeseva One', f: "'Yeseva One'", g: 'Yeseva+One', w: 400 },
    { v: 'ruslan', n: 'Ruslan Display', f: "'Ruslan Display'", g: 'Ruslan+Display', w: 400 },
    { v: 'kellyslab', n: 'Kelly Slab', f: "'Kelly Slab'", g: 'Kelly+Slab', w: 400 },
    { v: 'oswald', n: 'Oswald', f: "'Oswald'", g: 'Oswald:wght@600', w: 600, size: 1.1 },
    { v: 'bebas', n: 'Bebas Neue', f: "'Bebas Neue'", g: 'Bebas+Neue', w: 400, size: 1.2 },
    { v: 'russo', n: 'Russo One', f: "'Russo One'", g: 'Russo+One', w: 400 },
    { v: 'alice', n: 'Alice', f: "'Alice'", g: 'Alice', w: 400 },
    { v: 'forum', n: 'Forum', f: "'Forum'", g: 'Forum', w: 400, size: 1.08 },
    { v: 'tinos', n: 'Tinos', f: "'Tinos'", g: 'Tinos:wght@700', w: 700 },
    { v: 'lobster', n: 'Lobster', f: "'Lobster'", g: 'Lobster', w: 400 }
  ];
  var DEF_FONT = 'playfairsc';
  function customFont(v) {
    var m = /^g:([^|]+)\|?(\d*)$/.exec(v || ''); if (!m) return null;
    var name = m[1].trim(), w = Number(m[2]) || 700;
    return { v: v, n: name, f: "'" + name.replace(/'/g, '') + "'", g: name.replace(/\s+/g, '+') + ':wght@' + w, w: w, custom: true };
  }
  function fontOf(v) { return FONTS.find(function (x) { return x.v === v; }) || customFont(v) || FONTS[0]; }
  var loadedFonts = {};
  function ensureFont(F) {
    if (!F || !F.g) return Promise.resolve();
    if (!loadedFonts[F.v]) {
      var l = document.createElement('link'); l.rel = 'stylesheet';
      l.href = 'https://fonts.googleapis.com/css2?family=' + F.g + '&display=swap&subset=cyrillic';
      document.head.appendChild(l);
      loadedFonts[F.v] = new Promise(function (res) {
        l.onload = function () { try { document.fonts.load(F.w + ' 100px ' + F.f, 'АБВ WANTED 0123').then(function () { res(); }, function () { res(); }); } catch (e) { res(); } };
        l.onerror = function () { res(); };
        setTimeout(res, 6000);
      });
    }
    return loadedFonts[F.v];
  }
  var cfgCache = null;
  function pcfg() {
    if (cfgCache) return cfgCache;
    var v = readMap()['rw:poster']; v = v && typeof v === 'object' ? v : {};
    if (!v.adj || typeof v.adj !== 'object') v.adj = {};
    if (!v.names || typeof v.names !== 'object') v.names = {};
    if (!v.chr || typeof v.chr !== 'object') v.chr = {};
    cfgCache = v; setTimeout(function () { cfgCache = null; }, 1500);
    return v;
  }
  function savePcfg(c) { var m = readMap(); m['rw:poster'] = c; writeMap(m); }

  // Глава, когда назначили награду: своя глава награды → первая глава её арки.
  var arcStart = null;
  function rewardChapter(r) {
    var ch = num(r.appearance_chapter); if (ch) return ch;
    if (!arcStart) { arcStart = {}; arr('storyArcs').forEach(function (a) { var c = num(raw(a).chapters); if (a.name && c) arcStart[a.name] = c; }); setTimeout(function () { arcStart = null; }, 3000); }
    return arcStart[r.arc] || 0;
  }
  function charOf(r) { var id = String(r && r.character_id || ''); var c = null; try { c = (typeof characterMap !== 'undefined' && characterMap[id]) || null; } catch (e) {} return c || arr('characters').find(function (x) { return String(x.id) === id; }) || null; }
  function goodUrl(u) { u = String(u || '').trim(); return /^(https?:\/\/|data:image\/)/i.test(u) ? u : ''; }
  // Все открытые по прогрессу фото из арок персонажа — любое можно привязать к любому его плакату.
  function arcPhotos(c) {
    var l = c && raw(c).arc_photos, out = [];
    if (typeof l === 'string') { try { l = JSON.parse(l); } catch (e) { l = null; } }
    if (!Array.isArray(l)) return out;
    l.forEach(function (x) {
      var u = x && goodUrl(x.u); if (!u || !x.arc) return;
      try { if (window.__wikiPhotoOpen && !window.__wikiPhotoOpen(x) && !(window.__wikiCanEdit && window.__wikiCanEdit())) return; } catch (e) {}
      out.push({ u: u, arc: String(x.arc), x: x.x, y: x.y, z: x.z });
    });
    return out;
  }
  // Фото, актуальное на момент награды: после таймскипа — второй облик персонажа.
  function photoFor(r, c, a) {
    var cr = raw(c), mode = a.photo || 'auto';
    var main = { src: goodUrl(cr.person_link), x: cr.person_image_position_x, y: cr.person_image_position, z: cr.person_image_zoom, ts: false };
    var two = { src: goodUrl(cr.person2_link), x: cr.person2_image_position_x, y: cr.person2_image_position, z: cr.person2_image_zoom, ts: true };
    var ap = null; try { ap = window.__wikiLatestArcPhoto ? window.__wikiLatestArcPhoto(c, true) : null; } catch (e) { ap = null; }
    if (ap && goodUrl(ap.u)) main = { src: goodUrl(ap.u), x: ap.x, y: ap.y, z: ap.z, ts: false, arc: ap.arc };
    var p = main, own = goodUrl(cr.poster_link);
    var sel = null; if (mode === 'arc') { var al = arcPhotos(c); sel = al.filter(function (q) { return q.u === a.apu; })[0] || al[al.length - 1] || null; }
    if (sel) p = { src: sel.u, x: sel.x, y: sel.y, z: sel.z, ts: false, arc: sel.arc };
    else if (mode === 'url' && goodUrl(a.url)) p = { src: goodUrl(a.url), x: 50, y: 30, z: 100, own: true };
    else if (own && mode !== 'ts' && mode !== 'main') p = { src: own, x: 50, y: 30, z: 100, pl: true };
    else if (mode === 'ts' && two.src) p = two;
    else if (mode === 'auto' && two.src && !p.pl && !ap) {
      var from = num(cr.person2_from_chapter), at = rewardChapter(r);
      if (from && at && at >= from) p = two;
    }
    var n = function (v, d) { v = Number(v); return v === v && String(v) !== '' && v !== 0 ? v : d; };
    var cc = (!p.own && c && (pcfg().chr || {})[String(c.id) + (p.pl ? '~p' : p.ts ? '~ts' : p.arc ? '~a' + p.arc : '')]) || {};
    // кадр (x, y, z, fit) — общий у персонажа для всех его плакатов с этим фото; свой у награды — только если она с отдельной ссылкой
    var pick = function (k, d) { return cc[k] != null ? cc[k] : a[k] != null ? a[k] : d; };
    return { yset: cc.y != null || a.y != null, fk: c ? String(c.id) + (p.pl ? '~p' : p.ts ? '~ts' : p.arc ? '~a' + p.arc : '') : '', src: p.src, x: pick('x', n(p.x, 50)), y: pick('y', Math.min(n(p.y, 30), 45)), z: pick('z', 100), fit: cc.fit || a.fit || '', ts: p.ts, own: p.own, pl: p.pl, arc: p.arc };
  }
  // Имя на плакате: у персонажа одно на все его плакаты (короткое), иначе — из статьи
  function posterName(r, c, cfg, a) {
    var cr = raw(c), cid = c ? String(c.id) : '';
    return String((cid && cfg.names[cid]) || (a && a.name) || (c ? (c.name || cr.name) : '') || 'Неизвестный').trim();
  }
  // Сохранить кадр у персонажа: он сразу применяется ко всем его плакатам с этим фото
  function saveFrame(r, c, patch) {
    var cfg = pcfg(), a = cfg.adj[r.id] || {}, p = c ? photoFor(r, c, a) : { own: true };
    if (!c || p.own) {   // плакат со своей ссылкой — кадр только у него
      var cur = Object.assign({}, a, patch);
      Object.keys(cur).forEach(function (k) { if (cur[k] === '' || cur[k] == null) delete cur[k]; });
      if (Object.keys(cur).length) cfg.adj[r.id] = cur; else delete cfg.adj[r.id];
      savePcfg(cfg); return;
    }
    var key = p.fk, ch = Object.assign({}, cfg.chr[key] || {}, patch);
    Object.keys(ch).forEach(function (k) { if (ch[k] === '' || ch[k] == null) delete ch[k]; });
    if (Object.keys(ch).length) cfg.chr[key] = ch; else delete cfg.chr[key];
    // у остальных плакатов этого персонажа с тем же фото старые «свои» кадры убираем — пусть берут общий
    arr('rewards').forEach(function (x) {
      if (String(x.character_id) !== String(c.id)) return;
      var ax = cfg.adj[x.id]; if (!ax) return;
      if (photoFor(x, c, ax).fk !== key) return;
      ['x', 'y', 'z', 'fit'].forEach(function (k) { delete ax[k]; });
      if (!Object.keys(ax).length) delete cfg.adj[x.id];
    });
    savePcfg(cfg);
  }
  function saveName(r, c, name) {
    var cfg = pcfg(); name = String(name || '').replace(/\s+/g, ' ').trim();
    if (c) { if (name) cfg.names[String(c.id)] = name; else delete cfg.names[String(c.id)]; }
    arr('rewards').forEach(function (x) { if (c && String(x.character_id) === String(c.id) && cfg.adj[x.id] && cfg.adj[x.id].name != null) { delete cfg.adj[x.id].name; if (!Object.keys(cfg.adj[x.id]).length) delete cfg.adj[x.id]; } });
    if (!c) { var a = Object.assign({}, cfg.adj[r.id] || {}); if (name) a.name = name; else delete a.name; if (Object.keys(a).length) cfg.adj[r.id] = a; else delete cfg.adj[r.id]; }
    savePcfg(cfg);
  }
  function isCut(src) { return /\.png(\?|#|$)|removebg|remove-bg|cutout|no-?bg|transparent/i.test(src || ''); }
  function money(n) { return Math.round(Number(n) || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + '-'; }

  // Подгонка ширины: строка сжимается по горизонтали, если не влезает между завитками.
  var mctx = null, fitCache = {};
  function measure(text, F) {
    var k = F.v + '|' + text; if (fitCache[k] != null) return fitCache[k];
    if (!mctx) mctx = document.createElement('canvas').getContext('2d');
    mctx.font = (F.w || 700) + ' 100px ' + F.f + ', "Times New Roman", serif';
    var w = mctx.measureText(text).width; fitCache[k] = w; return w;
  }
  function scaleFor(text, F, sizeCqw, avail, ls) {
    var w = measure(text, F) * sizeCqw / 100 + (ls || 0) * sizeCqw * Math.max(0, text.length - 1);
    return w > 0 ? Math.min(1, avail / w) : 1;
  }
  var NAME_SIZE = 13.5, NAME_AVAIL = 75, B_SIZE = 6.4, B_LS = 0.2, B_AVAIL = 72;
  var POS_DEF = { ny: 1.2, by: 0 };
  function posOf(cfg, k) { var v = Number(cfg[k]); return cfg[k] !== undefined && cfg[k] !== '' && v === v ? Math.max(-8, Math.min(10, v)) : POS_DEF[k]; }
  function opOf(cfg, k) { var v = Number(cfg[k]); return cfg[k] !== undefined && cfg[k] !== '' && v >= 10 && v <= 100 ? v / 100 : 1; }
  function posVars(cfg) { return '--wp-ny:' + posOf(cfg, 'ny') + '%;--wp-by:' + posOf(cfg, 'by') + '%;--wp-nop:' + opOf(cfg, 'nop') + ';--wp-bop:' + opOf(cfg, 'bop'); }
  function clampPct(v) { v = Number(v); return v >= 50 && v <= 160 ? v / 100 : 1; }
  function nameFont(cfg) { return fontOf(cfg.font || DEF_FONT); }
  function bountyFont(cfg) { return cfg.bfont ? fontOf(cfg.bfont) : nameFont(cfg); }
  // Когда шрифт догрузился, пересчитываем ширину строк под настоящие метрики.
  function fontReady(F) { ensureFont(F).then(function () { if (!F.__ready) { F.__ready = true; Object.keys(fitCache).forEach(function (k) { if (k.indexOf(F.v + '|') === 0) delete fitCache[k]; }); refitAll(); } }); }
  function nameBlock(name, F, upper, scale) {
    var t = String(name || '').replace(/\s+/g, ' ').trim(); if (upper) t = t.toLocaleUpperCase('ru');
    var size = NAME_SIZE * (F.size || 1) * (scale || 1), s1 = scaleFor(t, F, size, NAME_AVAIL, 0.01);
    if (s1 >= 0.6 || t.indexOf(' ') < 0) return '<div class="wk-wp-name" style="--wp-size:' + size.toFixed(2) + 'cqw"><span style="--sx:' + s1.toFixed(3) + '">' + esc(t) + '</span></div>';
    // длинное имя — в две строки, разрыв ближе к середине
    var words = t.split(' '), best = 1, bestD = 1e9;
    for (var i = 1; i < words.length; i++) { var d = Math.abs(words.slice(0, i).join(' ').length - words.slice(i).join(' ').length); if (d < bestD) { bestD = d; best = i; } }
    var l1 = words.slice(0, best).join(' '), l2 = words.slice(best).join(' '), s2 = size * 0.64;
    return '<div class="wk-wp-name is-two" style="--wp-size:' + size.toFixed(2) + 'cqw"><span style="--sx:' + scaleFor(l1, F, s2, NAME_AVAIL, 0.01).toFixed(3) + '">' + esc(l1) + '</span><span style="--sx:' + scaleFor(l2, F, s2, NAME_AVAIL, 0.01).toFixed(3) + '">' + esc(l2) + '</span></div>';
  }
  function bountyBlock(value, F, scale) {
    var size = B_SIZE * (F.size || 1) * (scale || 1), t = money(value), s = scaleFor('B' + t, F, size, B_AVAIL, B_LS);
    var berry = typeof window.berrySymbolHTML === 'function' ? window.berrySymbolHTML() : '<span class="berry-symbol" aria-hidden="true"></span>';
    return '<div class="wk-wp-bounty" style="--wp-bfont:' + esc(F.f) + ';--wp-bfw:' + (F.w || 700) + ';--wp-bsize:' + size.toFixed(2) + 'cqw"><span style="--sx:' + s.toFixed(3) + '">' + berry + esc(t) + '</span></div>';
  }
  function textBlocks(name, value, cfg) {
    var NF = nameFont(cfg), BF = bountyFont(cfg); fontReady(NF); if (BF !== NF) fontReady(BF);
    return nameBlock(name, NF, cfg.upper !== false, clampPct(cfg.nsize)) + bountyBlock(value, BF, clampPct(cfg.bsize));
  }
  function liveFrame(img, nx, ny, z, contain) {
    if (contain) { img.style.objectPosition = nx + '% 100%'; img.style.transformOrigin = nx + '% 100%'; img.style.transform = 'translateY(' + ((50 - ny) * 4).toFixed(2) + '%) scale(' + (z / 100) + ')'; }
    else { img.style.objectPosition = nx + '% ' + ny + '%'; img.style.transformOrigin = nx + '% ' + ny + '%'; }
  }
  function photoStyle(p, cut, fit) {
    var cover = fit ? fit === 'cover' : !cut;
    var x = Number(p.x), z = Math.max(30, Math.min(300, Number(p.z) || 100)) / 100;
    if (cover) { var y = Number(p.y); return 'object-fit:cover;object-position:' + x + '% ' + y + '%;transform:scale(' + z + ');transform-origin:' + x + '% ' + y + '%'; }
    // вырезанное фото: по умолчанию стоит на нижнем краю; если вертикаль задана — сдвигаем вверх/вниз (50% — как по умолчанию)
    var ty = p.yset ? (50 - Number(p.y)) * 4 : 0;   // ±200% высоты: хватает и при сильном приближении
    return 'object-fit:contain;object-position:' + x + '% 100%;transform:translateY(' + ty.toFixed(2) + '%) scale(' + z + ');transform-origin:' + x + '% 100%';
  }
  function posterHTML(r, opt) {
    opt = opt || {};
    var c = opt.char || charOf(r), cfg = pcfg(), a = cfg.adj[r.id] || {}, F = fontOf(cfg.font || DEF_FONT);
    var cr = raw(c), name = posterName(r, c, cfg, a);
    var p = c ? photoFor(r, c, a) : { src: '' }, cut = p.fit ? p.fit === 'contain' : isCut(p.src);
    var ph = p.src
      ? '<img src="' + esc(p.src) + '" alt="" loading="' + (opt.eager ? 'eager' : 'lazy') + '" decoding="async" draggable="false" style="' + photoStyle(p, cut, p.fit) + '" onerror="this.parentNode.parentNode.classList.add(\'is-nophoto\');this.remove()">'
      : '';
    return '<div class="wk-wp' + (p.src ? '' : ' is-nophoto') + '" data-wp-rid="' + esc(r.id) + '" style="--wp-font:' + esc(F.f) + ';--wp-fw:' + (F.w || 700) + ';' + posVars(cfg) + '" role="img" aria-label="Плакат WANTED: ' + esc(name) + ', ' + esc(money(r.reward)) + ' белли">'
      + '<div class="wk-wp-ph' + (cut && p.src ? ' is-cut' : '') + '">' + (ph || '<span class="wk-wp-none">?</span>') + '</div>'
      + textBlocks(name, r.reward, cfg) + '</div>';
  }
  var refitPend = 0;
  function refitAll() {
    if (refitPend) return; refitPend = requestAnimationFrame(function () {
      refitPend = 0;
      document.querySelectorAll('.wk-wp[data-wp-rid]').forEach(function (el) {
        var rid = el.getAttribute('data-wp-rid'), r = arr('rewards').find(function (x) { return String(x.id) === rid; }); if (!r) return;
        var cfg = pcfg(), a = cfg.adj[rid] || {}, F = fontOf(cfg.font || DEF_FONT), c = charOf(r);
        var name = posterName(r, c, cfg, a);
        var tmp = document.createElement('div'); tmp.innerHTML = textBlocks(name, r.reward, cfg);
        var on = el.querySelector('.wk-wp-name'), ob = el.querySelector('.wk-wp-bounty');
        if (on) on.replaceWith(tmp.firstChild); if (ob) ob.replaceWith(tmp.lastChild);
        el.style.setProperty('--wp-font', F.f); el.style.setProperty('--wp-fw', String(F.w || 700));
        el.style.setProperty('--wp-ny', posOf(cfg, 'ny') + '%'); el.style.setProperty('--wp-by', posOf(cfg, 'by') + '%'); el.style.setProperty('--wp-nop', String(opOf(cfg, 'nop'))); el.style.setProperty('--wp-bop', String(opOf(cfg, 'bop')));
      });
    });
  }
  window.__wkPosterHTML = function (r) { return posterHTML(r); };
  window.__wkPosterFor = function (o) {
    var cfg = pcfg(), F = fontOf(cfg.font || DEF_FONT), av = String(o.avatar || ''), nm = String(o.name || '');
    return '<div class="wk-wp' + (av ? '' : ' is-nophoto') + '" style="--wp-font:' + esc(F.f) + ';--wp-fw:' + (F.w || 700) + ';' + posVars(cfg) + '" role="img" aria-label="Плакат WANTED: ' + esc(nm) + '"><div class="wk-wp-ph">' + (av || '<span class="wk-wp-none">' + esc(nm.charAt(0).toUpperCase() || '?') + '</span>') + '</div>' + textBlocks(nm, o.value, cfg) + '</div>';
  };
  // «Сгенерированные для всех» (по умолчанию) или «загруженный плакат, если он есть».
  window.__wkPosterUseGenerated = function () { return true; };   // старые загруженные плакаты больше не показываются

  /* =========================================================
     2. ОДИН ЭФФЕКТ НА ВСЕ КАРТОЧКИ НАГРАД
     ========================================================= */
  function look() { var v = readMap()['rw:look']; return v && typeof v === 'object' ? v : {}; }
  function saveLook(v) { var m = readMap(); m['rw:look'] = v; writeMap(m); window.__wkRwLookCache = null; rerenderRewards(); }
  function rerenderRewards() {
    try { if (typeof window.applyRewardFilters === 'function') window.applyRewardFilters(); else if (typeof applyRewardFilters === 'function') applyRewardFilters(); } catch (e) {}
    // эффекты на уже нарисованных карточках обновит наблюдатель модуля эффектов
    document.querySelectorAll('#rewardsList .character-item').forEach(function (el) { el.removeAttribute('data-fx'); });
  }
  function presets() { var v = readMap()['card:presets']; return Array.isArray(v) ? v.filter(function (x) { return x && x.name && x.v; }) : []; }
  function firstReward() {
    var list = [];
    try { if (typeof getFilteredRewards === 'function') list = getFilteredRewards(); } catch (e) {}
    if (!list.length) list = arr('rewards').slice().sort(function (a, b) { return (Number(b.reward) || 0) - (Number(a.reward) || 0); });
    list = list.filter(function (r) { return !locked(r, 'reward'); });
    return list[0] || arr('rewards')[0] || null;
  }
  function applyLookTo(el, L, seed) {
    var fx = L.fx && L.fx !== 'none' ? L.fx : '';
    if (fx) {
      el.setAttribute('data-fx', fx);
      if (!el.querySelector(':scope > .wk-fx-a')) { var a = document.createElement('span'); a.className = 'wk-fx-a'; a.setAttribute('aria-hidden', 'true'); var b = document.createElement('span'); b.className = 'wk-fx-b'; b.setAttribute('aria-hidden', 'true'); el.appendChild(a); el.appendChild(b); }
    } else el.removeAttribute('data-fx');
    try { if (window.__wikiApplyAmb) window.__wikiApplyAmb(el, L.amb && L.amb !== 'none' ? L.amb : '', seed); } catch (e) {}
    try { if (window.__wikiApplyCardStyle) window.__wikiApplyCardStyle(el, L.cs || '', seed); } catch (e) {}
    try { var acc = window.__wikiFxAccent ? window.__wikiFxAccent('reward', firstReward()) : ''; if (acc) el.style.setProperty('--wk-acc', acc); } catch (e) {}
  }
  function tiltable(el) {
    function move(e) {
      var r = el.getBoundingClientRect(); if (!r.width) return;
      var nx = Math.max(-1, Math.min(1, (e.clientX - r.left - r.width / 2) / (r.width / 2))), ny = Math.max(-1, Math.min(1, (e.clientY - r.top - r.height / 2) / (r.height / 2)));
      el.style.transition = 'transform .08s linear';
      el.style.transform = 'perspective(900px) rotateX(' + (-ny * 9).toFixed(2) + 'deg) rotateY(' + (nx * 9).toFixed(2) + 'deg) scale(1.02)';
      if (window.__wikiFxVars) window.__wikiFxVars(el, nx, ny, 1);
      el.classList.add('wk-live', 'is-moving');
    }
    function leave() {
      el.style.transition = ''; el.style.transform = '';
      ['--mx', '--my', '--pos', '--o'].forEach(function (k) { el.style.removeProperty(k); }); el.classList.remove('wk-fx-on', 'wk-live', 'is-moving');
    }
    el.addEventListener('pointermove', move); el.addEventListener('pointerleave', leave); el.addEventListener('pointercancel', leave);
  }

  /* ---------- Окно «Оформление наград» ---------- */
  var modal = null, tab = 'look', editRid = null, showLocked = false;
  function openModal(which) {
    closeModal(); tab = which || tab; editRid = null;
    var back = document.createElement('div'); back.className = 'wk-rl-back';
    back.innerHTML = '<div class="wk-rl" role="dialog" aria-modal="true" aria-label="Оформление наград"><div class="wk-rl-top"><h2>💰 Оформление наград</h2>'
      + '<div class="wk-rl-tabs" role="tablist"><button type="button" role="tab" data-tab="look">✨ Эффект карточек</button><button type="button" role="tab" data-tab="posters">🖼 Постеры WANTED</button></div>'
      + '<span class="wk-rl-saved" aria-live="polite">✓ Сохранено</span><button type="button" class="wk-rl-x" aria-label="Закрыть">✕</button></div><div class="wk-rl-body"></div></div>';
    document.body.appendChild(back); modal = back;
    back.addEventListener('pointerdown', function (e) { if (e.target === back) closeModal(); });
    back.querySelector('.wk-rl-x').addEventListener('click', closeModal);
    back.querySelector('.wk-rl-tabs').addEventListener('click', function (e) { var b = e.target.closest('[data-tab]'); if (!b) return; tab = b.getAttribute('data-tab'); editRid = null; render(); });
    render();
  }
  function closeModal() { if (modal) { modal.remove(); modal = null; } }
  document.addEventListener('keydown', function (e) { if (modal && e.key === 'Escape') { if (editRid) { editRid = null; render(); } else closeModal(); } });
  var savedT = 0;
  function saved() { if (!modal) return; var s = modal.querySelector('.wk-rl-saved'); s.classList.add('on'); clearTimeout(savedT); savedT = setTimeout(function () { s.classList.remove('on'); }, 1400); }
  function render() {
    if (!modal) return;
    modal.querySelectorAll('.wk-rl-tabs [data-tab]').forEach(function (b) { var on = b.getAttribute('data-tab') === tab; b.classList.toggle('active', on); b.setAttribute('aria-selected', String(on)); });
    var body = modal.querySelector('.wk-rl-body');
    if (tab === 'look') renderLook(body); else if (editRid) renderEdit(body); else renderPosters(body);
    try { iconPass(); } catch (e) {}
  }

  function chip(v, n, cur, attr) { return '<button type="button" ' + attr + '="' + esc(v) + '"' + (v === cur ? ' class="active"' : '') + '>' + esc(n) + '</button>'; }
  function renderLook(body) {
    var L = look(), r = firstReward(), FX = window.__wikiCardFxList || [{ v: 'none', n: 'Без эффекта' }], hiddenAmb = window.__wikiCardAmbHidden || [];
    var AMB = (window.__wikiCardAmbList || [{ v: 'none', n: 'Без постоянного эффекта' }]).filter(function (x) { return hiddenAmb.indexOf(x.v) < 0 || x.v === L.amb; });
    var ps = presets(), curFx = L.fx || 'none', curAmb = L.amb || 'none';
    var who = r ? (charOf(r) || {}).name || '' : '';
    body.innerHTML = '<p class="wk-rl-note">Эффект ниже применяется <b>ко всем карточкам «Наград»</b>: и к постерам, и к строкам списка. Эффекты, заданные в статьях наград, не учитываются.</p>'
      + '<div class="wk-rl-look"><div class="wk-rl-stage"><div class="wk-rl-card" data-pv>' + (r ? posterHTML(r, { eager: true }) : '') + '</div>'
      + '<div class="wk-rl-row" data-pv-row><i>1</i><b>' + esc(who || 'Персонаж') + '</b><em>' + (r ? esc(money(r.reward).replace(/-$/, '')) : '') + '</em></div>'
      + '<small>Превью: первый постер с наградой' + (who ? ' — ' + esc(who) : '') + '. Наведи курсор или проведи пальцем, чтобы увидеть эффект при наклоне.</small></div>'
      + '<div class="wk-rl-side">'
      + '<div class="wk-rl-box"><b>Мои наборы эффектов</b><div class="wk-rl-line"><select data-preset><option value="">' + (ps.length ? '— применить набор —' : '— наборов пока нет —') + '</option>' + ps.map(function (p, i) { return '<option value="' + i + '"' + (L.preset === p.name ? ' selected' : '') + '>' + esc(p.name) + '</option>'; }).join('') + '</select>'
      + (L.cs ? '<button type="button" class="wk-rl-btn" data-cs-clear>Убрать слои конструктора</button>' : '') + '</div>'
      + '<small>Наборы сохраняются в редакторе статей: «Оформление» → «Конструктор эффектов карточки» → «💾 Сохранить как набор». Набор переносит эффект при наклоне, постоянный эффект и слои конструктора (частицы, рамку, движение).</small></div>'
      + '<div class="wk-rl-box"><b>Эффект при наклоне</b><div class="wk-rl-chips" data-k="fx">' + FX.map(function (x) { return chip(x.v, x.n, curFx, 'data-v'); }).join('') + '</div></div>'
      + '<div class="wk-rl-box"><b>Постоянный эффект</b><div class="wk-rl-chips" data-k="amb">' + AMB.map(function (x) { return chip(x.v, x.n, curAmb, 'data-v'); }).join('') + '</div></div>'
      + '<div class="wk-rl-line"><button type="button" class="wk-rl-btn" data-look-reset>Сбросить — без эффектов</button></div>'
      + '</div></div>';
    var card = body.querySelector('[data-pv]'), row = body.querySelector('[data-pv-row]');
    if (card) { applyLookTo(card, L, 'rwpv'); tiltable(card); }
    if (row) applyLookTo(row, L, 'rwpv-row');
    body.querySelectorAll('.wk-rl-chips').forEach(function (box) {
      box.addEventListener('click', function (e) {
        var b = e.target.closest('[data-v]'); if (!b) return;
        var L2 = look(), k = box.getAttribute('data-k'); L2[k] = b.getAttribute('data-v') === 'none' ? '' : b.getAttribute('data-v'); delete L2.preset;
        saveLook(L2); saved(); var st = body.scrollTop; var sc = box.scrollTop; renderLook(body); body.scrollTop = st; var nb = body.querySelector('.wk-rl-chips[data-k="' + k + '"]'); if (nb) nb.scrollTop = sc;
      });
    });
    var sel = body.querySelector('[data-preset]');
    sel.addEventListener('change', function () {
      var p = presets()[Number(sel.value)]; if (sel.value === '' || !p) return;
      var cs = p.v.cs; if (cs && typeof cs === 'object') cs = Object.keys(cs).length ? JSON.stringify(cs) : '';
      saveLook({ fx: p.v.fx && p.v.fx !== 'none' ? p.v.fx : '', amb: p.v.amb && p.v.amb !== 'none' ? p.v.amb : '', cs: cs || '', preset: p.name }); saved(); renderLook(body);
    });
    var clr = body.querySelector('[data-cs-clear]'); if (clr) clr.addEventListener('click', function () { var L2 = look(); L2.cs = ''; delete L2.preset; saveLook(L2); saved(); renderLook(body); });
    body.querySelector('[data-look-reset]').addEventListener('click', function () { saveLook({}); saved(); renderLook(body); });
  }

  function rewardsSorted() {
    return arr('rewards').filter(function (r) { return r && r.id != null; }).slice().sort(function (a, b) { return (Number(b.reward) || 0) - (Number(a.reward) || 0) || String((charOf(a) || {}).name || '').localeCompare(String((charOf(b) || {}).name || ''), 'ru'); });
  }
  function renderPosters(body) {
    var cfg = pcfg(), F = fontOf(cfg.font || DEF_FONT), all = rewardsSorted();
    var vis = all.filter(function (r) { return showLocked || !locked(r, 'reward'); }), nLocked = all.filter(function (r) { return locked(r, 'reward'); }).length;
    var BFv = cfg.bfont || '', BF = bountyFont(cfg), pv = firstReward();
    var fontBtns = function (attr, cur, sample, withSame) {
      return (withSame ? '<button type="button" ' + attr + '=""' + (!cur ? ' class="active"' : '') + ' style="--f:' + esc(F.f) + ';--fw:' + F.w + '"><span>' + sample + '</span><small>Как у имени</small></button>' : '')
        + FONTS.map(function (x) { return '<button type="button" ' + attr + '="' + x.v + '"' + (x.v === cur ? ' class="active"' : '') + ' style="--f:' + esc(x.f) + ';--fw:' + x.w + '"><span>' + sample + '</span><small>' + esc(x.n) + '</small></button>'; }).join('');
    };
    var posRow = function (key) { var v = posOf(cfg, key); return '<label class="wk-rl-size">Выше ↕ ниже <input type="range" min="-8" max="10" step="0.1" data-pos="' + key + '" value="' + v + '"><output data-pos-o="' + key + '">' + v.toFixed(1) + '</output><button type="button" class="wk-rl-btn wk-rl-mini" data-pos-reset="' + key + '" title="Вернуть как было">↺</button></label>'; };
    var opRow = function (key) { var v = Math.round(opOf(cfg, key) * 100); return '<label class="wk-rl-size">Прозрачность <input type="range" min="10" max="100" step="1" data-op="' + key + '" value="' + v + '"><output data-op-o="' + key + '">' + v + '%</output><button type="button" class="wk-rl-btn wk-rl-mini" data-op-reset="' + key + '" title="Вернуть 100%">↺</button></label>'; };
    var sizeRow = function (key, val) { var v = Math.round(clampPct(val) * 100); return '<label class="wk-rl-size">Размер <input type="range" min="50" max="160" step="1" data-size="' + key + '" value="' + v + '"><output data-size-o="' + key + '">' + v + '%</output><button type="button" class="wk-rl-btn wk-rl-mini" data-size-reset="' + key + '" title="Вернуть 100%">↺</button></label>'; };
    FONTS.forEach(function (x) { ensureFont(x); });
    body.innerHTML = '<p class="wk-rl-note">Плакат собирается сам: шаблон WANTED, <b>фото персонажа на момент награды</b> (после таймскипа — новый облик), имя из статьи и сумма. Нажми на плакат, чтобы поправить кадр, фото или подпись.</p>'
      + '<div class="wk-rl-type">' + (pv ? '<div class="wk-rl-type-pv">' + posterHTML(pv, { eager: true }) + '<small>Превью меняется сразу</small></div>' : '')
      + '<div class="wk-rl-type-boxes"><div class="wk-rl-box"><b>Имя (заголовок)</b><div class="wk-rl-fonts">' + fontBtns('data-font', F.v, 'ЗОРО', false) + '</div>'
      + sizeRow('nsize', cfg.nsize) + opRow('nop') + posRow('ny')
      + '<div class="wk-rl-line"><input type="text" data-gfont="font" placeholder="Другой шрифт из Google Fonts, например «Underdog»" value="' + esc(F.custom ? F.n : '') + '" style="flex:1 1 220px"><button type="button" class="wk-rl-btn" data-gfont-ok="font">Применить</button></div>'
      + '<label class="wk-rl-sw"><input type="checkbox" data-upper' + (cfg.upper !== false ? ' checked' : '') + '> Заглавными буквами</label></div>'
      + '<div class="wk-rl-box"><b>Сумма награды</b><div class="wk-rl-fonts">' + fontBtns('data-bfont', BFv, '1 111 000 000', true) + '</div>'
      + sizeRow('bsize', cfg.bsize) + opRow('bop') + posRow('by')
      + '<div class="wk-rl-line"><input type="text" data-gfont="bfont" placeholder="Другой шрифт из Google Fonts" value="' + esc(BFv && BF.custom ? BF.n : '') + '" style="flex:1 1 220px"><button type="button" class="wk-rl-btn" data-gfont-ok="bfont">Применить</button></div></div></div></div>'
      + '<div class="wk-rl-line" style="margin:14px 0 10px"><b style="font-size:13.5px">Все плакаты · ' + vis.length + '</b>'
      + (nLocked ? '<label class="wk-rl-sw" style="margin-left:auto"><input type="checkbox" data-locked' + (showLocked ? ' checked' : '') + '> Показать скрытые спойлером (' + nLocked + ')</label>' : '') + '</div>'
      + '<div class="wk-rl-grid">' + vis.map(function (r) {
        var c = charOf(r), own = (!!cfg.adj[r.id] && Object.keys(cfg.adj[r.id]).length > 0) || !!(c && (cfg.names[String(c.id)] || cfg.chr[photoFor(r, c, cfg.adj[r.id] || {}).fk])), lk = locked(r, 'reward');
        return '<button type="button" class="wk-rl-item' + (own ? ' is-own' : '') + (lk ? ' is-locked' : '') + '" data-rid="' + esc(r.id) + '">' + posterHTML(r) + (lk ? '<span class="wk-rl-lock">🔒</span>' : '') + '<small>' + esc((c && c.name) || r.character_id) + (own ? ' · ✎' : '') + '</small></button>';
      }).join('') + '</div>';
    // Шрифт и размер меняются без перерисовки окна: плакаты пересобирают только подписи.
    function setKey(k, v) { var c = pcfg(); if (v === '' || v == null) delete c[k]; else c[k] = v; savePcfg(c); saved(); refitAll(); clearTimeout(setKey.t); setKey.t = setTimeout(afterPosterChange, 350); }
    ['font', 'bfont'].forEach(function (k) {
      var attr = k === 'font' ? 'data-font' : 'data-bfont';
      body.querySelectorAll('[' + attr + ']').forEach(function (b) { b.addEventListener('click', function () {
        setKey(k, b.getAttribute(attr) || (k === 'font' ? DEF_FONT : ''));
        body.querySelectorAll('[' + attr + ']').forEach(function (x) { x.classList.toggle('active', x === b); });
        if (k === 'font') { var nf = nameFont(pcfg()); var same = body.querySelector('[data-bfont=""]'); if (same) { same.style.setProperty('--f', nf.f); same.style.setProperty('--fw', String(nf.w)); } }
      }); });
    });
    body.querySelectorAll('[data-gfont]').forEach(function (gi) {
      var k = gi.getAttribute('data-gfont');
      function applyG() { var n = String(gi.value || '').replace(/[^\p{L}\p{N} ]/gu, '').replace(/\s+/g, ' ').trim(); if (!n) return; setKey(k, 'g:' + n + '|700'); body.querySelectorAll(k === 'font' ? '[data-font]' : '[data-bfont]').forEach(function (x) { x.classList.remove('active'); }); }
      body.querySelector('[data-gfont-ok="' + k + '"]').addEventListener('click', applyG);
      gi.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); applyG(); } });
    });
    body.querySelectorAll('[data-size]').forEach(function (rg) {
      var k = rg.getAttribute('data-size'), out = body.querySelector('[data-size-o="' + k + '"]');
      rg.addEventListener('input', function () { out.textContent = rg.value + '%'; setKey(k, Number(rg.value) === 100 ? '' : Number(rg.value)); });
      body.querySelector('[data-size-reset="' + k + '"]').addEventListener('click', function () { rg.value = 100; out.textContent = '100%'; setKey(k, ''); });
    });
    body.querySelectorAll('[data-op]').forEach(function (rg) {
      var k = rg.getAttribute('data-op'), out = body.querySelector('[data-op-o="' + k + '"]');
      rg.addEventListener('input', function () { out.textContent = rg.value + '%'; setKey(k, Number(rg.value) === 100 ? '' : Number(rg.value)); });
      body.querySelector('[data-op-reset="' + k + '"]').addEventListener('click', function () { rg.value = 100; out.textContent = '100%'; setKey(k, ''); });
    });
    body.querySelectorAll('[data-pos]').forEach(function (rg) {
      var k = rg.getAttribute('data-pos'), out = body.querySelector('[data-pos-o="' + k + '"]');
      rg.addEventListener('input', function () { var v = Number(rg.value); out.textContent = v.toFixed(1); setKey(k, v === POS_DEF[k] ? '' : v); });
      body.querySelector('[data-pos-reset="' + k + '"]').addEventListener('click', function () { rg.value = POS_DEF[k]; out.textContent = POS_DEF[k].toFixed(1); setKey(k, ''); });
    });
    body.querySelector('[data-upper]').addEventListener('change', function (e) { setKey('upper', e.target.checked ? '' : false); });
    var lk = body.querySelector('[data-locked]'); if (lk) lk.addEventListener('change', function (e) { showLocked = e.target.checked; renderPosters(body); });
    body.querySelector('.wk-rl-grid').addEventListener('click', function (e) { var it = e.target.closest('[data-rid]'); if (!it) return; editRid = it.getAttribute('data-rid'); render(); body.scrollTop = 0; });
  }
  function afterPosterChange() { cfgCache = null; rerenderRewards(); }

  function renderEdit(body) {
    var list = rewardsSorted().filter(function (r) { return showLocked || !locked(r, 'reward'); });
    var i = list.findIndex(function (r) { return String(r.id) === String(editRid); }); var r = list[i]; if (!r) { editRid = null; renderPosters(body); return; }
    var c = charOf(r), cr = raw(c), cfg = pcfg(), a = cfg.adj[r.id] || {}, p = c ? photoFor(r, c, a) : { src: '', x: 50, y: 30, z: 100 };
    var cut = p.fit ? p.fit === 'contain' : isCut(p.src), fit = p.fit || (cut ? 'contain' : 'cover');
    var has2 = !!goodUrl(cr.person2_link), mode = a.photo || 'auto', aph = arcPhotos(c);
    var seg = function (attr, items, cur) { return '<div class="wk-rl-seg" data-seg="' + attr + '">' + items.map(function (x) { return '<button type="button" data-v="' + x[0] + '"' + (x[0] === cur ? ' class="active"' : '') + '>' + x[1] + '</button>'; }).join('') + '</div>'; };
    body.innerHTML = '<div class="wk-rl-nav" style="margin-bottom:12px"><button type="button" class="wk-rl-btn" data-back>← Все плакаты</button><button type="button" class="wk-rl-btn" data-step="-1"' + (i > 0 ? '' : ' disabled') + '>‹</button><button type="button" class="wk-rl-btn" data-step="1"' + (i < list.length - 1 ? '' : ' disabled') + '>›</button>'
      + '<b>' + esc((c && c.name) || r.character_id) + '</b><span>' + '<span class="berry-symbol" aria-hidden="true"></span>' + esc(money(r.reward).replace(/-$/, '')) + ' · ' + esc(r.arc || 'арка не указана') + (p.pl ? ' · фото для плаката' : p.ts ? ' · фото после таймскипа' : '') + '</span></div>'
      + '<div class="wk-rl-ed"><div class="wk-rl-big" data-big>' + posterHTML(r, { eager: true }) + '</div><div class="wk-rl-ctl">'
      + '<label class="wk-rl-f">Фото' + seg('photo', [['auto', 'Авто'], ['main', 'Основное']].concat(has2 ? [['ts', 'После таймскипа']] : []).concat(aph.length ? [['arc', 'Фото из арки']] : []).concat([['url', 'Своя ссылка']]), mode) + '</label>'
      + (aph.length ? '<div class="wk-rl-arcs" data-arc-row' + (mode === 'arc' ? '' : ' hidden') + '>' + aph.map(function (q) { return '<button type="button" data-apu="' + esc(q.u) + '" class="' + (p.src === q.u && mode === 'arc' ? 'active' : '') + '" title="' + esc(q.arc) + '"><img src="' + esc(q.u) + '" alt="" loading="lazy"><span>' + esc(q.arc) + '</span></button>'; }).join('') + '</div>' : '')
      + '<div class="wk-rl-line"' + (mode === 'url' ? '' : ' hidden') + ' data-url-row><input type="url" data-url placeholder="https://… прямая ссылка на картинку" value="' + esc(a.url || '') + '" style="flex:1 1 260px"></div>'
      + '<label class="wk-rl-f">Как вписать' + seg('fit', [['cover', 'Заполнить рамку'], ['contain', 'Целиком (PNG без фона)']], fit) + '</label>'
      + '<label class="wk-rl-f">Масштаб <output data-o="z">' + Math.round(p.z) + '%</output><input type="range" min="30" max="300" step="1" data-r="z" value="' + Math.round(p.z) + '"></label>'
      + '<label class="wk-rl-f">По горизонтали <output data-o="x">' + Math.round(p.x) + '%</output><input type="range" min="0" max="100" step="1" data-r="x" value="' + Math.round(p.x) + '"></label>'
      + '<label class="wk-rl-f">По вертикали <output data-o="y">' + Math.round(cut && !p.yset ? 50 : p.y) + '%</output><input type="range" min="0" max="100" step="1" data-r="y" value="' + Math.round(cut && !p.yset ? 50 : p.y) + '"></label>'
      + '<label class="wk-rl-f">Имя на плакате (у всех плакатов персонажа)<input type="text" data-name maxlength="40" placeholder="' + esc((c && (c.name || cr.name)) || '') + '" value="' + esc(posterName(r, c, cfg, a) === ((c && (c.name || cr.name)) || 'Неизвестный') ? '' : posterName(r, c, cfg, a)) + '"></label>'
      + '<small style="font-size:11.5px;color:#64748b;line-height:1.4">Кадр и имя хранятся у персонажа: подвинул фото на одном плакате — так же стоит на всех его плакатах с этим фото. Фото можно двигать мышью или пальцем прямо на плакате, колесо — масштаб. Пустое имя — берётся из статьи (можно сократить, например «Ророноа Зоро» → «Зоро»). «Авто» само выбирает облик после таймскипа, если награда назначена позже.</small>'
      + '<div class="wk-rl-line"><button type="button" class="wk-rl-btn" data-reset>Сбросить кадр и имя персонажа</button></div>'
      + '</div></div>';
    function store(patch, full) {
      var c2 = pcfg(), fr = {}, rest = {}, hasFr = false, hasName = Object.prototype.hasOwnProperty.call(patch, 'name');
      Object.keys(patch).forEach(function (k) { if (/^(x|y|z|fit)$/.test(k) && patch.photo === undefined) { fr[k] = patch[k]; hasFr = true; } else if (k !== 'name') rest[k] = patch[k]; });
      if (hasFr) saveFrame(r, c, fr);
      if (hasName) saveName(r, c, patch.name);
      if (Object.keys(rest).length) {
        c2 = pcfg();
        var cur = Object.assign({}, c2.adj[r.id] || {}, rest);
        Object.keys(cur).forEach(function (k) { if (cur[k] === '' || cur[k] == null) delete cur[k]; });
        if (cur.photo === 'auto') delete cur.photo;
        if (Object.keys(cur).length) c2.adj[r.id] = cur; else delete c2.adj[r.id];
        savePcfg(c2);
      }
      saved();
      if (full) { renderEdit(body); } else live();
      clearTimeout(store.t); store.t = setTimeout(afterPosterChange, 400);
    }
    function live() {
      var big = body.querySelector('[data-big]'); var tmp = document.createElement('div'); tmp.innerHTML = posterHTML(r, { eager: true });
      big.replaceChild(tmp.firstChild, big.firstChild); bindDrag();
    }
    body.querySelector('[data-back]').addEventListener('click', function () { editRid = null; render(); });
    body.querySelectorAll('[data-step]').forEach(function (b) { b.addEventListener('click', function () { var n = list[i + Number(b.getAttribute('data-step'))]; if (n) { editRid = n.id; render(); } }); });
    body.querySelectorAll('[data-seg]').forEach(function (sg) { sg.addEventListener('click', function (e) { var b = e.target.closest('[data-v]'); if (!b) return; var k = sg.getAttribute('data-seg'), v = b.getAttribute('data-v'), o = {}; o[k] = v; if (k === 'photo') { o.x = null; o.y = null; o.z = null; } store(o, true); }); });
    body.querySelectorAll('[data-apu]').forEach(function (b) { b.addEventListener('click', function () { store({ photo: 'arc', apu: b.getAttribute('data-apu'), x: null, y: null, z: null }, true); }); });
    var url = body.querySelector('[data-url]'); url.addEventListener('change', function () { store({ url: String(url.value || '').trim() }, true); });
    body.querySelectorAll('[data-r]').forEach(function (rg) { rg.addEventListener('input', function () { var k = rg.getAttribute('data-r'), o = {}; o[k] = Number(rg.value); body.querySelector('[data-o="' + k + '"]').textContent = rg.value + '%'; store(o); }); });
    var nm = body.querySelector('[data-name]'); nm.addEventListener('input', function () { clearTimeout(nm.t); nm.t = setTimeout(function () { store({ name: String(nm.value || '').trim() }); }, 250); });
    body.querySelector('[data-reset]').addEventListener('click', function () { var c2 = pcfg(), pp = c ? photoFor(r, c, c2.adj[r.id] || {}) : null; delete c2.adj[r.id]; if (c) { delete c2.names[String(c.id)]; if (pp && pp.fk) delete c2.chr[pp.fk]; } savePcfg(c2); saved(); afterPosterChange(); renderEdit(body); });
    function bindDrag() {
      var ph = body.querySelector('[data-big] .wk-wp-ph'); if (!ph) return;
      var start = null;
      ph.addEventListener('pointerdown', function (e) { var cur = photoFor(r, c, pcfg().adj[r.id] || {}); start = { x: e.clientX, y: e.clientY, px: Number(cur.x), py: Number(ph.classList.contains('is-cut') && !cur.yset ? 50 : cur.y) }; ph.setPointerCapture(e.pointerId); e.preventDefault(); });
      ph.addEventListener('pointermove', function (e) {
        if (!start) return; var rc = ph.getBoundingClientRect();
        var nx = Math.max(0, Math.min(100, Math.round(start.px - (e.clientX - start.x) / rc.width * 100))), ny = Math.max(0, Math.min(100, Math.round(start.py - (e.clientY - start.y) / rc.height * (ph.classList.contains('is-cut') ? 25 : 100))));
        var img = ph.querySelector('img'); if (img) liveFrame(img, nx, ny, Number((body.querySelector('[data-r="z"]') || {}).value) || 100, ph.classList.contains('is-cut'));
        start.nx = nx; start.ny = ny;
      });
      function end() { if (!start) return; var s = start; start = null; if (s.nx != null) { ['x', 'y'].forEach(function (k) { var v = k === 'x' ? s.nx : s.ny; var rg = body.querySelector('[data-r="' + k + '"]'); if (rg) { rg.value = v; body.querySelector('[data-o="' + k + '"]').textContent = v + '%'; } }); store({ x: s.nx, y: s.ny }); } }
      ph.addEventListener('pointerup', end); ph.addEventListener('pointercancel', end);
      ph.addEventListener('wheel', function (e) { e.preventDefault(); var rg = body.querySelector('[data-r="z"]'); var v = Math.max(30, Math.min(300, Number(rg.value) + (e.deltaY < 0 ? 5 : -5))); rg.value = v; body.querySelector('[data-o="z"]').textContent = v + '%'; store({ z: v }); }, { passive: false });
    }
    bindDrag();
  }

  /* ---------- Кнопка в «Наградах» ---------- */
  function rewardsControls() {
    var row = document.querySelector('#rewardsSection .reward-view-mode-row'); if (!row) return;
    var g = row.querySelector('[data-reward-view-mode="grid"]'); if (g) g.remove();
    var b = row.querySelector('.wk-rl-open');
    if (!canEdit()) { if (b) b.remove(); return; }
    if (!b) {
      b = document.createElement('button'); b.type = 'button'; b.className = 'character-view-mode-button wk-rl-open'; b.title = 'Эффект карточек и генератор плакатов WANTED';
      b.innerHTML = '<span aria-hidden="true">✨</span> Оформление';
      b.addEventListener('click', function () { openModal(); });
      row.appendChild(b);
    }
  }

  /* =========================================================
     3. ОРУЖИЕ В ГЛАВНОЙ КАРТОЧКЕ ПЕРСОНАЖА
     ========================================================= */
  var NOT_WEAPON = ['article_weapon_swordgrades']; // «Классы мечей» — справочная статья, а не чьё-то оружие
  function isWeapon(u) { return String(u.type || '').split(',').some(function (t) { return t.trim() === 'Оружие'; }) && NOT_WEAPON.indexOf(String(u.id)) < 0; }
  function listOf(v) { return Array.isArray(v) ? v.map(String) : String(v || '').split(/[,;\n]+/).map(function (x) { return x.trim(); }).filter(Boolean); }
  function weaponsOf(cid) {
    var c = arr('characters').find(function (x) { return String(x.id) === String(cid); }); var mine = c ? listOf(raw(c).connect) : [];
    return arr('usefulArticles').filter(function (u) {
      if (!u || !isWeapon(u) || locked(u, 'useful')) return false;
      return listOf(raw(u).connect).indexOf(String(cid)) >= 0 || mine.indexOf(String(u.id)) >= 0;
    }).sort(function (a, b) { return (num(a.appearance_chapter) || 1e6) - (num(b.appearance_chapter) || 1e6) || String(a.name).localeCompare(String(b.name), 'ru'); });
  }
  function weaponsBlock() {
    var content = document.getElementById('characterArticleContent'); if (!content) return;
    var details = content.querySelector('.article-hero-details'); if (!details) return;
    var cid = content.getAttribute('data-wk-plus-for') || ''; var old = details.querySelector(':scope > .wk-weapons');
    if (!cid) { if (old) old.remove(); return; }
    var ws = weaponsOf(cid), sig = cid + ':' + ws.map(function (w) { return w.id; }).join(',');
    if (old && old.getAttribute('data-sig') === sig) return;
    if (!ws.length) { if (old) old.remove(); return; }
    var box = document.createElement('div'); box.className = 'article-section article-info-block wk-weapons'; box.setAttribute('data-sig', sig);
    box.innerHTML = '<h2>' + (ws.length > 1 ? 'Оружие' : 'Оружие') + '</h2><div class="wk-wpn-list">' + ws.map(function (w) {
      var img = goodUrl(w.image);
      return '<a href="#" class="wk-wpn" data-wk-open="useful" data-wk-id="' + esc(w.id) + '" title="Открыть статью «' + esc(w.name) + '»"><span class="wk-wpn-img' + (img ? '' : ' is-empty') + '">' + (img ? '<img src="' + esc(img) + '" alt="" loading="lazy" decoding="async" onerror="this.parentNode.classList.add(\'is-empty\');this.parentNode.innerHTML=window.__wkEdIcon(\'swords\')">' : window.__wkEdIcon('swords')) + '</span><span class="wk-wpn-name">' + esc(String(w.name || '').trim()) + '</span></a>';
    }).join('') + '</div>';
    if (old) old.replaceWith(box);
    else {
      var anchor = details.querySelector(':scope > .description-section, :scope > .wk-appear');
      if (anchor) details.insertBefore(box, anchor); else details.appendChild(box);
    }
  }

  /* =========================================================
     4. ДЬЯВОЛЬСКИЙ ПЛОД В СТАТЬЯХ «ПОЛЕЗНОГО»
     ========================================================= */
  function usefulFruitBlock() {
    var content = document.getElementById('usefulArticleContent'); if (!content) return;
    var id = content.getAttribute('data-wk-plus-for') || window.__wkUsefulOpenId || '';
    var u = arr('usefulArticles').find(function (x) { return String(x.id) === String(id); });
    var old = content.querySelector('.wk-useful-fruit');
    var fid = u ? String(raw(u).fruit_article_id || '').trim() : '';
    var f = fid ? arr('fruits').find(function (x) { return String(x.id) === fid; }) : null;
    if (!f || locked(f, 'fruit')) { if (old) old.remove(); return; }
    var sig = id + ':' + fid; if (old && old.getAttribute('data-sig') === sig) return;
    var img = goodUrl(f.image), desc = String(f.description || '').trim();
    var box = document.createElement('div'); box.className = 'article-section character-fruits-section wk-useful-fruit'; box.setAttribute('data-sig', sig);
    box.innerHTML = '<h2>Дьявольский плод</h2><div class="character-fruit-entry"><div class="character-fruit-image">' + (img && typeof window.makeInlineArticleImage === 'function' ? window.makeInlineArticleImage(img, f.name, 'article-small-image') : '') + '</div>'
      + '<div class="character-fruit-details"><div class="article-object-name"><a href="#" class="wk-art-link" data-wk-open="fruit" data-wk-id="' + esc(f.id) + '">' + esc(f.name) + '</a></div>' + (desc && desc !== 'Нет' ? '<div class="character-fruit-description">' + esc(desc) + '</div>' : '') + '</div></div>';
    if (old) { old.replaceWith(box); return; }
    var desc0 = content.querySelector('.description-section');
    if (desc0 && desc0.parentNode) desc0.parentNode.insertBefore(box, desc0.nextSibling); else content.appendChild(box);
  }

  /* =========================================================
     5. РЕДАКТОР: КОМПАКТНЫЕ ПОЛЯ
     ========================================================= */
  var HINTS_KEY = 'wkEdHintsV1';
  function hintsOn() { try { return localStorage.getItem(HINTS_KEY) === '1'; } catch (e) { return false; } }
  document.documentElement.classList.toggle('wk-ed-hints', hintsOn());
  var FIT_TYPES = /^(text|url|number|search|email|tel|)$/;
  var fieldSizing = !!(window.CSS && CSS.supports && CSS.supports('field-sizing', 'content'));
  var fctx = null;
  function fitInput(inp) {
    if (fieldSizing || !inp.closest('.wk-fit')) return;
    if (!fctx) fctx = document.createElement('canvas').getContext('2d');
    var cs = getComputedStyle(inp); fctx.font = cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
    var t = inp.value || inp.placeholder || '', w = fctx.measureText(t).width + parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight) + parseFloat(cs.borderLeftWidth) + parseFloat(cs.borderRightWidth) + 14;
    inp.style.setProperty('--wk-fitw', Math.ceil(w) + 'px');
  }
  function growArea(ta) {
    if (fieldSizing) return;
    ta.style.height = 'auto'; ta.style.height = Math.max(56, ta.scrollHeight + 2) + 'px';
  }
  function editorPass() {
    var form = document.getElementById('wikiEditorForm'); if (!form) return;
    form.querySelectorAll('.wiki-editor-field:not([data-wk-c])').forEach(function (fl) {
      fl.setAttribute('data-wk-c', '1');
      var ctrls = fl.querySelectorAll('input:not([type=hidden]), select, textarea');
      var big = fl.querySelector('textarea, .wiki-character-crop-editor, details, .wk-cs-panel, .wk-fx-row, .wk-gal-ed, .wiki-link-category, input[type=range], input[type=checkbox], input[type=radio], [data-wk-fx], .wk-fs, .wk-ts-panel, img');
      var key = fl.getAttribute('data-editor-field') || '';
      var single = ctrls.length === 1 || (ctrls.length === 2 && fl.querySelector('.wiki-searchable-select, [list]'));
      var one = ctrls[0];
      if (!big && single && one && ((one.tagName === 'INPUT' && FIT_TYPES.test(one.type || '')) || (one.tagName === 'SELECT' && !one.multiple)) && !/^(connect|map_hide|gallery|card_style|title_style|crew|key|future_status)$/.test(key)) {
        fl.classList.add('wk-fit'); if (one.getAttribute('list') || /_article_id$|^character_id$|^owner$|^team$/.test(key)) fl.classList.add('wk-pick');
        if (one.tagName === 'INPUT') fitInput(one);
      }
      // подсказка под полем → значок «i» у названия поля
      var h = fl.querySelector(':scope > .wiki-editor-hint'), lab = fl.querySelector('.wiki-editor-field-topline label, :scope > label');
      if (h && lab && !lab.querySelector('.wk-hint-i')) { var i = document.createElement('i'); i.className = 'wk-hint-i'; i.textContent = 'i'; i.title = h.textContent.trim(); lab.appendChild(i); }
    });
    form.querySelectorAll('textarea').forEach(function (ta) { if (!ta.__wkGrow) { ta.__wkGrow = true; growArea(ta); } });
    var plf = form.querySelector('.wiki-editor-field[data-editor-field="poster_link"]');
    if (plf && !plf.querySelector('.wk-pl-hint')) {
      var inp = plf.querySelector('[data-field="poster_link"]'); if (inp && !inp.placeholder) inp.placeholder = 'https://… пусто — на плакате актуальное фото';
      var hn = document.createElement('small'); hn.className = 'wiki-editor-hint wk-pl-hint'; hn.textContent = 'Если ссылка указана, на всех плакатах WANTED этого персонажа будет это фото, а не актуальное.'; plf.appendChild(hn);
    }
    try { charPosterBlock(form); } catch (e) { console.warn('v22 poster preview', e); }
    try { rewardNameBlock(form); } catch (e) { console.warn('reward poster name', e); }
    // кнопка «Подсказки» в шапке формы
    var title = form.querySelector('.wiki-editor-form-title');
    if (title && !form.querySelector('.wk-hints-tg')) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'wk-hints-tg'; b.title = 'Показывать пояснения под полями';
      b.setAttribute('aria-pressed', String(hintsOn())); b.textContent = '💡 Подсказки';
      b.addEventListener('click', function () { var on = !hintsOn(); try { localStorage.setItem(HINTS_KEY, on ? '1' : '0'); } catch (e) {} document.documentElement.classList.toggle('wk-ed-hints', on); b.setAttribute('aria-pressed', String(on)); });
      var act = title.querySelector('.wk-fill-actions, .wiki-editor-form-actions, .wk-title-actions') || title;
      act.appendChild(b);
    }
    // У наград эффект общий для всех — вкладка «Оформление» не нужна.
    if (form.querySelector('[data-field="character_id"]')) {
      var bar = form.querySelector('.wk-view-bar');
      if (bar && !bar.hidden) { var mainBtn = bar.querySelector('[data-view="main"]'); if (form.getAttribute('data-wk-view') === 'look' && mainBtn) mainBtn.click(); bar.hidden = true; }
      var lk = form.querySelector('.wk-look-sec'); if (lk && !lk.hidden) lk.hidden = true;
      if (!form.querySelector('.wk-rw-look-note')) {
        var first = form.querySelector('.wiki-editor-section');
        if (first) { var n = document.createElement('div'); n.className = 'wk-ctx-note wk-rw-look-note'; n.innerHTML = '<span>✨</span><span>Эффект карточек и плакат WANTED у всех наград общие: «Награды» → «Оформление».</span>'; first.parentNode.insertBefore(n, first); }
      }
    }
  }

  /* ---------- Редактор персонажа: как фото выглядит на плакате награды ---------- */
  function formVal(f, k) { var el = f.querySelector('[data-field="' + k + '"]'); return el ? String(el.value || '').trim() : ''; }
  function edChar(f) {
    var id = formVal(f, 'id'); if (!id) return null;
    var base = arr('characters').find(function (x) { return String(x.id) === id; }) || { id: id };
    var c = Object.assign({}, raw(base), { id: id });
    ['name', 'person_link', 'poster_link', 'person2_link', 'person2_from_chapter', 'person_image_position', 'person_image_position_x', 'person2_image_position', 'person2_image_position_x'].forEach(function (k) { if (f.querySelector('[data-field="' + k + '"]')) c[k] = formVal(f, k); });
    return c;
  }
  var edPv = { cid: '', rid: '', ts: false };
  function charPosterBlock(f) {
    var holder = f.querySelector('.wiki-editor-field[data-editor-field="poster_link"]') || f.querySelector('.wiki-editor-field[data-editor-field="person_image_position"]');
    var old = f.querySelector('.wk-ed-poster');
    var c = holder ? edChar(f) : null;
    var rws = c ? arr('rewards').filter(function (r) { return String(r.character_id) === String(c.id); }).sort(function (a, b) { return rewardChapter(a) - rewardChapter(b) || (Number(a.reward) || 0) - (Number(b.reward) || 0); }) : [];
    if (!rws.length) { if (old) old.remove(); return; }
    if (edPv.cid !== c.id) { edPv = { cid: c.id, rid: String(rws[rws.length - 1].id), ts: false }; }
    var r = rws.find(function (x) { return String(x.id) === edPv.rid; }) || rws[rws.length - 1];
    var has2 = !!goodUrl(c.person2_link);
    // показываем облик, который выбран на этой награде (авто: после таймскипа — второй)
    var p = photoFor(r, c, pcfg().adj[r.id] || {}); edPv.ts = !!p.ts;
    var key = String(c.id) + (p.pl ? '~p' : p.ts ? '~ts' : p.arc ? '~a' + p.arc : ''), cc = (pcfg().chr || {})[key] || {};
    var cut = p.fit ? p.fit === 'contain' : isCut(p.src), fit = p.fit || (cut ? 'contain' : 'cover');
    function mkSig() { var cf = pcfg(); return [c.id, r.id, p.src, c.name, JSON.stringify((cf.chr || {})[key] || {}), JSON.stringify(cf.adj[r.id] || {}), cf.names[String(c.id)] || '', cf.font, cf.upper].join('|'); }
    var sig = mkSig();
    if (old && old.getAttribute('data-sig') === sig) return;
    var box = document.createElement('div'); box.className = 'wiki-editor-field wk-ed-poster'; box.setAttribute('data-wk-c', '1'); box.setAttribute('data-sig', sig);
    var a0e = pcfg().adj[r.id] || {}, mode0 = a0e.photo || 'auto', aph0 = arcPhotos(c);
    var seg = function (attr, items, cur) { return '<div class="wk-rl-seg" data-pseg="' + attr + '">' + items.map(function (x) { return '<button type="button" data-v="' + x[0] + '"' + (x[0] === cur ? ' class="active"' : '') + '>' + x[1] + '</button>'; }).join('') + '</div>'; };
    box.innerHTML = '<div class="wiki-editor-field-topline"><label>Фото на плакате награды</label></div>'
      + '<div class="wk-edp"><div class="wk-edp-big" data-edp-big>' + posterHTML(r, { char: c, eager: true }) + '</div><div class="wk-edp-ctl">'
      + (rws.length > 1 ? '<div class="wk-edp-list">' + rws.map(function (x) { return '<button type="button" data-edp-r="' + esc(x.id) + '"' + (String(x.id) === String(r.id) ? ' class="active"' : '') + '>' + '<span class="wk-edp-sum"><span class="berry-symbol" aria-hidden="true"></span>' + esc(money(x.reward).replace(/-$/, '')) + '</span><small>' + esc(x.arc || '') + '</small></button>'; }).join('') + '</div>' : '')
      + '<div class="wk-edp-who">' + (p.pl ? '🖼 Фото для плаката' : p.ts ? '🕰 Облик после таймскипа' : p.arc ? '🖼 Фото арки «' + esc(p.arc) + '»' : '🖼 Фото первого появления') + (has2 ? ' · у каждого облика свой кадр' : '') + '</div>'
      + '<div class="wk-rl-f wk-edp-src">Откуда фото<div class="wk-rl-seg" data-pph>' + [['auto', 'Авто'], ['main', 'Основное']].concat(has2 ? [['ts', 'После таймскипа']] : []).concat(aph0.length ? [['arc', 'Фото из арки']] : []).concat([['url', 'Своя ссылка']]).map(function (x) { return '<button type="button" data-v="' + x[0] + '"' + (x[0] === mode0 ? ' class="active"' : '') + '>' + x[1] + '</button>'; }).join('') + '</div></div>'
      + (aph0.length ? '<div class="wk-rl-arcs" data-pph-arcs' + (mode0 === 'arc' ? '' : ' hidden') + '>' + aph0.map(function (q) { return '<button type="button" data-pph-u="' + esc(q.u) + '" class="' + (p.src === q.u && mode0 === 'arc' ? 'active' : '') + '" title="' + esc(q.arc) + '"><img src="' + esc(q.u) + '" alt="" loading="lazy"><span>' + esc(q.arc) + '</span></button>'; }).join('') + '</div>' : '')
      + '<div class="wk-rl-line"' + (mode0 === 'url' ? '' : ' hidden') + '><input type="url" data-pph-url placeholder="https://… прямая ссылка на картинку" value="' + esc(a0e.url || '') + '" style="flex:1 1 260px"></div>'
      + '<label class="wk-rl-f">Как вписать' + seg('fit', [['cover', 'Заполнить рамку'], ['contain', 'Целиком (PNG без фона)']], fit) + '</label>'
      + '<label class="wk-rl-f wk-edp-sl" hidden>Масштаб <output data-po="z">' + Math.round(p.z) + '%</output><input type="range" min="30" max="300" step="1" data-pr="z" value="' + Math.round(p.z) + '"></label>'
      + '<label class="wk-rl-f wk-edp-sl" hidden>По горизонтали <output data-po="x">' + Math.round(p.x) + '%</output><input type="range" min="0" max="100" step="1" data-pr="x" value="' + Math.round(p.x) + '"></label>'
      + '<label class="wk-rl-f wk-edp-sl" hidden>По вертикали <output data-po="y">' + Math.round(cut && !p.yset ? 50 : p.y) + '%</output><input type="range" min="0" max="100" step="1" data-pr="y" value="' + Math.round(cut && !p.yset ? 50 : p.y) + '"></label>'
      + '<label class="wk-rl-f">Имя на плакате<input type="text" data-edp-name maxlength="40" placeholder="' + esc(c.name || '') + '" value="' + esc(posterName(r, c, pcfg(), pcfg().adj[r.id] || {}) === (c.name || 'Неизвестный') ? '' : posterName(r, c, pcfg(), pcfg().adj[r.id] || {})) + '"></label>'
      + '<div class="wk-rl-line"><button type="button" class="wk-rl-btn" data-edp-reset>Сбросить кадр и имя</button><span class="wk-edp-saved"></span></div>'
      + '<small class="wk-edp-note">Тяни фото прямо на плакате, колесо — масштаб. Кадр и имя общие для всех плакатов этого персонажа с тем же фото: подвинул на одном — так же на остальных. Пустое имя — берётся из статьи, можно сократить. Сохраняется сразу, отдельно от статьи. Шрифт — в «Награды» → «Оформление».</small>'
      + '</div></div>';
    if (old) old.replaceWith(box); else holder.parentNode.insertBefore(box, holder.nextSibling);
    function store(patch, full) {
      if (Object.prototype.hasOwnProperty.call(patch, 'name')) saveName(r, c, patch.name); else saveFrame(r, c, patch);   // кадр и имя — общие у персонажа
      var sv = box.querySelector('.wk-edp-saved'); if (sv) { sv.textContent = '✓ Сохранено'; clearTimeout(sv.t); sv.t = setTimeout(function () { sv.textContent = ''; }, 1400); }
      clearTimeout(store.t); store.t = setTimeout(afterPosterChange, 500);
      if (full) charPosterBlock(f); else { var big = box.querySelector('[data-edp-big]'); var t = document.createElement('div'); t.innerHTML = posterHTML(r, { char: c, eager: true }); big.replaceChild(t.firstChild, big.firstChild); box.setAttribute('data-sig', mkSig()); bindDrag(); }
    }
    box.querySelectorAll('[data-edp-r]').forEach(function (b) { b.addEventListener('click', function () { edPv.rid = b.getAttribute('data-edp-r'); charPosterBlock(f); }); });
    function setPhoto(patch) {
      var c2 = pcfg(), cur = Object.assign({}, c2.adj[r.id] || {}, patch);
      Object.keys(cur).forEach(function (k) { if (cur[k] === '' || cur[k] == null) delete cur[k]; });
      if (cur.photo === 'auto') delete cur.photo;
      if (Object.keys(cur).length) c2.adj[r.id] = cur; else delete c2.adj[r.id];
      savePcfg(c2); clearTimeout(store.t); store.t = setTimeout(afterPosterChange, 500); charPosterBlock(f);
      var sv = f.querySelector('.wk-edp-saved'); if (sv) { sv.textContent = '✓ Сохранено'; setTimeout(function () { sv.textContent = ''; }, 1400); }
    }
    var pph = box.querySelector('[data-pph]'); if (pph) pph.addEventListener('click', function (e) { var b = e.target.closest('[data-v]'); if (!b) return; var v = b.getAttribute('data-v'); if (v === 'arc' || v === 'url') { var cur = pcfg().adj[r.id] || {}; if (v === 'arc' && !cur.apu && aph0.length) setPhoto({ photo: 'arc', apu: aph0[0].u, x: null, y: null, z: null }); else setPhoto({ photo: v, x: null, y: null, z: null }); } else setPhoto({ photo: v, x: null, y: null, z: null }); });
    box.querySelectorAll('[data-pph-u]').forEach(function (b) { b.addEventListener('click', function () { setPhoto({ photo: 'arc', apu: b.getAttribute('data-pph-u'), x: null, y: null, z: null }); }); });
    var pu = box.querySelector('[data-pph-url]'); if (pu) pu.addEventListener('change', function () { setPhoto({ photo: 'url', url: String(pu.value || '').trim(), x: null, y: null, z: null }); });
    box.querySelectorAll('[data-pseg]').forEach(function (sg) { sg.addEventListener('click', function (e) { var b = e.target.closest('[data-v]'); if (!b) return; store({ fit: b.getAttribute('data-v') }, true); }); });
    box.querySelectorAll('[data-pr]').forEach(function (rg) { rg.addEventListener('input', function () { var k = rg.getAttribute('data-pr'), o = {}; o[k] = Number(rg.value); box.querySelector('[data-po="' + k + '"]').textContent = rg.value + '%'; store(o); }); });
    var enm = box.querySelector('[data-edp-name]'); if (enm) enm.addEventListener('input', function () { clearTimeout(enm.t); enm.t = setTimeout(function () { store({ name: String(enm.value || '').trim() }); }, 300); });
    box.querySelector('[data-edp-reset]').addEventListener('click', function () { var cfg = pcfg(), a0 = Object.assign({}, cfg.adj[r.id] || {}); ['x', 'y', 'z', 'fit', 'name'].forEach(function (k) { delete a0[k]; }); if (Object.keys(a0).length) cfg.adj[r.id] = a0; else delete cfg.adj[r.id]; delete cfg.chr[key]; delete cfg.names[String(c.id)]; savePcfg(cfg); afterPosterChange(); charPosterBlock(f); });
    function bindDrag() {
      var ph = box.querySelector('[data-edp-big] .wk-wp-ph'); if (!ph) return;
      var st = null;
      ph.addEventListener('pointerdown', function (e) { var cur = photoFor(r, c, pcfg().adj[r.id] || {}); st = { x: e.clientX, y: e.clientY, px: Number(cur.x), py: Number(ph.classList.contains('is-cut') && !cur.yset ? 50 : cur.y) }; ph.setPointerCapture(e.pointerId); e.preventDefault(); });
      ph.addEventListener('pointermove', function (e) {
        if (!st) return; var rc = ph.getBoundingClientRect();
        st.nx = Math.max(0, Math.min(100, Math.round(st.px - (e.clientX - st.x) / rc.width * 100))); st.ny = Math.max(0, Math.min(100, Math.round(st.py - (e.clientY - st.y) / rc.height * (ph.classList.contains('is-cut') ? 25 : 100))));
        var img = ph.querySelector('img'); if (img) liveFrame(img, st.nx, st.ny, Number((box.querySelector('[data-pr="z"]') || {}).value) || 100, ph.classList.contains('is-cut'));
      });
      function end() { if (!st) return; var s = st; st = null; if (s.nx == null) return; ['x', 'y'].forEach(function (k) { var v = k === 'x' ? s.nx : s.ny, rg = box.querySelector('[data-pr="' + k + '"]'); if (rg) { rg.value = v; box.querySelector('[data-po="' + k + '"]').textContent = v + '%'; } }); store({ x: s.nx, y: s.ny }); }
      ph.addEventListener('pointerup', end); ph.addEventListener('pointercancel', end);
      ph.addEventListener('wheel', function (e) { e.preventDefault(); var rg = box.querySelector('[data-pr="z"]'); var v = Math.max(30, Math.min(300, Number(rg.value) + (e.deltaY < 0 ? 5 : -5))); rg.value = v; box.querySelector('[data-po="z"]').textContent = v + '%'; store({ z: v }); }, { passive: false });
    }
    bindDrag();
  }
  /* ---------- Редактор награды: «Имя на плакате» прямо под выбором персонажа ---------- */
  function rewardNameBlock(f) {
    var holder = f.querySelector('.wiki-editor-field[data-editor-field="character_id"]');
    var old = f.querySelector('.wk-rw-name');
    if (!holder) { if (old) old.remove(); return; }
    var cid = formVal(f, 'character_id');
    var c = cid ? arr('characters').find(function (x) { return String(x.id) === cid; }) : null;
    var cr = c ? raw(c) : null;
    var cur = c ? String(pcfg().names[String(c.id)] || '') : '';
    var ph = c ? String((c.name || (cr && cr.name)) || '') : '';
    var sig = [cid, cur, ph].join('|');
    if (old) {
      var oi = old.querySelector('input');
      if (old.getAttribute('data-sig') === sig || (oi && document.activeElement === oi)) return;
    }
    var box = document.createElement('div'); box.className = 'wiki-editor-field wk-rw-name'; box.setAttribute('data-sig', sig);
    box.style.cssText = 'flex:1 1 100%;border:1px solid rgba(255,196,77,.45);border-radius:12px;padding:10px 12px;background:rgba(255,196,77,.07)';
    box.innerHTML = '<div class="wiki-editor-field-topline"><label>🏷 Имя на плакате WANTED</label><span class="wk-edp-saved" style="margin-left:8px;opacity:.8"></span></div>'
      + '<input type="text" maxlength="40" ' + (c ? '' : 'disabled ') + 'placeholder="' + esc(ph || 'Сначала выбери персонажа') + '" value="' + esc(cur) + '" style="width:100%">'
      + '<small class="wiki-editor-hint" style="display:block;margin-top:4px;opacity:.85">' + (c ? 'Общее для всех плакатов персонажа «' + esc(ph) + '». Оставь пустым — на плакате будет имя персонажа.' : 'Выбери персонажа в поле выше.') + '</small>';
    if (old) old.replaceWith(box); else holder.parentNode.insertBefore(box, holder.nextSibling);
    var inp = box.querySelector('input');
    if (c) inp.addEventListener('input', function () {
      clearTimeout(inp.t);
      inp.t = setTimeout(function () {
        saveName({ id: formVal(f, 'id') }, c, String(inp.value || '').trim());
        var sv = box.querySelector('.wk-edp-saved'); if (sv) { sv.textContent = '✓ Сохранено'; clearTimeout(sv.t); sv.t = setTimeout(function () { sv.textContent = ''; }, 1400); }
        box.setAttribute('data-sig', [cid, String(inp.value || '').trim(), ph].join('|'));
        try { afterPosterChange(); } catch (e) {}
      }, 300);
    });
  }
  document.addEventListener('change', function (e) {
    var t = e.target; if (!t || !t.getAttribute || t.getAttribute('data-field') !== 'character_id') return;
    var f = document.getElementById('wikiEditorForm'); if (f) { try { rewardNameBlock(f); } catch (er) {} }
  }, true);
  document.addEventListener('input', function (e) {
    var t = e.target; if (!t || !t.matches || !t.matches('#wikiEditorForm [data-field="person_link"], #wikiEditorForm [data-field="poster_link"], #wikiEditorForm [data-field="person2_link"], #wikiEditorForm [data-field="name"], #wikiEditorForm [data-field="person2_from_chapter"]')) return;
    clearTimeout(charPosterBlock.t); charPosterBlock.t = setTimeout(function () { var f = document.getElementById('wikiEditorForm'); if (f) charPosterBlock(f); }, 300);
  }, true);
  document.addEventListener('input', function (e) {
    var t = e.target; if (!t || !t.closest || !t.closest('#wikiEditorForm')) return;
    if (t.tagName === 'TEXTAREA') growArea(t); else if (t.tagName === 'INPUT') fitInput(t);
  }, true);


  /* Навигация «← / →» — сверху, в одной строке с хлебными крошками */
  (function () {
    var T = ['character', 'story', 'fruit', 'useful'];
    var css = '';
    T.forEach(function (t) {
      var p = 'body #' + t + 'Article#' + t + 'Article#' + t + 'Article#' + t + 'Article ';
      css += p + '.wk-crumb-row{display:flex!important;align-items:center!important;justify-content:space-between!important;gap:12px!important;margin:0 0 8px!important;flex-wrap:wrap!important}'
        + p + '.wk-crumb-row .article-breadcrumbs{margin:0!important;padding:0!important;flex:1 1 auto!important;min-width:0!important}'
        + p + '.wk-crumb-row .article-nav{margin:0!important;padding:0!important;border:0!important;background:none!important;flex:0 0 auto!important;box-shadow:none!important}'
        + p + '.wk-crumb-row .article-nav-title{display:none!important}'
        + p + '.wk-crumb-row .article-nav-buttons{display:flex!important;gap:6px!important;max-width:none!important;margin:0!important;grid-template-columns:none!important}'
        + p + '.wk-crumb-row .article-nav-prev,' + p + '.wk-crumb-row .article-nav-next{display:inline-flex!important;flex-direction:row!important;align-items:center!important;gap:6px!important;padding:4px 11px!important;min-height:0!important;height:auto!important;max-width:none!important;flex:0 0 auto!important;border-radius:9px!important;grid-column:auto!important;text-align:left!important;transform:none!important}'
        + p + '.wk-crumb-row .article-nav-next{flex-direction:row-reverse!important}'
        + p + '.wk-crumb-row .article-nav-prev small,' + p + '.wk-crumb-row .article-nav-next small{font-size:13px!important;margin:0!important}'
        + p + '.wk-crumb-row .article-nav-prev span,' + p + '.wk-crumb-row .article-nav-next span{font-size:13px!important;white-space:nowrap!important;max-width:220px!important;overflow:hidden!important;text-overflow:ellipsis!important}';
    });
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    function arrows(nav) {
      nav.querySelectorAll('.article-nav-prev small').forEach(function (e) { if (e.textContent !== '←') e.textContent = '←'; });
      nav.querySelectorAll('.article-nav-next small').forEach(function (e) { if (e.textContent !== '→') e.textContent = '→'; });
    }
    function move() {
      T.forEach(function (t) {
        var nav = document.getElementById(t + 'ArticleNav'), bc = document.getElementById(t + 'ArticleBreadcrumbs');
        if (!nav || !bc || !bc.parentNode) return;
        var row = bc.parentNode.classList && bc.parentNode.classList.contains('wk-crumb-row') ? bc.parentNode : null;
        if (!row) { row = document.createElement('div'); row.className = 'wk-crumb-row'; bc.parentNode.insertBefore(row, bc); row.appendChild(bc); }
        if (nav.parentNode !== row) row.appendChild(nav);
        if (!nav.__wkArr) { nav.__wkArr = 1; new MutationObserver(function () { arrows(nav); }).observe(nav, { childList: true, subtree: true }); }
        arrows(nav);
      });
    }
    move(); document.addEventListener('DOMContentLoaded', move); window.addEventListener('load', move);
  })();

  /* =========================================================
     6. ПЛАВНОЕ ПОЯВЛЕНИЕ КАРТОЧЕК ПРИ СМЕНЕ ВКЛАДКИ
     ========================================================= */
  var CARD_SEL = '.catalog-item-shell, .character-item, .reward-poster-card, .wk-sc-hero, .wk-sc-grid > *, .wk-shelf-row > *, .stat, .story-item, .wk-cab-ov > *, .cabin-tab-panel > *';
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var appearToken = 0;
  function appear(token, seen, startIdx) {
    if (token !== appearToken) return startIdx;
    var sec = document.querySelector('section.section.active') || document.querySelector('main'); if (!sec) return startIdx;
    var vh = window.innerHeight + 200, idx = startIdx;
    sec.querySelectorAll(CARD_SEL).forEach(function (el) {
      if (seen.has(el) || idx - startIdx > 60) return;
      var p = el.parentElement, nested = false;
      while (p && p !== sec) { if (seen.has(p)) { nested = true; break; } p = p.parentElement; }
      seen.add(el); if (nested) return;
      var r = el.getBoundingClientRect(); if (!r.width || r.top > vh || r.bottom < -50) return;
      try { el.animate([{ opacity: 0, translate: '0 14px' }, { opacity: 1, translate: '0 0' }], { duration: 420, delay: Math.min(idx, 24) * 28, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' }); } catch (e) {}
      idx++;
    });
    return idx;
  }
  function onTab() {
    if (reduce || !Element.prototype.animate) return;
    var token = ++appearToken, seen = new WeakSet(), n = 0;
    requestAnimationFrame(function () { n = appear(token, seen, 0); setTimeout(function () { n = appear(token, seen, n); }, 140); setTimeout(function () { appear(token, seen, n); }, 380); });
  }
  var lastTab = document.body.getAttribute('data-active-tab');
  new MutationObserver(function () { var t = document.body.getAttribute('data-active-tab'); if (t !== lastTab) { lastTab = t; onTab(); } }).observe(document.body, { attributes: true, attributeFilter: ['data-active-tab'] });

  /* ---------- Кнопка сортировки: подсветка, когда выбрана не «по умолчанию» ---------- */
  function sortState() {
    document.querySelectorAll('.wk-sortbox select').forEach(function (s) {
      var box = s.closest('.wk-sortbox'), def = s.options[0] ? s.options[0].value : '';
      box.classList.toggle('is-set', s.value !== def);
      if (!s.__wkSort) { s.__wkSort = true; s.addEventListener('change', sortState); }
    });
  }

  /* =========================================================
     7. КАЮТА: «ИСТОРИЯ» И «ИЗБРАННОЕ» КАРТОЧКАМИ ИЗ САМИХ ВКЛАДОК
     Карточка рисуется тем же кодом, что и на её вкладке (персонажи, сюжет, плоды, полезное),
     а стили вкладки повторяются для этих карточек — поэтому совпадают кадр, шрифт, рамка и эффекты.
     ========================================================= */
  var MIR_IDS = ['charactersSection', 'characterList', 'storySection', 'storyList', 'fruitsSection', 'fruitsList', 'usefulSection', 'usefulList'];
  var MIR_RE = new RegExp('#(' + MIR_IDS.join('|') + ')(?![\\w-])', 'g');
  var mirBuilt = false;
  function buildMirrorCSS() {
    if (mirBuilt) return; mirBuilt = true;
    var out = [];
    function rule(r) {
      if (r.type === 1) {
        var sel = r.selectorText || ''; if (!MIR_RE.test(sel)) return ''; MIR_RE.lastIndex = 0;
        var parts = [], depth = 0, cur = '';
        for (var i = 0; i < sel.length; i++) { var ch = sel[i]; if (ch === '(') depth++; else if (ch === ')') depth--; if (ch === ',' && depth === 0) { parts.push(cur); cur = ''; } else cur += ch; }
        parts.push(cur);
        var keep = parts.filter(function (p) { MIR_RE.lastIndex = 0; return MIR_RE.test(p); }).map(function (p) { MIR_RE.lastIndex = 0; return p.replace(MIR_RE, ':is(#wkMirNone,[data-mir="$1"])'); });
        MIR_RE.lastIndex = 0;
        if (!keep.length) return '';
        return keep.join(',') + '{' + r.style.cssText + '}';
      }
      if (r.cssRules) {
        var inner = ''; for (var k = 0; k < r.cssRules.length; k++) inner += rule(r.cssRules[k]);
        if (!inner) return '';
        if (r.type === 4) return '@media ' + r.media.mediaText + '{' + inner + '}';
        if (r.type === 12) return '@supports ' + r.conditionText + '{' + inner + '}';
        if (typeof CSSLayerBlockRule !== 'undefined' && r instanceof CSSLayerBlockRule) return r.name ? '@layer ' + r.name + '{' + inner + '}' : inner;
        if (typeof CSSContainerRule !== 'undefined' && r instanceof CSSContainerRule) return '@container ' + r.conditionText + '{' + inner + '}';
        return '';
      }
      return '';
    }
    for (var s = 0; s < document.styleSheets.length; s++) {
      var sh = document.styleSheets[s]; if (sh.ownerNode && sh.ownerNode.id === 'wk-mir-css') continue;
      var rs; try { rs = sh.cssRules; } catch (e) { continue; }
      for (var j = 0; j < rs.length; j++) { var t = rule(rs[j]); if (t) out.push(t); }
    }
    var st = document.createElement('style'); st.id = 'wk-mir-css'; st.textContent = out.join('\n'); document.head.appendChild(st);
  }

  // Рисуем карточки настоящими функциями вкладок в «песочнице»: на время отрисовки
  // контейнер списка подменяется отдельным блоком, а режим, страница и размер страницы — нужными.
  function getv(n) { try { return window.eval(n); } catch (e) { return undefined; } }
  function setv(n, v) { try { window['__wkTmpV'] = v; window.eval(n + ' = window.__wkTmpV'); } catch (e) {} }
  var TYPES = {
    character: { sec: 'charactersSection', list: 'characterList', pag: 'characterPagination', page: 'characterCurrentPage', mode: 'characterDisplayMode', size: 'getCharacterDisplayPageSize', grid: 'character-display-grid', map: 'characterMap', label: 'Персонажи',
      run: function (items) { window.renderCharacterList(items); } },
    story: { sec: 'storySection', list: 'storyList', pag: 'storyPagination', page: null, mode: 'storyCatalogViewMode', size: null, grid: 'story-display-grid', label: 'Сюжет',
      run: function (items) { var dm = getv('storyDisplayMode'); setv('storyDisplayMode', 'arcs'); try { window.renderStoryList(items); } finally { setv('storyDisplayMode', dm); } } },
    fruit: { sec: 'fruitsSection', list: 'fruitsList', pag: 'fruitPagination', page: 'fruitCurrentPage', mode: 'fruitDisplayMode', size: 'getFruitDisplayPageSize', grid: 'fruit-display-grid', map: 'fruitMap', label: 'Плоды',
      run: function (items) { window.renderFruitList(items); } },
    useful: { sec: 'usefulSection', list: 'usefulList', pag: 'usefulPagination', page: 'usefulCurrentPage', mode: 'usefulDisplayMode', size: 'getUsefulDisplayPageSize', grid: 'useful-display-grid', map: 'usefulArticleMap', label: 'Полезное',
      run: function (items) { var o = window.getFilteredUsefulArticles; window.getFilteredUsefulArticles = function () { return items; }; try { window.renderUsefulList(); } finally { window.getFilteredUsefulArticles = o; } } }
  };
  function recOf(type, id) {
    var c = TYPES[type]; if (!c) return null;
    if (c.map) { var m = getv(c.map); if (m && m[id]) return m[id]; }
    if (type === 'story') return arr('storyArcs').find(function (a) { return String(a.id) === String(id); }) || null;
    return null;
  }
  function keyOfShell(sh, type) {
    var f = sh.querySelector('[data-favorite-id]'); if (f) return f.getAttribute('data-favorite-id');
    var it = sh.querySelector('.character-item') || sh, m;
    var oc = it.getAttribute('onclick') || '';
    if ((m = oc.match(/openCharacterArticle\('([^']+)'/))) return m[1];
    var d = it.getAttribute('data-story-arc-id') || it.getAttribute('data-fruit-id') || it.getAttribute('data-useful-id') || '';
    try { return decodeURIComponent(d); } catch (e) { return d; }
  }
  function renderVia(type, items) {
    var c = TYPES[type], box = document.createElement('div'), dummy = document.createElement('div'), gid = document.getElementById;
    box.id = c.list; box.className = 'character-list ' + c.grid;
    var saved = { page: c.page ? getv(c.page) : null, mode: getv(c.mode) }, oSize = c.size ? window[c.size] : null, oCtl = window.renderUsefulTypeControls;
    document.getElementById = function (id) { if (id === c.list) return box; if (id === c.pag) return dummy; return gid.call(document, id); };
    try {
      if (c.page) setv(c.page, 1); setv(c.mode, 'grid'); if (c.size) window[c.size] = function () { return 999; };
      if (type === 'useful') window.renderUsefulTypeControls = function () {};
      c.run(items);
    } catch (e) { console.warn('v22 cabin render', type, e); }
    finally {
      document.getElementById = gid; if (c.page) setv(c.page, saved.page); setv(c.mode, saved.mode); if (c.size) window[c.size] = oSize;
      if (type === 'useful') window.renderUsefulTypeControls = oCtl;
    }
    return box;
  }
  function wrapFor(type, inner, contents) {
    var c = TYPES[type], live = document.getElementById(c.list), size = (live && live.getAttribute('data-wk-size')) || 'm';
    var dc = contents ? ' style="display:contents!important"' : ' style="display:block!important;padding:0!important;margin:0!important;max-width:none!important;min-height:0!important;background:none!important;border:0!important;box-shadow:none!important;animation:none!important"';
    if (type === 'story') inner = '<div class="story-saga-group is-open" style="display:contents!important"><div class="story-saga-arcs" style="display:contents!important">' + inner + '</div></div>';
    var ls = contents ? ' style="display:contents!important"' : ' style="display:grid!important;grid-template-columns:repeat(auto-fill,minmax(180px,1fr))!important;gap:14px!important;padding:0!important;margin:0!important;max-width:none!important"';
    return '<div class="section active wk-mir-sec" data-mir="' + c.sec + '"' + dc + '><div class="character-list ' + c.grid + ' wk-mir-list" data-mir="' + c.list + '" data-wk-size="' + esc(size) + '"' + ls + '>' + inner + '</div></div>';
  }
  // Готовые карточки ненадолго кладутся в скрытую копию вкладки в конце страницы: так их
  // оформляют те же модули, что и на самой вкладке (фото арок, обложки, кадры, эффекты).
  // Потом копии карточек переносятся в Каюту, а скрытая копия удаляется.
  function shellsAsync(keys, cb) {
    var byType = {}, host = document.createElement('div');
    host.className = 'wk-mir-sandbox'; host.setAttribute('aria-hidden', 'true'); host.setAttribute('inert', '');
    host.style.cssText = 'position:absolute!important;left:-40000px!important;top:0!important;width:1400px!important;pointer-events:none!important;contain:layout style';
    keys.forEach(function (k) { (byType[k.type] = byType[k.type] || []).push(k); });
    Object.keys(byType).forEach(function (t) {
      if (!TYPES[t]) return;
      var items = []; byType[t].forEach(function (k) { var r = recOf(t, k.id); if (r) items.push(r); });
      if (!items.length) return;
      var box = renderVia(t, items), c = TYPES[t];
      if (t === 'story') {
        var g = document.createElement('div'); g.className = 'story-saga-group is-open'; var a = document.createElement('div'); a.className = 'story-saga-arcs'; g.appendChild(a);
        box.querySelectorAll('.catalog-item-shell').forEach(function (sh) {
          sh.classList.add('story-arc-child'); a.appendChild(sh);
          // во вкладке арка подписана без «Арка:», а счётчики оформлены плашками
          var tt = sh.querySelector('.card-title'); if (tt) tt.textContent = tt.textContent.replace(/^\s*Арка\s*:\s*/i, '').trim();
          var ci = sh.querySelector('.character-item'); if (ci) ci.classList.add('ch-row');
          sh.querySelectorAll('.story-count-badge').forEach(function (bd) { bd.classList.add('ch-badge'); });
          // фото арки — как у карточки на вкладке «Сюжет»
          var it = sh.querySelector('.character-item[data-story-arc-id]'), arc = it && recOf('story', it.getAttribute('data-story-arc-id')), url = arc ? goodUrl(arc.image) : '';
          if (it && url && !it.querySelector(':scope > .story-card-thumb')) {
            var x = Math.max(0, Math.min(100, Number(arc.image_position_x) || 50)), y = Math.max(0, Math.min(100, Number(arc.image_position) || 50)), z = Math.max(100, Math.min(250, Number(arc.image_zoom) || 100));
            it.classList.add('has-story-image');
            it.insertAdjacentHTML('afterbegin', '<div class="story-card-thumb" aria-hidden="true"><img loading="lazy" decoding="async" alt="" src="' + esc(url) + '" style="object-position:' + x + '% ' + y + '%;transform:scale(' + (z / 100) + ');transform-origin:' + x + '% ' + y + '%"></div>');
          }
        });
        box.innerHTML = ''; box.appendChild(g);
      }
      var live = document.getElementById(c.list); box.setAttribute('data-wk-size', (live && live.getAttribute('data-wk-size')) || 'm');
      var sec = document.createElement('section'); sec.id = c.sec; sec.className = 'section active'; sec.appendChild(box); host.appendChild(sec);
    });
    document.body.appendChild(host);
    setTimeout(function () {
      var res = {};
      host.querySelectorAll('section.section').forEach(function (sec) {
        var t = Object.keys(TYPES).find(function (x) { return TYPES[x].sec === sec.id; });
        sec.querySelectorAll('.catalog-item-shell').forEach(function (sh) { var k = keyOfShell(sh, t); if (k && !res[t + ':' + k]) res[t + ':' + k] = sh.cloneNode(true); });
      });
      host.remove(); cb(res);
    }, 550);
  }
  function collect(listEl) {
    var seen = {}, keys = [];
    listEl.querySelectorAll('[data-favorite-type][data-favorite-id]').forEach(function (b) {
      var type = b.getAttribute('data-favorite-type'), id = b.getAttribute('data-favorite-id'), k = type + ':' + id; if (seen[k]) return; seen[k] = 1;
      var card = b.closest('.character-item, .catalog-item-shell, .cabin-media-card') || b.parentNode;
      var time = card && card.querySelector('.recent-visit-time, .cabin-card-time, [class*="visit-time"], [class*="-ago"], .wk-recent-time');
      keys.push({ type: type, id: id, card: card, time: time ? time.textContent.trim() : '' });
    });
    return keys;
  }
  function cabRender(listId, mode) {
    var src = document.getElementById(listId); if (!src) return;
    var pane = src.parentNode, out = document.getElementById(listId + 'Mir');
    var keys = collect(src);
    var sig = keys.map(function (k) { return k.type + ':' + k.id + '@' + k.time; }).join('|') + '#' + Object.keys(TYPES).map(function (t) { var l = document.getElementById(TYPES[t].list); return l ? l.getAttribute('data-wk-size') : ''; }).join(',');
    if (!keys.length) { if (out) out.remove(); src.classList.remove('wk-mir-hidden'); src.style.removeProperty('display'); return; }
    if (out && (out.getAttribute('data-sig') === sig || out.getAttribute('data-pending') === sig)) return;
    buildMirrorCSS();
    if (!out) { out = document.createElement('div'); out.id = listId + 'Mir'; out.className = 'wk-cab-mir wk-cab-mir-' + mode; src.parentNode.insertBefore(out, src.nextSibling); }
    out.setAttribute('data-pending', sig);
    shellsAsync(keys, function (shells) { if (out.getAttribute('data-pending') !== sig) return; out.removeAttribute('data-pending'); cabPaint(src, out, keys, shells, mode, sig); });
  }
  function cabPaint(src, out, keys, shells, mode, sig) {
    out.setAttribute('data-sig', sig);
    var html = '';
    function card(k) {
      var sh = shells[k.type + ':' + k.id];
      if (!sh) return k.card ? '<div class="wk-cab-raw">' + k.card.outerHTML + '</div>' : '';
      var badge = k.time ? '<span class="wk-cab-time">' + esc(k.time) + '</span>' : '';
      if (badge) sh.insertAdjacentHTML('beforeend', badge);
      return sh.outerHTML;
    }
    if (mode === 'fav') {
      var groups = [], gi = {};
      keys.forEach(function (k) { if (gi[k.type] == null) { gi[k.type] = groups.length; groups.push({ type: k.type, list: [] }); } groups[gi[k.type]].list.push(k); });
      groups.forEach(function (g) {
        var label = (TYPES[g.type] && TYPES[g.type].label) || g.type;
        var inner = g.list.map(card).join('');
        html += '<section class="wk-cab-group"><h3>' + esc(label) + ' <span>' + g.list.length + '</span></h3>' + (TYPES[g.type] ? wrapFor(g.type, inner, false) : '<div class="wk-cab-rawgrid">' + inner + '</div>') + '</section>';
      });
    } else {
      html = '<div class="wk-cab-grid">' + keys.map(function (k) { var h = card(k); return TYPES[k.type] && shells[k.type + ':' + k.id] ? wrapFor(k.type, h, true) : h; }).join('') + '</div>';
    }
    out.innerHTML = html;
    src.classList.add('wk-mir-hidden'); src.style.setProperty('display', 'none', 'important');
  }
  var cabPend = 0;
  // Каюта строится только когда видна: пока открыта другая вкладка, перерисовка зря грузит телефон.
  var cabDirty = false;
  function cabVisible() { var fs = document.getElementById('favoritesSection'); return !fs || fs.offsetParent !== null; }
  function cabRun() { cabPend = 0; if (!cabVisible()) { cabDirty = true; return; } cabDirty = false; try { cabRender('favoritesList', 'fav'); cabRender('recentVisitsList', 'hist'); } catch (e) { console.warn('v22 cabin', e); } }
  new MutationObserver(function () { if (cabDirty && cabVisible()) cabSchedule(); }).observe(document.body, { attributes: true, attributeFilter: ['data-active-tab'] });
  document.addEventListener('click', function () { if (cabDirty) setTimeout(function () { if (cabDirty && cabVisible()) cabSchedule(); }, 80); }, true);
  window.__wkCabRefresh = function () { cabRender('favoritesList', 'fav'); cabRender('recentVisitsList', 'hist'); };
  function cabSchedule() { if (!cabPend) cabPend = setTimeout(cabRun, 60); }
  function cabWatch() {
    var fs = document.getElementById('favoritesSection');
    if (fs && !fs.__wkMir) {
      fs.__wkMir = true;
      new MutationObserver(function (ms) {
        for (var i = 0; i < ms.length; i++) { var t = ms[i].target; if (t.nodeType !== 1 || !t.closest('.wk-cab-mir')) { cabSchedule(); return; } }
      }).observe(fs, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['hidden'] });
    }
    ['characterList', 'storyList', 'fruitsList', 'usefulList'].forEach(function (id) { var el = document.getElementById(id); if (el && !el.__wkMirSz) { el.__wkMirSz = true; new MutationObserver(cabSchedule).observe(el, { attributes: true, attributeFilter: ['data-wk-size'] }); } });
  }

  /* =========================================================
     8. РЕДИЗАЙН РЕДАКТОРА: цвет разделов, сворачиваемые превью, подсказки во всплывающих подписях
     ========================================================= */
  var SEC_COLORS = ['#e3b341', '#5aa9e6', '#34d399', '#a78bfa', '#f472b6', '#fb923c', '#22d3ee', '#a3e635', '#f87171', '#c4b5fd'];
  var SEC_FIXED = { 'Основная информация': '#e3b341', 'Таймскип': '#22d3ee', 'Плоды': '#5aa9e6', 'Биография по аркам': '#5aa9e6', 'Биография: филлеры': '#94a3b8', 'Биография: фильмы': '#94a3b8', 'Биография: обложки': '#94a3b8', 'Описание': '#5aa9e6', 'Корабль и команда': '#34d399', 'Дополнительные фото': '#a78bfa', 'Связанные статьи': '#f472b6', 'Оформление': '#fb923c', 'Дьявольский плод': '#f87171', 'Категория': '#a3e635' };
  function hashStr(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; }
  var FOLD_KEY = 'wkRdFoldV1';
  function folds() { try { return JSON.parse(localStorage.getItem(FOLD_KEY) || '{}') || {}; } catch (e) { return {}; } }
  function setFold(k, v) { var f = folds(); f[k] = v; try { localStorage.setItem(FOLD_KEY, JSON.stringify(f)); } catch (e) {} }
  function foldable(block, head, key, defFolded, sum) {
    if (!block || !head || block.__wkRdFold) return; block.__wkRdFold = true;
    head.classList.add('wk-rd-fold-head');
    if (sum && !head.querySelector('.wk-rd-fold-sum')) { var s = document.createElement('span'); s.className = 'wk-rd-fold-sum'; s.textContent = sum; head.appendChild(s); }
    var st = folds()[key]; block.classList.toggle('wk-rd-folded', st == null ? defFolded : !!st);
    head.addEventListener('click', function (e) { if (e.target.closest('button, a, input, select')) return; var on = !block.classList.contains('wk-rd-folded'); block.classList.toggle('wk-rd-folded', on); setFold(key, on); });
  }
  function redesignPass() {
    var ov = document.getElementById('wikiEditorOverlay'); if (!ov) return;
    if (!ov.classList.contains('wk-rd')) ov.classList.add('wk-rd');
    var form = document.getElementById('wikiEditorForm'); if (!form) return;
    form.querySelectorAll('.wiki-editor-section').forEach(function (sec) {
      var h = sec.querySelector('.wiki-editor-section-heading h4, .wiki-editor-section-heading'); var t = h ? h.textContent.trim() : '';
      var c = SEC_FIXED[t] || SEC_COLORS[hashStr(t) % SEC_COLORS.length];
      if (sec.style.getPropertyValue('--sec') !== c) sec.style.setProperty('--sec', c);
    });
    // пояснения переключателей — во всплывающую подпись
    form.querySelectorAll('.wk-view-bar button').forEach(function (b) { var s = b.querySelector('small'); if (s && !b.title) b.title = s.textContent.trim(); });
    var tabs = form.querySelector('.wk-ed-tabs'); if (tabs) { var sm = tabs.querySelector(':scope > small'); if (sm && !tabs.title) tabs.title = sm.textContent.trim(); }
    var nav = form.querySelector('.wk-ed-nav'); if (nav) { var pos = nav.querySelector('.pos'); if (pos && !pos.title) pos.title = 'Ctrl+S — сохранить · Alt+↑/↓ — соседняя статья · Ctrl+K — поиск · Esc — закрыть'; }
    // высота липкой шапки — чтобы переключатели прилипали прямо под ней
    var title = form.querySelector(':scope > .wiki-editor-form-title'), left = title && title.querySelector(':scope > div:first-child');
    if (left) { var hh = Math.round(left.getBoundingClientRect().height); if (hh && form.__wkRdTop !== hh) { form.__wkRdTop = hh; form.style.setProperty('--rd-top', hh + 'px'); } }
    // «Подсказки» — к остальным действиям во второй строке
    var acts = title && title.querySelector('.wiki-editor-form-title-actions'), hb = title && title.querySelector(':scope > .wk-hints-tg');
    if (acts && hb) acts.insertBefore(hb, acts.firstChild);
    // Сетка «Оформления» и строка действий задаются прямо на элементах: старые правила сильнее любых таблиц стилей.
    function imp(el, props) { if (!el) return; Object.keys(props).forEach(function (k) { if (el.style.getPropertyValue(k) !== props[k] || el.style.getPropertyPriority(k) !== 'important') el.style.setProperty(k, props[k], 'important'); }); }
    var lk = form.querySelector('.wk-look-sec .wiki-editor-fields');
    if (lk) {
      var wide = (form.clientWidth || 0) > 1180;
      imp(lk, { 'grid-template-columns': wide ? 'minmax(0,1fr) 372px' : 'minmax(0,1fr)', 'grid-template-rows': 'none', 'grid-auto-flow': 'row dense', 'gap': '10px' });
      [].forEach.call(lk.children, function (ch) {
        if (ch.classList.contains('wk-lk-stage')) imp(ch, { 'grid-column': '1 / -1', 'grid-row': 'auto' });
        else if (ch.getAttribute('data-editor-field') === 'card_fx') imp(ch, { 'grid-column': '1', 'grid-row': wide ? 'span 12' : 'auto' });
        else imp(ch, { 'grid-column': wide ? '2' : '1', 'grid-row': 'auto' });
      });
    }
    var narrow = (form.clientWidth || 0) <= 900;
    if (left) imp(left, { 'height': 'auto', 'max-height': 'none' });
    if (acts) imp(acts, { 'flex-direction': 'row', 'flex-wrap': 'wrap', 'justify-content': narrow ? 'flex-start' : 'flex-end', 'align-items': 'center', 'gap': '5px', 'position': narrow ? 'static' : 'sticky', 'inset': 'auto', 'transform': 'none', 'width': 'auto' });
    // крупные превью сворачиваются (по умолчанию свёрнуты, состояние запоминается)
    var sizes = form.querySelector('.wk-crop-sizes'); if (sizes) foldable(sizes, sizes.querySelector('.wk-cs-head'), 'sizes', true);
    var poster = form.querySelector('.wk-ed-poster'); if (poster) { foldable(poster, poster.querySelector('.wiki-editor-field-topline'), 'poster', true, 'кадр фото на постере WANTED'); }
  }

  /* =========================================================
     9. ИКОНКИ ВМЕСТО ЭМОДЗИ В РЕДАКТОРЕ И ЗНАЧОК БЕЛЛИ ВМЕСТО «฿»
     ========================================================= */
  var IP = {
    pencil: '<path d="M16.5 3.5a2.6 2.6 0 0 1 3.7 3.7L7.5 19.9 3 21l1.1-4.5z"/>',
    flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
    image: '<rect x="3.5" y="3.5" width="17" height="17" rx="2.5"/><circle cx="9" cy="9" r="1.8"/><path d="m20.5 15-5-5L5 20.5"/>',
    save: '<path d="M5 3.5h11l3.5 3.5v13.5h-15z"/><path d="M8 3.5v5h7v-5M8 20.5v-6h8v6"/>',
    arrows: '<path d="M4 12h16M8 8l-4 4 4 4M16 8l4 4-4 4"/>',
    updown: '<path d="M12 3v18M8 7l4-4 4 4M8 17l4 4 4-4"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
    book: '<path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2z"/><path d="M22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z"/>',
    coins: '<circle cx="9" cy="9" r="6"/><path d="M18.1 10.4A6 6 0 1 1 10.4 18.1"/><path d="M9 6.5v5M7 8h3.5a1 1 0 0 1 0 2H7"/>',
    fruit: '<path d="M12 7.5c-2.2-1.8-6.3-1.3-7.3 2.2-1 3.7.4 8 3.3 9.8 1.5.9 2.6.5 4 0 1.4.5 2.5.9 4 0 2.9-1.8 4.3-6.1 3.3-9.8-1-3.5-5.1-4-7.3-2.2z"/><path d="M12 7.5c0-2.2 1.2-4 3.5-4.5"/>',
    bulb: '<path d="M9 18h6M10 21.5h4"/><path d="M12 2.5a6.5 6.5 0 0 0-3.8 11.8c.5.4.8 1.1.8 1.7V16h6c0-.6.3-1.3.8-1.7A6.5 6.5 0 0 0 12 2.5z"/>',
    lock: '<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>',
    eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    alert: '<path d="M12 3.5 2.5 20h19z"/><path d="M12 10v4.5M12 17.2h.01"/>',
    film: '<rect x="3" y="3.5" width="18" height="17" rx="2.5"/><path d="M7 3.5v17M17 3.5v17M3 9h4M17 9h4M3 15h4M17 15h4"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.6 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1.1.8-1.1 1.5v.4"/><path d="M12 17h.01"/>',
    broom: '<path d="M15 3 10.5 10.5"/><path d="M8 10l5.5 3-1 2.6C11.7 17.8 9.6 20.5 7 20.5H4c.3-2.6 1.2-5.6 2.7-7.8z"/><path d="M8 20.3c.8-1.2 1.5-2.7 1.9-4.2"/>',
    sparkles: '<path d="M11 3.5l1.6 4.4L17 9.5l-4.4 1.6L11 15.5l-1.6-4.4L5 9.5l4.4-1.6z"/><path d="M18.5 14.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z"/>',
    clipboard: '<rect x="5" y="4.5" width="14" height="16.5" rx="2"/><path d="M9 4.5V3h6v1.5M9 10h6M9 14h6"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    compass: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
    scissors: '<circle cx="6" cy="6.5" r="2.6"/><circle cx="6" cy="17.5" r="2.6"/><path d="M8.2 8 20 18M8.2 16 20 6"/>',
    folder: '<path d="M3 6.5a2 2 0 0 1 2-2h4l2 2.5h8a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    network: '<circle cx="6" cy="7" r="2.2"/><circle cx="18" cy="6" r="2.2"/><circle cx="12" cy="13" r="2.6"/><circle cx="6" cy="19" r="2"/><circle cx="18.5" cy="18" r="2"/><path d="M7.8 8.3 10 11.3M16.3 7.4 13.9 11.2M10.3 14.8 7.4 17.6M14.2 14.6l2.8 2.2"/>',
    rainbow: '<path d="M3 17a9 9 0 0 1 18 0"/><path d="M6.5 17a5.5 5.5 0 0 1 11 0"/><path d="M10 17a2 2 0 0 1 4 0"/>',
    sliders: '<path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="18" r="2"/>',
    left: '<path d="m15 5-7 7 7 7"/>',
    right: '<path d="m9 5 7 7-7 7"/>',
    burst: '<path d="M12 2.5l1.8 5 4.7-2.3-2.3 4.7 5 1.8-5 1.8 2.3 4.7-4.7-2.3-1.8 5-1.8-5-4.7 2.3 2.3-4.7-5-1.8 5-1.8-2.3-4.7 4.7 2.3z"/>',
    bolt: '<path d="M13 2.5 4.5 13.5H11l-1 8 8.5-11H12z"/>',
    crosshair: '<circle cx="12" cy="12" r="7.5"/><path d="M12 2.5v5M12 16.5v5M2.5 12h5M16.5 12h5"/>',
    spiral: '<path d="M12 12a1.5 1.5 0 1 1 1.5 1.5 3 3 0 0 1-3-3 4.5 4.5 0 0 1 4.5-4.5 6 6 0 0 1 6 6 7.5 7.5 0 0 1-7.5 7.5A9 9 0 0 1 4.5 10.5"/>',
    pulse: '<path d="M2.5 12h4l2.5-6 4 12 2.5-6h6"/>',
    ghost: '<path d="M5 20.5V10a7 7 0 0 1 14 0v10.5l-2.3-1.8-2.3 1.8-2.4-1.8-2.4 1.8-2.3-1.8z"/><path d="M9.5 10.5h.01M14.5 10.5h.01"/>',
    flower: '<circle cx="12" cy="12" r="2.5"/><path d="M12 9.5C10 6 10.5 3 12 3s2 3 0 6.5M14.5 12c3.5-2 6.5-1.5 6.5 0s-3 2-6.5 0M12 14.5c2 3.5 1.5 6.5 0 6.5s-2-3 0-6.5M9.5 12C6 14 3 13.5 3 12s3-2 6.5 0"/>',
    moon: '<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z"/>',
    paw: '<circle cx="7" cy="9" r="1.8"/><circle cx="11" cy="6" r="1.8"/><circle cx="15.5" cy="7" r="1.8"/><circle cx="18" cy="11" r="1.8"/><path d="M8 16.5c0-2.5 2-5 4.5-5s4.5 2.5 4.5 5c0 1.8-1.5 3-3 3-.7 0-1-.4-1.5-.4s-.8.4-1.5.4c-1.5 0-3-1.2-3-3z"/>',
    swords: '<path d="M4 4l11 11M4 4h3.5l9 9M4 4v3.5l9 9"/><path d="M20 4l-6.5 6.5M20 4h-3.5l-4 4M20 4v3.5l-4 4"/><path d="M14 17l3 3M17 14l3 3M10 17l-3 3M7 14l-3 3"/>',
    type: '<path d="M4 7V4.5h16V7M12 4.5v15M9 19.5h6"/>',
    palette: '<path d="M12 3a9 9 0 1 0 0 18c1.2 0 1.8-.8 1.8-1.7 0-1.4-1.3-1.8-1.3-3 0-1 .8-1.8 1.8-1.8H17a4 4 0 0 0 4-4C21 6.2 17 3 12 3z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7" r="1"/><circle cx="15" cy="7" r="1"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    ship: '<path d="M3 15h18l-2.5 5h-13z"/><path d="M12 3v12M12 4l6 8h-6M12 6l-5 6h5"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
    tag: '<path d="M3.5 12.5V4.5a1 1 0 0 1 1-1h8l8 8-9 9z"/><circle cx="8" cy="8" r="1.4"/>',
    anchor: '<circle cx="12" cy="5" r="2"/><path d="M12 7v14M8 10h8M5 13H3a9 9 0 0 0 18 0h-2"/>',
    map: '<path d="M9 4 3.5 6v14L9 18l6 2 5.5-2V4L15 6z"/><path d="M9 4v14M15 6v14"/>',
    skull: '<path d="M12 3a8 8 0 0 0-8 8c0 2.5 1.2 4.4 3 5.6V20h10v-3.4c1.8-1.2 3-3.1 3-5.6a8 8 0 0 0-8-8z"/><circle cx="9" cy="11" r="1.6"/><circle cx="15" cy="11" r="1.6"/>',
    medal: '<circle cx="12" cy="15" r="5"/><path d="M8.6 11 6 3h4l2 4 2-4h4l-2.6 8"/>',
    star: '<path d="m12 3.2 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17.2l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 3-5.5 6.5-5.5s6.5 1.9 6.5 5.5"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14.6c2.2.5 3.5 2.3 3.5 5.4"/>',
    flame: '<path d="M12 21.5c4 0 7-2.8 7-6.8 0-4.4-4.5-6.6-4.5-11.2-3 1.6-5 4.5-4.5 8-1-.7-1.8-2-2-3.5C6.3 9.7 5 12 5 14.7c0 4 3 6.8 7 6.8z"/>',
    heart: '<path d="M12 20s-7.5-4.6-7.5-10A4.5 4.5 0 0 1 12 7.3 4.5 4.5 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18"/>'
  };
  var EMAP = {
    '✎': 'pencil', '✏': 'pencil', '📝': 'pencil', '⚑': 'flag', '🚩': 'flag', '🖼': 'image', '📷': 'image', '📸': 'image', '💾': 'save', '↔': 'arrows', '↕': 'updown',
    '👤': 'user', '👥': 'users', '📖': 'book', '📚': 'book', '💰': 'coins', '🪙': 'coins', '🍎': 'fruit', '🍏': 'fruit', '💡': 'bulb', '🔒': 'lock', '🔓': 'lock', '👁': 'eye', '👀': 'eye',
    '＋': 'plus', '➕': 'plus', '⚠': 'alert', '❗': 'alert', '🎬': 'film', '🎞': 'film', '🤔': 'help', '❓': 'help', '🧹': 'broom', '✨': 'sparkles', '💫': 'sparkles', '🎇': 'sparkles', '🌟': 'sparkles',
    '📋': 'clipboard', '⏳': 'clock', '⌛': 'clock', '🕰': 'clock', '⏱': 'clock', '🧭': 'compass', '✂': 'scissors', '📁': 'folder', '📂': 'folder', '🕸': 'network', '🌈': 'rainbow', '🎛': 'sliders', '⚙': 'sliders',
    '◀': 'left', '▶': 'right', '💥': 'burst', '⚡': 'bolt', '🔫': 'crosshair', '🎯': 'crosshair', '🌀': 'spiral', '💓': 'pulse', '💗': 'pulse', '👻': 'ghost', '🌸': 'flower', '🌑': 'moon', '🌙': 'moon', '🐾': 'paw',
    '⚔': 'swords', '🗡': 'swords', '🔤': 'type', '🔠': 'type', '🎨': 'palette', '🔍': 'search', '🔎': 'search', '⛵': 'ship', '🚢': 'ship', '🔗': 'link', '↩': 'undo', '🏷': 'tag', '⚓': 'anchor', '🗺': 'map',
    '🏴': 'skull', '☠': 'skull', '💀': 'skull', '🏅': 'medal', '🎖': 'medal', '⭐': 'star', '🔥': 'flame', '❤': 'heart', '💖': 'heart', '✅': 'check', '🗑': 'trash', '🌍': 'globe', '🌐': 'globe'
  };
  var ERE = /(?:\p{Extended_Pictographic}|[＋↔↕◀▶⚑✎])️?(?:‍\p{Extended_Pictographic}️?)*/u;
  function iconFor(e) { var base = e.replace(/️/g, '').split('‍')[0]; return IP[EMAP[base]] ? EMAP[base] : null; }
  function svgIcon(name) { return '<svg class="wk-i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + IP[name] + '</svg>'; }
  window.__wkEdIcon = function (name) { return IP[name] ? '<span class="wk-ei" aria-hidden="true">' + svgIcon(name) + '</span>' : ''; };
  var ICO_SKIP = 'script,style,textarea,input,svg,.wk-lk-stage,.wk-wp,.wk-rl-card,.wk-rl-row,.wk-cs-side,.wk-tfx-samples,.wk-cut-opt img,[contenteditable="true"]';
  function iconize(root) {
    if (!root) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: function (n) { return ERE.test(n.data) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT; } });
    var list = [], n; while ((n = w.nextNode())) list.push(n);
    list.forEach(function (node) {
      var p = node.parentElement; if (!p || p.closest(ICO_SKIP)) return;
      var re = new RegExp(ERE.source + '\\s?', 'gu');
      if (p.closest('option,select')) { var t0 = node.data.replace(re, ''); if (t0 !== node.data) node.data = t0; return; }
      var frag = document.createDocumentFragment(), last = 0, m, txt = node.data, only = txt.replace(re, '').trim() === '';
      while ((m = re.exec(txt))) {
        if (m.index > last) frag.appendChild(document.createTextNode(txt.slice(last, m.index)));
        var nm = iconFor(m[0].trim());
        if (nm) { var s = document.createElement('span'); s.className = 'wk-ei' + (only ? ' is-only' : ''); s.setAttribute('aria-hidden', 'true'); s.innerHTML = svgIcon(nm); frag.appendChild(s); }
        last = m.index + m[0].length;
      }
      if (last < txt.length) frag.appendChild(document.createTextNode(txt.slice(last)));
      node.parentNode.replaceChild(frag, node);
    });
  }

  // «฿» → значок белли перед суммой (во всей вики); в подсказках и пунктах списков — слово «белли».
  var BERRY = '<span class="berry-symbol" aria-hidden="true" title="Белли"></span>';
  var BSKIP = 'script,style,textarea,input,option,select,[contenteditable="true"]';
  function berryize(root) {
    if (!root || root.nodeType !== 1 && root.nodeType !== 3) return;
    if (root.nodeType === 3) { root = root.parentElement; if (!root) return; }
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: function (n) { return n.data.indexOf('฿') >= 0 ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT; } });
    var list = [], n; while ((n = w.nextNode())) list.push(n);
    if (root.nodeType === 3 && root.data.indexOf('฿') >= 0) list.push(root);
    list.forEach(function (node) {
      var p = node.parentElement; if (!p) return;
      if (p.closest(BSKIP)) { if (p.closest('option')) node.data = node.data.replace(/\s?฿/g, ' белли').replace(/^ белли\s?/, ''); return; }
      var html = String(node.data).replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; })
        .replace(/(\d[\d\s .,]*(?:\s?(?:млн|млрд|тыс\.?))?)\s?฿/g, BERRY + '$1').replace(/฿\s?/g, BERRY);
      var t = document.createElement('template'); t.innerHTML = html; node.parentNode.replaceChild(t.content, node);
    });
    var els = root.querySelectorAll ? root.querySelectorAll('[title*="฿"],[aria-label*="฿"]') : [];
    [].forEach.call(els, function (el) { ['title', 'aria-label'].forEach(function (a) { var v = el.getAttribute(a); if (v && v.indexOf('฿') >= 0) el.setAttribute(a, v.replace(/\s?฿/g, ' белли')); }); });
  }
  var bq = [], bpend = 0;
  function bflush() { bpend = 0; var q = bq; bq = []; q.forEach(function (n) { if (n.isConnected) berryize(n); }); }
  new MutationObserver(function (ms) {
    for (var i = 0; i < ms.length; i++) {
      var m = ms[i];
      if (m.type === 'characterData') { if (m.target.data && m.target.data.indexOf('฿') >= 0) bq.push(m.target); continue; }
      for (var j = 0; j < m.addedNodes.length; j++) { var a = m.addedNodes[j]; if ((a.nodeType === 3 && a.data.indexOf('฿') >= 0) || (a.nodeType === 1 && a.textContent.indexOf('฿') >= 0) || (a.nodeType === 1 && a.querySelector && a.querySelector('[title*="฿"]'))) bq.push(a.nodeType === 3 ? a : a); }
    }
    if (bq.length && !bpend) bpend = requestAnimationFrame(bflush);
  }).observe(document.documentElement, { childList: true, subtree: true, characterData: true });
  berryize(document.body);
  function iconPass() {
    var ov = document.getElementById('wikiEditorOverlay'); if (ov) iconize(ov);
    document.querySelectorAll('.wk-rl-back').forEach(iconize);
  }
  /* ---------- Общий запуск: наблюдатели только за своими участками ---------- */
  var pend = 0;
  function run() {
    pend = 0;
    try { rewardsControls(); } catch (e) { console.warn('v22 rewards', e); }
    try { weaponsBlock(); } catch (e) { console.warn('v22 weapons', e); }
    try { usefulFruitBlock(); } catch (e) { console.warn('v22 useful fruit', e); }
    try { editorPass(); } catch (e) { console.warn('v22 editor', e); }
    try { redesignPass(); } catch (e) { console.warn('v22 redesign', e); }
    try { iconPass(); } catch (e) { console.warn('v22 icons', e); }
    try { sortState(); } catch (e) {}
    try { cabWatch(); cabSchedule(); } catch (e) {}
  }
  function own(n) { return n && n.nodeType === 1 && (n.classList.contains('wk-weapons') || n.classList.contains('wk-useful-fruit') || n.classList.contains('wk-rl-open') || n.classList.contains('wk-hint-i') || n.classList.contains('wk-hints-tg') || n.classList.contains('wk-rw-look-note') || n.classList.contains('wk-ed-poster') || n.classList.contains('wk-ei')); }
  var mo = new MutationObserver(function (ms) {
    for (var i = 0; i < ms.length; i++) {
      var m = ms[i], only = m.addedNodes.length + m.removedNodes.length > 0, j;
      if (m.target && m.target.closest && m.target.closest('.wk-ed-poster')) continue;
      for (j = 0; j < m.addedNodes.length; j++) if (!own(m.addedNodes[j])) only = false;
      for (j = 0; j < m.removedNodes.length; j++) if (!own(m.removedNodes[j])) only = false;
      if (!only) { if (!pend) pend = requestAnimationFrame(run); return; }
    }
  });
  function watch() {
    ['rewardsSection', 'characterArticleContent', 'usefulArticleContent'].forEach(function (id) { var el = document.getElementById(id); if (el && !el.__wkV22) { el.__wkV22 = true; mo.observe(el, { childList: true, subtree: true }); } });
    var ov = document.getElementById('wikiEditorOverlay'); if (ov && !ov.__wkV22) { ov.__wkV22 = true; mo.observe(ov, { childList: true, subtree: true }); }
  }
  new MutationObserver(function () { watch(); }).observe(document.body, { childList: true });
  /* v596: смайлики в редакторе меняем сразу в микрозадаче (до отрисовки), а не через кадр — иначе они на миг видны */
  new MutationObserver(function (ms) {
    for (var i = 0; i < ms.length; i++) {
      var a = ms[i].addedNodes;
      for (var j = 0; j < a.length; j++) {
        var n = a[j]; if (n.nodeType !== 1 || (n.closest && n.closest('.wk-ei'))) continue;
        try {
          if (n.id === 'wikiEditorOverlay' || (n.closest && n.closest('#wikiEditorOverlay'))) { if (ERE.test(n.textContent || '')) iconize(n); }
          else if (n.querySelector) { var ov2 = n.querySelector('#wikiEditorOverlay'); if (ov2 && ERE.test(ov2.textContent || '')) iconize(ov2); }
        } catch (e) {}
      }
    }
  }).observe(document.documentElement, { childList: true, subtree: true });
  watch(); run(); setTimeout(run, 400);
  window.__wkRewardsLookOpen = openModal;

  /* =========================================================
     РЕЖИМ ПРАВКИ ПРЕВЬЮ: двигать и масштабировать фото прямо на карточках, сохранение — автоматом.
     ========================================================= */
  var PE = { on: false, act: null, cur: {}, timers: {}, items: {}, hist: [], saved: 0, ptr: {}, drag: null, lastWheel: 0, wheelBefore: null, touchedRefresh: null, posters: false };
  var PE_MAIN = 'img.character-grid-image, img.fruit-grid-image, .useful-catalog-image-wrap img, .story-card-thumb img, .story-saga-cover img, .wk-wp-ph img';
  var PE_CARD = '.wk-wp[data-wp-rid], [data-fruit-id], [data-useful-id], [data-story-arc-id], .story-saga-folder, .character-item[onclick*="openCharacterArticle"]';
  var PE_ICON = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 9l-3 3 3 3M9 5l3-3 3 3M15 19l-3 3-3-3M19 9l3 3-3 3M2 12h20M12 2v20"/></svg>';
  function peNum(v, d, lo, hi) { v = Number(v); return v === v && String(v).trim() !== '' ? Math.max(lo, Math.min(hi, v)) : d; }
  function peDec(s) { try { return decodeURIComponent(s); } catch (e) { return s; } }
  function peFind(list, id) { return arr(list).find(function (x) { return String(x.id) === String(id); }) || null; }
  function peIdent(card, img) {
    var rid = card.getAttribute('data-wp-rid');
    if (rid) { var rw = peFind('rewards', rid); return rw ? { poster: true, type: 'reward', id: rw.id, rec: rw, key: 'reward:' + rw.id } : null; }
    var m, type = '', rec = null, id = '', oc = card.getAttribute('onclick') || '';
    if ((m = oc.match(/openCharacterArticle\('([^']+)'/))) { type = 'character'; id = m[1]; rec = peFind('characters', id); }
    else if (card.getAttribute('data-fruit-id')) { type = 'fruit'; id = peDec(card.getAttribute('data-fruit-id')); rec = peFind('fruits', id); }
    else if (card.getAttribute('data-useful-id')) { type = 'useful'; id = peDec(card.getAttribute('data-useful-id')); rec = peFind('usefulArticles', id); }
    else if (card.getAttribute('data-story-arc-id')) { type = 'story'; id = card.getAttribute('data-story-arc-id'); rec = peFind('storyArcs', id); }
    else if (card.classList.contains('story-saga-folder')) {
      // обложка саги — это фото одной из её арок: правим именно её
      var saga = card.getAttribute('data-story-saga'), src = img.getAttribute('src');
      rec = arr('storyArcs').find(function (a) { var r = raw(a); return String(r.saga || a.saga) === saga && String(r.image || '').trim() === src; }) || arr('storyArcs').find(function (a) { return String(raw(a).image || '').trim() === src; }) || null;
      type = 'story'; id = rec && rec.id;
    }
    if (!rec || !type) return null;
    var r = raw(rec), k = { y: 'image_position', x: 'image_position_x', z: 'image_zoom' }, second = false;
    if (type === 'character') {
      k = { y: 'person_image_position', x: 'person_image_position_x', z: 'person_image_zoom' };
      var p2 = String(r.person2_link || '').trim();
      if (p2 && p2 !== String(r.person_link || '').trim() && p2 === (img.getAttribute('src') || '').trim()) { k = { y: 'person2_image_position', x: 'person2_image_position_x', z: 'person2_image_zoom' }; second = true; }
    }
    var hz = hzOn(type);
    /* Полоса-баннер арки в «Сюжете» читает strip_position / strip_position_x / strip_zoom, если у арки есть свой баннер
       или уже заданы поля полосы, и никогда не читает hz_crop. Раньше правка писала в поля фото и возвращалась обратно. */
    if (type === 'story' && card.querySelector(':scope > .story-card-thumb')) {
      hz = false;
      var su = String(r.strip_image == null ? '' : r.strip_image).trim();
      var ownStrip = ['strip_position_x', 'strip_position', 'strip_zoom'].some(function (f) { return String(r[f] == null ? '' : r[f]).trim() !== ''; });
      if ((su && su !== 'Нет' && su === String(img.getAttribute('src') || '').trim()) || ownStrip) k = { y: 'strip_position', x: 'strip_position_x', z: 'strip_zoom' };
    }
    return { poster: false, type: type, id: rec.id, rec: rec, k: k, hz: hz, second: second, key: type + ':' + rec.id + ':' + k.x + (hz ? ':hz' : '') };
  }
  function peRange(it) { return it.poster ? [30, 300] : [100, 250]; }
  function peRead(it) {
    if (PE.cur[it.key]) return Object.assign({}, PE.cur[it.key]);
    var rg = peRange(it), v;
    if (it.poster) {
      var c = charOf(it.rec), p = c ? photoFor(it.rec, c, pcfg().adj[it.rec.id] || {}) : { x: 50, y: 30, z: 100 };
      var contain = !!(it.img && getComputedStyle(it.img).objectFit === 'contain');
      v = { x: peNum(p.x, 50, 0, 100), y: contain ? (p.yset ? peNum(p.y, 50, 0, 100) : 50) : peNum(p.y, 30, 0, 100), z: peNum(p.z, 100, rg[0], rg[1]) };
    } else {
      var r = freshRec(it.type, it.rec), hc = it.hz ? hzParse(r[it.second ? 'hz2_crop' : 'hz_crop']) : null;
      v = hc ? { x: peNum(hc.x, 50, 0, 100), y: peNum(hc.y, 50, 0, 100), z: peNum(hc.z, 100, rg[0], rg[1]) } : { x: peNum(r[it.k.x], 50, 0, 100), y: peNum(r[it.k.y], 50, 0, 100), z: peNum(r[it.k.z], 100, rg[0], rg[1]) };
    }
    return v;
  }
  function peApply(it, v) {
    var img = it.img; if (!img || !img.isConnected) img = it.img = it.card.querySelector(PE_MAIN); if (!img) return;
    if (it.poster && getComputedStyle(img).objectFit === 'contain') {
      img.style.setProperty('object-position', v.x + '% 100%', 'important'); img.style.setProperty('transform-origin', v.x + '% 100%', 'important');
      img.style.setProperty('transform', 'translateY(' + ((50 - v.y) * 4).toFixed(2) + '%) scale(' + (v.z / 100) + ')', 'important'); return;
    }
    var py = v.y; img.__wkPeUntil = Date.now() + 3000;   // пока правим кадр, витрина/горизонтальный кадр его не перезаписывают
    img.style.setProperty('object-position', v.x + '% ' + py + '%', 'important');
    img.style.setProperty('transform-origin', v.x + '% ' + py + '%', 'important');
    img.style.setProperty('transform', 'scale(' + (v.z / 100) + ')', 'important');
  }
  // Масштаб вокруг центра кадра: подгоняем x/y так, чтобы точка в центре карточки осталась на месте (иначе фото «прыгает»).
  function peZoomKeep(it, v, z1) {
    var rg = peRange(it), z0 = v.z; z1 = Math.max(rg[0], Math.min(rg[1], z1));
    try {
      var img = it.img && it.img.isConnected ? it.img : it.card.querySelector(PE_MAIN), m = img && !it.poster ? peMetrics(img, z0 / 100) : null;
      if (m && !m.contain) {
        var fix = function (x, S, Wc) { var A0 = (Wc - S / (z0 / 100)) / 100, A1 = (Wc - S / (z1 / 100)) / 100; if (A0 < 1e-6 || A1 < 1e-6) return x; return (x * A0 + (S / 2) / (z0 / 100) - (S / 2) / (z1 / 100)) / A1; };
        v.x = fix(v.x, m.cw, m.W); v.y = fix(v.y, m.ch, m.H);
      }
    } catch (e) {}
    v.z = z1; return v;
  }
  function peSetCur(it, v) { PE.cur[it.key] = v; PE.items[it.key] = it; PE.pv = [it, v]; if (!PE.raf) PE.raf = requestAnimationFrame(function () { PE.raf = 0; var q = PE.pv; if (q) { peApply(q[0], q[1]); peHud(); } }); }
  function peMetrics(img, z) {
    var cw = img.clientWidth, ch = img.clientHeight, nw = img.naturalWidth, nh = img.naturalHeight; if (!cw || !ch || !nw || !nh) return null;
    var fit = getComputedStyle(img).objectFit, s = fit === 'contain' ? Math.min(cw / nw, ch / nh) : Math.max(cw / nw, ch / nh);
    var rc = img.getBoundingClientRect(), k = rc.width / (cw * z) || 1;
    return { cw: cw, ch: ch, W: nw * s, H: nh * s, k: k, contain: fit === 'contain' };
  }
  function peDelta(span, W, z, dpx, k) {   // сдвиг в % для сдвига содержимого на dpx пикселей
    var d = span - z * W, min = span * 0.35; if (Math.abs(d) < min) d = -min;
    return 100 * (dpx / k) / d;
  }
  function peClampV(it, v) { var rg = peRange(it); return { x: Math.round(Math.max(0, Math.min(100, v.x)) * 100) / 100, y: Math.round(Math.max(0, Math.min(100, v.y)) * 100) / 100, z: Math.round(Math.max(rg[0], Math.min(rg[1], v.z)) * 10) / 10 }; }
  function peSchedule(it) { clearTimeout(PE.timers[it.key]); PE.timers[it.key] = setTimeout(function () { peFlush(it.key); }, 900); peHud(); }
  function peFlush(key) {
    clearTimeout(PE.timers[key]); delete PE.timers[key];
    var it = PE.items[key], v = PE.cur[key]; if (!it || !v) return peHud();
    var ok = true;
    try {
      if (it.poster) { saveFrame(it.rec, charOf(it.rec), { x: v.x, y: v.y, z: v.z }); cfgCache = null; PE.posters = true; }
      else {
        var ch = {};
        if (it.hz) ch[it.second ? 'hz2_crop' : 'hz_crop'] = [v.x, v.y, v.z].join(',');
        else { ch[it.k.x] = v.x; ch[it.k.y] = v.y; ch[it.k.z] = v.z; }
        ok = typeof window.__wikiQuickSave === 'function' ? window.__wikiQuickSave(it.type, it.id, ch, { noRefresh: true }) !== false : false;
        PE.touchedRefresh = { type: it.type, id: it.id };
      }
    } catch (e) { ok = false; }
    if (ok) { PE.saved++; PE.err = false; } else PE.err = true;
    delete PE.items[key].dirty; peHud();
  }
  function peFlushAll() { Object.keys(PE.timers).forEach(peFlush); }
  function peBegin() { PE.gesture = PE.act ? { it: PE.act, before: peRead(PE.act) } : null; }
  function peEnd() {
    var g = PE.gesture; PE.gesture = null; if (!g) return;
    var now = peRead(g.it); if (now.x === g.before.x && now.y === g.before.y && now.z === g.before.z) return;
    PE.hist.push({ it: g.it, before: g.before }); if (PE.hist.length > 80) PE.hist.shift(); peSchedule(g.it);
  }
  function peSelect(it, card, img) {
    if (PE.act && PE.act.card && PE.act.card !== card) PE.act.card.classList.remove('wk-pe-active');
    it.card = card; it.img = img; PE.act = it; card.classList.add('wk-pe-active'); PE.items[it.key] = it; peHud();
  }
  function peUndo() {
    var h = PE.hist.pop(); if (!h) return;
    PE.items[h.it.key] = h.it; peSetCur(h.it, h.before); peSchedule(h.it);
  }
  function peHud() {
    var bar = document.getElementById('wkPeBar'); if (!bar) return;
    var it = PE.act, v = it ? peRead(it) : null, rg = it ? peRange(it) : [100, 250];
    var sl = bar.querySelector('[data-pe-z]'), out = bar.querySelector('[data-pe-zo]');
    sl.min = rg[0]; sl.max = rg[1]; sl.disabled = !it; if (v) { sl.value = v.z; out.textContent = Math.round(v.z) + '%'; } else out.textContent = '—';
    var pend = Object.keys(PE.timers).length, st = bar.querySelector('[data-pe-st]');
    st.className = 'wk-pe-st' + (PE.err ? ' is-err' : pend ? ' is-pend' : ''); st.querySelector('span').textContent = PE.err ? 'Не сохранилось' : pend ? 'Сохраняю…' : 'Сохранено: ' + PE.saved;
    bar.querySelector('[data-pe-undo]').disabled = !PE.hist.length;
    bar.querySelector('[data-pe-name]').textContent = it ? String((it.rec && (it.rec.name || (charOf(it.rec) || {}).name)) || it.id) + (it.hz ? ' · горизонтальная' : (it.poster ? '' : ' · вертикальная')) : 'Выбери карточку — просто потяни фото';
  }
  function peBar() {
    var bar = document.getElementById('wkPeBar'); if (bar) return bar;
    bar = document.createElement('div'); bar.id = 'wkPeBar'; bar.setAttribute('role', 'toolbar'); bar.setAttribute('aria-label', 'Правка превью');
    bar.innerHTML = '<span class="wk-pe-ttl">' + PE_ICON + 'Правка превью</span><b class="wk-pe-name" data-pe-name></b>'
      + '<label class="wk-pe-zoom">Масштаб<input type="range" min="100" max="250" step="1" data-pe-z><output data-pe-zo>—</output></label>'
      + '<button type="button" class="wk-pe-b" data-pe-undo title="Отменить последнее движение (Ctrl+Z)">Отменить</button>'
      + '<span class="wk-pe-st" data-pe-st><i></i><span></span></span>'
      + '<button type="button" class="wk-pe-b is-main" data-pe-off title="Esc">Готово</button>'
      + '<small class="wk-pe-hint">Тяни фото — двигать · колесо или ползунок — масштаб · стрелки — точная подстройка · двойной клик — сбросить. Сохраняется само.</small>';
    document.body.appendChild(bar);
    var sl = bar.querySelector('[data-pe-z]');
    sl.addEventListener('pointerdown', function () { peBegin(); });
    sl.addEventListener('input', function () { if (!PE.act) return; var v = peRead(PE.act); peZoomKeep(PE.act, v, Number(sl.value)); peSetCur(PE.act, peClampV(PE.act, v)); });
    sl.addEventListener('change', peEnd);
    bar.querySelector('[data-pe-undo]').addEventListener('click', peUndo);
    bar.querySelector('[data-pe-off]').addEventListener('click', function () { peToggle(false); });
    return bar;
  }
  function peFab() {
    var f = document.getElementById('wkPeFab'); if (f) return f;
    f = document.createElement('button'); f.type = 'button'; f.id = 'wkPeFab'; f.innerHTML = PE_ICON + '<span>Правка превью</span>'; f.title = 'Двигать и масштабировать фото прямо на карточках, с автосохранением';
    f.addEventListener('click', function () { peToggle(true); }); document.body.appendChild(f); return f;
  }
  function peToggle(on) {
    if (on === PE.on) return;
    if (on && window.matchMedia && window.matchMedia('(max-width:820px)').matches) return;
    if (on && !canEdit()) { try { if (typeof window.__wikiNoEditNotice === 'function') window.__wikiNoEditNotice(); } catch (e) {} return; }
    if (!on) {
      peEnd(); peFlushAll();
      if (PE.act && PE.act.card) PE.act.card.classList.remove('wk-pe-active');
      var t = PE.touchedRefresh, ps = PE.posters; PE.touchedRefresh = null; PE.posters = false;
      PE.on = false; document.body.classList.remove('wk-pe-on'); PE.act = null; PE.hist = []; PE.cur = {}; PE.items = {};
      // одно обновление в конце, чтобы остальные виды (списки, каюта, статья) увидели новые кадры
      if (t && typeof window.__wikiQuickSave === 'function') { try { window.__wikiQuickSave(t.type, t.id, {}); } catch (e) {} }
      if (ps) { try { afterPosterChange(); } catch (e) {} }
      toast(PE.saved ? 'Правка превью выключена · сохранено карточек: ' + PE.saved : 'Правка превью выключена'); PE.saved = 0; PE.err = false;
      return;
    }
    PE.on = true; PE.saved = 0; PE.err = false; document.body.classList.add('wk-pe-on'); peBar(); peHud();
  }
  function peOnDown(e) {
    if (!PE.on || (e.pointerType === 'mouse' && e.button !== 0)) return;
    var t = e.target; if (!t.closest) return; if (t.closest('#wkPeBar, #wkPeFab')) return;
    var card = t.closest(PE_CARD); if (!card) return;
    var img = card.querySelector(PE_MAIN); if (!img) return;
    var it = peIdent(card, img); if (!it) return;
    e.preventDefault(); e.stopPropagation();
    if (PE.act && PE.act.key !== it.key) { peEnd(); }
    var fresh = !PE.act || PE.act.key !== it.key; peSelect(it, card, img);
    PE.ptr[e.pointerId] = { x: e.clientX, y: e.clientY }; PE.moved = false; PE.down = { x: e.clientX, y: e.clientY };
    var ids = Object.keys(PE.ptr);
    if (fresh || !PE.gesture) peBegin();
    var v = peRead(it), z = v.z, m = peMetrics(img, z / 100);
    if (ids.length >= 2) {
      var a = PE.ptr[ids[0]], b = PE.ptr[ids[1]];
      PE.drag = { pinch: true, d0: Math.hypot(a.x - b.x, a.y - b.y) || 1, z0: v.z };
    } else PE.drag = { x0: e.clientX, y0: e.clientY, v0: v, m: m, id: e.pointerId };
    try { card.setPointerCapture(e.pointerId); } catch (er) {}
  }
  function peOnMove(e) {
    if (!PE.on || !PE.drag || !PE.ptr[e.pointerId]) return;
    var it = PE.act; if (!it) return; e.preventDefault();
    PE.ptr[e.pointerId] = { x: e.clientX, y: e.clientY }; if (PE.down && Math.hypot(e.clientX - PE.down.x, e.clientY - PE.down.y) > 4) PE.moved = true;
    var d = PE.drag, v = peRead(it), ids = Object.keys(PE.ptr);
    if (d.pinch && ids.length >= 2) { var a = PE.ptr[ids[0]], b = PE.ptr[ids[1]]; peZoomKeep(it, v, d.z0 * (Math.hypot(a.x - b.x, a.y - b.y) / d.d0)); return peSetCur(it, peClampV(it, v)); }
    if (d.pinch || !d.m) return;
    var m = d.m, z = d.v0.z / 100, dx = e.clientX - d.x0, dy = e.clientY - d.y0;
    v.x = d.v0.x + peDelta(m.cw, m.W, z, dx, m.k);
    if (it.poster && m.contain) v.y = d.v0.y - 25 * (dy / m.k) / m.ch;
    else v.y = d.v0.y + peDelta(m.ch, m.H, z, dy, m.k);
    peSetCur(it, peClampV(it, v));
  }
  function peOnUp(e) {
    if (!PE.ptr[e.pointerId]) return; delete PE.ptr[e.pointerId];
    if (Object.keys(PE.ptr).length === 0) { PE.drag = null; peEnd(); } else if (PE.drag && PE.drag.pinch) { PE.drag = null; }
  }
  function peOnWheel(e) {
    if (!PE.on || !PE.act || !e.target.closest) return;
    var card = e.target.closest(PE_CARD); if (!card || card !== PE.act.card) return;
    e.preventDefault();
    var now = Date.now(); if (now - PE.lastWheel > 700) { peEnd(); peBegin(); } PE.lastWheel = now;
    var v = peRead(PE.act); peZoomKeep(PE.act, v, v.z + (e.deltaY < 0 ? 1 : -1) * (e.shiftKey ? 1 : 5)); peSetCur(PE.act, peClampV(PE.act, v));
    clearTimeout(PE.wt); PE.wt = setTimeout(peEnd, 720);
  }
  function peOnKey(e) {
    if (!PE.on) return; var t = e.target; if (t && t.matches && t.matches('input:not([data-pe-z]), textarea, select, [contenteditable]')) return;
    if (e.key === 'Escape') { e.preventDefault(); return peToggle(false); }
    if ((e.ctrlKey || e.metaKey) && (e.key === 'z' || e.key === 'я')) { e.preventDefault(); return peUndo(); }
    if (!PE.act) return;
    var st = e.shiftKey ? 5 : 1, v = peRead(PE.act), ch = true;
    if (e.key === 'ArrowLeft') v.x -= st; else if (e.key === 'ArrowRight') v.x += st; else if (e.key === 'ArrowUp') v.y -= st; else if (e.key === 'ArrowDown') v.y += st;
    else if (e.key === '+' || e.key === '=') peZoomKeep(PE.act, v, v.z + st); else if (e.key === '-' || e.key === '_') peZoomKeep(PE.act, v, v.z - st); else ch = false;
    if (!ch) return; e.preventDefault(); peBegin(); peSetCur(PE.act, peClampV(PE.act, v)); clearTimeout(PE.kt); PE.kt = setTimeout(peEnd, 500);
  }
  function peOnDbl(e) {
    if (!PE.on || !e.target.closest || e.target.closest('#wkPeBar, #wkPeFab')) return;
    var card = e.target.closest(PE_CARD); if (!card) return; var img = card.querySelector(PE_MAIN); if (!img) return;
    var it = peIdent(card, img); if (!it) return; e.preventDefault(); e.stopPropagation();
    peSelect(it, card, img); peBegin(); peSetCur(it, { x: 50, y: it.poster ? (it.img && getComputedStyle(it.img).objectFit === 'contain' ? 50 : 30) : 50, z: 100 }); peEnd();
  }
  function peBlock(e) {
    if (!PE.on || !e.target.closest) return;
    if (e.target.closest('#wkPeBar, #wkPeFab')) return;
    var cd = e.target.closest(PE_CARD);
    if (cd && cd.classList.contains('story-saga-folder') && !PE.moved) return;   // обычный клик по папке саги раскрывает её
    if (cd && cd.querySelector(PE_MAIN)) { e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); }
  }

  /* ---------- отдельный кадр для горизонтальных карточек (hz_crop = «x,y,z»), вертикальный не трогаем ---------- */
  var HZ_KEY = { character: 'c', story: 's', fruit: 'f', useful: 'u' };
  function hzOn(type) { return !!HZ_KEY[type] && document.documentElement.classList.contains('wk-hz-' + HZ_KEY[type]); }
  function hzParse(v) { var m = String(v || '').split(','); if (m.length < 3 || m[0] === '') return null; var c = { x: +m[0], y: +m[1], z: +m[2] }; return isFinite(c.x) && isFinite(c.y) && isFinite(c.z) ? c : null; }
  function freshRec(type, rec) { var r = null; try { if (rec && rec.id && window.__wikiRawRecord) r = window.__wikiRawRecord(type, rec.id); } catch (e) {} return r || raw(rec); }
  // Для списка персонажей кадр берёт модуль витрины (heroCrops) — отдаём ему горизонтальный кадр.
  window.__wkHzCrop = function (type, r, second, el) {
    if (type !== 'character' || !hzOn('character') || !el || !el.closest('#characterList') || el.closest('.wk-sc, .wk-hero-card')) return null;
    return hzParse(r && r[second ? 'hz2_crop' : 'hz_crop']);
  };
  var HZ_LISTS = [['#storyList', 'story'], ['#fruitsList', 'fruit'], ['#usefulList', 'useful']], hzPend = 0;
  function hzPass() {
    hzPend = 0;
    HZ_LISTS.forEach(function (l) {
      var host = document.querySelector(l[0]); if (!host) return; var on = hzOn(l[1]);
      host.querySelectorAll(PE_CARD).forEach(function (card) {
        if (card.closest('.wk-sc')) return;
        var img = card.querySelector(PE_MAIN); if (!img) return;
        if (img.__wkPeUntil && Date.now() < img.__wkPeUntil) return;
        var hc = null, it = null;
        if (on || img.__wkHzSig) {
          it = peIdent(card, img); if (!it) return;
          var r = freshRec(l[1], it.rec); hc = on ? hzParse(r[it.second ? 'hz2_crop' : 'hz_crop']) : null;
          if (hc) { var sig = 'h' + hc.x + ',' + hc.y + ',' + hc.z; if (img.__wkHzSig !== sig || img.style.getPropertyValue('object-position') !== hc.x + '% ' + hc.y + '%') { img.__wkHzSig = sig; peStyle(img, hc); } }
          else if (img.__wkHzSig) {   // горизонтального кадра нет или режим выключен — вернуть обычный
            img.__wkHzSig = ''; var rg = peRange(it);
            peStyle(img, { x: peNum(r[it.k.x], 50, 0, 100), y: peNum(r[it.k.y], 50, 0, 100), z: peNum(r[it.k.z], 100, rg[0], rg[1]) });
          }
        }
      });
    });
    try { if (typeof window.__wkHeroCrops === 'function') window.__wkHeroCrops(false); } catch (e) {}
  }
  function peStyle(img, c) { img.style.setProperty('object-position', c.x + '% ' + c.y + '%', 'important'); img.style.setProperty('transform-origin', c.x + '% ' + c.y + '%', 'important'); img.style.setProperty('transform', 'scale(' + (c.z / 100) + ')', 'important'); }
  var hzLast = 0;
  function hzSoon() { if (hzPend) return; var gap = Date.now() - hzLast; hzPend = gap >= 800 ? requestAnimationFrame(function () { hzLast = Date.now(); hzPass(); }) : setTimeout(function () { hzLast = Date.now(); hzPass(); }, 800 - gap); }
  new MutationObserver(hzSoon).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  (function hzWatch() {
    HZ_LISTS.forEach(function (l) { var h = document.querySelector(l[0]); if (h && !h.__wkHz) { h.__wkHz = true; new MutationObserver(hzSoon).observe(h, { childList: true, subtree: true }); } });
    var ch = document.querySelector('#characterList'); if (ch && !ch.__wkHz) { ch.__wkHz = true; new MutationObserver(function () { try { if (hzOn('character') && typeof window.__wkHeroCrops === 'function') window.__wkHeroCrops(false); } catch (e) {} }).observe(ch, { childList: true, subtree: true }); }
    setTimeout(hzWatch, 1500);
  })();
  setTimeout(hzPass, 600);
  document.addEventListener('pointerdown', peOnDown, true);
  document.addEventListener('pointermove', peOnMove, true);
  document.addEventListener('pointerup', peOnUp, true);
  document.addEventListener('pointercancel', peOnUp, true);
  document.addEventListener('wheel', peOnWheel, { capture: true, passive: false });
  document.addEventListener('keydown', peOnKey, true);
  document.addEventListener('dblclick', peOnDbl, true);
  document.addEventListener('click', peBlock, true);
  document.addEventListener('keydown', function (e) { if (PE.on && (e.key === 'Enter' || e.key === ' ') && e.target.closest && e.target.closest(PE_CARD)) { e.preventDefault(); e.stopPropagation(); } }, true);
  window.addEventListener('beforeunload', function () { if (PE.on) { try { peEnd(); peFlushAll(); } catch (e) {} } });
  function peSync() { var f = peFab(); f.hidden = PE.on || !canEdit() || !!document.querySelector('#wikiEditorOverlay.open'); }
  setInterval(peSync, 1200); peSync();
  window.__wkPreviewEdit = peToggle;

  // Если список наград отрисовался раньше этого модуля — дорисовать плакаты заново.
  function wkPosterPending() { try { if (document.querySelector('#rewardsList [data-wp-pending]')) rerenderRewards(); } catch (e) {} }
  setTimeout(wkPosterPending, 0); setTimeout(wkPosterPending, 700); setTimeout(wkPosterPending, 2000);

})();
