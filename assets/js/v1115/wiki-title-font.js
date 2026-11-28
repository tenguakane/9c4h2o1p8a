/* wk-static-js v1115: wiki-title-font */

(function () {
  'use strict';
  // Хранится в общем наборе настроек редактора (тот же, что у эффектов медалей): попадает в облако и экспорт HTML.
  var KEY = 'onePieceWikiMedalArtV1', STORAGE_KEY = 'onePieceWikiLocalContentV1', FKEY = 'font:titles';
  var FONTS = [
    { v: '', n: 'Как на сайте' },
    { v: 'montserrat', n: 'Montserrat', f: "'Montserrat'", g: 'Montserrat:wght@800', w: 800 },
    { v: 'montserratalt', n: 'Montserrat Alternates', f: "'Montserrat Alternates'", g: 'Montserrat+Alternates:wght@800', w: 800 },
    { v: 'inter', n: 'Inter', f: "'Inter'", g: 'Inter:wght@800', w: 800 },
    { v: 'manrope', n: 'Manrope', f: "'Manrope'", g: 'Manrope:wght@800', w: 800 },
    { v: 'nunito', n: 'Nunito', f: "'Nunito'", g: 'Nunito:wght@900', w: 900 },
    { v: 'raleway', n: 'Raleway', f: "'Raleway'", g: 'Raleway:wght@800', w: 800 },
    { v: 'roboto', n: 'Roboto', f: "'Roboto'", g: 'Roboto:wght@900', w: 900 },
    { v: 'robotocond', n: 'Roboto Condensed', f: "'Roboto Condensed'", g: 'Roboto+Condensed:wght@800', w: 800 },
    { v: 'firasans', n: 'Fira Sans', f: "'Fira Sans'", g: 'Fira+Sans:wght@800', w: 800 },
    { v: 'opensans', n: 'Open Sans', f: "'Open Sans'", g: 'Open+Sans:wght@800', w: 800 },
    { v: 'golos', n: 'Golos Text', f: "'Golos Text'", g: 'Golos+Text:wght@800', w: 800 },
    { v: 'onest', n: 'Onest', f: "'Onest'", g: 'Onest:wght@800', w: 800 },
    { v: 'geologica', n: 'Geologica', f: "'Geologica'", g: 'Geologica:wght@800', w: 800 },
    { v: 'wix', n: 'Wix Madefor Display', f: "'Wix Madefor Display'", g: 'Wix+Madefor+Display:wght@800', w: 800 },
    { v: 'jost', n: 'Jost', f: "'Jost'", g: 'Jost:wght@800', w: 800 },
    { v: 'sofiasans', n: 'Sofia Sans', f: "'Sofia Sans'", g: 'Sofia+Sans:wght@900', w: 900 },
    { v: 'mulish', n: 'Mulish', f: "'Mulish'", g: 'Mulish:wght@900', w: 900 },
    { v: 'ubuntu', n: 'Ubuntu', f: "'Ubuntu'", g: 'Ubuntu:wght@700', w: 700 },
    { v: 'play', n: 'Play', f: "'Play'", g: 'Play:wght@700', w: 700 },
    { v: 'delagothic', n: 'Dela Gothic One', f: "'Dela Gothic One'", g: 'Dela+Gothic+One', w: 400 },
    { v: 'rubikmono', n: 'Rubik Mono One', f: "'Rubik Mono One'", g: 'Rubik+Mono+One', w: 400 },
    { v: 'daysone', n: 'Days One', f: "'Days One'", g: 'Days+One', w: 400 },
    { v: 'seymour', n: 'Seymour One', f: "'Seymour One'", g: 'Seymour+One', w: 400 },
    { v: 'alumni', n: 'Alumni Sans', f: "'Alumni Sans'", g: 'Alumni+Sans:wght@800', w: 800, ls: '.02em' },
    { v: 'yanone', n: 'Yanone Kaffeesatz', f: "'Yanone Kaffeesatz'", g: 'Yanone+Kaffeesatz:wght@700', w: 700, ls: '.02em' },
    { v: 'rubik', n: 'Rubik', f: "'Rubik'", g: 'Rubik:wght@700', w: 700 },
    { v: 'unbounded', n: 'Unbounded', f: "'Unbounded'", g: 'Unbounded:wght@700', w: 700 },
    { v: 'russo', n: 'Russo One', f: "'Russo One'", g: 'Russo+One', w: 400 },
    { v: 'oswald', n: 'Oswald', f: "'Oswald'", g: 'Oswald:wght@600', w: 600, ls: '.02em' },
    { v: 'exo2', n: 'Exo 2', f: "'Exo 2'", g: 'Exo+2:wght@700', w: 700 },
    { v: 'comfortaa', n: 'Comfortaa', f: "'Comfortaa'", g: 'Comfortaa:wght@700', w: 700 },
    { v: 'philosopher', n: 'Philosopher', f: "'Philosopher'", g: 'Philosopher:wght@700', w: 700 },
    { v: 'jura', n: 'Jura', f: "'Jura'", g: 'Jura:wght@700', w: 700 },
    { v: 'playfair', n: 'Playfair Display', f: "'Playfair Display'", g: 'Playfair+Display:wght@800', w: 800 },
    { v: 'cormorant', n: 'Cormorant Garamond', f: "'Cormorant Garamond'", g: 'Cormorant+Garamond:wght@700', w: 700 },
    { v: 'yeseva', n: 'Yeseva One', f: "'Yeseva One'", g: 'Yeseva+One', w: 400 },
    { v: 'ruslan', n: 'Ruslan Display', f: "'Ruslan Display'", g: 'Ruslan+Display', w: 400 },
    { v: 'lobster', n: 'Lobster', f: "'Lobster'", g: 'Lobster', w: 400 },
    { v: 'pacifico', n: 'Pacifico', f: "'Pacifico'", g: 'Pacifico', w: 400 },
    { v: 'caveat', n: 'Caveat', f: "'Caveat'", g: 'Caveat:wght@700', w: 700 },
    { v: 'marck', n: 'Marck Script', f: "'Marck Script'", g: 'Marck+Script', w: 400 },
    { v: 'amatic', n: 'Amatic SC', f: "'Amatic SC'", g: 'Amatic+SC:wght@700', w: 700, ls: '.03em' },
    { v: 'pressstart', n: 'Press Start 2P', f: "'Press Start 2P'", g: 'Press+Start+2P', w: 400 },
    { v: 'underdog', n: 'Underdog', f: "'Underdog'", g: 'Underdog', w: 400 }
  ];
  window.__wikiTitleFonts = FONTS;
  var SUGGEST = ['Alegreya Sans SC', 'Alice', 'Amatic SC', 'Arsenal', 'Bad Script', 'Balsamiq Sans', 'Bebas Neue', 'Bitter', 'Buyan', 'Commissioner', 'Cuprum', 'Didact Gothic', 'EB Garamond', 'Fira Sans Condensed', 'Forum', 'IBM Plex Sans', 'Kelly Slab', 'Kurale', 'Lora', 'M PLUS 1p', 'Merriweather', 'Neucha', 'Noto Sans', 'Noto Serif', 'Old Standard TT', 'Oranienbaum', 'Pattaya', 'Poiret One', 'Prosto One', 'PT Sans', 'PT Serif', 'PT Sans Narrow', 'Rubik Glitch', 'Rubik Wet Paint', 'Rubik Puddles', 'Rubik Burned', 'Rubik Microbe', 'Rubik Beastly', 'Rubik Dirt', 'Rubik Distressed', 'Rubik Iso', 'Rubik Marker Hatch', 'Rubik Spray Paint', 'Rubik Storm', 'Rubik Vinyl', 'Russo One', 'Scada', 'Source Sans 3', 'Stalinist One', 'Stick', 'Tektur', 'Tenor Sans', 'Tinos', 'Train One', 'Viaoda Libre', 'Vollkorn', 'Ysabeau', 'Zen Antique'].concat(FONTS.filter(function (x) { return x.v; }).map(function (x) { return x.n; }));
  function readMap() { try { var v = JSON.parse(localStorage.getItem(KEY) || '{}'); return v && typeof v === 'object' ? v : {}; } catch (e) { return {}; } }
  function writeMap(map) {
    /* v606: _rmC здесь не объявлена — присваивание падало (strict) и сохранение картинки не срабатывало */
    try { localStorage.setItem(KEY, JSON.stringify(map)); } catch (e) {}
    try { var raw = localStorage.getItem(STORAGE_KEY); if (raw) { var d = JSON.parse(raw); d.medalArt = map; d.updatedAt = new Date().toISOString(); localStorage.setItem(STORAGE_KEY, JSON.stringify(d)); } } catch (e) {}
  }
  function current() { var v = String(readMap()[FKEY] || ''); return FONTS.some(function (x) { return x.v === v; }) || /^g:/.test(v) ? v : ''; }
  // Шрифт, найденный поиском по Google Fonts: хранится как 'g:Имя шрифта|вес'.
  function customFont(v) {
    var m = /^g:([^|]+)\|?(\d*)$/.exec(v || ''); if (!m) return null;
    var name = m[1], w = Number(m[2]) || 0;
    return { v: v, n: name, f: "'" + name.replace(/'/g, '') + "'", g: name.trim().replace(/\s+/g, '+') + (w ? ':wght@' + w : ''), w: w || 400, custom: true };
  }
  function fontOf(v) { return FONTS.find(function (x) { return x.v === v; }) || customFont(v); }
  var loaded = {};
  function loadFonts(list) {
    var need = list.filter(function (x) { return x.g && !loaded[x.v]; });
    if (!need.length) return;
    need.forEach(function (x) { loaded[x.v] = true; });
    var l = document.createElement('link'); l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?' + need.map(function (x) { return 'family=' + x.g; }).join('&') + '&display=swap';
    document.head.appendChild(l);
  }
  var applied = null;
  function apply() {
    var v = current(); if (v === applied) return; applied = v;
    var root = document.documentElement, F = fontOf(v);
    if (!F || !F.v) { root.removeAttribute('data-wk-title-font'); ['--wk-title-font', '--wk-title-fw', '--wk-title-ls'].forEach(function (k) { root.style.removeProperty(k); }); return; }
    loadFonts([F]);
    root.setAttribute('data-wk-title-font', F.v);
    root.style.setProperty('--wk-title-font', F.f);
    root.style.setProperty('--wk-title-fw', String(F.w || 700));
    if (F.ls) root.style.setProperty('--wk-title-ls', F.ls); else root.style.removeProperty('--wk-title-ls');
  }
  var SIZE_KEYS = { card: 'font:titles:size:card', art: 'font:titles:size:article' };
  function sizeOf(which) { var v = Number(readMap()[SIZE_KEYS[which]]); return v >= 70 && v <= 160 ? v : 100; }
  var appliedSize = '';
  function applySize(force) {
    var c = sizeOf('card'), a = sizeOf('art'), key = c + '/' + a; if (!force && key === appliedSize) return; appliedSize = key;
    var root = document.documentElement;
    if (c === 100) root.style.removeProperty('--wk-tz-card'); else root.style.setProperty('--wk-tz-card', String(c / 100));
    if (a === 100) root.style.removeProperty('--wk-tz-art'); else root.style.setProperty('--wk-tz-art', String(a / 100));
  }
  window.__wikiApplyTitleFont = function () { applied = null; apply(); applySize(true); };
  apply(); applySize();
  // Данные могут прийти из облака позже — сверяемся время от времени и при изменении в другой вкладке.
  setInterval(function () { apply(); applySize(); }, 2500);
  window.addEventListener('storage', function (e) { if (!e.key || e.key === KEY) { apply(); applySize(); } });

  /* ---------- Кнопка в редакторе ---------- */
  function popover(anchor) {
    var old = document.querySelector('.wk-tf-pop'); if (old) { old.remove(); return; }
    loadFonts(FONTS);
    var pop = document.createElement('div'); pop.className = 'wk-tf-pop';
    var cur = current();
    pop.innerHTML = '<h3>Шрифт и размер заголовков</h3><p>Для всех статей сразу: имя на обложке в каталоге и заголовок внутри статьи. Сохраняется вместе с данными вики.</p>'
      + '<div class="wk-tf-size"><label>На обложке<input type="range" min="70" max="160" step="5" data-size="card"><output></output></label><label>В статье<input type="range" min="70" max="160" step="5" data-size="art"><output></output></label><div class="row"><button type="button" data-size-reset>Обычный размер</button></div></div>'
      + '<div class="wk-tf-search"><input type="text" list="wkTfNames" placeholder="Найти шрифт в Google Fonts, например Bebas Neue…" autocomplete="off"><button type="button">Найти</button></div>'
      + '<datalist id="wkTfNames">' + SUGGEST.map(function (n) { return '<option value="' + n + '">'; }).join('') + '</datalist>'
      + '<div class="wk-tf-found"></div><span class="wk-tf-status"></span><div class="wk-tf-list"></div>';
    var list = pop.querySelector('.wk-tf-list');
    var statusEl = pop.querySelector('.wk-tf-status');
    // Размер заголовков: двигаешь — сразу видно на странице, отпускаешь — сохраняется.
    var ranges = pop.querySelectorAll('.wk-tf-size input[type=range]');
    function showVal(r) { r.nextElementSibling.textContent = r.value + '%'; }
    ranges.forEach(function (r) {
      r.value = sizeOf(r.dataset.size); showVal(r);
      r.addEventListener('click', function (e) { e.stopPropagation(); });
      r.addEventListener('input', function () { showVal(r); document.documentElement.style.setProperty(r.dataset.size === 'card' ? '--wk-tz-card' : '--wk-tz-art', String(r.value / 100)); });
      r.addEventListener('change', function () {
        var m = readMap(), k = SIZE_KEYS[r.dataset.size], v = Number(r.value);
        if (v === 100) delete m[k]; else m[k] = v; writeMap(m); applySize(true);
        statusEl.textContent = '✓ Размер ' + (r.dataset.size === 'card' ? 'на обложках' : 'в статьях') + ': ' + v + '%';
      });
    });
    pop.querySelector('[data-size-reset]').addEventListener('click', function (e) {
      e.stopPropagation(); var m = readMap(); delete m[SIZE_KEYS.card]; delete m[SIZE_KEYS.art]; writeMap(m); applySize(true);
      ranges.forEach(function (r) { r.value = 100; showVal(r); }); statusEl.textContent = '✓ Обычный размер заголовков';
    });
    function choose(F, btn) {
      var m = readMap(); if (F.v) m[FKEY] = F.v; else delete m[FKEY]; writeMap(m);
      window.__wikiApplyTitleFont();
      pop.querySelectorAll('.wk-tf-item').forEach(function (x) { x.classList.toggle('is-on', x === btn); });
      statusEl.textContent = F.v ? '✓ «' + F.n + '» — на всех заголовках' : '✓ Обычный шрифт сайта';
    }
    function sampleBtn(F, label) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'wk-tf-item' + (F.v === current() ? ' is-on' : ''); b.dataset.v = F.v;
      var smp = document.createElement('span'); smp.className = 's'; smp.textContent = 'Арка: Эниес Лобби';
      if (F.f) smp.style.setProperty('font-family', F.f + ',"Samsung Sans",Arial,sans-serif', 'important');
      smp.style.setProperty('font-weight', String(F.w || 800), 'important');
      if (F.ls) smp.style.setProperty('letter-spacing', F.ls, 'important');
      var nm = document.createElement('span'); nm.className = 'n'; nm.textContent = label || F.n;
      b.appendChild(smp); b.appendChild(nm);
      b.addEventListener('click', function (e) { e.stopPropagation(); choose(F, b); });
      return b;
    }
    // Поиск: проверяем шрифт прямо в Google Fonts, подбираем самый жирный доступный вес.
    var input = pop.querySelector('.wk-tf-search input'), found = pop.querySelector('.wk-tf-found');
    async function search() {
      var name = input.value.replace(/\s+/g, ' ').trim(); if (!name) return;
      found.textContent = ''; statusEl.textContent = 'Ищу «' + name + '»…';
      var fam = name.replace(/ /g, '+'), ok = null, css = '';
      for (var w of [900, 800, 700, 0]) {
        // Нет такого веса — Google отвечает ошибкой без CORS, браузер видит это как сбой запроса: просто пробуем следующий вес.
        try { var r = await fetch('https://fonts.googleapis.com/css2?family=' + fam + (w ? ':wght@' + w : '') + '&display=swap'); if (r.ok) { css = await r.text(); ok = w; break; } } catch (e) {}
      }
      if (ok === null) { statusEl.textContent = 'Шрифт «' + name + '» не найден в Google Fonts (или нет интернета). Название пишется латиницей, как на fonts.google.com'; return; }
      var real = (/font-family:\s*'([^']+)'/.exec(css) || [])[1] || name;
      var F = customFont('g:' + real + '|' + (ok || ''));
      loaded[F.v] = false; loadFonts([F]);
      var cyr = /\/\*\s*cyrillic\s*\*\//.test(css);
      found.textContent = '';
      found.appendChild(sampleBtn(F, real + (ok ? ' · ' + ok : '')));
      statusEl.textContent = cyr ? 'Найден. Нажми на пример, чтобы применить.' : '⚠ У этого шрифта нет кириллицы — русские буквы будут обычным шрифтом сайта.';
    }
    pop.querySelector('.wk-tf-search button').addEventListener('click', function (e) { e.stopPropagation(); search(); });
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); search(); } });
    input.addEventListener('click', function (e) { e.stopPropagation(); });
    var curF = customFont(current()); if (curF) { loadFonts([curF]); found.appendChild(sampleBtn(curF, curF.n + ' · выбран')); }
    FONTS.forEach(function (F) { list.appendChild(sampleBtn(F)); });
    anchor.appendChild(pop);
  }
  function mount() {
    var acts = document.querySelector('#wikiEditorOverlay .wiki-editor-actions, .wiki-editor-panel .wiki-editor-actions');
    if (!acts || acts.querySelector('.wk-tf-btn-wrap')) return;
    var wrap = document.createElement('span'); wrap.className = 'wk-tf-btn-wrap';
    var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'wiki-editor-btn'; btn.id = 'wikiEditorTitleFont'; btn.textContent = 'Аа Шрифт заголовков';
    btn.title = 'Шрифт и размер заголовков всех статей';
    btn.addEventListener('click', function (e) { e.stopPropagation(); popover(wrap); });
    wrap.appendChild(btn);
    var close = acts.querySelector('#wikiEditorClose');
    acts.insertBefore(wrap, close || null);
  }
  var pend = 0;
  new MutationObserver(function () { if (!pend) pend = requestAnimationFrame(function () { pend = 0; mount(); }); }).observe(document.body, { childList: true, subtree: true });
  mount();
  document.addEventListener('click', function (e) { var p = document.querySelector('.wk-tf-pop'); if (p && !p.contains(e.target) && !e.target.closest('#wikiEditorTitleFont')) p.remove(); });
})();
