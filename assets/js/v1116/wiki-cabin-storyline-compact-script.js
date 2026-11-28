/* wk-static-js v1116: wiki-cabin-storyline-compact-script */

(function () {
  'use strict';
  var KEY = 'onePieceWikiStorylineSagasV1';
  function load() { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } }
  function save(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} }
  var busy = false;
  function apply() {
    var tl = document.querySelector('#cabinStorylineMount .cabin-storyline-timeline');
    if (!tl) return;
    busy = true;
    try {
      var state = load();
      var groups = [], cur = null;
      [].forEach.call(tl.children, function (el) {
        if (el.classList.contains('cabin-timeline-saga-divider')) { cur = { div: el, entries: [] }; groups.push(cur); }
        else if (cur && el.classList.contains('cabin-timeline-entry')) cur.entries.push(el);
      });
      groups.forEach(function (g) {
        var titleEl = g.div.querySelector('.cabin-saga-title span');
        if (titleEl && !g.div.dataset.wkSaga) g.div.dataset.wkSaga = titleEl.textContent.trim();
        var title = g.div.dataset.wkSaga || '';
        var hasHere = g.entries.some(function (e) { return e.classList.contains('is-here'); });
        var collapsed = title in state ? !!state[title] : !hasHere;
        if (!g.div.classList.contains('wk-saga-toggle')) {
          g.div.classList.add('wk-saga-toggle');
          g.div.setAttribute('role', 'button'); g.div.tabIndex = 0;
          if (titleEl) {
            var chev = document.createElement('span'); chev.className = 'wk-saga-chev'; chev.textContent = '▾'; chev.setAttribute('aria-hidden', 'true');
            var hint = document.createElement('span'); hint.className = 'wk-saga-hint';
            titleEl.appendChild(chev); titleEl.appendChild(hint);
          }
          var toggle = function () {
            var s = load(); var now = !g.div.classList.contains('wk-saga-collapsed');
            s[title] = now ? 1 : 0; save(s); setState(g, now); try { paintLinks(tl, groups); } catch (e) {}
          };
          g.div.addEventListener('click', toggle);
          g.div.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });
        }
        setState(g, collapsed);
      });
      paintLinks(tl, groups);
    } finally { busy = false; }
  }
  /* Линии между ромбами саг. Свёрнутая сага рисуется сплошной линией от своего ромба до следующего,
     с заливкой по доле пройденного (манга и аниме отдельно). Развёрнутая — как раньше. */
  function laneProgress(entries, lane) {
    var tw = 0, done = 0;
    entries.forEach(function (e) {
      var l = e.querySelector('.cabin-timeline-rail > .cabin-timeline-lane.' + lane);
      if (!l || l.classList.contains('is-passthrough')) return;
      var w = parseFloat(e.style.getPropertyValue('--entry-height')) || 100;
      var pr = parseFloat(l.style.getPropertyValue('--lane-progress')) || 0;
      tw += w; done += w * Math.max(0, Math.min(100, pr)) / 100;
    });
    return tw ? done / tw : null;
  }
  function spans(div, half) {
    var rail = div.querySelector('.cabin-saga-rail'); if (!rail) return [];
    var out = [];
    ['lane-anime', 'lane-manga'].forEach(function (lane) {
      var sp = rail.querySelector('.cabin-saga-lane.' + lane + '.' + half);
      if (!sp) { sp = document.createElement('span'); sp.className = 'cabin-saga-lane ' + lane + ' ' + half; sp.setAttribute('data-wk-made', '1'); rail.insertBefore(sp, rail.querySelector('.cabin-saga-diamond')); }
      if (!sp.hasAttribute('data-wk-orig')) sp.setAttribute('data-wk-orig', sp.className);
      out.push(sp);
    });
    return out;
  }
  function restore(sp) { sp.className = sp.getAttribute('data-wk-orig'); sp.style.removeProperty('background'); sp.style.removeProperty('background-image'); sp.style.removeProperty('box-shadow'); sp.classList.remove('wk-link'); }
  function paint(sp, frac, color, base) {
    sp.className = sp.getAttribute('data-wk-orig').replace(/\s*is-(dashed|filled)\b/g, '') + ' wk-link';
    var x = Math.round(Math.max(0, Math.min(1, frac)) * 1000) / 10;
    sp.style.setProperty('background', 'linear-gradient(to bottom,' + color + ' 0 ' + x + '%,' + base + ' ' + x + '% 100%)', 'important');
    sp.style.setProperty('background-image', 'linear-gradient(to bottom,' + color + ' 0 ' + x + '%,' + base + ' ' + x + '% 100%)', 'important');
    sp.style.setProperty('box-shadow', 'none', 'important');
  }
  function paintLinks(tl, groups) {
    var cs = getComputedStyle(tl);
    var col = { 'lane-anime': cs.getPropertyValue('--sl-anime').trim() || '#60d9ff', 'lane-manga': cs.getPropertyValue('--sl-manga').trim() || '#efc66b' };
    var base = cs.getPropertyValue('--sl-base-solid').trim() || '#2a3344';
    groups.forEach(function (g, i) {
      var collapsed = g.div.classList.contains('wk-saga-collapsed');
      var prev = groups[i - 1], prevCollapsed = prev && prev.div.classList.contains('wk-saga-collapsed');
      // Верхняя половина — продолжение предыдущей саги.
      if (prev) spans(g.div, 'is-top').forEach(function (sp) {
        var lane = sp.classList.contains('lane-anime') ? 'lane-anime' : 'lane-manga';
        if (prevCollapsed) { var p = laneProgress(prev.entries, lane); paint(sp, p === null ? 0 : p * 2 - 1, col[lane], base); } else restore(sp);
      });
      // Нижняя половина — начало своей саги.
      spans(g.div, 'is-bottom').forEach(function (sp) {
        var lane = sp.classList.contains('lane-anime') ? 'lane-anime' : 'lane-manga';
        var p = laneProgress(g.entries, lane);
        if (collapsed) { paint(sp, p === null ? 0 : p * 2, col[lane], base); return; }
        // Развёрнута: стиль как у первой арки саги (пунктир только если она филлер).
        restore(sp);
        var first = g.entries[0], fl = first && first.querySelector('.cabin-timeline-rail > .cabin-timeline-lane.' + lane);
        sp.classList.toggle('is-dashed', !!(first && first.classList.contains('is-filler') && lane === 'lane-anime'));
        if (fl) sp.classList.toggle('is-filled', (parseFloat(fl.style.getPropertyValue('--lane-progress')) || 0) > 0 || sp.classList.contains('is-filled'));
      });
    });
  }
  function setState(g, collapsed) {
    g.div.classList.toggle('wk-saga-collapsed', collapsed);
    g.div.setAttribute('aria-expanded', String(!collapsed));
    g.entries.forEach(function (e) { e.classList.toggle('wk-saga-hidden', collapsed); });
    var hint = g.div.querySelector('.wk-saga-hint');
    if (hint) { var n = g.entries.length; hint.textContent = collapsed ? 'показать ' + n + ' ' + (window.ruPlural ? window.ruPlural(n, 'арку', 'арки', 'арок') : 'арок') : 'свернуть'; }
  }
  var frame = 0;
  function schedule() { if (!frame) frame = requestAnimationFrame(function () { frame = 0; var root1111 = document.getElementById('cabinStorylineMount'); if (window.__wkVisibleInit1111) window.__wkVisibleInit1111(root1111, apply); else apply(); }); }
  function start() {
    var mount = document.getElementById('cabinStorylineMount');
    if (!mount) return;
    new MutationObserver(function () { if (!busy) schedule(); }).observe(mount, { childList: true, subtree: false });
    schedule();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true }); else start();
})();
