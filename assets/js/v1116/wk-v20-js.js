/* wk-static-js v1116: wk-v20-js */

/* v20: заголовки карточек — максимум две строки; если не помещаются, шрифт уменьшается. Для всех статей. */
(function () {
  'use strict';
  var SEL = '.character-item .card-title, .catalog-item-shell .card-title, .cabin-media-card .card-title, [class*="grid-card"] .card-title';
  var MIN = 8.5, STEP = 0.92, MAXIT = 14, timer = 0, busy = false;
  var cv = document.createElement('canvas').getContext('2d');
  function longestWord(el, cs) {
    var txt = (el.textContent || '').trim(); if (!txt) return 0;
    cv.font = cs.fontStyle + ' ' + cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
    var ls = parseFloat(cs.letterSpacing) || 0, w = 0;
    txt.split(/[\s\u00ad-]+/).forEach(function (t) { var x = cv.measureText(t).width + ls * t.length; if (x > w) w = x; });
    return w;
  }
  function kids(e, reset) {
    var k = e.firstElementChild; if (!k || e.children.length !== 1 || !/title-text|name/.test(k.className || '')) return;
    ['font-size', 'line-height'].forEach(function (p) { if (reset) k.style.removeProperty(p); else k.style.setProperty(p, 'inherit', 'important'); });
  }
  var rng = document.createRange();
  function lines(el, cs) {
    var fs = parseFloat(cs.fontSize) || 15, tops = [];
    rng.selectNodeContents(el);
    Array.prototype.forEach.call(rng.getClientRects(), function (r) {
      if (r.width < 1 || r.height < 1) return;
      var t = r.top, hit = tops.some(function (x) { return Math.abs(x - t) < fs * 0.45; });
      if (!hit) tops.push(t);
    });
    var inner = el.clientWidth - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0);
    var wide = cs.hyphens !== 'auto' && inner > 0 && longestWord(el, cs) > inner + 0.5;
    var clip = el.scrollHeight > el.clientHeight + 1;
    var k = el.firstElementChild; if (!clip && k && el.children.length === 1) clip = k.scrollHeight > k.clientHeight + 1;
    return { n: tops.length, wide: wide || clip };
  }
  function pass() {
    timer = 0; if (busy) return; busy = true;
    try {
      var all = Array.prototype.slice.call(document.querySelectorAll(SEL)).filter(function (e) { return e.offsetParent !== null && !e.closest('.wk-lk-stage'); });
      var keys = all.map(function (e) { var p = e.parentElement, sz = e.closest('[data-wk-size],[data-ssize]'); return V20G + '|' + (e.textContent || '') + '|' + (p ? p.clientWidth : 0) + '|' + e.className + '|' + (sz ? (sz.getAttribute('data-wk-size') || '') + (sz.getAttribute('data-ssize') || '') : ''); });
      var keep = []; all = all.filter(function (e, i) { if (e.__v20k === keys[i]) return false; keep.push(keys[i]); return true; });
      if (!all.length) return;
      all.forEach(function (e, i) { e.__v20k = keep[i]; });
      // 1) сбросить собственные правки и снять размеры
      all.forEach(function (e) { e.style.removeProperty('font-size'); e.style.removeProperty('line-height'); e.style.removeProperty('max-height'); e.style.removeProperty('-webkit-line-clamp'); e.style.removeProperty('margin-right'); e.style.removeProperty('width'); e.style.removeProperty('max-width'); kids(e, true); });
      var base = all.map(function (e) { return parseFloat(getComputedStyle(e).fontSize) || 15; });
      var cur = base.slice(), todo = [];
      all.forEach(function (e, i) { var l = lines(e, getComputedStyle(e)); if (l.n > 2 || l.wide) todo.push(i); });
      // если справа зарезервировано место под кнопку — возвращаем часть ширины заголовку
      todo.forEach(function (i) {
        var host = all[i].closest('.fruit-grid-content,.character-grid-content,.useful-grid-content,.reward-grid-content');
        if (!host) return; var pr = parseFloat(getComputedStyle(host).paddingRight) || 0, pl = parseFloat(getComputedStyle(host).paddingLeft) || 0;
        if (pr > pl + 6) { var ex = Math.round(pr - pl - 4); all[i].style.setProperty('max-width', 'none', 'important'); all[i].style.setProperty('width', 'calc(100% + ' + ex + 'px)', 'important'); all[i].style.setProperty('margin-right', '-' + ex + 'px', 'important'); }
      });
      todo = todo.filter(function (i) { var l = lines(all[i], getComputedStyle(all[i])); return l.n > 2 || l.wide; });
      // 2) пакетное уменьшение: измеряем все вместе, чтобы не плодить reflow
      for (var it = 0; it < MAXIT && todo.length; it++) {
        todo.forEach(function (i) {
          cur[i] = Math.max(MIN, cur[i] * STEP);
          var e = all[i]; e.style.setProperty('font-size', cur[i].toFixed(2) + 'px', 'important'); e.style.setProperty('line-height', '1.15', 'important'); e.style.setProperty('-webkit-line-clamp', '2', 'important'); kids(e, false);
        });
        todo = todo.filter(function (i) { if (cur[i] <= MIN) return false; var l = lines(all[i], getComputedStyle(all[i])); return l.n > 2 || l.wide; });
      }
    } catch (e) { console.warn('v20', e); } finally { busy = false; lastPass = Date.now(); }
  }
  var lastPass = 0, V20G = 0;
  function scheduleAll() { V20G++; schedule(); }
  function schedule() { if (timer) return; timer = setTimeout(function () { requestAnimationFrame(pass); }, Math.max(90, 700 - (Date.now() - lastPass))); }
  new MutationObserver(function (ms) {
    for (var i = 0; i < ms.length; i++) { var m = ms[i]; if (m.type === 'childList' && !m.addedNodes.length && !m.removedNodes.length) continue; if (m.type === 'attributes' && m.attributeName === 'class' && m.target.closest && m.target.closest('.character-item, .catalog-item-shell')) continue; schedule(); return; }
  }).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'data-wk-size', 'data-ssize', 'hidden'] });
  window.addEventListener('resize', scheduleAll);
  window.addEventListener('wk-settings', scheduleAll);
  document.addEventListener('click', function () { setTimeout(schedule, 260); }, true);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(scheduleAll);
  schedule();
})();

