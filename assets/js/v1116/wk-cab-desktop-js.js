/* wk-static-js v1116: wk-cab-desktop-js */

(function () {
  'use strict';
  var GROUPS = { storyline: 'Путешествие', deck: 'Игра', stats: 'Команда' };
  var ORDER = ['overview', 'storyline', 'arcs', 'timeline', 'watchgrid', 'atlas', 'deck', 'quiz', 'tops', 'stats', 'edits'];
  function tabKey(b) { return b.getAttribute('data-cabin-tab') || b.getAttribute('data-wk-cabin-tab') || (b.classList.contains('wk-ov-tab') ? 'overview' : ''); }
  function shellEl() { return document.querySelector('#favoritesSection .cabin-new-shell'); }
  function wrap() {
    var sh = shellEl(); if (!sh) return;
    if (window.innerWidth < 1100 || document.documentElement.classList.contains('ios-app')) { sh.style.removeProperty('grid-template-columns'); return; }
    var cols = document.documentElement.classList.contains('wk-deckmain') ? 'minmax(0px, 1fr)' : '272px minmax(0px, 1fr)';
    if (sh.style.getPropertyValue('grid-template-columns') !== cols) sh.style.setProperty('grid-template-columns', cols, 'important');
    var nav = sh.querySelector('.cabin-subnav'), pc = document.getElementById('wkProgressCard'); if (!nav) return;
    var side = sh.querySelector(':scope > .wk-cab-side');
    if (!side) { side = document.createElement('aside'); side.className = 'wk-cab-side'; side.setAttribute('aria-label', 'Разделы каюты'); sh.insertBefore(side, sh.firstChild); }
    if (nav.parentElement !== side) side.appendChild(nav);
    /* v512: прогресс теперь витрина личной страницы, из боковой панели карточка убрана */
    var h = document.querySelector('body > header'); if (h) sh.style.setProperty('--wk-cab-top', Math.round(h.getBoundingClientRect().height + 14) + 'px');
    var lg = side.querySelector('.wk-where-hi b'); if (lg && lg.style.getPropertyValue('font-size') !== '15px') { lg.style.setProperty('font-size', '15px', 'important'); lg.style.setProperty('white-space', 'nowrap', 'important'); }
    groups(nav); badges(nav);
  }
  function groups(nav) {
    [].forEach.call(nav.querySelectorAll('.cabin-subtab'), function (b) {
      var oi = ORDER.indexOf(tabKey(b)); b.style.order = String((oi < 0 ? 50 : oi) * 2 + 1);
      var g = GROUPS[tabKey(b)]; if (!g) return;
      var prev = b.previousElementSibling; if (prev && prev.classList.contains('wk-cab-grp')) return;
      var d = document.createElement('div'); d.className = 'wk-cab-grp'; d.textContent = g; d.style.order = String(ORDER.indexOf(tabKey(b)) * 2); nav.insertBefore(d, b);
    });
  }
  function deckInfo() {
    var o = { rewards: 0, trades: 0, pct: null };
    try { var tx = window.__wkDeckTx && window.__wkDeckTx.state, me = JSON.parse(localStorage.getItem('wkCloudSessionV1') || '{}').login; if (tx) o.trades = tx.trades.filter(function (t) { return t.to === me && t.status === 'pending'; }).length; } catch (e) {}
    try { var p = window.__wkDeckProgress && window.__wkDeckProgress(); if (p && p.base) o.pct = Math.round(p.base.have / Math.max(1, p.base.total) * 100); } catch (e) {}
    var bar = document.querySelector('#cabinPaneArcStats .wk-ar-bar b'); if (bar) { var m = bar.textContent.match(/(\d+)\s*$/); if (m) o.rewards = Number(m[1]); }
    return o;
  }
  function badges(nav) {
    var d = deckInfo();
    [].forEach.call(nav.querySelectorAll('.cabin-subtab'), function (b) {
      var k = tabKey(b), n = k === 'deck' ? d.trades : k === 'arcs' ? d.rewards : 0, el = b.querySelector('.wk-cab-badge');
      if (!n) { if (el) el.remove(); return; }
      if (!el) { el = document.createElement('span'); el.className = 'wk-cab-badge'; b.appendChild(el); }
      if (el.textContent !== String(n)) { el.textContent = n; el.title = k === 'deck' ? 'Входящие предложения обмена' : 'Наградные наборы ждут'; }
    });
  }
  function go(key) { var b = [].filter.call(document.querySelectorAll('#favoritesSection .cabin-subtab'), function (x) { return tabKey(x) === key; })[0]; if (b) b.click(); }
  function quick() {
    var ov = document.getElementById('wkCabOverview'); if (!ov) return;
    var q = ov.querySelector(':scope > .wk-cab-quick'); if (!q) { q = document.createElement('div'); q.className = 'wk-cab-quick'; ov.insertBefore(q, ov.firstChild); q.addEventListener('click', function (e) { var b = e.target.closest('[data-go]'); if (b) go(b.getAttribute('data-go')); }); }
    var d = deckInfo(), tabs = {}; [].forEach.call(document.querySelectorAll('#favoritesSection .cabin-subtab'), function (b) { tabs[tabKey(b)] = b; });
    var val = function (k) { var b = tabs[k]; if (!b) return ''; var ce = b.querySelector('.cabin-subtab-count'); if (ce) return ce.textContent.trim(); var t = b.textContent.replace(/\s+/g, ' ').trim().match(/(\d+\s*%|\d+\s*\/\s*\d+)/); return t ? t[1] : ''; };
    var C = [];
    if (tabs.storyline) C.push(['storyline', 'Прогресс', val('storyline') || 'Открыть', 'главы и серии по аркам', 0]);
    if (tabs.arcs) C.push(['arcs', 'Достижения', val('arcs') || 'Открыть', d.rewards ? 'наборов ждут: ' + d.rewards : 'медали и награды', d.rewards]);
    if (tabs.quiz) C.push(['quiz', 'Опросы', 'Проверить себя', 'вопросы по открытым статьям', 0]);
    var h = C.map(function (c) { return '<button type="button" class="wk-cab-q' + (c[4] ? ' hot' : '') + '" data-go="' + c[0] + '"><span>' + c[1] + '</span><b>' + c[2] + '</b><em>' + c[3] + '</em></button>'; }).join('');
    if (q.innerHTML !== h) q.innerHTML = h;
  }
  var t = 0; function soon() { if (t) return; t = setTimeout(function () { t = 0; wrap(); }, 250); }
  function start() {
    var sec = document.getElementById('favoritesSection'); if (!sec || !shellEl()) { setTimeout(start, 1000); return; }
    wrap(); new MutationObserver(soon).observe(sec, { childList: true, subtree: true });
    window.addEventListener('resize', soon); window.addEventListener('wk-deck-changed', soon);
    /* Колода — отдельная вкладка: при её открытии/закрытии сразу пересобираем сетку Каюты (без бокового меню) */
    try { new MutationObserver(function () { requestAnimationFrame(wrap); }).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] }); } catch (e) {}
  }
  setTimeout(start, 2200);
})();
