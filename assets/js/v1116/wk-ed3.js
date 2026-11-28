/* wk-static-js v1116: wk-ed3 */

(function () { var $ = __wkU.q;
  var RARE_KEYS = ['poster_link', 'movie_id', 'person2_from_episode', 'map_hide', 'key', 'future_status'];
  var RARE_LABEL = /^(Показать с эпизода|С какого эпизода|Второй корабль)/;
  var HINT_RE = /\(([^()]{8,})\)\s*$/;
  
  function activeType() { var t = $('#wikiEditorTabs .wiki-editor-tab.active[data-type]'); return t ? t.getAttribute('data-type') : ''; }

  /* ---- оболочка: название, «Инструменты», фильтры ---- */
  function shell() {
    var ov = document.getElementById('wikiEditorOverlay'); if (!ov) return;
    var h2 = $('.wiki-editor-head h2', ov); if (h2 && /Управление/.test(h2.textContent)) h2.textContent = '✎ Редактор';
    var acts = $('.wiki-editor-actions', ov);
    if (acts) {
      var menu = $('.wk-ed-menu', acts), tb = $('#wkToolsBtn', acts);
      if (menu) {
        if (!tb) {
          tb = document.createElement('button'); tb.type = 'button'; tb.id = 'wkToolsBtn'; tb.className = 'wiki-editor-btn'; tb.textContent = 'Инструменты ▾'; tb.setAttribute('aria-haspopup', 'true');
          acts.insertBefore(tb, $('#wikiEditorClose', acts) || null);
        }
        var first = menu.firstChild;
        [].slice.call(acts.children).forEach(function (e) {
          if (e === tb || e === menu || e.id === 'wikiEditorClose' || e.id === 'wkEdDataBtn' || e.tagName === 'INPUT') return;
          menu.insertBefore(e, first);
        });
      }
    }
    var tabs = document.getElementById('wikiEditorTabs'), tools = document.getElementById('wikiEditorListTools');
    if (tools) {
      var flt = document.getElementById('wkEdFlt');
      if (!flt) { flt = document.createElement('div'); flt.id = 'wkEdFlt'; flt.className = 'wk-ed-flt'; tools.appendChild(flt); }
      ['[data-spoiler-tab]', '[data-spoiler-show-all-global]'].forEach(function (sel) {
        var n = tabs && $(sel, tabs); if (!n) return;
        var old = $(sel, flt); if (old) old.remove();
        n.removeAttribute('style'); flt.appendChild(n);
      });
    }
  }

  /* ---- форма ---- */
  function isRare(fd) {
    var k = fd.getAttribute('data-editor-field'); if (RARE_KEYS.indexOf(k) >= 0) return true;
    var l = fd.querySelector('label'); return !!(l && RARE_LABEL.test(l.textContent.trim()));
  }
  function hasVal(fd) {
    return [].some.call(fd.querySelectorAll('input:not([type=checkbox]):not([type=hidden]),textarea,select'), function (i) { return i.value && String(i.value).trim() && !(i.tagName === 'SELECT' && i.selectedIndex === 0); });
  }
  function form() {
    var f = document.getElementById('wikiEditorForm'); if (!f || !$('[data-field="id"]', f)) return;
    var type = activeType();
    var req = (window.__wikiReqKeys ? window.__wikiReqKeys(type) : []).concat(['id', 'name']);
    f.querySelectorAll('.wiki-editor-field[data-editor-field]').forEach(function (fd) {
      var k = fd.getAttribute('data-editor-field');
      if (req.indexOf(k) >= 0 && !fd.classList.contains('wk-req')) fd.classList.add('wk-req');
      if (fd.__wkH) return; fd.__wkH = 1;
      var lab = fd.querySelector('label'); if (!lab) return;
      for (var n = lab.firstChild; n; n = n.nextSibling) {
        if (n.nodeType !== 3) continue;
        var m = n.nodeValue.match(HINT_RE); if (!m) continue;
        n.nodeValue = n.nodeValue.replace(HINT_RE, '').replace(/\s+$/, '');
        var sm = document.createElement('small'); sm.className = 'wk-fh'; sm.textContent = m[1].charAt(0).toUpperCase() + m[1].slice(1);
        fd.appendChild(sm); break;
      }
    });
    f.querySelectorAll('.wiki-editor-section:not([data-wk-fx])').forEach(function (sec) {
      var fields = $('.wiki-editor-fields', sec); if (!fields || $('.wk-more', sec)) return;
      var rare = [].slice.call(fields.children).filter(function (fd) { return fd.matches('.wiki-editor-field[data-editor-field]') && !fd.classList.contains('wk-req') && isRare(fd); });
      if (!rare.length) return;
      var d = document.createElement('details'); d.className = 'wk-more';
      var sm = document.createElement('summary'); sm.textContent = 'Дополнительно · ' + rare.length; d.appendChild(sm);
      var inner = document.createElement('div'); inner.className = 'wiki-editor-fields wk-more-fields'; d.appendChild(inner);
      rare.forEach(function (fd) { inner.appendChild(fd); });
      if (rare.some(hasVal)) d.open = true;
      fields.parentNode.insertBefore(d, fields.nextSibling);
    });
    /* нижняя панель: «Удалить» уходит в меню «ещё» */
    var fa = $('.wiki-editor-footer-actions', f), del = $('#wikiEditorDelete', f) || $('#wikiEditorDelete');
    if (fa && del && !$('.wk-foot-more', fa)) {
      var w = document.createElement('div'); w.className = 'wk-foot-more';
      w.innerHTML = '<button type="button" class="wiki-editor-btn wk-foot-more-b" aria-label="Ещё" aria-haspopup="true" title="Ещё">⋯</button><div class="wk-foot-menu" hidden></div>';
      $('.wk-foot-menu', w).appendChild(del); fa.insertBefore(w, fa.firstChild);
    }
    dirtyDot();
  }
  function dirtyDot() {
    var st = document.getElementById('wikiEditorDirtyState'), sv = document.getElementById('wikiEditorSave');
    var d = !!st && !st.classList.contains('clean');
    if (sv) sv.classList.toggle('wk-dirty', d);
    var act = $('#wikiEditorList .wiki-editor-record.active'); if (act) act.classList.toggle('wk-dirty', d);
    if (st && !st.__wk3) { st.__wk3 = 1; new MutationObserver(dirtyDot).observe(st, { attributes: true, attributeFilter: ['class'], childList: true, characterData: true, subtree: true }); }
  }

  /* ---- меню ---- */
  document.addEventListener('click', function (e) {
    var t = e.target;
    var tb = t.closest && t.closest('#wkToolsBtn'), fm = t.closest && t.closest('.wk-foot-more-b');
    var tm = $('#wikiEditorOverlay .wk-ed-menu'), fmn = $('.wk-foot-menu');
    if (tb && tm) { e.stopPropagation(); tm.hidden = !tm.hidden; return; }
    if (fm && fmn) { fmn.hidden = !fmn.hidden; return; }
    if (fmn && !fmn.hidden) setTimeout(function () { fmn.hidden = true; }, 0);
  }, true);

  var tm = 0;
  function run() { try { shell(); form(); } catch (er) { console.warn('wk-ed3', er); } }
  function sched() { if (tm) return; tm = setTimeout(function () { tm = 0; run(); }, 140); }
  document.addEventListener('input', function (e) { if (e.target && e.target.closest && e.target.closest('#wikiEditorForm')) setTimeout(dirtyDot, 50); }, true);
  new MutationObserver(function (ms) {
    for (var i = 0; i < ms.length; i++) { var t = ms[i].target; if (t && t.nodeType === 1 && t.closest && t.closest('#wikiEditorOverlay') && !t.closest('.wk-more') && !t.closest('.wk-ed-menu')) { sched(); break; } }
  }).observe(document.documentElement, { childList: true, subtree: true });
})();
