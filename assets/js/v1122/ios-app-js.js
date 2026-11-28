/* wk-static-js v1122: ios-app-js */

/* ===================== iOS-версия для телефона: навигация, большие заголовки, шторки, жест «назад» ===================== */
(function () {
  'use strict'; var $$ = __wkU.qa; var $ = __wkU.q;
  if (window.__wikiIosApp) return; window.__wikiIosApp = 1;
  var mq = window.matchMedia('(max-width:760px)');
  var root = document.documentElement;
  var NAMES = { favorites: 'Каюта', characters: 'Персонажи', story: 'Сюжет', rewards: 'Награды', fruits: 'Плоды', useful: 'Полезное' };
  var svg = function (body, extra) { return '<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"' + (extra || '') + '>' + body + '</svg>'; };
  // Значки таб-бара в духе SF Symbols: контур, у активного — заливка.
  var ICONS = {
    favorites: svg('<path class="ios-fill" d="M4.5 12.6 14 4.8l9.5 7.8V22a1.6 1.6 0 0 1-1.6 1.6H6.1A1.6 1.6 0 0 1 4.5 22z"/><path class="ios-knock" d="M11.2 23.6v-6.1h5.6v6.1"/>'),
    characters: svg('<circle class="ios-fill" cx="11" cy="9.4" r="4.2"/><path class="ios-fill" d="M3.6 22.6c.8-4.3 3.6-6.6 7.4-6.6s6.6 2.3 7.4 6.6z"/><path d="M18.4 5.6a4 4 0 0 1 0 7.6M20.8 16.4c2 .9 3.2 2.9 3.6 6.2"/>'),
    story: svg('<path class="ios-fill" d="M14 7.4c-2.6-1.9-6-2.4-9.6-1.6v15.6c3.6-.8 7-.3 9.6 1.6z"/><path class="ios-fill" d="M14 7.4c2.6-1.9 6-2.4 9.6-1.6v15.6c-3.6-.8-7-.3-9.6 1.6z"/>'),
    rewards: svg('<circle class="ios-fill" cx="14" cy="11" r="6.6"/><path d="m10.2 16.4-1.7 7.6 5.5-2.8 5.5 2.8-1.7-7.6"/><path class="ios-knock" d="m14 7.9 1 2.1 2.2.3-1.6 1.6.4 2.2-2-1.1-2 1.1.4-2.2-1.6-1.6 2.2-.3z" stroke-width="1.2"/>'),
    fruits: svg('<path class="ios-fill" d="M14 9.2c-1.6-1.2-4.6-1.5-6.5.3-2.6 2.4-2.2 7.4.3 10.7 1.7 2.3 3.6 3.4 6.2 2.2 2.6 1.2 4.5.1 6.2-2.2 2.5-3.3 2.9-8.3.3-10.7-1.9-1.8-4.9-1.5-6.5-.3z"/><path d="M14 9.2c0-2.2.8-4 2.6-5.2"/><path d="M15.2 6.2c1.9-.8 3.9-.5 5.2.6-1.6 1.3-3.6 1.4-5.2-.6z"/>'),
    useful: svg('<path class="ios-fill" d="M14 3.8a7.2 7.2 0 0 0-4.4 12.9c.9.7 1.4 1.6 1.4 2.6v.9h6v-.9c0-1 .5-1.9 1.4-2.6A7.2 7.2 0 0 0 14 3.8z"/><path d="M11.2 23.2h5.6M12.2 25.6h3.6"/>')
  };
  var CHEVRON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 4.5 7.5 12l7.5 7.5"/></svg>';
  var LOUPE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 4.6 4.6"/></svg>';
  

  var header, back, title, large, fav, built = false;
  function favBtn() { var s = state(); return s.art ? s.art.querySelector('.article-topbar .favorite-button, .article-topbar [id$="ArticleFavorite"] button') : null; }
  
  
  function shown(el) { return !!el && !el.hidden && getComputedStyle(el).display !== 'none'; }

  function build() {
    if (built) return; built = true;
    header = $('body > header'); var top = header && $('.wiki-header-top', header);
    if (top) {
      back = document.createElement('button'); back.type = 'button'; back.className = 'ios-nav-back'; back.hidden = true;
      back.innerHTML = CHEVRON + '<span>Назад</span>';
      title = document.createElement('div'); title.className = 'ios-nav-title'; title.innerHTML = '<span></span>';
      fav = document.createElement('button'); fav.type = 'button'; fav.className = 'ios-nav-fav'; fav.hidden = true; fav.setAttribute('aria-label', 'В избранное');
      fav.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" aria-hidden="true"><path d="m12 3.6 2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/></svg>';
      fav.addEventListener('click', function () { var b = favBtn(); if (b) { b.click(); setTimeout(sync, 60); } });
      top.appendChild(back); top.appendChild(title); top.appendChild(fav);
      back.addEventListener('click', goBack);
      var st = $('.global-search-mobile-trigger', top); if (st && !st.querySelector('svg')) st.insertAdjacentHTML('beforeend', LOUPE);
    }
    var cont = $('body > .container');
    if (cont) {
      large = document.createElement('div'); large.className = 'ios-large'; large.innerHTML = '<h1></h1>';
      cont.insertBefore(large, cont.firstChild);
    }
    // Шестерёнка темы переезжает в строку большого заголовка «Каюты».
    var gear = $('#favoritesSection .cabin-hero .wiki-theme-gear');
    if (gear && large) { gear.textContent = ''; gear.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2.2"/><circle cx="8" cy="17" r="2.2"/></svg>'); large.appendChild(gear); }
    // Таб-бар: значки вместо эмодзи и полные подписи.
    $$('#mobileBottomNav button[data-mobile-tab]').forEach(function (b) {
      var k = b.getAttribute('data-mobile-tab');
      [].slice.call(b.childNodes).forEach(function (n) { if (n.nodeType === 3 && n.textContent.trim()) n.textContent = ''; });
      if (ICONS[k] && !b.querySelector('svg')) b.insertAdjacentHTML('afterbegin', ICONS[k]);
      var s = b.querySelector('span'); if (s && NAMES[k]) s.textContent = NAMES[k];
      b.setAttribute('aria-label', NAMES[k] || '');
    });
    // Глобальный поиск: кнопка «Отмена», как в iOS.
    var wrap = $('#globalSearchModal .global-search-input-wrap');
    if (wrap && !$('.ios-search-cancel', wrap)) {
      var c = document.createElement('button'); c.type = 'button'; c.className = 'ios-search-cancel'; c.textContent = 'Отмена';
      c.addEventListener('click', function () { var x = $('#globalSearchModal .global-search-close'); if (x) x.click(); else if (typeof closeGlobalSearch === 'function') closeGlobalSearch(); });
      wrap.appendChild(c);
    }
    var gi = $('#globalSearchInput'); if (gi) gi.setAttribute('placeholder', 'Персонажи, арки, плоды…');
    // Шторки фильтров.
    $$('.section-filters-panel').forEach(function (p) {
      if ($(':scope > .ios-sheet-head', p)) return;
      var h = document.createElement('div'); h.className = 'ios-sheet-head';
      h.innerHTML = '<b>Фильтры</b><button type="button">Готово</button>';
      h.querySelector('button').addEventListener('click', function () { closeSheet(p); });
      p.insertBefore(h, p.firstChild);
    });
    backdrop = document.createElement('div'); backdrop.className = 'ios-backdrop'; backdrop.hidden = true;
    backdrop.addEventListener('click', function () { var p = openSheet(); if (p) closeSheet(p); });
    document.body.appendChild(backdrop);
  }

  /* ---------- шторки фильтров ---------- */
  var backdrop = null, lastSheet = null;
  function openSheet() { return $$('.section.active .section-filters-panel').find(function (p) { return !p.hidden; }) || null; }
  function closeSheet(p) {
    var sec = p.closest('.section'), btn = sec && $('.section-filters-button', sec);
    if (btn) btn.click(); if (!p.hidden) p.hidden = true;
    sync();
  }

  /* ---------- Каюта: пункты меню вместо вкладок ---------- */
  var G = function (d) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; };
  var CAB = {
    favorites: { c: '#ff9f0a', g: G('<path d="m12 3.8 2.5 5.1 5.6.8-4 3.9.9 5.6-5-2.6-5 2.6.9-5.6-4-3.9 5.6-.8z" fill="currentColor" stroke="none"/>') },
    history: { c: '#0a84ff', g: G('<circle cx="12" cy="12" r="8"/><path d="M12 7.5V12l3 2"/>') },
    progress: { c: '#30d158', g: G('<path d="M4 18h16"/><path d="M6.5 15V11M11 15V7M15.5 15v-5M20 15V9" stroke-width="2.4"/>') },
    storyline: { c: '#ff9f0a', g: G('<circle cx="12" cy="12" r="8"/><path d="m15.5 8.5-2 5-5 2 2-5z" fill="currentColor"/>') },
    arcs: { c: '#ff375f', g: G('<circle cx="12" cy="9" r="5"/><path d="m9 13.4-1.3 6.6 4.3-2.2 4.3 2.2-1.3-6.6"/>') },
    watchgrid: { c: '#34c759', g: G('<rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/>') },
    timeline: { c: '#ff9f0a', g: G('<circle cx="12" cy="12" r="8"/><path d="M12 7.5V12l3 2"/>') },
    deck: { c: '#ff453a', g: G('<rect x="4.5" y="6" width="10" height="14" rx="2"/><path d="M9 4.2l8.4 1.6a2 2 0 0 1 1.6 2.3L17.3 17"/>') },
    tops: { c: '#bf5af2', g: G('<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8.5 20h7"/>') },
    stats: { c: '#5e5ce6', g: G('<path d="M5 19V11M10 19V5M15 19v-6M20 19V9" stroke-width="2.4"/>') },
    atlas: { c: '#64d2ff', g: G('<circle cx="6" cy="7" r="2.2"/><circle cx="18" cy="6" r="2.2"/><circle cx="12" cy="13" r="2.6"/><circle cx="6" cy="19" r="2"/><circle cx="18.5" cy="18" r="2"/><path d="M7.8 8.3 10 11.3M16.3 7.4 13.9 11.2M10.3 14.8 7.4 17.6M14.2 14.6l2.8 2.2"/>') },
    overview: { c: '#ff9f0a', g: G('<path d="M4 11.5 12 5l8 6.5"/><path d="M6 10.5V19h12v-8.5"/><path d="M10 19v-5h4v5"/>') },
    quiz: { c: '#ff2d55', g: G('<circle cx="12" cy="12" r="8.5"/><path d="M9.6 9.6a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1.1.8-1.1 1.5v.5"/><circle cx="12" cy="16.9" r=".9" fill="currentColor" stroke="none"/>') }
  };
  var CHEV = '<svg class="ios-cab-chev" viewBox="0 0 8 14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m1.5 1.5 5 5.5-5 5.5"/></svg>';
  var FIRST = { favorites: 1, history: 1, progress: 1 };
  var cabMenu = null, cabSig = '', cabLabel = '', autoOpening = false;
  function cabKey(b) { return b.getAttribute('data-cabin-tab') || b.getAttribute('data-wk-cabin-tab') || ''; }
  function cabItems() {
    return $$('#favoritesSection .cabin-subnav .cabin-subtab').filter(function (b) { return !b.hidden && getComputedStyle(b).display !== 'none'; }).map(function (b) {
      var spans = $$(':scope > span', b), name = '', val = '';
      spans.forEach(function (x) { if (x.classList.contains('cabin-subtab-icon')) return; if (x.classList.contains('cabin-subtab-count') || /count/.test(x.className)) val = x.textContent.trim(); else if (!name) name = x.textContent.trim(); });
      return { btn: b, key: cabKey(b), name: name || b.textContent.trim(), val: val };
    });
  }
  function cabRender() {
    var shell = $('#favoritesSection .cabin-new-shell'); if (!shell) return;
    if (!cabMenu || !cabMenu.isConnected) {
      cabMenu = document.createElement('nav'); cabMenu.className = 'ios-cab-menu'; cabMenu.setAttribute('aria-label', 'Разделы каюты');
      var nav = $('.cabin-subnav', shell); shell.insertBefore(cabMenu, nav || null);
      cabMenu.addEventListener('click', function (e) { var r = e.target.closest('.ios-cab-row'); if (!r) return; if (r.getAttribute('data-k') === '__install') { if (window.__opPwa) window.__opPwa.install(); return; } cabOpen(r.getAttribute('data-k')); });
    }
    var items = [{ btn: null, key: 'overview', name: 'Обзор', val: '' }].concat(cabItems()), pwa = !!(window.__opPwa && window.__opPwa.can()), sig = items.map(function (i) { return i.key + ':' + i.name + ':' + i.val; }).join('|') + (pwa ? '|pwa' : '');
    if (sig === cabSig) return; cabSig = sig;
    var row = function (i) { var m = CAB[i.key] || { c: '#8e8e93', g: G('<circle cx="12" cy="12" r="3"/>') }; return '<button type="button" class="ios-cab-row" data-k="' + i.key + '"><span class="ios-cab-ico" style="--c:' + m.c + '">' + m.g + '</span><span class="ios-cab-txt"><span class="ios-cab-name"></span>' + (i.val !== '' ? '<span class="ios-cab-val"></span>' : '') + CHEV + '</span></button>'; };
    var ovI = items.filter(function (i) { return i.key === 'overview'; }), a = items.filter(function (i) { return FIRST[i.key]; }), b = items.filter(function (i) { return !FIRST[i.key] && i.key !== 'overview'; });
    cabMenu.innerHTML = (ovI.length ? '<div class="ios-cab-group">' + ovI.map(row).join('') + '</div>' : '') + (a.length ? '<div class="ios-cab-title">Мои подборки</div><div class="ios-cab-group">' + a.map(row).join('') + '</div>' : '') + (b.length ? '<div class="ios-cab-title">Путешествие</div><div class="ios-cab-group">' + b.map(row).join('') + '</div>' : '') + (pwa ? '<div class="ios-cab-title">Приложение</div><div class="ios-cab-group"><button type="button" class="ios-cab-row" data-k="__install"><span class="ios-cab-ico" style="--c:#0a84ff">' + G('<path d="M12 4v11"/><path d="m7.5 10.5 4.5 4.5 4.5-4.5"/><path d="M5 19.5h14"/>') + '</span><span class="ios-cab-txt"><span class="ios-cab-name">Установить One Piece Wiki</span>' + CHEV + '</span></button></div>' : '');
    items.forEach(function (i) { var r = cabMenu.querySelector('[data-k="' + i.key + '"]'); if (!r) return; r.querySelector('.ios-cab-name').textContent = i.name; var v = r.querySelector('.ios-cab-val'); if (v) v.textContent = i.val; });
  }
  window.__wkCabMenuHTML = function () {
    try { cabRender(); } catch (e) {}
    if (!cabMenu) return '';
    var c = cabMenu.cloneNode(true), g = c.querySelector('.ios-cab-group');
    if (g && g.querySelector('[data-k="overview"]')) g.remove();
    return c.innerHTML;
  };
  function cabIn() { var f = $('#favoritesSection'); return !!(f && f.classList.contains('ios-cabin-in')); }
  function cabOpen(k, dir) {
    if (k === 'overview') {
      cabLabel = 'Каюта'; if (window.__wkOvMob) window.__wkOvMob(true);
      var f0 = $('#favoritesSection'); f0.classList.add('ios-cabin-in'); window.scrollTo(0, 0); sync();
      var sh0 = $('.cabin-new-shell', f0); if (sh0 && dir !== 0) push(sh0, dir || 1); return;
    }
    if (window.__wkOvMob) window.__wkOvMob(false);
    var it = cabItems().find(function (i) { return i.key === k; });
    if (!it && k === 'deck') { var dbtn = $('#favoritesSection .cabin-subnav [data-wk-cabin-tab="deck"]'); if (dbtn) it = { btn: dbtn, key: 'deck', name: 'Колода', val: '' }; } /* Колода скрыта в меню Каюты, но открывается из основной вкладки */
    if (!it) return;
    cabLabel = k === 'deck' && window.__wkShipOn && window.__wkShipOn() ? 'Верфь' : it.name; it.btn.click();
    var f = $('#favoritesSection'); f.classList.add('ios-cabin-in');
    window.scrollTo(0, 0); sync();
    var sh = $('.cabin-new-shell', f); if (sh) push(sh, 1);
  }
  window.__wkCabOpen = cabOpen;
  function cabClose(anim) {
    var f = $('#favoritesSection'); if (!f || !f.classList.contains('ios-cabin-in')) return;
    /* v515: «Обзор» — корень Каюты на телефоне: из раздела возвращаемся на личную страницу, с неё выхода нет */
    if (cabLabel !== 'Каюта') { cabOpen('overview', anim === false ? 0 : -1); return; }
    window.scrollTo(0, 0);
  }

  /* ---------- состояние: раздел, статья, заголовки ---------- */
  function state() {
    var sec = $('.container > .section.active');
    var key = sec ? sec.id.replace(/Section$/, '') : 'favorites';
    var art = sec ? $$(':scope > .article', sec).find(shown) : null;
    return { sec: sec, key: key, art: art || null, cab: key === 'favorites' && cabIn() };
  }
  var last = { key: '', art: null };
  // Текст меняем, только если он другой: любая запись — это изменение DOM, на которое реагируют
  // наблюдатели перекраски карточек, а те, в свою очередь, будят sync. Раньше так шло по кругу каждый кадр.
  function setText(el, v) { if (el && el.textContent !== v) el.textContent = v; }
  function sync() {
    if (!root.classList.contains('ios-app') || !built) return;
    var s = state(), name = NAMES[s.key] || '';
    $$('.container > .section').forEach(function (x) { x.classList.toggle('ios-in-article', x === s.sec && !!s.art); });
    if (s.key === 'favorites') { cabRender(); if (!s.cab && !s.art && !autoOpening) { autoOpening = true; try { cabOpen('overview', 0); } finally { autoOpening = false; } s = state(); } }
    if (large) { large.hidden = !!s.art; setText(large.querySelector('h1'), s.cab ? cabLabel : name); large.classList.toggle('ios-has-gear', s.key === 'favorites' && !s.cab); }
    if (back) { back.hidden = !s.art && !(s.cab && cabLabel !== 'Каюта'); setText(back.querySelector('span'), name.length > 8 ? 'Назад' : name); back.setAttribute('aria-label', 'Назад: ' + name); }
    if (fav) { var fb = favBtn(); fav.hidden = !fb; if (fb) { var on = /★|в избранном|убрать/i.test(fb.textContent) || fb.classList.contains('active') || fb.classList.contains('is-favorite'); fav.classList.toggle('on', on); fav.setAttribute('aria-label', on ? 'Убрать из избранного' : 'В избранное'); } }
    var h1 = s.art && $('h1', s.art);
    if (title) setText(title.firstChild, s.art ? (h1 ? h1.textContent.replace(/\s+/g, ' ').trim() : name) : s.cab ? cabLabel : name);
    // Анимация «перехода» в статью и обратно.
    if (s.art && s.art !== last.art && last.key === s.key) push(s.art, 1);
    else if (!s.art && last.art && last.key === s.key) { var list = $(':scope > .character-list', s.sec); if (list) push(list, -1); }
    last = { key: s.key, art: s.art };
    var sheet = openSheet(); if (backdrop) { backdrop.hidden = !sheet; if (sheet && backdrop.nextSibling !== sheet) sheet.parentNode.insertBefore(backdrop, sheet); }
    document.body.classList.toggle('ios-sheet-open', !!sheet);
    if (sheet && sheet !== lastSheet && sheet.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) sheet.animate([{ transform: 'translateY(100%)' }, { transform: 'none' }], { duration: 360, easing: 'cubic-bezier(.2,.9,.25,1)' });
    lastSheet = sheet;
    onScroll();
  }
  function push(el, dir) {
    if (!el.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    el.animate(dir > 0 ? [{ transform: 'translateX(32%)', opacity: 0.4 }, { transform: 'none', opacity: 1 }] : [{ transform: 'translateX(-18%)', opacity: 0.5 }, { transform: 'none', opacity: 1 }], { duration: 340, easing: 'cubic-bezier(.2,.9,.25,1)' });
  }
  function goBack() {
    var s = state(); if (!s.art) { if (s.cab) cabClose(); return; }
    var b = $('.back-button', s.art); if (b) b.click();
    setTimeout(sync, 30);
  }

  /* ---------- прокрутка: полупрозрачная панель и маленький заголовок ---------- */
  var ticking = false;
  function onScroll() {
    if (ticking || !root.classList.contains('ios-app')) return; ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      if (!header || !root.classList.contains('ios-app')) return;
      var y = window.scrollY, scrolled = y > 2;
      var navBottom = header.getBoundingClientRect().bottom;
      // Keep the original threshold order; avoid an identical write on steady frames.
      if(header.classList.contains('ios-scrolled') !== scrolled) header.classList.toggle('ios-scrolled', scrolled);
      var s = state(), ref = s.art ? $('h1', s.art) : large;
      var past = ref ? ref.getBoundingClientRect().bottom < navBottom + 2 : y > 40;
      header.classList.toggle('ios-show-title', !!past);
    });
  }

  /* ---------- жест «назад» от левого края ---------- */
  var sw = null;
  function edgeStart(e) {
    if (!root.classList.contains('ios-app') || !e.touches || e.touches.length !== 1) return;
    var t = e.touches[0]; if (t.clientX > 24) return;
    var s = state(); if (!s.art && !s.cab) return;
    sw = { x: t.clientX, y: t.clientY, el: s.art || $('.cabin-new-shell', s.sec), cab: !s.art, dx: 0, lock: null };
    if (!sw.el) { sw = null; return; }
    e.stopPropagation(); // не даём сработать перелистыванию разделов
  }
  function edgeMove(e) {
    if (!sw) return;
    var t = e.touches[0], dx = t.clientX - sw.x, dy = t.clientY - sw.y;
    if (sw.lock === null && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) sw.lock = Math.abs(dx) > Math.abs(dy);
    if (!sw.lock) return;
    sw.dx = Math.max(0, dx);
    sw.el.style.transition = 'none';
    sw.el.style.transform = 'translateX(' + sw.dx + 'px)';
    sw.el.style.boxShadow = '-12px 0 30px rgba(0,0,0,.45)';
  }
  function edgeEnd() {
    if (!sw) return;
    var el = sw.el, isCab = sw.cab, go = sw.lock && sw.dx > Math.min(120, innerWidth * 0.3);
    sw = null;
    el.style.transition = 'transform .28s cubic-bezier(.2,.9,.25,1)';
    el.style.transform = go ? 'translateX(100%)' : 'none';
    setTimeout(function () {
      el.style.transition = ''; el.style.transform = ''; el.style.boxShadow = '';
      if (go) { if (isCab) { cabClose(false); return; } last.art = null; var b = $('.back-button', el); if (b) b.click(); setTimeout(sync, 30); }
    }, 280);
  }
  document.addEventListener('touchstart', edgeStart, { capture: true, passive: true });
  document.addEventListener('touchmove', edgeMove, { capture: true, passive: true });
  document.addEventListener('touchend', edgeEnd, { capture: true, passive: true });
  document.addEventListener('touchcancel', edgeEnd, { capture: true, passive: true });

  /* ---------- включение ---------- */
  function apply() {
    var on = mq.matches;
    root.classList.toggle('ios-app', on);
    if (on) { build(); sync(); }
    else { if (backdrop) backdrop.hidden = true; document.body.classList.remove('ios-sheet-open'); }
  }
  var pend = 0;
  function later() { if (pend) return; pend = requestAnimationFrame(function () { pend = 0; sync(); }); }
  function start() {
    window.__iosSync = later;
    apply();
    if (mq.addEventListener) mq.addEventListener('change', apply); else mq.addListener(apply);
    addEventListener('scroll', onScroll, { passive: true });
    var c = $('body > .container');
    if (c) new MutationObserver(later).observe(c, { subtree: true, attributes: true, attributeFilter: ['class', 'style', 'hidden'], childList: true });
    // Переход в другой раздел — страница наверх, как при нажатии на вкладку в iOS.
    document.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('#mobileBottomNav button');
      if (b && root.classList.contains('ios-app')) { if (b.getAttribute('data-mobile-tab') === 'favorites' && cabIn() && state().key === 'favorites') cabClose(); setTimeout(function () { window.scrollTo(0, 0); sync(); }, 0); }
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
