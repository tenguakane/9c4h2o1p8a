/* wk-static-js v1115: wk-v8-js */

/* ===================================================================
   Обновление v8 (31.10.2026 · 64): витрина и оборот карточек у «Плодов»
   и «Полезного», на лицевой стороне только имя и фото.
   =================================================================== */
(function () {
  'use strict'; var lsSet = __wkU.lsSet; var lsGet = __wkU.lsGet; var num = __wkU.num; var byId = __wkU.byId; var arr = __wkU.gArr; var esc = __wkU.esc; var $$ = __wkU.qa2; var $ = __wkU.q;
  
  
  
  
  function hidden(rec, type) { try { return typeof window.__wikiIsSpoilerActive === 'function' ? !!window.__wikiIsSpoilerActive(rec, type) : !!(rec && rec.__wikiSpoiler); } catch (e) { return false; } }
  
  function split(v) { return String(v || '').split(/[,;]+/).map(function (x) { return x.trim(); }).filter(Boolean); }
  
  function money(n) { return Number(n || 0).toLocaleString('ru-RU').replace(/ | /g, ' '); }
  
  
  function short(s, n) { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1).replace(/[\s,.;:—-]+\S*$/, '') + '…' : s; }
  function progress() { var p = window.__wikiSpoilerProgress || {}; if (!p.chapter && !p.episode) { try { p = JSON.parse(lsGet('onePieceWikiSpoilerProgressV1') || '{}'); } catch (e) {} } return { chapter: Number(p.chapter) || 0, episode: Number(p.episode) || 0 }; }
  function rarity(type, rec) { try { return window.__wkRarity ? window.__wkRarity(type, rec) : 'common'; } catch (e) { return 'common'; } }
  function rank(type, rec) { var r = rarity(type, rec); return r === 'legendary' ? 3 : r === 'epic' ? 2 : r === 'rare' ? 1 : 0; }
  var coarse = false; try { coarse = window.matchMedia('(pointer: coarse)').matches; } catch (e) {}

  var CFG = {
    fruit: { list: 'fruitsList', section: 'fruitsSection', arr: 'fruits', open: function (id) { openFruitArticle(id, 'fruits'); }, attr: 'data-fruit-id', all: 'Все плоды', sc: 'wkShowcaseFruitV1',
      filtered: function () { var s = document.getElementById('fruitTypeFilter'); var q = document.getElementById('fruitSearch'); return (s && s.value && s.value !== '__all__') || (q && q.value.trim()); }, page: 'fruitCurrentPage' },
    useful: { list: 'usefulList', section: 'usefulSection', arr: 'usefulArticles', open: function (id) { openUsefulArticle(id); }, attr: 'data-useful-id', all: 'Все статьи', sc: 'wkShowcaseUsefulV1',
      filtered: function () { var t = ''; try { t = window.eval('usefulTypeFilter'); } catch (e) {} var q = document.getElementById('usefulSearch'); return t || (q && q.value.trim()); }, page: 'usefulCurrentPage' }
  };
  function recOf(type, el) { var v = el.getAttribute(CFG[type].attr); if (!v) return null; try { v = decodeURIComponent(v); } catch (e) {} return byId(arr(CFG[type].arr), v); }
  function typeOfCard(el) { return el.hasAttribute('data-fruit-id') ? 'fruit' : el.hasAttribute('data-useful-id') ? 'useful' : ''; }

  /* =========================================================
     Оборот карточки
     ========================================================= */
  function ownerOf(f) { var id = split(f.owner)[0], c = id ? byId(arr('characters'), id) : null; return c && !hidden(c, 'character') ? c : null; }
  function typeBadge(t, kind) {
    var c = ''; try { c = kind === 'fruit' ? (typeof getFruitTypeAccent === 'function' ? getFruitTypeAccent(t) : '') : (typeof usefulTypeAccent === 'function' ? usefulTypeAccent(t) : ''); } catch (e) {}
    return '<span class="wk-b2-type" style="--c:' + esc(c || '#94a3b8') + '">' + esc(t) + '</span>';
  }
  function backHTML(type, r) {
    var rows = [], extra = '';
    var ch = num(type === 'fruit' ? r.appearance : r.appearance_chapter), ep = num(type === 'fruit' ? r.episode : r.appearance_episode);
    if (type === 'fruit') {
      var o = ownerOf(r);
      if (o) extra += '<button type="button" class="wk-b2-owner" data-wk-open="character" data-wk-id="' + esc(o.id) + '"><span>Владелец</span><b>' + esc(o.name) + '</b></button>';
    } else {
      try { var st = window.__wkCrewStats ? window.__wkCrewStats(r) : null; if (st && st.rows.length) { rows.push(['Состав', st.rows.length + '']); if (st.withBounty) rows.push(['Награды', money(st.total) + ' ฿']); } } catch (e) {}
    }
    if (ch || ep) rows.push(['Появление', [ch ? 'гл. ' + ch : '', ep ? 'сер. ' + ep : ''].filter(Boolean).join(' · ')]);
    if (r.arc) rows.push(['Арка', r.arc]);
    var desc = String(r.description || '').replace(/\s+/g, ' ').trim(); if (desc === 'Нет') desc = '';
    return '<div class="wk-back-in"><b class="wk-back-name">' + esc(r.name) + '</b>' +
      '<span class="wk-b2-types">' + split(r.type).map(function (t) { return typeBadge(t, type); }).join('') + '</span>' + extra +
      (rows.length ? '<dl>' + rows.map(function (x) { return '<dt>' + esc(x[0]) + '</dt><dd>' + esc(x[1]) + '</dd>'; }).join('') + '</dl>' : '') +
      (desc ? '<div class="wk-b2-desc wk-fit">' + esc(desc) + '</div>' : '') +
      '<button type="button" class="wk-back-open" data-b2-open="' + type + '" data-b2-id="' + esc(r.id) + '">Открыть статью →</button></div>';
  }
  function flip(shell) {
    if (!shell || shell.classList.contains('wk-flipping')) return;
    var card = shell.querySelector('.character-item'); var type = card && typeOfCard(card), r = type && recOf(type, card); if (!r) return;
    if (!shell.classList.contains('wk-flipped')) {
      var back = shell.querySelector(':scope > .wk-back2');
      if (!back) { back = document.createElement('div'); back.className = 'wk-back wk-back2'; shell.appendChild(back); }
      back.innerHTML = backHTML(type, r);
    }
    shell.classList.add('wk-flipping');
    setTimeout(function () { shell.classList.toggle('wk-flipped'); try { if (window.__wkFitBack) window.__wkFitBack(shell); } catch (e) {} }, 450);
    setTimeout(function () { shell.classList.remove('wk-flipping'); }, 910);
    try { if (window.__wkHaptic) window.__wkHaptic('tap'); } catch (e) {}
  }
  function decorateFlip(card) {
    var shell = card.closest('.catalog-item-shell'); if (!shell || shell.querySelector(':scope > .wk-flip2')) return;
    var b = document.createElement('button'); b.type = 'button'; b.className = 'wk-flip2'; b.textContent = '⟲';
    b.title = 'Перевернуть карточку'; b.setAttribute('aria-label', 'Перевернуть карточку'); shell.appendChild(b);
  }
  document.addEventListener('click', function (e) {
    var t = e.target; if (!t.closest) return;
    var fb = t.closest('.wk-flip2'); if (fb) { e.preventDefault(); e.stopPropagation(); flip(fb.closest('.catalog-item-shell')); return; }
    var op = t.closest('[data-b2-open]');
    if (op) { e.preventDefault(); e.stopPropagation(); try { CFG[op.getAttribute('data-b2-open')].open(op.getAttribute('data-b2-id')); } catch (er) {} return; }
    var ow = t.closest('.wk-back2 [data-wk-open]'); if (ow) return; // ссылка на владельца — обрабатывает общий обработчик
    var back = t.closest('.wk-back2'); if (back) { e.preventDefault(); e.stopPropagation(); flip(back.closest('.catalog-item-shell')); }
  }, true);
  var lp = null, lpFired = false;
  document.addEventListener('pointerdown', function (e) {
    if (e.pointerType !== 'touch') return;
    var card = e.target.closest && e.target.closest('#fruitsList .character-item, #usefulList .character-item, .wk-sc .character-item[data-fruit-id], .wk-sc .character-item[data-useful-id]'); if (!card) return;
    lpFired = false; lp = { t: setTimeout(function () { lpFired = true; flip(card.closest('.catalog-item-shell')); }, 480), x: e.clientX, y: e.clientY };
  }, { passive: true });
  function lpCancel(e) { if (!lp) return; if (e && e.type === 'pointermove' && Math.hypot(e.clientX - lp.x, e.clientY - lp.y) < 10) return; clearTimeout(lp.t); lp = null; }
  ['pointerup', 'pointercancel', 'pointermove'].forEach(function (t) { document.addEventListener(t, lpCancel, { passive: true }); });
  document.addEventListener('click', function (e) { if (lpFired) { lpFired = false; e.preventDefault(); e.stopPropagation(); } }, true);

  /* =========================================================
     Витрина
     ========================================================= */
  function imgOf(type, r) { var u = String(r.image || '').trim(); return /^(https?:|data:image)/.test(u) && u !== 'Нет' ? u : ''; }
  function cardHTML(type, r, extra) {
    var u = imgOf(type, r), x = Math.max(0, Math.min(100, Number(r.image_position_x) || 50)), y = Math.max(0, Math.min(100, Number(r.image_position) || 50)), z = Math.max(100, Math.min(250, Number(r.image_zoom) || 100));
    var id = esc(r.id), enc = esc(encodeURIComponent(String(r.id))), call = type === 'fruit' ? "openFruitArticle(decodeURIComponent(this.getAttribute('data-fruit-id')),'fruits')" : "openUsefulArticle(decodeURIComponent(this.getAttribute('data-useful-id')))";
    var acc = ''; try { var t0 = split(r.type)[0]; acc = type === 'fruit' ? getFruitTypeAccent(t0) : usefulTypeAccent(t0); } catch (e) {}
    return '<div class="catalog-item-shell character-grid-shell ' + (extra || '') + '"><div class="character-item character-grid-card wk-sc-' + type + '" ' + CFG[type].attr + '="' + enc + '" role="button" tabindex="0" aria-label="Открыть статью: ' + esc(r.name) + '" onclick="' + call + '" onkeydown="if(event.key===\'Enter\'||event.key===\' \'){event.preventDefault();this.click();}"' + (acc ? ' style="--catalog-accent:' + esc(acc) + '"' : '') + '>' +
      '<div class="character-grid-image-wrap">' + (u ? '<img class="character-grid-image" src="' + esc(u) + '" alt="' + esc(r.name) + '" style="object-position:' + x + '% ' + y + '%;transform:scale(' + (z / 100) + ');transform-origin:' + x + '% ' + y + '%" loading="lazy" decoding="async" onerror="this.style.display=\'none\';this.nextElementSibling.style.display=\'flex\'"><div class="character-grid-image-fallback" style="display:none" aria-hidden="true">' + (type === 'fruit' ? '🍎' : '💡') + '</div>' : '<div class="character-grid-image-fallback" aria-hidden="true">' + (type === 'fruit' ? '🍎' : '💡') + '</div>') + '</div>' +
      '<div class="character-grid-content"><div class="character-name card-title" title="' + esc(r.name) + '">' + esc(r.name) + '</div></div></div></div>';
  }
  function shelf(type, key, title, list, note) {
    if (list.length < 2) return '';
    return '<section class="wk-shelf" data-shelf="' + key + '"><header><h3>' + title + '</h3><span>' + (note || list.length) + '</span>' +
      '<span class="wk-shelf-nav"><button type="button" data-shelf-go="-1" aria-label="Назад">‹</button><button type="button" data-shelf-go="1" aria-label="Вперёд">›</button></span></header>' +
      '<div class="wk-shelf-row wk-sc" data-wk-lazy="1"><template>' + list.map(function (r) { return cardHTML(type, r, 'wk-shelf-card'); }).join('') + '</template></div></section>';
  }
  function currentArc() {
    var p = progress(), best = null;
    arr('storyArcs').forEach(function (a) { if (hidden(a, 'story')) return; var s = []; try { s = parseStoryRangeSegments(a.chapters) || []; } catch (e) {} s.forEach(function (g) { if (p.chapter >= g.start && p.chapter <= g.end) best = a; }); });
    return best;
  }
  function dayPick(list, salt) { if (!list.length) return null; var d = new Date(), k = d.getFullYear() * 1000 + d.getMonth() * 40 + d.getDate() + (salt || 0); return list[k % list.length]; }
  function visible(type) { return arr(CFG[type].arr).filter(function (r) { return !hidden(r, type); }); }
  function build(type) {
    var vis = visible(type); if (vis.length < 4) return '';
    var arc = currentArc(), inArc = arc ? vis.filter(function (r) { return r.arc === arc.name || r.arc_anime === arc.name; }) : [];
    var sorted = vis.slice().sort(function (a, b) { return rank(type, b) - rank(type, a); });
    var head, hero;
    if (inArc.length) { head = (type === 'fruit' ? '🧭 Плоды твоей арки · ' : '🧭 Твоя арка · ') + esc(arc.name); hero = inArc.slice().sort(function (a, b) { return rank(type, b) - rank(type, a); })[0]; }
    else { head = type === 'fruit' ? '🎲 Плод дня' : '🎲 Статья дня'; hero = dayPick(sorted.filter(function (r) { return rank(type, r) > 0 && imgOf(type, r); }), type === 'fruit' ? 3 : 7) || dayPick(vis, 1); }
    var pool = (inArc.length > 1 ? inArc : sorted).filter(function (r) { return r !== hero; });
    var rest = pool.slice(0, 4);
    if (rest.length < 4) sorted.forEach(function (r) { if (rest.length < 4 && r !== hero && rest.indexOf(r) < 0) rest.push(r); });
    var groups = {};
    vis.forEach(function (r) { split(r.type).forEach(function (t) { (groups[t] = groups[t] || []).push(r); }); });
    var order = type === 'fruit' ? ['Логия', 'Зоан', 'Парамеция'] : ['Команды', 'Корабли', 'Организации', 'География'];
    var ICON = { 'Логия': '🌪', 'Зоан': '🐾', 'Парамеция': '✨', 'Команды': '🏴‍☠️', 'Корабли': '⛵', 'Организации': '🏛', 'География': '🗺' };
    var shelves = order.map(function (t) { return groups[t] ? shelf(type, t, (ICON[t] ? ICON[t] + ' ' : '') + t, groups[t].slice().sort(function (a, b) { return rank(type, b) - rank(type, a); })) : ''; }).join('');
    return '<div class="wk-sc-head"><h2>' + head + '</h2><button type="button" class="wk-sc-toggle is-min" data-sc2-toggle="' + type + '">Скрыть витрину</button></div>' +
      '<div class="wk-sc wk-sc-grid"><div class="wk-sc-hero">' + cardHTML(type, hero, 'wk-hero-card') + '</div>' + rest.map(function (r) { return cardHTML(type, r, 'wk-sc-small'); }).join('') + '</div>' +
      shelves + '<h2 class="wk-sc-all">' + CFG[type].all + '</h2>';
  }
  function showcase(type) {
    var c = CFG[type], list = document.getElementById(c.list); if (!list) return;
    var box = document.getElementById('wkShowcase_' + type);
    var page1 = true; try { page1 = window.eval(c.page) === 1; } catch (e) {}
    var show = false; // витрины убраны
    if (!show) { if (box) box.hidden = true; return; }
    if (!box) { box = document.createElement('div'); box.id = 'wkShowcase_' + type; box.className = 'wk-showcase'; list.parentNode.insertBefore(box, list); }
    var chips = document.getElementById(type === 'fruit' ? 'wkFruitChips' : 'wkUsefulChips');
    if (chips && box.previousElementSibling !== chips && chips.parentNode === box.parentNode) chips.after(box);
    box.hidden = false;
    var p = progress(), key = [p.chapter, p.episode, visible(type).length, lsGet(c.sc) || ''].join('|');
    if (box.getAttribute('data-k') === key) return; box.setAttribute('data-k', key);
    if (lsGet(c.sc) === 'off') { box.innerHTML = '<button type="button" class="wk-sc-toggle" data-sc2-toggle="' + type + '">✨ Показать витрину</button>'; return; }
    box.innerHTML = build(type);
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-sc2-toggle]'); if (!t) return;
    var type = t.getAttribute('data-sc2-toggle'), c = CFG[type]; lsSet(c.sc, lsGet(c.sc) === 'off' ? 'on' : 'off');
    var b = document.getElementById('wkShowcase_' + type); if (b) b.removeAttribute('data-k'); schedule();
  });

  /* ---------- Обход ---------- */
  var pend = 0;
  function run() {
    pend = 0;
    try {
      showcase('fruit'); showcase('useful');
      $$('#fruitsList.fruit-display-grid .character-item, #usefulList.useful-display-grid .character-item, .wk-sc .character-item[data-fruit-id], .wk-sc .character-item[data-useful-id]').forEach(decorateFlip);
    } catch (e) { console.warn('v8:', e); }
  }
  function schedule() { if (!pend) pend = requestAnimationFrame(run); }
  function boot() {
    ['fruitsList', 'usefulList'].forEach(function watch(id) {
      var el = document.getElementById(id); if (!el) { setTimeout(function () { watch(id); }, 600); return; }
      new MutationObserver(schedule).observe(el, { childList: true, attributes: true, attributeFilter: ['class'] });
    });
    ['wiki:spoiler-progress-restored', 'wiki:cloud-ready'].forEach(function (ev) { window.addEventListener(ev, function () { $$('.wk-showcase[id^="wkShowcase_"]').forEach(function (b) { b.removeAttribute('data-k'); }); schedule(); }); });
    document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('.main-tab, [data-mobile-tab], .pagination, .wk-chip, .character-view-mode-button')) setTimeout(schedule, 80); });
    document.addEventListener('input', function (e) { if (e.target && /^(fruitSearch|usefulSearch)$/.test(e.target.id)) setTimeout(schedule, 120); });
    schedule();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
