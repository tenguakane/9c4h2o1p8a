/* wk-static-js v1118: wiki-editor-comfort */

(function () {
  var tab = 'main';
  var CTX = ['arc', 'saga', 'arc_anime', 'saga_anime'];
  var TS_KEYS = ['person2_from_chapter', 'person2_from_episode', 'person2_link', 'nickname2', 'status2', 'ts_fruit_article_id', 'ts_ship', 'ts_flag'];
  function q(f, k) { return f.querySelector('[data-field="' + k + '"]'); }
  function isStory(f) { return !!q(f, 'chapters'); }
  function tsCount(f) { return TS_KEYS.filter(function (k) { var el = q(f, k); return el && String(el.value || '').trim() && !/^person2_from/.test(k); }).length; }
  function setTab(f, t) {
    tab = t; f.setAttribute('data-wk-tab', t);
    f.querySelectorAll('.wk-ed-tabs button').forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-tab') === t); });
  }
  function tabsBar(f) {
    // Вкладка «Таймскип» убрана: форма всегда в режиме «Основное», разделы таймскипа скрыты (данные не трогаем).
    if (!q(f, 'person2_link')) return;
    var old = f.querySelector('.wk-ed-tabs'); if (old) old.remove();
    tab = 'main'; f.setAttribute('data-wk-tab', 'main'); return;
    var bar = document.createElement('div'); bar.className = 'wk-ed-tabs';
    bar.innerHTML = '<button type="button" data-tab="main">📋 Основное</button><button type="button" data-tab="ts">⏳ Таймскип <span class="wk-ts-count"></span></button><small>Во вкладке «Таймскип» — только то, что меняется спустя два года. В статье всё объединится, когда человек дойдёт до порога.</small>';
    var anchor = f.querySelector('.wiki-editor-form-title') || f.firstChild;
    anchor.parentNode.insertBefore(bar, anchor.nextSibling);
    bar.querySelectorAll('button').forEach(function (b) { b.addEventListener('click', function () { setTab(f, b.getAttribute('data-tab')); f.scrollTop = 0; var sc = f.closest('.wiki-editor-main'); if (sc) sc.scrollTop = 0; }); });
    // Разделы таймскипа всегда раскрыты.
    f.querySelectorAll('.wiki-editor-section[data-wk-group="ts"].collapsed').forEach(function (sec) { sec.classList.remove('collapsed'); var h = sec.querySelector('[aria-expanded]'); if (h) h.setAttribute('aria-expanded', 'true'); });
    setTab(f, tab); updCount(f);
  }
  function updCount(f) { var c = f.querySelector('.wk-ts-count'); if (c) { var n = tsCount(f); c.textContent = n ? n : ''; c.hidden = !n; } }
  // Сага и арка считаются сами — прячем поля, показываем короткую справку.
  function typeOf(f) { var t = document.querySelector('#wikiEditorTabs .wiki-editor-tab.active[data-type]'); return t ? t.getAttribute('data-type') : ''; }
  function filmHint(f) {
    var film = window.__wikiFormFilm ? window.__wikiFormFilm(f, typeOf(f)) : null;
    ['chapter', 'episode', 'appearance', 'appearance_chapter', 'appearance_episode', 'chapters', 'episodes'].forEach(function (k) {
      var el = q(f, k); if (!el) return;
      if (el.__wkPh === undefined) el.__wkPh = el.placeholder || '';
      el.placeholder = film ? 'не нужно — это фильм' : el.__wkPh;
      var box = el.closest('[data-editor-field], .wiki-editor-field'); if (box) box.classList.toggle('wk-film-optional', !!film);
    });
    if (isStory(f)) {
      var ch = q(f, 'chapters'), box = ch && ch.closest('[data-editor-field], .wiki-editor-field');
      var note = f.querySelector('.wk-film-note');
      if (film && box) { if (!note) { note = document.createElement('div'); note.className = 'wk-ctx-note wk-film-note'; box.parentNode.insertBefore(note, box); } note.innerHTML = '<span>🎬</span><span>Это фильм — главы, эпизоды и персонажей можно не указывать. Статья откроется, когда человек отметит фильм просмотренным.</span>'; }
      else if (note) note.remove();
    }
    return film;
  }
  function ctxNote(f) {
    if (typeOf(f) === 'card') { f.classList.remove('wk-hide-ctx'); var cn = f.querySelector('.wk-ctx-note'); if (cn) cn.remove(); return; }
    var film = filmHint(f);
    if (isStory(f)) { f.classList.remove('wk-hide-ctx'); return; }
    var first = null; CTX.forEach(function (k) { var el = q(f, k); if (el && !first) first = el.closest('.wiki-editor-field, [data-editor-field]'); });
    if (!first) return;
    f.classList.add('wk-hide-ctx');
    var note = f.querySelector('.wk-ctx-note');
    if (!note) { note = document.createElement('div'); note.className = 'wk-ctx-note'; first.parentNode.insertBefore(note, first); }
    var v = function (k) { var el = q(f, k); return el ? String(el.value || '').trim() : ''; };
    var part = function (arc, saga) { return [arc ? 'арка «' + arc + '»' : '', saga ? 'сага «' + saga + '»' : ''].filter(Boolean).join(', '); };
    var m = part(v('arc'), v('saga')), a = part(v('arc_anime'), v('saga_anime'));
    var txt = m && a && m === a ? m : [m ? 'манга: ' + m : '', a ? 'аниме: ' + a : ''].filter(Boolean).join(' · ');
    var tp = typeOf(f);
    var nh = film
      ? '<span>🎬</span><span>' + (tp === 'character' ? 'Персонаж' : tp === 'reward' ? 'Награда' : 'Статья') + ' из фильма «' + String(film.name).replace(/[<>&]/g, '') + '» — глава, эпизод, связи и арки не нужны. Статья откроется, когда человек отметит фильм просмотренным.</span>'
      : '<span>🧭</span><span>' + (txt ? 'Сюжет определится сам: ' + txt.replace(/[<>&]/g, '') : 'Сага и арка определятся сами, когда будут указаны глава или эпизод появления.' + (tp === 'character' ? ' Если персонаж из фильма — выбери фильм в поле «🎬 Из фильма».' : '')) + '</span>';
    if (note.__h !== nh) { note.__h = nh; note.innerHTML = nh; }
    note.classList.toggle('wk-film-note', !!film);
  }
  // Кнопки масштаба под каждым превью кадрирования (для телефона, где нет колеса).
  function cropTools(f) {
    f.querySelectorAll('.wiki-character-crop-preview').forEach(function (pv) {
      if (pv.__wkTools) return; pv.__wkTools = true;
      var ed = pv.closest('.wiki-character-crop-editor'); if (!ed) return;
      var r = ed.querySelectorAll('input[type="range"]'); var y = r[0], x = r[1], z = r[2];
      var bar = document.createElement('div'); bar.className = 'wk-crop-tools';
      bar.innerHTML = '<button type="button" data-z="-10" aria-label="Отдалить">−</button><output></output><button type="button" data-z="10" aria-label="Приблизить">＋</button><button type="button" data-reset title="Сбросить кадр">⟲</button><small>тяни фото, колесо — масштаб</small>';
      pv.parentNode.insertBefore(bar, pv.nextSibling);
      var out = bar.querySelector('output');
      function set(inp, v) { if (!inp) return; inp.value = v; inp.dispatchEvent(new Event('input', { bubbles: true })); inp.dispatchEvent(new Event('change', { bubbles: true })); }
      function show() { out.textContent = (z ? z.value : 100) + '%'; }
      bar.querySelectorAll('[data-z]').forEach(function (b) { b.addEventListener('click', function () { if (!z) return; var n = Math.max(Number(z.min) || 100, Math.min(Number(z.max) || 250, (Number(z.value) || 100) + Number(b.getAttribute('data-z')))); set(z, n); show(); }); });
      bar.querySelector('[data-reset]').addEventListener('click', function () { set(y, 50); set(x, 50); set(z, 100); show(); });
      [y, x, z].forEach(function (inp) { if (inp) inp.addEventListener('input', show); });
      show();
    });
  }
  function run() {
    var f = document.getElementById('wikiEditorForm'); if (!f) return;
    if (!q(f, 'person2_link')) f.removeAttribute('data-wk-tab');
    tabsBar(f); ctxNote(f); cropTools(f);
  }
  window.__wkEditorActive1118(run, false);
  document.addEventListener('input', function (e) {
    var f = e.target && e.target.closest && e.target.closest('#wikiEditorForm'); if (!f) return;
    setTimeout(function () { ctxNote(f); updCount(f); }, 0);
  });
  document.addEventListener('change', function (e) { var f = e.target && e.target.closest && e.target.closest('#wikiEditorForm'); if (f) setTimeout(function () { ctxNote(f); updCount(f); }, 0); });
})();
