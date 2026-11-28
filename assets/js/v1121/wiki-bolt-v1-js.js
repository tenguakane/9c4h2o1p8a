/* wk-static-js v1121: wiki-bolt-v1-js */

(function () {
  'use strict';
  var R = Math.random, nodes = [], uid = 0;
  // «Анимации карточек» выключены в настройках Каюты — таймерные эффекты (выстрелы, разрез, движение, молнии) тоже стоят.
  var reduce = { get matches() { return !!((window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || document.documentElement.classList.contains('wk-cardfx-off')); } };
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) { es.forEach(function (e) { e.target.__bVis = e.isIntersecting; }); }) : null;

  function cfg(n) {
    if (n.classList.contains('wk-cs-bolt')) {
      var d = n.dataset;
      return { c: d.c || '#9fd4ff', every: Number(d.every) || 4, len: d.len || 'mix', br: d.br !== 'none', w: Number(d.w) || 2, flash: d.flash !== 'off', from: d.from || 'top' };
    }
    // Столкновение королевских воль: чёрные молнии с красным свечением бьют с двух сторон навстречу
    if (n.parentElement && n.parentElement.getAttribute('data-amb') === 'haoclash') return { c: '#ff1f4b', core: '#14000a', every: 1.7, len: 'long', br: true, w: 2.4, flash: true, from: 'clash', blend: 'normal' };
    return { c: '#a9d2ff', every: 3.4, len: 'mix', br: true, w: 2, flash: true, from: 'top' }; // библиотечная «Молния»
  }
  function rate(n) { var h = n.closest('[data-cs-rate]'); if (!h || n.classList.contains('wk-cs-bolt')) return 1; var r = Number(h.getAttribute('data-cs-rate')); return isFinite(r) ? r : 1; }
  function nextDelay(c) {
    if (R() < 0.18) return 250 + R() * 450;           // иногда — серия из двух разрядов подряд
    return c.every * 1000 * (0.35 + R() * 1.3);
  }
  function reg(n) {
    if (n.__bolt) return; n.__bolt = true; nodes.push(n);
    n.__bVis = !io; if (io) io.observe(n);
    n.__bNext = performance.now() + (n.closest('.wk-fx-preview') ? 450 : 300 + R() * cfg(n).every * 1000);
  }
  function scan() { if (document.hidden) return; document.querySelectorAll('.wk-cs-bolt, [data-amb="thunder"] > .wk-amb-a, [data-amb="haoclash"] > .wk-amb-a').forEach(reg); }
  window.__wikiBoltScan = scan;

  // Ломаная молнии: делим отрезок пополам и сдвигаем середину поперёк — так получается «рваный» разряд.
  function zig(x0, y0, x1, y1, rough, depth) {
    var pts = [[x0, y0], [x1, y1]];
    for (var d = 0; d < depth; d++) {
      var np = [pts[0]];
      for (var i = 0; i < pts.length - 1; i++) {
        var a = pts[i], b = pts[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, off = (R() * 2 - 1) * L * rough;
        np.push([(a[0] + b[0]) / 2 - dy / L * off, (a[1] + b[1]) / 2 + dx / L * off], b);
      }
      pts = np;
    }
    return pts;
  }
  function pd(pts) { return 'M' + pts.map(function (p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join('L'); }
  function lenFrac(len) {
    if (len === 'short') return 0.22 + R() * 0.25;
    if (len === 'long') return 0.8 + R() * 0.35;
    return R() < 0.45 ? 0.2 + R() * 0.3 : 0.55 + R() * 0.55;
  }
  function start(c, W, H) {
    var x, y, ang;
    if (c.from === 'any') { x = W * (0.12 + R() * 0.76); y = H * (0.08 + R() * 0.6); ang = R() * Math.PI * 2; }
    else if (c.from === 'edge') {
      var s = Math.floor(R() * 4);
      if (s === 0) { x = W * R(); y = -3; ang = Math.PI / 2; } else if (s === 1) { x = W + 3; y = H * R(); ang = Math.PI; }
      else if (s === 2) { x = -3; y = H * R(); ang = 0; } else { x = W * R(); y = H + 3; ang = -Math.PI / 2; }
      ang += (R() * 2 - 1) * 0.6;
    } else { x = W * (0.08 + R() * 0.84); y = -4; ang = Math.PI / 2 + (R() * 2 - 1) * 0.45; }
    return [x, y, ang];
  }
  function strokes(pts, w, op, cls) { return '<path class="' + cls + '" d="' + pd(pts) + '" stroke-width="' + w.toFixed(2) + '" opacity="' + op + '"/>'; }
  // Один разряд: ствол сужается к концу, ветки и под-ветки
  function genBolt(c, W, H, k, side) {
    var s, L;
    if (c.from === 'clash') { // две воли навстречу друг другу: с левого и правого края к центру
      var left = side === 0;
      s = [left ? -4 : W + 4, H * (0.12 + R() * 0.76), (left ? 0 : Math.PI) + (R() * 2 - 1) * 0.55];
      L = W * (0.55 + R() * 0.45);
    } else { s = start(c, W, H); L = H * lenFrac(c.len) * (c.from === 'any' ? 0.7 : 1); }
    var x1 = s[0] + Math.cos(s[2]) * L, y1 = s[1] + Math.sin(s[2]) * L;
    var main = zig(s[0], s[1], x1, y1, 0.2 + R() * 0.08, L > H * 0.5 ? 6 : 5);
    var w = c.w * k, core = '', glow = '';
    var q = Math.floor(main.length / 3);
    [[0, q + 1, 1], [q, 2 * q + 1, 0.72], [2 * q, main.length, 0.45]].forEach(function (seg) {
      var part = main.slice(seg[0], seg[1]); core += strokes(part, w * seg[2], 1, 'c'); glow += strokes(part, w * seg[2] * 4.5, 0.5, 'g');
    });
    if (c.br) {
      var nb = Math.max(1, Math.round(L / H * 3 + R() * 1.5));
      for (var b = 0; b < nb; b++) {
        var i = Math.floor(main.length * (0.12 + R() * 0.6)), p = main[i], p2 = main[Math.min(main.length - 1, i + 3)];
        var dir = Math.atan2(p2[1] - p[1], p2[0] - p[0]) + (R() < 0.5 ? -1 : 1) * (0.35 + R() * 0.6), bl = L * (0.14 + R() * 0.32);
        var br = zig(p[0], p[1], p[0] + Math.cos(dir) * bl, p[1] + Math.sin(dir) * bl, 0.25, 4);
        core += strokes(br, w * 0.5, 0.85, 'c'); glow += strokes(br, w * 2.6, 0.35, 'g');
        if (R() < 0.4) {
          var j = Math.floor(br.length * (0.3 + R() * 0.4)), bp = br[j], d2 = dir + (R() < 0.5 ? -1 : 1) * (0.3 + R() * 0.5), sl = bl * (0.3 + R() * 0.35);
          var sb = zig(bp[0], bp[1], bp[0] + Math.cos(d2) * sl, bp[1] + Math.sin(d2) * sl, 0.25, 3);
          core += strokes(sb, w * 0.32, 0.7, 'c'); glow += strokes(sb, w * 1.6, 0.3, 'g');
        }
      }
    }
    return { core: core, glow: glow, s: s };
  }
  function draw(n, c) {
    var W = n.clientWidth, H = n.clientHeight; if (W < 20 || H < 20) return;
    var k = Math.max(0.7, Math.min(1.6, W / 220));          // в статье и в превью — толще
    var count = c.from === 'clash' ? 2 : 1, core = '', glow = '', s = null;
    for (var bi = 0; bi < count; bi++) { var g = genBolt(c, W, H, k, bi); core += g.core; glow += g.glow; s = s || g.s; }
    if (c.from === 'clash') s = [W / 2, H * (0.3 + R() * 0.4)];
    var id = 'wkbg' + (++uid), coreCol = c.core || '#fff';
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'wk-bolt-svg'); svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.setAttribute('aria-hidden', 'true');
    if (c.blend) svg.style.mixBlendMode = c.blend;
    svg.innerHTML = '<defs><filter id="' + id + '" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="' + (2.2 * k).toFixed(1) + '"/></filter></defs>'
      + '<g fill="none" stroke-linecap="round" stroke-linejoin="round">'
      + '<g stroke="' + c.c + '" filter="url(#' + id + ')">' + glow + '</g>'
      + '<g stroke="' + c.c + '" opacity=".9">' + core.replace(/class="c"/g, 'class="m"').replace(/stroke-width="([\d.]+)"/g, function (m, v) { return 'stroke-width="' + (Number(v) * 2).toFixed(2) + '"'; }) + '</g>'
      + '<g stroke="' + coreCol + '">' + core + '</g></g>';
    n.appendChild(svg);
    // Мерцание: разряд вспыхивает 2–3 раза и гаснет
    var pats = [
      [[0, 0], [0.04, 1], [0.14, 0.2], [0.22, 0.95], [0.36, 0.25], [0.46, 0.75], [1, 0]],
      [[0, 0], [0.05, 1], [0.2, 0.35], [0.3, 1], [1, 0]],
      [[0, 0], [0.03, 0.9], [0.1, 0.1], [0.16, 1], [0.28, 0.4], [0.4, 0.85], [0.55, 0.2], [1, 0]]
    ];
    var pat = pats[Math.floor(R() * pats.length)], dur = 380 + R() * 260;
    var kf = pat.map(function (p) { return { opacity: p[1], offset: p[0] }; });
    var a = svg.animate(kf, { duration: dur, easing: 'linear' });
    var fl = null;
    if (c.flash) {
      fl = document.createElement('span'); fl.className = 'wk-bolt-flash';
      var fx = (s[0] / W * 100).toFixed(0) + '% ' + (Math.max(0, s[1]) / H * 100).toFixed(0) + '%';
      fl.style.background = 'radial-gradient(ellipse at ' + fx + ',color-mix(in srgb,' + c.c + ' 55%,#fff) 0,color-mix(in srgb,' + c.c + ' 45%,transparent) 30%,transparent 72%)';
      n.appendChild(fl);
      fl.animate(pat.map(function (p) { return { opacity: p[1] * 0.55, offset: p[0] }; }), { duration: dur, easing: 'linear' });
    }
    a.onfinish = function () { svg.remove(); if (fl) fl.remove(); };
    setTimeout(function () { svg.remove(); if (fl) fl.remove(); }, dur + 300);
  }
  window.__wikiBoltStrike = function (n) { if (n) draw(n, cfg(n)); };

  setInterval(function () {
    var now = performance.now();
    for (var i = nodes.length - 1; i >= 0; i--) {
      var n = nodes[i];
      if (!n.isConnected) { nodes.splice(i, 1); n.__bolt = false; if (io) io.unobserve(n); continue; }
      if (document.hidden || !n.__bVis || reduce.matches || now < n.__bNext || (window.__wkFxGate && !window.__wkFxGate(n))) continue;
      var c = cfg(n), r = rate(n);
      if (r <= 0) { n.__bNext = now + 1000; continue; }
      if (n.querySelectorAll(':scope > .wk-bolt-svg').length < 2) draw(n, c);
      n.__bNext = now + nextDelay(c) / r;
    }
  }, 90);
  setInterval(scan, 1000);
  document.addEventListener('visibilitychange', function(){if(!document.hidden) scan();});
  scan();

  // Землетрясение: каждый новый удар — в случайном месте карточки
  function quakeSpot(el) {
    el.style.setProperty('--qx', (18 + R() * 64).toFixed(1) + '%');
    el.style.setProperty('--qy', (16 + R() * 64).toFixed(1) + '%');
    el.style.setProperty('--qr', ((R() * 2 - 1) * 45).toFixed(0) + 'deg');
    el.style.setProperty('--qs', (0.85 + R() * 0.4).toFixed(2));
  }
  document.addEventListener('animationiteration', function (e) {
    if (e.animationName !== 'wkQuake' || e.pseudoElement) return;
    var t = e.target; if (t && t.getAttribute && t.getAttribute('data-amb') === 'quake') quakeSpot(t);
  }, true);
  setInterval(function () {
    if (document.hidden) return;
    document.querySelectorAll('[data-amb="quake"]').forEach(function (el) { if (el.__qAmb !== true) { el.__qAmb = true; quakeSpot(el); } });
  }, 1000);
  // если эффект сменили и вернули — снова случайное место
  new MutationObserver(function (ms) { ms.forEach(function (m) { if (m.target.getAttribute && m.target.getAttribute('data-amb') !== 'quake') m.target.__qAmb = false; }); })
    .observe(document.documentElement, { attributes: true, attributeFilter: ['data-amb'], subtree: true });
})();
