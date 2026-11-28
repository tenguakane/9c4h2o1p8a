/* wk-static-js v1121: wiki-medal-fx */

(function () {
  'use strict';
  var KEY = 'onePieceWikiMedalArtV1', STORAGE_KEY = 'onePieceWikiLocalContentV1';
  var LIST = [
    { v: 'shine', n: 'Блик по металлу', d: 'светлая полоса бежит по медали (по её форме)' },
    { v: 'holo', n: 'Голографическая', d: 'радужная фольга только на металле' },
    { v: 'coin', n: 'Толщина монеты', d: 'при наклоне видно ребро' },
    { v: 'aura', n: 'Ореол', d: 'мягкое свечение вокруг контура' },
    { v: 'pearl', n: 'Перламутр', d: 'оттенок переливается при наклоне' },
    { v: 'rays', n: 'Лучи', d: 'вращающиеся лучи позади' },
    { v: 'spark', n: 'Искры', d: 'мерцающие звёздочки по краям' }
  ];
  function readMap() { try { var v = JSON.parse(localStorage.getItem(KEY) || '{}'); return v && typeof v === 'object' ? v : {}; } catch (e) { return {}; } }
  function writeMap(map) {
    /* v606: _rmC здесь не объявлена — присваивание падало (strict) и сохранение картинки не срабатывало */
    try { localStorage.setItem(KEY, JSON.stringify(map)); } catch (e) {}
    try { var raw = localStorage.getItem(STORAGE_KEY); if (raw) { var d = JSON.parse(raw); d.medalArt = map; d.updatedAt = new Date().toISOString(); localStorage.setItem(STORAGE_KEY, JSON.stringify(d)); } } catch (e) {}
  }
  function fxFor(key) { var m = readMap(); var own = m['fx:' + key]; if (own != null) return String(own); return String(m['fx:*'] || ''); }
  function hasOwn(key) { var m = readMap(); return m['fx:' + key] != null || m['tfx:' + key] != null; }
  function tfxFor(key) { var m = readMap(); var v = m['tfx:' + key]; if (v == null || v === '') v = m['tfx:*'] || ''; return v === 'none' ? '' : String(v); }
  function setFx(key, list) { var m = readMap(); if (list === null) delete m['fx:' + key]; else m['fx:' + key] = list.join(' '); writeMap(m); }

  /* ---------- Наложение на медаль ---------- */
  function filterFor(set, base) {
    var f = [];
    if (base && base !== 'none') f.push(base);
    if (set.indexOf('pearl') >= 0) f.push('hue-rotate(calc(var(--ry-n, 0) * 40deg + var(--rx-n, 0) * 25deg)) saturate(1.25)');
    if (set.indexOf('coin') >= 0) f.push('drop-shadow(calc(var(--ry-n, 0) * -2px) calc(var(--rx-n, 0) * 2px) 0 rgba(70,50,15,.95))', 'drop-shadow(calc(var(--ry-n, 0) * -2px) calc(var(--rx-n, 0) * 2px) 0 rgba(40,28,8,.95))');
    if (set.indexOf('aura') >= 0) f.push('drop-shadow(0 0 6px rgba(255,226,150,.85))', 'drop-shadow(0 0 14px rgba(255,200,90,.45))');
    return f.join(' ');
  }
  function placeMask(holder, img, span) {
    // Раскладка без учёта transform: во время анимации открытия/наклона getBoundingClientRect даёт уменьшенный и сдвинутый размер.
    if (img.offsetWidth) {
      var x = 0, y = 0, e = img;
      while (e && e !== holder) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; }
      if (e === holder) { span.style.left = x + 'px'; span.style.top = y + 'px'; span.style.width = img.offsetWidth + 'px'; span.style.height = img.offsetHeight + 'px'; return; }
    }
    var hr = holder.getBoundingClientRect(), ir = img.getBoundingClientRect();
    if (!ir.width) return;
    span.style.left = (ir.left - hr.left) + 'px'; span.style.top = (ir.top - hr.top) + 'px';
    span.style.width = ir.width + 'px'; span.style.height = ir.height + 'px';
  }
  var ro = window.ResizeObserver ? new ResizeObserver(function (ents) {
    ents.forEach(function (en) { var im = en.target, h = im.closest('[data-mfx]'); if (!h) return; h.querySelectorAll(':scope > .wk-mfx-mask').forEach(function (m) { placeMask(h, im, m); }); });
  }) : null;
  var medalObserved1121 = new Set();
  function medalRelease1121(img) { if (!img || !medalObserved1121.delete(img)) return; if (ro) ro.unobserve(img); img.__wkRO = 0; }
  function medalPrune1121() { medalObserved1121.forEach(function(img) { if (!img.isConnected || !img.closest('[data-mfx]')) medalRelease1121(img); }); }
  function hashDelay(k) { var x = 0; String(k || '').split('').forEach(function (c) { x = (x * 31 + c.charCodeAt(0)) >>> 0; }); return (x % 7000) / 1000; }
  function decorate(holder, img, key) {
    var fx = fxFor(key).split(/\s+/).filter(Boolean);
    var sig = fx.join(' ') + '|' + (img.currentSrc || img.src);
    if (holder.__wkMfx === sig) { if (ro && fx.length && !medalObserved1121.has(img)) { medalObserved1121.add(img); img.__wkRO = 1; ro.observe(img); } holder.querySelectorAll(':scope > .wk-mfx-mask').forEach(function (m) { placeMask(holder, img, m); }); return; }
    holder.__wkMfx = sig;
    if (img.__wkBaseFilter === undefined) { img.style.removeProperty('filter'); img.__wkBaseFilter = getComputedStyle(img).filter; }
    if (!fx.length) {
      medalRelease1121(img);
      holder.removeAttribute('data-mfx'); img.style.removeProperty('filter');
      holder.querySelectorAll(':scope > .wk-mfx-mask, :scope > .wk-mfx-rays, :scope > .wk-mfx-spark').forEach(function (n) { n.remove(); });
      return;
    }
    holder.setAttribute('data-mfx', fx.join(' '));
    holder.style.setProperty('--mfx-delay', hashDelay(key).toFixed(2) + 's');
    if (ro && !medalObserved1121.has(img)) { medalObserved1121.add(img); img.__wkRO = 1; ro.observe(img); }
    if (!img.complete) img.addEventListener('load', function () { holder.__wkMfx = ''; schedule(); }, { once: true });
    var f = filterFor(fx, img.__wkBaseFilter);
    if (f) img.style.setProperty('filter', f, 'important'); else img.style.removeProperty('filter');
    function ensure(cls) { var n = holder.querySelector(':scope > .' + cls.split(' ').join('.')); if (!n) { n = document.createElement('span'); n.className = cls; n.setAttribute('aria-hidden', 'true'); holder.appendChild(n); } return n; }
    var src = img.currentSrc || img.src || '';
    ['shine', 'holo'].forEach(function (k) {
      var m = ensure('wk-mfx-mask ' + k);
      var u = 'url("' + src.replace(/"/g, '%22') + '")';
      m.style.webkitMaskImage = u; m.style.maskImage = u;
      placeMask(holder, img, m);
    });
    ensure('wk-mfx-rays'); ensure('wk-mfx-spark a'); ensure('wk-mfx-spark b');
    try { var c = getComputedStyle(holder).getPropertyValue('--achievement-color').trim(); if (c) holder.style.setProperty('--mfx-c', c); } catch (e) {}
  }
  var lastMedal = { key: '', src: '', t: 0 };
  document.addEventListener('click', function (e) { var m = e.target && e.target.closest && e.target.closest('.achievement-medal[data-medal-art-key]'); if (m) { var im = m.querySelector('img'); lastMedal = { key: m.getAttribute('data-medal-art-key'), src: im ? (im.currentSrc || im.src) : '', t: Date.now() }; } }, true);
  function keyBySrc(src) {
    if (lastMedal.key && lastMedal.src === src) return lastMedal.key; try { var m = window.__wikiAchievementMedalArt || {}; return Object.keys(m).find(function (k) { return k.indexOf('fx:') !== 0 && m[k] === src; }) || ''; } catch (e) { return ''; } }
  function run() {
    pend = 0;
    document.querySelectorAll('#achievementSections .achievement-card').forEach(function (card) {
      var h = card.querySelector('.achievement-medal[data-medal-art-key]'), t = card.querySelector('.achievement-title'); if (!t) return;
      var v = h && card.classList.contains('is-earned') ? tfxFor(h.getAttribute('data-medal-art-key')) : '';
      if (v) { if (t.getAttribute('data-tfx') !== v) t.setAttribute('data-tfx', v); } else if (t.hasAttribute('data-tfx')) t.removeAttribute('data-tfx');
    });
    document.querySelectorAll('#achievementSections .achievement-card.is-earned .achievement-medal[data-medal-art-key]').forEach(function (holder) {
      var img = holder.querySelector('img'); if (!img) return;
      decorate(holder, img, holder.getAttribute('data-medal-art-key'));
    });
    // Неполученные — без эффектов.
    document.querySelectorAll('#achievementSections .achievement-card:not(.is-earned) .achievement-medal[data-mfx]').forEach(function (holder) { var img = holder.querySelector('img'); holder.__wkMfx = ''; if (img) { img.style.removeProperty('filter'); } holder.removeAttribute('data-mfx'); });
    // Открытая в просмотрщике медаль.
    var w = document.querySelector('#imageViewer .wk-tilt.is-medal'), vi = document.getElementById('imageViewerImage');
    if (w && vi && document.getElementById('imageViewer').classList.contains('active')) { var k = keyBySrc(vi.getAttribute('src')); if (k) decorate(w, vi, k); }
    else if (w && w.hasAttribute('data-mfx') && vi) { w.__wkMfx = ''; decorate(w, vi, '__none__'); medalRelease1121(vi); }
    medalPrune1121();
  }
  var pend = 0, runAt = 0;
  function schedule() { if (pend) return; var g = Date.now() - runAt; var go = function () { runAt = Date.now(); run(); }; pend = g >= 500 ? requestAnimationFrame(go) : setTimeout(go, 500 - g); }
  new MutationObserver(function (muts) {
    if (muts.some(function(m){return m.removedNodes.length;})) medalPrune1121();
    for (var i = 0; i < muts.length; i++) { var t = muts[i].target; if (t && t.classList && /wk-mfx/.test(t.className)) continue; schedule(); return; }
  }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['src'] });
  document.addEventListener('wiki:custom-achievements-updated', function () { document.querySelectorAll('[data-mfx]').forEach(function (h) { h.__wkMfx = ''; }); schedule(); });
  var iv = document.getElementById('imageViewer'); if (iv) new MutationObserver(schedule).observe(iv, { attributes: true, attributeFilter: ['class'] });
  window.addEventListener('resize', function () { document.querySelectorAll('[data-mfx]').forEach(function (h) { h.__wkMfx = ''; }); schedule(); });
  setTimeout(schedule, 800);

  /* ---------- Редактор: вкладка «Достижения» ---------- */
  function popover(anchor, key, title) {
    var old = document.querySelector('.wk-mfx-pop'); if (old) { var same = old.parentNode === anchor; old.remove(); if (same) return; }
    var cur = (key === '*' ? String(readMap()['fx:*'] || '') : fxFor(key)).split(/\s+/).filter(Boolean);
    var pop = document.createElement('div'); pop.className = 'wk-mfx-pop';
    var TL = window.__wikiTextFxList || [], m0 = readMap(), tcur = String(m0['tfx:' + key] || '');
    var tsel = '<label class="wk-mfx-tfx"><span>🔤 Эффект заголовка</span><select data-tfx-sel>' + (key === '*' ? '' : '<option value="">Как у всех' + (m0['tfx:*'] ? ' — ' + ((TL.find(function (x) { return x.v === m0['tfx:*']; }) || {}).n || '') : '') + '</option>') + TL.map(function (x) { return '<option value="' + x.v + '"' + (tcur === x.v || (!tcur && key === '*' && x.v === 'none') ? ' selected' : '') + '>' + x.n + '</option>'; }).join('') + '</select></label>';
    pop.innerHTML = '<b>' + (title || 'Эффекты медали') + '</b>' + LIST.map(function (x) { return '<label><input type="checkbox" value="' + x.v + '"' + (cur.indexOf(x.v) >= 0 ? ' checked' : '') + '><span>' + x.n + '<small>' + x.d + '</small></span></label>'; }).join('') + tsel +
      '<div class="row"><button type="button" class="primary" data-a="save">Сохранить</button>' + (key !== '*' && hasOwn(key) ? '<button type="button" data-a="reset" title="Взять эффекты «для всех медалей»">↩ Как у всех</button>' : '') + '<button type="button" data-a="close">Отмена</button></div>';
    anchor.appendChild(pop);
    pop.addEventListener('click', function (e) {
      e.stopPropagation();
      var b = e.target.closest('[data-a]'); if (!b) return;
      var a = b.getAttribute('data-a');
      if (a === 'save') { var list = [].slice.call(pop.querySelectorAll('input:checked')).map(function (i) { return i.value; }); if (key === '*') { var m = readMap(); m['fx:*'] = list.join(' '); writeMap(m); } else setFx(key, list);
        var ts = pop.querySelector('[data-tfx-sel]'), tv = ts ? ts.value : ''; var m2 = readMap(); if (key === '*' && tv === 'none') tv = ''; if (tv) m2['tfx:' + key] = tv; else delete m2['tfx:' + key]; writeMap(m2); }
      if (a === 'reset') { setFx(key, null); var m3 = readMap(); delete m3['tfx:' + key]; writeMap(m3); }
      pop.remove(); markEditor(true); document.querySelectorAll('[data-mfx], .achievement-medal').forEach(function (h) { h.__wkMfx = ''; }); schedule();
    });
  }
  function names(list) { return list.split(/\s+/).filter(Boolean).map(function (v) { return (LIST.find(function (x) { return x.v === v; }) || {}).n || v; }).join(', ') || 'без эффектов'; }
  function markEditor(force) {
    var root = document.getElementById('wikiEditorAchievements'); if (!root) return;
    root.querySelectorAll('.wiki-editor-wanted-item[data-medal-art-key]').forEach(function (it) {
      var key = it.getAttribute('data-medal-art-key');
      if (!it.querySelector('.wk-mfx-btn')) {
        var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'wk-mfx-btn'; btn.textContent = '✨'; btn.title = 'Эффекты медали';
        btn.addEventListener('click', function (e) { e.stopPropagation(); popover(it, key, 'Эффекты: ' + ((it.querySelector('strong') || {}).textContent || 'медаль')); });
        it.appendChild(btn);
      }
      it.classList.toggle('has-mfx', hasOwn(key));
      var b = it.querySelector('.wk-mfx-btn'); if (b) { var tn = tfxFor(key); b.title = 'Эффекты медали: ' + names(fxFor(key)) + (tn ? ' · заголовок: ' + ((window.__wikiTextFxList || []).find(function (x) { return x.v === tn; }) || {}).n : '') + (hasOwn(key) ? '' : ' (как у всех)'); }
    });
    // Общая настройка — над первым списком медалей.
    var first = root.querySelector('.wiki-editor-wanted-presets');
    if (first && !root.querySelector('.wk-mfx-default')) {
      var box = document.createElement('div'); box.className = 'wk-mfx-default';
      first.parentNode.insertBefore(box, first);
    }
    var d = root.querySelector('.wk-mfx-default');
    if (d) {
      var dt = tfxFor('*'), dtn = dt ? ((window.__wikiTextFxList || []).find(function (x) { return x.v === dt; }) || {}).n : 'обычный';
      d.innerHTML = '<span>✨ Эффекты для всех полученных медалей: <b>' + names(String(readMap()['fx:*'] || '')) + '</b>, заголовок — <b>' + dtn + '</b>. У отдельной медали можно поставить свои — кнопка ✨ на ней.</span><button type="button" class="wiki-editor-btn">Выбрать</button>';
      d.querySelector('button').addEventListener('click', function (e) { e.stopPropagation(); popover(d, '*', 'Эффекты для всех медалей'); });
    }
  }
  var pend2 = 0;
  new MutationObserver(function () { if (!pend2) pend2 = requestAnimationFrame(function () { pend2 = 0; var r = document.getElementById('wikiEditorAchievements'); if (r && r.querySelector('.wiki-editor-wanted-item:not(:has(.wk-mfx-btn))')) markEditor(); }); }).observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener('click', function (e) { var p = document.querySelector('.wk-mfx-pop'); if (p && !p.contains(e.target) && !e.target.closest('.wk-mfx-btn, .wk-mfx-default button')) p.remove(); });
})();
