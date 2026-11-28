/* wk-static-js v1121: wiki-gyro */

(function () {
  'use strict';
  var KEY = 'onePieceWikiGyroV1';
  var touchDevice = !!(window.matchMedia && matchMedia('(hover: none), (pointer: coarse)').matches);
  var reduced = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  var supported = 'DeviceOrientationEvent' in window;
  var needsPerm = supported && typeof DeviceOrientationEvent.requestPermission === 'function';
  var root = document.documentElement;
  function wanted() { try { return localStorage.getItem(KEY) !== 'off'; } catch (e) { return true; } }
  function setWanted(on) { try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch (e) {} }
  var listening = false, gotData = false, permState = needsPerm ? 'unknown' : 'granted';
  var b0 = null, g0 = null, tx = 0, ty = 0, cx = 0, cy = 0, raf = 0, lastPaint = 0;
  function clamp(v) { return Math.max(-1, Math.min(1, v)); }
  function onOrient(e) {
    if (e.beta == null || e.gamma == null) return;
    gotData = true;
    var beta = e.beta, gamma = e.gamma;
    var ang = (screen.orientation && screen.orientation.angle) || window.orientation || 0;
    if (ang === 90) { var t = beta; beta = -gamma; gamma = t; } else if (ang === -90 || ang === 270) { var t2 = beta; beta = gamma; gamma = -t2; }
    if (b0 === null) { b0 = beta; g0 = gamma; }
    // Нейтраль медленно подстраивается под то, как держишь телефон.
    b0 += (beta - b0) * 0.006; g0 += (gamma - g0) * 0.006;
    tx = clamp((gamma - g0) / 12); ty = clamp((beta - b0) / 12);
    if (!raf) raf = requestAnimationFrame(paint);
    var nowU = Date.now(); if (nowU - (onOrient.__u || 0) > 1000) { onOrient.__u = nowU; updateUI(); }
  }
  var gyVis = new Set(), gyWatched1121 = new Set(), gyX = '0', gyY = '0', gyIO = null;
  function gySet(el) { if (el.style.getPropertyValue('--gnx') !== gyX) el.style.setProperty('--gnx', gyX); if (el.style.getPropertyValue('--gny') !== gyY) el.style.setProperty('--gny', gyY); }
  function gyWatch(el) {
    if (!gyIO) { if (!('IntersectionObserver' in window)) return; gyIO = new IntersectionObserver(function (es) { es.forEach(function (e) { if (!gyWatched1121.has(e.target) || !e.target.isConnected || !root.classList.contains('wk-gyro-on')) return; if (e.isIntersecting) { gyVis.add(e.target); gySet(e.target); } else gyVis.delete(e.target); }); }, { rootMargin: '80px' }); }
    if (!gyWatched1121.has(el) && el.isConnected) { gyWatched1121.add(el); gyIO.observe(el); }
  }
  function gyPrune1121() { gyWatched1121.forEach(function(el) { if (!el.isConnected) { gyIO.unobserve(el); gyWatched1121.delete(el); gyVis.delete(el); } }); }
  function paint(t) {
    raf = 0;
    if (!root.classList.contains('wk-gyro-on')) return;
    cx += (tx - cx) * 0.25; cy += (ty - cy) * 0.25;
    if (t - lastPaint > 45) {
      lastPaint = t;
      gyX = cx.toFixed(3); gyY = cy.toFixed(3);
      if (gyIO) gyVis.forEach(function (el) { if (!el.isConnected) { gyVis.delete(el); return; } gySet(el); });
      else { root.style.setProperty('--gnx', gyX); root.style.setProperty('--gny', gyY); }
    }
    if (Math.abs(tx - cx) > 0.003 || Math.abs(ty - cy) > 0.003) raf = requestAnimationFrame(paint);
  }
  function start() {
    if (document.hidden || !supported || reduced || !touchDevice || !wanted() || permState !== 'granted') { stop(); return; }
    if (!listening) { window.addEventListener('deviceorientation', onOrient); listening = true; b0 = g0 = null; }
    root.classList.add('wk-gyro-on'); markWide();
  }
  function stop() {
    if (listening) { window.removeEventListener('deviceorientation', onOrient); listening = false; }
    root.classList.remove('wk-gyro-on'); root.style.removeProperty('--gnx'); root.style.removeProperty('--gny');
    gyX = gyY = '0'; gyWatched1121.forEach(function (el) { el.style.removeProperty('--gnx'); el.style.removeProperty('--gny'); });
    if (gyIO) gyIO.disconnect(); gyWatched1121.clear(); gyVis.clear();
    if (raf) cancelAnimationFrame(raf); raf = 0; tx = ty = cx = cy = 0;
    clearTimeout(wideT); wideT = 0; wideNew = []; wideAll = true;
  }
  function askPermission() {
    if (!needsPerm || permState === 'granted') { start(); return Promise.resolve(); }
    return DeviceOrientationEvent.requestPermission().then(function (r) { permState = r === 'granted' ? 'granted' : 'denied'; start(); updateUI(); }, function () { permState = 'denied'; updateUI(); });
  }
  // iOS разрешает датчик только после касания — просим при первом тапе.
  if (needsPerm) document.addEventListener('click', function once() { if (wanted() && permState === 'unknown') { askPermission(); } if (permState !== 'unknown') document.removeEventListener('click', once, true); }, true);
  // Широкие строки списка наклоняются едва заметно, карточки — сильнее.
  var wideT = 0, wideAll = true, wideNew = [];
  function markWide(muts) {
    if (!root.classList.contains('wk-gyro-on')) return;
    if (muts && muts.length) { for (var mi = 0; mi < muts.length; mi++) { var an = muts[mi].addedNodes; for (var ni = 0; ni < an.length; ni++) if (an[ni].nodeType === 1) wideNew.push(an[ni]); } }
    else wideAll = true;
    clearTimeout(wideT);
    wideT = setTimeout(function () {
      if (!root.classList.contains('wk-gyro-on')) { wideNew = []; return; }
      var list;
      if (wideAll || wideNew.length > 400) { list = document.querySelectorAll('.character-item'); [].forEach.call(document.querySelectorAll('.article-inline-image-wrap'), gyWatch); }
      else { list = []; wideNew.forEach(function (n) { if (!n.isConnected) return; if (n.matches && n.matches('.character-item')) list.push(n); if (n.querySelectorAll) [].push.apply(list, n.querySelectorAll('.character-item')); if (n.matches && n.matches('.article-inline-image-wrap')) gyWatch(n); if (n.querySelectorAll) [].forEach.call(n.querySelectorAll('.article-inline-image-wrap'), gyWatch); }); }
      wideAll = false; wideNew = [];
      var sizes = [].map.call(list, function (el) { return [el.offsetWidth, el.offsetHeight]; });
      [].forEach.call(list, function (el, li) { gyWatch(el); el.__gyS = sizes[li]; });
      [].forEach.call(list, function (el) {
        var w = el.__gyS ? el.__gyS[0] : el.offsetWidth, h = el.__gyS ? el.__gyS[1] : el.offsetHeight; el.__gyS = null; if (!w || !h) return;
        var m = w > h * 2.2 ? '3deg' : w > h * 1.3 ? '6deg' : '12deg';
        if (el.style.getPropertyValue('--gmax') !== m) el.style.setProperty('--gmax', m);
        if (!el.querySelector(':scope > .wk-gyro-glare')) { var g = document.createElement('span'); g.className = 'wk-gyro-glare'; g.setAttribute('aria-hidden', 'true'); el.appendChild(g); }
      });
    }, 250);
  }
  new MutationObserver(function (muts) { if (!root.classList.contains('wk-gyro-on')) return; if (muts.some(function(m){return m.removedNodes.length;})) gyPrune1121(); if (muts.some(function(m){return m.addedNodes.length;})) markWide(muts); }).observe(document.body, { childList: true, subtree: true });
  window.addEventListener('resize', function () { markWide(); });
  document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else start(); });

  /* ---------- Переключатель в Каюте ---------- */
  function statusText() {
    if (!supported) return 'Этот браузер не даёт доступ к датчику наклона.';
    if (!wanted()) return 'Выключено. Карточки наклоняются только пальцем.';
    if (permState === 'denied') return 'Доступ к датчику запрещён — разреши «Движение и ориентация» в настройках браузера.';
    if (permState === 'unknown') return 'Нажми переключатель, чтобы разрешить доступ к датчику.';
    if (listening && !gotData) return 'Включено. Ждём данные датчика…';
    return 'Карточки и фото статьи наклоняются вслед за телефоном.';
  }
  function updateUI() {
    document.querySelectorAll('.wk-gyro-set').forEach(function (box) {
      var sw = box.querySelector('.wk-gyro-sw'); var on = wanted() && supported && permState !== 'denied';
      sw.setAttribute('aria-checked', on ? 'true' : 'false');
      var s = box.querySelector('small'); var txt = statusText(); if (s.textContent !== txt) s.textContent = txt;
    });
  }
  /* Эффекты шрифта: включены по умолчанию, выключаются на этом устройстве */
  var TKEY = 'onePieceWikiTextFxV1';
  function tfxOn() { try { return localStorage.getItem(TKEY) !== 'off'; } catch (e) { return true; } }
  function tfxApply() { root.classList.toggle('wk-tfx-off', !tfxOn()); document.querySelectorAll('.wk-tfx-set .wk-gyro-sw').forEach(function (sw) { sw.setAttribute('aria-checked', tfxOn() ? 'true' : 'false'); }); document.querySelectorAll('.wk-tfx-set small').forEach(function (s) { s.textContent = tfxOn() ? 'Переливающиеся, золотые и другие заголовки статей и имена на карточках.' : 'Выключено — заголовки обычным шрифтом.'; }); }
  tfxApply();
  function mountTfx() {
    var shell = document.querySelector('#favoritesSection .cabin-new-shell'); if (!shell || shell.querySelector(':scope > .wk-tfx-set')) return;
    var box = document.createElement('div'); box.className = 'wk-tfx-set';
    box.innerHTML = '<span class="ico" aria-hidden="true">🔤</span><span class="txt"><b>Эффекты шрифта</b><small></small></span><button type="button" class="wk-gyro-sw" role="switch" aria-label="Эффекты шрифта"></button>';
    var g = shell.querySelector(':scope > .wk-gyro-set'); if (g) shell.insertBefore(box, g); else shell.appendChild(box);
    box.querySelector('.wk-gyro-sw').addEventListener('click', function () { try { localStorage.setItem(TKEY, tfxOn() ? 'off' : 'on'); } catch (e) {} tfxApply(); });
    tfxApply();
  }
  
  // Переключатели живут в окне «Настройки» (шестерёнка в Каюте).
  start();
  window.__wikiGyro = { start: start, stop: stop, state: function () { return { on: root.classList.contains('wk-gyro-on'), perm: permState, data: gotData }; },
    available: function () { return supported && touchDevice && !reduced; }, wanted: wanted,
    set: function (on) { setWanted(on); if (on) return askPermission(); stop(); return Promise.resolve(); }, status: statusText };
  window.__wikiTextFxSet = function (on) { try { localStorage.setItem(TKEY, on ? 'on' : 'off'); } catch (e) {} tfxApply(); };
  window.__wikiTextFxOn = tfxOn;
})();
