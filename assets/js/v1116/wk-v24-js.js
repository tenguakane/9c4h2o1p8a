/* wk-static-js v1116: wk-v24-js */

(function () {
  'use strict';
  var KEY = 'onePieceWikiProgressViewV1';
  function view() { try { return localStorage.getItem(KEY) === 'scale' ? 'scale' : 'grid'; } catch (e) { return 'grid'; } }
  function setView(v) { try { localStorage.setItem(KEY, v); } catch (e) {} apply(true); }
  var seen = false;
  function parseTitles(txt) {
    var out = {}, n = 0, dates = {};
    String(txt || '').split(/\r?\n/).forEach(function (l) {
      var m = l.match(/^\s*(?:серия|глава|episode|chapter|ep\.?|ch\.?)?\s*#?\s*(\d{1,4})\s*(?:[.):;\-–—|\t]+|\s)\s*(.+?)\s*$/i);
      if (m && m[2] && !/^\d+$/.test(m[2])) { var t = m[2], dm = t.match(/\s[—–-]\s*(\d{1,2}\s+[а-яё]+\s+\d{4})\s*(?:\([^)]*\))?\s*$/i); if (dm) { dates[m[1]] = dm[1]; t = t.slice(0, dm.index).trim(); } out[m[1]] = t.replace(/^["«“]|["»”]$/g, ''); n++; }
    });
    return { map: out, n: n, dates: dates };
  }
  function toggleTitles(pane) {
    var box = pane.querySelector(':scope > .wk-pg-titles');
    if (box) { box.remove(); return; }
    box = document.createElement('div'); box.className = 'wk-pg-titles';
    var cur = {}; try { cur = JSON.parse(localStorage.getItem('onePieceWikiUnitTitlesV1') || '{}'); } catch (e) {}
    box.innerHTML = '<div class="wk-pg-tt"><b>Названия для подсказок</b><span>Вставь список: каждая строка — «номер, название», например «1. Я Луффи!» или «1 — Я Луффи!». Одно название можно задать или поправить по номеру, в том числе для серий и глав, которые ещё не вышли или не пройдены. Увидишь их только у уже пройденных.</span></div>'
      + '<div class="wk-pg-trow"><label><input type="radio" name="wkpgk" value="episodes" checked> Серии аниме</label><label><input type="radio" name="wkpgk" value="chapters"> Главы манги</label><span class="wk-pg-cnt"></span></div>'
      + '<div class="wk-pg-trow wk-pg-one"><input type="number" min="1" max="9999" inputmode="numeric" placeholder="№" data-t-n><input type="text" maxlength="160" placeholder="Название (для одной главы или серии, в том числе будущей)" data-t-one><button type="button" data-t-set>Задать</button><button type="button" data-t-del>Убрать</button></div>'
      + '<textarea rows="8" placeholder="1. Название&#10;2. Название&#10;3. Название"></textarea>'
      + '<div class="wk-pg-trow"><button type="button" data-t-save>Сохранить</button><button type="button" data-t-clear>Удалить сохранённые</button><span class="wk-pg-msg"></span></div>';
    var bar = pane.querySelector(':scope > .wk-pg-bar'); bar.after(box);
    var ta = box.querySelector('textarea'), msg = box.querySelector('.wk-pg-msg'), cnt = box.querySelector('.wk-pg-cnt');
    function kindNow() { return box.querySelector('input[name="wkpgk"]:checked').value; }
    function stat() { var k = kindNow(), c = Object.keys(cur[k] || {}).length; var emb = {}; try { emb = JSON.parse(document.getElementById('wikiUnitTitles').textContent || '{}')[k] || {}; } catch (e) {} cnt.textContent = 'сохранено названий: ' + (c + Object.keys(emb).length); }
    box.addEventListener('change', stat); stat();
    var nIn = box.querySelector('[data-t-n]'), oIn = box.querySelector('[data-t-one]');
    function curTitle() { var k = kindNow(), n = String(parseInt(nIn.value, 10) || ''); if (!n) return ''; if (cur[k] && Object.prototype.hasOwnProperty.call(cur[k], n)) return cur[k][n]; var emb = {}; try { emb = JSON.parse(document.getElementById('wikiUnitTitles').textContent || '{}')[k] || {}; } catch (e) {} return emb[n] || ''; }
    function one(n, t) {
      var k = kindNow(); cur[k] = cur[k] || {}; cur[k][n] = t;
      try { localStorage.setItem('onePieceWikiUnitTitlesV1', JSON.stringify(cur)); } catch (er) {}
      try { var node = document.getElementById('wikiUnitTitles'), d = JSON.parse(node.textContent || '{}'); d[k] = d[k] || {}; if (t) d[k][n] = t; else delete d[k][n]; node.textContent = JSON.stringify(d); } catch (er) {}
      if (window.__wkUnitTitlesReset) window.__wkUnitTitlesReset();
      stat(); seen = false; apply(true);
    }
    nIn.addEventListener('input', function () { oIn.value = curTitle(); });
    box.addEventListener('change', function (e) { if (e.target.name === 'wkpgk') oIn.value = curTitle(); });
    box.addEventListener('click', function (e) {
      var k = kindNow();
      if (e.target.closest('[data-t-set]')) {
        var n1 = String(parseInt(nIn.value, 10) || ''), t1 = oIn.value.trim();
        if (!n1) { msg.textContent = 'Укажи номер.'; return; } if (!t1) { msg.textContent = 'Впиши название или нажми «Убрать».'; return; }
        one(n1, t1); msg.textContent = 'Сохранено: №' + n1; return;
      }
      if (e.target.closest('[data-t-del]')) {
        var n2 = String(parseInt(nIn.value, 10) || ''); if (!n2) { msg.textContent = 'Укажи номер.'; return; }
        one(n2, ''); oIn.value = ''; msg.textContent = 'Убрано: №' + n2; return;
      }
      if (e.target.closest('[data-t-save]')) {
        var r = parseTitles(ta.value); if (!r.n) { msg.textContent = 'Не нашёл строк вида «номер название».'; return; }
        cur[k] = Object.assign({}, cur[k] || {}, r.map); var dk = k === 'chapters' ? 'chapterDates' : 'episodeDates'; if (Object.keys(r.dates).length) cur[dk] = Object.assign({}, cur[dk] || {}, r.dates);
        try { localStorage.setItem('onePieceWikiUnitTitlesV1', JSON.stringify(cur)); } catch (er) {}
        try { var node = document.getElementById('wikiUnitTitles'), d = JSON.parse(node.textContent || '{}'); d[k] = Object.assign({}, d[k] || {}, r.map); if (Object.keys(r.dates).length) d[dk] = Object.assign({}, d[dk] || {}, r.dates); node.textContent = JSON.stringify(d); } catch (er) {}
        if (window.__wkUnitTitlesReset) window.__wkUnitTitlesReset();
        msg.textContent = 'Сохранено: ' + r.n; ta.value = ''; stat(); seen = false; apply(true);
      } else if (e.target.closest('[data-t-clear]')) {
        delete cur[k]; try { localStorage.setItem('onePieceWikiUnitTitlesV1', JSON.stringify(cur)); } catch (er) {}
        try { var nd = document.getElementById('wikiUnitTitles'), dd = JSON.parse(nd.textContent || '{}'); dd[k] = {}; nd.textContent = JSON.stringify(dd); } catch (er) {}
        if (window.__wkUnitTitlesReset) window.__wkUnitTitlesReset();
        msg.textContent = 'Удалено'; stat(); seen = false; apply(true);
      }
    });
  }
  function apply(force) {
    var pane = document.getElementById('cabinPaneStoryline'); if (!pane) return;
    var bar = pane.querySelector(':scope > .wk-pg-bar'), host = pane.querySelector(':scope > .wk-pg-grid');
    if (!bar) {
      var head = pane.querySelector(':scope > .cabin-panel-head');
      bar = document.createElement('div'); bar.className = 'wk-pg-bar';
      bar.innerHTML = '<button type="button" data-pgv="grid">🟩 Сетка</button><button type="button" data-pgv="scale">📏 Шкала</button><button type="button" data-pgv-titles style="margin-left:auto">📝 Названия серий и глав</button>';
      if (head && head.nextSibling) pane.insertBefore(bar, head.nextSibling); else pane.appendChild(bar);
      host = document.createElement('div'); host.className = 'wk-pg-grid'; host.id = 'wkPgGrid';
      bar.after(host); force = true;
    }
    /* панель могла прийти уже готовой из HTML-файла, тогда обработчика на ней нет */
    if (!bar.__pgL) { bar.__pgL = 1; bar.addEventListener('click', function (e) { if (e.target.closest('[data-pgv-titles]')) { toggleTitles(pane); return; } var b = e.target.closest('[data-pgv]'); if (b) setView(b.getAttribute('data-pgv')); }); }
    var v = view();
    pane.classList.toggle('wk-pg-is-grid', v === 'grid');
    [].forEach.call(bar.querySelectorAll('[data-pgv]'), function (b) { b.classList.toggle('is-on', b.getAttribute('data-pgv') === v); });
    host.hidden = v !== 'grid';
    var p = pane.querySelector(':scope > .cabin-panel-head p'); if (p && !p.dataset.orig) p.dataset.orig = p.textContent;
    if (p) p.textContent = v === 'grid' ? 'Каждый квадрат — серия или глава. Наведи на квадрат, чтобы увидеть название.' : p.dataset.orig;
    if (v === 'grid' && !pane.hidden && window.__wkRenderWatchGrid && (force || !seen || !host.firstChild)) { seen = true; try { window.__wkRenderWatchGrid(host); } catch (e) { console.warn('pg', e); } }
    if (pane.hidden) seen = false;
  }
  setInterval(function () { try { apply(false); } catch (e) {} }, 700);
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('[data-cabin-tab="storyline"]')) setTimeout(function () { seen = false; apply(true); }, 60); }, true);
})();
