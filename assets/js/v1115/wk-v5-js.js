/* wk-static-js v1115: wk-v5-js */

/* ===================================================================
   Обновление v5 (31.10.2026 · 61): главный экран.
   Редкость карточек по эффектам, спокойный режим (эффект оживает по наведению /
   в центре экрана), значки на карточках, размер карточек, «Показать ещё»,
   витрина и полки на вкладке «Персонажи», оборот карточки.
   =================================================================== */
(function () {
  'use strict'; var num = __wkU.num; var raw = __wkU.rawOf; var byId = __wkU.byId; var arr = __wkU.gArr; var lsSet = __wkU.lsSet; var lsGet = __wkU.lsGet; var esc = __wkU.esc;
  
  
  
  
  
  function hidden(rec, type) { try { return typeof window.__wikiIsSpoilerActive === 'function' ? !!window.__wikiIsSpoilerActive(rec, type) : !!(rec && rec.__wikiSpoiler); } catch (e) { return false; } }
  
  
  var coarse = false; try { coarse = window.matchMedia('(pointer: coarse)').matches; } catch (e) {}
  var reduced = false; try { reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  var LIST_SEL = '#characterList, #fruitsList, #usefulList, #storyList, .wk-sc, .wk-cab-mir';

  /* ---------- Какая статья за карточкой ---------- */
  function cardRec(el) {
    var oc = el.getAttribute('onclick') || '', m;
    if ((m = oc.match(/openCharacterArticle\('([^']+)'/))) return { type: 'character', rec: byId(arr('characters'), m[1]) };
    var f = el.getAttribute('data-fruit-id'); if (f) { try { f = decodeURIComponent(f); } catch (e) {} return { type: 'fruit', rec: byId(arr('fruits'), f) }; }
    var u = el.getAttribute('data-useful-id'); if (u) { try { u = decodeURIComponent(u); } catch (e) {} return { type: 'useful', rec: byId(arr('usefulArticles'), u) }; }
    var s = el.getAttribute('data-story-arc-id'); if (s) return { type: 'story', rec: byId(arr('storyArcs'), s) };
    return null;
  }

  /* =========================================================
     1. РЕДКОСТЬ: эффекты = награда, а не шум.
     обычная — без эффектов; редкая — блик/рамка; легендарная — частицы, постоянный эффект, анимированный заголовок.
     ========================================================= */
  function rarityScore(type, rec) {
    if (!rec) return 0;
    var r = raw(rec), s = 0;
    try { var fx = typeof window.__wikiCardFx === 'function' ? window.__wikiCardFx(type, rec) : r.card_fx; if (fx && fx !== 'none') s += 1; } catch (e) {}
    try { var amb = typeof window.__wikiCardAmb === 'function' ? window.__wikiCardAmb(type, rec) : r.card_shine; if (amb && amb !== 'none') s += 2; } catch (e) {}
    var st = {}; try { st = r.card_style ? JSON.parse(r.card_style) : {}; } catch (e) { st = {}; }
    Object.keys(st).forEach(function (k) { var v = st[k]; if (v && typeof v === 'object' && v.on) s += k === 'parts' ? 2 : 1; });
    var t = String(r.title_fx || '').trim(); if (t && t !== 'none' && t !== 'accent') s += 1;
    return s;
  }
  function rarityAuto(type, rec) { if (type === 'character' && window.__wkRarityRule) { try { var q = window.__wkRarityRule(rec); return q.r; } catch (e) {} } var s = rarityScore(type, rec); return s >= 3 ? 'legendary' : s >= 1 ? 'rare' : 'common'; }
  window.__wkRarityAuto = rarityAuto;
  function rarityOf(type, rec) { var mv = String(raw(rec).rarity || ''); if (mv === 'common' || mv === 'rare' || mv === 'epic' || mv === 'legendary') return mv; if (type === 'character' && window.__wkRarityRule) { try { return window.__wkRarityRule(rec).r; } catch (e) {} } var s = rarityScore(type, rec); return s >= 3 ? 'legendary' : s >= 1 ? 'rare' : 'common'; }
  window.__wkRarity = rarityOf;
  var RARITY_NAME = { common: 'Обычная карточка', rare: 'Редкая карточка', epic: 'Эпическая карточка', legendary: 'Легендарная карточка' };
  function decorateRarity(el, info) {
    var r = rarityOf(info.type, info.rec);
    try { var pn = el.getAttribute('data-wk-pin'); if (pn) r = JSON.parse(decodeURIComponent(pn)).r || r; } catch (e) {}
    var oldGem = el.querySelector(':scope > .wk-gem'); if (oldGem) oldGem.remove(); /* значок редкости на лицевой стороне убран: редкость видна только на обороте */
    if (el.getAttribute('data-wk-rarity') === r) return;
    el.setAttribute('data-wk-rarity', r);
    var shell = el.closest('.catalog-item-shell') || el.parentNode;
    if (shell) { shell.classList.remove('wk-r-rare', 'wk-r-epic', 'wk-r-legendary'); if (r !== 'common') shell.classList.add('wk-r-' + r); }
    el.setAttribute('data-wk-rarity-label', RARITY_NAME[r]);
  }

  /* =========================================================
     2. Значки на карточке персонажа: плод, награда, глава появления.
     ========================================================= */
  function shortMoney(n) {
    n = Number(n) || 0;
    if (n >= 1e9) return (Math.round(n / 1e8) / 10).toString().replace('.', ',') + ' млрд';
    if (n >= 1e6) return Math.round(n / 1e6) + ' млн';
    if (n >= 1e3) return Math.round(n / 1e3) + ' тыс';
    return String(n);
  }
  function visibleFruits(c) {
    return [c.fruit_article_id, c.fruit2_article_id].map(function (x) { return String(x || '').trim(); }).filter(Boolean)
      .map(function (id) { return byId(arr('fruits'), id); }).filter(function (f) { return f && !hidden(f, 'fruit'); });
  }
  function bountyOf(id) { try { return window.__wkCurrentBounty ? window.__wkCurrentBounty(id) : null; } catch (e) { return null; } }
  function decorateIcons(el, c) {
    var key = c.id + '|' + JSON.stringify(window.__wikiSpoilerProgress || {});
    var row = el.querySelector(':scope > .wk-ci-row');
    if (row && row.getAttribute('data-k') === key) return;
    if (!row) { row = document.createElement('div'); row.className = 'wk-ci-row'; el.appendChild(row); }
    row.setAttribute('data-k', key);
    var out = [], fr = visibleFruits(c), b = bountyOf(c.id), ch = num(c.chapter), ep = num(c.episode);
    if (fr.length) out.push('<span class="wk-ci" title="Фруктовик: ' + esc(fr.map(function (f) { return f.name; }).join(', ')) + '">🍎</span>');
    if (b) out.push('<span class="wk-ci" title="Награда: ' + esc(Number(b).toLocaleString('ru-RU')) + ' ฿">฿ ' + shortMoney(b) + '</span>');
    if (ch) out.push('<span class="wk-ci is-dim" title="Первое появление: глава ' + ch + (ep ? ', серия ' + ep : '') + '">гл. ' + ch + '</span>');
    else if (ep) out.push('<span class="wk-ci is-dim" title="Первое появление: серия ' + ep + '">сер. ' + ep + '</span>');
    row.innerHTML = out.join('');
  }

  /* =========================================================
     3. Оборот карточки: ⟲ или долгое нажатие.
     ========================================================= */
  function backHTML(c) {
    var st = String(c.status || '').split(',').map(function (x) { return x.trim(); }).filter(function (x) { return x && x !== 'Анимация'; });
    return '<div class="wk-back-in"><b class="wk-back-name">' + esc(c.name) + '</b>' +
      (st.length ? '<span class="wk-back-st">' + esc(st.join(' · ')) + '</span>' : '') +
      (function () { var d = ''; try { d = (window.__wikiCharacterTimeskip && window.__wikiCharacterTimeskip(c)) || c.description || ''; } catch (e) { d = c.description || ''; } d = String(d).replace(/\s+/g, ' ').trim(); return d && d !== 'Нет' ? '<div class="wk-b2-desc wk-fit">' + esc(d) + '</div>' : ''; })() +
      '<button type="button" class="wk-back-open" data-wk-open-char="' + esc(c.id) + '">Открыть статью →</button></div>';
  }
  function flip(shell) {
    if (!shell || shell.classList.contains('wk-flipping')) return;
    var card = shell.querySelector('.character-item'); var info = card && cardRec(card); if (!info || info.type !== 'character' || !info.rec) return;
    if (!shell.classList.contains('wk-flipped')) {
      var back = shell.querySelector(':scope > .wk-back');
      if (!back) { back = document.createElement('div'); back.className = 'wk-back'; shell.appendChild(back); }
      back.innerHTML = backHTML(info.rec);
    }
    shell.classList.add('wk-flipping');
    setTimeout(function () {
      shell.classList.toggle('wk-flipped');
      try { if (window.__wkFitBack) window.__wkFitBack(shell); } catch (e) {}
      var b = shell.querySelector(':scope > .wk-flip-btn'); if (b) b.setAttribute('aria-pressed', String(shell.classList.contains('wk-flipped')));
    }, 450);
    setTimeout(function () { shell.classList.remove('wk-flipping'); }, 910);
    try { if (window.__wkHaptic) window.__wkHaptic('tap'); } catch (e) {}
  }
  function decorateFlip(el) {
    var shell = el.closest('.catalog-item-shell'); if (!shell || shell.querySelector(':scope > .wk-flip-btn')) return;
    var b = document.createElement('button'); b.type = 'button'; b.className = 'wk-flip-btn'; b.textContent = '⟲';
    b.title = 'Перевернуть карточку'; b.setAttribute('aria-label', 'Перевернуть карточку'); b.setAttribute('aria-pressed', 'false');
    shell.appendChild(b);
  }
  document.addEventListener('click', function (e) {
    var fb = e.target.closest && e.target.closest('.wk-flip-btn');
    if (fb) { e.preventDefault(); e.stopPropagation(); flip(fb.closest('.catalog-item-shell')); return; }
    var op = e.target.closest && e.target.closest('[data-wk-open-char]');
    if (op) { e.preventDefault(); e.stopPropagation(); try { window.openCharacterArticle(op.getAttribute('data-wk-open-char')); } catch (er) {} return; }
    var back = e.target.closest && e.target.closest('.wk-back');
    if (back) { e.preventDefault(); e.stopPropagation(); flip(back.closest('.catalog-item-shell')); }
  }, true);
  // Долгое нажатие на телефоне — перевернуть
  var lp = null, lpFired = false;
  document.addEventListener('pointerdown', function (e) {
    if (e.pointerType !== 'touch') return;
    var card = e.target.closest && e.target.closest('.character-grid-card'); if (!card || !card.closest(LIST_SEL)) return;
    lpFired = false; var x = e.clientX, y = e.clientY;
    lp = { t: setTimeout(function () { lpFired = true; flip(card.closest('.catalog-item-shell')); }, 480), x: x, y: y };
  }, { passive: true });
  function lpCancel(e) { if (!lp) return; if (e && e.type === 'pointermove' && Math.hypot(e.clientX - lp.x, e.clientY - lp.y) < 10) return; clearTimeout(lp.t); lp = null; }
  ['pointerup', 'pointercancel', 'pointermove'].forEach(function (t) { document.addEventListener(t, lpCancel, { passive: true }); });
  document.addEventListener('click', function (e) { if (lpFired) { lpFired = false; e.preventDefault(); e.stopPropagation(); } }, true);
  document.addEventListener('contextmenu', function (e) { if (e.target.closest && e.target.closest('.character-grid-card') && coarse) e.preventDefault(); });

  /* =========================================================
     4. Спокойный режим: эффекты в покое замирают, оживают у карточки под курсором
     или (на телефоне) у той, что в центре экрана. Легендарные слегка мерцают по краю.
     ========================================================= */
  var FX_KEY = 'wkFxModeV1';
  function fxMode() { var v = lsGet(FX_KEY); return v === 'always' ? 'always' : 'calm'; }
  function applyFxMode() { document.documentElement.classList.toggle('wk-calm', fxMode() === 'calm'); document.documentElement.classList.toggle('wk-reduced', reduced); }
  applyFxMode();
  var hoverLive = null;
  function setLive(el, on) { if (el) el.classList.toggle('wk-live', !!on); }
  document.addEventListener('pointerover', function (e) {
    if (e.pointerType === 'touch') return;
    var c = e.target.closest && e.target.closest('.character-item'); if (!c || !c.closest(LIST_SEL)) return;
    if (hoverLive && hoverLive !== c) setLive(hoverLive, false);
    hoverLive = c; setLive(c, true);
  }, { passive: true });
  document.addEventListener('pointerout', function (e) {
    if (!hoverLive) return; var to = e.relatedTarget;
    if (to && hoverLive.contains(to)) return;
    if (e.target.closest && e.target.closest('.character-item') === hoverLive) { setLive(hoverLive, false); hoverLive = null; }
  }, { passive: true });
  document.addEventListener('focusin', function (e) { var c = e.target.closest && e.target.closest('.character-item'); if (c && c.closest(LIST_SEL)) setLive(c, true); });
  document.addEventListener('focusout', function (e) { var c = e.target.closest && e.target.closest('.character-item'); if (c && c !== hoverLive) setLive(c, false); });
  // Телефон: живёт одна карточка — ближайшая к центру экрана
  var centerLive = null, cPend = 0;
  function pickCenter() {
    cPend = 0;
    if (!coarse || reduced || fxMode() !== 'calm') { if (centerLive) { setLive(centerLive, false); centerLive = null; } return; }
    var cy = window.innerHeight / 2, cx = window.innerWidth / 2, best = null, bd = 1e9, seen = [];
    // Не обходим сотни карточек: смотрим, что лежит в нескольких точках вокруг центра экрана.
    var DY = [0, -70, 70, -140, 140, -230, 230, -340, 340], DX = [0, -0.28, 0.28];
    for (var yi = 0; yi < DY.length; yi++) for (var xi = 0; xi < DX.length; xi++) {
      var px = cx + DX[xi] * window.innerWidth, py = cy + DY[yi]; if (py < 0 || py > window.innerHeight) continue;
      var hit = document.elementFromPoint(px, py), c = hit && hit.closest && hit.closest('.character-item');
      if (!c || seen.indexOf(c) >= 0 || !c.closest('#characterList, #fruitsList, #usefulList, #storyList, .wk-sc, .wk-cab-mir')) continue;
      seen.push(c);
      if (c.getAttribute('data-wk-rarity') === 'common') continue;
      var r = c.getBoundingClientRect(); if (!r.width) continue;
      var d = Math.abs((r.top + r.bottom) / 2 - cy) + Math.abs((r.left + r.right) / 2 - cx) * 0.35; if (d < bd) { bd = d; best = c; }
    }
    if (best !== centerLive) { setLive(centerLive, false); centerLive = best; setLive(best, true); }
  }
  var cLast = 0;
  function schedCenter() { if (cPend) return; var g = Date.now() - cLast; cPend = g >= 120 ? requestAnimationFrame(function () { cLast = Date.now(); pickCenter(); }) : setTimeout(function () { cLast = Date.now(); pickCenter(); }, 120 - g); }
  window.addEventListener('scroll', schedCenter, { passive: true });
  window.addEventListener('resize', schedCenter);

  /* =========================================================
     5. Размер карточек и «Показать ещё»
     ========================================================= */
  var SIZE_KEY = 'wkCardSizeV1';
  var LISTS = {
    character: { list: 'characterList', section: 'charactersSection', row: '#charactersSection .character-view-mode-row', size: 'getCharacterDisplayPageSize', apply: function () { try { applyCharacterSearch(false); } catch (e) {} } },
    fruit: { list: 'fruitsList', section: 'fruitsSection', row: '#fruitsSection .fruit-view-mode-row', size: 'getFruitDisplayPageSize', apply: function () { try { applyFruitFilter(); } catch (e) {} } },
    useful: { list: 'usefulList', section: 'usefulSection', row: '#usefulSection .character-view-mode-row', size: 'getUsefulDisplayPageSize', apply: function () { try { renderUsefulList(); } catch (e) {} } }
  };
  function sizes() { try { return JSON.parse(lsGet(SIZE_KEY) || '{}') || {}; } catch (e) { return {}; } }
  function sizeOf(t) { var s = sizes()[t]; return s === 's' || s === 'l' ? s : 'm'; }
  function applySizes() { Object.keys(LISTS).forEach(function (t) { var l = document.getElementById(LISTS[t].list); if (l) l.setAttribute('data-wk-size', sizeOf(t)); }); }
  var extraRows = { character: 0, fruit: 0, useful: 0 };
  function gridCols(listEl) {
    if (!listEl) return 0;
    var cs = getComputedStyle(listEl).gridTemplateColumns || ''; if (!cs || cs === 'none') return 0;
    return cs.trim().split(/\s+/).filter(Boolean).length;
  }
  function wrapSize(t) {
    var cfg = LISTS[t], orig = window[cfg.size]; if (typeof orig !== 'function' || orig.__wkV5) return;
    var w = function () {
      var base = orig.apply(this, arguments);
      var l = document.getElementById(cfg.list); if (!l || !/display-grid/.test(l.className)) return base;
      var cols = gridCols(l); if (!cols) return base;
      // Сколько рядов помещается на экране (минимум 2), плюс ряды от «Показать ещё»
      var card = l.querySelector('.catalog-item-shell, .character-item'), rowH = card ? card.getBoundingClientRect().height + 14 : 260;
      var top = l.getBoundingClientRect().top; if (top < 0 || top > window.innerHeight) top = 180;
      var fit = Math.max(2, Math.floor((window.innerHeight - Math.min(top, 260) - 70) / Math.max(120, rowH)));
      return Math.max(base, cols * (fit + extraRows[t]));
    };
    w.__wkV5 = true; window[cfg.size] = w;
    try { window.eval(cfg.size + ' = window.' + cfg.size); } catch (e) {}
  }
  function moreButton(t) {
    var cfg = LISTS[t], l = document.getElementById(cfg.list); if (!l) return;
    var sec = document.getElementById(cfg.section);
    var pag = sec && sec.querySelector('.pagination');
    var btn = sec && sec.querySelector('.wk-more[data-t="' + t + '"]');
    var hasNext = false;
    if (pag) { var nx = pag.querySelector('button:last-of-type, .pagination-next'); var act = pag.querySelector('.active, [aria-current="page"]'); var nums = [].slice.call(pag.querySelectorAll('button')).filter(function (b) { return /^\d+$/.test(b.textContent.trim()); }); if (act && nums.length) hasNext = nums.indexOf(act) < nums.length - 1; }
    var grid = /display-grid/.test(l.className);
    if (true || !hasNext || !grid) { if (btn) btn.remove(); return; } /* «Показать ещё» отключена: только страницы */
    if (!btn) {
      btn = document.createElement('button'); btn.type = 'button'; btn.className = 'wk-more'; btn.setAttribute('data-t', t);
      btn.textContent = 'Показать ещё';
      btn.addEventListener('click', function () { var y = window.scrollY; extraRows[t] += 2; cfg.apply(); requestAnimationFrame(function () { window.scrollTo(0, y); }); });
    }
    if (btn.previousElementSibling !== l) l.after(btn);
  }
  function controls(t) {
    var cfg = LISTS[t], row = document.querySelector(cfg.row); if (!row) return;
    var box = row.querySelector('.wk-vc');
    if (box) { syncControls(row, t); if (!box.__wkBound) { box.__wkBound = true; box.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-size')) { var s = sizes(); s[t] = b.getAttribute('data-size'); lsSet(SIZE_KEY, JSON.stringify(s)); applySizes(); extraRows[t] = 0; cfg.apply(); }
      if (b.hasAttribute('data-fxmode')) { lsSet(FX_KEY, fxMode() === 'calm' ? 'always' : 'calm'); applyFxMode(); schedCenter(); }
      document.querySelectorAll('.wk-vc').forEach(function (v) { if (v.classList.contains('wk-vc-story')) return; syncControls(v.parentNode, v.closest('#fruitsSection') ? 'fruit' : v.closest('#usefulSection') ? 'useful' : 'character'); });
    }); } return; }
    box = document.createElement('div'); box.className = 'wk-vc'; box.setAttribute('role', 'group'); box.setAttribute('aria-label', 'Вид карточек');
    box.innerHTML = '<span class="wk-vc-seg" role="radiogroup" aria-label="Размер карточек">' + [['s', 'S', 'Компактно'], ['m', 'M', 'Обычно'], ['l', 'L', 'Крупно']].map(function (s) { return '<button type="button" data-size="' + s[0] + '" title="' + s[2] + '" aria-label="' + s[2] + '">' + s[1] + '</button>'; }).join('') + '</span>' +
      '<button type="button" class="wk-vc-fx" data-fxmode title="Эффекты карточек: оживают при наведении или всегда">✨</button>';
    row.appendChild(box);
    box.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-size')) { var s = sizes(); s[t] = b.getAttribute('data-size'); lsSet(SIZE_KEY, JSON.stringify(s)); applySizes(); extraRows[t] = 0; cfg.apply(); }
      if (b.hasAttribute('data-fxmode')) { lsSet(FX_KEY, fxMode() === 'calm' ? 'always' : 'calm'); applyFxMode(); schedCenter(); }
      document.querySelectorAll('.wk-vc').forEach(function (v) { syncControls(v.parentNode, v.closest('#fruitsSection') ? 'fruit' : v.closest('#usefulSection') ? 'useful' : 'character'); });
    });
    syncControls(row, t);
  }
  function syncControls(row, t) {
    var s = sizeOf(t);
    row.querySelectorAll('.wk-vc [data-size]').forEach(function (b) { var on = b.getAttribute('data-size') === s; b.classList.toggle('active', on); b.setAttribute('aria-pressed', String(on)); });
    var fb = row.querySelector('.wk-vc [data-fxmode]'); if (fb) { var calm = fxMode() === 'calm'; fb.classList.toggle('active', !calm); fb.setAttribute('aria-pressed', String(!calm)); fb.title = calm ? 'Эффекты оживают при наведении (нажми, чтобы играли всегда)' : 'Эффекты играют всегда (нажми, чтобы оживали при наведении)'; }
  }

  /* =========================================================
     6. Витрина и полки на вкладке «Персонажи»
     ========================================================= */
  var SC_KEY = 'wkShowcaseV1', SEEN_KEY = 'wkSeenProgressV1', RECENT_KEY = 'wkRecentUnlockV1';
  function progress() { var p = window.__wikiSpoilerProgress || {}; if (!p.chapter && !p.episode) { try { p = JSON.parse(lsGet('onePieceWikiSpoilerProgressV1') || '{}'); } catch (e) {} } return { chapter: Number(p.chapter) || 0, episode: Number(p.episode) || 0 }; }
  function openAt(c, p) { var ch = num(c.chapter), ep = num(c.episode); if (!ch && !ep) return true; return (ch && p.chapter >= ch) || (ep && p.episode >= ep); }
  function trackUnlocks() {
    var cur = progress(), prev = null; try { prev = JSON.parse(lsGet(SEEN_KEY) || 'null'); } catch (e) {}
    var rec = []; try { rec = JSON.parse(lsGet(RECENT_KEY) || '[]') || []; } catch (e) {}
    if (prev && (cur.chapter > prev.chapter || cur.episode > prev.episode)) {
      var now = Date.now(), have = {}; rec.forEach(function (x) { have[x.id] = 1; });
      arr('characters').forEach(function (c) { var r = raw(c); if (openAt(r, cur) && !openAt(r, prev) && !have[r.id]) rec.unshift({ id: r.id, at: now }); });
    }
    rec = rec.filter(function (x) { return Date.now() - x.at < 7 * 864e5; }).slice(0, 40);
    lsSet(RECENT_KEY, JSON.stringify(rec)); lsSet(SEEN_KEY, JSON.stringify(cur));
    return rec;
  }
  function visibleChars() { return arr('characters').filter(function (c) { return !hidden(c, 'character'); }); }
  function rank(c) { var r = rarityScore('character', c); return r; }
  function currentArc() {
    var p = progress(), arcs = arr('storyArcs'), best = null;
    arcs.forEach(function (a) {
      if (hidden(a, 'story')) return;
      var segs = []; try { segs = parseStoryRangeSegments(a.chapters) || []; } catch (e) {}
      segs.forEach(function (s) { if (p.chapter >= s.start && p.chapter <= s.end) best = a; });
    });
    return best;
  }
  function arcChars(a) {
    if (!a) return [];
    var ids = Array.isArray(a.characters) ? a.characters : String(a.characters || '').split(/[,;\n]+/);
    var vis = visibleChars(), set = {}; ids.forEach(function (id) { set[String(id).trim()] = 1; });
    return vis.filter(function (c) { return set[c.id] || c.arc === a.name || c.arc_anime === a.name; });
  }
  function crewChars(articleId) {
    var a = byId(arr('usefulArticles'), articleId); if (!a || hidden(a, 'useful')) return [];
    var lines = []; try { lines = window.__wkCrewParse ? window.__wkCrewParse(a.crew) : []; } catch (e) {}
    var vis = visibleChars();
    return lines.filter(function (l) { return l.id && l.open; }).map(function (l) { return byId(vis, l.id); }).filter(Boolean);
  }
  function dayPick(list) { if (!list.length) return null; var d = new Date(), k = d.getFullYear() * 1000 + d.getMonth() * 40 + d.getDate(); return list[k % list.length]; }
  function cardHTML(c, extra) {
    var st = '', cls = '', badge = '';
    try { st = getPrimaryCharacterStatus(c.status); cls = st ? getCharacterStatusClass(st) : ''; badge = characterStatusBadge(c.status, st) || ''; } catch (e) {}
    var img = c.person_link && c.person_link !== 'Нет' ? String(c.person_link).trim() : '';
    var cy = Math.max(0, Math.min(100, Number(c.person_image_position) || 50)), cx = Math.max(0, Math.min(100, Number(c.person_image_position_x) || 50)), z = Math.max(100, Math.min(250, Number(c.person_image_zoom) || 100));
    var id = esc(c.id);
    return '<div class="catalog-item-shell character-grid-shell ' + (extra || '') + '"><div class="character-item character-status-item character-grid-card ' + esc(cls) + '" role="button" tabindex="0" aria-label="Открыть статью: ' + esc(c.name) + '" onclick="openCharacterArticle(\'' + id + '\')" onkeydown="if(event.key===\'Enter\'||event.key===\' \'){event.preventDefault();openCharacterArticle(\'' + id + '\');}">' +
      '<div class="character-grid-image-wrap">' + (img ? '<img class="character-grid-image" src="' + esc(img) + '" alt="' + esc(c.name) + '" style="object-position:' + cx + '% ' + cy + '%;transform:scale(' + (z / 100) + ');transform-origin:' + cx + '% ' + cy + '%" loading="lazy" decoding="async" onerror="this.style.display=\'none\';this.nextElementSibling.style.display=\'flex\'"><div class="character-grid-image-fallback" style="display:none" aria-hidden="true">👤</div>' : '<div class="character-grid-image-fallback" aria-hidden="true">👤</div>') + '</div>' +
      '<div class="character-grid-content"><div class="character-name card-title" title="' + esc(c.name) + '">' + esc(c.name) + '</div><div class="character-grid-status">' + badge + '</div></div></div></div>';
  }
  function shelfHTML(key, title, list, note) {
    if (!list.length) return '';
    return '<section class="wk-shelf" data-shelf="' + key + '"><header><h3>' + title + '</h3><span>' + (note || list.length) + '</span>' +
      '<span class="wk-shelf-nav"><button type="button" data-shelf-go="-1" aria-label="Назад">‹</button><button type="button" data-shelf-go="1" aria-label="Вперёд">›</button></span></header>' +
      '<div class="wk-shelf-row wk-sc" data-wk-lazy="1"><template>' + list.map(function (c) { return cardHTML(c, 'wk-shelf-card'); }).join('') + '</template></div></section>';
  }
  function scKey() { var p = progress(); return [p.chapter, p.episode, arr('characters').length, lsGet(SC_KEY) || '', (lsGet(RECENT_KEY) || '').length].join('|'); }
  var lastRecent = null;
  function renderShowcase(force) {
    var sec = document.getElementById('charactersSection'), list = document.getElementById('characterList'); if (!sec || !list) return;
    var box = document.getElementById('wkShowcase');
    var q = sec.querySelector('#search'), searching = q && String(q.value || '').trim();
    var page1 = true; try { page1 = characterCurrentPage === 1; } catch (e) {}
    var filtered = false; try { filtered = !!characterStatusFilter; } catch (e) {}
    var fp = document.getElementById('charactersFiltersPanel'); var activeChips = fp ? fp.querySelectorAll('.active[data-value]:not([data-value=""]), [aria-pressed="true"][data-value]:not([data-value=""])').length : 0;
    var show = false; // витрины убраны
    if (!show) { if (box) box.hidden = true; return; }
    if (!box) { box = document.createElement('div'); box.id = 'wkShowcase'; box.className = 'wk-showcase'; list.parentNode.insertBefore(box, list); }
    box.hidden = false;
    var key = scKey(); if (!force && box.getAttribute('data-k') === key) return;
    box.setAttribute('data-k', key);
    var collapsed = lsGet(SC_KEY) === 'off';
    if (collapsed) { box.innerHTML = '<button type="button" class="wk-sc-toggle" data-sc-toggle>✨ Показать витрину</button>'; return; }
    var vis = visibleChars(); if (!vis.length) { box.innerHTML = ''; return; }
    if (lastRecent === null) lastRecent = trackUnlocks();
    var recent = lastRecent.map(function (x) { return byId(vis, x.id); }).filter(Boolean);
    var arc = currentArc(), inArc = arcChars(arc).sort(function (a, b) { return rank(b) - rank(a); });
    var head, pool;
    if (recent.length) { head = '✨ Недавно открыты'; pool = recent; }
    else if (inArc.length) { head = '🧭 Сейчас в твоей арке · ' + esc(arc.name); pool = inArc; }
    else { head = '🎲 Персонаж дня'; pool = vis.slice().sort(function (a, b) { return rank(b) - rank(a); }); }
    var hero = recent.length ? recent.slice().sort(function (a, b) { return rank(b) - rank(a); })[0] : (inArc[0] || dayPick(vis.filter(function (c) { return rank(c) >= 3; })) || dayPick(vis));
    if (!recent.length && !inArc.length) hero = dayPick(vis.filter(function (c) { return rank(c) >= 3; })) || dayPick(vis);
    var rest = pool.filter(function (c) { return c !== hero; }).slice(0, 4);
    if (rest.length < 4) vis.filter(function (c) { return c !== hero && rest.indexOf(c) < 0; }).sort(function (a, b) { return rank(b) - rank(a); }).slice(0, 4 - rest.length).forEach(function (c) { rest.push(c); });
    var yonko = vis.filter(function (c) { return /Йонко|Ёнко|Адмирал/i.test(String(c.status || '')); });
    var shelves = shelfHTML('crew', '🏴‍☠️ Мугивары', crewChars('article_org_strawhat')) +
      (arc ? shelfHTML('arc', '🧭 Твоя арка', inArc, esc(arc.name)) : '') +
      shelfHTML('top', '👑 Йонко и адмиралы', yonko);
    box.innerHTML = '<div class="wk-sc-head"><h2>' + head + '</h2><button type="button" class="wk-sc-toggle is-min" data-sc-toggle title="Скрыть витрину">Скрыть витрину</button></div>' +
      '<div class="wk-sc wk-sc-grid"><div class="wk-sc-hero">' + cardHTML(hero, 'wk-hero-card') + '</div>' + rest.map(function (c) { return cardHTML(c, 'wk-sc-small'); }).join('') + '</div>' +
      shelves + '<h2 class="wk-sc-all">Все персонажи</h2>';
    decorateAll();
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-sc-toggle]');
    if (t) { lsSet(SC_KEY, lsGet(SC_KEY) === 'off' ? 'on' : 'off'); renderShowcase(true); return; }
    var g = e.target.closest && e.target.closest('[data-shelf-go]');
    if (g) { var row = g.closest('.wk-shelf').querySelector('.wk-shelf-row'); row.scrollBy({ left: Number(g.getAttribute('data-shelf-go')) * row.clientWidth * 0.85, behavior: 'smooth' }); }
  });

  /* ---------- Обход карточек ---------- */
  var dPend = 0;
  function decorateAll() {
    document.querySelectorAll('#characterList .character-item, #fruitsList .character-item, #usefulList .character-item, #storyList .character-item, .wk-sc .character-item').forEach(function (el) {
      var info = cardRec(el); if (!info || !info.rec) return;
      decorateRarity(el, info);
      if (info.type === 'character' && el.classList.contains('character-grid-card')) { decorateIcons(el, info.rec); decorateFlip(el); }
    });
    Object.keys(LISTS).forEach(function (t) { controls(t); moreButton(t); });
    schedCenter();
  }
  function sched() { if (!dPend) dPend = requestAnimationFrame(function () { dPend = 0; try { renderShowcase(false); decorateAll(); } catch (e) { console.warn('v5:', e); } }); }
  function boot() {
    applySizes();
    Object.keys(LISTS).forEach(wrapSize);
    ['characterList', 'fruitsList', 'usefulList', 'storyList'].forEach(function watch(id) {
      var l = document.getElementById(id); if (!l) { setTimeout(function () { watch(id); }, 600); return; }
      new MutationObserver(sched).observe(l, { childList: true, attributes: true, attributeFilter: ['class'] });
    });
    ['characterPagination'].forEach(function (id) { var p = document.getElementById(id); if (p) new MutationObserver(sched).observe(p, { childList: true, subtree: true }); });
    window.addEventListener('wiki:spoiler-progress-restored', function () { lastRecent = null; sched(); });
    window.addEventListener('wiki:cloud-ready', function () { lastRecent = null; sched(); });
    document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('.main-tab, .pagination, .character-view-mode-button, [data-tab]')) setTimeout(sched, 80); });
    document.addEventListener('input', function (e) { if (e.target && e.target.id === 'search') setTimeout(sched, 120); });
    // Перерисовать под новую высоту экрана (сколько рядов помещается)
    var rT = 0; window.addEventListener('resize', function () { clearTimeout(rT); rT = setTimeout(function () { Object.keys(LISTS).forEach(function (t) { var l = document.getElementById(LISTS[t].list); if (l && l.offsetParent) LISTS[t].apply(); }); }, 400); });
    setTimeout(function () { Object.keys(LISTS).forEach(function (t) { var l = document.getElementById(LISTS[t].list); if (l && l.offsetParent) LISTS[t].apply(); }); sched(); }, 600);
    sched();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
