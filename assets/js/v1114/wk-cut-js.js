/* wk-static-js v1114: wk-cut-js */

/* ===================================================================
   Обновление v10 (02.11.2026 · 67): «вырезанный персонаж».
   Если на карточку поставить PNG с прозрачным фоном и включить режим,
   картинка поднимается над слоями эффектов: блеск, частицы и новый
   текстурный фон видны только сквозь прозрачные места, сам персонаж — чистый.
   Поле записи: card_cut ('' — выкл., 'plain' — только эффекты, иначе ключ фона).
   =================================================================== */
(function () {
  'use strict'; var esc = __wkU.esc; var raw = __wkU.rawById;
  var TEX = [
    ['', 'Выключено', ''],
    ['plain', 'Только эффекты', 'Фон обычный, эффекты карточки — за персонажем'],
    ['plaster', 'Штукатурка', 'Рельефная штукатурка с мелкими завитками'],
    ['engraved', 'Гравировка', 'Штукатурка с тонкими процарапанными линиями'],
    ['bark', 'Короед', 'Продольные бороздки'],
    ['concrete', 'Бетон', 'Мелкое зерно и поры'],
    ['crumple', 'Мятая бумага', 'Крупные заломы'],
    ['scratch', 'Потёртости', 'Зерно и случайные царапины'],
    ['grunge', 'Гранж', 'Пятна и потёртости'],
    ['brushed', 'Шлифованный металл', 'Тонкие горизонтальные штрихи'],
    ['hammered', 'Чеканка', 'Вмятины кованого металла'],
    ['leather', 'Кожа', 'Зернистая фактура кожи'],
    ['sand', 'Песок', 'Очень мелкое зерно'],
    ['marble', 'Мрамор', 'Прожилки камня'],
    ['wood', 'Дерево', 'Волокна древесины'],
    ['canvas', 'Холст', 'Переплетение нитей'],
    ['solid', 'Заливка', 'Сплошной цвет или градиент — выбери ниже в «Цвет фона»'],
    ['photo', 'Своя картинка (2 слоя)', 'Задний слой — отдельная картинка, эффекты ложатся на неё']
  ];
  var KEYS = TEX.map(function (t) { return t[0]; });
  window.__wkCutTextures = TEX;
  
  var ARRS = { character: 'characters', fruit: 'fruits', useful: 'usefulArticles', story: 'storyArcs' };
  var cache = null;
  function rec(t, id) {
    if (!cache) { cache = {}; setTimeout(function () { cache = null; }, 0); }
    var k = t + ':' + id; if (!(k in cache)) cache[k] = raw(t, id);
    return cache[k];
  }
  function backOf(r) { var u = String(r && r.card_back || '').trim(); return /^(https?:\/\/|data:image\/)/i.test(u) ? u : ''; }
  function legacy(v) { v = String(v || ''); return v && KEYS.indexOf(v) < 0 ? 'plaster' : v; }
  window.__wkCutLegacy = legacy;
  function cutOf(type, id) { var r = rec(type, id); var v = r ? legacy(r.card_cut) : ''; v = KEYS.indexOf(v) > 0 ? v : ''; if (v === 'photo' && !backOf(r)) v = 'plain'; return v; }
  function cutBack(type, id) { return backOf(rec(type, id)); }
  /* Настройки слоёв: card_back_cfg = {"link":true,"x":50,"y":50,"z":100,"dim":0,"blur":0,"edge":""} */
  var EDGES = ['', 'shadow', 'none', 'glow', 'stroke'];
  function num(v, a, b, d) { v = Number(v); return isFinite(v) ? Math.max(a, Math.min(b, v)) : d; }
  function cfgParse(s) {
    var o = {}; if (s && typeof s === 'object') o = s; else { try { o = JSON.parse(s || '{}') || {}; } catch (e) {} }
    return { link: !(o.link === false || o.link === 0 || o.link === '0'), x: num(o.x, 0, 100, 50), y: num(o.y, 0, 100, 50), z: num(o.z, 50, 400, 100), dim: num(o.dim, 0, 85, 0), blur: num(o.blur, 0, 20, 0), edge: EDGES.indexOf(o.edge) >= 0 ? o.edge : '',
      tint: ['color', 'grad'].indexOf(o.tint) >= 0 ? o.tint : '', c1: hex(o.c1, '#e84a5f'), c2: hex(o.c2, '#3b82f6'), ang: num(o.ang, 0, 360, 135), ts: num(o.ts, 0, 100, 80),
      over: String(o.over || '').split(/[\s,]+/).filter(function (x) { return OVER_KEYS.indexOf(x) >= 0; }).join(' ') };
  }
  var OVER_KEYS = ['fx', 'amb', 'cs'];
  function hex(v, d) { v = String(v || '').trim(); return /^#[0-9a-f]{6}$/i.test(v) ? v.toLowerCase() : d; }
  function tintOf(c) { return c.tint === 'color' ? c.c1 : c.tint === 'grad' ? 'linear-gradient(' + c.ang + 'deg,' + c.c1 + ',' + c.c2 + ')' : ''; }
  window.__wkCutTintOf = tintOf;
  // Чёрно-белые фоны перекрашиваем «умножением», цветные — заменой оттенка.
  var MULT = { speed: 1, panels: 1, wanted: 1 };
  function cutCfg(type, id) { return cfgParse((rec(type, id) || {}).card_back_cfg); }
  window.__wkCutCfgParse = cfgParse;
  window.__wkCutOf = cutOf;
  function identify(el) {
    var oc = el.getAttribute('onclick') || '', m;
    var pn = el.getAttribute('data-wk-pin'); if (pn) { try { var pid = String(JSON.parse(decodeURIComponent(pn)).id || '').split('@')[0].split('#')[0]; if (pid) return { type: 'character', id: pid }; } catch (e) {} }
    if ((m = oc.match(/open(?:Recent|Favorite)Article\('(\w+)',\s*'([^']+)'/))) return { type: m[1], id: m[2] };
    if ((m = oc.match(/openCharacterArticle\('([^']+)'/))) return { type: 'character', id: m[1] };
    if ((m = oc.match(/openFruitArticle\('([^']+)'/))) return { type: 'fruit', id: m[1] };
    if ((m = oc.match(/openUsefulArticle\('([^']+)'/))) return { type: 'useful', id: m[1] };
    if (el.hasAttribute('data-story-arc-id')) return { type: 'story', id: el.getAttribute('data-story-arc-id') };
    var f = el.getAttribute('data-fruit-id'); if (f) { try { f = decodeURIComponent(f); } catch (e) {} return { type: 'fruit', id: f }; }
    var u = el.getAttribute('data-useful-id'); if (u) { try { u = decodeURIComponent(u); } catch (e) {} return { type: 'useful', id: u }; }
    return null;
  }
  function setCut(el, v, back, cfg, opt) {
    opt = opt || {}; cfg = cfg || cfgParse('');
    var bg = el.querySelector(':scope > .wk-cbg');
    var front = opt.front || el.querySelector('.character-grid-image, .article-inline-image');
    el.__wkCut = v ? { v: v, back: back, cfg: cfg } : null;
    if (!v) {
      ['data-wk-cut', 'data-wk-edge', 'data-wk-over'].forEach(function (a) { if (el.hasAttribute(a)) el.removeAttribute(a); });
      if (bg) bg.remove(); var tn0 = el.querySelector(':scope > .wk-ctint'); if (tn0) tn0.remove(); if (front && front.classList.contains('wk-cut-front')) front.classList.remove('wk-cut-front'); return;
    }
    if (el.getAttribute('data-wk-cut') !== v) el.setAttribute('data-wk-cut', v);
    var edge = cfg.edge || (v === 'plain' ? 'none' : 'shadow');
    if (el.getAttribute('data-wk-edge') !== edge) el.setAttribute('data-wk-edge', edge);
    if (front && !front.classList.contains('wk-cut-front')) front.classList.add('wk-cut-front');
    if (cfg.over) { if (el.getAttribute('data-wk-over') !== cfg.over) el.setAttribute('data-wk-over', cfg.over); } else if (el.hasAttribute('data-wk-over')) el.removeAttribute('data-wk-over');
    // Цвет фона: слой-перекраска поверх фона (под эффектами и персонажем)
    var tint = tintOf(cfg), tn = el.querySelector(':scope > .wk-ctint');
    if (tint && v === 'photo') {
      if (!tn) { tn = document.createElement('span'); tn.className = 'wk-ctint'; tn.setAttribute('aria-hidden', 'true'); }
      var tst = 'background:' + tint + ';opacity:' + (cfg.ts / 100) + ';mix-blend-mode:color';
      if (tn.getAttribute('style') !== tst) tn.setAttribute('style', tst);
    } else if (tn) { tn.remove(); tn = null; }
    if (v === 'plain') { if (bg) bg.remove(); return; }
    if (!bg) { bg = document.createElement('span'); bg.className = 'wk-cbg'; bg.setAttribute('aria-hidden', 'true'); el.insertBefore(bg, el.firstChild); }
    if (bg.getAttribute('data-t') !== v) bg.setAttribute('data-t', v);
    if (tn && tn.previousElementSibling !== bg) bg.after(tn);
    // Затемнение и размытие фона; в просмотрщике фон повторяет масштаб и сдвиг фото.
    var flt = (cfg.dim ? 'brightness(' + (1 - cfg.dim / 100).toFixed(2) + ')' : '') + (cfg.blur ? ' blur(' + cfg.blur + 'px)' : '');
    var bst = flt ? 'filter:' + flt.trim() : '';
    if (cfg.tint) bst += (bst ? ';' : '') + '--ca:' + cfg.c1 + (v !== 'photo' && v !== 'solid' ? ';--tcol:' + tint : '');
    if (v !== 'photo' && v !== 'solid') bst += (bst ? ';' : '') + '--tx:' + (cfg.ts / 100).toFixed(2);
    if (v === 'solid') bst += (bst ? ';' : '') + 'background:' + (tint || 'linear-gradient(160deg,var(--wk-acc,var(--catalog-accent,#d8b45a)),#0b111b)');
    if (opt.viewer && front) { var fcs = getComputedStyle(front); bst += (bst ? ';' : '') + 'transform:' + fcs.transform + ';transform-origin:' + fcs.transformOrigin; }
    if ((bg.getAttribute('style') || '') !== bst) { if (bst) bg.setAttribute('style', bst); else bg.removeAttribute('style'); }
    var bi = bg.querySelector('img');
    if (v !== 'photo' || !back) { if (bi) bi.remove(); return; }
    if (!bi) { bi = document.createElement('img'); bi.alt = ''; bi.decoding = 'async'; bg.appendChild(bi); }
    if (bi.getAttribute('src') !== back) bi.setAttribute('src', back);
    var st;
    if (cfg.link && !opt.viewer && front) {
      // Задний слой кадрируется так же, как передний (позиция, масштаб) — слои совпадают.
      var cs = getComputedStyle(front); st = 'object-fit:' + cs.objectFit + ';object-position:' + cs.objectPosition + ';transform:' + cs.transform + ';transform-origin:' + cs.transformOrigin;
      var x = 0, y = 0, n = front; while (n && n !== el) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
      if (n === el && front.offsetWidth) st += ';left:' + x + 'px;top:' + y + 'px;width:' + front.offsetWidth + 'px;height:' + front.offsetHeight + 'px';
    } else if (cfg.link) st = 'object-fit:cover;object-position:50% 50%';
    else st = 'object-fit:cover;object-position:' + cfg.x + '% ' + cfg.y + '%;transform:scale(' + (cfg.z / 100) + ');transform-origin:' + cfg.x + '% ' + cfg.y + '%';
    if (bi.getAttribute('style') !== st) bi.setAttribute('style', st);
  }
  window.__wkApplyCut = setCut;
  var ARTICLES = { characterArticleContent: 'character', storyArticleContent: 'story', fruitArticleContent: 'fruit', usefulArticleContent: 'useful' };
  function run() {
    pend = 0;
    document.querySelectorAll('.wk-top-thumb[data-wk-who]').forEach(function (el) {
      var w = el.getAttribute('data-wk-who').split(':'), t = w.shift(), id = w.join(':');
      setCut(el, cutOf(t, id), cutBack(t, id), cutCfg(t, id), { front: el.querySelector('img') });
    });
    document.querySelectorAll('.character-item').forEach(function (el) {
      if (el.closest('#wikiEditorOverlay')) return;
      var who = identify(el); setCut(el, who ? cutOf(who.type, who.id) : '', who ? cutBack(who.type, who.id) : '', who ? cutCfg(who.type, who.id) : null);
    });
    Object.keys(ARTICLES).forEach(function (cid) {
      var c = document.getElementById(cid); if (!c) return;
      var w = c.querySelector('.article-inline-image-wrap'); if (!w) return;
      var id = c.getAttribute('data-wk-plus-for');
      setCut(w, id ? cutOf(ARTICLES[cid], id) : '', id ? cutBack(ARTICLES[cid], id) : '', id ? cutCfg(ARTICLES[cid], id) : null);
    });
  }
  var pend = 0;
  function mine(n) { return n && n.classList && (n.classList.contains('wk-cbg') || n.classList.contains('wk-ctint') || n.classList.contains('wk-cut-ed') || n.classList.contains('wk-over-chk')); }
  new MutationObserver(function (ms) {
    for (var i = 0; i < ms.length; i++) {
      var m = ms[i], only = true, j;
      for (j = 0; j < m.addedNodes.length; j++) if (!mine(m.addedNodes[j])) { only = false; break; }
      if (only) for (j = 0; j < m.removedNodes.length; j++) if (!mine(m.removedNodes[j])) { only = false; break; }
      if (only && (m.addedNodes.length || m.removedNodes.length)) continue;
      if (!pend) { var g34 = Date.now() - (window.__wk34 || 0); var go34 = function () { window.__wk34 = Date.now(); try { run(); } catch (e) {} }; pend = g34 >= 500 ? requestAnimationFrame(go34) : setTimeout(go34, 500 - g34); }
      return;
    }
  }).observe(document.documentElement, { childList: true, subtree: true });
  window.__wkCutRefresh = run;
  var rz = 0; window.addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(run, 200); });

  /* ---------- Редактор: выбор режима и фона ---------- */
  function editorWho(form) {
    var id = form.querySelector('[data-field="id"]'); id = id ? String(id.value || '').trim() : '';
    if (!id) return null;
    var t = form.querySelector('[data-field="person_link"]') ? 'character' : null;
    if (!t) ['fruit', 'useful', 'story'].some(function (x) { if (raw(x, id)) { t = x; return true; } return false; });
    return t ? { type: t, id: id } : null;
  }
  function imgOf(form) {
    var v = ['person_link', 'image'].map(function (k) { var el = form.querySelector('[data-field="' + k + '"]'); return el ? String(el.value || '').trim() : ''; }).filter(Boolean)[0] || '';
    return /^(https?:|data:image)/.test(v) ? v : '';
  }
  
  function cropOf(form) {
    var pre = form.querySelector('[data-field="person_link"]') ? 'person_' : '';
    var g = function (k, d) { var el = form.querySelector('[data-field="' + pre + k + '"]'); var v = el ? Number(el.value) : NaN; return el && el.value !== '' && isFinite(v) ? v : d; };
    return { x: g('image_position_x', 50), y: g('image_position', pre ? 50 : 50), z: Math.max(100, g('image_zoom', 100)) };
  }
  function styleFront(img, c) { img.style.objectPosition = c.x + '% ' + c.y + '%'; img.style.transform = 'scale(' + (c.z / 100) + ')'; img.style.transformOrigin = c.x + '% ' + c.y + '%'; }
  var ED = null; // состояние открытой в редакторе записи: { key, type, id, v, back, cfg }
  window.__wkCutEditorState = function () { return ED; };
  var OVER_LIST = [['fx', 'Эффект карточки (блик, фольга, голограмма)', 'card_fx'], ['amb', 'Постоянный эффект и частицы', 'card_shine'], ['cs', 'Свой стиль (рамка, удары, деление…)', 'card_style']];
  function overHas(c, k) { return (' ' + c.over + ' ').indexOf(' ' + k + ' ') >= 0; }
  function overSet(c, k, on) { var a = c.over ? c.over.split(' ') : []; a = a.filter(function (x) { return x !== k; }); if (on) a.push(k); c.over = a.join(' '); }
  var EDGE_OPTS = [['', 'Авто'], ['none', 'Без контура'], ['shadow', 'Тень'], ['glow', 'Свечение'], ['stroke', 'Обводка']];
  function mount() {
    var form = document.getElementById('wikiEditorForm'); if (!form) { ED = null; return; }
    var fx = form.querySelector('[data-field="card_fx"]'); if (!fx) return;
    var who = editorWho(form); if (!who) return;
    var holder = fx.closest('[data-editor-field], .wiki-editor-field') || fx.parentNode;
    var box = holder.parentNode.querySelector(':scope > .wk-cut-ed');
    var key = who.type + ':' + who.id;
    if (box && box.getAttribute('data-for') === key) { syncPv(box, form); previews(); return; }
    if (box) box.remove();
    var rr = raw(who.type, who.id) || {};
    ED = { key: key, type: who.type, id: who.id, v: KEYS.indexOf(legacy(rr.card_cut)) > 0 ? legacy(rr.card_cut) : '', back: backOf(rr), cfg: cfgParse(rr.card_back_cfg) };
    var cur = ED.v, back = ED.back, c = ED.cfg;
    function sl(k, label, min, max, step, unit) { return '<label class="wk-cut-sl" data-sl="' + k + '"><span>' + label + '</span><input type="range" min="' + min + '" max="' + max + '" step="' + step + '" value="' + c[k] + '" data-cfg="' + k + '"><output>' + c[k] + unit + '</output></label>'; }
    box = document.createElement('div'); box.className = 'wk-cut-ed'; box.setAttribute('data-for', key);
    box.innerHTML = '<div class="wk-cut-head"><span class="wk-cut-l">✂️ Вырезанный персонаж (PNG)</span>'
      + '<label class="wk-cut-sw"><input type="checkbox" data-cut-on' + (cur ? ' checked' : '') + '><span>' + (cur ? 'Включено' : 'Выключено') + '</span></label></div>'
      + '<small>Поставь на карточку PNG с прозрачным фоном (вырезать фон можно, например, на remove.bg). Персонаж останется чистым, а эффекты и фон ниже будут видны только сквозь прозрачные места.</small>'
      + '<div class="wk-cut-body"' + (cur ? '' : ' hidden') + '>'
      + '<div class="wk-cut-grid" role="radiogroup">' + TEX.slice(1).map(function (t) {
        return '<button type="button" class="wk-cut-opt' + (t[0] === cur ? ' active' : '') + '" data-cut="' + t[0] + '" aria-pressed="' + (t[0] === cur) + '" title="' + esc(t[2]) + '">'
          + '<span class="wk-cut-sw-pv" data-wk-cut="' + t[0] + '">' + (t[0] === 'plain' ? '<span class="wk-cut-plain">✦</span>' : '<span class="wk-cbg" data-t="' + t[0] + '"></span>') + '<span class="wk-cut-fig"></span></span>'
          + '<b>' + esc(t[1]) + '</b></button>';
      }).join('') + '</div>'
      + '<div class="wk-cut-tune">'
      + '<div class="wk-cut-live-col"><div class="wk-cut-live" title="Тяни — сдвинуть задний слой, колесо — масштаб"><img class="wk-cut-live-front" alt=""></div><small class="wk-cut-live-hint">Тяни картинку — сдвинешь задний слой, колесо или щипок — масштаб</small></div>'
      + '<div class="wk-cut-ctrls">'
      + '<div class="wk-cut-back"' + (cur === 'photo' ? '' : ' hidden') + '><b>Задний слой</b>'
      + '<div class="wk-cut-back-row"><span class="wk-cut-back-pv"' + (back ? ' style="background-image:url(&quot;' + esc(back) + '&quot;)"' : '') + '></span><input type="url" data-cut-back placeholder="Ссылка на картинку заднего слоя" value="' + esc(back.indexOf('data:') === 0 ? '' : back) + '">'
      + '<label class="wk-cut-file">📁 Файл<input type="file" accept="image/*" data-cut-file hidden></label>' + (back ? '<button type="button" data-cut-back-del title="Убрать задний слой">✕</button>' : '') + '</div>'
      + (back.indexOf('data:') === 0 ? '<small class="wk-cut-note">Сейчас стоит загруженный файл.</small>' : '')
      + '<label class="wk-cut-chk"><input type="checkbox" data-cfg="link"' + (c.link ? ' checked' : '') + '> Кадрировать вместе с передним слоем</label>'
      + '<div class="wk-cut-pos"' + (c.link ? ' hidden' : '') + '>' + sl('x', 'По горизонтали', 0, 100, 1, '%') + sl('y', 'По вертикали', 0, 100, 1, '%') + sl('z', 'Масштаб', 50, 400, 5, '%') + '</div></div>'
      + '<b class="wk-cut-sub">Цвет текстуры</b><div class="wk-cut-seg" data-tint-seg>' + [['', 'Цвет статьи'], ['color', 'Свой цвет'], ['grad', 'Градиент']].map(function (o) { return '<button type="button" data-tint="' + o[0] + '" class="' + (o[0] === c.tint ? 'active' : '') + '">' + o[1] + '</button>'; }).join('') + '</div>'
      + '<div class="wk-cut-colors"' + (c.tint ? '' : ' hidden') + '><label class="wk-cut-col"><input type="color" data-col="c1" value="' + c.c1 + '"><span>Цвет 1</span></label><label class="wk-cut-col" data-c2' + (c.tint === 'grad' ? '' : ' hidden') + '><input type="color" data-col="c2" value="' + c.c2 + '"><span>Цвет 2</span></label><span class="wk-cut-grad-pv"></span></div>'
      + '<div class="wk-cut-colsl">' + '<span data-ang' + (c.tint === 'grad' ? '' : ' hidden') + '>' + sl('ang', 'Угол', 0, 360, 5, '°') + '</span>' + sl('ts', 'Рельеф', 0, 100, 1, '%') + '</div>'
      + '<b class="wk-cut-sub">Фон</b>' + sl('dim', 'Затемнение', 0, 85, 1, '%') + sl('blur', 'Размытие', 0, 20, 1, ' px')
      + '<b class="wk-cut-sub">Поверх персонажа</b><small class="wk-cut-hint2">Отмеченные эффекты лягут и на персонажа (например, блик фольги), остальные — только на фон.</small>'
      + '<div class="wk-cut-over">' + OVER_LIST.map(function (o) { return '<label class="wk-cut-chk"><input type="checkbox" data-over="' + o[0] + '"' + (overHas(c, o[0]) ? ' checked' : '') + '> ' + o[1] + '</label>'; }).join('') + '</div>'
      + '<b class="wk-cut-sub">Контур персонажа</b><div class="wk-cut-seg" role="radiogroup">' + EDGE_OPTS.map(function (o) { return '<button type="button" data-edge="' + o[0] + '" class="' + (o[0] === c.edge ? 'active' : '') + '" aria-pressed="' + (o[0] === c.edge) + '">' + o[1] + '</button>'; }).join('') + '</div>'
      + '<button type="button" class="wk-cut-reset" data-cut-reset>Сбросить настройки слоёв</button>'
      + '</div></div></div>';
    holder.parentNode.insertBefore(box, holder);
    syncPv(box, form);
    function refresh() { previews(); setTimeout(run, 30); }
    function save(v) {
      var ok = false; try { ok = window.__wikiQuickSave(who.type, who.id, { card_cut: v }); } catch (er) { console.warn(er); }
      if (!ok) return false;
      cur = ED.v = v;
      box.querySelectorAll('[data-cut]').forEach(function (x) { var on = x.getAttribute('data-cut') === v; x.classList.toggle('active', on); x.setAttribute('aria-pressed', String(on)); });
      var sw = box.querySelector('[data-cut-on]'); sw.checked = !!v; sw.nextElementSibling.textContent = v ? 'Включено' : 'Выключено';
      box.querySelector('.wk-cut-body').hidden = !v;
      box.querySelector('.wk-cut-back').hidden = v !== 'photo';
      syncOverChecks();
      try { if (window.__wkHaptic) window.__wkHaptic(8); } catch (e) {}
      refresh();
      return true;
    }
    var cfgT = 0;
    function saveCfg(now) {
      clearTimeout(cfgT);
      var go = function () { var c2 = ED.cfg, o = {}; if (!c2.link) { o.link = false; o.x = Math.round(c2.x); o.y = Math.round(c2.y); o.z = Math.round(c2.z); } if (c2.dim) o.dim = c2.dim; if (c2.blur) o.blur = c2.blur; if (c2.edge) o.edge = c2.edge; if (c2.tint) { o.tint = c2.tint; o.c1 = c2.c1; o.ts = c2.ts; if (c2.tint === 'grad') { o.c2 = c2.c2; o.ang = c2.ang; } } if (c2.over) o.over = c2.over; var v = Object.keys(o).length ? JSON.stringify(o) : ''; try { window.__wikiQuickSave(who.type, who.id, { card_back_cfg: v }); } catch (er) { console.warn(er); } setTimeout(run, 30); };
      if (now) go(); else cfgT = setTimeout(go, 350);
    }
    function syncCtrls() {
      var c2 = ED.cfg;
      box.querySelectorAll('input[type=range][data-cfg]').forEach(function (r) { var k = r.getAttribute('data-cfg'); r.value = c2[k]; r.nextElementSibling.textContent = Math.round(c2[k]) + unit(k); });
      box.querySelectorAll('[data-tint]').forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-tint') === c2.tint); });
      box.querySelector('.wk-cut-colors').hidden = !c2.tint;
      var grd = box.querySelector('.wk-cut-grid'), acc0 = ''; try { var pv0 = document.querySelector('#wikiEditorForm .wk-fx-preview'); acc0 = pv0 ? getComputedStyle(pv0).getPropertyValue('--wk-acc').trim() : ''; } catch (e) {}
      if (grd) { grd.style.setProperty('--wk-acc', c2.tint ? c2.c1 : (acc0 || '#d8b45a')); if (c2.tint) grd.style.setProperty('--tcol', tintOf(c2)); else grd.style.removeProperty('--tcol'); grd.style.setProperty('--tx', (c2.ts / 100).toFixed(2)); }
      box.querySelector('[data-c2]').hidden = c2.tint !== 'grad'; box.querySelector('[data-ang]').hidden = c2.tint !== 'grad';
      box.querySelectorAll('[data-col]').forEach(function (i) { i.value = c2[i.getAttribute('data-col')]; });
      var gp = box.querySelector('.wk-cut-grad-pv'); if (gp) gp.style.background = tintOf(c2) || 'transparent';
      box.querySelectorAll('[data-over]').forEach(function (i) { i.checked = overHas(c2, i.getAttribute('data-over')); });
      syncOverChecks();
      var lk = box.querySelector('[data-cfg="link"]'); lk.checked = c2.link; box.querySelector('.wk-cut-pos').hidden = c2.link;
      box.querySelectorAll('[data-edge]').forEach(function (b) { var on = b.getAttribute('data-edge') === c2.edge; b.classList.toggle('active', on); b.setAttribute('aria-pressed', String(on)); });
    }
    function unlink() { if (!ED.cfg.link) return; var fc = cropOf(form); ED.cfg.link = false; ED.cfg.x = fc.x; ED.cfg.y = fc.y; ED.cfg.z = fc.z; syncCtrls(); }
    box.addEventListener('input', function (e) {
      var t = e.target; if (!t.matches('input[type=range][data-cfg]')) return;
      var k = t.getAttribute('data-cfg'); ED.cfg[k] = Number(t.value); t.nextElementSibling.textContent = t.value + unit(k);
      if (k === 'ang') syncCtrls();
      previews(); saveCfg();
    });
    box.addEventListener('input', function (e) { var t = e.target; if (!t.matches('[data-col]')) return; ED.cfg[t.getAttribute('data-col')] = t.value; var gp = box.querySelector('.wk-cut-grad-pv'); if (gp) gp.style.background = tintOf(ED.cfg); previews(); saveCfg(); });
    box.addEventListener('change', function (e) { var t = e.target; if (!t.matches('[data-over]')) return; overSet(ED.cfg, t.getAttribute('data-over'), t.checked); syncCtrls(); previews(); saveCfg(true); });
    box.__sync = syncCtrls; box.__save = saveCfg;
    box.addEventListener('change', function (e) {
      var t = e.target;
      if (t.matches('[data-cut-on]')) { if (!save(t.checked ? (cur || 'holo') : '')) t.checked = !t.checked; }
      else if (t.matches('[data-cfg="link"]')) { if (t.checked) ED.cfg.link = true; else unlink(); syncCtrls(); previews(); saveCfg(true); }
      else if (t.matches('[data-cut-back]')) { var u = String(t.value || '').trim(); if (!u || /^(https?:\/\/|data:image\/)/i.test(u)) saveBack(u); else toast('Нужна прямая ссылка на картинку (начинается с https://).'); }
      else if (t.matches('[data-cut-file]') && t.files && t.files[0]) {
        var f = t.files[0];
        if (/gif$/i.test(f.type) && window.__wkGifFile) { window.__wkGifFile(f, saveBack); return; }
        shrink(f, saveBack);
      }
    });
    box.addEventListener('click', function (e) {
      if (e.target.closest('[data-cut-back-del]')) { e.preventDefault(); saveBack(''); return; }
      var tb = e.target.closest('[data-tint]'); if (tb) { e.preventDefault(); ED.cfg.tint = tb.getAttribute('data-tint'); if (ED.cfg.tint && ED.v === 'plain') save('solid'); syncCtrls(); previews(); saveCfg(true); return; }
      var ed = e.target.closest('[data-edge]'); if (ed) { e.preventDefault(); ED.cfg.edge = ed.getAttribute('data-edge'); syncCtrls(); previews(); saveCfg(true); return; }
      if (e.target.closest('[data-cut-reset]')) { e.preventDefault(); ED.cfg = cfgParse(''); syncCtrls(); previews(); saveCfg(true); return; }
      var b = e.target.closest('[data-cut]'); if (!b) return; e.preventDefault(); save(b.getAttribute('data-cut'));
    });
    function saveBack(u) {
      if (u && window.__wkFixGifUrl) { var fx2 = window.__wkFixGifUrl(u); if (fx2 && fx2.url) u = fx2.url; }
      var ok = false; try { ok = window.__wikiQuickSave(who.type, who.id, { card_back: u }); } catch (er) { console.warn(er); }
      if (!ok) return;
      ED.back = u; box.removeAttribute('data-for'); setTimeout(function () { mount(); run(); }, 30);
    }
    // Живое превью: тянуть — сдвиг заднего слоя, колесо/щипок — масштаб
    var live = box.querySelector('.wk-cut-live'), drag = null, ptr = {};
    live.addEventListener('pointerdown', function (e) {
      if (ED.v !== 'photo' || !ED.back) return;
      live.setPointerCapture(e.pointerId); ptr[e.pointerId] = [e.clientX, e.clientY]; unlink();
      var ids = Object.keys(ptr);
      if (ids.length === 2) { var a = ptr[ids[0]], b2 = ptr[ids[1]]; drag = { pinch: Math.hypot(a[0] - b2[0], a[1] - b2[1]), z: ED.cfg.z }; }
      else drag = { x: e.clientX, y: e.clientY, cx: ED.cfg.x, cy: ED.cfg.y };
      e.preventDefault();
    });
    live.addEventListener('pointermove', function (e) {
      if (!drag || !ptr[e.pointerId]) return; ptr[e.pointerId] = [e.clientX, e.clientY];
      if (drag.pinch) { var ids = Object.keys(ptr); if (ids.length < 2) return; var a = ptr[ids[0]], b2 = ptr[ids[1]]; ED.cfg.z = num(drag.z * Math.hypot(a[0] - b2[0], a[1] - b2[1]) / drag.pinch, 50, 400, 100); }
      else {
        var r = live.getBoundingClientRect(), k = ED.cfg.z > 100 ? 100 / (ED.cfg.z / 100 - 1) : 100;
        ED.cfg.x = num(drag.cx - (e.clientX - drag.x) / r.width * Math.min(k, 300), 0, 100, 50);
        ED.cfg.y = num(drag.cy - (e.clientY - drag.y) / r.height * Math.min(k, 300), 0, 100, 50);
      }
      syncCtrls(); previews();
    });
    function up(e) { delete ptr[e.pointerId]; if (drag && !Object.keys(ptr).length) { drag = null; saveCfg(true); } else if (drag && drag.pinch) drag = null; }
    live.addEventListener('pointerup', up); live.addEventListener('pointercancel', up);
    live.addEventListener('wheel', function (e) {
      if (ED.v !== 'photo' || !ED.back) return; e.preventDefault(); unlink();
      ED.cfg.z = num(ED.cfg.z + (e.deltaY < 0 ? 10 : -10), 50, 400, 100); syncCtrls(); previews(); saveCfg();
    }, { passive: false });
    syncCtrls();
    previews();
  }
  function unit(k) { return k === 'blur' ? ' px' : k === 'ang' ? '°' : '%'; }
  // Галочки «поверх персонажа» прямо под полями эффектов
  function syncOverChecks() {
    var form = document.getElementById('wikiEditorForm'); if (!form || !ED) return;
    OVER_LIST.forEach(function (o) {
      var f = form.querySelector('[data-field="' + o[2] + '"]'); if (!f) return;
      var holder = f.closest('[data-editor-field], .wiki-editor-field') || f.parentNode;
      var lb = holder.querySelector(':scope > .wk-over-chk[data-k="' + o[0] + '"]');
      if (!ED.v) { if (lb) lb.remove(); return; }
      if (!lb) {
        lb = document.createElement('label'); lb.className = 'wk-over-chk wk-cut-chk'; lb.setAttribute('data-k', o[0]);
        lb.innerHTML = '<input type="checkbox"><span>✂️ ' + (o[0] === 'fx' ? 'Эффект ложится' : o[0] === 'amb' ? 'Частицы ложатся' : 'Свой стиль ложится') + ' и на персонажа (PNG)</span>';
        holder.appendChild(lb);
        lb.querySelector('input').addEventListener('change', function (e) {
          if (!ED) return; overSet(ED.cfg, o[0], e.target.checked);
          var box = form.querySelector('.wk-cut-ed'); if (box && box.__sync) { box.__sync(); box.__save(true); }
          previews();
        });
      }
      var inp = lb.querySelector('input'); inp.checked = overHas(ED.cfg, o[0]);
    });
  }
  /* ---------- Превью в редакторе: учитывают режим, фон и задний слой ---------- */
  function previews() {
    var form = document.getElementById('wikiEditorForm'); if (!form || !ED) return;
    var who = editorWho(form); if (!who || who.type + ':' + who.id !== ED.key) return;
    var v = ED.v; if (v === 'photo' && !ED.back) v = 'plain';
    var u = imgOf(form), fc = cropOf(form);
    // 1) моё живое превью
    var live = form.querySelector('.wk-cut-live');
    if (live) {
      var lf = live.querySelector('.wk-cut-live-front');
      if (u) { if (lf.getAttribute('src') !== u) lf.setAttribute('src', u); } else lf.removeAttribute('src');
      styleFront(lf, fc); setCut(live, v || '', ED.back, ED.cfg, { front: lf });
      live.classList.toggle('can-drag', v === 'photo');
      var acc = ''; try { var pvx = form.querySelector('.wk-fx-preview'); acc = pvx ? getComputedStyle(pvx).getPropertyValue('--wk-acc') : ''; } catch (e) {}
      if (acc) live.style.setProperty('--wk-acc', acc.trim());
    }
    // 2) большое превью эффекта: фото уходит наверх, эффекты — под него
    var pv = form.querySelector('.wk-fx-preview');
    if (pv) {
      var fr = pv.querySelector(':scope > .wk-pv-front');
      if (v) {
        if (!fr) { fr = document.createElement('img'); fr.className = 'wk-pv-front'; fr.alt = ''; pv.appendChild(fr); }
        var m = String(pv.style.backgroundImage || '').match(/url\(["']?(.*?)["']?\)$/), src = m ? m[1] : u;
        if (src && fr.getAttribute('src') !== src) fr.setAttribute('src', src);
        styleFront(fr, fc); setCut(pv, v, ED.back, ED.cfg, { front: fr });
      } else { if (fr) fr.remove(); setCut(pv, ''); }
    }
    // 3) кадры «как фото выглядит в разных карточках»
    form.parentNode && document.querySelectorAll('#wikiEditorOverlay .wk-crop-sizes .wk-csz-frame').forEach(function (f) {
      var im = f.querySelector(':scope > img:not(.wk-cbg img)') || f.querySelector(':scope > img'); if (!im) return; setCut(f, v || '', ED.back, ED.cfg, { front: im });
    });
  }
  window.__wkCutPreviews = previews;
  function toast(t) { var n = document.createElement('div'); n.className = 'wk-qe-toast'; n.setAttribute('role', 'status'); n.textContent = t; document.body.appendChild(n); setTimeout(function () { n.remove(); }, 3500); }
  // Файл заднего слоя: уменьшаем до 1100 px и сжимаем, чтобы он поместился в облако.
  function shrink(file, cb) {
    var r = new FileReader();
    r.onload = function () {
      var im = new Image();
      im.onload = function () {
        var k = Math.min(1, 1100 / Math.max(im.naturalWidth, im.naturalHeight)), cv = document.createElement('canvas');
        cv.width = Math.round(im.naturalWidth * k); cv.height = Math.round(im.naturalHeight * k);
        cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height);
        var out = cv.toDataURL('image/webp', 0.82); if (out.indexOf('data:image/webp') !== 0) out = cv.toDataURL('image/jpeg', 0.82);
        if (out.length > 900 * 1024) out = cv.toDataURL('image/jpeg', 0.6);
        cb(out);
      };
      im.onerror = function () { toast('Не удалось открыть картинку.'); };
      im.src = String(r.result);
    };
    r.readAsDataURL(file);
  }
  function syncPv(box, form) {
    var u = imgOf(form), k = u ? 'url("' + u.replace(/"/g, '%22') + '")' : '';
    if (box.__img === k) return; box.__img = k;
    box.querySelectorAll('.wk-cut-fig').forEach(function (f) { f.style.backgroundImage = k; f.classList.toggle('is-empty', !k); });
    var bp = box.querySelector('.wk-cut-back-pv'), pc = box.querySelector('[data-wk-cut="photo"] .wk-cbg');
    if (pc && bp) pc.style.background = bp.style.backgroundImage ? bp.style.backgroundImage + ' center/cover' : 'repeating-linear-gradient(45deg,#1e293b 0 6px,#0f172a 6px 12px)';
  }
  var mp = 0;
  new MutationObserver(function () { if (mp) return; mp = requestAnimationFrame(function () { mp = 0; try { mount(); } catch (e) {} }); }).observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener('input', function (e) { if (e.target && e.target.closest && e.target.closest('#wikiEditorForm')) { var b = document.querySelector('#wikiEditorForm .wk-cut-ed'); if (b) syncPv(b, document.getElementById('wikiEditorForm')); setTimeout(previews, 20); } }, true);
  ['pointerup', 'change'].forEach(function (ev) { document.addEventListener(ev, function (e) { if (e.target && e.target.closest && e.target.closest('#wikiEditorForm') && !e.target.closest('.wk-cut-ed')) setTimeout(previews, 40); }, true); });
  document.addEventListener('wheel', function (e) { if (e.target && e.target.closest && e.target.closest('#wikiEditorForm .wiki-character-crop-preview, #wikiEditorForm .wk-crop-sizes')) setTimeout(previews, 60); }, { passive: true });

  /* ---------- Просмотр фото: открываются оба слоя ---------- */
  var lastCut = { info: null, src: '', t: 0 };
  document.addEventListener('click', function (e) {
    var t = e.target; if (!t || !t.closest || t.closest('#imageViewer')) return;
    var el = t.closest('[data-wk-cut]'); if (!el || !el.__wkCut) return;
    var fr = el.querySelector('.wk-cut-front'); lastCut = { info: el.__wkCut, src: fr ? (fr.currentSrc || fr.src || '') : '', t: Date.now() };
  }, true);
  var vObs = null;
  function viewerSync() {
    var img = document.getElementById('imageViewerImage'); var w = img && img.parentNode; if (!w || !w.__wkCut) return;
    setCut(w, w.__wkCut.v, w.__wkCut.back, w.__wkCut.cfg, { front: img, viewer: true });
  }
  function hookViewer() {
    var orig = window.openImageViewer; if (typeof orig !== 'function' || orig.__wkCut) return;
    var wrapped = function (url) {
      var r = orig.apply(this, arguments);
      try {
        var img = document.getElementById('imageViewerImage'), w = img && img.parentNode;
        if (w && w.classList && w.classList.contains('wk-tilt')) {
          var fresh = lastCut.info && Date.now() - lastCut.t < 1500 && (!lastCut.src || !url || lastCut.src === url || lastCut.src.indexOf(String(url).slice(-40)) >= 0 || String(url).indexOf(lastCut.src.slice(-40)) >= 0);
          var info = fresh ? lastCut.info : null; lastCut.info = null;
          if (info) { w.__wkCut = info; setCut(w, info.v, info.back, info.cfg, { front: img, viewer: true }); }
          else { setCut(w, '', '', null, { front: img }); w.__wkCut = null; }
          if (!vObs) { vObs = new MutationObserver(viewerSync); }
          vObs.disconnect(); if (info) vObs.observe(img, { attributes: true, attributeFilter: ['style'] });
        }
      } catch (e) { console.warn(e); }
      return r;
    };
    wrapped.__wkCut = true; window.openImageViewer = wrapped;
    try { openImageViewer = wrapped; } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', hookViewer); else hookViewer();
  setTimeout(hookViewer, 1500);
})();

