/* wk-static-js v1115: wiki-cabin-extra-tabs */

(function () {
  'use strict'; var lsSet = __wkU.lsSet; var validUrl = __wkU.validUrl; var esc = __wkU.esc;
  /* ---------- общие помощники ---------- */
  function list(name) {
    var v = null;
    try {
      if (name === 'characters') v = typeof characters !== 'undefined' ? characters : null;
      else if (name === 'storyArcs') v = typeof storyArcs !== 'undefined' ? storyArcs : null;
    } catch (e) {}
    return Array.isArray(v) ? v : [];
  }
  function hidden(rec, type) { try { return window.__wikiIsSpoilerActive ? window.__wikiIsSpoilerActive(rec, type) : !!rec.__wikiSpoiler; } catch (e) { return false; } }
  
  
  function plural(n, a, b, c) { return window.ruPlural ? window.ruPlural(n, a, b, c) : c; }
  function segs(v) { try { return typeof parseStoryRangeSegments === 'function' ? parseStoryRangeSegments(v) : []; } catch (e) { return []; } }
  function progress(kind) { try { return typeof storyOngoingProgressValue === 'function' ? storyOngoingProgressValue(kind) : 0; } catch (e) { return 0; } }
  function isMovie(a) { return a && (a.movie === true || a.movie === 'true' || a.movie === 1); }
  function isFiller(a) { return a && (a.filler === true || a.filler === 'true' || a.filler === 1); }
  function lsGet(k, d) { try { var v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } }
  

  /* ---------- регистрация вкладок ---------- */
  var TABS = [
    { key: 'watchgrid', icon: '🟩', label: 'Сетка просмотра', pane: 'wkCabinPaneWatchGrid', render: renderWatchGrid },
    { key: 'timeline', icon: '⏳', label: 'Хронология', pane: 'wkCabinPaneTimeline', render: function (pane) { if (window.__wkTimelineRender) window.__wkTimelineRender(pane); } },
    { key: 'deck', icon: '<span class="wk-ic" aria-hidden="true"><svg class="wk-i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="7" y="3" width="12" height="16" rx="2"/><path d="M4 7v12a2 2 0 0 0 2 2h9"/><path d="M11 9h4M11 13h4"/></svg></span>', label: 'Колода', pane: 'wkCabinPaneDeck', render: function (pane) { if (window.__wkDeckRender) window.__wkDeckRender(pane); } },
    { key: 'tops', icon: '🏆', label: 'Топы', pane: 'wkCabinPaneTops', render: function (pane) { renderTops(pane); var st = store(); if (st !== localStore && st.refresh) st.refresh().then(function () { if (!pane.hidden && !openPicker) renderTops(pane); }); } }
  ];
  var ACTIVE_KEY = 'onePieceWikiCabinExtraTabV1';
  var started = false, navEl = null, anchorEl = null;
  function isVisible(t) { try { return !t.visible || !!t.visible(); } catch (e) { return false; } }
  function addTab(t) {
    var btn = navEl.querySelector('[data-wk-cabin-tab="' + t.key + '"]');
    if (!btn) {
      btn = document.createElement('button');
      btn.type = 'button'; btn.className = 'cabin-subtab wk-extra-tab';
      btn.setAttribute('data-wk-cabin-tab', t.key); btn.setAttribute('role', 'tab'); btn.setAttribute('aria-selected', 'false'); btn.tabIndex = -1;
      btn.innerHTML = '<span class="cabin-subtab-icon" aria-hidden="true">' + t.icon + '</span><span>' + t.label + '</span>';
      navEl.appendChild(btn);
    }
    var pane = document.getElementById(t.pane);
    if (!pane) {
      pane = document.createElement('section');
      pane.id = t.pane; pane.className = 'wk-pane'; pane.setAttribute('role', 'tabpanel');
      anchorEl.after(pane); anchorEl = pane;
    } else { pane.innerHTML = ''; }
    pane.hidden = true;
    if (!btn.__wkBound) { btn.__wkBound = true; btn.addEventListener('click', function (e) { e.preventDefault(); activate(t.key); }); }
  }
  function refreshTabs() {
    if (!navEl) return;
    var count = [].filter.call(navEl.querySelectorAll('[data-cabin-tab]'), function (b) { return !b.hidden && getComputedStyle(b).display !== 'none'; }).length;
    TABS.forEach(function (t) {
      var btn = navEl.querySelector('[data-wk-cabin-tab="' + t.key + '"]');
      var vis = isVisible(t);
      if (btn) { btn.hidden = !vis; btn.style.display = vis ? '' : 'none'; }
      if (vis) count++;
      if (!vis) { var pane = document.getElementById(t.pane); if (pane && !pane.hidden) { deactivate(); var fav = document.getElementById('cabinTabFavorites'); if (fav) fav.click(); } }
    });
    navEl.style.setProperty('--wk-tab-count', count);
  }
  function setup() {
    var section = document.getElementById('favoritesSection');
    navEl = section && section.querySelector('.cabin-subnav');
    if (!navEl) return false;
    var panes = section.querySelectorAll('.cabin-tab-panel');
    anchorEl = panes.length ? panes[panes.length - 1] : navEl;
    TABS.forEach(addTab);
    navEl.classList.add('wk-has-extra');
    started = true;
    refreshTabs();
    // Переход на любую старую вкладку — прячем новые.
    document.addEventListener('click', function (e) {
      if (e.target && e.target.closest && e.target.closest('#favoritesSection [data-cabin-tab]')) deactivate();
    }, true);
    var saved = lsGet(ACTIVE_KEY, '');
    var savedTab = TABS.find(function (t) { return t.key === saved; });
    if (savedTab && isVisible(savedTab)) activate(saved);
    return true;
  }
  window.__wikiRegisterCabinTab = function (t) { TABS.push(t); if (started) { addTab(t); refreshTabs(); } };
  window.__wikiRefreshCabinTabs = function (rerender) { refreshTabs(); if (rerender) rerenderActive(); };
  function activate(key) {
    var section = document.getElementById('favoritesSection');
    if (!section) return;
    section.querySelectorAll('[data-cabin-tab]').forEach(function (b) { b.classList.remove('active'); b.setAttribute('aria-selected', 'false'); b.tabIndex = -1; });
    section.querySelectorAll('.cabin-tab-panel').forEach(function (p) { p.hidden = true; });
    TABS.forEach(function (t) {
      var on = t.key === key;
      var btn = section.querySelector('[data-wk-cabin-tab="' + t.key + '"]');
      var pane = document.getElementById(t.pane);
      if (btn) { btn.classList.toggle('active', on); btn.setAttribute('aria-selected', String(on)); btn.tabIndex = on ? 0 : -1; }
      if (pane) { pane.hidden = !on; if (on) t.render(pane); }
    });
    lsSet(ACTIVE_KEY, key);
  }
  function deactivate() {
    TABS.forEach(function (t) {
      var btn = document.querySelector('[data-wk-cabin-tab="' + t.key + '"]');
      var pane = document.getElementById(t.pane);
      if (btn) { btn.classList.remove('active'); btn.setAttribute('aria-selected', 'false'); btn.tabIndex = -1; }
      if (pane) pane.hidden = true;
    });
    lsSet(ACTIVE_KEY, '');
  }
  function activeKey() {
    var t = TABS.find(function (x) { var p = document.getElementById(x.pane); return p && !p.hidden; });
    return t ? t.key : '';
  }

  /* =========================================================
     1. СЕТКА ПРОСМОТРА
     ========================================================= */
  var WG_KEY = 'onePieceWikiWatchGridModeV1';
  var WG_FLAT_KEY = 'onePieceWikiWatchGridFlatV1';
  function arcColor(i) { var h = Math.round((i * 137.508 + 18) % 360); var l = i % 2 ? 62 : 54; return 'hsl(' + h + ' 72% ' + l + '%)'; }
  function buildUnits(kind) {
    var field = kind === 'chapter' ? 'chapters' : 'episodes';
    var arcs = list('storyArcs').filter(function (a) { return !isMovie(a) && !hidden(a, 'story'); });
    var max = 0;
    arcs.forEach(function (a) { segs(a[field]).forEach(function (r) { if (r.end > max) max = r.end; }); });
    max = Math.max(max, progress(kind));
    var owner = new Array(max + 1);
    var covers = function (a) { return String(a.saga || '').trim() === 'Обложки'; };
    [false, true].forEach(function (coverPass) {
      arcs.forEach(function (a) {
        if (covers(a) !== coverPass) return;
        segs(a[field]).forEach(function (r) { for (var n = r.start; n <= r.end && n <= max; n++) if (!owner[n]) owner[n] = a; });
      });
    });
    var all = list('storyArcs').filter(function (a) { return !isMovie(a); });
    var colorOf = {}; all.forEach(function (a, i) { colorOf[a.id] = arcColor(i); });
    return { max: max, owner: owner, colorOf: colorOf, arcs: arcs, covers: covers };
  }
  // Названия глав и серий: <script id="wikiUnitTitles"> {"chapters":{"1":"…"},"episodes":{"1":"…"}}
  var unitTitlesCache = null;
  window.__wkUnitTitlesReset = function () { unitTitlesCache = null; };
  function unitDate(kind, n) {
    unitTitle(kind, n); var m = unitTitlesCache[kind === 'chapter' ? 'chapterDates' : 'episodeDates'] || {}; return m[String(n)] ? String(m[String(n)]) : '';
  }
  function unitTitle(kind, n) {
    if (!unitTitlesCache) { try { var node = document.getElementById('wikiUnitTitles'); unitTitlesCache = node ? JSON.parse(node.textContent || '{}') : {}; } catch (e) { unitTitlesCache = {}; }
      try { var mine = JSON.parse(localStorage.getItem('onePieceWikiUnitTitlesV1') || '{}'); ['chapters', 'episodes', 'chapterDates', 'episodeDates'].forEach(function (k) { unitTitlesCache[k] = Object.assign({}, unitTitlesCache[k] || {}, mine[k] || {}); }); } catch (e) {} }
    var m = unitTitlesCache[kind === 'chapter' ? 'chapters' : 'episodes'] || {};
    var t = m[String(n)]; return t ? String(t) : '';
  }
  function renderWatchGrid(pane) {
    var kind = lsGet(WG_KEY, 'episode') === 'chapter' ? 'chapter' : 'episode';
    var U = buildUnits(kind);
    var read = Math.min(progress(kind), U.max);
    var skipList = (window.__wikiSkippedArcs ? window.__wikiSkippedArcs() : { anime: [], manga: [] })[kind === 'chapter' ? 'manga' : 'anime'];
    var skipped = {}; skipList.forEach(function (id) { skipped[id] = 1; });
    function seenUnit(n) { var o = U.owner[n]; return n <= read && !(o && skipped[o.id]); }
    var role = (function () { try { var ss = window.__wikiCloud && window.__wikiCloud.enabled && window.__wikiCloud.session(); return ss ? ss.role : ''; } catch (e) { return ''; } })();
    var fillerArcs = U.arcs.filter(function (a) { return isFiller(a) && segs(a[kind === 'chapter' ? 'chapters' : 'episodes']).length; });
    var allFillersSkipped = fillerArcs.length && fillerArcs.every(function (a) { return skipped[a.id]; });
    var unitWord = kind === 'chapter' ? ['глава', 'главы', 'глав'] : ['серия', 'серии', 'серий'];
    var unitOne = kind === 'chapter' ? 'Глава' : 'Серия';
    // Блоки по сагам в порядке номеров.
    var blocks = [], cur = null;
    for (var n = 1; n <= U.max; n++) {
      var a = U.owner[n];
      // Обложки и филлерные вставки из другой саги не разрывают текущий блок.
      var keep = cur && a && (U.covers(a) || (isFiller(a) && String(a.saga || '') !== cur.saga));
      var saga = a && !keep ? String(a.saga || 'Без саги') : (cur ? cur.saga : (a ? String(a.saga || '') : '—'));
      if (!cur || cur.saga !== saga) { cur = { saga: saga, cells: [], arcs: [] }; blocks.push(cur); }
      cur.cells.push(n);
      if (a && cur.arcs.indexOf(a) < 0) cur.arcs.push(a);
    }
    var flat = lsGet(WG_FLAT_KEY, '0') === '1';
    if (flat) {
      var all = { saga: 'Все ' + (kind === 'chapter' ? 'главы' : 'серии'), cells: [], arcs: [] };
      blocks.forEach(function (b) { b.cells.forEach(function (c) { all.cells.push(c); }); b.arcs.forEach(function (a) { if (all.arcs.indexOf(a) < 0) all.arcs.push(a); }); });
      blocks = [all];
    }
    var arcIndex = {}; U.arcs.forEach(function (a, i) { arcIndex[a.id] = i; });
    // Статистика.
    var arcStats = {};
    for (var m = 1; m <= U.max; m++) { var o = U.owner[m]; if (!o) continue; var s = arcStats[o.id] || (arcStats[o.id] = { total: 0, seen: 0 }); s.total++; if (seenUnit(m)) s.seen++; }
    var withUnits = U.arcs.filter(function (a) { return arcStats[a.id]; });
    var doneArcs = withUnits.filter(function (a) { return arcStats[a.id].seen === arcStats[a.id].total; }).length;
    var nextArc = U.owner[read + 1] || null;
    var left = nextArc ? arcStats[nextArc.id].total - arcStats[nextArc.id].seen : 0;
    var watched = 0; for (var w = 1; w <= U.max; w++) if (seenUnit(w)) watched++;
    var skippedUnits = 0; for (var w2 = 1; w2 <= read; w2++) if (!seenUnit(w2)) skippedUnits++;
    var pct = U.max ? Math.round(watched / U.max * 100) : 0;

    var html = '<div class="wk-pane-head"><div><h2>Сетка просмотра</h2><p>Каждый квадрат — ' + (kind === 'chapter' ? 'глава манги' : 'серия аниме') + '. Цвет — арка, яркие квадраты уже ' + (kind === 'chapter' ? 'прочитаны' : 'просмотрены') + '. Штриховка — филлер.</p></div>' +
      '<div class="wk-wg-actions">' + (role !== 'guest' && fillerArcs.length ? '<button type="button" class="wk-wg-fill" data-wg-fillers="' + (allFillersSkipped ? 'restore' : 'skip') + '">' + (allFillersSkipped ? '↩ Вернуть филлеры (' + fillerArcs.length + ')' : '⊘ Филлеры не ' + (kind === 'chapter' ? 'читал(а)' : 'смотрел(а)') + ' (' + fillerArcs.length + ')') + '</button>' : '') + '<div class="wk-seg" role="group" aria-label="Что показывать"><button type="button" data-wg-kind="episode" class="' + (kind === 'episode' ? 'active' : '') + '">📺 Аниме</button><button type="button" data-wg-kind="chapter" class="' + (kind === 'chapter' ? 'active' : '') + '">📖 Манга</button></div><div class="wk-seg" role="group" aria-label="Группировка"><button type="button" data-wg-flat="0" class="' + (flat ? '' : 'active') + '">По сагам</button><button type="button" data-wg-flat="1" class="' + (flat ? 'active' : '') + '">Одной сеткой</button></div></div></div>' +
      '<div class="wk-wg-stats">' +
      '<div class="wk-wg-stat"><small>' + (kind === 'chapter' ? 'Прочитано' : 'Просмотрено') + '</small><b>' + watched + ' / ' + U.max + '</b><span>' + plural(U.max, unitWord[0], unitWord[1], unitWord[2]) + (skippedUnits ? ' · ' + skippedUnits + ' пропущено' : '') + '</span></div>' +
      '<div class="wk-wg-stat"><small>Пройдено пути</small><b>' + pct + '%</b><span>' + (U.max - watched) + ' ' + plural(U.max - watched, unitWord[0], unitWord[1], unitWord[2]) + ' не ' + (kind === 'chapter' ? 'прочитано' : 'просмотрено') + '</span></div>' +
      '<div class="wk-wg-stat"><small>Арок завершено</small><b>' + doneArcs + ' / ' + withUnits.length + '</b><span>с ' + (kind === 'chapter' ? 'главами' : 'сериями') + ' в данных</span></div>' +
      '<div class="wk-wg-stat"><small>Сейчас</small><b title="' + esc(nextArc ? nextArc.name : '') + '">' + esc(nextArc ? nextArc.name : (read >= U.max ? 'Всё пройдено' : '—')) + '</b><span>' + (nextArc ? 'до конца арки ' + left + ' ' + plural(left, unitWord[0], unitWord[1], unitWord[2]) : '') + '</span></div>' +
      '</div><div class="wk-wg">';
    blocks.forEach(function (b) {
      var seen = b.cells.filter(seenUnit).length;
      html += '<section class="wk-wg-block"><div class="wk-wg-head"><b>' + esc(b.saga) + '</b><span>' + seen + ' / ' + b.cells.length + ' · ' + unitOne.toLowerCase() + ' ' + b.cells[0] + '–' + b.cells[b.cells.length - 1] + '</span></div><div class="wk-wg-cells">';
      b.cells.forEach(function (x) {
        var a = U.owner[x];
        var cls = (seenUnit(x) ? 'is-on' : '') + (a && skipped[a.id] ? ' is-skipped' : '') + (x === read ? ' is-now' : '') + (!a ? ' is-none' : '') + (a && isFiller(a) ? ' is-filler' : '');
        html += '<i class="' + cls + '" data-n="' + x + '"' + (a ? ' data-a="' + arcIndex[a.id] + '" style="--c:' + U.colorOf[a.id] + '"' : '') + '></i>';
      });
      html += '</div><div class="wk-wg-legend">';
      b.arcs.forEach(function (a) {
        var st = arcStats[a.id];
        html += '<button type="button" data-a="' + arcIndex[a.id] + '" class="' + (skipped[a.id] ? 'is-skipped' : (st && st.seen === st.total ? 'is-done' : '')) + '" style="--c:' + U.colorOf[a.id] + '"' + (skipped[a.id] ? ' title="Отмечено как не' + (kind === 'chapter' ? 'прочитанное' : 'просмотренное') + '"' : '') + '><i></i>' + (skipped[a.id] ? '⊘ ' : '') + esc(a.name) + (isFiller(a) ? ' · филлер' : '') + ' <em>' + (st ? st.seen + '/' + st.total : '') + '</em></button>';
      });
      html += '</div></section>';
    });
    html += '</div>';
    pane.innerHTML = html;

    var fillBtn = pane.querySelector('[data-wg-fillers]');
    if (fillBtn) fillBtn.addEventListener('click', function () {
      if (window.__wikiSetArcSkipped) window.__wikiSetArcSkipped(fillerArcs.map(function (a) { return a.id; }), kind === 'chapter' ? 'manga' : 'anime', fillBtn.getAttribute('data-wg-fillers') === 'skip');
      renderWatchGrid(pane);
    });
    pane.querySelectorAll('[data-wg-flat]').forEach(function (b) {
      b.addEventListener('click', function () { lsSet(WG_FLAT_KEY, b.getAttribute('data-wg-flat')); renderWatchGrid(pane); });
    });
    pane.querySelectorAll('[data-wg-kind]').forEach(function (b) {
      b.addEventListener('click', function () { lsSet(WG_KEY, b.getAttribute('data-wg-kind')); renderWatchGrid(pane); });
    });
    var wg = pane.querySelector('.wk-wg');
    var tip = document.getElementById('wkWgTip');
    if (!tip) { tip = document.createElement('div'); tip.id = 'wkWgTip'; tip.className = 'wk-wg-tip'; tip.hidden = true; document.body.appendChild(tip); }
    function highlight(idx) {
      wg.classList.toggle('is-hl', idx != null);
      wg.querySelectorAll('.wk-wg-cells i.is-hl').forEach(function (i) { i.classList.remove('is-hl'); });
      if (idx != null) wg.querySelectorAll('.wk-wg-cells i[data-a="' + idx + '"]').forEach(function (i) { i.classList.add('is-hl'); });
    }
    wg.addEventListener('mouseover', function (e) {
      var cell = e.target.closest('.wk-wg-cells i');
      var chip = e.target.closest('.wk-wg-legend button');
      if (chip) { highlight(chip.getAttribute('data-a')); return; }
      if (!cell) return;
      var n = Number(cell.getAttribute('data-n')), a = U.owner[n];
      if (n > progress(kind)) {   // по сюжету ещё не дошли — ни названия, ни арки не показываем
        tip.innerHTML = '<b>' + unitOne + ' ' + n + '</b><br><span style="opacity:.65">Впереди — откроется, когда дойдёшь</span>';
        tip.hidden = false; return;
      }
      var ttl = unitTitle(kind, n);
      tip.innerHTML = '<b>' + unitOne + ' ' + n + '</b>' + (ttl ? '<br><span class="wk-wg-ttl">' + esc(ttl) + '</span>' : '') + (unitDate(kind, n) ? '<br><span style="opacity:.8">📅 ' + esc(unitDate(kind, n)) + '</span>' : '') + '<br>' + (a ? (ttl ? '<span style="opacity:.8">' : '') + esc(a.name) + (isFiller(a) ? ' · филлер' : '') + (ttl ? '</span>' : '') + '<br><span style="opacity:.65">Сага: ' + esc(a.saga || '—') + '</span>' : 'Нет в данных об арках') +
        '<br>' + (a && skipped[a.id] ? '⊘ арка отмечена как не' + (kind === 'chapter' ? 'прочитанная' : 'просмотренная') : seenUnit(n) ? '✓ ' + (kind === 'chapter' ? 'прочитана' : 'просмотрена') : (kind === 'chapter' ? 'ещё не прочитана' : 'ещё не просмотрена'));
      tip.hidden = false;
    });
    wg.addEventListener('mousemove', function (e) {
      if (tip.hidden) return;
      var x = Math.min(window.innerWidth - 270, e.clientX + 14), y = e.clientY + 16;
      if (y + 90 > window.innerHeight) y = e.clientY - 90;
      tip.style.left = x + 'px'; tip.style.top = y + 'px';
    });
    wg.addEventListener('mouseout', function (e) {
      if (!e.relatedTarget || !wg.contains(e.relatedTarget) || !e.relatedTarget.closest('.wk-wg-cells i')) tip.hidden = true;
      if (!e.relatedTarget || !e.relatedTarget.closest || !e.relatedTarget.closest('.wk-wg-legend button')) { if (e.target.closest('.wk-wg-legend button')) highlight(null); }
    });
    wg.addEventListener('click', function (e) {
      var cell = e.target.closest('.wk-wg-cells i[data-a]') || e.target.closest('.wk-wg-legend button');
      if (!cell) return;
      var a = U.arcs[Number(cell.getAttribute('data-a'))];
      tip.hidden = true;
      if (a && typeof openStoryArticle === 'function') { window.__wikiInternalNavigation = true; try { if (typeof switchTab === 'function') switchTab('story'); openStoryArticle(a.id, 'favorites'); var hideList = function () { var sl = document.getElementById('storyList'); if (sl && document.body.classList.contains('article-view-open')) sl.style.setProperty('display', 'none', 'important'); }; hideList(); [30, 150, 450, 1000, 2000].forEach(function (t) { setTimeout(hideList, t); }); } finally { window.__wikiInternalNavigation = false; } }
    });
  }

  /* =========================================================
     2. ТОПЫ ДИМЫ И ЖЕНИ
     ========================================================= */
  window.__wkRenderWatchGrid = renderWatchGrid;
  var TOPS_KEY = 'onePieceWikiTopListsV1', TOPS_CAT_KEY = 'onePieceWikiTopCategoryV1', TOPS_ARC_KEY = 'onePieceWikiTopArcV1';
  var CREW_IDS = ['char_luffy', 'char_zoro', 'char_nami', 'char_usopp', 'char_sogeking', 'char_sanji', 'char_chopper', 'char_robin', 'char_franky', 'char_brook', 'char_jinbe', 'char_jinbei'];
  var CREW_NAMES = ['Луффи', 'Зоро', 'Нами', 'Усопп', 'Согекинг', 'Санджи', 'Чоппер', 'Робин', 'Фрэнки', 'Брук', 'Джимбей', 'Дзимбэй'];
  function crewMembers() {
    var chars = list('characters').filter(function (c) { return !hidden(c, 'character'); });
    var res = [];
    CREW_IDS.forEach(function (id) { var c = chars.find(function (x) { return x.id === id; }); if (c && res.indexOf(c) < 0) res.push(c); });
    CREW_NAMES.forEach(function (nm) {
      if (res.some(function (c) { return String(c.name).indexOf(nm) >= 0; })) return;
      var c = chars.find(function (x) { return String(x.name).indexOf(nm) >= 0; });
      if (c && res.indexOf(c) < 0) res.push(c);
    });
    return res;
  }
  var CATS = [
    { key: 'villains', title: 'Злодеи', icon: '😈', type: 'character', size: function () { return 10; },
      pool: function () { return list('characters').filter(function (c) { return !hidden(c, 'character') && isAntagonist(c); }).sort(function (a, b) { return String(a.name).localeCompare(String(b.name), 'ru'); }); } },
    { key: 'crew', title: 'Команда Луффи', icon: '🏴‍☠️', type: 'character', size: function () { return Math.min(10, crewMembers().length); }, pool: crewMembers },
    { key: 'arcs', title: 'Сюжетные арки', icon: '📖', type: 'arc', size: function () { return 10; },
      pool: function () { return list('storyArcs').filter(function (a) { return !hidden(a, 'story') && !isMovie(a); }); } },
    { key: 'all', title: 'Все персонажи', icon: '⭐', type: 'character', size: function () { return 10; },
      pool: function () { return list('characters').filter(function (c) { return !hidden(c, 'character'); }); } }
  ];
  function isAntagonist(c) { return String(c.status || '').split(',').some(function (x) { return x.trim().toLocaleLowerCase('ru') === 'антагонист'; }); }
  
  function defaultPeople() {
    var acc = (window.WIKI_CLOUD_CONFIG && window.WIKI_CLOUD_CONFIG.accounts) || [];
    if (acc.length) return acc.map(function (a) { return { key: a.login, name: a.name, color: a.color || '#94a3b8' }; });
    return [{ key: 'dima', name: 'Дима', color: '#60a5fa' }, { key: 'zhenya', name: 'Женя', color: '#f472b6' }];
  }
  function loadLocalTops() {
    var t = null;
    try { t = JSON.parse(localStorage.getItem(TOPS_KEY) || 'null'); } catch (e) {}
    var embedded = null;
    try { var node = document.getElementById('wikiEmbeddedBackup'); embedded = node ? (JSON.parse(node.textContent || '{}').topLists || null) : null; } catch (e) {}
    if (embedded && (!t || String(embedded.updatedAt || '') > String(t.updatedAt || ''))) t = embedded;
    if (!t && window.__wikiTopLists) t = window.__wikiTopLists;
    if (!t || typeof t !== 'object') t = { updatedAt: '', lists: {} };
    t.lists = t.lists || {};
    return t;
  }
  function saveLocalTops(t) {
    t.updatedAt = new Date().toISOString();
    window.__wikiTopLists = t;
    lsSet(TOPS_KEY, JSON.stringify(t));
    try { var raw = localStorage.getItem('onePieceWikiLocalContentV1'); if (raw) { var d = JSON.parse(raw); d.topLists = t; localStorage.setItem('onePieceWikiLocalContentV1', JSON.stringify(d)); } } catch (e) {}
  }
  // Локальный режим (без облака): все колонки редактируются в этом браузере.
  var localStore = {
    people: defaultPeople,
    me: function () { return ''; },
    editable: function () { return true; },
    get: function (key) { return loadLocalTops().lists[key] || {}; },
    set: function (key, lists) { var t = loadLocalTops(); t.lists[key] = lists; saveLocalTops(t); },
    refresh: function () { return Promise.resolve(); },
    note: function () { return ''; }
  };
  function store() { return (window.WIKI_CLOUD_ENABLED && window.__wikiTopsStore) || localStore; }
  /* v512: топы участника для личной страницы */
  window.__wkTopsOf = function (login) {
    var st = store(), all = (login && st && st.get && st.get(login)) || {}, out = [], extra = 0;
    CATS.forEach(function (cat) {
      var l = all[cat.key];
      if (Array.isArray(l) && l.some(Boolean)) out.push({ key: cat.key, title: cat.title, icon: cat.icon, items: l.filter(Boolean).slice(0, cat.size()).map(function (id) { var i = recordInfo(cat, id) || {}; return { name: i.name || '', sub: i.sub || '', img: i.img || '', pos: i.pos || '50% 30%', icon: i.icon || '', locked: !!i.locked }; }) });
    });
    Object.keys(all).forEach(function (k) { if (k.indexOf('@') > 0 && Array.isArray(all[k]) && all[k].some(Boolean)) extra++; });
    return { cats: out, extra: extra };
  };
  window.__wkTopsLoad = function () { var st = store(); return st && st.refresh ? st.refresh() : Promise.resolve(); };

  function unlockText(cat, rec) {
    if (!rec) return '';
    var ch = 0, ep = 0;
    if (cat.type === 'arc') { var a = segs(rec.chapters)[0], b = segs(rec.episodes)[0]; ch = a ? a.start : 0; ep = b ? b.start : 0; }
    else { ch = parseInt(String(rec.chapter || '').replace(/\D+/g, ''), 10) || 0; ep = parseInt(String(rec.episode || '').replace(/\D+/g, ''), 10) || 0; }
    var parts = []; if (ch) parts.push('главе ' + ch); if (ep) parts.push('серии ' + ep);
    return parts.length ? 'откроется на ' + parts.join(' или ') : 'скрыт спойлер-защитой';
  }
  function recordInfo(cat, id) {
    if (!id) return null;
    if (cat.type === 'arc') {
      var a = list('storyArcs').find(function (x) { return x.id === id; });
      if (!a) return { id: id, name: 'Удалённая арка', sub: id, icon: '❔' };
      if (hidden(a, 'story')) return { id: id, locked: true, sub: unlockText(cat, a), icon: '🔒' };
      return { t: 'story', id: a.id, name: a.name, sub: a.saga || '', img: validUrl(a.image), icon: '📖', pos: (a.image_position_x || 50) + '% ' + (a.image_position || 50) + '%' };
    }
    var c = list('characters').find(function (x) { return x.id === id; });
    if (!c) return { id: id, name: 'Удалённый персонаж', sub: id, icon: '❔' };
    if (hidden(c, 'character')) return { id: id, locked: true, sub: unlockText(cat, c), icon: '🔒' };
    return { t: 'character', id: c.id, name: c.name, sub: String(c.status || '').split(',').slice(0, 2).join(', '), img: validUrl(c.person_link), icon: '👤', pos: (c.person_image_position_x || 50) + '% ' + (c.person_image_position || 30) + '%' };
  }
  function thumb(info) {
    return '<span class="wk-top-thumb"' + (info && info.t && info.id ? ' data-wk-who="' + info.t + ':' + esc(info.id) + '"' : '') + (info && info.img ? ' data-src="' + esc(info.img) + '" data-pos="' + esc(info.pos || '50% 30%') + '"' : '') + '>' + (info && info.img ? '<img alt="" loading="lazy" src="' + esc(info.img) + '" style="object-position:' + esc(info.pos || '50% 30%') + '" onerror="this.replaceWith(document.createTextNode(\'' + (info.icon || '👤') + '\'))">' : (info ? info.icon : '＋')) + '</span>';
  }
  document.addEventListener('wk-avatars-changed', function () { var pn = document.getElementById('wkCabinPaneTops'); if (pn && pn.children.length && !pn.hidden) { try { renderTops(pn); } catch (e) {} } });
  var openPicker = null;
  /* Арки для топов «на момент арки»: открытые читателю, не фильмы, по порядку глав */
  function topArcs() {
    /* Порядок как в аниме: по номеру серии. Филлеры (только серии) встают между каноническими арками, у арок только с главами серия берётся по ближайшей арке с обоими номерами. */
    var all = list('storyArcs').filter(function (a) { return a && a.id && !isMovie(a); }).map(function (a, i) { var sg = segs(a.chapters)[0], se = segs(a.episodes)[0]; return { a: a, ch: sg ? sg.start : null, ep: se ? se.start : null, i: i }; });
    var pts = all.filter(function (x) { return x.ch != null && x.ep != null; }).sort(function (x, y) { return x.ch - y.ch; });
    all.forEach(function (x) {
      if (x.ep != null) { x.o = x.ep; return; }
      if (x.ch != null) { var base = null; pts.forEach(function (q) { if (q.ch <= x.ch) base = q; }); x.o = base ? base.ep + (x.ch - base.ch) / 1000 : x.ch / 10; return; }
      x.o = 1e9 + x.i;
    });
    var l = all.filter(function (x) { return !hidden(x.a, 'story'); });
    l.sort(function (x, y) { return x.o - y.o || x.i - y.i; });
    return l.map(function (x) { return x.a; });
  }
  function renderTops(pane) {
    var st = store();
    var catKey = lsGet(TOPS_CAT_KEY, 'villains');
    var cat = CATS.find(function (c) { return c.key === catKey; }) || CATS[0];
    var size = cat.size();
    var arcsAll = cat.key === 'arcs' ? [] : topArcs();
    var arcSel = cat.key === 'arcs' ? '' : lsGet(TOPS_ARC_KEY, '');
    if (arcSel && !arcsAll.some(function (a) { return a.id === arcSel; })) arcSel = '';
    var lk = arcSel ? cat.key + '@' + arcSel : cat.key;
    function filledArr(x) { return Array.isArray(x) && x.some(Boolean); }
    /* В топе на момент арки не может быть тех, кто к концу арки ещё не появился (по главе или серии первого появления) */
    var selArc = arcSel ? arcsAll.filter(function (a) { return a.id === arcSel; })[0] : null, endCh = 0, endEp = 0;
    if (selArc) { segs(selArc.chapters).forEach(function (r) { endCh = Math.max(endCh, r.end); }); segs(selArc.episodes).forEach(function (r) { endEp = Math.max(endEp, r.end); }); }
    function appeared(rec) {
      if (!selArc || cat.type !== 'character' || !rec) return true;
      var ch = parseInt(String(rec.chapter || '').replace(/\D+/g, ''), 10) || 0, ep = parseInt(String(rec.episode || '').replace(/\D+/g, ''), 10) || 0;
      if (ch && endCh) return ch <= endCh;
      if (ep && endEp) return ep <= endEp;
      return true;
    }
    var charById = {}; if (selArc && cat.type === 'character') list('characters').forEach(function (c) { charById[c.id] = c; });
    function okId(id) { return !id || !selArc || cat.type !== 'character' || appeared(charById[id]); }
    function prevKeyFor(all) {
      var from = arcSel ? arcsAll.findIndex(function (a) { return a.id === arcSel; }) - 1 : arcsAll.length - 1;
      for (var j = from; j >= 0; j--) { var k = cat.key + '@' + arcsAll[j].id; if (filledArr(all[k])) return k; }
      return '';
    }
    var meKey = st.me(), people0 = st.people().slice();
    var regN = people0.filter(function (p) { return p.reg && p.key !== meKey; }).length, showReg = lsGet('wkTopsShowReg', '') === '1';
    var people = people0.filter(function (p) { return !p.reg || p.key === meKey || showReg; });
    people.sort(function (a, b) { return (b.key === meKey) - (a.key === meKey); });
    var lists = {};
    var prevL = {}, seeded = {};
    people.forEach(function (p) {
      var all = st.get(p.key) || {}, own = all[lk], has = filledArr(own), pk = prevKeyFor(all), l;
      if (has) l = own; else if (arcSel) { l = (pk ? all[pk] : all[cat.key]) || []; seeded[p.key] = true; } else l = Array.isArray(own) ? own : [];
      if (selArc) l = l.map(function (id) { return okId(id) ? id : ''; });
      l = l.slice(0, size); while (l.length < size) l.push(''); lists[p.key] = l;
      if (!seeded[p.key] && filledArr(l) && pk) prevL[p.key] = all[pk];
    });
    function colMv(p) {
      if (seeded[p.key]) return '<p class="wk-top-mvs is-note">Топ на эту арку ещё не составлен, показан предыдущий.</p>';
      var pl = prevL[p.key]; if (!pl) return '';
      var cur = lists[p.key], up = [], dn = [], nw = [], out = [];
      cur.forEach(function (id, i) { if (!id) return; var inf = recordInfo(cat, id); if (!inf || inf.locked) return; var j = pl.indexOf(id); if (j < 0) nw.push(inf.name); else if (j > i) up.push({ n: inf.name, d: j - i }); else if (j < i) dn.push({ n: inf.name, d: i - j }); });
      pl.forEach(function (id) { if (id && cur.indexOf(id) < 0) { var inf = recordInfo(cat, id); if (inf && !inf.locked) out.push(inf.name); } });
      up.sort(function (a, b) { return b.d - a.d; }); dn.sort(function (a, b) { return b.d - a.d; });
      var parts = [];
      if (up.length) parts.push('<span class="up">▲ ' + up.slice(0, 3).map(function (x) { return esc(x.n) + ' +' + x.d; }).join(', ') + '</span>');
      if (dn.length) parts.push('<span class="dn">▼ ' + dn.slice(0, 3).map(function (x) { return esc(x.n) + ' −' + x.d; }).join(', ') + '</span>');
      if (nw.length) parts.push('<span class="nw">новые: ' + nw.slice(0, 3).map(esc).join(', ') + '</span>');
      if (out.length) parts.push('<span class="ot">выпали: ' + out.slice(0, 3).map(esc).join(', ') + '</span>');
      return parts.length ? '<p class="wk-top-mvs">' + parts.join(' · ') + '</p>' : '<p class="wk-top-mvs is-note">Без изменений по сравнению с предыдущим топом.</p>';
    }
    var arcBar = cat.key === 'arcs' ? '' : '<div class="wk-tops-arc"><label>Топ на момент арки <select data-top-arc aria-label="Арка"><option value="">Сейчас (общий топ)</option>' + arcsAll.map(function (a) { var mine = (st.get(meKey) || {})[cat.key + '@' + a.id]; return '<option value="' + esc(a.id) + '"' + (a.id === arcSel ? ' selected' : '') + '>' + (filledArr(mine) ? '● ' : '') + esc(a.name) + '</option>'; }).join('') + '</select></label><small>Составь топ таким, каким он был на момент арки: персонажи, которые к её концу ещё не появились, в списке недоступны. Стрелки показывают, кто поднялся или опустился по сравнению с предыдущей арки, для которой топ уже есть. ● отмечает арки с твоим топом.</small></div>';
    // Сводка: что выбирают несколько человек сразу.
    var counts = {};
    people.forEach(function (p) { lists[p.key].forEach(function (id) { if (id) counts[id] = (counts[id] || 0) + 1; }); });
    var shared = Object.keys(counts).filter(function (id) { return counts[id] > 1; }).sort(function (a, b) { return counts[b] - counts[a]; });
    var html = '<div class="wk-pane-head"><div><h2>Топы</h2><p>' + (st.note() || ('Личные рейтинги участников. ' + (meKey || st === localStore ? 'Нажмите на место, чтобы выбрать ' + (cat.type === 'arc' ? 'арку' : 'персонажа') + ' поиском; стрелки меняют порядок.' : ''))) + '</p></div></div>' +
      (regN ? '<div class="wk-tops-reg"><button type="button" data-top-reg aria-pressed="' + showReg + '">' + (showReg ? 'Скрыть топы новых участников' : 'Показать топы новых участников (' + regN + ')') + '</button></div>' : '') +
      '<div class="wk-tops-cats" role="tablist">' + CATS.map(function (c) {
        return '<button type="button" role="tab" data-top-cat="' + c.key + '" class="' + (c.key === cat.key ? 'active' : '') + '">' + c.icon + ' ' + c.title + '<small>топ-' + c.size() + '</small></button>';
      }).join('') + '</div>' + arcBar +
      '<div class="wk-tops-summary"><span>Заполнено: ' + people.map(function (p) { return esc(p.name) + ' <b>' + lists[p.key].filter(Boolean).length + '/' + size + '</b>'; }).join(' · ') + '</span>' +
      (shared.length ? '<span>Общие выборы: ' + shared.slice(0, 5).map(function (id) { var info = recordInfo(cat, id); return '<b>' + esc(info && !info.locked ? info.name : '🔒 скрыто') + '</b> ×' + counts[id]; }).join(', ') + '</span>' : '<span>Общих выборов пока нет</span>') +
      (cat.key === 'crew' ? '<span>В команде сейчас ' + size + ' ' + plural(size, 'участник', 'участника', 'участников') + ' в данных</span>' : '') + '</div>' +
      '<div class="wk-tops-cols" style="grid-template-columns:repeat(auto-fit,minmax(' + (people.length > 2 ? 290 : 340) + 'px,1fr))">';
    people.forEach(function (p) {
      var editable = st.editable(p.key);
      var filled = lists[p.key].filter(Boolean).length;
      html += '<div class="wk-tops-col' + (editable ? ' is-mine' : '') + '" data-who="' + esc(p.key) + '" style="--who:' + p.color + '"><h3>' + (function () { var h = window.__wkAvHTML && window.__wkAvHTML(p.key); return h ? '<i class="has-img">' + h + '</i>' : '<i>' + esc(p.name[0]) + '</i>'; })() + esc(p.name) + (p.key === meKey ? ' <span class="wk-top-you">это вы</span>' : '') + '<small>' + filled + ' из ' + size + '</small></h3>' + colMv(p);
      lists[p.key].forEach(function (id, i) {
        var info = recordInfo(cat, id);
        var others = id && !(info && info.locked) ? people.filter(function (o) { return o.key !== p.key && lists[o.key].indexOf(id) >= 0; }) : [];
        var nameHTML, mv = '', pl0 = prevL[p.key];
        if (pl0 && id && info && !info.locked) { var pj = pl0.indexOf(id), dd = pj - i; mv = pj < 0 ? '<span class="wk-top-mv nw" title="Нет в предыдущем топе">NEW</span>' : dd > 0 ? '<span class="wk-top-mv up" title="Поднялся с #' + (pj + 1) + '">▲' + dd + '</span>' : dd < 0 ? '<span class="wk-top-mv dn" title="Опустился с #' + (pj + 1) + '">▼' + (-dd) + '</span>' : ''; }
        if (!info) nameHTML = editable ? '<b>Выбрать…</b><small>место свободно</small>' : '<b>—</b><small>место свободно</small>';
        else if (info.locked) nameHTML = '<b>Пока скрыто</b><small>' + esc(info.sub) + '</small>';
        else nameHTML = '<b>' + esc(info.name) + mv + others.map(function (o) { return '<span class="wk-top-match" style="--other:' + o.color + '" title="Есть в топе у ' + esc(o.name) + '">' + esc(o.name) + ' #' + (lists[o.key].indexOf(id) + 1) + '</span>'; }).join('') + '</b><small>' + esc(info.sub) + '</small>';
        html += '<div class="wk-top-row' + (info && info.locked ? ' is-locked' : '') + '" data-rank="' + (i + 1) + '" data-i="' + i + '">' + '<span class="wk-top-rank">' + (i + 1) + '</span>' +
          '<button type="button" class="wk-top-pick' + (info ? '' : ' is-empty') + '" data-act="pick"' + (editable ? '' : ' tabindex="-1" aria-disabled="true"') + '>' + thumb(info) + '<span class="wk-top-name">' + nameHTML + '</span></button>' +
          '<span class="wk-top-tools">' +
          (editable ? '<button type="button" data-act="up" title="Выше"' + (i === 0 ? ' disabled' : '') + '>↑</button><button type="button" data-act="down" title="Ниже"' + (i === size - 1 ? ' disabled' : '') + '>↓</button>' : '') +
          (id && !(info && info.locked) ? '<button type="button" data-act="open" title="Открыть статью">↗</button>' : '') +
          (id && editable ? '<button type="button" data-act="clear" title="Убрать">✕</button>' : '') +
          '</span></div>';
      });
      html += '</div>';
    });
    html += '</div>';
    pane.innerHTML = html;

    var rgb = pane.querySelector('[data-top-reg]'); if (rgb) rgb.addEventListener('click', function () { lsSet('wkTopsShowReg', showReg ? '0' : '1'); renderTops(pane); });
    pane.querySelectorAll('[data-top-cat]').forEach(function (btn) {
      btn.addEventListener('click', function () { lsSet(TOPS_CAT_KEY, btn.getAttribute('data-top-cat')); renderTops(pane); });
    });
    var arcPick = pane.querySelector('[data-top-arc]'); if (arcPick) arcPick.addEventListener('change', function () { lsSet(TOPS_ARC_KEY, arcPick.value); renderTops(pane); });
    function commit(who, arr) { var all = Object.assign({}, st.get(who) || {}); all[lk] = arr; st.set(who, all); renderTops(pane); }
    pane.querySelectorAll('.wk-top-row').forEach(function (row) {
      var who = row.closest('.wk-tops-col').getAttribute('data-who');
      var editable = st.editable(who);
      var i = Number(row.getAttribute('data-i'));
      row.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-act]');
        if (!btn || !row.contains(btn) || btn.closest('.wk-top-popover')) return;
        var arr = lists[who].slice(), act = btn.getAttribute('data-act');
        if (act === 'open') {
          if (cat.type === 'arc' && typeof openStoryArticle === 'function') openStoryArticle(arr[i]);
          else if (typeof openCharacterArticle === 'function') openCharacterArticle(arr[i], 'favorites');
          return;
        }
        if (!editable) return;
        if (act === 'pick') { showPicker(row, who, i); return; }
        if (act === 'up' && i > 0) { var t = arr[i - 1]; arr[i - 1] = arr[i]; arr[i] = t; commit(who, arr); }
        if (act === 'down' && i < arr.length - 1) { var t2 = arr[i + 1]; arr[i + 1] = arr[i]; arr[i] = t2; commit(who, arr); }
        if (act === 'clear') { arr[i] = ''; commit(who, arr); }
      });
    });

    function showPicker(row, who, i) {
      if (openPicker) openPicker.remove();
      var pool = cat.pool(), allPool = cat.key === 'villains' ? list('characters').filter(function (c) { return !hidden(c, 'character'); }).sort(function (a, b) { return (isAntagonist(b) ? 1 : 0) - (isAntagonist(a) ? 1 : 0) || String(a.name).localeCompare(String(b.name), 'ru'); }) : pool;
      if (selArc) { pool = pool.filter(appeared); allPool = allPool.filter(appeared); }
      var pop = document.createElement('div');
      pop.className = 'wk-top-popover';
      pop.innerHTML = '<input type="search" placeholder="Поиск ' + (cat.type === 'arc' ? 'арки' : cat.key === 'villains' ? 'любого персонажа' : 'персонажа') + '…" autocomplete="off" aria-label="Поиск"><div class="wk-top-options" role="listbox"></div>';
      row.appendChild(pop); openPicker = pop;
      var input = pop.querySelector('input'), box = pop.querySelector('.wk-top-options'), active = 0, items = [];
      function draw() {
        var q = input.value.trim().toLocaleLowerCase('ru');
        items = (q ? allPool : pool).filter(function (r) { return !q || [r.name, r.nickname, r.saga].filter(Boolean).join(' ').toLocaleLowerCase('ru').indexOf(q) >= 0; }).slice(0, 40);
        active = Math.min(active, Math.max(0, items.length - 1));
        box.innerHTML = items.length ? items.map(function (r, k) {
          var info = recordInfo(cat, r.id), pos = lists[who].indexOf(r.id);
          return '<button type="button" role="option" data-k="' + k + '" class="' + (k === active ? 'is-active' : '') + '">' + thumb(info) + '<span class="wk-top-name"><b>' + esc(info.name) + '</b><small>' + esc(info.sub) + '</small></span>' + (cat.key === 'villains' && !isAntagonist(r) ? '<em>не антагонист</em>' : '') + (pos >= 0 ? '<em>уже #' + (pos + 1) + ' — поменяются</em>' : '') + '</button>';
        }).join('') : '<div class="wk-top-noresult">' + 'Ничего не найдено' + '</div>';
      }
      function choose(r) {
        var arr = lists[who].slice(), prev = arr.indexOf(r.id);
        if (prev >= 0 && prev !== i) arr[prev] = arr[i];
        arr[i] = r.id;
        close(); commit(who, arr);
      }
      function close() { pop.remove(); openPicker = null; document.removeEventListener('mousedown', outside, true); }
      function outside(e) { if (!pop.contains(e.target)) close(); }
      input.addEventListener('input', function () { active = 0; draw(); });
      input.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowDown') { e.preventDefault(); active = Math.min(items.length - 1, active + 1); draw(); scrollActive(); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); active = Math.max(0, active - 1); draw(); scrollActive(); }
        else if (e.key === 'Enter') { e.preventDefault(); if (items[active]) choose(items[active]); }
        else if (e.key === 'Escape') { e.preventDefault(); close(); }
      });
      function scrollActive() { var el = box.querySelector('.is-active'); if (el) el.scrollIntoView({ block: 'nearest' }); }
      box.addEventListener('mousedown', function (e) { e.preventDefault(); });
      box.addEventListener('click', function (e) { var b = e.target.closest('[data-k]'); if (b) choose(items[Number(b.getAttribute('data-k'))]); });
      setTimeout(function () { document.addEventListener('mousedown', outside, true); }, 0);
      draw(); input.focus();
    }
  }

  /* ---------- запуск и обновления ---------- */
  function rerenderActive() {
    var key = activeKey(); if (!key) return;
    var t = TABS.find(function (x) { return x.key === key; });
    var pane = document.getElementById(t.pane);
    if (pane && !(openPicker && pane.contains(openPicker))) t.render(pane);
  }
  function start() {
    if (!setup()) return;
    ['wiki:spoiler-progress-restored', 'wiki:top-lists-restored', 'wiki:content-updated'].forEach(function (ev) { window.addEventListener(ev, rerenderActive); });
    window.addEventListener('storage', function (e) { if (e.key === TOPS_KEY || e.key === 'onePieceWikiSpoilerProgressV1') rerenderActive(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true }); else start();
})();
