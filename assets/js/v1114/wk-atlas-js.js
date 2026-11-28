/* wk-static-js v1114: wk-atlas-js */

/* ===================================================================
   Обновление v11 (02.11.2026 · 67): «Карта мира» в Каюте.
   Большая карта связей всех открытых читателю статей: персонажи, плоды,
   полезное (команды, организации…) и, по желанию, арки. Перетаскивание,
   колесо/щипок — масштаб, поиск, режим на весь экран, переход в статью.
   Спойлеры: в карту попадают только статьи и связи, уже открытые читателю.
   =================================================================== */
(function () {
  'use strict'; var raw = __wkU.rawOf; var arr = __wkU.gArr; var esc = __wkU.esc;
  var LS = 'wkAtlasV1';
  var TYPES = {
    character: { n: 'Персонажи', one: 'Персонаж', c: '#60a5fa', ico: '👤', arr: 'characters', img: 'person_link' },
    fruit: { n: 'Плоды', one: 'Дьявольский плод', c: '#f472b6', ico: '🍎', arr: 'fruits', img: 'image' },
    useful: { n: 'Полезное', one: 'Полезное', c: '#34d399', ico: '💡', arr: 'usefulArticles', img: 'image' },
    story: { n: 'Арки', one: 'Арка', c: '#fbbf24', ico: '📖', arr: 'storyArcs', img: 'image' }
  };
  var KIND = { link: { c: '148,163,184', n: 'связь' }, fruit: { c: '244,114,182', n: 'плод' }, crew: { c: '250,204,21', n: 'команда' }, arc: { c: '251,191,36', n: 'арка' } };
  
  
  function hidden(rec, type) { try { return window.__wikiIsSpoilerActive ? !!window.__wikiIsSpoilerActive(rec, type) : !!rec.__wikiSpoiler; } catch (e) { return true; } }
  
  function fsp(rec, f) { var l = raw(rec).__wikiFieldSpoilers; return Array.isArray(l) && l.indexOf(f) >= 0; }
  function val(rec, f) { if (!rec || fsp(rec, f)) return ''; var v = rec[f]; v = v == null ? '' : String(v).trim(); return v === 'Нет' || v === '-' ? '' : v; }
  function list(rec, f) { if (!rec || fsp(rec, f)) return []; var v = rec[f]; if (Array.isArray(v)) return v.map(String); if (typeof v === 'string' && v.trim()) { try { var a = JSON.parse(v); if (Array.isArray(a)) return a.map(String); } catch (e) {} return v.split(/[,;\s]+/).filter(Boolean); } return []; }
  function url(rec, f) { var u = val(rec, f); return /^(https?:\/\/|data:image\/)/i.test(u) ? u : ''; }
  function truthy(v) { return v === true || v === 'true' || v === 1 || v === '1'; }
  function lsGet() { try { return JSON.parse(localStorage.getItem(LS) || '{}') || {}; } catch (e) { return {}; } }
  function lsSet(o) { try { localStorage.setItem(LS, JSON.stringify(o)); } catch (e) {} }
  function haptic(n) { try { if (window.__wkHaptic) window.__wkHaptic(n || 6); } catch (e) {} }
  function hash(s) { var h = 2166136261; s = String(s); for (var i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0) / 4294967296; }

  var cfg = Object.assign({ character: true, fruit: true, useful: true, story: false, lonely: false }, lsGet());

  /* ---------- Граф ---------- */
  var G = null; // { nodes, edges, byKey }
  var posCache = {}; // key -> {x,y} между перестройками
  function build() {
    var nodes = [], byKey = {}, idKey = {}, edges = [], eSeen = {};
    Object.keys(TYPES).forEach(function (t) {
      if (!cfg[t]) return;
      arr(TYPES[t].arr).forEach(function (r) {
        if (!r || !r.id || !r.name || hidden(r, t)) return;
        if (t === 'story' && (truthy(r.movie) || /полнометражные фильмы/i.test(String(r.saga || '')))) return;
        var k = t + ':' + r.id; if (byKey[k]) return;
        var n = { k: k, type: t, id: String(r.id), name: String(r.name), img: url(r, TYPES[t].img), sub: t === 'character' ? val(r, 'status').split(',')[0] : t === 'story' ? val(r, 'saga') : val(r, 'type'), deg: 0, nb: [] };
        try { n.crop = window.__wkMapCrop ? window.__wkMapCrop(t, n.id) : null; } catch (e) {}
        nodes.push(n); byKey[k] = n; if (!idKey[n.id]) idKey[n.id] = k;
      });
    });
    function link(a, b, kind) {
      if (!a || !b || a === b) return;
      var A = byKey[a], B = byKey[b]; if (!A || !B) return;
      var key = a < b ? a + '|' + b : b + '|' + a;
      if (eSeen[key]) { if (kind !== 'link' && eSeen[key].kind === 'link') eSeen[key].kind = kind; return; }
      var e = { a: A, b: B, kind: kind }; eSeen[key] = e; edges.push(e);
      A.deg++; B.deg++; A.nb.push(B); B.nb.push(A);
    }
    function byId(id) { return idKey[String(id)] || null; }
    arr('characters').forEach(function (c) {
      var k = 'character:' + c.id; if (!byKey[k]) return;
      list(c, 'connect').forEach(function (id) { link(k, byId(id), 'link'); });
      ['fruit_article_id', 'fruit2_article_id'].forEach(function (f) { var v = val(c, f); if (v) link(k, 'fruit:' + v, 'fruit'); });
      var tm = val(c, 'team_article_id'); if (tm) link(k, 'useful:' + tm, 'crew');
    });
    arr('fruits').forEach(function (f) {
      var k = 'fruit:' + f.id; if (!byKey[k]) return;
      var o = val(f, 'owner'); if (o) link(k, 'character:' + o, 'fruit');
      list(f, 'connect').forEach(function (id) { link(k, byId(id), 'link'); });
    });
    arr('usefulArticles').forEach(function (u) {
      var k = 'useful:' + u.id; if (!byKey[k]) return;
      list(u, 'connect').forEach(function (id) { link(k, byId(id), 'link'); });
      if (u.crew && typeof window.__wkCrewParse === 'function' && !fsp(u, 'crew')) {
        try { window.__wkCrewParse(u.crew).forEach(function (m) { if (m.id && m.open !== false) link(k, 'character:' + m.id, 'crew'); }); } catch (e) {}
      }
    });
    if (cfg.story) arr('storyArcs').forEach(function (a) {
      var k = 'story:' + a.id; if (!byKey[k]) return;
      list(a, 'characters').forEach(function (id) { link(k, 'character:' + id, 'arc'); });
      list(a, 'connect').forEach(function (id) { link(k, byId(id), 'link'); });
    });
    if (!cfg.lonely) nodes = nodes.filter(function (n) { return n.deg > 0; });
    nodes.slice().sort(function (x, y) { return y.deg - x.deg; }).slice(0, 14).forEach(function (n) { n.top = true; });
    var maxDeg = 1; nodes.forEach(function (n) { if (n.deg > maxDeg) maxDeg = n.deg; });
    nodes.forEach(function (n) {
      n.r = 9 + Math.sqrt(n.deg / maxDeg) * 19;
      var p = posCache[n.k];
      if (p) { n.x = p.x; n.y = p.y; }
      else { // стартовая раскладка: секторы по типу + детерминированный разброс
        var ti = Object.keys(TYPES).indexOf(n.type), ang = ti * Math.PI / 2 + hash(n.k) * Math.PI * 1.2, rad = 40 + hash(n.k + 'r') * 260 * (1 - n.deg / maxDeg * 0.7);
        n.x = Math.cos(ang) * rad; n.y = Math.sin(ang) * rad;
      }
      n.vx = 0; n.vy = 0;
    });
    G = { nodes: nodes, edges: edges, byKey: byKey };
    alpha = 1;
    // Первая раскладка сразу, без «разлёта» на глазах (до ~0,6 с).
    var fresh = nodes.some(function (n) { return !posCache[n.k]; });
    if (fresh) { var t0 = Date.now(); while (alpha > 0.05 && Date.now() - t0 < 600) tick(); alpha = Math.min(alpha, 0.15); }
    else alpha = 0.2;
  }

  /* ---------- Раскладка (силы) ---------- */
  var alpha = 0;
  function tick() {
    var N = G.nodes, E = G.edges, i, j, a, b, dx, dy, d2, d, f;
    var rep = 1100, cut2 = 420 * 420;
    for (i = 0; i < N.length; i++) {
      a = N[i];
      for (j = i + 1; j < N.length; j++) {
        b = N[j]; dx = a.x - b.x; dy = a.y - b.y; d2 = dx * dx + dy * dy;
        if (d2 > cut2) continue; if (d2 < 1) { dx = Math.random() - .5; dy = Math.random() - .5; d2 = 1; }
        var min = a.r + b.r + 14;
        f = rep / d2; if (d2 < min * min) f += (min - Math.sqrt(d2)) * 0.25 / Math.sqrt(d2);
        f *= alpha; a.vx += dx * f; a.vy += dy * f; b.vx -= dx * f; b.vy -= dy * f;
      }
    }
    for (i = 0; i < E.length; i++) {
      a = E[i].a; b = E[i].b; dx = b.x - a.x; dy = b.y - a.y; d = Math.sqrt(dx * dx + dy * dy) || 1;
      var L = 34 + a.r + b.r + (E[i].kind === 'arc' ? 60 : 0);
      var s = E[i].kind === 'arc' ? 0.02 : 0.07;
      f = (d - L) * s * alpha / d; dx *= f; dy *= f;
      var wa = b.deg / (a.deg + b.deg), wb = 1 - wa;
      a.vx += dx * wa; a.vy += dy * wa; b.vx -= dx * wb; b.vy -= dy * wb;
    }
    for (i = 0; i < N.length; i++) {
      a = N[i];
      a.vx -= a.x * 0.009 * alpha; a.vy -= a.y * 0.009 * alpha;
      if (a.fixed) { a.vx = a.vy = 0; continue; }
      a.vx *= 0.6; a.vy *= 0.6;
      if (a.vx > 40) a.vx = 40; if (a.vx < -40) a.vx = -40; if (a.vy > 40) a.vy = 40; if (a.vy < -40) a.vy = -40;
      a.x += a.vx; a.y += a.vy;
    }
    alpha *= 0.99; if (alpha < 0.02) alpha = 0;
    layoutVer++;
  }

  /* ---------- Рисование ---------- */
  var root = null, cv = null, ctx = null, W = 0, H = 0, dpr = 1;
  var view = { x: 0, y: 0, k: 0.6 };
  var sel = null, hover = null, dirty = true, raf = 0, imgs = {};
  function img(n) {
    if (!n.img) return null;
    var o = imgs[n.img];
    if (!o) { o = imgs[n.img] = new Image(); o.decoding = 'async'; o.onload = function () { dirty = true; loop(); }; o.onerror = function () { o.bad = true; }; o.src = n.img; }
    return o.complete && o.naturalWidth && !o.bad ? o : null;
  }
  
  function toWorld(sx, sy) { return [(sx - W / 2 - view.x) / view.k, (sy - H / 2 - view.y) / view.k]; }
  /* ---------- Кластеры: издалека близкие точки сливаются в одну ---------- */
  var layoutVer = 0, clCache = { key: '', items: null, of: null };
  function clR(cnt) { return (12 + Math.sqrt(cnt) * 4.6) / view.k; }
  function clusters() {
    var Rw = 58 / view.k, lvl = Math.round(Math.log(Rw) / Math.LN2 * 2) / 2, R = Math.pow(2, lvl);
    var key = lvl + '|' + (sel ? sel.k : '') + '|' + layoutVer + '|' + G.nodes.length;
    if (clCache.key === key) return clCache;
    var items = [], of = {};
    var keep = {}; if (sel) { keep[sel.k] = 1; sel.nb.forEach(function (n) { keep[n.k] = 1; }); }
    if (R <= 26) { G.nodes.forEach(function (n) { var it = { n: n }; items.push(it); of[n.k] = it; }); clCache = { key: key, items: items, of: of }; return clCache; }
    var grid = {}, cell = R;
    G.nodes.forEach(function (n) { var gk = Math.floor(n.x / cell) + ',' + Math.floor(n.y / cell); (grid[gk] = grid[gk] || []).push(n); });
    var order = G.nodes.slice().sort(function (a, b) { return b.deg - a.deg || (a.k < b.k ? -1 : 1); });
    var used = {};
    order.forEach(function (s) {
      if (used[s.k]) return; used[s.k] = 1;
      if (keep[s.k]) { var it0 = { n: s }; items.push(it0); of[s.k] = it0; return; }
      var mem = [s], gx = Math.floor(s.x / cell), gy = Math.floor(s.y / cell);
      for (var dx = -1; dx <= 1; dx++) for (var dy = -1; dy <= 1; dy++) {
        (grid[(gx + dx) + ',' + (gy + dy)] || []).forEach(function (n) {
          if (used[n.k] || keep[n.k]) return;
          var ex = n.x - s.x, ey = n.y - s.y; if (ex * ex + ey * ey < R * R) { used[n.k] = 1; mem.push(n); }
        });
      }
      var it;
      if (mem.length === 1) it = { n: s };
      else {
        var sx = 0, sy = 0, types = {}; mem.forEach(function (m) { sx += m.x; sy += m.y; types[m.type] = (types[m.type] || 0) + 1; });
        it = { cl: true, k: 'cl:' + s.k, top: s, mem: mem, x: sx / mem.length, y: sy / mem.length, types: types };
      }
      items.push(it); mem.forEach(function (m) { of[m.k] = it; });
    });
    clCache = { key: key, items: items, of: of };
    return clCache;
  }
  // Кадр иконки: как object-fit:cover + object-position x% y% + scale(z) вокруг той же точки
  function drawCrop(im, cx, cy, r, c) {
    c = c || { x: 50, y: 30, z: 100 };
    var g = window.__wkMapGeom ? window.__wkMapGeom(im.naturalWidth, im.naturalHeight, r * 2, c) : null;
    if (!g) { var s0 = (r * 2) / Math.min(im.naturalWidth, im.naturalHeight); g = { x: -(im.naturalWidth * s0 - r * 2) / 2, y: 0, w: im.naturalWidth * s0, h: im.naturalHeight * s0 }; }
    ctx.drawImage(im, cx - r + g.x, cy - r + g.y, g.w, g.h);
  }
  function draw() {
    dirty = false;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    if (!G || !G.nodes.length) return;
    var hov = hover && !hover.cl ? hover : null;
    var focus = sel || hov, nbSet = null;
    if (focus) { nbSet = {}; nbSet[focus.k] = 1; focus.nb.forEach(function (n) { nbSet[n.k] = 1; }); }
    var C = clusters(), of = C.of;
    ctx.save(); ctx.translate(W / 2 + view.x, H / 2 + view.y); ctx.scale(view.k, view.k);
    var lw = 1.1 / view.k, agg = {};
    G.edges.forEach(function (e) {
      var ia = of[e.a.k], ib = of[e.b.k]; if (!ia || !ib || ia === ib) return;
      if (ia.cl || ib.cl) {
        var ka = ia.cl ? ia.k : ia.n.k, kb = ib.cl ? ib.k : ib.n.k, kk = ka < kb ? ka + '|' + kb : kb + '|' + ka;
        var g = agg[kk] || (agg[kk] = { a: ia.cl ? ia : ia.n, b: ib.cl ? ib : ib.n, c: 0, on: false }); g.c++;
        if (focus && (e.a === focus || e.b === focus)) g.on = true;
        if (hover && hover.cl && (ia === hover || ib === hover)) g.hl = true;
        return;
      }
      var on = focus && (e.a === focus || e.b === focus);
      var base = e.kind === 'arc' ? 0.12 : 0.28;
      var al = focus ? (on ? 0.95 : 0.05) : base;
      ctx.strokeStyle = 'rgba(' + KIND[e.kind].c + ',' + al + ')';
      ctx.lineWidth = on ? lw * 2.2 : lw;
      ctx.beginPath(); ctx.moveTo(e.a.x, e.a.y); ctx.lineTo(e.b.x, e.b.y); ctx.stroke();
    });
    Object.keys(agg).forEach(function (kk) {
      var g = agg[kk], al = focus ? (g.on ? 0.9 : 0.05) : (g.hl ? 0.75 : Math.min(0.5, 0.18 + g.c * 0.05));
      ctx.strokeStyle = g.on ? 'rgba(255,255,255,' + al + ')' : 'rgba(148,163,184,' + al + ')';
      ctx.lineWidth = lw * Math.min(6, 1 + Math.log(g.c) * 1.6) * (g.hl ? 1.4 : 1);
      ctx.beginPath(); ctx.moveTo(g.a.x, g.a.y); ctx.lineTo(g.b.x, g.b.y); ctx.stroke();
    });
    var vx0 = (-W / 2 - view.x) / view.k - 80, vx1 = (W / 2 - view.x) / view.k + 80, vy0 = (-H / 2 - view.y) / view.k - 80, vy1 = (H / 2 - view.y) / view.k + 80;
    var labels = [], clLabels = [];
    C.items.forEach(function (it) {
      if (it.cl) {
        if (it.x < vx0 || it.x > vx1 || it.y < vy0 || it.y > vy1) return;
        var r = clR(it.mem.length), dimC = !!nbSet;
        ctx.globalAlpha = dimC ? 0.22 : 1;
        ctx.beginPath(); ctx.arc(it.x, it.y, r, 0, Math.PI * 2); ctx.fillStyle = '#0d1420'; ctx.fill();
        var im = img(it.top);
        if (im) {
          ctx.save(); ctx.beginPath(); ctx.arc(it.x, it.y, r - 1 / view.k, 0, Math.PI * 2); ctx.clip();
          var iw = im.naturalWidth, ih = im.naturalHeight, sc = (r * 2) / Math.min(iw, ih), dw = iw * sc, dh = ih * sc;
          ctx.globalAlpha = (dimC ? 0.22 : 1) * 0.55; drawCrop(im, it.x, it.y, r, it.top.crop);
          ctx.restore(); ctx.globalAlpha = dimC ? 0.22 : 1;
          ctx.beginPath(); ctx.arc(it.x, it.y, r, 0, Math.PI * 2); ctx.fillStyle = 'rgba(8,12,20,.45)'; ctx.fill();
        }
        // кольцо из долей типов
        var a0 = -Math.PI / 2, tot = it.mem.length;
        ctx.lineWidth = 3.2 / view.k;
        Object.keys(TYPES).forEach(function (t) { var c = it.types[t]; if (!c) return; var a1 = a0 + c / tot * Math.PI * 2; ctx.strokeStyle = TYPES[t].c; ctx.beginPath(); ctx.arc(it.x, it.y, r, a0, a1); ctx.stroke(); a0 = a1; });
        if (hover === it) { ctx.lineWidth = 2 / view.k; ctx.strokeStyle = '#fff'; ctx.beginPath(); ctx.arc(it.x, it.y, r + 4 / view.k, 0, Math.PI * 2); ctx.stroke(); }
        ctx.font = '800 ' + (Math.max(11, Math.min(18, 9 + Math.sqrt(tot) * 1.6)) / view.k) + 'px Onest,system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillStyle = '#fff'; ctx.fillText(String(tot), it.x, it.y + 0.5 / view.k);
        ctx.globalAlpha = 1;
        if (!dimC) clLabels.push(it);
        return;
      }
      var n = it.n;
      if (n.x < vx0 || n.x > vx1 || n.y < vy0 || n.y > vy1) return;
      var dim = nbSet && !nbSet[n.k];
      var col = TYPES[n.type].c, sr = n.r * view.k;
      ctx.globalAlpha = dim ? 0.18 : 1;
      ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.fillStyle = '#0d1420'; ctx.fill();
      var im2 = sr >= 7 ? img(n) : null;
      if (im2) {
        ctx.save(); ctx.beginPath(); ctx.arc(n.x, n.y, n.r - 1, 0, Math.PI * 2); ctx.clip();
        drawCrop(im2, n.x, n.y, n.r, n.crop);
        ctx.restore();
      } else if (sr >= 9) {
        ctx.font = (n.r * 0.95) + 'px system-ui,"Apple Color Emoji","Segoe UI Emoji",sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillStyle = '#fff'; ctx.fillText(TYPES[n.type].ico, n.x, n.y + n.r * 0.05);
      } else { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(n.x, n.y, n.r * 0.55, 0, Math.PI * 2); ctx.fill(); }
      ctx.lineWidth = (n === sel ? 4 : n === hover ? 3 : 2) / view.k;
      ctx.strokeStyle = n === sel ? '#fff' : col;
      ctx.beginPath(); ctx.arc(n.x, n.y, n.r + (n === sel ? 2 / view.k : 0), 0, Math.PI * 2); ctx.stroke();
      ctx.globalAlpha = 1;
      var show = n === sel || n === hover || (nbSet && nbSet[n.k]) || (!nbSet && (sr >= 14 || n.top || (view.k > 1.1 && sr >= 9)));
      if (show && !dim) labels.push(n);
    });
    // подписи поверх, с подложкой
    var fs = 12 / view.k;
    ctx.font = '600 ' + fs + 'px Onest,system-ui,-apple-system,Segoe UI,Roboto,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    function tag(x, y, t, strong) {
      var w = ctx.measureText(t).width;
      ctx.fillStyle = 'rgba(6,10,18,.78)'; roundRect(x - w / 2 - 5 / view.k, y - 2 / view.k, w + 10 / view.k, fs + 5 / view.k, 5 / view.k); ctx.fill();
      ctx.fillStyle = strong ? '#fff' : '#e5edf7'; ctx.fillText(t, x, y);
    }
    labels.forEach(function (n) { tag(n.x, n.y + n.r + 4 / view.k, n.name.length > 26 ? n.name.slice(0, 25) + '…' : n.name, n === sel); });
    clLabels.sort(function (a, b) { return b.mem.length - a.mem.length; }).slice(0, 12).forEach(function (it) {
      var nm = it.top.name.length > 18 ? it.top.name.slice(0, 17) + '…' : it.top.name;
      tag(it.x, it.y + clR(it.mem.length) + 4 / view.k, nm + ' и ещё ' + (it.mem.length - 1), hover === it);
    });
    ctx.restore();
  }
  function flyBox(list) {
    var x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    list.forEach(function (p) { x0 = Math.min(x0, p.x - p.r); x1 = Math.max(x1, p.x + p.r); y0 = Math.min(y0, p.y - p.r); y1 = Math.max(y1, p.y + p.r + 24); });
    var k = Math.min(2.2, Math.max(view.k * 1.6, Math.min((W - 80) / (x1 - x0 || 1), (H - 80) / (y1 - y0 || 1))));
    anim = { t0: performance.now(), d: 520, f: { x: view.x, y: view.y, k: view.k }, to: { x: -(x0 + x1) / 2 * k, y: -(y0 + y1) / 2 * k, k: k } }; loop();
  }
  function roundRect(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  var anim = null;
  function loop() {
    if (raf) return;
    raf = requestAnimationFrame(function step() {
      raf = 0;
      if (!root || !root.isConnected || root.offsetParent === null && !root.classList.contains('is-full')) return;
      if (alpha > 0) { for (var i = 0; i < 3 && alpha > 0; i++) tick(); dirty = true; if (!alpha) saveSoon(); }
      if (anim) { var t = Math.min(1, (performance.now() - anim.t0) / anim.d), e = 1 - Math.pow(1 - t, 3); view.x = anim.f.x + (anim.to.x - anim.f.x) * e; view.y = anim.f.y + (anim.to.y - anim.f.y) * e; view.k = anim.f.k + (anim.to.k - anim.f.k) * e; dirty = true; if (t >= 1) anim = null; }
      if (dirty) draw();
      if (alpha > 0 || anim) loop();
    });
  }
  function redraw() { dirty = true; loop(); }
  var saveT = 0;
  function saveSoon() { clearTimeout(saveT); saveT = setTimeout(function () { if (G) G.nodes.forEach(function (n) { posCache[n.k] = { x: n.x, y: n.y }; }); }, 300); }
  function flyNb(n) {
    var pts = [n].concat(n.nb), x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    pts.forEach(function (p) { x0 = Math.min(x0, p.x - p.r); x1 = Math.max(x1, p.x + p.r); y0 = Math.min(y0, p.y - p.r - 6); y1 = Math.max(y1, p.y + p.r + 26); });
    var side = W > 760 ? 350 : 0, bottom = W <= 760 ? H * 0.5 : 0, aw = W - side - 60, ah = H - bottom - 60;
    var k = Math.min(1.8, Math.max(0.35, Math.min(aw / (x1 - x0 || 1), ah / (y1 - y0 || 1))));
    var cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    anim = { t0: performance.now(), d: 550, f: { x: view.x, y: view.y, k: view.k }, to: { x: -cx * k - side / 2, y: -cy * k - bottom / 2, k: k } }; loop();
  }
  
  function fit() {
    if (!G || !G.nodes.length) return;
    var x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    G.nodes.forEach(function (n) { x0 = Math.min(x0, n.x - n.r); x1 = Math.max(x1, n.x + n.r); y0 = Math.min(y0, n.y - n.r); y1 = Math.max(y1, n.y + n.r); });
    var k = Math.min(2, Math.max(0.15, Math.min((W - 40) / (x1 - x0 || 1), (H - 40) / (y1 - y0 || 1))));
    anim = { t0: performance.now(), d: 450, f: { x: view.x, y: view.y, k: view.k }, to: { x: -(x0 + x1) / 2 * k, y: -(y0 + y1) / 2 * k, k: k } }; loop();
  }
  function fitNow() { fit(); if (anim) { view = anim.to; anim = null; } redraw(); }
  function hit(sx, sy) {
    var p = toWorld(sx, sy), best = null, bd = Infinity;
    if (!G) return null;
    clusters().items.forEach(function (it) {
      var x = it.cl ? it.x : it.n.x, y = it.cl ? it.y : it.n.y, rr = it.cl ? clR(it.mem.length) : Math.max(it.n.r, 10 / view.k);
      var dx = x - p[0], dy = y - p[1], d = dx * dx + dy * dy; if (d <= rr * rr && d < bd) { bd = d; best = it.cl ? it : it.n; }
    });
    return best;
  }

  /* ---------- Карточка выбранной статьи ---------- */
  function openArticle(n) {
    if (!n) return;
    exitFull();
    setTimeout(function () {
      try {
        if (n.type === 'character') openCharacterArticle(n.id);
        else if (n.type === 'fruit') openFruitArticle(n.id, 'fruits');
        else if (n.type === 'useful') openUsefulArticle(n.id);
        else if (n.type === 'story') openStoryArticle(n.id);
      } catch (e) { console.warn(e); }
    }, 30);
  }
  function select(n, fly) {
    sel = n; redraw();
    var card = root.querySelector('.wk-at-card');
    if (!n) { card.hidden = true; return; }
    var T = TYPES[n.type];
    var groups = {};
    G.edges.forEach(function (e) { if (e.a !== n && e.b !== n) return; var o = e.a === n ? e.b : e.a; (groups[e.kind] = groups[e.kind] || []).push(o); });
    var order = ['crew', 'fruit', 'link', 'arc'], GN = { crew: 'Команда', fruit: 'Плод / владелец', link: 'Связи', arc: 'Арки' };
    card.innerHTML = '<button type="button" class="wk-at-x" data-at-close aria-label="Закрыть">✕</button>'
      + '<div class="wk-at-top">' + (n.img ? '<img alt="" src="' + esc(n.img) + '">' : '<span class="wk-at-ph">' + T.ico + '</span>')
      + '<div><small style="color:' + T.c + '">' + T.ico + ' ' + esc(T.one) + (n.sub ? ' · ' + esc(n.sub) : '') + '</small><b>' + esc(n.name) + '</b><span>' + n.deg + ' ' + plural(n.deg, 'связь', 'связи', 'связей') + '</span></div></div>'
      + '<button type="button" class="wk-at-open" data-at-open>Открыть статью →</button>'
      + '<div class="wk-at-nb">' + order.filter(function (k) { return groups[k]; }).map(function (k) {
        return '<h4>' + GN[k] + ' <i>' + groups[k].length + '</i></h4><div>' + groups[k].sort(function (a, b) { return b.deg - a.deg; }).map(function (o) {
          return '<button type="button" data-at-go="' + esc(o.k) + '" style="--c:' + TYPES[o.type].c + '">' + (o.img ? '<img alt="" src="' + esc(o.img) + '">' : '<span>' + TYPES[o.type].ico + '</span>') + esc(o.name) + '</button>';
        }).join('') + '</div>';
      }).join('') + '</div>';
    card.hidden = false; card.scrollTop = 0;
    if (fly) flyNb(n);
  }
  function plural(n, a, b, c) { var m = n % 10, h = n % 100; return m === 1 && h !== 11 ? a : m >= 2 && m <= 4 && (h < 10 || h >= 20) ? b : c; }

  /* ---------- Полноэкранный режим ---------- */
  function isFull() { return root && root.classList.contains('is-full'); }
  function enterFull() {
    root.classList.add('is-full'); document.documentElement.classList.add('wk-at-lock');
    try { if (root.requestFullscreen && !document.fullscreenElement) root.requestFullscreen().catch(function () {}); } catch (e) {}
    setFullBtn(); setTimeout(resize, 60);
  }
  function exitFull() {
    if (!root) return;
    root.classList.remove('is-full'); document.documentElement.classList.remove('wk-at-lock');
    try { if (document.fullscreenElement) document.exitFullscreen().catch(function () {}); } catch (e) {}
    setFullBtn(); setTimeout(resize, 60);
  }
  function setFullBtn() { var b = root && root.querySelector('[data-at-full]'); if (b) { var f = isFull(); b.innerHTML = f ? '⤡ Свернуть' : '⛶ На весь экран'; b.setAttribute('aria-pressed', String(f)); } }
  document.addEventListener('fullscreenchange', function () { if (!document.fullscreenElement && isFull()) { root.classList.remove('is-full'); document.documentElement.classList.remove('wk-at-lock'); setFullBtn(); setTimeout(resize, 60); } });

  function resize() {
    if (!cv) return;
    var st = cv.parentNode.getBoundingClientRect();
    W = Math.max(200, st.width); H = Math.max(200, st.height); dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px';
    redraw();
  }

  /* ---------- Управление ---------- */
  function bind(stage) {
    var ptrs = {}, drag = null, pinch = null, moved = false, lastTap = { t: 0, n: null };
    function pt(e) { var r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
    cv.addEventListener('pointerdown', function (e) {
      cv.setPointerCapture(e.pointerId); var p = pt(e); ptrs[e.pointerId] = p; moved = false;
      var ids = Object.keys(ptrs);
      if (ids.length === 2) { var a = ptrs[ids[0]], b = ptrs[ids[1]]; pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), k: view.k, cx: (a[0] + b[0]) / 2, cy: (a[1] + b[1]) / 2, vx: view.x, vy: view.y }; drag = null; return; }
      var n = hit(p[0], p[1]); anim = null;
      drag = n && !n.cl ? { node: n, sx: p[0], sy: p[1] } : { cl: n || null, sx: p[0], sy: p[1], vx: view.x, vy: view.y };
    });
    cv.addEventListener('pointermove', function (e) {
      var p = pt(e);
      if (!ptrs[e.pointerId]) { var h = hit(p[0], p[1]); if (h !== hover) { hover = h; cv.style.cursor = h ? 'pointer' : 'grab'; redraw(); } return; }
      ptrs[e.pointerId] = p;
      if (pinch) {
        var ids = Object.keys(ptrs); if (ids.length < 2) return; var a = ptrs[ids[0]], b = ptrs[ids[1]];
        var k = Math.min(4, Math.max(0.12, pinch.k * Math.hypot(a[0] - b[0], a[1] - b[1]) / (pinch.d || 1)));
        var w = [(pinch.cx - W / 2 - pinch.vx) / pinch.k, (pinch.cy - H / 2 - pinch.vy) / pinch.k];
        var mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
        view.k = k; view.x = mx - W / 2 - w[0] * k; view.y = my - H / 2 - w[1] * k; moved = true; redraw(); return;
      }
      if (!drag) return;
      if (Math.abs(p[0] - drag.sx) + Math.abs(p[1] - drag.sy) > 5) moved = true;
      if (!moved) return;
      if (drag.node) { var wp = toWorld(p[0], p[1]); drag.node.x = wp[0]; drag.node.y = wp[1]; drag.node.fixed = true; layoutVer++; if (alpha < 0.12) alpha = 0.12; cv.style.cursor = 'grabbing'; loop(); }
      else { view.x = drag.vx + p[0] - drag.sx; view.y = drag.vy + p[1] - drag.sy; cv.style.cursor = 'grabbing'; redraw(); }
    });
    function up(e) {
      var p = ptrs[e.pointerId]; delete ptrs[e.pointerId];
      if (pinch) { if (Object.keys(ptrs).length < 2) pinch = null; return; }
      if (drag && !moved && p && drag.cl) { flyBox(drag.cl.mem); haptic(5); drag = null; return; }
      if (drag && !moved && p) {
        var n = drag.node || null, now = Date.now();
        if (n && lastTap.n === n && now - lastTap.t < 380) { openArticle(n); lastTap = { t: 0, n: null }; }
        else { select(n, false); if (n) haptic(5); lastTap = { t: now, n: n }; }
      }
      if (drag && drag.node && moved) { drag.node.fixed = false; saveSoon(); }
      drag = null; cv.style.cursor = hover ? 'pointer' : 'grab';
    }
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('pointerleave', function () { if (hover && !drag) { hover = null; redraw(); } });
    cv.addEventListener('wheel', function (e) {
      e.preventDefault(); anim = null;
      var p = pt(e), w = toWorld(p[0], p[1]);
      var k = Math.min(4, Math.max(0.12, view.k * Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0018))));
      view.k = k; view.x = p[0] - W / 2 - w[0] * k; view.y = p[1] - H / 2 - w[1] * k; redraw();
    }, { passive: false });
    cv.addEventListener('dblclick', function (e) { var p = pt(e), n = hit(p[0], p[1]); if (n && !n.cl) openArticle(n); });
  }
  function zoomBy(f) { var k = Math.min(4, Math.max(0.12, view.k * f)); anim = { t0: performance.now(), d: 250, f: { x: view.x, y: view.y, k: view.k }, to: { x: view.x * k / view.k, y: view.y * k / view.k, k: k } }; loop(); }

  /* ---------- Поиск ---------- */
  function norm(s) { return String(s || '').toLocaleLowerCase('ru').replace(/ё/g, 'е'); }
  function search(q) {
    var box = root.querySelector('.wk-at-sug'); q = norm(q).trim();
    if (!q || !G) { box.hidden = true; box.innerHTML = ''; return; }
    var res = G.nodes.filter(function (n) { return norm(n.name).indexOf(q) >= 0; }).sort(function (a, b) { return (norm(a.name).indexOf(q) === 0 ? 0 : 1) - (norm(b.name).indexOf(q) === 0 ? 0 : 1) || b.deg - a.deg; }).slice(0, 8);
    box.innerHTML = res.length ? res.map(function (n, i) { return '<button type="button" data-at-go="' + esc(n.k) + '"' + (i === 0 ? ' class="is-first"' : '') + '><span style="color:' + TYPES[n.type].c + '">' + TYPES[n.type].ico + '</span>' + esc(n.name) + '<small>' + n.deg + '</small></button>'; }).join('') : '<div class="wk-at-none">Не нашлось. Может, статья ещё закрыта спойлером или без связей.</div>';
    box.hidden = false;
  }

  /* ---------- Вкладка ---------- */
  function counts() { return G ? G.nodes.length + ' ' + plural(G.nodes.length, 'статья', 'статьи', 'статей') + ' · ' + G.edges.length + ' ' + plural(G.edges.length, 'связь', 'связи', 'связей') : ''; }
  function render(pane) {
    pane.innerHTML = '<div class="wk-pane-head"><div><h2>Карта мира</h2><p>Все открытые тебе статьи и связи между ними. Тяни и приближай: издалека соседние статьи собираются в группы с числом, вблизи расходятся. Нажми на группу — карта приблизится к ней; на кружок — увидишь связи; двойное нажатие откроет статью.</p></div></div>'
      + '<div class="wk-atlas">'
      + '<div class="wk-at-bar">'
      + '<label class="wk-at-search"><span aria-hidden="true">⌕</span><input type="search" placeholder="Найти на карте…" autocomplete="off" aria-label="Найти статью на карте"><div class="wk-at-sug" hidden></div></label>'
      + '<div class="wk-at-types">' + Object.keys(TYPES).map(function (t) { return '<button type="button" data-at-type="' + t + '" aria-pressed="' + !!cfg[t] + '" style="--c:' + TYPES[t].c + '"><i></i>' + TYPES[t].n + '</button>'; }).join('')
      + '<button type="button" data-at-lonely aria-pressed="' + !!cfg.lonely + '" title="Показывать статьи без связей" style="--c:#94a3b8"><i></i>Без связей</button></div>'
      + '<div class="wk-at-acts"><span class="wk-at-count"></span><button type="button" data-at-shake title="Перестроить раскладку">⟲</button><button type="button" data-at-fit title="Показать всю карту">⊙</button><button type="button" data-at-full aria-pressed="false">⛶ На весь экран</button></div>'
      + '</div>'
      + '<div class="wk-at-stage"><canvas aria-label="Карта связей статей" role="img"></canvas>'
      + '<div class="wk-at-zoom"><button type="button" data-at-zoom="1.3" aria-label="Приблизить">+</button><button type="button" data-at-zoom="0.77" aria-label="Отдалить">−</button></div>'
      + '<div class="wk-at-legend">' + Object.keys(KIND).map(function (k) { return '<span><i style="background:rgb(' + KIND[k].c + ')"></i>' + KIND[k].n + '</span>'; }).join('') + '</div>'
      + '<aside class="wk-at-card" hidden></aside></div></div>';
    root = pane.querySelector('.wk-atlas'); cv = root.querySelector('canvas'); ctx = cv.getContext('2d');
    sel = null; hover = null;
    build(); root.querySelector('.wk-at-count').textContent = counts();
    bind(root.querySelector('.wk-at-stage'));
    if (window.ResizeObserver) new ResizeObserver(function () { resize(); }).observe(root.querySelector('.wk-at-stage'));
    resize();
    var first = !Object.keys(posCache).length;
    if (first) { fitNow(); }
    loop();
    root.addEventListener('click', function (e) {
      var t = e.target.closest('button'); if (!t || !root.contains(t)) return;
      if (t.hasAttribute('data-at-type')) { var ty = t.getAttribute('data-at-type'); cfg[ty] = !cfg[ty]; t.setAttribute('aria-pressed', String(cfg[ty])); lsSet(cfg); rebuild(); }
      else if (t.hasAttribute('data-at-lonely')) { cfg.lonely = !cfg.lonely; t.setAttribute('aria-pressed', String(cfg.lonely)); lsSet(cfg); rebuild(); }
      else if (t.hasAttribute('data-at-full')) { isFull() ? exitFull() : enterFull(); }
      else if (t.hasAttribute('data-at-fit')) fit();
      else if (t.hasAttribute('data-at-shake')) { G.nodes.forEach(function (n) { n.x *= 0.6 + Math.random() * 0.8; n.y *= 0.6 + Math.random() * 0.8; }); var t0 = Date.now(); alpha = 1; while (alpha > 0.05 && Date.now() - t0 < 600) tick(); alpha = 0.1; fit(); }
      else if (t.hasAttribute('data-at-zoom')) zoomBy(Number(t.getAttribute('data-at-zoom')));
      else if (t.hasAttribute('data-at-close')) select(null);
      else if (t.hasAttribute('data-at-open')) openArticle(sel);
      else if (t.hasAttribute('data-at-go')) { var n = G.byKey[t.getAttribute('data-at-go')]; if (n && G.nodes.indexOf(n) >= 0) { select(n, true); var sg = root.querySelector('.wk-at-sug'); sg.hidden = true; root.querySelector('.wk-at-search input').blur(); } }
    });
    var inp = root.querySelector('.wk-at-search input');
    inp.addEventListener('input', function () { search(inp.value); });
    inp.addEventListener('focus', function () { if (inp.value) search(inp.value); });
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { var b = root.querySelector('.wk-at-sug .is-first'); if (b) b.click(); } else if (e.key === 'Escape') { inp.value = ''; search(''); } });
    if (!window.__wkAtDocBound) window.__wkAtDocBound = document.addEventListener('pointerdown', function (e) { if (root && !e.target.closest('.wk-at-search')) { var sg = root.querySelector('.wk-at-sug'); if (sg) sg.hidden = true; } }, true) || 1;
  }
  function rebuild() {
    if (G) G.nodes.forEach(function (n) { posCache[n.k] = { x: n.x, y: n.y }; });
    var keep = sel && sel.k; build(); sel = keep && G.byKey[keep] && G.nodes.indexOf(G.byKey[keep]) >= 0 ? G.byKey[keep] : null;
    if (!sel) root.querySelector('.wk-at-card').hidden = true; else select(sel);
    root.querySelector('.wk-at-count').textContent = counts(); alpha = 0.6; loop();
  }
  document.addEventListener('keydown', function (e) {
    if (!root || !root.isConnected || root.offsetParent === null && !isFull()) return;
    var t = e.target; if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
    if (e.key === 'Escape') { if (sel) select(null); else if (isFull()) exitFull(); }
    else if (e.key === '+' || e.key === '=') zoomBy(1.3);
    else if (e.key === '-') zoomBy(0.77);
    else if (e.key === 'Enter' && sel && isFull()) openArticle(sel);
  });
  // Данные или прогресс поменялись — при следующем показе карта перестроится.
  window.__wkAtlasRebuild = function () { if (root && root.isConnected) rebuild(); };
  function reg() {
    if (typeof window.__wikiRegisterCabinTab !== 'function') return setTimeout(reg, 300);
    window.__wkAtlasRender = render;
    window.__wikiRegisterCabinTab({ key: 'atlas', icon: '🕸', label: 'Карта мира', pane: 'wkCabinPaneAtlas', render: render });
  }
  reg();
})();

