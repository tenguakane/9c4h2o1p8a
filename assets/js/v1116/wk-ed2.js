/* wk-static-js v1116: wk-ed2 */

(function () {
  var KEY = 'wkEdPvOn';
  function mob() { return window.innerWidth <= 900; }
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) {} return null; }
  function missingKeys(f) {
    var chip = f.querySelector('.wk-fill-chip'); if (!chip) return [];
    return [].slice.call(chip.children).filter(function (b) { return b.matches && b.matches('button[data-go]'); }).map(function (b) { return b.getAttribute('data-go'); });
  }
  function secInfo(sec, miss) {
    var n = 0;
    sec.querySelectorAll('.wiki-editor-field[data-editor-field]').forEach(function (fd) { if (miss.indexOf(fd.getAttribute('data-editor-field')) >= 0) n++; });
    var any = [].some.call(sec.querySelectorAll('input:not([type=checkbox]):not([type=hidden]):not([type=range]),textarea,select'), function (i) {
      if (i.tagName === 'SELECT') return i.selectedIndex > 0 && i.value;
      return i.value && String(i.value).trim();
    });
    return { n: n, st: n ? 'miss' : (any ? 'ok' : 'empty') };
  }
  function build() {
    var f = document.getElementById('wikiEditorForm');
    if (!f || !f.querySelector('[data-field="id"]')) return;
    var lay = f.querySelector('.wiki-editor-layout'); if (!lay) return;
    var body = lay.parentElement && lay.parentElement.classList.contains('wk-ed-body') ? lay.parentElement : null;
    if (!body) {
      body = document.createElement('div'); body.className = 'wk-ed-body';
      lay.parentNode.insertBefore(body, lay);
      var toc = document.createElement('nav'); toc.className = 'wk-toc'; toc.setAttribute('aria-label', 'Разделы статьи');
      body.appendChild(toc); body.appendChild(lay);
      var hasFx = !!f.querySelector('[data-wk-fx]') || !!f.querySelector('[data-field="article_id"]');
      if (hasFx) {
        var pv = document.createElement('aside'); pv.id = 'wkEdPv'; pv.setAttribute('aria-label', 'Предпросмотр карточки');
        if (!f.querySelector('[data-field="article_id"]')) pv.classList.add('wk-pv-nodeck');
        pv.innerHTML = '<div class="wk-edpv-h"><b>Как увидит читатель</b><button type="button" data-pvx title="Закрыть">✕</button></div>' +
          [['cat', 'В каталоге'], ['deck', 'В колоде'], ['hero', 'Витрина']].map(function (p) { return '<figure class="wk-lk is-' + p[0] + (p[0] === 'deck' ? ' is-cat' : '') + '"><div class="wk-lk-card"><img class="wk-lk-img" alt=""><div class="wk-lk-txt"><div class="wk-lk-title card-title"></div><span class="wk-lk-chip"></span></div></div><figcaption>' + p[1] + '</figcaption></figure>'; }).join('') +
          '<div class="wk-pvs"><label>Фото для превью<select data-pvsrc><option value="">Как на сайте</option></select></label>' +
          '<div class="wk-pvs-b"><button type="button" data-pvup>＋ Своё фото</button><button type="button" data-pvurl>🔗 По ссылке</button><input type="file" accept="image/*" data-pvfile hidden></div>' +
          '<div class="wk-pvs-c" hidden><label class="wk-pv-sl">Масштаб <output data-pvo="z"></output><input type="range" min="100" max="250" step="5" data-pvr="z"></label><label class="wk-pv-sl">По горизонтали <output data-pvo="x"></output><input type="range" min="0" max="100" step="1" data-pvr="x"></label><label class="wk-pv-sl">По вертикали <output data-pvo="y"></output><input type="range" min="0" max="100" step="1" data-pvr="y"></label><small data-pvnote></small></div></div>';
        if (window.__wkPvBind) window.__wkPvBind(pv, f);
        body.appendChild(pv);
        pv.querySelectorAll('.wk-lk-card').forEach(function (c) { c.addEventListener('pointerenter', function () { c.classList.add('wk-live', 'is-moving'); }); c.addEventListener('pointerleave', function () { c.classList.remove('wk-live', 'is-moving'); }); });
        var acts = f.querySelector('.wiki-editor-form-title-actions');
        if (acts) {
          var pb = document.createElement('button'); pb.type = 'button'; pb.id = 'wkPvBtn'; pb.className = 'wiki-editor-btn';
          pb.textContent = mob() ? '👁 Посмотреть' : '👁 Карточка'; pb.title = 'Живой предпросмотр карточки: как её увидит читатель';
          acts.insertBefore(pb, acts.firstChild);
        }
        var on = mob() ? false : (ls(KEY) === '1' || (ls(KEY) === null && window.innerWidth >= 1500));
        f.classList.toggle('wk-pv-on', on);
        if (on) setTimeout(function () { if (window.__wkLookUpdate) window.__wkLookUpdate(); }, 60);
      }
      var sel = document.createElement('select'); sel.className = 'wk-toc-sel'; sel.setAttribute('aria-label', 'Раздел статьи');
      body.insertBefore(sel, body.firstChild);
    }
    refresh(f, body);
  }
  var lastSig = '';
  function refresh(f, body) {
    f = f || document.getElementById('wikiEditorForm'); if (!f) return;
    body = body || f.querySelector('.wk-ed-body'); if (!body) return;
    var miss = missingKeys(f), chip = f.querySelector('.wk-fill-chip');
    if (chip) {
      var mf = chip.querySelectorAll('.wk-mf-item').length, m = miss.length;
      var sum = m ? 'не хватает ' + m + (mf ? ' · возможно ' + mf : '') : (mf ? 'возможно ' + mf : 'всё заполнено');
      if (chip.getAttribute('data-sum') !== sum) chip.setAttribute('data-sum', sum);
      if (!m && !mf) chip.classList.add('full'); else chip.classList.remove('full');
    }
    var secs = [].slice.call(f.querySelectorAll('.wiki-editor-section[data-editor-section]'))
      .filter(function (s) { return s.getClientRects().length || s.closest('.wiki-editor-layout'); });
    var items = secs.map(function (s, i) { var h = s.querySelector('h4'); var inf = secInfo(s, miss); return { i: i, el: s, t: h ? h.textContent.trim() : 'Раздел ' + (i + 1), n: inf.n, st: inf.st, hid: s.hidden || getComputedStyle(s).display === 'none' }; }).filter(function (x) { return !x.hid; });
    var sig = items.map(function (x) { return x.t + x.st + x.n; }).join('|');
    var toc = body.querySelector('.wk-toc'), sel = body.querySelector('.wk-toc-sel');
    if (toc.getAttribute('data-sig') === sig) return;
    toc.setAttribute('data-sig', sig);
    toc.innerHTML = items.map(function (x) { return '<button type="button" data-ti="' + x.i + '" class="' + x.st + '" title="' + (x.st === 'miss' ? 'Не заполнено: ' + x.n : x.st === 'empty' ? 'Раздел пока пуст' : 'Заполнено') + '"><i></i><span>' + x.t.replace(/</g, '&lt;') + '</span>' + (x.n ? '<b>' + x.n + '</b>' : '') + '</button>'; }).join('') +
      '<button type="button" class="wk-toc-all" data-all="1">Свернуть все</button>';
    var cur = sel.value;
    sel.innerHTML = '<option value="">Перейти к разделу…</option>' + items.map(function (x) { return '<option value="' + x.i + '">' + (x.st === 'miss' ? '● ' : x.st === 'empty' ? '○ ' : '✓ ') + x.t.replace(/</g, '&lt;') + (x.n ? ' (' + x.n + ')' : '') + '</option>'; }).join('');
    sel.value = cur;
  }
  function go(i) {
    var f = document.getElementById('wikiEditorForm'); if (!f) return;
    var sec = f.querySelectorAll('.wiki-editor-section[data-editor-section]')[i]; if (!sec) return;
    if (sec.classList.contains('collapsed')) { sec.classList.remove('collapsed'); var t = sec.querySelector('[data-toggle-section]'); if (t) t.setAttribute('aria-expanded', 'true'); }
    sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
    f.querySelectorAll('.wk-toc button.on').forEach(function (b) { b.classList.remove('on'); });
    var b = f.querySelector('.wk-toc [data-ti="' + i + '"]'); if (b) b.classList.add('on');
  }
  document.addEventListener('click', function (e) {
    var f = document.getElementById('wikiEditorForm'); if (!f || !f.contains(e.target)) return;
    var t = e.target;
    var tb = t.closest('.wk-toc button');
    if (tb) {
      if (tb.getAttribute('data-all')) {
        var allc = tb.textContent.indexOf('Свернуть') === 0;
        f.querySelectorAll('.wiki-editor-section').forEach(function (s) { s.classList.toggle('collapsed', allc); var h = s.querySelector('[data-toggle-section]'); if (h) h.setAttribute('aria-expanded', String(!allc)); });
        tb.textContent = allc ? 'Развернуть все' : 'Свернуть все'; return;
      }
      go(Number(tb.getAttribute('data-ti'))); return;
    }
    if (t.closest('.wk-fill-chip') && !t.closest('button')) { f.classList.toggle('wk-hint-open'); return; }
    if (f.classList.contains('wk-hint-open') && t.closest('.wk-fill-chip button[data-go]')) { setTimeout(function () { f.classList.remove('wk-hint-open'); }, 0); return; }
    if (f.classList.contains('wk-hint-open') && !t.closest('.wk-fill-chip')) f.classList.remove('wk-hint-open');
    var pb = t.closest('#wkPvBtn');
    if (pb) { var on = !f.classList.contains('wk-pv-on'); f.classList.toggle('wk-pv-on', on); if (!mob()) ls(KEY, on ? '1' : '0'); if (on) setTimeout(function () { if (window.__wkLookUpdate) window.__wkLookUpdate(); }, 30); return; }
    if (t.closest('[data-pvx]')) { f.classList.remove('wk-pv-on'); if (!mob()) ls(KEY, '0'); }
  }, true);
  document.addEventListener('change', function (e) { if (e.target && e.target.classList && e.target.classList.contains('wk-toc-sel')) { var v = e.target.value; if (v !== '') go(Number(v)); e.target.value = ''; } });
  var tm = 0;
  function sched() { if (tm) return; tm = setTimeout(function () { tm = 0; try { build(); } catch (er) { console.warn('wk-ed2', er); } }, 120); }
  document.addEventListener('input', function (e) { if (e.target && e.target.closest && e.target.closest('#wikiEditorForm')) sched(); }, true);
  new MutationObserver(function (ms) {
    for (var i = 0; i < ms.length; i++) { var t = ms[i].target; if (t && t.nodeType === 1 && (t.id === 'wikiEditorForm' || (t.closest && t.closest('#wikiEditorForm') && !t.closest('.wk-toc') && !t.closest('#wkEdPv')))) { sched(); break; } }
  }).observe(document.documentElement, { childList: true, subtree: true });
  /* Раздел показали/скрыли без добавления элементов (стиль, hidden, класс, вкладка) — пересобираем оглавление */
  new MutationObserver(function (ms) {
    for (var i = 0; i < ms.length; i++) { var t = ms[i].target; if (t && t.nodeType === 1 && (t.id === 'wikiEditorForm' || (t.classList && t.classList.contains('wiki-editor-section') && t.closest('#wikiEditorForm')))) { sched(); break; } }
  }).observe(document.documentElement, { attributes: true, subtree: true, attributeFilter: ['style', 'hidden', 'class', 'data-wk-tab'] });
  document.addEventListener('change', function (e) { if (e.target && e.target.closest && e.target.closest('#wikiEditorForm')) sched(); }, true);
  setInterval(function () { if (document.getElementById('wikiEditorForm') && !document.hidden) sched(); }, 1500);
})();
