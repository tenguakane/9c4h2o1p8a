/* wk-static-js v1115: wk-v6-js */

/* ===================================================================
   Обновление v6 (31.10.2026 · 62): вкладка «Каюта».
   Обзор по умолчанию (плитки с живыми превью), единый блок «Где я»,
   компактные топы, единые заголовки и счётчики, защита от телефонного
   меню на компьютере.
   =================================================================== */
(function () {
  'use strict'; var plural = __wkU.plural; var ovArr = __wkU.gArr; var arr = __wkU.gArr; var esc = __wkU.esc; var $$ = __wkU.qa2; var $ = __wkU.q;
  
  
  
  
  var mqDesk = window.matchMedia('(min-width:761px)');
  function desk() { return mqDesk.matches; }
  function sec() { return document.getElementById('favoritesSection'); }
  function shown(el) { return !!(el && !el.hidden && el.offsetParent !== null && getComputedStyle(el).display !== 'none'); }

  /* ---------- Защита: телефонное меню и заголовки iOS не должны появляться на компьютере ---------- */
  function iosGuard() {
    var root = document.documentElement;
    if (desk() && root.classList.contains('ios-app')) root.classList.remove('ios-app');
  }
  mqDesk.addEventListener ? mqDesk.addEventListener('change', iosGuard) : mqDesk.addListener(iosGuard);

  /* ---------- Данные для плиток ---------- */
  function progress() { var p = window.__wikiSpoilerProgress || {}; if (!p.chapter && !p.episode) { try { p = JSON.parse(localStorage.getItem('onePieceWikiSpoilerProgressV1') || '{}'); } catch (e) {} } return { chapter: Number(p.chapter) || 0, episode: Number(p.episode) || 0 }; }
  function totals() {
    var ch = 0, ep = 0;
    arr('storyArcs').forEach(function (a) {
      try { (parseStoryRangeSegments(a.chapters) || []).forEach(function (s) { if (s.end > ch) ch = s.end; }); } catch (e) {}
      try { (parseStoryRangeSegments(a.episodes) || []).forEach(function (s) { if (s.end > ep) ep = s.end; }); } catch (e) {}
    });
    return { chapter: ch, episode: ep };
  }
  function pct(a, b) { return b ? Math.max(0, Math.min(100, Math.round(a / b * 100))) : 0; }
  function who() { try { var s = window.__wikiCloud && window.__wikiCloud.session && window.__wikiCloud.session(); if (s && s.name) return s.role === 'guest' ? 'гость' : s.name; } catch (e) {} return ''; }
  function medals() { try { var lc = window.__wkAchCount && window.__wkAchCount(); if (lc && lc.all) return lc; } catch (e) {} var t = ($('#achievementOverview') || {}).textContent || ''; var m = t.match(/медалей\s*(\d+)\s*\/\s*(\d+)/i); return m ? { got: +m[1], all: +m[2] } : null; }
  function nextMedal() {
    var c = $('#wkNextMedals .achievement-card'); if (!c) return null;
    var t = $('.achievement-title', c), p = (c.textContent.match(/(\d[\d\s]*)\s*\/\s*(\d[\d\s]*)/) || []);
    return { title: t ? t.textContent.trim() : '', a: p[1] ? +p[1].replace(/\s/g, '') : 0, b: p[2] ? +p[2].replace(/\s/g, '') : 0 };
  }
  function count(id) { var e = document.getElementById(id); return e ? (+e.textContent.trim() || 0) : 0; }
  function thumbs(listId) { return $$('#' + listId + ' img').map(function (i) { return i.currentSrc || i.src; }).filter(function (u) { return /^https?:|^data:image/.test(u); }).slice(0, 4); }
  function contArc() { var t = $('.wiki-continue-text'); if (!t) return ''; var b = $('strong, b', t); return b ? b.textContent.trim() : (t.textContent.split('\n')[1] || '').trim(); }
  function topsMine() { var h = $('.wk-tops-col.is-mine h3 small'); return h ? h.textContent.trim() : ''; }
  function quizToday() {
    var t = ($('#wkCabinPaneQuiz') || {}).textContent || ''; var m = t.match(/Сегодня:\s*(\d+)\s*·\s*верно\s*([\d—%]+)/);
    if (m) return 'сегодня ' + m[1] + (m[2] !== '—' ? ' · верно ' + m[2] : '');
    try { var q = JSON.parse(localStorage.getItem('onePieceWikiQuizV1') || 'null'); if (q && typeof q === 'object') { var d = new Date().toISOString().slice(0, 10), td = q.days && q.days[d]; if (td && td.n) return 'сегодня ' + td.n; if (q.streak) return 'серия ' + q.streak; } } catch (e) {}
    return '';
  }
  function tabBtn(key) { return $$('#favoritesSection .cabin-subnav .cabin-subtab').filter(function (b) { return (b.getAttribute('data-cabin-tab') || b.getAttribute('data-wk-cabin-tab')) === key; })[0] || null; }

  /* ---------- Счётчики в ряду подвкладок (их же видит телефонное меню) ---------- */
  function setCount(key, text) {
    var b = tabBtn(key); if (!b) return;
    var c = b.querySelector('.wk-sub-count');
    if (!text) { if (c) c.remove(); return; }
    if (!c) { c = document.createElement('span'); c.className = 'cabin-subtab-count wk-sub-count'; b.appendChild(c); }
    if (c.textContent !== text) c.textContent = text;
  }
  function counters() {
    var m = medals(); setCount('arcs', m ? m.got + '/' + m.all : '');
    var p = progress(), t = totals(); setCount('storyline', t.chapter ? pct(p.chapter, t.chapter) + '%' : '');
    var tm = topsMine().match(/(\d+)\s*из\s*(\d+)/); setCount('tops', tm ? tm[1] + '/' + tm[2] : '');
  }

  /* ---------- Английские подписи → русские ---------- */
  var KICK = { cabinPaneStoryline: 'Путь по сюжету', cabinPaneFavorites: 'Избранное', cabinPaneHistory: 'Недавнее', cabinPaneProgress: 'Гранд-Лайн', cabinPaneArcStats: 'Медали' };
  function kickers() {
    $$('#favoritesSection .cabin-panel-kicker').forEach(function (k) {
      if (!/[A-Za-z]/.test(k.textContent)) return;
      var p = k.closest('.cabin-tab-panel'); var ru = p && KICK[p.id]; if (ru && k.textContent !== ru) k.textContent = ru;
    });
  }

  /* ---------- «Где я»: приветствие и мини-прогресс внутри блока прогресса ---------- */
  function whereBlock() {
    var card = document.getElementById('wkProgressCard'); if (!card) return;
    var p = progress(), t = totals(), m = medals(), fav = count('cabinFavoriteCount'), name = who();
    var key = [p.chapter, p.episode, t.chapter, t.episode, m && m.got, fav, name].join('|');
    var g = card.querySelector(':scope > .wk-where');
    if (g && g.getAttribute('data-k') === key) return;
    if (!g) { g = document.createElement('div'); g.className = 'wk-where'; card.insertBefore(g, card.firstChild); }
    g.setAttribute('data-k', key);
    var stats = [m ? m.got + ' из ' + m.all + ' медалей' : '', fav + ' в избранном'].filter(Boolean).join(' · ');
    var mp = pct(p.chapter, t.chapter), ap = pct(p.episode, t.episode);
    g.innerHTML = '<div class="wk-where-hi"><b>' + (name ? 'Привет, ' + esc(name) + '!' : 'Привет, путник!') + '</b><span>' + esc(stats) + '</span>' +
      '<button type="button" class="wk-where-gear" data-wk-gear title="Тема и оформление" aria-label="Тема и оформление">⚙</button></div>' +
      '<div class="wk-where-bars"><span class="wk-bar is-manga" title="Манга: глава ' + p.chapter + ' из ' + t.chapter + '"><i style="width:' + mp + '%"></i><em>📖 Манга ' + mp + '%</em></span>' +
      '<span class="wk-bar is-anime" title="Аниме: серия ' + p.episode + ' из ' + t.episode + '"><i style="width:' + ap + '%"></i><em>📺 Аниме ' + ap + '%</em></span></div>';
  }
  document.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('[data-wk-gear]')) { var gb = $('#favoritesSection .cabin-hero .wiki-theme-gear') || $('.wiki-theme-gear'); if (gb) gb.click(); }
  });

  /* ---------- Обзор ---------- */
  var OV_GROUPS = [];   // плитки убраны: те же разделы открываются вкладками
  // Панели, которые живут внутри «Обзора» (Избранное, История, Карта мира), не считаются «открытой вкладкой»
  function panels() { return $$('#favoritesSection .cabin-tab-panel, #favoritesSection .wk-pane').filter(function (p) { return !p.closest('#wkCabOverview'); }); }
  function anyOpen() { return panels().some(shown); }
  function tileBody(key) {
    var p = progress(), t = totals();
    if (key === 'favorites' || key === 'history') {
      var n = count(key === 'favorites' ? 'cabinFavoriteCount' : 'cabinHistoryCount'), th = thumbs(key === 'favorites' ? 'favoritesList' : 'recentVisitsList');
      return '<strong>' + n + '</strong><small>' + (key === 'favorites' ? (n ? 'сохранённых статей' : 'Отмечай статьи звёздочкой ☆') : (n ? 'недавних статей' : 'Здесь появятся открытые статьи')) + '</small>' +
        (th.length ? '<span class="wk-ov-thumbs">' + th.map(function (u) { return '<img src="' + esc(u) + '" alt="" loading="lazy">'; }).join('') + '</span>' : '');
    }
    if (key === 'storyline') {
      var mp = pct(p.chapter, t.chapter), ap = pct(p.episode, t.episode), arc = contArc();
      var cells2 = '', tot2 = 40, on2 = Math.round(ap / 100 * tot2);
      for (var ci = 0; ci < tot2; ci++) cells2 += '<i class="' + (ci < on2 ? 'on' : '') + '"></i>';
      return '<strong>' + mp + '% · ' + ap + '%</strong><small>манга · аниме' + (arc ? ' · сейчас «' + esc(arc) + '»' : '') + '</small>' +
        '<span class="wk-ov-bars"><span class="wk-bar is-manga"><i style="width:' + mp + '%"></i></span><span class="wk-bar is-anime"><i style="width:' + ap + '%"></i></span></span><span class="wk-ov-cells" aria-hidden="true">' + cells2 + '</span>';
    }
    if (key === 'arcs') {
      var m = medals(), nx = nextMedal();
      return '<strong>' + (m ? m.got + ' из ' + m.all : '—') + '</strong><small>' + (nx && nx.title ? 'Ближе всего: ' + esc(nx.title) : 'медалей получено') + '</small>' +
        (nx && nx.b ? '<span class="wk-ov-bars"><span class="wk-bar is-medal"><i style="width:' + pct(nx.a, nx.b) + '%"></i><em>' + nx.a + ' / ' + nx.b + '</em></span></span>' : '');
    }
    if (key === 'watchgrid') {
      var ap2 = pct(p.episode, t.episode), cells = '', tot = 40, on = Math.round(ap2 / 100 * tot);
      for (var i = 0; i < tot; i++) cells += '<i class="' + (i < on ? 'on' : '') + '"></i>';
      return '<strong>' + p.episode + ' / ' + t.episode + '</strong><small>серий просмотрено</small><span class="wk-ov-cells" aria-hidden="true">' + cells + '</span>';
    }
    if (key === 'tops') { var tm = topsMine(); return '<strong>' + (tm ? esc(tm.replace(' из ', ' / ')) : '4 рейтинга') + '</strong><small>' + (tm ? 'мест заполнено в твоём топе' : 'Злодеи, команда, арки, персонажи') + '</small>'; }
    if (key === 'quiz') { var q = quizToday(); return '<strong class="wk-ov-sm">Опросы по открытым статьям</strong><small>' + (q ? esc(q.charAt(0).toUpperCase() + q.slice(1)) : 'Вопросы только по статьям, которые тебе уже открыты') + '</small><span class="wk-ov-cta">Начать</span>'; }
    return '';
  }
  /* ---------- Статистика статей: всего / доступно читателю ---------- */
  
  function ovStats() {
    var spo = function (r, t) { try { return typeof window.__wikiIsSpoilerActive === 'function' ? !!window.__wikiIsSpoilerActive(r, t) : false; } catch (e) { return false; } };
    var hf = {}; try { window.eval('hiddenFruitIds').forEach(function (x) { hf[x] = 1; }); } catch (e) {}
    var rows = [], mk = function (ico, name, list, type) { var t = list.length, a = list.filter(function (r) { return !spo(r, type); }).length; return { ico: ico, name: name, t: t, a: a }; };
    var arcs = ovArr('storyArcs'), isFilm = function (r) { return r.movie === true || r.movie === 1 || /^(true|1|yes|да)$/i.test(String(r.movie || '')) || String(r.saga || '').trim().toLowerCase() === 'полнометражные фильмы'; };
    var isCover = function (r) { return String(r.saga || '').trim().toLowerCase() === 'обложки'; };
    var isFill = function (r) { return r.filler === true || /^(true|1|yes|да)$/i.test(String(r.filler || '')) || /\(филлер\)/i.test(String(r.name || '')); };
    var films = arcs.filter(isFilm), covers = arcs.filter(function (r) { return !isFilm(r) && isCover(r); }), fill = arcs.filter(function (r) { return !isFilm(r) && !isCover(r) && isFill(r); });
    var main = arcs.filter(function (r) { return !isFilm(r) && !isCover(r) && !isFill(r); });
    rows.push(mk('👤', 'Персонажи', ovArr('characters'), 'character'));
    rows.push(mk('🍎', 'Дьявольские плоды', ovArr('fruits').filter(function (r) { return !hf[r.id]; }), 'fruit'));
    rows.push(mk('🗺️', 'Арки (основные)', main, 'story'));
    rows.push(mk('🖼️', 'Обложечные арки', covers, 'story'));
    rows.push(mk('🎞️', 'Филлеры', fill, 'story'));
    rows.push(mk('🎬', 'Фильмы', films, 'story'));
    rows.push(mk('📚', 'Полезное', ovArr('usefulArticles'), 'useful'));
    (function () { var rw = ovArr('rewards'), cs = ovArr('characters'); var ok = rw.filter(function (r) { if (spo(r, 'reward')) return false; var c = cs.find(function (x) { return String(x.id) === String(r.character_id); }); return !(c && spo(c, 'character')); }).length; rows.push({ ico: '💰', name: 'Награды (плакаты)', t: rw.length, a: ok }); })();
    return rows.filter(function (r) { return r.t; });
  }
  function statsSig() { try { return ovStats().map(function (r) { return r.a + '/' + r.t; }).join(','); } catch (e) { return ''; } }
  function statsHTML() {
    var rows = []; try { rows = ovStats(); } catch (e) {}
    if (!rows.length) return '';
    var T = 0, A = 0; rows.forEach(function (r) { T += r.t; A += r.a; });
    var line = function (r, cls) {
      var pc = r.t ? Math.round(r.a / r.t * 100) : 0;
      return '<tr' + (cls ? ' class="' + cls + '"' : '') + '><th scope="row"><span aria-hidden="true">' + r.ico + '</span> ' + esc(r.name) + '</th><td class="n">' + r.a + '</td><td class="n">' + r.t + '</td><td class="n">' + (r.t - r.a) + '</td><td class="b"><span class="wk-bar is-medal"><i style="width:' + pc + '%"></i></span><em>' + pc + '%</em></td></tr>';
    };
    return '<div class="wk-ov-group wk-ov-stats"><h3>Статистика статей</h3><div class="wk-ov-stats-wrap"><table class="wk-ov-stats-t"><thead><tr><th></th><th class="n">Доступно</th><th class="n">Всего</th><th class="n">Скрыто</th><th>Открыто</th></tr></thead><tbody>' +
      rows.map(function (r) { return line(r); }).join('') + line({ ico: '∑', name: 'Итого', t: T, a: A }, 'tot') + '</tbody></table></div><p class="wk-ov-stats-note">«Доступно» — статьи, которые уже открыты твоим прогрессом по манге и аниме; «Скрыто» — ещё под спойлером.</p></div>';
  }
  /* ---------- главный график: статьи по главам и саги ---------- */
  function firstNum(v) { var m = String(v == null ? '' : v).match(/\d+/); return m ? parseInt(m[0], 10) : 0; }
  function chartModel() {
    var hf = {}; try { window.eval('hiddenFruitIds').forEach(function (x) { hf[x] = 1; }); } catch (e) {}
    var pts = [], total = 0;
    var add = function (list, fn) { list.forEach(function (r) { total++; var c = fn(r); if (c > 0) pts.push(c); }); };
    add(ovArr('characters'), function (r) { return firstNum(r.chapter); });
    add(ovArr('fruits').filter(function (r) { return !hf[r.id]; }), function (r) { return firstNum(r.appearance); });
    add(ovArr('usefulArticles'), function (r) { return firstNum(r.appearance_chapter); });
    add(ovArr('rewards'), function (r) { return firstNum(r.appearance_chapter); });
    add(ovArr('storyArcs'), function (r) { return r.movie === true || r.movie === 1 ? 0 : firstNum(r.chapters); });
    var sagas = {}, order = [];
    ovArr('storyArcs').forEach(function (a) {
      if (a.movie === true || a.movie === 1 || a.filler === true || String(a.saga || '').trim().toLowerCase() === 'обложки') return;
      var n = String(a.chapters || '').match(/\d+/g); if (!n || !a.saga) return; n = n.map(Number);
      var g = sagas[a.saga]; if (!g) { g = sagas[a.saga] = { name: a.saga, min: 1e9, max: 0 }; order.push(g); }
      g.min = Math.min.apply(null, [g.min].concat(n)); g.max = Math.max.apply(null, [g.max].concat(n));
    });
    order.sort(function (a, b) { return a.min - b.min; });
    pts.sort(function (a, b) { return a - b; });
    var maxCh = Math.max(order.length ? order[order.length - 1].max : 0, pts.length ? pts[pts.length - 1] : 0, 100);
    return { pts: pts, total: total, sagas: order, max: maxCh };
  }
  
  document.addEventListener('mousemove', function (e) {
    var hit = e.target.closest && e.target.closest('.wk-ch-hit'); if (!hit || !window.__wkChart) return;
    var d = window.__wkChart, svg = hit.ownerSVGElement, r = svg.getBoundingClientRect(), x = (e.clientX - r.left) * (d.W / r.width);
    var ch = Math.round(1 + (x - d.L) / d.iw * (d.max - 1)); ch = Math.max(1, Math.min(d.max, ch));
    var cnt = 0; for (var i = 0; i < d.pts.length && d.pts[i] <= ch; i++) cnt++;
    var saga = ''; d.sagas.forEach(function (g) { if (ch >= g.min && ch <= g.max) saga = g.name; });
    var ln = document.getElementById('wkChHover'); if (ln) { ln.setAttribute('x1', x); ln.setAttribute('x2', x); ln.style.display = ''; }
    var rd = document.getElementById('wkChRead'); if (rd) rd.textContent = 'Глава ' + ch + (saga ? ' · ' + saga : '') + ' · статей ' + cnt;
  });
  document.addEventListener('mouseleave', function () { var ln = document.getElementById('wkChHover'); if (ln) ln.style.display = 'none'; }, true);
  function ovKey() { var p = progress(), m = medals(); return [p.chapter, p.episode, m && m.got, topsMine(), quizToday(), contArc(), desk(), statsSig(), Math.round((((document.getElementById('wkCabOverview') || {}).clientWidth) || 1000) / 80)].join('|'); }
  // Избранное, История и Карта мира на компьютере живут внутри «Обзора»; на телефоне — как отдельные разделы меню.
  function placeInOverview(ov) {
    var shell = $('#favoritesSection .cabin-new-shell'); if (!shell) return;
    var fav = document.getElementById('cabinPaneFavorites'), his = document.getElementById('cabinPaneHistory'), anchor = document.getElementById('cabinPaneProgress');
    var at0 = document.getElementById('wkOvAtlas'); if (at0) at0.remove();
    if (false) {
      [fav, his].forEach(function (p) { if (p && p.parentNode !== ov) { ov.appendChild(p); } });
      var at = document.getElementById('wkOvAtlas');
      if (!at) { at = document.createElement('section'); at.id = 'wkOvAtlas'; at.className = 'wk-pane wk-ov-atlas'; at.setAttribute('aria-label', 'Карта мира'); ov.appendChild(at); lazyAtlas(at); }
      else if (at.parentNode !== ov) ov.appendChild(at);
    } else {
      [fav, his].forEach(function (p) { if (p && p.parentNode === ov) { p.hidden = true; if (anchor && anchor.parentNode === shell) shell.insertBefore(p, anchor); else shell.appendChild(p); } });
    }
  }
  function lazyAtlas(at) {
    function go() { if (at.__done || typeof window.__wkAtlasRender !== 'function') return !!at.__done; at.__done = true; try { window.__wkAtlasRender(at); } catch (e) { console.warn('atlas', e); } return true; }
    at.innerHTML = '<div class="wk-pane-head"><div><h2>Карта мира</h2><p>Загружается…</p></div></div>';
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; })) { if (go()) io.disconnect(); else setTimeout(function () { if (go()) io.disconnect(); }, 600); } }, { rootMargin: '300px' });
      io.observe(at);
    } else setTimeout(go, 800);
  }
  function renderOverview() {
    var s = sec(), nav = s && $('.cabin-subnav', s); if (!nav) return;
    var ov = document.getElementById('wkCabOverview');
    if (!ov) { ov = document.createElement('section'); ov.id = 'wkCabOverview'; ov.className = 'wk-cab-ov'; ov.setAttribute('aria-label', 'Обзор каюты'); nav.after(ov); }
    var box = ov.querySelector(':scope > .wk-ov-tilesbox');
    if (!box) { box = document.createElement('div'); box.className = 'wk-ov-tilesbox'; ov.insertBefore(box, ov.firstChild); }
    [].forEach.call(ov.querySelectorAll(':scope > .wk-ov-group'), function (g) { g.remove(); });
    placeInOverview(ov);
    /* Mobile cabin: the profile is the explicitly selected Overview screen.
       A delayed Favorites/History repaint may unhide a legacy panel. It must not
       take over the screen until the user actually opens that section. */
    var mobileOverview = !desk() && window.__wkOvMobOn === true;
    if (mobileOverview) {
      panels().forEach(function (p) { if (!p.hidden) p.hidden = true; });
      $$('#favoritesSection .cabin-subnav .cabin-subtab.active').forEach(function (b) {
        b.classList.remove('active', 'is-active');
        b.setAttribute('aria-selected', 'false');
      });
    }
    var open = mobileOverview ? false : anyOpen(), want = (desk() || mobileOverview) && !open;
    ov.hidden = !want;
    var shO = ov.parentNode; if (shO && shO.classList) shO.classList.toggle('wk-mov', want && !desk());
    var tb = $('.wk-ov-tab', nav); if (tb) { tb.classList.toggle('active', want); tb.setAttribute('aria-selected', String(want)); }
    if (!want) return;
    // панели внутри «Обзора» всегда раскрыты (другие вкладки могли их спрятать)
    $$(':scope > .cabin-tab-panel', ov).forEach(function (p) { if (p.hidden) p.hidden = false; });
    var k = ovKey(); if (box.getAttribute('data-k') === k) return; box.setAttribute('data-k', k);
    box.innerHTML = OV_GROUPS.map(function (g) {
      var items = g[1].filter(function (it) { var b = tabBtn(it[0]); return b && getComputedStyle(b).display !== 'none'; });
      if (!items.length) return '';
      return '<div class="wk-ov-group"><h3>' + g[0] + '</h3><div class="wk-ov-tiles">' + items.map(function (it) {
        return '<button type="button" class="wk-ov-tile" data-ov-open="' + it[0] + '"><span class="wk-ov-ico" aria-hidden="true">' + it[1] + '</span><span class="wk-ov-name">' + it[2] + '</span><span class="wk-ov-body">' + tileBody(it[0]) + '</span></button>';
      }).join('') + '</div></div>';
    }).join('');
  }
  /* Телефон: «Обзор» открывается пунктом меню каюты */
  window.__wkOvMob = function (on) {
    window.__wkOvMobOn = !!on;
    if (on) { panels().forEach(function (p) { p.hidden = true; }); $$('#favoritesSection .cabin-subnav .cabin-subtab').forEach(function (b) { b.classList.remove('active', 'is-active'); b.setAttribute('aria-selected', 'false'); }); }
    try { renderOverview(); } catch (e) { console.warn('ovMob', e); }
    var sh = $('#favoritesSection .cabin-new-shell'); if (sh && !on) sh.classList.remove('wk-mov');
  };
  function ovTab() {
    var nav = $('#favoritesSection .cabin-subnav'); if (!nav) return;
    var ex = $('.wk-ov-tab', nav);
    if (!desk()) { if (ex) ex.remove(); return; } // на телефоне своё меню разделов
    if (ex) return;
    var b = document.createElement('button'); b.type = 'button'; b.className = 'cabin-subtab wk-ov-tab'; b.setAttribute('data-wk-ov', '1');
    b.innerHTML = '<span class="cabin-subtab-icon">🏠</span><span>Обзор</span>';
    nav.insertBefore(b, nav.firstChild);
  }
  function closeAll() {
    panels().forEach(function (p) { p.hidden = true; });
    $$('#favoritesSection .cabin-subnav .cabin-subtab').forEach(function (b) { if (b.classList.contains('wk-ov-tab')) return; b.classList.remove('active', 'is-active'); b.setAttribute('aria-selected', 'false'); });
    renderOverview();
    var s = sec(); if (s) { var top = s.getBoundingClientRect().top + window.scrollY - 80; if (window.scrollY > top) window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' }); }
  }
  var reclick = false;
  document.addEventListener('click', function (e) {
    var ov = e.target.closest && e.target.closest('[data-wk-ov]');
    if (ov) { e.preventDefault(); e.stopPropagation(); closeAll(); return; }
    var tile = e.target.closest && e.target.closest('[data-ov-open]');
    if (tile) { var b = tabBtn(tile.getAttribute('data-ov-open')); if (b) b.click(); return; }
    var st = e.target.closest && e.target.closest('#favoritesSection .cabin-subnav .cabin-subtab:not(.wk-ov-tab)');
    if (st && !reclick) {
      // Подвкладка, закрытая через «Обзор», могла запомниться как открытая — нажимаем ещё раз, если панель не появилась.
      setTimeout(function () { if (!anyOpen()) { reclick = true; st.click(); reclick = false; } schedule(); }, 60);
    }
  }, true);

  /* ---------- Топы: моя колонка первой, у чужих пустые места свёрнуты ---------- */
  function tops() {
    $$('#wkCabinPaneTops .wk-tops-col').forEach(function (col) {
      if (col.classList.contains('is-mine')) { var old = col.querySelector('.wk-top-more'); if (old) old.remove(); return; }
      var empty = $$('.wk-top-row', col).filter(function (r) { return r.querySelector('.wk-top-pick.is-empty'); });
      empty.forEach(function (r) { r.classList.add('wk-top-hide'); });
      var more = col.querySelector('.wk-top-more');
      if (!empty.length) { if (more) more.remove(); return; }
      if (!more) { more = document.createElement('div'); more.className = 'wk-top-more'; col.appendChild(more); }
      var all = $$('.wk-top-row', col).length;
      var t = empty.length === all ? 'Пока ничего не выбрано' : 'ещё ' + empty.length + ' ' + plural(empty.length, 'место свободно', 'места свободно', 'мест свободно');
      if (more.textContent !== t) more.textContent = t;
    });
  }
  

  /* ---------- Обход ---------- */
  var pend = 0;
  function run() {
    pend = 0;
    try {
      iosGuard();
      var s = sec(); if (!s) return;
      ovTab(); kickers(); counters(); whereBlock(); renderOverview(); tops();
    } catch (e) { console.warn('v6:', e); }
  }
  function schedule() { if (!pend) pend = requestAnimationFrame(run); }
  function boot() {
    var s = sec(); if (!s) { setTimeout(boot, 500); return; }
    new MutationObserver(function (ms) {
      // свои изменения не считаем
      var dkOnly = false; for (var i = 0; i < ms.length; i++) { var t = ms[i].target; if (t.closest && t.id !== 'wkCabinPaneDeck' && t.closest('#wkCabinPaneDeck')) { dkOnly = true; continue; } if (t.closest && (t.closest('#wkCabOverview > .wk-ov-tilesbox') || t.closest('.wk-where') || t.closest('.wk-sub-count') || t.closest('.wk-top-more'))) continue; schedule(); return; }
      if (dkOnly) { clearTimeout(boot.__dk); boot.__dk = setTimeout(schedule, 1200); }
    }).observe(s, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'class'] });
    ['wiki:spoiler-progress-restored', 'wiki:cloud-ready', 'resize'].forEach(function (ev) { window.addEventListener(ev, schedule); });
    document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('.main-tab, [data-mobile-tab]')) setTimeout(schedule, 60); });
    schedule();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
