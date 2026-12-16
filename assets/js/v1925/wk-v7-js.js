/* wk-static-js v1122: wk-v7-js */

/* ===================================================================
   Обновление v7 (31.10.2026 · 63): вкладки «Плоды», «Полезное», «Награды»,
   «Сюжет» и вид статей.
   =================================================================== */
(function () {
  'use strict'; var plural = __wkU.plural; var byId = __wkU.byId; var hidden = __wkU.hidden; var arr = __wkU.gArr; var esc = __wkU.esc; var $$ = __wkU.qa2; var $ = __wkU.q;
  
  
  
  
  
  
  function money(n) { return Number(n || 0).toLocaleString('ru-RU').replace(/ | /g, ' '); }
  function short(n) { n = Number(n) || 0; if (n >= 1e9) return (Math.round(n / 1e8) / 10).toString().replace('.', ',') + ' млрд'; if (n >= 1e6) return Math.round(n / 1e6) + ' млн'; return money(n); }
  
  function split(v) { return String(v || '').split(/[,;]+/).map(function (x) { return x.trim(); }).filter(Boolean); }
  function progress() { var p = window.__wikiSpoilerProgress || {}; if (!p.chapter && !p.episode) { try { p = JSON.parse(localStorage.getItem('onePieceWikiSpoilerProgressV1') || '{}'); } catch (e) {} } return { chapter: Number(p.chapter) || 0, episode: Number(p.episode) || 0 }; }
  function segs(v) { try { return parseStoryRangeSegments(v) || []; } catch (e) { return []; } }

  /* =========================================================
     1. Быстрые фильтры-чипы: «Плоды» по типу, «Полезное» по категории
     ========================================================= */
  var CHIP_COLORS = { 'парамеция': '#a78bfa', 'зоан': '#34d399', 'логия': '#f472b6' };
  function chipRow(id, before, items, active, onPick) {
    var row = document.getElementById(id);
    if (!before) return;
    if (!row) { row = document.createElement('div'); row.id = id; row.className = 'wk-chips'; row.setAttribute('role', 'toolbar'); before.parentNode.insertBefore(row, before); }
    row.__wkPick = onPick;
    if (!row.__wkBound) { row.__wkBound = true; row.addEventListener('click', function (e) { var b = e.target.closest('[data-chip]'); if (b && row.__wkPick) row.__wkPick(b.getAttribute('data-chip')); }); }
    var key = JSON.stringify([items, active, 'ddm1']); if (row.getAttribute('data-k') === key) return; row.setAttribute('data-k', key);
    row.innerHTML = items.map(function (it) {
      var on = it.v === active, col = CHIP_COLORS[String(it.v).toLocaleLowerCase('ru')] || it.c || '';
      return '<button type="button" class="wk-chip' + (on ? ' active' : '') + '" data-chip="' + esc(it.v) + '" aria-pressed="' + on + '"' + (col ? ' style="--chip:' + col + '"' : '') + '>' + (col ? '<i></i>' : '') + (typeof wkTypeIcon === 'function' ? wkTypeIcon(it.v) : '') + esc(it.l) + '<small>' + it.n + '</small></button>';
    }).join('');
  }
  function fruitChips() {
    var list = document.getElementById('fruitsList'); if (!list) return;
    var vis = arr('fruits').filter(function (f) { return !hidden(f, 'fruit'); }), counts = {};
    vis.forEach(function (f) { split(f.type).forEach(function (t) { counts[t] = (counts[t] || 0) + 1; }); });
    var sel = document.getElementById('fruitTypeFilter'), active = sel ? (sel.value || '__all__') : '__all__';
    var order = ['Парамеция', 'Зоан', 'Логия'];
    var types = Object.keys(counts).sort(function (a, b) { var ia = order.indexOf(a), ib = order.indexOf(b); return (ia < 0 ? 9 : ia) - (ib < 0 ? 9 : ib) || a.localeCompare(b, 'ru'); });
    var items = [{ v: '__all__', l: 'Все', n: vis.length }].concat(types.map(function (t) { return { v: t, l: t, n: counts[t] }; }));
    chipRow('wkFruitChips', list, items, active, function (v) { try { setFruitTypeFilter(v); } catch (e) {} });
  }
  function usefulChips() {
    var list = document.getElementById('usefulList'); if (!list) return;
    var vis = arr('usefulArticles').filter(function (u) { return !hidden(u, 'useful'); }), counts = {};
    vis.forEach(function (u) { split(u.type).forEach(function (t) { counts[t] = (counts[t] || 0) + 1; }); });
    var active = ''; try { active = window.eval('usefulTypeFilter') || ''; } catch (e) {}
    var types = Object.keys(counts).sort(function (a, b) { return counts[b] - counts[a] || a.localeCompare(b, 'ru'); });
    var items = [{ v: '', l: 'Все', n: vis.length }].concat(types.map(function (t) { var c = ''; try { c = typeof usefulTypeAccent === 'function' ? usefulTypeAccent(t) : ''; } catch (e) {} return { v: t, l: t, n: counts[t], c: c }; }));
    chipRow('wkUsefulChips', list, items, active, function (v) { try { setUsefulTypeFilter(v); } catch (e) {} });
  }

  /* =========================================================
     2. «Награды»: сводка над списком
     ========================================================= */
  function rewardStats() {
    var list = document.getElementById('rewardsList'); if (!list) return;
    var box = document.getElementById('wkRewardStats');
    var chars = arr('characters'), best = {}, sum = 0;
    var vis = arr('rewards').filter(function (r) { if (hidden(r, 'reward')) return false; var c = byId(chars, r.character_id); return !(c && hidden(c, 'character')); });
    vis.forEach(function (r) { var cid = String(r.character_id || ''); var v = Number(r.reward) || 0; if (!best[cid] || v > best[cid].v) best[cid] = { v: v, r: r }; });
    Object.keys(best).forEach(function (k) { sum += best[k].v; });
    var top = Object.keys(best).map(function (k) { return best[k]; }).sort(function (a, b) { return b.v - a.v; })[0];
    var topC = top ? byId(chars, top.r.character_id) : null;
    var key = [vis.length, sum, top && top.v].join('|');
    if (!box) { box = document.createElement('div'); box.id = 'wkRewardStats'; box.className = 'wk-stats'; var crew = document.getElementById('wkCrewTop'); list.parentNode.insertBefore(box, list); }
    if (box.getAttribute('data-k') === key) return; box.setAttribute('data-k', key);
    box.innerHTML = '<div><small>Открыто плакатов</small><b>' + vis.length + '</b></div>' +
      '<div><small>Персонажей с наградой</small><b>' + Object.keys(best).length + '</b></div>' +
      '<div><small>Сумма актуальных наград</small><b>' + short(sum) + ' ฿</b></div>' +
      (topC ? '<div class="is-top"><small>Самый разыскиваемый</small><b><a href="#" data-wk-open="character" data-wk-id="' + esc(topC.id) + '">' + esc(topC.name) + '</a></b><em>' + money(top.v) + ' ฿</em></div>' : '');
  }

  /* =========================================================
     3. «Сюжет»: прогресс по каждой саге на папке + «вы здесь»
     ========================================================= */
  function sagaProgress() {
    var p = progress(), arcs = arr('storyArcs').filter(function (a) { return !hidden(a, 'story'); });
    $$('#storyList .story-saga-folder[data-story-saga]').forEach(function (f) {
      var saga = f.getAttribute('data-story-saga');
      var mine = arcs.filter(function (a) { return String(a.saga || '') === saga; });
      if (!mine.length) return;
      var done = 0, here = false, hM = false, hA = false, ranged = 0;
      mine.forEach(function (a) {
        var ch = segs(a.chapters), ep = segs(a.episodes), endC = 0, endE = 0;
        if (!ch.length && !ep.length) return; // фильмы и обложки без глав — не считаем
        ranged++;
        ch.forEach(function (s) { endC = Math.max(endC, s.end); if (p.chapter >= s.start && p.chapter <= s.end) { here = true; hM = true; } });
        ep.forEach(function (s) { endE = Math.max(endE, s.end); if (p.episode >= s.start && p.episode <= s.end) { here = true; hA = true; } });
        if ((endC && p.chapter >= endC) || (endE && p.episode >= endE)) done++;
      });
      var bar = f.querySelector(':scope > .wk-saga-bar'), tag = f.querySelector(':scope > .wk-saga-tag');
      if (!ranged || /Обложки|фильм/i.test(saga)) { if (bar) bar.remove(); if (tag) tag.remove(); f.classList.remove('wk-saga-here', 'wk-saga-done'); return; }
      var pc = Math.round(done / ranged * 100);
      var k = pc + '|' + here;
      if (bar && bar.getAttribute('data-k') === k) return;
      if (!bar) { bar = document.createElement('div'); bar.className = 'wk-saga-bar'; f.appendChild(bar); }
      bar.setAttribute('data-k', k);
      bar.title = done + ' из ' + ranged + ' ' + plural(ranged, 'арки', 'арок', 'арок') + ' пройдено';
      bar.innerHTML = '<i style="width:' + pc + '%"></i>';
      if (!tag) { tag = document.createElement('span'); tag.className = 'wk-saga-tag'; f.appendChild(tag); }
      tag.textContent = here ? (hM && hA ? 'вы здесь' : hM ? '📖 вы здесь' : '📺 вы здесь') : pc >= 100 ? '✓ пройдена' : done + ' / ' + ranged;
      tag.className = 'wk-saga-tag' + (here ? ' is-here' : pc >= 100 ? ' is-done' : '');
      f.classList.toggle('wk-saga-here', here);
      f.classList.toggle('wk-saga-done', pc >= 100);
    });
  }

  /* =========================================================
     4. Статьи
     ========================================================= */
  var BOX = { character: 'characterArticleContent', story: 'storyArticleContent', fruit: 'fruitArticleContent', useful: 'usefulArticleContent' };
  function curArt() { var st = null; try { st = window.eval('appArticleState'); } catch (e) {} return st && BOX[st.type] ? { type: st.type, id: String(st.id) } : null; }
  function sectionTitle(sec) { var h = sec.querySelector(':scope > h2, :scope > header h2, :scope > .wk-rel-head h2, :scope > div > h2'); return h ? h.childNodes[0] && h.childNodes[0].nodeType === 3 ? h.childNodes[0].textContent.trim() || h.textContent.trim() : h.textContent.trim() : ''; }
  // Оглавление-чипы под заголовком
  function toc(box) {
    var secs = $$('.article-section, .description-section, .wk-rel, [class*="wk-rel-wrap"], .wk-gal', box).filter(function (s) {
      if (s.closest('.article-info-block') || s.classList.contains('article-info-block')) return false;
      if (s.parentNode && s.parentNode.closest && s.parentNode.closest('.article-section')) return false;
      return s.offsetParent !== null && s.querySelector('h2');
    });
    var items = [], seen = {};
    secs.forEach(function (s) {
      var t = (s.querySelector('h2').textContent || '').replace(/[✎⟲]/g, '').replace(/\s*\d+\s*$/, '').replace(/＋\s*Добавить/, '').trim();
      if (!t || seen[t] || t.length > 32) return; seen[t] = 1;
      if (!s.id) s.id = 'wk-sec-' + Math.random().toString(36).slice(2, 8);
      items.push({ id: s.id, t: t });
    });
    var nav = box.querySelector(':scope .wk-toc');
    if (items.length < 4) { if (nav) nav.remove(); return; }
    var key = items.map(function (i) { return i.t; }).join('|');
    if (nav && nav.getAttribute('data-k') === key) return;
    if (!nav) {
      nav = document.createElement('nav'); nav.className = 'wk-toc'; nav.setAttribute('aria-label', 'Разделы статьи');
      var anchor = box.querySelector('.article-hero-layout') || box.querySelector('h1');
      if (!anchor) return;
      anchor.parentNode.insertBefore(nav, anchor);
      nav.addEventListener('click', function (e) { var a = e.target.closest('[data-toc]'); if (!a) return; e.preventDefault(); var t = document.getElementById(a.getAttribute('data-toc')); if (t) { var y = t.getBoundingClientRect().top + window.scrollY - 120; window.scrollTo({ top: y, behavior: 'smooth' }); } });
    }
    nav.setAttribute('data-k', key);
    nav.innerHTML = items.map(function (i) { return '<a href="#' + i.id + '" data-toc="' + i.id + '">' + esc(i.t) + '</a>'; }).join('');
  }
  // Сюжет: убираем текстовый дубль «Персонажи», если есть лента карточек участников
  function storyDedupe(box) {
    var strip = $$('h2', box).some(function (h) { return /Участники/.test(h.textContent); });
    $$('.article-section', box).forEach(function (s) { var h = s.querySelector(':scope > h2'); if (h && /^Персонажи$/.test(h.textContent.trim().replace(/[✎\s]+$/, ''))) s.classList.toggle('wk-dup', strip); });
  }
  // Плод: карточка владельца
  function fruitOwner(box, id) {
    var f = byId(arr('fruits'), id); if (!f) return;
    var ownerId = split(f.owner)[0], c = ownerId ? byId(arr('characters'), ownerId) : null;
    var old = box.querySelector('.wk-owner');
    if (!c || hidden(c, 'character')) { if (old) old.remove(); return; }
    if (old && old.getAttribute('data-id') === c.id) return;
    if (old) old.remove();
    var b = null; try { b = window.__wkCurrentBounty ? window.__wkCurrentBounty(c.id) : null; } catch (e) {}
    var team = ''; try { var t = window.__wkUsefulById && window.__wkUsefulById(c.team_article_id); if (t && !hidden(t, 'useful')) team = t.name; } catch (e) {}
    var img = c.person_link && c.person_link !== 'Нет' ? c.person_link : '';
    var sec = document.createElement('div'); sec.className = 'article-section wk-owner'; sec.setAttribute('data-id', c.id);
    sec.innerHTML = '<h2>Владелец</h2><button type="button" class="wk-owner-card" data-wk-open="character" data-wk-id="' + esc(c.id) + '">' +
      '<span class="wk-owner-img">' + (img ? '<img src="' + esc(img) + '" alt="" loading="lazy" style="object-position:' + (c.person_image_position_x || 50) + '% ' + (c.person_image_position || 50) + '%" onerror="this.remove()">' : '') + '</span>' +
      '<span class="wk-owner-text"><b>' + esc(c.name) + '</b>' + (c.nickname && c.nickname !== 'Нет' ? '<small>«' + esc(c.nickname) + '»</small>' : '') +
      '<span class="wk-owner-meta">' + [team ? '⚓ ' + esc(team) : '', b ? '฿ ' + money(b) : ''].filter(Boolean).join(' · ') + '</span></span><span class="wk-owner-go">→</span></button>';
    var after = box.querySelector('.article-hero-layout') || box.querySelector('.description-section');
    if (after && after.parentNode) after.parentNode.insertBefore(sec, after.nextSibling); else box.appendChild(sec);
  }
  // Кнопка «наверх»
  var topBtn = null;
  function topButton() {
    if (!topBtn) {
      topBtn = document.createElement('button'); topBtn.type = 'button'; topBtn.className = 'wk-totop'; topBtn.setAttribute('aria-label', 'Наверх'); topBtn.textContent = '↑';
      topBtn.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
      document.body.appendChild(topBtn);
    }
    topBtn.classList.toggle('show', !!curArt() && window.scrollY > 900);
  }
  var topFrame1122 = null;
  window.addEventListener('scroll', function () { if (!topBtn || topFrame1122 !== null) return; topFrame1122 = requestAnimationFrame(function(){topFrame1122=null;topButton();}); }, { passive: true });

  function articles() {
    var cur = curArt();
    Object.keys(BOX).forEach(function (t) {
      var box = document.getElementById(BOX[t]); if (!box || box.offsetParent === null) return;
      box.classList.add('wk-art', 'wk-art-' + t);
      if (!cur || cur.type !== t) return;
      if (t === 'fruit') fruitOwner(box, cur.id);
      if (t === 'story') storyDedupe(box);
      toc(box);
    });
    topButton();
  }


  /* =========================================================
     5. Спокойный режим для эффектов на таймерах (деление, выстрел, молния, движение)
     ========================================================= */
  var LIST_SEL = '#characterList, #fruitsList, #usefulList, #storyList, #rewardsList, .wk-sc';
  window.__wkFxGate = function (n) {
    if (!document.documentElement.classList.contains('wk-calm')) return true;
    var host = n && n.closest && n.closest('.character-item');
    if (!host || !host.closest(LIST_SEL)) return true; // статья, редактор, просмотр фото — всегда
    return host.classList.contains('wk-live');
  };
  // Карточка ожила — её таймерные эффекты срабатывают сразу, а не через несколько секунд
  new MutationObserver(function (ms) {
    ms.forEach(function (m) {
      var el = m.target; if (!el.classList || !el.classList.contains('wk-live')) return;
      $$('.wk-cs > span', el).forEach(function (sp) { sp.__v5Next = 0; sp.__bNext = 0; sp.__mvSig = ''; });
    });
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['class'], subtree: true });

  /* =========================================================
     6. Кадр фото для нестандартных карточек: превью в редакторе + свой кадр для витрины
     ========================================================= */
  function cropOf(rec) { var r = rec && (rec.__wikiRaw || rec) || {}; return { x: Math.max(0, Math.min(100, Number(r.person_image_position_x) || 50)), y: Math.max(0, Math.min(100, Number(r.person_image_position) || 50)), z: Math.max(100, Math.min(250, Number(r.person_image_zoom) || 100)) }; }
  // Свежая запись (после быстрого сохранения __wikiRaw может быть устаревшим).
  function fresh(rec) { var r = null; try { if (rec && rec.id && window.__wikiRawRecord) r = window.__wikiRawRecord('character', rec.id); } catch (e) {} r = r || (rec && (rec.__wikiRaw || rec)) || {}; try { var ap = window.__wikiLatestArcPhoto && window.__wikiLatestArcPhoto(r); if (ap) { r = Object.assign({}, r, { person_link: ap.u, person_image_position: ap.y, person_image_position_x: ap.x, person_image_zoom: ap.z }); if (ap.fx) r.card_fx = ap.fx; if (ap.amb) r.card_shine = ap.amb; if (ap.cs) r.card_style = ap.cs; r.hero_crop = ap.hc || ''; r.hero_crop_x = ''; } } catch (e) {} return r; }
  function parseCrop(v) { var m = String(v || '').split(','); if (m.length < 3 || m[0] === '') return null; return { x: +m[0], y: +m[1], z: +m[2] }; }
  // Какое фото сейчас видит читатель: первое или второе (после таймскипа).
  function altActive(rec) { try { var a = window.__wikiCharacterAltPhoto ? window.__wikiCharacterAltPhoto(rec) : null; return !!(a && a.active); } catch (e) { return false; } }
  function heroOf(rec, second) { var r = fresh(rec); return parseCrop(second ? r.hero2_crop : r.hero_crop); }
  function styleImg(img, c) { img.style.setProperty('object-position', c.x + '% ' + c.y + '%', 'important'); img.style.setProperty('transform', 'scale(' + (c.z / 100) + ')', 'important'); img.style.setProperty('transform-origin', c.x + '% ' + c.y + '%', 'important'); }
  // Кадр в витрине и на полках считаем по свежей записи: карточки витрины кешируются
  // и могли быть отрисованы со старым кадром или старым фото.
  function baseOf(r, second) { var pre = second ? 'person2_' : 'person_'; var n = function (k, d, a, b) { var v = Number(r[pre + k]); return r[pre + k] === '' || r[pre + k] == null || !isFinite(v) ? d : Math.max(a, Math.min(b, v)); }; return { x: n('image_position_x', 50, 0, 100), y: n('image_position', 50, 0, 100), z: n('image_zoom', 100, 100, 250) }; }
  function heroOne(el) {
    {
      var m = (el.getAttribute('onclick') || '').match(/openCharacterArticle\('([^']+)'/); if (!m) return;
      var rec = byId(arr('characters'), m[1]), img = el.querySelector('img.character-grid-image'); if (!rec || !img) return;
      if (img.__wkPeUntil && Date.now() < img.__wkPeUntil) return;
      var r = fresh(rec), src = img.getAttribute('src') || '';
      var second = altActive(rec) && !!String(r.person2_link || '').trim();
      var want = String(second ? r.person2_link : r.person_link || '').trim();
      if (want && /^(https?:\/\/|data:image\/)/i.test(want) && src !== want && src !== window.__wkThumbOf(want)) img.setAttribute('src', want);
      var isHero = !!el.closest('.wk-hero-card');
      var c = (isHero && heroOf(rec, second)) || (!isHero && typeof window.__wkHzCrop === 'function' && window.__wkHzCrop('character', r, second, el)) || baseOf(r, second);
      var key = c.x + '% ' + c.y + '%|' + c.z;
      if (img.__wkHero !== key || img.style.getPropertyValue('object-position') !== c.x + '% ' + c.y + '%') { img.__wkHero = key; styleImg(img, c); }
      // Если другой код перепишет кадр (например, после загрузки фото) — вернуть правильный.
      if (!img.__wkHeroObs) { img.__wkHeroObs = new MutationObserver(function () { if (img.__wkHeroBusy) return; img.__wkHeroBusy = true; try { img.__wkHero = ''; heroOne(el); } finally { setTimeout(function () { img.__wkHeroBusy = false; }, 0); } }); img.__wkHeroObs.observe(img, { attributes: true, attributeFilter: ['style', 'src'] }); }
    }
  }
  function heroCropsRun() { $$('.wk-sc .character-item, .wk-hero-card .character-item, #characterList .character-item').forEach(function (el) { var im = el.querySelector('img.character-grid-image'); if (im && im.__wkHero && el.getClientRects().length === 0) return; heroOne(el); }); }
  // Полный пересчёт всех карточек дорогой: не чаще раза в 1,5 с (force — сразу).
  var hcLast = 0, hcT = 0;
  function heroCrops(force) {
    var now = Date.now();
    if (force === true || now - hcLast >= 800) { clearTimeout(hcT); hcT = 0; hcLast = now; heroCropsRun(); return; }
    if (!hcT) hcT = setTimeout(function () { hcT = 0; hcLast = Date.now(); heroCropsRun(); }, 800 - (now - hcLast));
  }
  window.__wkHeroCrops = function (f) { heroCrops(f === undefined ? true : f); };
  // После сохранения в редакторе витрина сразу берёт новый кадр
  document.addEventListener('click', function (e) { if (e.target && e.target.closest && e.target.closest('#wikiEditorOverlay')) setTimeout(function () { heroCrops(true); }, 400); }, true);
  var SIZES = [['hero', 'Витрина', 'большая карточка · ПК и телефон'], ['shelf', 'Полка', ''], ['s', 'S', ''], ['m', 'M', 'как в каталоге'], ['l', 'L', '']];
  function cropPreviews() {
    var ed = document.querySelector('#wikiEditorForm .wiki-character-crop-editor[data-crop-type="character"]'); if (!ed) return;
    var form = document.getElementById('wikiEditorForm');
    var idEl = form.querySelector('[data-field="id"]');
    var id = idEl ? String(idEl.value || '').trim() : '', rec = id ? byId(arr('characters'), id) : null;
    var box = ed.parentNode.querySelector(':scope > .wk-crop-sizes');
    if (!box) {
      box = document.createElement('div'); box.className = 'wk-crop-sizes';
      box.innerHTML = '<div class="wk-cs-head"><b>Кадр в разных карточках</b><small>Витрину можно кадрировать отдельно: тяни фото в ней, колесо — масштаб.</small><em class="wk-cs-alt" hidden></em></div><div class="wk-cs-row">' +
        SIZES.map(function (s) { return '<figure class="wk-csz is-' + s[0] + '" data-sz="' + s[0] + '"><div class="wk-csz-frame"><img alt=""></div><figcaption>' + s[1] + (s[2] ? '<small>' + s[2] + '</small>' : '') + (s[0] === 'hero' ? '<button type="button" class="wk-csz-reset" data-hero-reset title="Как в обычной карточке">⟲ как обычно</button>' : '') + '</figcaption></figure>'; }).join('') + '</div>';
      ed.after(box);
      wireHero(box);
    }
    var get = function (k, d) { var el = form.querySelector('[data-field="' + k + '"]'); var v = el ? Number(el.value) : NaN; return isFinite(v) && el.value !== '' ? v : d; };
    var str = function (k) { var el = form.querySelector('[data-field="' + k + '"]'); return el ? String(el.value || '').trim() : ''; };
    // Если читателю уже показывается второе фото — превью показывают именно его.
    var second = !!(rec && altActive(rec) && /^(https?:\/\/|data:image\/)/i.test(str('person2_link')));
    var pre = second ? 'person2_' : 'person_';
    var u = str(pre + 'link');
    var base = { x: get(pre + 'image_position_x', 50), y: get(pre + 'image_position', 50), z: Math.max(100, get(pre + 'image_zoom', 100)) };
    if ((box.__id && box.__id !== id) || box.__second !== second) box.__hero = null;
    var hero = box.__hero || (rec && heroOf(rec, second)) || null;
    box.__id = id; box.__base = base; box.__second = second;
    var note = box.querySelector('.wk-cs-alt');
    if (note) { note.hidden = !second; note.textContent = second ? 'Сейчас на сайте показывается второе фото (после таймскипа) — превью и кадр витрины относятся к нему.' : ''; }
    $$('.wk-csz', box).forEach(function (f) {
      var img = f.querySelector('.wk-csz-frame > img') || f.querySelector('img');
      if (u && img.getAttribute('src') !== u) img.setAttribute('src', u);
      if (!u) img.removeAttribute('src');
      var c = f.getAttribute('data-sz') === 'hero' && hero ? hero : base;
      styleImg(img, c);
    });
    box.classList.toggle('has-hero', !!hero);
  }
  function wireHero(box) {
    var fr = box.querySelector('.is-hero .wk-csz-frame'), drag = null, saveT = 0;
    function field() { return box.__second ? 'hero2_crop' : 'hero_crop'; }
    function cur() { return box.__hero || { x: box.__base.x, y: box.__base.y, z: box.__base.z }; }
    function commit() {
      clearTimeout(saveT);
      saveT = setTimeout(function () {
        if (!box.__id) return;
        var h = box.__hero, v = h ? [Math.round(h.x), Math.round(h.y), Math.round(h.z)].join(',') : '', ch = {}; ch[field()] = v;
        try { window.__wikiQuickSave('character', box.__id, ch); } catch (e) { console.warn(e); }
        setTimeout(function () { heroCrops(true); }, 50);
      }, 400);
    }
    fr.addEventListener('pointerdown', function (e) { var c = cur(); drag = { x: e.clientX, y: e.clientY, c: { x: c.x, y: c.y, z: c.z } }; fr.setPointerCapture(e.pointerId); e.preventDefault(); });
    fr.addEventListener('pointermove', function (e) {
      if (!drag) return; var r = fr.getBoundingClientRect();
      var k = 100 / (drag.c.z / 100 - 1 || 1);
      var dx = (e.clientX - drag.x) / r.width * (drag.c.z > 100 ? k : 100), dy = (e.clientY - drag.y) / r.height * (drag.c.z > 100 ? k : 100);
      box.__hero = { x: Math.max(0, Math.min(100, drag.c.x - dx)), y: Math.max(0, Math.min(100, drag.c.y - dy)), z: drag.c.z };
      cropPreviews();
    });
    fr.addEventListener('pointerup', function () { if (drag) { drag = null; commit(); } });
    fr.addEventListener('pointercancel', function () { if (drag) { drag = null; commit(); } });
    fr.addEventListener('wheel', function (e) { e.preventDefault(); var c = cur(); box.__hero = { x: c.x, y: c.y, z: Math.max(100, Math.min(250, c.z + (e.deltaY < 0 ? 10 : -10))) }; cropPreviews(); commit(); }, { passive: false });
    box.querySelector('[data-hero-reset]').addEventListener('click', function (e) { e.preventDefault(); box.__hero = null; cropPreviews(); clearTimeout(saveT); var ch = {}; ch[field()] = ''; if (box.__id) try { window.__wikiQuickSave('character', box.__id, ch); } catch (er) {} setTimeout(heroCrops, 50); });
  }
  document.addEventListener('input', function (e) { if (e.target && e.target.closest && e.target.closest('#wikiEditorForm')) setTimeout(cropPreviews, 0); });
  document.addEventListener('pointerup', function (e) { if (e.target && e.target.closest && e.target.closest('.wiki-character-crop-preview, .wk-crop-tools')) setTimeout(cropPreviews, 30); });
  document.addEventListener('wheel', function (e) { if (e.target && e.target.closest && e.target.closest('.wiki-character-crop-preview')) setTimeout(cropPreviews, 30); }, { passive: true });
  document.addEventListener('click', function (e) { if (e.target && e.target.closest && e.target.closest('.wk-crop-tools')) setTimeout(cropPreviews, 30); });
  var cpPend = 0;
  /* v1925: текстовые изменения и перерисовка кнопки аккаунта картинок не добавляют — проход не нужен */
  function cpRel1925(ms) {
    for (var i = 0; i < ms.length; i++) {
      var m = ms[i], t = m.target;
      if (t && t.closest && t.closest('#wkMe')) continue;
      var n = m.addedNodes, k;
      for (k = 0; k < n.length; k++) if (n[k].nodeType === 1) return true;
      n = m.removedNodes; for (k = 0; k < n.length; k++) if (n[k].nodeType === 1) return true;
    }
    return false;
  }
  new MutationObserver(function (ms) { if (cpPend || !cpRel1925(ms)) return; cpPend = requestAnimationFrame(function () { cpPend = 0; try { cropPreviews(); heroCrops(); } catch (e) {} }); }).observe(document.documentElement, { childList: true, subtree: true });
  /* ---------- Обход ---------- */
  var pend = 0;
  function run() { pend = 0; try { fruitChips(); usefulChips(); rewardStats(); sagaProgress(); articles(); } catch (e) { console.warn('v7:', e); } }
  function schedule() { if (!pend) pend = requestAnimationFrame(run); }
  function boot() {
    ['fruitsList', 'usefulList', 'rewardsList', 'storyList', 'characterArticleContent', 'storyArticleContent', 'fruitArticleContent', 'usefulArticleContent'].forEach(function watch(id) {
      var el = document.getElementById(id); if (!el) { setTimeout(function () { watch(id); }, 600); return; }
      new MutationObserver(function (ms) {
        for (var i = 0; i < ms.length; i++) { var tg = ms[i].target; if (tg.closest && (tg.closest('.wk-toc') || tg.closest('.wk-owner') || tg.closest('.wk-saga-bar'))) continue; schedule(); return; }
      }).observe(el, { childList: true, subtree: true });
    });
    ['wiki:spoiler-progress-restored', 'wiki:cloud-ready'].forEach(function (ev) { window.addEventListener(ev, schedule); });
    document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('.main-tab, [data-mobile-tab], .pagination, [data-useful-type], .stat-button')) setTimeout(schedule, 80); });
    document.addEventListener('change', function (e) { if (e.target && e.target.id === 'fruitTypeFilter') setTimeout(schedule, 50); });
    schedule();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
