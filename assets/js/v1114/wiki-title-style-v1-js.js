/* wk-static-js v1114: wiki-title-style-v1-js */

(function () {
  'use strict'; var esc = __wkU.esc;
  var MAP_KEY = 'onePieceWikiMedalArtV1', STORAGE_KEY = 'onePieceWikiLocalContentV1', LS_KEY = 'font:titles:ls', FW_KEY = 'font:titles:fw';
  var PRESET_FONTS = {"marine": "Russo+One", "yonko": "Playfair+Display:wght@900", "jollyroger": "Oswald:wght@700", "scroll": "Cormorant+Garamond:wght@700", "redline": "Unbounded:wght@800", "dressrosa": "Ruslan+Display", "samurai": "Yeseva+One"};
  var OWN_LS = ["rainbowcaps", "marine", "yonko", "jollyroger", "scroll", "redline", "dressrosa", "samurai", "wanted"];
  var _rmC = null, _rmT = 0;
  function readMap() { var now = Date.now(); if (_rmC && now - _rmT < 400) return _rmC; var r; try { var v = JSON.parse(localStorage.getItem(MAP_KEY) || '{}'); r = v && typeof v === 'object' ? v : {}; } catch (e) { r = {}; } _rmC = r; _rmT = now; return r; }
  function writeMap(map) {
    _rmC = null;
    try { localStorage.setItem(MAP_KEY, JSON.stringify(map)); } catch (e) {}
    try { var raw = localStorage.getItem(STORAGE_KEY); if (raw) { var d = JSON.parse(raw); d.medalArt = map; d.updatedAt = new Date().toISOString(); localStorage.setItem(STORAGE_KEY, JSON.stringify(d)); } } catch (e) {}
  }
  // Общий межбуквенный интервал заголовков, в сотых долях em (−5…30). null — как у шрифта.
  var previewLs = undefined;
  function globalLs() { if (previewLs !== undefined) return previewLs; var m = readMap(); if (!(LS_KEY in m)) return null; var v = Number(m[LS_KEY]); return isFinite(v) ? v : null; }
  // Общая жирность заголовков (300…900). null — как задано шрифтом. У статей со своей жирностью остаётся своя.
  var previewFw = undefined;
  function globalFw() { if (previewFw !== undefined) return previewFw; var v = Number(readMap()[FW_KEY]); return v >= 100 && v <= 900 ? v : null; }
  function parse(v) {
    if (!v) return {};
    if (typeof v === 'object') return v;
    try { var o = JSON.parse(String(v)); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; }
  }
  var loadedFonts = {};
  function loadFont(param) {
    if (!param || loadedFonts[param]) return; loadedFonts[param] = true;
    var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=' + param + '&display=swap';
    document.head.appendChild(l);
  }
  // Чтобы «убрать жирность» работало и у шрифтов из Google, подгружаем все начертания выбранного шрифта заголовков.
  function ensureTitleWeights() {
    var root = document.documentElement; if (!root.hasAttribute('data-wk-title-font')) return;
    var fam = getComputedStyle(root).getPropertyValue('--wk-title-font').trim().replace(/^['"]|['"]$/g, '');
    if (!fam) return;
    var p = fam.replace(/\s+/g, '+');
    [300, 400, 500, 600, 700, 800, 900].forEach(function (w) { loadFont(p + ':wght@' + w); });
  }
  // Свой шрифт статьи: тот же формат, что у общего шрифта заголовков ('montserrat' или 'g:Имя|вес').
  function fontList() { return window.__wikiTitleFonts || []; }
  function fontOf(v) {
    if (!v) return null;
    var F = fontList().find(function (x) { return x.v === v; }); if (F) return F;
    var m = /^g:([^|]+)\|?(\d*)$/.exec(v); if (!m) return null;
    var w = Number(m[2]) || 0;
    return { v: v, n: m[1], f: "'" + m[1].replace(/'/g, '') + "'", g: m[1].trim().replace(/\s+/g, '+') + (w ? ':wght@' + w : ''), w: w || 400, custom: true };
  }
  function familyWeights(F) { if (!F || !F.g) return; var fam = F.g.split(':')[0]; [300, 400, 500, 600, 700, 800, 900].forEach(function (w) { loadFont(fam + ':wght@' + w); }); }
  function globalFontName() { var v = String(readMap()['font:titles'] || ''); var F = fontOf(v); return F && F.v ? F.n : 'как на сайте'; }
  var PROPS = ['text-transform', 'font-weight', 'font-style', 'letter-spacing', 'animation-duration', 'animation-play-state', 'font-family', 'font-size-adjust', 'filter'];
  function apply(el, styleValue, tfx) {
    if (!el) return;
    var st = parse(styleValue);
    tfx = tfx == null ? (el.getAttribute('data-tfx') || '') : tfx;
    if (PRESET_FONTS[tfx]) loadFont(PRESET_FONTS[tfx]);
    var ls = st.ls != null && st.ls !== '' && isFinite(Number(st.ls)) ? Number(st.ls) : (OWN_LS.indexOf(tfx) >= 0 ? null : globalLs());
    var gw = globalFw();
    var sig = JSON.stringify([st, tfx, ls, gw]);
    if (el.__wkTsSig === sig) return;
    el.__wkTsSig = sig; el.__wkTsRaw = styleValue || ''; el.__wkTsTfx = tfx;
    var s = el.style;
    PROPS.forEach(function (p) { s.removeProperty(p); });
    if (st.caps === 'up') s.setProperty('text-transform', 'uppercase', 'important');
    else if (st.caps === 'none') s.setProperty('text-transform', 'none', 'important');
    var F = st.font ? fontOf(st.font) : null;
    if (F && F.v) {
      loadFont(F.g);
      s.setProperty('font-family', F.f + ',"Samsung Sans","SamsungOne",Arial,sans-serif', 'important');
      s.setProperty('font-size-adjust', '0.53', 'important');
      if (!(Number(st.w) >= 100)) s.setProperty('font-weight', String(F.w || 700), 'important');
      if (F.ls && !(st.ls != null && st.ls !== '')) s.setProperty('letter-spacing', F.ls, 'important');
    }
    var w = Number(st.w); if (w >= 100 && w <= 900) { s.setProperty('font-weight', String(w), 'important'); if (F && F.v) familyWeights(F); else ensureTitleWeights(); }
    else if (gw) { s.setProperty('font-weight', String(gw), 'important'); if (F && F.v) familyWeights(F); else ensureTitleWeights(); }
    if (st.it) s.setProperty('font-style', 'italic', 'important');
    if (ls != null && !(F && F.v && F.ls && !(st.ls != null && st.ls !== ''))) s.setProperty('letter-spacing', (ls / 100) + 'em', 'important');
    if (tfx === 'custom' && st.c1) s.setProperty('--wk-ts-c1', st.c1); else s.removeProperty('--wk-ts-c1');
    if (tfx === 'custom' && st.c1 && st.c2) s.setProperty('--wk-ts-c2', st.c2); else s.removeProperty('--wk-ts-c2');
    if (tfx === 'custom' && st.glow) el.setAttribute('data-wk-glow', ''); else el.removeAttribute('data-wk-glow');
    // Насыщенность: дописываем saturate() перед собственным фильтром эффекта (тени и свечение остаются).
    var sat = st.sat == null || st.sat === '' ? 100 : Number(st.sat);
    if (isFinite(sat) && sat !== 100) { var of = getComputedStyle(el).filter; s.setProperty('filter', ('saturate(' + (sat / 100) + ') ' + (of && of !== 'none' ? of : '')).trim(), 'important'); }
    if (st.sp === 'stop') s.setProperty('animation-play-state', 'paused', 'important');
    else if (st.sp === 'slow' || st.sp === 'fast') {
      var k = st.sp === 'slow' ? 2.2 : 0.45;
      var d = getComputedStyle(el).animationDuration || '';
      if (d && d !== '0s') s.setProperty('animation-duration', d.split(',').map(function (x) { return (parseFloat(x) * k).toFixed(2) + 's'; }).join(', '), 'important');
    }
  }
  window.__wikiApplyTitleStyle = apply;
  // Сколько статей со своей жирностью (их общая настройка не трогает)
  function ownFwCount() {
    var n = 0;
    ['characters', 'storyArcs', 'rewards', 'fruits', 'usefulArticles'].forEach(function (k) {
      var arr = window[k]; try { arr = arr || eval(k); } catch (e) {}
      (arr || []).forEach(function (r) { var raw = r && (r.__wikiRaw || r); var st = parse(raw && raw.title_style); if (Number(st.w) >= 100) n++; });
    });
    return n;
  }
  // Шрифт основного текста статьи. Хранится там же, в настройках статьи (поле bf), отдельно от шрифта заголовка.
  function bodyFont(F) { return F.f + ',"Samsung Sans",system-ui,-apple-system,"Segoe UI",Arial,sans-serif'; }
  function applyBody(container, styleValue) {
    if (!container) return;
    var st = parse(styleValue), F = st.bf ? fontOf(st.bf) : null;
    var sig = F && F.v ? F.v : '';
    if (container.__wkBf === sig) return; container.__wkBf = sig;
    if (!sig) { container.removeAttribute('data-wk-body-font'); container.style.removeProperty('--wk-body-font'); container.style.removeProperty('--wk-body-adj'); return; }
    // Для текста грузим обычное и жирное начертания.
    var fam = (F.g || '').split(':')[0]; if (fam) { loadFont(fam + ':wght@400'); loadFont(fam + ':wght@700'); loadFont(F.g); }
    container.style.setProperty('--wk-body-font', bodyFont(F));
    container.style.setProperty('--wk-body-adj', '0.53');
    container.setAttribute('data-wk-body-font', F.v);
  }
  window.__wikiApplyBodyFont = applyBody;
  function reapplyAll() {
    document.querySelectorAll('.character-item .card-title, [id$="ArticleContent"] h1, .wk-tfx-samples .wk-tfx-sample, .wk-fx-preview .wk-pv-name').forEach(function (el) {
      el.__wkTsSig = null; apply(el, el.__wkTsRaw || '', el.__wkTsTfx);
    });
  }
  window.__wikiReapplyTitleStyles = reapplyAll;
  // Настройки пришли из облака позже или поменялись в другой вкладке
  var lastLs = globalLs(), lastFw = globalFw();
  setInterval(function () { var v = globalLs(), f = globalFw(); if (v !== lastLs || f !== lastFw) { lastLs = v; lastFw = f; reapplyAll(); } }, 2500);
  window.addEventListener('storage', function (e) { if (!e.key || e.key === MAP_KEY) { lastLs = globalLs(); lastFw = globalFw(); reapplyAll(); } });
  // Шрифты новых эффектов — при первом появлении на странице
  function scanPresetFonts() { Object.keys(PRESET_FONTS).forEach(function (k) { if (document.querySelector('[data-tfx="' + k + '"]')) loadFont(PRESET_FONTS[k]); }); }
  var pf = 0;
  new MutationObserver(function () { if (!pf) pf = requestAnimationFrame(function () { pf = 0; scanPresetFonts(); }); }).observe(document.documentElement, { subtree: true, attributes: true, attributeFilter: ['data-tfx'] });

  /* ---------- Межбуквенный интервал в окне «Шрифт заголовков» ---------- */
  function lsText(v) { return v == null ? 'как у шрифта' : (v > 0 ? '+' : '') + v; }
  function mountLs(pop) {
    var box = pop.querySelector('.wk-tf-size'); if (!box || box.querySelector('[data-ls]')) return;
    var lab = document.createElement('label');
    lab.innerHTML = 'Интервал<input type="range" min="-5" max="30" step="1" data-ls><output></output>';
    var row = box.querySelector('.row'); box.insertBefore(lab, row || null);
    var r = lab.querySelector('input'), out = lab.querySelector('output');
    var cur = globalLs(); r.value = cur == null ? 0 : cur; out.textContent = lsText(cur);
    out.title = 'В сотых долях высоты буквы. 0 — как задумано шрифтом.';
    r.addEventListener('click', function (e) { e.stopPropagation(); });
    r.addEventListener('input', function () { previewLs = Number(r.value); out.textContent = lsText(previewLs); reapplyAll(); });
    r.addEventListener('change', function () {
      var m = readMap(), v = Number(r.value); m[LS_KEY] = v; writeMap(m); previewLs = undefined; lastLs = globalLs(); reapplyAll();
      var stx = pop.querySelector('.wk-tf-status'); if (stx) stx.textContent = '✓ Интервал заголовков: ' + lsText(v);
    });
    var reset = box.querySelector('[data-size-reset]');
    if (reset) {
      reset.textContent = 'Сбросить размер и интервал';
      reset.addEventListener('click', function () { var m = readMap(); delete m[LS_KEY]; writeMap(m); previewLs = undefined; lastLs = null; r.value = 0; out.textContent = lsText(null); reapplyAll(); });
    }
    // Общая жирность
    var fl = document.createElement('label'); fl.className = 'wk-tf-fw';
    fl.innerHTML = 'Жирность<select data-fw><option value="">как у шрифта</option>' + [300, 400, 500, 600, 700, 800, 900].map(function (w) { return '<option value="' + w + '">' + w + ' · ' + ({ 300: 'тонкий', 400: 'обычный', 500: 'средний', 600: 'полужирный', 700: 'жирный', 800: 'очень жирный', 900: 'чёрный' })[w] + '</option>'; }).join('') + '</select><small>для всех заголовков, кроме статей, где жирность задана отдельно</small>';
    box.insertBefore(fl, box.querySelector('.row') || null);
    var fs = fl.querySelector('select'); var gf = globalFw(); fs.value = gf ? String(gf) : '';
    fs.addEventListener('click', function (e) { e.stopPropagation(); });
    fs.addEventListener('change', function () {
      var m = readMap(); if (fs.value) m[FW_KEY] = Number(fs.value); else delete m[FW_KEY]; writeMap(m); previewFw = undefined; lastFw = globalFw(); reapplyAll();
      var stx = pop.querySelector('.wk-tf-status'); if (stx) stx.textContent = '✓ Жирность заголовков: ' + (fs.value || 'как у шрифта') + ' — кроме статей со своей жирностью (' + ownFwCount() + ')';
    });
    var h = pop.querySelector('h3'); if (h) h.textContent = 'Шрифт, размер, интервал и жирность заголовков';
  }
  new MutationObserver(function () { var pop = document.querySelector('.wk-tf-pop'); if (pop) mountLs(pop); }).observe(document.body, { childList: true, subtree: true });
  // Выбор шрифта заголовков → обновить предпросмотр в редакторе и подгрузить начертания
  var lastFont = '';
  setInterval(function () { var f = document.documentElement.getAttribute('data-wk-title-font') || ''; if (f !== lastFont) { lastFont = f; if (document.querySelector('[style*="font-weight"][data-tfx-text], .wk-tfx-sample')) ensureTitleWeights(); } }, 1000);

  /* ---------- Мои наборы: эффект + все настройки под своим названием ---------- */
  var PRESETS_KEY = 'font:titles:presets';
  
  function readPresets() { var v = readMap()[PRESETS_KEY]; return Array.isArray(v) ? v.filter(function (x) { return x && x.name; }) : []; }
  function writePresets(list) { var m = readMap(); if (list.length) m[PRESETS_KEY] = list; else delete m[PRESETS_KEY]; writeMap(m); }
  function cleanSt(o) { var c = {}; Object.keys(o || {}).sort().forEach(function (k) { var v = o[k]; if (v !== '' && v != null && v !== false) c[k] = v; }); return c; }
  function sameSet(p, fx, st) { var a = cleanSt(st); if (fx !== 'custom') { delete a.c1; delete a.c2; delete a.glow; } return String(p.fx || '') === String(fx || '') && JSON.stringify(cleanSt(p.st)) === JSON.stringify(a); }
  window.__wikiTitlePresets = readPresets;

  /* ---------- Панель настроек в редакторе статьи ---------- */
  var SWATCHES = ['#ffd36b', '#ff6b6b', '#ff8ac6', '#b18cff', '#6bb6ff', '#4fe3c1', '#7cf06a', '#ffffff', '#c0c8d4', '#ff9d3d'];
  var WEIGHTS = [['', 'Авто'], ['300', '300 · тонкий'], ['400', '400 · обычный'], ['500', '500 · средний'], ['600', '600 · полужирный'], ['700', '700 · жирный'], ['800', '800 · очень жирный'], ['900', '900 · чёрный']];
  function seg(name, items, cur) { return '<div class="wk-ts-seg" data-seg="' + name + '">' + items.map(function (it) { return '<button type="button" data-v="' + it[0] + '"' + (String(cur || '') === it[0] ? ' class="is-on"' : '') + '>' + it[1] + '</button>'; }).join('') + '</div>'; }
  function build(field) {
    var hidden = field.querySelector('[data-field="title_style"]'); if (!hidden) return;
    var sel = field.querySelector('[data-field="title_fx"]');
    var st = parse(hidden.value);
    var panel = document.createElement('div'); panel.className = 'wk-ts-panel';
    var saving = false, flash = '', findOpen = false, fontMsg = '';
    function fontOptions() {
      var cur = String(st.font || ''), list = fontList().filter(function (x) { return x.v; });
      var html = '<option value=""' + (cur ? '' : ' selected') + '>Как в редакторе — ' + esc(globalFontName()) + '</option>';
      var custom = cur && !list.some(function (x) { return x.v === cur; }) ? fontOf(cur) : null;
      if (custom) html += '<option value="' + esc(cur) + '" selected>' + esc(custom.n) + ' · из Google Fonts</option>';
      html += '<optgroup label="Шрифты">' + list.map(function (x) { return '<option value="' + esc(x.v) + '"' + (x.v === cur ? ' selected' : '') + '>' + esc(x.n) + '</option>'; }).join('') + '</optgroup>';
      return html;
    }
    function bodyOptions() {
      var cur = String(st.bf || ''), list = fontList().filter(function (x) { return x.v; });
      var html = '<option value=""' + (cur ? '' : ' selected') + '>Как на сайте</option>';
      var custom = cur && !list.some(function (x) { return x.v === cur; }) ? fontOf(cur) : null;
      if (custom) html += '<option value="' + esc(cur) + '" selected>' + esc(custom.n) + ' · из Google Fonts</option>';
      if (st.font && !list.some(function (x) { return x.v === st.font; }) && st.font !== cur) { var cf = fontOf(st.font); if (cf) html += '<option value="' + esc(st.font) + '">' + esc(cf.n) + ' · как у заголовка</option>'; }
      html += '<optgroup label="Шрифты">' + list.map(function (x) { return '<option value="' + esc(x.v) + '"' + (x.v === cur ? ' selected' : '') + '>' + esc(x.n) + '</option>'; }).join('') + '</optgroup>';
      return html;
    }
    async function findFont() {
      var inp = panel.querySelector('[data-font-q]'); var name = (inp ? inp.value : '').replace(/\s+/g, ' ').trim(); if (!name) { if (inp) inp.focus(); return; }
      fontMsg = 'Ищу «' + name + '»…'; var keep = name; render(); var i2 = panel.querySelector('[data-font-q]'); if (i2) i2.value = keep;
      var fam = name.replace(/ /g, '+'), ok = null, css = '';
      for (var w of [900, 800, 700, 0]) { try { var r = await fetch('https://fonts.googleapis.com/css2?family=' + fam + (w ? ':wght@' + w : '') + '&display=swap'); if (r.ok) { css = await r.text(); ok = w; break; } } catch (e) {} }
      if (ok === null) { fontMsg = 'Шрифт «' + name + '» не найден в Google Fonts (или нет интернета). Название пишется латиницей, как на fonts.google.com'; render(); var i3 = panel.querySelector('[data-font-q]'); if (i3) i3.value = keep; return; }
      var real = (/font-family:\s*'([^']+)'/.exec(css) || [])[1] || name;
      st.font = 'g:' + real + '|' + (ok || ''); findOpen = false;
      fontMsg = /\/\*\s*cyrillic\s*\*\//.test(css) ? '✓ «' + real + '» — только для этой статьи' : '⚠ У «' + real + '» нет кириллицы — русские буквы будут обычным шрифтом.';
      commit(true);
    }
    function presetsHTML() {
      var list = readPresets(), fx = sel ? sel.value : '';
      var cur = -1; list.forEach(function (p, i) { if (cur < 0 && sameSet(p, fx, st)) cur = i; });
      var opts = '<option value=""' + (cur < 0 ? ' selected' : '') + '>' + (list.length ? (cur < 0 ? '— выбери набор —' : '— выбери набор —') : '— пока нет наборов —') + '</option>'
        + list.map(function (p, i) { return '<option value="' + i + '"' + (i === cur ? ' selected' : '') + '>' + esc(p.name) + '</option>'; }).join('');
      return '<div class="wk-tp"><div class="wk-ts-row"><span>Мои наборы</span><div class="wk-tp-bar">'
        + '<select data-tp-select' + (list.length ? '' : ' disabled') + '>' + opts + '</select>'
        + (saving ? '' : '<button type="button" class="wk-tp-save" data-tp-save title="Сохранить текущий эффект и настройки под своим названием">💾 Сохранить как набор</button>')
        + (cur >= 0 && !saving ? '<button type="button" class="wk-tp-del" data-tp-del="' + cur + '" title="Удалить набор «' + esc(list[cur].name) + '»">🗑 Удалить</button>' : '')
        + '</div></div>'
        + (saving ? '<div class="wk-ts-row"><span></span><div class="wk-tp-form"><input type="text" maxlength="40" placeholder="Название, например «Пламя Эйса»" data-tp-name value="' + esc(cur >= 0 ? list[cur].name : '') + '"><button type="button" class="wk-tp-ok" data-tp-ok>Сохранить</button><button type="button" class="wk-tp-cancel" data-tp-cancel>Отмена</button></div></div>' : '')
        + (flash ? '<div class="wk-ts-row"><span></span><div class="wk-tp-flash">' + esc(flash) + '</div></div>' : (!list.length && !saving ? '<div class="wk-ts-row"><span></span><div class="wk-ts-note">Сохрани эффект вместе с цветами, капсом, жирностью и интервалом — потом его можно выбрать в этом списке в любой статье. Стандартные эффекты — в списке «Эффект шрифта» выше.</div></div>' : ''))
        + '</div>';
    }
    function decoratePresets() {}
    function savePreset() {
      var inp = panel.querySelector('[data-tp-name]'); var name = (inp ? inp.value : '').replace(/\s+/g, ' ').trim();
      if (!name) { if (inp) inp.focus(); return; }
      var list = readPresets(), fx = sel ? sel.value : '';
      var keep = cleanSt(st); if (fx !== 'custom') { delete keep.c1; delete keep.c2; delete keep.glow; }
      var item = { name: name, fx: fx, st: keep };
      var i = list.findIndex(function (p) { return p.name.toLowerCase() === name.toLowerCase(); });
      if (i >= 0) { list[i] = item; flash = '✓ Набор «' + name + '» обновлён'; } else { list.push(item); flash = '✓ Набор «' + name + '» сохранён — он доступен во всех статьях'; }
      writePresets(list); saving = false; render();
    }
    function render() {
      var isCustom = sel && sel.value === 'custom';
      var lsAuto = !(st.ls != null && st.ls !== '');
      var g = globalLs();
      panel.innerHTML = '<div class="wk-ts-head"><b>Шрифт заголовка и текста статьи</b><button type="button" class="wk-ts-reset">Сбросить</button></div>' + presetsHTML()
        + (isCustom ? '<div class="wk-ts-row"><span>Цвета перелива</span><div class="wk-ts-colors">'
          + '<label class="wk-ts-color">1<input type="color" data-k="c1" value="' + (st.c1 || '#ffd36b') + '"></label>'
          + '<label class="wk-ts-color' + (st.c2 ? '' : ' is-off') + '"><input type="checkbox" data-k="c2on"' + (st.c2 ? ' checked' : '') + '> 2<input type="color" data-k="c2" value="' + (st.c2 || '#6bb6ff') + '"></label>'
          + '<label class="wk-ts-check"><input type="checkbox" data-k="glow"' + (st.glow ? ' checked' : '') + '> свечение</label></div></div>'
          + '<div class="wk-ts-row"><span></span><div class="wk-ts-swatches">' + SWATCHES.map(function (c) { return '<button type="button" data-sw="' + c + '" style="background:' + c + '" title="' + c + '"></button>'; }).join('') + '</div></div>'
          + (st.c1 ? '' : '<div class="wk-ts-row"><span></span><span class="wk-ts-note">Пока цвет не выбран, перелив идёт в цвете статьи.</span></div>') : '')
        + '<div class="wk-ts-row"><span>Шрифт</span><div class="wk-tf-own"><select data-k="font">' + fontOptions() + '</select>'
        + '<button type="button" class="wk-tf-own-find" data-font-find>🔍 Google Fonts</button></div></div>'
        + (findOpen ? '<div class="wk-ts-row"><span></span><div class="wk-tp-form"><input type="text" list="wkTfNames2" placeholder="Название латиницей, например Bebas Neue" data-font-q><button type="button" class="wk-tp-ok" data-font-go>Найти</button><button type="button" class="wk-tp-cancel" data-font-cancel>Отмена</button></div></div>' : '')
        + (fontMsg ? '<div class="wk-ts-row"><span></span><div class="wk-ts-note' + (/^✓/.test(fontMsg) ? ' is-ok' : '') + '">' + esc(fontMsg) + '</div></div>' : '')
        + '<div class="wk-ts-row"><span>Буквы</span>' + seg('caps', [['', 'Как в эффекте'], ['up', 'ЗАГЛАВНЫЕ'], ['none', 'Обычные']], st.caps) + '</div>'
        + '<div class="wk-ts-row"><span>Жирность</span><div class="wk-ts-colors"><select data-k="w">' + WEIGHTS.map(function (w) { return '<option value="' + w[0] + '"' + (String(st.w || '') === w[0] ? ' selected' : '') + '>' + (w[0] === '' && globalFw() ? 'Общая — ' + globalFw() : w[1]) + '</option>'; }).join('') + '</select>'
        + '<label class="wk-ts-check"><input type="checkbox" data-k="it"' + (st.it ? ' checked' : '') + '> курсив</label></div></div>'
        + '<div class="wk-ts-row"><span>Интервал</span><div class="wk-ts-range' + (lsAuto ? ' is-auto' : '') + '"><input type="range" min="-5" max="30" step="1" data-k="ls" value="' + (lsAuto ? (g == null ? 0 : g) : st.ls) + '"><output>' + (lsAuto ? 'общий' : (st.ls > 0 ? '+' : '') + st.ls) + '</output>' + (lsAuto ? '' : '<button type="button" data-ls-auto>общий</button>') + '</div></div>'
        + '<div class="wk-ts-row"><span>Насыщенность</span><div class="wk-ts-range' + (st.sat == null || Number(st.sat) === 100 ? ' is-auto' : '') + '"><input type="range" min="0" max="200" step="5" data-k="sat" value="' + (st.sat == null ? 100 : st.sat) + '"><output>' + (st.sat == null ? 100 : st.sat) + '%</output>' + (st.sat == null || Number(st.sat) === 100 ? '' : '<button type="button" data-sat-reset>сброс</button>') + '</div></div>'
        + '<div class="wk-ts-row"><span>Скорость перелива</span>' + seg('sp', [['', 'Обычная'], ['slow', 'Медленно'], ['fast', 'Быстро'], ['stop', 'Стоп']], st.sp) + '</div>'
        + '<div class="wk-ts-sep"></div>'
        + '<div class="wk-ts-row"><span>Шрифт текста статьи</span><div class="wk-tf-own"><select data-k="bf">' + bodyOptions() + '</select></div></div>'
        + (st.bf ? '<div class="wk-ts-row"><span></span><span class="wk-bf-sample" data-bf-sample>Монки Д. Луффи мечтает стать Королём пиратов и найти легендарное сокровище — Ван Пис.</span></div>' : '')
        + '<div class="wk-ts-note">Работает с любым эффектом: например, «Радуга» + ЗАГЛАВНЫЕ. «Общий» интервал задаётся для всех статей в «Аа Шрифт заголовков».</div>';
      decoratePresets();
      var bfs = panel.querySelector('[data-bf-sample]'); if (bfs && st.bf) { var BF = fontOf(st.bf); if (BF) { loadFont(BF.g); bfs.style.setProperty('font-family', bodyFont(BF), 'important'); bfs.style.setProperty('font-size-adjust', '0.53'); } }
      var ni = panel.querySelector('[data-tp-name]'); if (ni) { ni.focus(); ni.select(); }
      if (!panel.querySelector('datalist#wkTfNames2')) { var dlst = document.getElementById('wkTfNames2'); if (!dlst) { dlst = document.createElement('datalist'); dlst.id = 'wkTfNames2'; ['Bebas Neue','Alice','Arsenal','Bad Script','Forum','Lora','Merriweather','Neucha','Old Standard TT','Oranienbaum','Pattaya','Poiret One','Prosto One','PT Serif','Rubik Glitch','Rubik Wet Paint','Rubik Burned','Rubik Beastly','Kelly Slab','Kurale'].forEach(function (n) { var o = document.createElement('option'); o.value = n; dlst.appendChild(o); }); document.body.appendChild(dlst); } }
    }
    function commit(rerender) {
      var clean = {}; Object.keys(st).forEach(function (k) { var v = st[k]; if (v !== '' && v != null && v !== false && !(k === 'sat' && Number(v) === 100)) clean[k] = v; });
      var val = Object.keys(clean).length ? JSON.stringify(clean) : '';
      if (hidden.value !== val) { hidden.value = val; hidden.dispatchEvent(new Event('input', { bubbles: true })); hidden.dispatchEvent(new Event('change', { bubbles: true })); }
      if (rerender) render(); else { var tp = panel.querySelector('.wk-tp'); if (tp && !saving) { var hold = document.activeElement; tp.outerHTML = presetsHTML(); decoratePresets(); } }
      if (window.__wikiTfxSample) window.__wikiTfxSample();
    }
    panel.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.classList.contains('wk-ts-reset')) { st = {}; flash = ''; commit(true); return; }
      if (b.hasAttribute('data-font-find')) { findOpen = !findOpen; fontMsg = ''; render(); var q = panel.querySelector('[data-font-q]'); if (q) q.focus(); return; }
      if (b.hasAttribute('data-font-cancel')) { findOpen = false; fontMsg = ''; render(); return; }
      if (b.hasAttribute('data-font-go')) { findFont(); return; }
      if (b.hasAttribute('data-tp-save')) { saving = true; flash = ''; render(); return; }
      if (b.hasAttribute('data-tp-cancel')) { saving = false; render(); return; }
      if (b.hasAttribute('data-tp-ok')) { savePreset(); return; }
      if (b.hasAttribute('data-tp-del')) {
        var dl = readPresets(), di = Number(b.getAttribute('data-tp-del')), dp = dl[di]; if (!dp) return;
        if (b.getAttribute('data-confirm') !== '1') { b.setAttribute('data-confirm', '1'); b.textContent = 'Точно удалить?'; b.classList.add('is-confirm'); setTimeout(function () { if (b.isConnected) { b.removeAttribute('data-confirm'); b.textContent = '🗑 Удалить'; b.classList.remove('is-confirm'); } }, 3000); return; }
        dl.splice(di, 1); writePresets(dl); flash = '✓ Набор «' + dp.name + '» удалён'; render(); return;
      }
      if (b.hasAttribute('data-tp')) {
        var p = readPresets()[Number(b.getAttribute('data-tp'))]; if (!p) return;
        st = JSON.parse(JSON.stringify(p.st || {})); flash = '✓ Применён набор «' + p.name + '»';
        if (sel && sel.value !== (p.fx || '')) { sel.value = p.fx || ''; sel.dispatchEvent(new Event('input', { bubbles: true })); sel.dispatchEvent(new Event('change', { bubbles: true })); }
        commit(true); return;
      }
      if (b.hasAttribute('data-sw')) { st.c1 = b.getAttribute('data-sw'); commit(true); return; }
      if (b.hasAttribute('data-ls-auto')) { delete st.ls; commit(true); return; }
      if (b.hasAttribute('data-sat-reset')) { delete st.sat; commit(true); return; }
      var sg = b.closest('[data-seg]'); if (sg) { st[sg.getAttribute('data-seg')] = b.getAttribute('data-v'); commit(true); }
    });
    panel.addEventListener('keydown', function (e) {
      if (e.target.hasAttribute && e.target.hasAttribute('data-font-q')) { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); findFont(); } else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); findOpen = false; render(); } return; }
      if (!e.target.hasAttribute || !e.target.hasAttribute('data-tp-name')) return;
      if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); savePreset(); }
      else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); saving = false; render(); }
    });
    panel.addEventListener('input', function (e) {
      var t = e.target, k = t.getAttribute('data-k'); if (!k) return;
      if (k === 'c1' || k === 'c2') { st[k] = t.value; if (k === 'c2') { var cb = panel.querySelector('[data-k="c2on"]'); if (cb) { cb.checked = true; cb.closest('.wk-ts-color').classList.remove('is-off'); } } commit(false); }
      else if (k === 'sat') { st.sat = Number(t.value); t.parentNode.querySelector('output').textContent = st.sat + '%'; t.parentNode.classList.toggle('is-auto', st.sat === 100); commit(false); }
      else if (k === 'ls') { st.ls = Number(t.value); var o = t.parentNode.querySelector('output'); o.textContent = (st.ls > 0 ? '+' : '') + st.ls; t.parentNode.classList.remove('is-auto'); commit(false); }
    });
    function usePreset(p) {
      st = JSON.parse(JSON.stringify(p.st || {})); flash = '✓ Применён набор «' + p.name + '»';
      if (sel && sel.value !== (p.fx || '')) { sel.value = p.fx || ''; sel.dispatchEvent(new Event('input', { bubbles: true })); sel.dispatchEvent(new Event('change', { bubbles: true })); }
      commit(true);
    }
    panel.addEventListener('change', function (e) {
      var t = e.target;
      if (t.hasAttribute && t.hasAttribute('data-tp-select')) { var pp = readPresets()[Number(t.value)]; if (t.value !== '' && pp) usePreset(pp); return; }
      var k = t.getAttribute('data-k'); if (!k) return;
      if (k === 'c2on') { if (t.checked) st.c2 = panel.querySelector('[data-k="c2"]').value; else delete st.c2; commit(true); }
      else if (k === 'glow' || k === 'it') { st[k] = t.checked; commit(false); }
      else if (k === 'w') { st.w = t.value; commit(false); }
      else if (k === 'bf') { st.bf = t.value; commit(true); }
      else if (k === 'font') { st.font = t.value; fontMsg = t.value ? '✓ Шрифт только для этой статьи' : ''; commit(true); }
      else if (k === 'ls' || k === 'c1' || k === 'c2' || k === 'sat') commit(k === 'ls' || k === 'sat');
    });
    if (sel) sel.addEventListener('change', function () { render(); });
    // Наборы могли поменяться в другой статье или прийти из облака
    var lastP = JSON.stringify(readPresets()) + '|' + globalFontName();
    var tpTimer = setInterval(function () { if (!panel.isConnected) { clearInterval(tpTimer); return; } var now = JSON.stringify(readPresets()) + '|' + globalFontName(); if (now !== lastP && !saving && !findOpen) { lastP = now; render(); } }, 2000);
    render();
    var samples = field.querySelector('.wk-tfx-samples');
    if (samples && samples.nextSibling) field.insertBefore(panel, samples.nextSibling); else field.appendChild(panel);
  }
  var pt = 0;
  new MutationObserver(function () { if (!pt) pt = requestAnimationFrame(function () {
    pt = 0;
    var f = document.getElementById('wikiEditorForm'); if (!f) return;
    var h = f.querySelector('[data-field="title_style"]'); if (!h) return;
    var field = h.closest('[data-editor-field], .wiki-editor-field'); if (!field || field.querySelector('.wk-ts-panel')) return;
    build(field);
    if (window.__wikiTfxSample) window.__wikiTfxSample();
  }); }).observe(document.documentElement, { childList: true, subtree: true });
})();