/* ---------- Редкость вручную (поле rarity: '' — авто, common / rare / legendary) ---------- */
(function () {
  'use strict'; var raw = __wkU.rawById;
  var TYPES = { character: 'person_link', fruit: 'image', useful: 'image', story: 'image' };
  var OPTS = [['', 'Авто — по правилам'], ['common', 'Обычная'], ['rare', '◆ Редкая'], ['epic', '◆◆ Эпик'], ['legendary', '◆◆◆ Легенда']];
  
  function editorType(form) {
    var id = form.querySelector('[data-field="id"]'); id = id ? String(id.value || '').trim() : '';
    if (!id) return null;
    var t = form.querySelector('[data-field="person_link"]') ? 'character' : null;
    if (!t) ['fruit', 'useful', 'story'].some(function (x) { if (raw(x, id)) { t = x; return true; } return false; });
    return t ? { type: t, id: id } : null;
  }
  function mount() {
    var form = document.getElementById('wikiEditorForm'); if (!form) return;
    var who = editorType(form); if (!who) return;
    /* у персонажа выбор редкости стоит в «Основной информации» сразу под именем, у остальных типов — над эффектами */
    var fx = who.type === 'character' ? form.querySelector('[data-field="name"]') : form.querySelector('[data-field="card_fx"]'); if (!fx) return;
    var holder = fx.closest('[data-editor-field], .wiki-editor-field') || fx.parentNode;
    var box = holder.parentNode.querySelector(':scope > .wk-rar-ed');
    if (box && box.getAttribute('data-for') === who.type + ':' + who.id) return;
    if (box) box.remove();
    var r = raw(who.type, who.id) || {}, cur = String(r.rarity || '');
    var auto = ''; try { var rec = window.eval({ character: 'characters', fruit: 'fruits', useful: 'usefulArticles', story: 'storyArcs' }[who.type]).find(function (x) { return String(x.id) === who.id; }); auto = window.__wkRarityAuto ? window.__wkRarityAuto(who.type, rec) : ''; } catch (e) {}
    var NAME = { common: 'обычная', rare: 'редкая', epic: 'эпическая', legendary: 'легендарная' };
    box = document.createElement('div'); box.className = 'wk-rar-ed'; box.setAttribute('data-for', who.type + ':' + who.id);
    box.innerHTML = '<span class="wk-rar-l">Редкость карточки</span><div class="wk-rar-seg" role="radiogroup">' + OPTS.map(function (o) { return '<button type="button" data-rar="' + o[0] + '" aria-pressed="' + (o[0] === cur) + '" class="' + (o[0] === cur ? 'active' : '') + '">' + o[1] + '</button>'; }).join('') + '</div>' +
      '<small>' + (auto ? 'По правилам сейчас получается: ' + NAME[auto] + '. ' : '') + 'Выбор сохраняется сразу.</small>';
    holder.parentNode.insertBefore(box, who.type === 'character' ? holder.nextSibling : holder);
    box.addEventListener('click', function (e) {
      var b = e.target.closest('[data-rar]'); if (!b) return; e.preventDefault();
      var v = b.getAttribute('data-rar');
      var ok = false; try { ok = window.__wikiQuickSave(who.type, who.id, { rarity: v }); } catch (er) { console.warn(er); }
      if (!ok) return;
      box.querySelectorAll('[data-rar]').forEach(function (x) { var on = x === b; x.classList.toggle('active', on); x.setAttribute('aria-pressed', String(on)); });
      document.querySelectorAll('[data-wk-rarity]').forEach(function (el) { el.removeAttribute('data-wk-rarity'); });
    });
  }
  var pend = 0;
  new MutationObserver(function () { if (pend) return; pend = requestAnimationFrame(function () { pend = 0; try { mount(); } catch (e) {} }); }).observe(document.documentElement, { childList: true, subtree: true });
})();
