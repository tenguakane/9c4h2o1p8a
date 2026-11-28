/* wk-static-js v1114: wiki-card-style-v1-js */

(function () {
  'use strict'; var esc = __wkU.esc;
  var MAP_KEY = 'onePieceWikiMedalArtV1', STORAGE_KEY = 'onePieceWikiLocalContentV1', PRESETS_KEY = 'card:presets';
  var _rmC = null, _rmT = 0;
  function readMap() { var now = Date.now(); if (_rmC && now - _rmT < 400) return _rmC; var r; try { var v = JSON.parse(localStorage.getItem(MAP_KEY) || '{}'); r = v && typeof v === 'object' ? v : {}; } catch (e) { r = {}; } _rmC = r; _rmT = now; return r; }
  function writeMap(map) {
    _rmC = null;
    try { localStorage.setItem(MAP_KEY, JSON.stringify(map)); } catch (e) {}
    try { var raw = localStorage.getItem(STORAGE_KEY); if (raw) { var d = JSON.parse(raw); d.medalArt = map; d.updatedAt = new Date().toISOString(); localStorage.setItem(STORAGE_KEY, JSON.stringify(d)); } } catch (e) {}
  }
  function parse(v) { if (!v) return {}; if (typeof v === 'object') return v; try { var o = JSON.parse(String(v)); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } }
  
  function hashNum(s) { var h = 2166136261; s = String(s || ''); for (var i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; }
  function rng(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  var SPEED = { slow: 1.8, '': 1, fast: 0.55 };
  var MOTION_T = { up: 5.5, down: 7, float: 6, burst: 2.8, twinkle: 2.8, wind: 3.6, trickle: 6, glass: 5.5, pop: 4.6, eye: 6 };
  var SHAPE_COLOR = { bubble: '#9fdcff', ember: '#ff6a1a', shard: '#cfe9ff', diamond: '#7fe7ff', sand: '#e3b973', smoke: '#9aa3b2', drop: '#dff1ff', blood: '#8e0012', rainline: '#cfe8ff', petal: '#ff9cc4', leaf: '#6fcf4f', coin: '#ffcf4a', berry: '#ffd36b', flame: '#ff8a1f', dot: '#ff8a1f', firefly: '#d9ff6b', eye: '#e02020', scrap: '#9aa4b0' };
  var LIB = ['wk-fx-a', 'wk-fx-b', 'wk-amb-a', 'wk-amb-b', 'wk-amb-p', 'wk-amb-fx'];
  function libLayers(el) { return Array.prototype.filter.call(el.children, function (c) { return LIB.some(function (k) { return c.classList.contains(k); }); }); }
  function animatesFilter(n) { try { return n.getAnimations().some(function (a) { return a.effect && a.effect.getKeyframes().some(function (k) { return 'filter' in k; }); }); } catch (e) { return false; } }

  /* ---------- Библиотечные эффекты: оттенок, насыщенность, сила, скорость ---------- */
  function tuneLibrary(el, st) {
    var hue = Number(st.hue) || 0, sat = st.sat == null ? 100 : Number(st.sat), pow = st.pow == null ? 100 : Number(st.pow);
    var need = hue || sat !== 100 || pow !== 100;
    libLayers(el).forEach(function (n) {
      n.style.removeProperty('filter');
      if (!need || animatesFilter(n)) return;
      var orig = getComputedStyle(n).filter; if (!orig || orig === 'none') orig = '';
      var f = (hue ? 'hue-rotate(' + hue + 'deg) ' : '') + (sat !== 100 ? 'saturate(' + (sat / 100) + ') ' : '') + (pow < 100 ? 'opacity(' + (pow / 100) + ') ' : pow > 100 ? 'brightness(' + (pow / 100) + ') saturate(' + (1 + (pow - 100) / 200) + ') ' : '');
      n.style.setProperty('filter', (f + orig).trim(), 'important');
    });
    var rate = st.spd == null || st.spd === '' ? 1 : Number(st.spd) / 100;
    if (rate === 1) el.removeAttribute('data-cs-rate'); else el.setAttribute('data-cs-rate', String(rate));
    libLayers(el).forEach(function (n) { try { n.getAnimations({ subtree: true }).forEach(function (a) { a.playbackRate = rate; }); } catch (e) {} });
  }
  // Новые CSS-анимации (например, при наведении) получают ту же скорость.
  document.addEventListener('animationstart', function (e) {
    var t = e.target; if (!t || !t.closest) return;
    var host = t.closest('[data-cs-rate]'); if (!host || t === host || t.closest('.wk-cs')) return;
    var layer = t.closest('.wk-fx-a,.wk-fx-b,.wk-amb-a,.wk-amb-b,.wk-amb-p,.wk-amb-fx'); if (!layer || layer.parentElement !== host && !(layer.parentElement && layer.parentElement.classList.contains('wk-amb-fx') && layer.parentElement.parentElement === host)) return;
    var rate = Number(host.getAttribute('data-cs-rate')); if (!isFinite(rate)) return;
    try { t.getAnimations().forEach(function (a) { if (a.animationName === e.animationName) a.playbackRate = rate; }); } catch (err) {}
  }, true);

  /* ---------- Свои слои ---------- */
  // Песок — как в «Песчаной буре»: три слоя мелких песчинок и смазанных в движении штрихов летят с разной скоростью, плюс порывы пыли
  function hexOf(c, d) { return /^#[0-9a-f]{6}$/i.test(c || '') ? c : d; }
  function mixHex(a, b, t) { var x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16); function ch(sh) { return Math.round(((x >> sh) & 255) * (1 - t) + ((y >> sh) & 255) * t); } return '#' + ((1 << 24) | (ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).slice(1); }
  function sandTile(R, w, h, cnt, cols, k) {
    var o = '';
    function put(x, y, body) { o += body(x, y); if (x < 8) o += body(x + w, y); if (x > w - 8) o += body(x - w, y); }
    for (var i = 0; i < cnt; i++) {
      var col = cols[Math.floor(R() * cols.length)], op = (0.35 + R() * 0.6).toFixed(2);
      if (R() < 0.38) { var rx = ((1.6 + R() * 2) * k).toFixed(2), ry = ((0.3 + R() * 0.26) * k).toFixed(2); put(R() * w, R() * h, function (x, y) { return "<ellipse cx='" + x.toFixed(1) + "' cy='" + y.toFixed(1) + "' rx='" + rx + "' ry='" + ry + "' fill='" + col + "' opacity='" + op + "'/>"; }); }
      else { var r = ((0.5 + R() * 0.5) * k).toFixed(2); put(R() * w, R() * h, function (x, y) { return "<circle cx='" + x.toFixed(1) + "' cy='" + y.toFixed(1) + "' r='" + r + "' fill='" + col + "' opacity='" + op + "'/>"; }); }
    }
    return 'url("data:image/svg+xml,' + encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 " + w + " " + h + "'>" + o + "</svg>") + '")';
  }
  function sandHTML(p, seed) {
    var R = rng(hashNum('sand:' + seed + ':' + JSON.stringify(p)));
    var base = hexOf(p.c, '#e3b973'), cols = [mixHex(base, '#fff2d0', .55), mixHex(base, '#ffffff', .25), base, mixHex(base, '#000000', .12), mixHex(base, '#ffe7b0', .4)];
    if (p.c === 'rainbow') cols = ['#ff6b6b', '#ffd36b', '#7cf06a', '#4fb8ff', '#c58cff'];
    var n = Math.max(3, Math.min(40, Number(p.n) || 14)), k = (Number(p.size) || 100) / 100, sp = SPEED[p.sp || ''] || 1, mo = p.mo || 'wind';
    var ang = mo === 'down' ? 74 : mo === 'up' ? -74 : 6;
    var out = '';
    [[220, 110, 1, .92, .95], [160, 80, .78, .72, .7], [120, 60, .56, .55, .55]].forEach(function (L) {
      out += '<i class="sl" style="--img:' + sandTile(R, L[0], L[1], Math.round(n * 4.2 * L[0] * L[1] / 24200), cols, L[2] * k).replace(/"/g, '&quot;') + ';--tw:' + L[0] + 'px;--th:' + L[1] + 'px;--ang:' + ang + 'deg;--dur:' + (L[4] * sp).toFixed(2) + 's;opacity:' + L[3] + '"></i>';
    });
    if (ang === 6) for (var g = 0; g < 3; g++) { var t = (2.8 + R() * 1.8) * sp; out += '<i class="sg" style="--y:' + (15 + R() * 70).toFixed(1) + '%;--t:' + t.toFixed(2) + 's;--d:' + (-R() * t).toFixed(2) + 's;--s:' + (0.8 + R() * 0.5).toFixed(2) + ';--pc:' + (p.c === 'rainbow' || p.c === 'accent' ? '#f5cd87' : cols[1]) + '"></i>'; }
    return out;
  }
  function shapesOf(p) { var a = [(p && p.shape) || 'sparkle'].concat(String((p && p.more) || '').split(',').filter(Boolean)), o = []; a.forEach(function (x) { if (o.indexOf(x) < 0) o.push(x); }); return o; }
  function partsHTML(p, seed) {
    if ((p.shape || '') === 'sand') return sandHTML(p, seed);
    var R = rng(hashNum('cs:' + seed + ':' + JSON.stringify(p)));
    var n = Math.max(3, Math.min(40, Number(p.n) || 14)), shape = p.shape || 'sparkle', mo = p.mo || 'up';
    if (shape === 'eye') mo = 'eye';
    var base = (MOTION_T[mo] || 5) * (SPEED[p.sp || ''] || 1) * (shape === 'rainline' && mo === 'down' ? .22 : shape === 'smoke' ? 1.5 : 1), out = '';
    for (var i = 0; i < n; i++) {
      var x = 4 + R() * 92, y = 4 + R() * 92, dx = 0, dy = 0, ex = '';
      if (shape === 'eye') { var x2 = 6 + R() * 88, y2 = 6 + R() * 88, x3 = 6 + R() * 88, y3 = 6 + R() * 88; ex = ';--bx:' + (x2 - x).toFixed(1) + '%;--by:' + (y2 - y).toFixed(1) + '%;--cx:' + (x3 - x).toFixed(1) + '%;--cy:' + (y3 - y).toFixed(1) + '%'; }
      if (mo === 'up') { y = 104; dx = (R() * 2 - 1) * 14; }
      else if (mo === 'down') { y = -6; dx = (R() * 2 - 1) * 14; }
      else if (mo === 'float') { dx = (R() * 2 - 1) * 10; dy = (R() * 2 - 1) * 8; }
      var slide = mo === 'trickle' || (mo === 'glass' && R() < .3);
      if (slide) { y = 3 + R() * 60; dx = (R() * 2 - 1) * 1.2; dy = 18 + R() * 30; }
      else if (mo === 'wind') { x = -6; y = 4 + R() * 92; dy = (R() * 2 - 1) * 12; }
      else if (mo === 'burst') { x = 50 + (R() * 2 - 1) * 6; y = 50 + (R() * 2 - 1) * 6; var a = R() * Math.PI * 2, d = 38 + R() * 30; dx = Math.cos(a) * d; dy = Math.sin(a) * d; }
      var t = base * (0.75 + R() * 0.55), del = -R() * t * (shape === 'eye' ? 3 : 1);
      var col = p.c === 'rainbow' ? 'hsl(' + Math.round(R() * 360) + ',95%,66%)' : p.c === 'accent' ? 'var(--wk-acc,#ffd36b)' : (p.c || SHAPE_COLOR[shape] || '#ffd36b');
      if (shape === 'sand' && !p.c) col = 'hsl(' + (36 + R() * 10).toFixed(0) + ',' + (55 + R() * 20).toFixed(0) + '%,' + (60 + R() * 18).toFixed(0) + '%)';
      var sz = mo === 'glass' ? (slide ? 0.9 + R() * 0.6 : 0.35 + R() * 0.75) : (0.6 + R() * 0.75);
      if (mo === 'glass' && !slide) t = base * (1.6 + R() * 1.2);
      if (shape === 'sand') sz = 0.3 + R() * 0.95;
      if (shape === 'eye') sz = 0.7 + R() * 0.9;
      var cls = shape === 'ember' ? (R() < 0.6 ? 'ember' : 'ash') : shape;
      var vars = '--x:' + x.toFixed(1) + '%;--y:' + y.toFixed(1) + '%;--dx:' + dx.toFixed(1) + '%;--dy:' + dy.toFixed(1) + '%;--t:' + t.toFixed(2) + 's;--d:' + (-R() * t).toFixed(2) + 's;--s:' + sz.toFixed(2) + ';--r:' + (shape === 'eye' ? Math.round(R() * 24 - 12) : Math.round(R() * 360)) + 'deg;--pc:' + col + ex;
      if (slide && (shape === 'drop' || shape === 'blood')) out += '<i class="m-trail" style="' + vars + ';--tc:' + (shape === 'blood' ? 'color-mix(in srgb,' + col + ' 75%,transparent)' : 'rgba(255,255,255,.16)') + '"><s></s></i>';
      out += '<i class="m-' + mo + (slide && mo === 'glass' ? ' is-slide' : '') + '" style="' + vars + '"><b class="sh-' + cls + '"></b></i>';
    }
    return out;
  }
  var DUR = { pulse: { slow: '3.4s', '': '2s', fast: '1.1s' }, shine: { slow: '5s', '': '3s', fast: '1.7s' }, frame: { slow: '7s', '': '4s', fast: '2s' } };
  function buildLayers(el, st, seed) {
    var host = el.querySelector(':scope > .wk-cs');
    var any = (st.pulse && st.pulse.on) || (st.shine && st.shine.on) || (st.frame && st.frame.on) || (st.parts && st.parts.on) || (st.hit && st.hit.on) || (st.ring && st.ring.on) || (st.bolt && st.bolt.on) || (st.gun && st.gun.on) || (st.split && st.split.on) || (st.move && st.move.on);
    if (!any) { if (host) host.remove(); return; }
    var sig = JSON.stringify([st.pulse, st.shine, st.frame, st.parts, st.hit, st.ring, st.bolt, st.gun, st.split, st.move, seed]);
    var CK = function (o) { return o && o.show === 'click' ? ' wk-cs-click' : ''; };
    if (host && host.__sig === sig) return;
    if (!host) { host = document.createElement('span'); host.className = 'wk-cs'; host.setAttribute('aria-hidden', 'true'); el.appendChild(host); }
    host.__sig = sig;
    var h = '';
    if (st.pulse && st.pulse.on) h += '<span class="wk-cs-pulse' + CK(st.pulse) + '" style="--cs-pc:' + esc(st.pulse.c || '#ff5a5a') + ';--cs-pt:' + DUR.pulse[st.pulse.sp || ''] + '"></span>';
    if (st.shine && st.shine.on) { var shc = st.shine.c || '#ffffff'; var dark = /^#/.test(shc) && (function (hx) { hx = hx.replace('#', ''); if (hx.length === 3) hx = hx.replace(/./g, '$&$&'); var n = parseInt(hx, 16); return ((n >> 16) * .299 + ((n >> 8) & 255) * .587 + (n & 255) * .114) < 70; })(shc);
      h += '<span class="wk-cs-shine' + (st.shine.core ? ' is-core' : '') + CK(st.shine) + '" style="--cs-sc:' + esc(shc) + ';--cs-st:' + DUR.shine[st.shine.sp || ''] + ';--cs-so:' + ((st.shine.o == null ? 55 : Number(st.shine.o)) / 100) + ';--cs-sw:' + ({ thin: '3.5%', '': '7%', wide: '13%' }[st.shine.w || ''] || '7%') + ';--cs-sb:' + (dark ? 'multiply' : 'screen') + '"></span>'; }
    var natives = [];
    var rg = ringOf(st); if (rg) h += ringHTML(rg);
    if (st.parts && st.parts.on) shapesOf(st.parts).forEach(function (shp) {
      var pp = {}; Object.keys(st.parts).forEach(function (k) { pp[k] = st.parts[k]; }); pp.shape = shp;
      if (/^n:/.test(shp)) { natives.push(shp.slice(2)); h += '<span class="wk-cs-native' + CK(st.parts) + '" data-amb="' + esc(shp.slice(2)) + '" style="' + (Number(st.parts.hue) ? 'filter:hue-rotate(' + Number(st.parts.hue) + 'deg)' : '') + '"></span>'; }
      else h += '<span class="wk-cs-parts p-' + esc(shp) + (st.parts.glow ? ' is-glow' : '') + CK(st.parts) + '" style="--cs-ps:' + Math.round(10 * (Number(st.parts.size) || 100) / 100) + 'px">' + partsHTML(pp, seed) + '</span>';
    });
    if (st.bolt && st.bolt.on) { var bo = st.bolt; h += '<span class="wk-cs-bolt' + CK(bo) + '" data-c="' + esc(bo.c || '#9fd4ff') + '" data-every="' + esc(bo.every || 4) + '" data-len="' + esc(bo.len || 'mix') + '" data-from="' + esc(bo.from || 'top') + '" data-br="' + esc(bo.br || '') + '" data-flash="' + esc(bo.flash || '') + '" data-w="' + esc(bo.w || 2) + '"></span>'; }
    if (st.gun && st.gun.on) { var gu = st.gun; h += '<span class="wk-cs-gun' + CK(gu) + '" data-n="' + esc(gu.n || 3) + '" data-every="' + esc(gu.every || 4) + '" data-c="' + esc(gu.c || '#ffd36b') + '" data-holes="' + esc(gu.holes || '') + '" data-from="' + esc(gu.from || '') + '"></span>'; }
    if (st.move && st.move.on) { var mv = st.move; h += '<span class="wk-cs-move" data-kind="' + esc(mv.kind || 'rubber') + '" data-pow="' + esc(mv.pow || '') + '" data-every="' + esc(mv.every || 4) + '" data-trig="' + esc(mv.trig || '') + '"></span>'; }
    if (st.split && st.split.on) { var sp = st.split; h += '<span class="wk-cs-split" data-n="' + esc(sp.n || 4) + '" data-every="' + esc(sp.every || 6) + '" data-far="' + esc(sp.far || '') + '"></span>'; }
    if (st.hit && st.hit.on) {
      var every = Number(st.hit.every) || 5, dur = { short: .35, '': .7, long: 1.3 }[st.hit.dur || ''] || .7;
      var name = hitKeyframes(dur / every), ph = seed === 'preview' ? every - .4 : (hashNum('hit:' + seed) % 1000) / 1000 * every;
      var trig = st.hit.trig || '', anim = trig === 'click' ? '' : ';animation:' + name + ' ' + every + 's linear -' + ph.toFixed(2) + 's infinite';
      h += '<span class="wk-cs-hit k-' + esc(st.hit.kind || 'neg') + '" data-trig="' + esc(trig || 'timer') + '" data-dur="' + dur + '" style="--cs-hc:' + esc(st.hit.c || '#ff2a3d') + anim + '"></span>';
    }
    host.innerHTML = h;
    if (window.__wikiBoltScan) window.__wikiBoltScan();
    if (window.__wikiFx5Scan) window.__wikiFx5Scan();
    host.querySelectorAll('.wk-cs-native').forEach(function (nh, ni) { if (window.__wikiNativeParts) window.__wikiNativeParts(nh, natives[ni], 'cs:' + seed + ':' + ni, (Number(st.parts.nm) || 100) / 100, (Number(st.parts.nsp) || 100) / 100); });
  }
  // Эффект на обводке: кольцо заданной ширины, внутри — выбранное покрытие
  // Эффект на обводке. Цвета-«остановки» для перелива или вращения.
  var RING_STOPS = {
    holo: '#ff9ec4,#ffd86b,#7ef0c0,#7cc4ff,#c2a2ff,#ff9ec4',
    gold: '#7a5418,#f6dc8a,#fff3c4,#b8862e,#ffe9a8,#7a5418',
    silver: '#5d6676,#f2f6fb,#ffffff,#8892a3,#e6ebf2,#5d6676',
    rose: '#8a4a3f,#f7c6b5,#ffe3d8,#b06a5a,#ffd4c6,#8a4a3f',
    irid: '#5be0d0,#7c8cff,#d47cff,#ff8ab3,#ffd08a,#9cf0a0,#5be0d0',
    pearl: '#f6f2ff,#ffe3ef,#e3fff6,#e6ecff,#fff6e0,#f6f2ff',
    fire: '#ff3d00,#ff8a00,#ffd36b,#ff6a00,#ff3d00'
  };
  // Старая «Рамка-призма своих цветов» превращается в обводку: свои 3 цвета, вращение, сплошная
  function frameToRing(f) { return { on: true, type: 'custom', c: f.c1 || '#ff3d7f', c2: f.c2 || '#ffd36b', c3: f.c3 || '#4fb8ff', w: Number(f.w) || 2, mv: 'spin', sp: f.sp || '', mode: 'solid', edge: 'hard', o: 100 }; }
  function ringOf(st) { if (st.ring && st.ring.on) return st.ring; if (st.frame && st.frame.on) return frameToRing(st.frame); return null; }
  function ringHTML(r) {
    var type = r.type || 'holo', mode = r.mode || 'art', edge = r.edge || (mode === 'art' ? 'soft' : 'hard');
    var w = Math.max(1, Math.min(40, Number(r.w) || (mode === 'art' ? 14 : 4)));
    var mv = r.mv || (r.sp === 'off' ? 'tilt' : 'flow');
    var stops = type === 'custom' ? [r.c || '#ff3d7f', r.c2 || '#4fb8ff'].concat(r.c3 ? [r.c3] : []).concat([r.c || '#ff3d7f']).join(',') : (RING_STOPS[type] || RING_STOPS.holo);
    var bg;
    if (type === 'neon') bg = r.c || '#4ff0ff';
    else if (type === 'refractor') bg = 'repeating-linear-gradient(115deg,#ff5f8f 0 4px,#ffb35c 4px 8px,#ffe66b 8px 12px,#6bf0a5 12px 16px,#5cc8ff 16px 20px,#a98bff 20px 24px)';
    else if (mv === 'spin') bg = 'conic-gradient(from var(--wk-ang),' + stops + ')';
    else bg = (type === 'fire' ? 'linear-gradient(0deg,' : 'linear-gradient(115deg,') + stops + ',' + stops + ')';
    var dur = { slow: 9, '': 5, fast: 2.4 }[r.sp === 'off' ? '' : (r.sp || '')] || 5;
    if (mv === 'spin') dur = { slow: 7, '': 4, fast: 2 }[r.sp || ''] || 4;
    var anim = mv === 'tilt' ? 'none' : type === 'neon' ? 'wkCsNeonRing 2.4s ease-in-out infinite' : mv === 'spin' && type !== 'refractor' ? 'wkFxSpin ' + dur + 's linear infinite' : type === 'refractor' ? 'wkCsRefr ' + dur + 's linear infinite' : type === 'fire' ? 'wkCsRingUp ' + dur + 's linear infinite' : 'wkCsRing ' + dur + 's linear infinite';
    var o = (r.o == null ? (mode === 'art' ? 70 : 100) : Number(r.o)) / 100;
    var mb = mode === 'art' ? (type === 'gold' || type === 'silver' || type === 'rose' ? 'overlay' : 'screen') : 'normal';
    return '<span class="wk-cs-ring' + (r.show === 'click' ? ' wk-cs-click' : '') + ' t-' + esc(type) + ' m-' + esc(mode) + ' e-' + esc(edge) + '" style="--rw:' + w + 'px;--rbg:' + esc(bg) + ';--rc:' + esc(r.c || '#4ff0ff') + ';--ro:' + o + ';--rmb:' + mb + ';animation:' + anim + '"></span>';
  }
  // Удар по нажатию: короткая двойная вспышка один раз
  function playHit(hit) {
    if (!hit || !hit.isConnected) return;
    var d = Number(hit.getAttribute('data-dur')) || .7;
    hit.classList.remove('is-play'); void hit.offsetWidth; // перезапуск анимации
    hit.style.setProperty('--hd', (d + .15).toFixed(2) + 's');
    hit.classList.add('is-play');
    clearTimeout(hit.__hitT); hit.__hitT = setTimeout(function () { hit.classList.remove('is-play'); }, (d + .25) * 1000);
  }
  window.__wikiPlayHit = playHit;
  document.addEventListener('animationiteration', function (e) {
    var t = e.target; if (!t || !t.classList || e.pseudoElement) return;
    var R = Math.random;
    if (t.classList.contains('cw') && t.closest('.wk-amb-p')) { t.style.setProperty('--x', (8 + R() * 70).toFixed(1) + '%'); t.style.setProperty('--y', (6 + R() * 62).toFixed(1) + '%'); }
    else if (t.classList.contains('sw') && t.closest('.wk-amb-p')) { t.style.setProperty('--y', (12 + R() * 76).toFixed(1) + '%'); t.style.setProperty('--r', (R() * 2 - 1).toFixed(2)); }
  }, true);
  // Укусы: следы двигаются целым слоем — в начале каждого цикла (пока невидимы) переносим в новое место
  document.addEventListener('animationiteration', function (e) {
    var t = e.target; if (!t || !t.classList || !t.classList.contains('wk-amb-a') || e.pseudoElement !== '::before') return;
    var host = t.parentElement; if (!host || host.getAttribute('data-amb') !== 'fangs') return;
    var x = ((Math.random() * 2 - 1) * 22).toFixed(1) + '%', y = ((Math.random() * 2 - 1) * 26).toFixed(1) + '%', r = ((Math.random() * 2 - 1) * 18).toFixed(0) + 'deg';
    [t, host.querySelector(':scope > .wk-amb-b')].forEach(function (n) { if (n) { n.style.setProperty('translate', x + ' ' + y); n.style.setProperty('rotate', r); } });
  }, true);
  document.addEventListener('pointerdown', function (e) {
    var t = e.target; if (!t || !t.closest) return;
    var host = t.closest('.character-item, .article-inline-image-wrap, .wk-fx-preview'); if (!host) return;
    var hit = host.querySelector(':scope > .wk-cs > .wk-cs-hit'); if (!hit) return;
    var tr = hit.getAttribute('data-trig'); if (tr === 'click' || tr === 'both') playHit(hit);
  }, true);
  // Показ «по клику»: слои с пометкой wk-cs-click, режим «по клику» у чёрно-белого и блики из библиотеки — на 2,5 с после нажатия
  document.addEventListener('pointerdown', function (e) {
    var t = e.target; if (!t || !t.closest) return;
    var host = null; for (var n = t; n && n !== document.body; n = n.parentElement) { if (n.matches && (n.matches('[data-wk-aclk], [data-wk-mono-m=click]') || n.querySelector(':scope > .wk-cs > .wk-cs-click'))) { host = n; break; } }
    if (!host) return;
    host.classList.add('wk-clk'); if (host.getAttribute('data-wk-mono-m') === 'click') host.classList.add('wk-mono-on');
    clearTimeout(host.__clkT); host.__clkT = setTimeout(function () { host.classList.remove('wk-clk'); if (host.getAttribute('data-wk-mono-m') === 'click') host.classList.remove('wk-mono-on'); }, 2500);
  }, true);
  // Чёрно-белый «по таймеру»: 2,5 с из каждых 6 с
  (window.__wkClock || setInterval)(function () {
    if (document.hidden) return; var on = (Math.floor(Date.now() / 1000) % 6) < 3 ? 1 : 0;
    document.querySelectorAll('[data-wk-mono-m=timer]').forEach(function (n) { if (n.classList.contains('wk-mono-on') !== !!on) n.classList.toggle('wk-mono-on', !!on); });
  }, 500);
  // Кадры «удара»: короткая двойная вспышка в начале цикла, дальше пауза. Доля f = длительность / период.
  var hitDone = {};
  function hitKeyframes(f) {
    var pct = Math.max(1, Math.min(60, Math.round(f * 100))), name = 'wkCsHit' + pct;
    if (hitDone[name]) return name; hitDone[name] = true;
    var st = document.getElementById('wk-cs-dyn'); if (!st) { st = document.createElement('style'); st.id = 'wk-cs-dyn'; document.head.appendChild(st); }
    var k = function (x) { return (pct * x).toFixed(2) + '%'; };
    st.appendChild(document.createTextNode('@keyframes ' + name + '{0%{opacity:0}' + k(.06) + '{opacity:1}' + k(.28) + '{opacity:.15}' + k(.42) + '{opacity:1}' + k(.75) + '{opacity:.6}' + pct + '%{opacity:0}100%{opacity:0}}'));
    return name;
  }
  // Частота появления: эффект виден короткое окно, затем пропадает до следующего цикла.
  var FREQ = { often: 3, sometimes: 6, rare: 12, vrare: 20 };
  // «Появление»: у эффектов из библиотеки — общее, у каждого своего слоя — своё.
  var FREQ_LAYERS = { pulse: '.wk-cs-pulse', shine: '.wk-cs-shine', parts: '.wk-cs-parts, .wk-cs-native', ring: '.wk-cs-ring' };
  function freqAnim(nodes, freq, winV, phaseKey) {
    var T = FREQ[freq || ''] || 0;
    if (!T || !nodes.length) return;
    var win = Math.min(T * .6, Number(winV) || 2.2), f = win / T, fade = Math.min(.08, f / 4);
    var ph = (hashNum(phaseKey) % 1000) / 1000 * T * 1000;
    nodes.forEach(function (n) {
      if (!n.animate) return;
      // filter: opacity() дописывается к собственному фильтру эффекта (composite: add), прозрачность эффекта не трогаем.
      var kf = [{ filter: 'opacity(0)', offset: 0 }, { filter: 'opacity(1)', offset: fade }, { filter: 'opacity(1)', offset: f - fade }, { filter: 'opacity(0)', offset: f }, { filter: 'opacity(0)', offset: 1 }];
      try { n.__csVis = n.animate(kf, { duration: T * 1000, iterations: Infinity, delay: -ph, composite: 'add' }); }
      catch (e) { try { n.__csVis = n.animate([{ visibility: 'visible', offset: 0 }, { visibility: 'visible', offset: f }, { visibility: 'hidden', offset: f }, { visibility: 'hidden', offset: 1 }], { duration: T * 1000, iterations: Infinity, delay: -ph }); } catch (e2) {} }
    });
  }
  function applyFreq(el, st, seed) {
    var all = libLayers(el).concat(Array.prototype.slice.call(el.querySelectorAll(':scope > .wk-cs > span')));
    all.forEach(function (n) { if (n.__csVis) { try { n.__csVis.cancel(); } catch (e) {} n.__csVis = null; } });
    if (!el.animate) return;
    freqAnim(libLayers(el), st.freq, st.win, 'freq:' + seed);
    Object.keys(FREQ_LAYERS).forEach(function (k) {
      var L = st[k]; if (!L || !L.on || !L.freq) return;
      freqAnim(Array.prototype.slice.call(el.querySelectorAll(':scope > .wk-cs > :is(' + FREQ_LAYERS[k] + ')')), L.freq, L.win, 'freq:' + k + ':' + seed);
    });
  }

  // Эффекты, которые рисуют рамку: с ними снимаем цветную полоску статьи внизу карточки.
  var FRAME_FX = /^(gold|silver|prism|accentprism|poneglyph|foil-.+)$/, FRAME_AMB = /^(prism|accentprism|poneglyph|goldshine|neon|barrier|drums|magma)$/;
  function markFrame(el, st) {
    var fx = el.getAttribute('data-fx') || '', amb = el.getAttribute('data-amb') || '';
    var on = FRAME_FX.test(fx) || FRAME_AMB.test(amb) || !!(st.frame && st.frame.on) || !!(st.pulse && st.pulse.on) || !!(st.ring && st.ring.on);
    if (on) el.setAttribute('data-wk-frame', ''); else el.removeAttribute('data-wk-frame');
  }
  // Ч/Б, кроме выбранного цвета: SVG-фильтр оставляет цвет только там, где оттенок близок к выбранному
  function monoDefs() {
    var d = document.getElementById('wkMonoDefs');
    if (!d) { d = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); d.id = 'wkMonoDefs'; d.setAttribute('width', '0'); d.setAttribute('height', '0'); d.setAttribute('aria-hidden', 'true'); d.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden'; document.body.appendChild(d); }
    return d;
  }
  function monoFilter(hex, tol) {
    hex = String(hex || '#ff3b3b').replace('#', ''); if (hex.length === 3) hex = hex.replace(/./g, '$&$&');
    var r = parseInt(hex.slice(0, 2), 16) / 255, g = parseInt(hex.slice(2, 4), 16) / 255, b = parseInt(hex.slice(4, 6), 16) / 255;
    if (isNaN(r + g + b)) { r = 1; g = .23; b = .23; }
    var m = (r + g + b) / 3, dr = r - m, dg = g - m, db = b - m, len = Math.sqrt(dr * dr + dg * dg + db * db);
    if (len < .02) return '';
    dr /= len; dg /= len; db /= len;
    var k = .5 / .8165, t = Math.max(20, Math.min(100, Number(tol) || 50)) / 100, thr = .62 - t * .5;
    var vals = [], N = 65;
    for (var i = 0; i < N; i++) { var s = (i / (N - 1)) * 2 - 1, x = Math.max(0, Math.min(1, (s - (thr - .12)) / .24)); vals.push((x * x * (3 - 2 * x)).toFixed(3)); }
    var id = 'wkMono_' + [dr, dg, db].map(function (v) { return Math.round(v * 100); }).join('_').replace(/-/g, 'n') + '_' + Math.round(t * 100);
    if (!document.getElementById(id)) {
      var NS = 'http://www.w3.org/2000/svg', f = document.createElementNS(NS, 'filter');
      f.id = id; f.setAttribute('color-interpolation-filters', 'sRGB'); f.setAttribute('x', '0'); f.setAttribute('y', '0'); f.setAttribute('width', '100%'); f.setAttribute('height', '100%');
      f.innerHTML = '<feColorMatrix in="SourceGraphic" type="saturate" values="0" result="g"/>'
        + '<feColorMatrix in="SourceGraphic" type="saturate" values="2.2" result="bs"/>'
        + '<feColorMatrix in="bs" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  ' + (dr * k).toFixed(4) + ' ' + (dg * k).toFixed(4) + ' ' + (db * k).toFixed(4) + ' 0 .5" result="s"/>'
        + '<feComponentTransfer in="s" result="m"><feFuncA type="table" tableValues="' + vals.join(' ') + '"/></feComponentTransfer>'
        + '<feGaussianBlur in="m" stdDeviation=".7" result="mb"/>'
        + '<feComposite in="SourceGraphic" in2="mb" operator="in" result="c"/>'
        + '<feMerge><feMergeNode in="g"/><feMergeNode in="c"/></feMerge>';
      monoDefs().appendChild(f);
    }
    return id;
  }
  function monoBgSync(el) {
    var l = el.querySelector(':scope > .wk-mono-bg'); if (!l) return;
    var cs = getComputedStyle(el);
    l.style.backgroundImage = el.style.backgroundImage || cs.backgroundImage;
    l.style.backgroundSize = el.style.backgroundSize || cs.backgroundSize;
    l.style.backgroundPosition = el.style.backgroundPosition || cs.backgroundPosition;
  }
  function applyMono(el, st) {
    var mo = st && st.mono, id = (mo && mo.on) ? monoFilter(mo.c, mo.t) : '';
    var pv = el.classList.contains('wk-fx-preview');
    if (id) {
      el.setAttribute('data-wk-mono', ''); el.style.setProperty('--wk-mono-f', 'url(#' + id + ')');
      if (mo.m && /^(always|click|timer)$/.test(mo.m)) el.setAttribute('data-wk-mono-m', mo.m); else { el.removeAttribute('data-wk-mono-m'); el.classList.remove('wk-mono-on'); }
      if (pv) {
        if (!el.querySelector(':scope > .wk-mono-bg')) { var l = document.createElement('span'); l.className = 'wk-mono-bg'; el.insertBefore(l, el.firstChild); }
        monoBgSync(el);
        if (!el.__monoObs && window.MutationObserver) { el.__monoObs = new MutationObserver(function () { monoBgSync(el); }); el.__monoObs.observe(el, { attributes: true, attributeFilter: ['style'] }); }
      }
    } else {
      el.removeAttribute('data-wk-mono'); el.removeAttribute('data-wk-mono-m'); el.classList.remove('wk-mono-on'); el.style.removeProperty('--wk-mono-f');
      var o = el.querySelector(':scope > .wk-mono-bg'); if (o) o.remove();
      if (el.__monoObs) { el.__monoObs.disconnect(); el.__monoObs = null; }
    }
  }
  function applyCardStyle(el, value, seed) {
    if (!el) return;
    var st = parse(value);
    markFrame(el, st);
    var sig = JSON.stringify(st) + '|' + (el.getAttribute('data-fx') || '') + '|' + (el.getAttribute('data-amb') || '') + '|' + libLayers(el).length + '|' + seed;
    if (el.__csSig === sig) return; el.__csSig = sig;
    applyMono(el, st);
    if (st.aclk === 'click') el.setAttribute('data-wk-aclk', ''); else el.removeAttribute('data-wk-aclk');
    tuneLibrary(el, st);
    buildLayers(el, st, seed || '');
    // Открыли статью — один удар по главному фото (слой ищем заново: он мог пересоздаться).
    if (el.classList.contains('article-inline-image-wrap') && st.hit && st.hit.on && /^(click|both)$/.test(st.hit.trig || '') && el.__hitFor !== seed) {
      el.__hitFor = seed;
      setTimeout(function () { requestAnimationFrame(function () { playHit(el.querySelector(':scope > .wk-cs > .wk-cs-hit')); }); }, 350);
    }
    applyFreq(el, st, seed || '');
  }
  window.__wikiApplyCardStyle = applyCardStyle;
  // Заливка дорожки ползунка (для Chrome/Safari; Firefox рисует её сам)
  function fill(r) { var min = Number(r.min) || 0, max = Number(r.max) || 100, v = Number(r.value); r.style.setProperty('--fill', ((v - min) / (max - min || 1) * 100).toFixed(1) + '%'); }
  var RSEL = '.wk-cs-panel input[type=range],.wk-ts-panel input[type=range],.wk-tf-size input[type=range]';
  document.addEventListener('input', function (e) { if (e.target && e.target.matches && e.target.matches(RSEL)) fill(e.target); }, true);
  var pf = 0;
  new MutationObserver(function () { if (!pf) pf = requestAnimationFrame(function () { pf = 0; document.querySelectorAll(RSEL).forEach(fill); }); }).observe(document.documentElement, { childList: true, subtree: true });


  /* ---------- Мои наборы эффектов ---------- */
  function readPresets() { var v = readMap()[PRESETS_KEY]; return Array.isArray(v) ? v.filter(function (x) { return x && x.name; }) : []; }
  function writePresets(list) { var m = readMap(); if (list.length) m[PRESETS_KEY] = list; else delete m[PRESETS_KEY]; writeMap(m); }
  function norm(o) { return JSON.stringify(o, Object.keys(flat(o)).sort()); }
  function flat(o, acc) { acc = acc || {}; Object.keys(o || {}).forEach(function (k) { acc[k] = 1; if (o[k] && typeof o[k] === 'object') flat(o[k], acc); }); return acc; }
  function clean(o) {
    var c = {};
    Object.keys(o || {}).forEach(function (k) {
      var v = o[k];
      if (v && typeof v === 'object') { if (!v.on) return; var sub = clean(v); if (Object.keys(sub).length) c[k] = sub; }
      else if (v !== '' && v != null && v !== false) c[k] = v;
    });
    ['hue'].forEach(function (k) { if (Number(c[k]) === 0) delete c[k]; });
    ['sat', 'pow', 'spd'].forEach(function (k) { if (Number(c[k]) === 100) delete c[k]; });
    return c;
  }

  /* ---------- Панель в редакторе ---------- */
  var SW = ['#ffd36b', '#ff5a5a', '#ff8ac6', '#b18cff', '#4fb8ff', '#4fe3c1', '#7cf06a', '#ffffff', '#ff9d3d', '#1e1e2e'];
  var SHAPE_LIST = [['sparkle', 'Искры-звёзды'], ['star', 'Звёзды'], ['petal', 'Лепестки сакуры'], ['leaf', 'Листья'], ['snow', 'Снежинки'], ['bubble', 'Пузыри'], ['rainline', 'Дождь'], ['drop', 'Капли воды'], ['blood', 'Капли крови'], ['sand', 'Песок'], ['smoke', 'Дым'], ['coin', 'Монеты Белли'], ['berry', 'Знак Белли'], ['note', 'Ноты'], ['ember', 'Угли и пепел'], ['shard', 'Осколки'], ['meat', 'Мясо'], ['plaster', 'Пластыри (лечение)'], ['eye', 'Красные глаза'], ['scrap', 'Металлолом (Кид)']];
  // Частицы бывших постоянных эффектов — со своим движением
  var NATIVE_LIST = [['souls', '👻 Души (Йоми Йоми)'], ['flowers', '🌸 Цветы (Хана Хана)'], ['dark', '🌑 Тьма'], ['light', '✨ Свет (Пика Пика)'], ['claws', '🐾 Следы когтей'], ['swords', '⚔️ Удары мечей'], ['daggers', '🗡️ Удары кинжалами'], ['twinkle', '✦ Мерцающие искры'], ['stardust', '✨ Звёздная пыль'], ['confetti', '🎉 Конфетти'], ['runes', '🔮 Парящие руны'], ['aurora', '🌌 Северное сияние'], ['ripples', '💧 Круги на воде'], ['rays', '🌤️ Лучи света']];
  var MOTIONS = [['pop', 'Появляются'], ['up', 'Вверх'], ['down', 'Вниз'], ['float', 'Парят'], ['burst', 'Разлёт'], ['twinkle', 'Мерцают'], ['wind', 'Ветер'], ['trickle', 'Стекают'], ['glass', 'На стекле']];
  var SP = [['slow', 'Медленно'], ['', 'Обычно'], ['fast', 'Быстро']];
  function seg(attr, items, cur) { return '<div class="wk-ts-seg" ' + attr + '>' + items.map(function (it) { return '<button type="button" data-v="' + it[0] + '"' + (String(cur || '') === it[0] ? ' class="is-on"' : '') + '>' + it[1] + '</button>'; }).join('') + '</div>'; }
  function sw(path) { return '<div class="wk-ts-swatches" data-sw-for="' + path + '">' + SW.map(function (c) { return '<button type="button" data-sw="' + c + '" style="background:' + c + '" title="' + c + '"></button>'; }).join('') + '</div>'; }
  function range(path, min, max, step, val, unit, def) { return '<div class="wk-ts-range' + (Number(val) === def ? ' is-auto' : '') + '"><input type="range" min="' + min + '" max="' + max + '" step="' + step + '" data-p="' + path + '" value="' + val + '"><output>' + (val > 0 && unit === '°' ? '+' : '') + val + unit + '</output><button type="button" data-def="' + path + '" data-defv="' + def + '">сброс</button></div>'; }
  function build(field) {
    var hidden = field.querySelector('[data-field="card_style"]'); if (!hidden) return;
    var form = field.closest('#wikiEditorForm');
    var fxSel = field.querySelector('select[data-field="card_fx"]');
    var shSel = form.querySelector('select[data-field="card_shine"]');
    var st = parse(hidden.value);
    if (st.frame && st.frame.on && !(st.ring && st.ring.on)) { st.ring = frameToRing(st.frame); delete st.frame; }
    else if (st.frame) delete st.frame;
    field.__wkReload = function () { st = parse(hidden.value); if (st.frame && st.frame.on && !(st.ring && st.ring.on)) { st.ring = frameToRing(st.frame); delete st.frame; } else if (st.frame) delete st.frame; saving = false; render(); };
    var saving = false, flash = '';
    var wrapEl = document.createElement('div'); wrapEl.className = 'wk-cs-wrap';
    var panel = document.createElement('div'); panel.className = 'wk-cs-panel';
    var side = document.createElement('div'); side.className = 'wk-cs-side';
    wrapEl.appendChild(panel); wrapEl.appendChild(side);
    var libFx = document.createElement('div'), libSh = document.createElement('div');
    // Переносим стандартные списки внутрь конструктора, чтобы всё было в одном месте.
    if (fxSel) { var fxHost = fxSel.closest('.wk-fxg') || fxSel.closest('.wiki-editor-control-shell') || fxSel; fxHost.style.width = '100%'; libFx.appendChild(fxHost); }
    if (shSel) { var shBox = shSel.closest('.wiki-editor-field'); libSh.appendChild(shSel.closest('.wk-fxg') || shSel.closest('.wiki-editor-control-shell') || shSel); if (shBox) shBox.classList.add('wk-cs-moved'); }
    field.querySelectorAll(':scope > .wiki-editor-hint, :scope > small.wiki-editor-hint').forEach(function (h) { h.style.display = 'none'; });
    function get(path) { var o = st; path.split('.').forEach(function (k) { o = o == null ? undefined : o[k]; }); return o; }
    function set(path, v) { var ks = path.split('.'), o = st; for (var i = 0; i < ks.length - 1; i++) { if (!o[ks[i]] || typeof o[ks[i]] !== 'object') o[ks[i]] = {}; o = o[ks[i]]; } o[ks[ks.length - 1]] = v; }
    function freqRows(k) { var f = get(k + '.freq'); return '<div class="wk-ts-row"><span>Появление</span>' + seg('data-seg="' + k + '.freq"', [['', 'Всегда'], ['often', 'Часто'], ['sometimes', 'Иногда'], ['rare', 'Редко'], ['vrare', 'Очень редко']], f) + '</div>' + (f ? '<div class="wk-ts-row"><span>Длится</span>' + seg('data-seg="' + k + '.win"', [['1', '1 с'], ['', '2 с'], ['3.5', '3,5 с']], get(k + '.win')) + '</div>' : ''); }
    function showRow(k) { return '<div class="wk-ts-row"><span>Показ</span>' + seg('data-seg="' + k + '.show"', [['', 'Постоянно'], ['click', 'По клику']], get(k + '.show')) + '</div>' + (get(k + '.show') === 'click' ? '<div class="wk-ts-row"><span></span><span class="wk-cs-libnote">Слой появляется на 2,5 с после нажатия на карточку или главное фото. В превью справа виден всегда.</span></div>' : ''); }
    function group(key, title, body) { var on = !!get(key + '.on'); if (on && ['pulse', 'shine', 'parts', 'ring'].indexOf(key) >= 0) body += freqRows(key); if (on && ['pulse', 'shine', 'parts', 'ring', 'bolt', 'gun'].indexOf(key) >= 0) body += showRow(key); return '<div class="wk-cs-group' + (on ? ' is-on' : '') + '"><div class="wk-cs-gh"><label><input type="checkbox" data-p="' + key + '.on"' + (on ? ' checked' : '') + '> <b>' + title + '</b></label></div>' + (on ? body : '') + '</div>'; }
    function presetsHTML() {
      var list = readPresets(), cur = -1, now = current();
      list.forEach(function (p, i) { if (cur < 0 && norm(p.v) === norm(now)) cur = i; });
      var opts = '<option value=""' + (cur < 0 ? ' selected' : '') + '>' + (list.length ? '— выбери набор —' : '— пока нет наборов —') + '</option>' + list.map(function (p, i) { return '<option value="' + i + '"' + (i === cur ? ' selected' : '') + '>' + esc(p.name) + '</option>'; }).join('');
      return '<div class="wk-tp"><div class="wk-ts-row"><span>Мои наборы эффектов</span><div class="wk-tp-bar"><select data-cp-select' + (list.length ? '' : ' disabled') + '>' + opts + '</select>'
        + (saving ? '' : '<button type="button" class="wk-tp-save" data-cp-save>💾 Сохранить как набор</button>')
        + (cur >= 0 && !saving ? '<button type="button" class="wk-tp-del" data-cp-del="' + cur + '">🗑 Удалить</button>' : '') + '</div></div>'
        + (saving ? '<div class="wk-ts-row"><span></span><div class="wk-tp-form"><input type="text" maxlength="40" placeholder="Название, например «Огненный кулак»" data-cp-name value="' + esc(cur >= 0 ? list[cur].name : '') + '"><button type="button" class="wk-tp-ok" data-cp-ok>Сохранить</button><button type="button" class="wk-tp-cancel" data-cp-cancel>Отмена</button></div></div>' : '')
        + (flash ? '<div class="wk-ts-row"><span></span><div class="wk-tp-flash">' + esc(flash) + '</div></div>' : (!list.length && !saving ? '<div class="wk-ts-row"><span></span><div class="wk-ts-note">Сохрани эффекты карточки вместе со всеми настройками и слоями — потом выбери набор в любой статье. Стандартные эффекты — в списках ниже.</div></div>' : ''))
        + '</div>';
    }
    function current() { return { fx: fxSel ? fxSel.value : '', amb: shSel ? shSel.value : '', cs: clean(st) }; }
    var AMB_CATS = [
      ['✨', 'Блики и покрытия', ['prism', 'shine', 'holodrift', 'neon', 'poneglyph']],
      ['🔥', 'Стихии', ['fire', 'phoenix', 'magma', 'lava', 'mud', 'frost', 'sand', 'sea', 'rain', 'poison', 'thunder']],
      ['👑', 'Силы и удары', ['haoclash', 'devil', 'explosion', 'quake', 'room', 'love', 'diamond', 'mochi', 'sweets']],
      ['🌸', 'Атмосфера', ['sakura', 'bubbles']]
    ];
    var ambOpen = {};
    function ambName(v) { if (!shSel) return ''; var o = [].filter.call(shSel.options, function (x) { return x.value === v; })[0]; return o ? o.textContent.trim() : v; }
    function ambGroupsHTML() {
      if (!shSel) return '';
      var cur = shSel.value || '';
      return AMB_CATS.map(function (c, ci) {
        var has = c[2].indexOf(cur) >= 0, open = ambOpen[ci] || has;
        return '<div class="wk-cs-group wk-cs-amb' + (has ? ' is-on' : '') + '"><div class="wk-cs-gh"><button type="button" class="wk-cs-ambh" data-amb-open="' + ci + '"><b>' + c[0] + ' ' + c[1] + '</b> <span class="wk-cs-libnote">' + (has ? 'выбрано: ' + esc(ambName(cur)) : 'постоянный эффект') + '</span> <span>' + (open ? '▾' : '▸') + '</span></button></div>'
          + (open ? '<div class="wk-cs-shapes">' + c[2].map(function (v) { return '<button type="button" class="wk-cs-shape' + (cur === v ? ' is-on' : '') + '" data-amb-pick="' + v + '">' + esc(ambName(v)) + '</button>'; }).join('') + (has ? '<button type="button" class="wk-cs-shape" data-amb-pick="none">✕ Убрать</button>' : '') + '</div>' : '')
          + '</div>';
      }).join('');
    }
    function render() {
      var p = st.parts || {};
      panel.innerHTML = '<div class="wk-ts-head"><b>🎛 Конструктор эффектов карточки</b><button type="button" class="wk-ts-reset" data-cs-reset>Сбросить настройки</button></div>'
        + presetsHTML()
        + '<div class="wk-cs-cap">Эффекты из библиотеки</div>'
        + '<div class="wk-ts-row"><span>При наклоне</span><div class="wk-cs-libsel" data-slot="fx"></div></div>'
        + '<div class="wk-cs-libsel" data-slot="amb" style="display:none"></div>'
        + '<div class="wk-ts-row"><span>Оттенок</span>' + range('hue', -180, 180, 5, Number(st.hue) || 0, '°', 0) + '</div>'
        + '<div class="wk-ts-row"><span>Насыщенность</span>' + range('sat', 0, 200, 5, st.sat == null ? 100 : Number(st.sat), '%', 100) + '</div>'
        + '<div class="wk-ts-row"><span>Сила</span>' + range('pow', 20, 160, 5, st.pow == null ? 100 : Number(st.pow), '%', 100) + '</div>'
        + '<div class="wk-ts-row"><span>Появление</span>' + seg('data-seg="freq"', [['', 'Всегда'], ['often', 'Часто'], ['sometimes', 'Иногда'], ['rare', 'Редко'], ['vrare', 'Очень редко']], st.freq) + '</div>'
        + (st.freq ? '<div class="wk-ts-row"><span>Длится</span>' + seg('data-seg="win"', [['1', '1 с'], ['', '2 с'], ['3.5', '3,5 с']], st.win) + '</div>' : '')
        + '<div class="wk-ts-row"><span>Скорость</span>' + range('spd', 0, 300, 10, st.spd == null ? 100 : Number(st.spd), '%', 100) + '</div>'
        + '<div class="wk-cs-libnote">Оттенок, насыщенность, сила и скорость меняют выбранные эффекты из библиотеки. Скорость 0% — эффект замирает. «Появление» отдельно от скорости: например, быстро, но редко (каждые 3 / 6 / 12 / 20 с). Здесь оно только для эффектов из библиотеки — у каждого своего слоя ниже есть своё «Появление».</div>'
        + '<div class="wk-cs-cap">Свои слои</div>'
        + ambGroupsHTML()
        + group('hit', '💥 Удар / негатив', '<div class="wk-ts-row"><span>Вид</span>' + seg('data-seg="hit.kind"', [['neg', 'Негатив'], ['red', 'Урон (цвет)'], ['both', 'Негатив + цвет'], ['flash', 'Вспышка'], ['mono', 'Чёрно-белый']], get('hit.kind') || 'neg') + '</div>'
          + (/^(red|both|flash)$/.test(get('hit.kind') || '') ? '<div class="wk-ts-row"><span>Цвет</span><div class="wk-cs-colors"><input type="color" data-p="hit.c" value="' + esc(get('hit.c') || '#ff2a3d') + '">' + sw('hit.c') + '</div></div>' : '')
          + '<div class="wk-ts-row"><span>Как часто</span>' + seg('data-seg="hit.every"', [['2', 'каждые 2 с'], ['', '5 с'], ['9', '9 с'], ['15', '15 с']], get('hit.every')) + '</div>'
          + '<div class="wk-ts-row"><span>Срабатывает</span>' + seg('data-seg="hit.trig"', [['', 'По таймеру'], ['click', 'При нажатии'], ['both', 'Таймер + нажатие']], get('hit.trig')) + '<button type="button" class="wk-ts-reset" data-hit-test style="margin-left:8px">▶ Проверить</button></div>'
          + (/^(click|both)$/.test(get('hit.trig') || '') ? '<div class="wk-ts-row"><span></span><span class="wk-cs-libnote">При нажатии на карточку и при открытии статьи — по главному фото. В превью: нажми на карточку.</span></div>' : '')
          + '<div class="wk-ts-row"><span>Длительность</span>' + seg('data-seg="hit.dur"', [['short', 'Мгновенно'], ['', 'Коротко'], ['long', 'Дольше']], get('hit.dur')) + '</div>')
        + group('bolt', '⚡ Молнии', '<div class="wk-ts-row"><span>Цвет</span><div class="wk-cs-colors"><input type="color" data-p="bolt.c" value="' + esc(get('bolt.c') || '#9fd4ff') + '">' + sw('bolt.c') + '</div></div>'
          + '<div class="wk-ts-row"><span>Как часто</span>' + seg('data-seg="bolt.every"', [['1.5', 'Часто'], ['', 'Обычно'], ['8', 'Редко'], ['15', 'Очень редко']], get('bolt.every')) + '</div>'
          + '<div class="wk-ts-row"><span>Длина</span>' + seg('data-seg="bolt.len"', [['', 'Разная'], ['short', 'Короткие'], ['long', 'Длинные']], get('bolt.len')) + '</div>'
          + '<div class="wk-ts-row"><span>Откуда бьют</span>' + seg('data-seg="bolt.from"', [['', 'Сверху'], ['edge', 'С краёв'], ['any', 'Где угодно']], get('bolt.from')) + '</div>'
          + '<div class="wk-ts-row"><span>Толщина</span>' + range('bolt.w', 1, 5, 0.5, Number(get('bolt.w')) || 2, 'px', 2) + '</div>'
          + '<div class="wk-ts-row"><span>Ветвление</span>' + seg('data-seg="bolt.br"', [['', 'С ветками'], ['none', 'Одна линия']], get('bolt.br')) + '</div>'
          + '<div class="wk-ts-row"><span>Вспышка</span>' + seg('data-seg="bolt.flash"', [['', 'Подсвечивать арт'], ['off', 'Без вспышки']], get('bolt.flash')) + '<button type="button" class="wk-ts-reset" data-bolt-test style="margin-left:8px">▶ Разряд</button></div>'
          + '<div class="wk-ts-row"><span></span><span class="wk-cs-libnote">Каждый разряд рисуется заново: в случайном месте, разной длины и формы, с ветками.</span></div>')
        + group('gun', '🔫 Выстрелы', '<div class="wk-ts-row"><span>Выстрелов в залпе</span>' + range('gun.n', 1, 12, 1, Number(get('gun.n')) || 3, '', 3) + '</div>'
          + '<div class="wk-ts-row"><span>Как часто</span>' + seg('data-seg="gun.every"', [['2', 'Часто'], ['', 'Обычно'], ['8', 'Редко'], ['15', 'Очень редко']], get('gun.every')) + '</div>'
          + '<div class="wk-ts-row"><span>Откуда</span>' + seg('data-seg="gun.from"', [['', 'С разных сторон'], ['left', 'Слева'], ['right', 'Справа']], get('gun.from')) + '</div>'
          + '<div class="wk-ts-row"><span>Цвет трассера</span><div class="wk-cs-colors"><input type="color" data-p="gun.c" value="' + esc(get('gun.c') || '#ffd36b') + '">' + sw('gun.c') + '</div></div>'
          + '<div class="wk-ts-row"><span>Следы пуль</span>' + seg('data-seg="gun.holes"', [['', 'Оставлять'], ['off', 'Без следов']], get('gun.holes')) + '<button type="button" class="wk-ts-reset" data-gun-test style="margin-left:8px">▶ Залп</button></div>')
        + group('move', '🌀 Движение карточки', (function () {
          var kind = get('move.kind') || 'rubber', loop = /^(float|sway|heart|jelly)$/.test(kind);
          return '<div class="wk-ts-row"><span>Вид</span>' + seg('data-seg="move.kind"', [['rubber', 'Резина: растягивание'], ['twitch', 'Подёргивание'], ['bounce', 'Прыжок'], ['shake', 'Тряска'], ['glitch', 'Сбой'], ['flip', 'Переворот'], ['float', 'Парение'], ['sway', 'Качание'], ['heart', 'Сердцебиение'], ['jelly', 'Желе']], kind) + '</div>'
            + '<div class="wk-ts-row"><span>Сила</span>' + seg('data-seg="move.pow"', [['weak', 'Слабо'], ['', 'Обычно'], ['strong', 'Сильно']], get('move.pow')) + '</div>'
            + (loop ? '<div class="wk-ts-row"><span></span><span class="wk-cs-libnote">Это движение идёт постоянно.</span></div>'
              : '<div class="wk-ts-row"><span>Как часто</span>' + seg('data-seg="move.every"', [['2', 'Часто'], ['', 'Обычно'], ['8', 'Редко'], ['15', 'Очень редко']], get('move.every')) + '</div>'
                + '<div class="wk-ts-row"><span>Срабатывает</span>' + seg('data-seg="move.trig"', [['', 'По таймеру'], ['click', 'При нажатии'], ['both', 'Таймер + нажатие']], get('move.trig')) + '<button type="button" class="wk-ts-reset" data-move-test style="margin-left:8px">▶ Проверить</button></div>');
        })())
        + group('split', '✂️ Деление на части (Бара Бара)', '<div class="wk-ts-row"><span>Частей</span>' + range('split.n', 3, 7, 1, Number(get('split.n')) || 4, '', 4) + '</div>'
          + '<div class="wk-ts-row"><span>Как часто</span>' + seg('data-seg="split.every"', [['3', 'Часто'], ['', 'Обычно'], ['10', 'Редко']], get('split.every')) + '</div>'
          + '<div class="wk-ts-row"><span>Разлёт</span>' + seg('data-seg="split.far"', [['near', 'Слабый'], ['', 'Обычный'], ['far', 'Сильный']], get('split.far')) + '<button type="button" class="wk-ts-reset" data-split-test style="margin-left:8px">▶ Разделить</button></div>'
          + '<div class="wk-ts-row"><span></span><span class="wk-cs-libnote">Картинка разрезается на куски, они разлетаются, парят и собираются обратно — как у Багги.</span></div>')
        + group('mono', '◐ Чёрно-белое, кроме цвета', '<div class="wk-ts-row"><span>Оставить цвет</span><div class="wk-cs-colors"><input type="color" data-p="mono.c" value="' + esc(get('mono.c') || '#ff3b3b') + '">' + sw('mono.c') + '</div></div>'
          + '<div class="wk-ts-row"><span>Захват оттенка</span>' + range('mono.t', 20, 100, 5, get('mono.t') == null ? 50 : Number(get('mono.t')), '%', 50) + '</div>'
          + '<div class="wk-ts-row"><span>Показ</span>' + seg('data-seg="mono.m"', [['', 'При наведении'], ['always', 'Постоянно'], ['click', 'По клику'], ['timer', 'По таймеру']], get('mono.m')) + '</div>'
          + (/^(click|timer)$/.test(get('mono.m') || '') ? '<div class="wk-ts-row"><span></span><span class="wk-cs-libnote">' + (get('mono.m') === 'click' ? 'Чёрно-белый вид включается на 2,5 с после нажатия на карточку.' : 'Чёрно-белый вид включается на 2,5 с каждые 6 с.') + ' В превью справа виден всегда.</span></div>' : '')
          + '<div class="wk-ts-row"><span></span><span class="wk-cs-libnote">Вся картинка становится чёрно-белой, кроме выбранного цвета. Чем больше захват, тем больше близких оттенков остаётся цветными.</span></div>')
        + group('pulse', '💓 Пульсация по краю', '<div class="wk-ts-row"><span>Цвет</span><div class="wk-cs-colors"><input type="color" data-p="pulse.c" value="' + esc(get('pulse.c') || '#ff5a5a') + '">' + sw('pulse.c') + '</div></div><div class="wk-ts-row"><span>Скорость</span>' + seg('data-seg="pulse.sp"', SP, get('pulse.sp')) + '</div>')
        + group('shine', '✨ Свой блик', '<div class="wk-ts-row"><span>Цвет</span><div class="wk-cs-colors"><input type="color" data-p="shine.c" value="' + esc(get('shine.c') || '#ffffff') + '">' + sw('shine.c') + '</div></div><div class="wk-ts-row"><span>Яркость</span>' + range('shine.o', 10, 100, 5, get('shine.o') == null ? 55 : Number(get('shine.o')), '%', 55) + '</div>'
          + '<div class="wk-ts-row"><span>Ширина</span>' + seg('data-seg="shine.w"', [['thin', 'Узкий'], ['', 'Обычный'], ['wide', 'Широкий']], get('shine.w')) + '</div>'
          + '<div class="wk-ts-row"><span></span><label><input type="checkbox" data-p="shine.core"' + (get('shine.core') ? ' checked' : '') + '> светлая сердцевина</label></div>'
          + '<div class="wk-ts-row"><span>Скорость</span>' + seg('data-seg="shine.sp"', SP, get('shine.sp')) + '</div>')
        + group('parts', '🎇 Частицы', (function () {
          var shs = shapesOf(p), sh = shs[0], hasN = shs.some(function (x) { return /^n:/.test(x); }), hasR = shs.some(function (x) { return !/^n:/.test(x); }), isN = hasN && !hasR;
          var html = '<div class="wk-ts-row"><span>Можно выбрать несколько</span><span class="wk-cs-libnote">Нажимай на формы — они складываются в один слой (повторное нажатие убирает).</span></div><div class="wk-ts-row"><span>Форма</span><div class="wk-cs-shapes">' + SHAPE_LIST.map(function (s) { return '<button type="button" class="wk-cs-shape' + (shs.indexOf(s[0]) >= 0 || (s[0] === 'flame' && sh === 'dot') ? ' is-on' : '') + '" data-shape="' + s[0] + '"><i class="sh-' + s[0] + '"></i>' + s[1] + '</button>'; }).join('') + '</div></div>'
            + '<div class="wk-ts-row"><span>Из эффектов</span><div class="wk-cs-shapes">' + NATIVE_LIST.map(function (s) { return '<button type="button" class="wk-cs-shape' + (shs.indexOf('n:' + s[0]) >= 0 ? ' is-on' : '') + '" data-shape="n:' + s[0] + '">' + s[1] + '</button>'; }).join('') + '</div></div>';
          if (isN) return html
            + '<div class="wk-ts-row"><span>Оттенок</span>' + range('parts.hue', -180, 180, 5, Number(p.hue) || 0, '°', 0) + '</div>'
            + '<div class="wk-ts-row"><span>Количество</span>' + range('parts.nm', 50, 300, 10, Number(p.nm) || 100, '%', 100) + '</div>'
            + '<div class="wk-ts-row"><span>Скорость</span>' + range('parts.nsp', 50, 400, 10, Number(p.nsp) || 100, '%', 100) + '</div>'
            + '<div class="wk-ts-row"><span></span><span class="wk-cs-libnote">Цвет частиц меняет ползунок «Оттенок».</span></div>';
          var cm = p.c === 'rainbow' || p.c === 'accent', fixedCol = /^(meat|plaster|scrap)$/.test(sh);
          if (hasN) html += '<div class="wk-ts-row"><span>Оттенок «из эффектов»</span>' + range('parts.hue', -180, 180, 5, Number(p.hue) || 0, '°', 0) + '</div><div class="wk-ts-row"><span>Их количество</span>' + range('parts.nm', 50, 300, 10, Number(p.nm) || 100, '%', 100) + '</div><div class="wk-ts-row"><span>Их скорость</span>' + range('parts.nsp', 50, 400, 10, Number(p.nsp) || 100, '%', 100) + '</div>';
          return html
            + (fixedCol ? '<div class="wk-ts-row"><span>Цвет</span><span class="wk-cs-libnote">У этой частицы свои цвета.</span></div>' : '<div class="wk-ts-row"><span>Цвет</span><div class="wk-cs-colors">' + seg('data-seg="parts.cmode"', [['', 'Свой'], ['rainbow', 'Радужные'], ['accent', 'Цвет статьи']], cm ? p.c : '') + (cm ? '' : '<input type="color" data-p="parts.c" value="' + esc(p.c || SHAPE_COLOR[sh] || '#ffd36b') + '">') + '<label><input type="checkbox" data-p="parts.glow"' + (p.glow ? ' checked' : '') + '> свечение</label></div></div>')
            + (fixedCol || cm ? '' : '<div class="wk-ts-row"><span></span>' + sw('parts.c') + '</div>')
            + '<div class="wk-ts-row"><span>Движение</span>' + seg('data-seg="parts.mo"', MOTIONS, p.mo || ({ sand: 'wind', blood: 'trickle', drop: 'glass', rainline: 'down', meat: 'down', plaster: 'pop', shard: 'down', scrap: 'float' }[sh] || 'up')) + '</div>'
            + '<div class="wk-ts-row"><span>Количество</span>' + range('parts.n', 3, 40, 1, Number(p.n) || 14, '', 14) + '</div>'
            + '<div class="wk-ts-row"><span>Размер</span>' + range('parts.size', 50, 250, 10, Number(p.size) || 100, '%', 100) + '</div>'
            + '<div class="wk-ts-row"><span>Скорость</span>' + seg('data-seg="parts.sp"', SP, p.sp) + '</div>';
        })())
        + group('ring', '🖼 Эффект на обводке', (function () {
          var r = st.ring || {}, mode = r.mode || 'art', type = r.type || 'holo', mv = r.mv || (r.sp === 'off' ? 'tilt' : 'flow');
          var colorRow = type === 'neon' ? '<div class="wk-ts-row"><span>Цвет</span><div class="wk-cs-colors"><input type="color" data-p="ring.c" value="' + esc(r.c || '#4ff0ff') + '">' + sw('ring.c') + '</div></div>'
            : type === 'custom' ? '<div class="wk-ts-row"><span>Цвета</span><div class="wk-cs-colors"><input type="color" data-p="ring.c" value="' + esc(r.c || '#ff3d7f') + '"><input type="color" data-p="ring.c2" value="' + esc(r.c2 || '#4fb8ff') + '"><label><input type="checkbox" data-ring-c3' + (r.c3 ? ' checked' : '') + '> третий</label>' + (r.c3 ? '<input type="color" data-p="ring.c3" value="' + esc(r.c3) + '">' : '') + '</div></div>' : '';
          return '<div class="wk-ts-row"><span>Вид</span>' + seg('data-seg="ring.mode"', [['art', 'На арте, полупрозрачно'], ['solid', 'Сплошная рамка']], mode) + '</div>'
            + '<div class="wk-ts-row"><span>Покрытие</span>' + seg('data-seg="ring.type"', [['holo', 'Голограмма'], ['irid', 'Радужный отлив'], ['pearl', 'Перламутр'], ['refractor', 'Преломление'], ['gold', 'Золото'], ['silver', 'Серебро'], ['rose', 'Розовое золото'], ['fire', 'Пламя'], ['neon', 'Неон'], ['custom', 'Свои цвета']], type) + '</div>'
            + colorRow
            + '<div class="wk-ts-row"><span>Ширина</span>' + range('ring.w', 1, 40, 1, Number(r.w) || (mode === 'art' ? 14 : 4), 'px', mode === 'art' ? 14 : 4) + '</div>'
            + '<div class="wk-ts-row"><span>Видимость</span>' + range('ring.o', 10, 100, 5, r.o == null ? (mode === 'art' ? 70 : 100) : Number(r.o), '%', mode === 'art' ? 70 : 100) + '</div>'
            + '<div class="wk-ts-row"><span>Край</span>' + seg('data-seg="ring.edge"', [['soft', 'Мягкий'], ['hard', 'Чёткий']], r.edge || (mode === 'art' ? 'soft' : 'hard')) + '</div>'
            + '<div class="wk-ts-row"><span>Движение</span>' + seg('data-seg="ring.mv"', [['flow', 'Перелив'], ['spin', 'Вращение'], ['tilt', 'Только наклон']], mv) + '</div>'
            + (mv === 'tilt' ? '' : '<div class="wk-ts-row"><span>Скорость</span>' + seg('data-seg="ring.sp"', SP, r.sp === 'off' ? '' : r.sp) + '</div>');
        })());
      panel.querySelector('[data-slot="fx"]').appendChild(libFx);
      panel.querySelector('[data-slot="amb"]').appendChild(libSh);
      var ni = panel.querySelector('[data-cp-name]'); if (ni) { ni.focus(); ni.select(); }
    }
    function commit(rerender) {
      var c = clean(st), val = Object.keys(c).length ? JSON.stringify(c) : '';
      if (hidden.value !== val) { hidden.value = val; hidden.dispatchEvent(new Event('input', { bubbles: true })); hidden.dispatchEvent(new Event('change', { bubbles: true })); }
      if (rerender) render(); else { var tp = panel.querySelector('.wk-tp'); if (tp && !saving) tp.outerHTML = presetsHTML(); }
      if (window.__wikiFxPreview) window.__wikiFxPreview();
    }
    function setSel(sel, v) { if (!sel || sel.value === v) return; sel.value = v; sel.dispatchEvent(new Event('input', { bubbles: true })); sel.dispatchEvent(new Event('change', { bubbles: true })); }
    function savePreset() {
      var inp = panel.querySelector('[data-cp-name]'); var name = (inp ? inp.value : '').replace(/\s+/g, ' ').trim(); if (!name) { if (inp) inp.focus(); return; }
      var list = readPresets(), item = { name: name, v: current() };
      var i = list.findIndex(function (p) { return p.name.toLowerCase() === name.toLowerCase(); });
      if (i >= 0) { list[i] = item; flash = '✓ Набор «' + name + '» обновлён'; } else { list.push(item); flash = '✓ Набор «' + name + '» сохранён — он доступен во всех статьях'; }
      writePresets(list); saving = false; render();
    }
    panel.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-cs-reset')) { st = {}; flash = ''; commit(true); return; }
      if (b.hasAttribute('data-cp-save')) { saving = true; flash = ''; render(); return; }
      if (b.hasAttribute('data-cp-cancel')) { saving = false; render(); return; }
      if (b.hasAttribute('data-cp-ok')) { savePreset(); return; }
      if (b.hasAttribute('data-cp-del')) {
        var dl = readPresets(), di = Number(b.getAttribute('data-cp-del')), dp = dl[di]; if (!dp) return;
        if (b.getAttribute('data-confirm') !== '1') { b.setAttribute('data-confirm', '1'); b.textContent = 'Точно удалить?'; b.classList.add('is-confirm'); setTimeout(function () { if (b.isConnected) { b.removeAttribute('data-confirm'); b.textContent = '🗑 Удалить'; b.classList.remove('is-confirm'); } }, 3000); return; }
        dl.splice(di, 1); writePresets(dl); flash = '✓ Набор «' + dp.name + '» удалён'; render(); return;
      }
      if (b.hasAttribute('data-sw')) { var forp = b.closest('[data-sw-for]').getAttribute('data-sw-for'); set(forp, b.getAttribute('data-sw')); commit(true); return; }
      if (b.hasAttribute('data-def')) { var dp2 = b.getAttribute('data-def'); set(dp2, Number(b.getAttribute('data-defv'))); commit(true); return; }
      if (b.hasAttribute('data-ring-c3')) { return; }
      if (b.hasAttribute('data-move-test')) { var pvm = form.querySelector('.wk-fx-preview > .wk-cs > .wk-cs-move'); if (window.__wikiMovePlay) window.__wikiMovePlay(pvm); return; }
      if (b.hasAttribute('data-gun-test')) { var pvg = form.querySelector('.wk-fx-preview > .wk-cs > .wk-cs-gun'); if (window.__wikiGunFire) window.__wikiGunFire(pvg); return; }
      if (b.hasAttribute('data-split-test')) { var pvs = form.querySelector('.wk-fx-preview > .wk-cs > .wk-cs-split'); if (window.__wikiSplitRun) window.__wikiSplitRun(pvs); return; }
      if (b.hasAttribute('data-bolt-test')) { var pvb = form.querySelector('.wk-fx-preview > .wk-cs > .wk-cs-bolt'); if (window.__wikiBoltStrike) window.__wikiBoltStrike(pvb); return; }
      if (b.hasAttribute('data-hit-test')) { var pvh = form.querySelector('.wk-fx-preview > .wk-cs > .wk-cs-hit'); if (window.__wikiPlayHit) window.__wikiPlayHit(pvh); return; }
      if (b.hasAttribute('data-amb-open')) { var ci = b.getAttribute('data-amb-open'); ambOpen[ci] = !ambOpen[ci]; render(); return; }
      if (b.hasAttribute('data-amb-pick')) { var av = b.getAttribute('data-amb-pick'); if (shSel) { shSel.value = av; shSel.dispatchEvent(new Event('input', { bubbles: true })); shSel.dispatchEvent(new Event('change', { bubbles: true })); } commit(true); return; }
      if (b.hasAttribute('data-shape')) { var nsh = b.getAttribute('data-shape'); var cur = shapesOf(st.parts || {}); var had = cur.indexOf(nsh) >= 0; if (had) { if (cur.length > 1) { cur.splice(cur.indexOf(nsh), 1); set('parts.shape', cur[0]); set('parts.more', cur.slice(1).join(',')); commit(true); } return; } if (cur.length >= 1 && (st.parts || {}).on && (st.parts || {}).shape) { cur.push(nsh); set('parts.more', cur.slice(1).join(',')); commit(true); return; } set('parts.shape', nsh); set('parts.more', ''); var defMo = { sand: 'wind', blood: 'trickle', drop: 'glass', rainline: 'down', smoke: 'up', meat: 'down', plaster: 'pop', shard: 'down', ember: 'up', scrap: 'float' }[nsh]; if (defMo === 'glass' && !get('parts.n')) set('parts.n', 26); if (defMo) set('parts.mo', defMo); if (/^(smoke|sand|petal|leaf|coin|berry|flame|firefly|drop|blood|rainline|ember|shard|bubble|diamond|meat|plaster|scrap)$/.test(nsh) && get('parts.c') && !/^(rainbow|accent)$/.test(get('parts.c'))) set('parts.c', ''); commit(true); return; }
      var sg = b.closest('[data-seg]'); if (sg) {
        var path = sg.getAttribute('data-seg'), v = b.getAttribute('data-v');
        if (path === 'parts.cmode') { set('parts.c', v || '#ffd36b'); } else set(path, v);
        commit(true);
      }
    });
    panel.addEventListener('input', function (e) {
      var t = e.target, path = t.getAttribute && t.getAttribute('data-p'); if (!path) return;
      if (t.type === 'range') { set(path, Number(t.value)); var o = t.parentNode.querySelector('output'); var u = /hue/.test(path) ? '°' : /\.n$/.test(path) ? '' : /\.w$/.test(path) ? 'px' : '%'; o.textContent = (u === '°' && t.value > 0 ? '+' : '') + t.value + u; t.parentNode.classList.remove('is-auto'); commit(false); }
      else if (t.type === 'color') { set(path, t.value); commit(false); }
    });
    panel.addEventListener('change', function (e) {
      var t = e.target;
      if (t.hasAttribute && t.hasAttribute('data-cp-select')) {
        var pp = readPresets()[Number(t.value)]; if (t.value === '' || !pp) return;
        st = JSON.parse(JSON.stringify(pp.v.cs || {})); Object.keys(st).forEach(function (k) { if (st[k] && typeof st[k] === 'object') st[k].on = true; });
        setSel(fxSel, pp.v.fx || ''); setSel(shSel, pp.v.amb || '');
        flash = '✓ Применён набор «' + pp.name + '»'; commit(true); return;
      }
      var path = t.getAttribute && t.getAttribute('data-p');
      if (t.hasAttribute && t.hasAttribute('data-ring-c3')) { if (t.checked) set('ring.c3', '#ffd36b'); else { var rr = st.ring || {}; delete rr.c3; } commit(true); return; }
      if (path && t.type === 'checkbox') { set(path, t.checked); commit(/\.on$/.test(path)); }
      else if (t === fxSel || t === shSel) { var tp = panel.querySelector('.wk-tp'); if (tp && !saving) tp.outerHTML = presetsHTML(); }
    });
    panel.addEventListener('keydown', function (e) {
      if (!e.target.hasAttribute || !e.target.hasAttribute('data-cp-name')) return;
      if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); savePreset(); }
      else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); saving = false; render(); }
    });
    render();
    // Превью карточки — справа от настроек и «прилипает» при прокрутке.
    var row = field.querySelector('.wk-fx-row');
    field.appendChild(wrapEl);
    if (row) {
      side.appendChild(row);
      var pv = row.querySelector('.wk-fx-preview');
      if (pv && !pv.querySelector('.wk-pv-name')) { var sh = document.createElement('span'); sh.className = 'wk-pv-shade'; var nm = document.createElement('span'); nm.className = 'wk-pv-name'; pv.appendChild(sh); pv.appendChild(nm); }
      if (window.__wikiTfxSample) window.__wikiTfxSample();
    }
    var lastP = JSON.stringify(readPresets());
    var timer = setInterval(function () { if (!panel.isConnected) { clearInterval(timer); return; } var now = JSON.stringify(readPresets()); if (now !== lastP && !saving) { lastP = now; var tp = panel.querySelector('.wk-tp'); if (tp) tp.outerHTML = presetsHTML(); } }, 2000);
  }
  var pt = 0;
  new MutationObserver(function () { if (!pt) pt = requestAnimationFrame(function () {
    pt = 0;
    var f = document.getElementById('wikiEditorForm'); if (!f) return;
    var h = f.querySelector('[data-field="card_style"]'); if (!h) return;
    var field = h.closest('[data-editor-field], .wiki-editor-field'); if (!field || field.querySelector('.wk-cs-panel')) return;
    if (!field.querySelector('.wk-fx-row')) return; // ждём, пока появится превью карточки
    build(field);
    if (window.__wikiFxPreview) window.__wikiFxPreview();
  }); }).observe(document.documentElement, { childList: true, subtree: true });
})();
