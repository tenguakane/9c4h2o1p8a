/* wk-static-js v1122: wk-main2 */

(function () {
  'use strict'; var $$ = __wkU.qa; var $ = __wkU.q;
  
  

  /* ---- 1. листалка: «1 2 3 … 31» и стрелки ---- */
  function pager(p) {
    if (p.__wkBusy) return;
    var btns = $$(':scope > button.pagination-button', p).filter(function (b) { return /^\d+$/.test(b.textContent.trim()); });
    var n = btns.length, hide = [], i;
    for (i = 0; i < n; i++) hide.push(false);
    if (n > 7) {
      var cur = btns.findIndex(function (b) { return b.classList.contains('active'); }) + 1 || 1, keep = {};
      keep[1] = keep[n] = 1; for (i = cur - 1; i <= cur + 1; i++) if (i >= 1 && i <= n) keep[i] = 1;
      if (cur <= 3) for (i = 1; i <= 4; i++) keep[i] = 1;
      if (cur >= n - 2) for (i = n - 3; i <= n; i++) keep[i] = 1;
      for (i = 0; i < n; i++) hide[i] = !keep[i + 1];
    }
    /* ничего не трогаем, если вид уже правильный: иначе страница без конца перерисовывается */
    var gaps = 0, prev = false; hide.forEach(function (h) { if (h && !prev) gaps++; prev = h; });
    var ok = $$(':scope > .wk-pg-gap', p).length === gaps && btns.every(function (b, k) { return b.classList.contains('wk-pg-x') === hide[k] && (b.style.display === 'none') === hide[k]; });
    if (ok) return;
    p.__wkBusy = 1;
    $$(':scope > .wk-pg-gap', p).forEach(function (x) { x.remove(); });
    var prevHidden = false;
    btns.forEach(function (b, k) {
      if (hide[k]) {
        b.classList.add('wk-pg-x'); b.style.setProperty('display', 'none', 'important');
        if (!prevHidden) { var g = document.createElement('span'); g.className = 'wk-pg-gap'; g.textContent = '…'; p.insertBefore(g, b); }
        prevHidden = true;
      } else { b.classList.remove('wk-pg-x'); b.style.removeProperty('display'); prevHidden = false; }
    });
    setTimeout(function () { p.__wkBusy = 0; }, 0);
  }
  function bootPagers() {
    $$('.pagination').forEach(function (p) {
      if (!p.__wkPg) { p.__wkPg = 1; new MutationObserver(function () { pager(p); }).observe(p, { childList: true }); }
      pager(p);
    });
  }

  /* ---- 2. «365 персонажей · фильтр: Пираты» над списком ---- */
  var SEC = [
    { sec: 'charactersSection', list: 'characterList', pg: 'characterPagination' },
    { sec: 'rewardsSection', list: 'rewardList', pg: 'rewardPagination' },
    { sec: 'fruitsSection', list: 'fruitsList', pg: 'fruitPagination' },
    { sec: 'usefulSection', list: 'usefulList', pg: 'usefulPagination' }
  ];
  function txt(e) { return String(e && e.textContent || '').replace(/\s+/g, ' ').trim(); }
  function line(c) {
    var sec = document.getElementById(c.sec); if (!sec || !sec.getClientRects().length) return;
    var list = document.getElementById(c.list) || $('.character-list,[id$="List"]', sec); if (!list) return;
    var el = document.getElementById('wkRes_' + c.sec);
    if (!el) { el = document.createElement('div'); el.id = 'wkRes_' + c.sec; el.className = 'wk-resline'; list.parentNode.insertBefore(el, list); }
    else if (el.nextElementSibling !== list && el.parentNode === list.parentNode) list.parentNode.insertBefore(el, list);
    var info = txt($('.pagination-info', document.getElementById(c.pg) || sec));
    if (!info) { var n = $$('.catalog-item-shell,.character-item', list).length; info = n ? String(n) : ''; }
    var f = [];
    var q = $('.section-search-row input[type="text"], .section-search-row input:not([type])', sec); if (q && q.value.trim()) f.push('поиск «' + q.value.trim() + '»');
    $$('.wk-chips [aria-pressed="true"], .wk-chips .active', sec).forEach(function (b) {
      var v = b.getAttribute('data-v'); if (v === '' || v === '__all__' || v === null && /^Все/.test(txt(b))) return;
      var t = txt(b).replace(/\s*\d+$/, ''); if (t && !/^Все/.test(t) && f.indexOf(t) < 0) f.push(t);
    });
    $$('.section-filters-panel [data-value].active, .section-filters-panel [data-value][aria-pressed="true"]', sec).forEach(function (b) {
      if (!b.getAttribute('data-value')) return; var t = txt(b).replace(/\s*\d+$/, ''); if (t && f.indexOf(t) < 0) f.push(t);
    });
    $$('.section-filters-panel select', sec).forEach(function (s) {
      if (/sort/i.test(s.id) || s.selectedIndex <= 0) return;
      var o = s.options[s.selectedIndex]; if (/^(все|__all__)/i.test(o.value) || /^Все/.test(o.textContent)) return; var t = txt(o); if (f.indexOf(t) < 0) f.push(t);
    });
    var out = info ? info + (f.length ? ' · фильтр: ' + f.join(', ') : '') : '';
    if (el.textContent !== out) el.textContent = out;
    if (el.hidden !== !out) el.hidden = !out;
    el.classList.toggle('on', f.length > 0);
  }

  /* ---- 3. мелкие метки «Полезного» и «Плодов» — в «Ещё» ---- */
  function chips(id) {
    var box = document.getElementById(id); if (!box || !box.getClientRects().length) return;
    var bs = $$(':scope > button, :scope > .wk-chip', box).filter(function (b) { return !b.classList.contains('wk-chip-more'); });
    if (bs.length < 9) return;
    var more = $(':scope > .wk-chip-more', box);
    var small = bs.filter(function (b) { var n = parseInt((txt(b).match(/(\d+)$/) || [])[1], 10); return n <= 6 && !b.classList.contains('active') && b.getAttribute('aria-pressed') !== 'true'; });
    bs.forEach(function (b) { b.classList.toggle('wk-chip-sm', small.indexOf(b) >= 0); });
    if (small.length < 2) { if (more) more.remove(); box.classList.remove('wk-chips-open'); return; }
    if (!more) {
      more = document.createElement('button'); more.type = 'button'; more.className = 'wk-chip wk-chip-more';
      more.addEventListener('click', function () { box.classList.toggle('wk-chips-open'); updateMore1122(box, more); });
      box.appendChild(more);
    }
    more.__wkSmall1122 = small.length;
    updateMore1122(box, more);
  }

  function updateMore1122(box, more) { var label = box.classList.contains('wk-chips-open') ? 'Меньше ▴' : 'Ещё ' + more.__wkSmall1122 + ' ▾'; if (more.textContent !== label) more.textContent = label; }

  /* ---- 4. легенда значков в фильтрах (на телефоне нет наведения) ---- */
  function legend() {
    var p = document.getElementById('charactersFiltersPanel'); if (!p || $('.wk-legend', p)) return;
    var d = document.createElement('div'); d.className = 'wk-legend';
    d.innerHTML = '<b>Значки на карточке</b><span><i>🍎</i> есть дьявольский плод</span><span><i>2,6 млрд</i> награда за голову</span><span><i>гл. 1130</i> первое появление</span>';
    p.appendChild(d);
  }

  function tick() { try { bootPagers(); SEC.forEach(line); chips('wkUsefulChips'); chips('wkFruitChips'); legend(); } catch (e) { console.warn('wk-main2', e); } }
  var uiTimer1122 = null;
  function uiVisibility1122() {
    if (document.hidden) { if (uiTimer1122 !== null) clearInterval(uiTimer1122); uiTimer1122 = null; return; }
    if (uiTimer1122 !== null) return;
     tick();
    uiTimer1122 = setInterval(tick, 700);
  }
  document.addEventListener('visibilitychange', uiVisibility1122); uiVisibility1122();
})();
