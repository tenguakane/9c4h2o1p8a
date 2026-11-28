/* wk-static-js v1115: wiki-editor-fill */

(function () {
  // Индикатор заполненности статей + фильтр «незаполненные» + кнопка «сделать связи двусторонними».
  function arr(type) { try { return { character: characters, story: storyArcs, reward: rewards, fruit: fruits, useful: usefulArticles }[type] || []; } catch (e) { return []; } }
  function filled(v) { if (Array.isArray(v)) return v.length > 0; if (typeof v === 'number') return v > 0; return v != null && String(v).trim() !== '' && String(v).trim() !== 'Нет'; }
  function list(v) { return Array.isArray(v) ? v : String(v || '').split(/[,;\n]+/).map(function (x) { return x.trim(); }).filter(Boolean); }
  function arcPh(v) { if (Array.isArray(v)) return v.some(function (x) { return x && x.u; }); try { var j = JSON.parse(String(v || '[]')); return Array.isArray(j) && j.some(function (x) { return x && x.u; }); } catch (e) { return false; } }
  var inArc = null;
  function arcSet() { if (inArc) return inArc; inArc = {}; arr('story').forEach(function (a) { list((a.__wikiRaw || a).characters).forEach(function (id) { inArc[id] = 1; }); }); setTimeout(function () { inArc = null; }, 3000); return inArc; }
  var RULES = {
    character: [['Фото', ['person_link'], function (g) { return filled(g('person_link')) || arcPh(g('arc_photos')); }], ['Описание', ['description'], function (g) { return filled(g('description')) || filled(g('__at')); }], ['Глава или эпизод', ['chapter', 'episode']], ['Статус', ['status']], ['Связи или арки', ['connect'], function (g, id) { return filled(list(g('connect'))) || !!arcSet()[id]; }]],
    story: [['Картинка', ['image']], ['Описание', ['description']], ['Главы или эпизоды', ['chapters', 'episodes']], ['Персонажи', ['characters'], function (g) { return list(g('characters')).length > 0; }], ['Ключевые события', ['key']]],
    fruit: [['Картинка', ['image']], ['Описание', ['description']], ['Тип', ['type']], ['Владелец', ['owner']], ['Глава или эпизод', ['appearance', 'episode']]],
    useful: [['Картинка', ['image']], ['Описание', ['description']], ['Категория', ['type']], ['Связи', ['connect'], function (g) { return list(g('connect')).length > 0; }]],
    reward: [['Персонаж', ['character_id']], ['Сумма', ['reward'], function (g) { return Number(String(g('reward') || '').replace(/\D+/g, '')) > 0; }], ['Фото плаката', ['reward_image'], function (g) { if (filled(g('reward_image'))) return true; var c = arr('character').find(function (x) { return String(x.id) === String(g('character_id')); }); var cr = c && (c.__wikiRaw || c); return !!(cr && (filled(cr.person_link) || filled(cr.person2_link))); }], ['Глава или эпизод', ['appearance_chapter', 'appearance_episode']]]
  };
  window.__wikiReqKeys = function (type) { return (RULES[type] || []).map(function (r) { return r[1][0]; }); };
  var TIME_KEYS = ['chapter', 'appearance', 'appearance_chapter', 'chapters'];
  var FILM_SKIP = ['connect', 'characters'];
  function check(type, get, id, film) {
    var rules = RULES[type] || [], miss = [];
    rules.forEach(function (r) {
      if (film && (TIME_KEYS.indexOf(r[1][0]) >= 0 || FILM_SKIP.indexOf(r[1][0]) >= 0)) return; // фильм — чистый филлер: глава/эпизод, связи и арки не нужны
      var ok = r[2] ? r[2](get, id) : r[1].some(function (k) { return filled(get(k)); }); if (!ok) miss.push({ label: r[0], key: r[1][0] });
    });
    return { total: rules.length, done: rules.length - miss.length, miss: miss, film: film || null };
  }
  function filmOf(type, rec) { try { return window.__wikiFilmOf ? window.__wikiFilmOf(type, rec) : null; } catch (e) { return null; } }
  // Необязательные поля, которые часто забывают.
  var SOFT = {
    // 4-й элемент — когда подсказка «сильная» (видна и в списке): по статусу персонажа.
    character: [['Прозвище', 'nickname', ['nickname', 'nickname2']], ['Плод', 'fruit_article_id', ['fruit_article_id', 'fruit2_article_id', 'ts_fruit_article_id', 'fruit'], /фруктовик/i], ['Корабль', 'ship_article_id', ['ship_article_id', 'ship2_article_id'], /капитан/i], ['Команда', 'team_article_id', ['team_article_id'], /пират|капитан/i]],
    story: [['Связи', 'connect', ['connect']]],
    fruit: [['Связи', 'connect', ['connect']]]
  };
  function soft(type, get, notNeeded, film) {
    var skip = list(notNeeded); if (film) skip = skip.concat(['connect']);
    var st = String(get('status') || '') + ',' + String(get('status2') || '');
    return (SOFT[type] || []).filter(function (r) { return skip.indexOf(r[1]) < 0 && !r[2].some(function (k) { return filled(get(k)); }); }).map(function (r) { return { label: r[0], key: r[1], strong: !!(r[3] && r[3].test(st)) }; });
  }
  window.__wikiMaybeForgot = function (type, rec) { var raw = rec && (rec.__wikiRaw || rec); return soft(type, function (k) { return raw ? raw[k] : ''; }, rec && rec.not_needed, filmOf(type, rec)); };
  window.__wikiCompleteness = function (type, rec) { var raw = rec && (rec.__wikiRaw || rec); return check(type, function (k) { if (k === '__at') return raw ? Object.keys(raw).filter(function (x) { return /^at_/.test(x) && filled(raw[x]); }).join() : ''; return raw ? raw[k] : ''; }, rec && rec.id, filmOf(type, rec)); };
  function level(c) { return c.done === c.total ? 'ok' : c.done >= c.total - 1 ? 'mid' : 'low'; }
  function activeType() { var t = document.querySelector('#wikiEditorTabs .wiki-editor-tab.active[data-type]'); return t ? t.getAttribute('data-type') : ''; }
  var onlyIncomplete = false;
  function rows() {
    var type = activeType(); if (!type || !RULES[type]) return;
    var listEl = document.getElementById('wikiEditorList'); if (!listEl) return;
    var hidden = 0, shown = 0;
    listEl.querySelectorAll('.wiki-editor-record[data-id]').forEach(function (row) {
      var rec = arr(type).find(function (x) { return String(x.id) === row.getAttribute('data-id'); });
      if (!rec) return;
      var c = window.__wikiCompleteness(type, rec), sig = c.done + '/' + c.total;
      var b = row.querySelector('.wk-fill');
      if (!b || b.getAttribute('data-sig') !== sig) {
        if (!b) { b = document.createElement('span'); b.className = 'wk-fill'; row.insertBefore(b, row.lastElementChild && row.children.length > 2 ? row.lastElementChild : null); }
        b.setAttribute('data-sig', sig); b.className = 'wk-fill ' + level(c);
        b.style.setProperty('--p', Math.round(c.done / c.total * 100));
        b.textContent = c.done === c.total ? '' : c.done + '/' + c.total; b.hidden = c.done === c.total;
        b.title = c.done === c.total ? 'Статья заполнена' : 'Не хватает: ' + c.miss.map(function (m) { return m.label; }).join(', ');
      }
      var mf = window.__wikiMaybeForgot(type, rec).filter(function (m) { return m.strong; }), q = row.querySelector('.wk-maybe');
      if (mf.length) {
        if (!q) { q = document.createElement('span'); q.className = 'wk-maybe'; q.textContent = '?'; row.insertBefore(q, b); }
        q.title = 'Возможно, забыли: ' + mf.map(function (m) { return m.label.toLowerCase(); }).join(', ');
      } else if (q) q.remove();
      var full = c.done === c.total;
      row.classList.toggle('wk-fill-hide', onlyIncomplete && full);
      if (onlyIncomplete && full) hidden++; else shown++;
    });
    // Переключатель «незаполненные» в строке «Показано N из M».
    var meta = document.getElementById('wikiEditorListMeta');
    if (meta) {
      var tg = document.getElementById('wkFillToggle');
      if (!tg) { tg = document.createElement('button'); tg.type = 'button'; tg.id = 'wkFillToggle'; tg.addEventListener('click', function () { onlyIncomplete = !onlyIncomplete; rows(); }); }
      if (tg.parentNode !== meta) meta.appendChild(tg);
      var incomplete = arr(type).filter(function (r) { var c = window.__wikiCompleteness(type, r); return c.done < c.total; }).length;
      tg.className = onlyIncomplete ? 'on' : '';
      tg.textContent = onlyIncomplete ? '✕ только незаполненные (' + shown + ')' : '◔ незаполненных: ' + incomplete;
    }
  }
  // Плашка в шапке формы — считается по тому, что сейчас в полях.
  function formChip() {
    var f = document.getElementById('wikiEditorForm'); if (!f || !f.querySelector('[data-field="id"]')) return;
    var type = activeType(); if (!RULES[type]) return;
    var get = function (k) { if (k === '__at') return [].slice.call(f.querySelectorAll('[data-field^="at_"]')).map(function (x) { return x.value; }).join('').trim(); var el = f.querySelector('[data-field="' + k + '"]'); if (!el) return ''; if (el.type === 'checkbox') return el.checked; if (el.multiple) return [].slice.call(el.selectedOptions).map(function (o) { return o.value; }); return el.value; };
    var film = formFilm(f, type);
    var c = check(type, get, (f.querySelector('[data-field="id"]') || {}).value, film);
    var chip = f.querySelector('.wk-fill-chip');
    var host = f.querySelector('.wiki-editor-form-title > div') || f.querySelector('.wiki-editor-form-title');
    if (!host) return;
    if (!chip) { chip = document.createElement('div'); chip.className = 'wk-fill-chip'; host.appendChild(chip); }
    var idv = (f.querySelector('[data-field="id"]') || {}).value;
    var rec = (arr(type) || []).find(function (x) { return String(x.id) === String(idv); });
    var mf = soft(type, get, rec && rec.not_needed, film);
    var sig = c.done + '/' + c.total + c.miss.map(function (m) { return m.key; }).join() + '|' + mf.map(function (m) { return m.key; }).join() + '|' + (c.film ? c.film.name : '');
    if (chip.getAttribute('data-sig') === sig) return;
    chip.setAttribute('data-sig', sig); chip.className = 'wk-fill-chip ' + level(c);
    chip.innerHTML = '<span class="wk-fill ' + level(c) + '" style="--p:' + Math.round(c.done / c.total * 100) + '">' + (c.done === c.total ? '✓' : c.done + '/' + c.total) + '</span>' +
      (c.film ? '<span class="wk-film-tag" title="Глава, эпизод, связи и арки не нужны: статья откроется, когда человек отметит фильм просмотренным">🎬 ' + String(c.film.name).replace(/[<>&]/g, '') + '</span>' : '') +
      (c.miss.length ? '<span>Не хватает:</span>' + c.miss.map(function (m) { return '<button type="button" data-go="' + m.key + '">' + m.label + '</button>'; }).join('') : '<span>Всё основное заполнено</span>') +
      (mf.length ? '<span class="wk-mf"><span>🤔 Возможно, забыли:</span>' + mf.map(function (m) { return '<span class="wk-mf-item' + (m.strong ? ' strong' : '') + '" title="' + (m.strong ? 'Скорее всего забыли — судя по статусу' : 'Может и не нужно') + '"><button type="button" data-go="' + m.key + '">' + m.label + '</button><button type="button" class="wk-mf-x" data-skip="' + m.key + '" title="Этой статье не нужно — больше не напоминать">не нужно</button></span>'; }).join('') + '</span>' : '');
    chip.querySelectorAll('[data-skip]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (!rec || !window.__wikiSetNotNeeded) return;
        var cur = list(rec.not_needed); cur.push(b.getAttribute('data-skip'));
        window.__wikiSetNotNeeded(type, rec.id, cur.filter(function (x, i, a) { return a.indexOf(x) === i; }));
        chip.removeAttribute('data-sig'); formChip(); rows();
      });
    });
    chip.querySelectorAll('[data-go]').forEach(function (b) {
      b.addEventListener('click', function () {
        var key = b.getAttribute('data-go'), field = f.querySelector('[data-editor-field="' + key + '"]') || (f.querySelector('[data-field="' + key + '"]') || {}).closest && f.querySelector('[data-field="' + key + '"]').closest('[data-editor-field], .wiki-editor-field');
        if (!field) return;
        if (field.hidden) field.hidden = false;
        var sec = field.closest('.wiki-editor-section'); if (sec && sec.classList.contains('collapsed')) { var h = sec.querySelector('[data-toggle-section]'); if (h) h.click(); }
        if (f.getAttribute('data-wk-tab') === 'ts') { var t = f.querySelector('.wk-ed-tabs [data-tab="main"]'); if (t) t.click(); }
        field.scrollIntoView({ block: 'center', behavior: 'smooth' });
        var inp = field.querySelector('input:not([type=hidden]),textarea,select'); if (inp) setTimeout(function () { try { inp.focus({ preventScroll: true }); } catch (e) {} }, 300);
        field.classList.add('wk-flash'); setTimeout(function () { field.classList.remove('wk-flash'); }, 1400);
      });
    });
  }
  // Фильм по тому, что сейчас в форме (для персонажа — поле «Из фильма», для арки — галочка «Это фильм»).
  function formFilm(f, type) {
    if (type !== 'character') { var sel0 = f.querySelector('[data-field="movie_id"]'); if (sel0 && sel0.value) { var o0 = sel0.options[sel0.selectedIndex]; return { id: sel0.value, name: o0 ? o0.textContent : sel0.value }; } }
    if (type === 'character') { var sel = f.querySelector('[data-field="movie_id"]'); if (sel && sel.value) { var o = sel.options[sel.selectedIndex]; return { id: sel.value, name: o ? o.textContent : sel.value }; } return null; }
    if (type === 'story') { var m = f.querySelector('[data-field="movie"]'), sg = f.querySelector('[data-field="saga"]'); if ((m && m.checked) || (sg && String(sg.value).trim() === 'Полнометражные фильмы')) return { id: '', name: 'фильм' }; return null; }
    var idv = (f.querySelector('[data-field="id"]') || {}).value, rec = arr(type).find(function (x) { return String(x.id) === String(idv); });
    if (type === 'reward' || type === 'fruit') {
      var cid = (f.querySelector('[data-field="' + (type === 'reward' ? 'character_id' : 'owner') + '"]') || {}).value;
      if (cid) { var ch = arr('character').find(function (x) { return String(x.id) === String(String(cid).split(/[,;]/)[0].trim()); }); var fm = ch && filmOf('character', ch); if (fm) return fm; }
    }
    return rec ? filmOf(type, rec) : null;
  }
  window.__wikiFormFilm = formFilm;
  // Пункт в меню «Данные».
  function mutualBtn() {
    var menu = document.querySelector('#wikiEditorOverlay .wk-ed-menu'); if (!menu || menu.querySelector('#wkMutualLinks')) return;
    var b = document.createElement('button'); b.type = 'button'; b.id = 'wkMutualLinks'; b.className = 'wiki-editor-btn'; b.textContent = '↔ Сделать все связи двусторонними';
    b.title = 'Если статья A ссылается на B, у B появится ссылка на A. Ничего не удаляется.';
    b.addEventListener('click', function () {
      if (!window.__wikiMakeLinksMutual) return;
      if (!confirm('Пройтись по всем статьям и добавить обратные связи?\n\nЕсли A связана с B, то у B появится связь с A. Существующие связи не удаляются.')) return;
      var n = window.__wikiMakeLinksMutual();
      alert(n ? 'Готово: добавлено обратных связей — ' + n + '.' : 'Все связи уже двусторонние.');
    });
    menu.appendChild(b);
  }
  var pend = 0;
  function run() { pend = 0; var o = document.getElementById('wikiEditorOverlay'); if (!o || !o.classList.contains('open')) return; rows(); formChip(); mutualBtn(); }
  new MutationObserver(function (muts) {
    for (var i = 0; i < muts.length; i++) { var t = muts[i].target; if (t && t.closest && (t.closest('.wk-fill-chip') || (t.classList && t.classList.contains('wk-fill')))) continue; if (!pend) pend = requestAnimationFrame(run); return; }
  }).observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener('input', function (e) { if (e.target.closest && e.target.closest('#wikiEditorForm')) setTimeout(formChip, 0); });
  document.addEventListener('change', function (e) { if (e.target.closest && e.target.closest('#wikiEditorForm')) setTimeout(formChip, 0); });
})();
