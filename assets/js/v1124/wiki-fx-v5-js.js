/* wk-static-js v1124: wiki-fx-v5-js */

(function () {
  'use strict';
  var R = Math.random, NS = 'http://www.w3.org/2000/svg', uid = 0, nodes = [];
  // «Анимации карточек» выключены в настройках Каюты — таймерные эффекты (выстрелы, разрез, движение, молнии) тоже стоят.
  var reduce = { get matches() { return !!((window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || document.documentElement.classList.contains('wk-cardfx-off')); } };
  function pauseLoop1124(n) { if(n.__mvLoop && n.__mvLoop.playState !== 'paused') { try{n.__mvLoop.pause();}catch(e){} } }
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) { es.forEach(function (e) { var n=e.target;n.__v5Vis=e.isIntersecting;if(!n.__v5Vis)pauseLoop1124(n); }); }) : null;
  function reg(n) {
    if (n.__v5) return; n.__v5 = true; nodes.push(n);
    n.__v5Vis = !io; if (io) io.observe(n);
    var ev = Number(n.dataset.every) || 5;
    n.__v5Next = performance.now() + (n.closest('.wk-fx-preview') ? 700 : 500 + R() * ev * 1000);
  }
  function scan() { if (document.hidden) return; document.querySelectorAll('.wk-cs-gun, .wk-cs-split, .wk-cs-move').forEach(reg); }
  window.__wikiFx5Scan = scan;
  function el(tag, attrs, parent) { var e = document.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
  function hostOf(n) { return n.closest('.character-item, .article-inline-image-wrap, .wk-fx-preview') || (n.parentElement && n.parentElement.parentElement); }

  /* ---------- Выстрелы: вспышка у края, трассер, искры и след пули ---------- */
  function fire(n) {
    if (!n || !n.isConnected) return;
    var W = n.clientWidth, H = n.clientHeight; if (W < 20 || H < 20) return;
    var cnt = Math.max(1, Math.min(12, Number(n.dataset.n) || 3)), col = n.dataset.c || '#ffd36b', holes = n.dataset.holes !== 'off', from = n.dataset.from || '';
    var k = Math.max(0.7, Math.min(1.7, W / 220)), id = 'wkg' + (++uid);
    var svg = el('svg', { 'class': 'wk-gun-svg', viewBox: '0 0 ' + W + ' ' + H, 'aria-hidden': 'true' });
    svg.innerHTML = '<defs><filter id="' + id + 'b" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="' + (1.6 * k).toFixed(1) + '"/></filter>'
      + '<radialGradient id="' + id + 'h"><stop offset="0" stop-color="#000"/><stop offset=".38" stop-color="#120a05"/><stop offset=".62" stop-color="#3a2a1c" stop-opacity=".85"/><stop offset="1" stop-color="#6b5440" stop-opacity="0"/></radialGradient></defs>';
    var holeLayer = el('g', {}, svg), fxLayer = el('g', {}, svg);
    n.appendChild(svg);
    var side0 = from === 'left' ? 0 : from === 'right' ? 1 : (R() < 0.5 ? 0 : 1), last = 0;
    for (var i = 0; i < cnt; i++) {
      var delay = i === 0 ? 0 : last + 70 + R() * 120; last = delay;
      (function (dl, side) { setTimeout(function () { if (svg.isConnected) shot(svg, holeLayer, fxLayer, W, H, k, col, holes, side, id, n); }, dl); })(delay, from ? side0 : (R() < 0.7 ? side0 : 1 - side0));
    }
    setTimeout(function () { svg.remove(); }, last + (holes ? 3800 : 900));
  }
  function shot(svg, holeLayer, fxLayer, W, H, k, col, holes, side, id, n) {
    var oy = H * (0.18 + R() * 0.64), ox = side === 0 ? -8 : W + 8, ex = side === 0 ? 1 : W - 1;
    var tx = W * (0.18 + R() * 0.64), ty = H * (0.14 + R() * 0.66);
    var travel = 80 + R() * 40;
    // вспышка у края
    var mf = el('g', { style: 'transform-box:view-box;transform-origin:' + ex + 'px ' + oy + 'px' }, fxLayer);
    el('circle', { cx: ex, cy: oy, r: 11 * k, fill: col, filter: 'url(#' + id + 'b)', opacity: '.9' }, mf);
    var ang = Math.atan2(ty - oy, tx - ox), star = [];
    for (var j = 0; j < 12; j++) { var a = ang + j / 12 * Math.PI * 2, rr = (j % 2 ? 3 : (j === 0 ? 16 : 8 + R() * 4)) * k; star.push((ex + Math.cos(a) * rr).toFixed(1) + ',' + (oy + Math.sin(a) * rr).toFixed(1)); }
    el('polygon', { points: star.join(' '), fill: '#fff6cf' }, mf);
    mf.animate([{ opacity: 0, transform: 'scale(.4)' }, { opacity: 1, transform: 'scale(1.1)', offset: 0.2 }, { opacity: 0, transform: 'scale(1.3)' }], { duration: 110, easing: 'ease-out', fill: 'forwards' });
    // трассер
    var path = 'M' + ox.toFixed(1) + ' ' + oy.toFixed(1) + 'L' + tx.toFixed(1) + ' ' + ty.toFixed(1);
    var tg = el('path', { d: path, stroke: col, 'stroke-width': (4.5 * k).toFixed(1), 'stroke-linecap': 'round', pathLength: 100, 'stroke-dasharray': '16 140', 'stroke-dashoffset': 16, fill: 'none', filter: 'url(#' + id + 'b)', opacity: '.7' }, fxLayer);
    var tc = el('path', { d: path, stroke: '#fffbe8', 'stroke-width': (1.4 * k).toFixed(1), 'stroke-linecap': 'round', pathLength: 100, 'stroke-dasharray': '12 140', 'stroke-dashoffset': 12, fill: 'none' }, fxLayer);
    [tg, tc].forEach(function (p) { var a = p.animate([{ strokeDashoffset: p === tg ? 16 : 12, opacity: 1 }, { strokeDashoffset: -88, opacity: 1, offset: 0.92 }, { strokeDashoffset: -100, opacity: 0 }], { duration: travel, easing: 'linear', fill: 'forwards' }); a.onfinish = function () { p.remove(); }; });
    setTimeout(function () {
      if (!svg.isConnected) return;
      // попадание: вспышка и искры
      var hit = el('g', { style: 'transform-box:view-box;transform-origin:' + tx + 'px ' + ty + 'px' }, fxLayer);
      el('circle', { cx: tx, cy: ty, r: 7 * k, fill: col, filter: 'url(#' + id + 'b)' }, hit);
      el('circle', { cx: tx, cy: ty, r: 2.2 * k, fill: '#fff' }, hit);
      var back = Math.atan2(oy - ty, ox - tx);
      for (var s = 0; s < 7; s++) {
        var a = back + (R() * 2 - 1) * 1.3, l = (5 + R() * 9) * k;
        el('line', { x1: tx, y1: ty, x2: (tx + Math.cos(a) * l).toFixed(1), y2: (ty + Math.sin(a) * l).toFixed(1), stroke: s % 2 ? '#fff3c0' : col, 'stroke-width': (0.9 * k).toFixed(2), 'stroke-linecap': 'round' }, hit);
      }
      hit.animate([{ opacity: 1, transform: 'scale(.4)' }, { opacity: 1, transform: 'scale(1)', offset: 0.35 }, { opacity: 0, transform: 'scale(1.5)' }], { duration: 280, easing: 'ease-out', fill: 'forwards' }).onfinish = function () { hit.remove(); };
      // след пули: тёмное отверстие, обожжённый край и трещины
      if (holes) {
        var hg = el('g', {}, holeLayer);
        for (var c = 0; c < 5; c++) {
          var ca = R() * Math.PI * 2, pts = [[tx, ty]], len = (5 + R() * 9) * k, cx = tx, cy = ty;
          for (var q = 1; q <= 3; q++) { cx += Math.cos(ca + (R() * 2 - 1) * 0.5) * len / 3; cy += Math.sin(ca + (R() * 2 - 1) * 0.5) * len / 3; pts.push([cx, cy]); }
          el('polyline', { points: pts.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' '), fill: 'none', stroke: 'rgba(25,20,16,.75)', 'stroke-width': (0.65 * k).toFixed(2), 'stroke-linecap': 'round' }, hg);
          el('polyline', { points: pts.map(function (p) { return (p[0] + .6).toFixed(1) + ',' + (p[1] + .6).toFixed(1); }).join(' '), fill: 'none', stroke: 'rgba(255,255,255,.22)', 'stroke-width': (0.4 * k).toFixed(2) }, hg);
        }
        el('circle', { cx: tx, cy: ty, r: 6.5 * k, fill: 'url(#' + id + 'h)' }, hg);
        el('circle', { cx: tx, cy: ty, r: 2.2 * k, fill: '#050302' }, hg);
        el('circle', { cx: tx - .5 * k, cy: ty - .5 * k, r: 2.6 * k, fill: 'none', stroke: 'rgba(255,230,190,.3)', 'stroke-width': (0.5 * k).toFixed(2) }, hg);
        hg.animate([{ opacity: 0 }, { opacity: 1, offset: 0.03 }, { opacity: 1, offset: 0.75 }, { opacity: 0 }], { duration: 3200, fill: 'forwards' });
      }
      // лёгкая отдача карточки
      var host = hostOf(n);
      if (host && host.animate && host.getAttribute('data-amb') !== 'quake') host.animate([{ translate: '0 0' }, { translate: ((R() * 2 - 1) * 1.6).toFixed(1) + 'px ' + ((R() * 2 - 1) * 1.6).toFixed(1) + 'px' }, { translate: '0 0' }], { duration: 90, composite: 'add' });
    }, travel * 0.9);
  }
  window.__wikiGunFire = fire;

  /* ---------- Бара Бара: картинка разрезается на куски, они разлетаются и собираются ---------- */
  function findImg(host) {
    var imgs = host ? host.querySelectorAll('img') : [];
    for (var i = 0; i < imgs.length; i++) { var im = imgs[i]; if (im.closest('.wk-cs, .wk-amb-p, .wk-split-cl')) continue; if (im.complete && im.naturalWidth > 1 && im.getBoundingClientRect().width > 10) return im; }
    return null;
  }
  function yAt(poly, x) { for (var i = 0; i < poly.length - 1; i++) { var a = poly[i], b = poly[i + 1]; if (x >= a[0] && x <= b[0]) return a[1] + (b[1] - a[1]) * (x - a[0]) / ((b[0] - a[0]) || 1); } return poly[poly.length - 1][1]; }
  function split(n) {
    if (!n || !n.isConnected || n.__splitBusy) return;
    var host = hostOf(n), img = findImg(host), bgs = null;
    if (!img) { var hb = host ? getComputedStyle(host) : null; if (!hb || !/url\(/.test(hb.backgroundImage)) return; bgs = hb; } // превью редактора: картинка — фон
    var W = n.clientWidth; if (W < 20) return;
    var nr = n.getBoundingClientRect(), sc = W / (nr.width || W);
    var wrap = img ? img.parentElement : n, wr = wrap.getBoundingClientRect(), ir = img ? img.getBoundingClientRect() : nr;
    // сцена = область картинки, внутри неё — копии картинки, разрезанные на куски
    var SL = (wr.left - nr.left) * sc, ST = (wr.top - nr.top) * sc, SW = wr.width * sc, SH = wr.height * sc;
    var cs = img ? getComputedStyle(img) : null;
    var cnt = Math.max(3, Math.min(7, Number(n.dataset.n) || 4)), far = { near: 0.55, far: 1.6 }[n.dataset.far] || 1;
    var lines = [[[-6, -6], [106, -6]]];
    for (var c = 1; c < cnt; c++) {
      var base = c / cnt * 100 + (R() * 2 - 1) * (28 / cnt), tilt = (R() * 2 - 1) * 10, pts = [];
      for (var j = 0; j <= 5; j++) { var x = -6 + j / 5 * 112; pts.push([x, base + tilt * (x / 100 - 0.5) + (j > 0 && j < 5 ? (R() * 2 - 1) * 1.6 : 0)]); }
      lines.push(pts);
    }
    lines.push([[-6, 106], [106, 106]]);
    var polys = [];
    for (var p = 0; p < lines.length - 1; p++) {
      var top = lines[p], bot = lines[p + 1];
      if (cnt >= 4 && p === Math.floor(cnt / 2)) { // средний кусок ещё и пополам — как руки Багги
        var vx = 42 + R() * 16, yt = yAt(top, vx), yb = yAt(bot, vx), vm = (yt + yb) / 2, jx = vx + (R() * 2 - 1) * 3;
        polys.push(top.filter(function (q) { return q[0] < vx; }).concat([[vx, yt], [jx, vm], [vx, yb]], bot.filter(function (q) { return q[0] < vx; }).reverse()));
        polys.push([[vx, yt]].concat(top.filter(function (q) { return q[0] > vx; }), bot.filter(function (q) { return q[0] > vx; }).reverse(), [[vx, yb], [jx, vm]]));
      } else polys.push(top.concat(bot.slice().reverse()));
    }
    n.innerHTML = '';
    var stage = document.createElement('div'); stage.style.cssText = 'position:absolute;left:' + SL + 'px;top:' + ST + 'px;width:' + SW + 'px;height:' + SH + 'px;overflow:hidden;border-radius:inherit';
    n.appendChild(stage);
    var back = document.createElement('div'); back.className = 'wk-split-back'; stage.appendChild(back);
    var IL = (ir.left - wr.left) * sc, IT = (ir.top - wr.top) * sc, IW = ir.width * sc, IH = ir.height * sc;
    var D = 2700 + R() * 700, pcs = [];
    polys.forEach(function (poly) {
      var pc = document.createElement('div'); pc.className = 'wk-split-pc';
      var cl = document.createElement('div'); cl.className = 'wk-split-cl';
      cl.style.clipPath = 'polygon(' + poly.map(function (q) { return q[0].toFixed(2) + '% ' + q[1].toFixed(2) + '%'; }).join(',') + ')';
      var cp;
      if (img) {
        cp = document.createElement('img'); cp.alt = ''; cp.src = img.currentSrc || img.src; cp.referrerPolicy = img.referrerPolicy || '';
        // !important: правила каталога для картинок карточки (масштаб, сдвиг) не должны действовать на копию
        cp.style.cssText = 'position:absolute!important;left:' + IL + 'px!important;top:' + IT + 'px!important;right:auto!important;bottom:auto!important;width:' + IW + 'px!important;height:' + IH + 'px!important;max-width:none!important;max-height:none!important;object-fit:' + cs.objectFit + '!important;object-position:' + cs.objectPosition + '!important;transform:none!important;scale:none!important;translate:none!important;rotate:none!important;opacity:1!important;transition:none!important;animation:none!important;filter:' + (cs.filter && cs.filter !== 'none' ? cs.filter : 'none') + '!important';
      } else {
        cp = document.createElement('div');
        cp.style.cssText = 'position:absolute;inset:0;background-image:' + bgs.backgroundImage + ';background-size:' + bgs.backgroundSize + ';background-position:' + bgs.backgroundPosition + ';background-repeat:' + bgs.backgroundRepeat;
      }
      cl.appendChild(cp); pc.appendChild(cl); stage.appendChild(pc);
      var cy = poly.reduce(function (a, q) { return a + q[1]; }, 0) / poly.length / 100, cx = poly.reduce(function (a, q) { return a + q[0]; }, 0) / poly.length / 100;
      pcs.push({ el: pc, cx: cx, cy: cy });
    });
    // линии разреза — короткая белая вспышка
    var cut = el('svg', { 'class': 'wk-split-cut', viewBox: '0 0 100 100', preserveAspectRatio: 'none' }, stage);
    lines.slice(1, -1).forEach(function (l) { el('polyline', { points: l.map(function (q) { return q[0] + ',' + q[1]; }).join(' '), fill: 'none', stroke: '#fff', 'stroke-width': '.8', 'vector-effect': 'non-scaling-stroke', style: 'filter:drop-shadow(0 0 2px #fff)' }, cut); });
    cut.animate([{ opacity: 0 }, { opacity: 1, offset: 0.25 }, { opacity: 0 }], { duration: 260, fill: 'forwards' });
    back.animate([{ opacity: 0 }, { opacity: 0, offset: 0.05 }, { opacity: 1, offset: 0.08 }, { opacity: 1, offset: 0.86 }, { opacity: 0, offset: 0.88 }, { opacity: 0 }], { duration: D, fill: 'forwards' });
    pcs.forEach(function (o) {
      var dx = ((o.cx - 0.5) * 10 + (R() * 2 - 1) * 7) * far, dy = ((o.cy - 0.5) * 16 + (R() * 2 - 1) * 4) * far, rot = (R() * 2 - 1) * 9 * far;
      var bx = (R() * 2 - 1) * 2.2, by = (R() * 2 - 1) * 2.6;
      o.el.animate([
        { transform: 'translate(0,0) rotate(0deg)', offset: 0 },
        { transform: 'translate(0,0) rotate(0deg)', offset: 0.08, easing: 'cubic-bezier(.2,.8,.3,1)' },
        { transform: 'translate(' + dx.toFixed(2) + '%,' + dy.toFixed(2) + '%) rotate(' + rot.toFixed(1) + 'deg)', offset: 0.24, easing: 'ease-in-out' },
        { transform: 'translate(' + (dx + bx).toFixed(2) + '%,' + (dy + by).toFixed(2) + '%) rotate(' + (rot * 0.8).toFixed(1) + 'deg)', offset: 0.46, easing: 'ease-in-out' },
        { transform: 'translate(' + (dx - bx * 0.6).toFixed(2) + '%,' + (dy - by * 0.7).toFixed(2) + '%) rotate(' + (rot * 1.1).toFixed(1) + 'deg)', offset: 0.68, easing: 'cubic-bezier(.6,0,.4,1)' },
        { transform: 'translate(0,0) rotate(0deg)', offset: 0.86, easing: 'ease-out' },
        { transform: 'translate(0,0) rotate(0deg)', offset: 1 }
      ], { duration: D, fill: 'forwards' });
    });
    n.__splitBusy = true;
    setTimeout(function () { n.innerHTML = ''; n.__splitBusy = false; }, D + 60);
  }
  window.__wikiSplitRun = split;


  /* ---------- Движение карточки: резина, подёргивание, прыжок, парение и т. д. ---------- */
  var LOOP = { float: 1, sway: 1, heart: 1, jelly: 1 };
  function f2(v) { return Math.round(v * 1000) / 1000; }
  function moveFrames(kind, k) {
    var r = function (a) { return ((R() * 2 - 1) * a * k).toFixed(1); };
    switch (kind) {
      case 'rubber': return { d: 950, e: 'ease-in-out', kf: [{ scale: '1 1' }, { scale: f2(1 + .17 * k) + ' ' + f2(1 - .13 * k), offset: .16 }, { scale: f2(1 - .11 * k) + ' ' + f2(1 + .13 * k), offset: .36 }, { scale: f2(1 + .07 * k) + ' ' + f2(1 - .06 * k), offset: .56 }, { scale: f2(1 - .03 * k) + ' ' + f2(1 + .03 * k), offset: .76 }, { scale: '1 1' }] };
      case 'twitch': var kf = [{ translate: '0px 0px', rotate: '0deg' }]; for (var i = 1; i < 7; i++) kf.push({ translate: r(4) + 'px ' + r(2.5) + 'px', rotate: r(1.6) + 'deg', offset: i / 8 }); kf.push({ translate: '0px 0px', rotate: '0deg' }); return { d: 380, e: 'linear', kf: kf };
      case 'bounce': return { d: 900, e: 'ease-in-out', kf: [{ translate: '0px 0px', scale: '1 1' }, { translate: '0px 0px', scale: f2(1 + .08 * k) + ' ' + f2(1 - .08 * k), offset: .1 }, { translate: '0px ' + (-18 * k).toFixed(1) + 'px', scale: f2(1 - .04 * k) + ' ' + f2(1 + .05 * k), offset: .38, easing: 'ease-in' }, { translate: '0px 0px', scale: f2(1 + .1 * k) + ' ' + f2(1 - .1 * k), offset: .62, easing: 'ease-out' }, { translate: '0px ' + (-5 * k).toFixed(1) + 'px', scale: '1 1', offset: .78, easing: 'ease-in' }, { translate: '0px 0px', scale: '1 1' }] };
      case 'flip': return { d: 1200, e: 'cubic-bezier(.6,0,.3,1)', kf: [{ rotate: 'y 0deg' }, { rotate: 'y 360deg' }] };
      case 'shake': var sk = []; for (var j = 0; j <= 10; j++) { var dm = 1 - j / 10; sk.push({ translate: j === 0 || j === 10 ? '0px 0px' : (r(7) * dm).toFixed(1) + 'px ' + (r(4) * dm).toFixed(1) + 'px', offset: j / 10 }); } return { d: 520, e: 'linear', kf: sk };
      case 'glitch': return { d: 420, e: 'steps(1,end)', kf: [{ translate: '0px 0px', offset: 0 }, { translate: (-7 * k).toFixed(1) + 'px 0px', offset: .12 }, { translate: (5 * k).toFixed(1) + 'px 1px', offset: .24 }, { translate: '0px 0px', offset: .4 }, { translate: (3 * k).toFixed(1) + 'px -1px', offset: .55 }, { translate: (-2 * k).toFixed(1) + 'px 0px', offset: .7 }, { translate: '0px 0px', offset: .85 }, { translate: '0px 0px', offset: 1 }] };
      case 'float': return { d: 4200, e: 'ease-in-out', loop: 1, kf: [{ translate: '0px 0px', rotate: '0deg' }, { translate: '0px ' + (-6 * k).toFixed(1) + 'px', rotate: (.7 * k).toFixed(2) + 'deg', offset: .5 }, { translate: '0px 0px', rotate: '0deg' }] };
      case 'sway': return { d: 3400, e: 'ease-in-out', loop: 1, kf: [{ rotate: (-2.2 * k).toFixed(2) + 'deg' }, { rotate: (2.2 * k).toFixed(2) + 'deg', offset: .5 }, { rotate: (-2.2 * k).toFixed(2) + 'deg' }] };
      case 'heart': return { d: 1100, e: 'ease-out', loop: 1, kf: [{ scale: '1' }, { scale: f2(1 + .04 * k) + '', offset: .12 }, { scale: '1', offset: .26 }, { scale: f2(1 + .028 * k) + '', offset: .38 }, { scale: '1', offset: .56 }, { scale: '1' }] };
      case 'jelly': return { d: 1700, e: 'ease-in-out', loop: 1, kf: [{ scale: '1 1' }, { scale: f2(1 + .045 * k) + ' ' + f2(1 - .045 * k), offset: .25 }, { scale: '1 1', offset: .5 }, { scale: f2(1 - .045 * k) + ' ' + f2(1 + .045 * k), offset: .75 }, { scale: '1 1' }] };
    }
    return null;
  }
  function moveCfg(n) { return { kind: n.dataset.kind || 'rubber', k: { weak: .55, strong: 1.7 }[n.dataset.pow] || 1, trig: n.dataset.trig || '' }; }
  function playMove(n) {
    if (!n || !n.isConnected) return; var host = hostOf(n); if (!host || !host.animate) return;
    var c = moveCfg(n), m = moveFrames(c.kind, c.k); if (!m || m.loop) return;
    try { host.animate(m.kf, { duration: m.d, easing: m.e, composite: 'add' }); } catch (e) {}
  }
  function loopMove(n) {
    var host = hostOf(n); if (!host || !host.animate) return;
    var c = moveCfg(n), sig = c.kind + c.k;
    if (n.__mvLoop && n.__mvSig === sig) { if(n.__mvLoop.playState==='paused')try{n.__mvLoop.play();}catch(e){} return; }
    if (n.__mvLoop) { try { n.__mvLoop.cancel(); } catch (e) {} n.__mvLoop = null; }
    var m = moveFrames(c.kind, c.k); n.__mvSig = sig; if (!m || !m.loop || reduce.matches) return;
    try { n.__mvLoop = host.animate(m.kf, { duration: m.d, easing: m.e, iterations: Infinity, composite: 'add', delay: -R() * m.d }); } catch (e) {}
  }
  document.addEventListener('pointerdown', function (e) {
    var t = e.target; if (!t || !t.closest) return;
    var host = t.closest('.character-item, .article-inline-image-wrap, .wk-fx-preview'); if (!host) return;
    var mv = host.querySelector(':scope > .wk-cs > .wk-cs-move'); if (!mv || (reduce.matches && !host.closest('.wk-fx-preview'))) return;
    var tr = mv.dataset.trig; if (tr === 'click' || tr === 'both') playMove(mv);
  }, true);
  window.__wikiMovePlay = playMove;
  setInterval(function () {
    var now = performance.now();
    for (var i = nodes.length - 1; i >= 0; i--) {
      var n = nodes[i];
      if (!n.isConnected) { nodes.splice(i, 1); n.__v5 = false; if (io) io.unobserve(n); if (n.__mvLoop) { try { n.__mvLoop.cancel(); } catch (e) {} n.__mvLoop = null; } continue; }
      if (n.classList.contains('wk-cs-move')) {
        var mc = moveCfg(n);
        if (document.hidden || reduce.matches) { if (n.__mvLoop) { try { n.__mvLoop.cancel(); } catch (e) {} n.__mvLoop = null; } continue; }
        if (LOOP[mc.kind]) { if (window.__wkFxGate && !window.__wkFxGate(n)) { if (n.__mvLoop) { try { n.__mvLoop.cancel(); } catch (e) {} n.__mvLoop = null; } n.__mvSig = ''; continue; } if(!n.__v5Vis){pauseLoop1124(n);continue;} loopMove(n); continue; }
        if (n.__mvLoop) { try { n.__mvLoop.cancel(); } catch (e) {} n.__mvLoop = null; }
        if (mc.trig === 'click' || document.hidden || !n.__v5Vis || reduce.matches || now < n.__v5Next || (window.__wkFxGate && !window.__wkFxGate(n))) continue;
        playMove(n); n.__v5Next = now + (Number(n.dataset.every) || 4) * 1000 * (0.6 + R() * 0.8); continue;
      }
      if (document.hidden || !n.__v5Vis || reduce.matches || now < n.__v5Next || (window.__wkFxGate && !window.__wkFxGate(n))) continue;
      var isGun = n.classList.contains('wk-cs-gun'), ev = Number(n.dataset.every) || (isGun ? 4 : 6);
      if (isGun) fire(n); else split(n);
      n.__v5Next = now + ev * 1000 * (0.6 + R() * 0.8) + (isGun ? 0 : 3000);
    }
  }, 120);
  setInterval(scan, 1000); document.addEventListener('visibilitychange', function(){if(document.hidden)nodes.forEach(pauseLoop1124);else scan();}); scan();
})();
