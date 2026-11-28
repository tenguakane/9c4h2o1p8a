/* wk-static-js v1116: wk-mview-js */

(function () {
  var mq = window.matchMedia('(max-width:760px)');
  var SECS = [['charactersSection'], ['storySection'], ['rewardsSection'], ['fruitsSection'], ['usefulSection']];
  var ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/></svg>';
  var back, sheet, cur = null, curBtn = null, scOpen = {};
  function rowOf(sec) {
    var b = sec.querySelector('.character-view-mode-button'); return b ? (b.closest('.character-view-mode-row,.fruit-view-mode-row') || b.parentElement) : null;
  }
  function txt(b) { return (b.getAttribute('title') || b.getAttribute('aria-label') || b.textContent || '').trim(); }
  function summary(sec) {
    var row = rowOf(sec); if (!row) return '';
    if (sec.id === 'storySection') return '';
    var s = row.querySelector('[data-size].active,[data-ssize].active');
    var a = []; if (s) a.push(s.textContent.trim()); return a.join(' · ');
  }
  function ensure() {
    SECS.forEach(function (s) {
      var sec = document.getElementById(s[0]); if (!sec) return;
      var row = rowOf(sec); if (!row) return;
      row.classList.add('wk-mv-row');
      var btn = row.querySelector(':scope > .wk-mv-btn');
      if (!btn) {
        btn = document.createElement('button'); btn.type = 'button'; btn.className = 'wk-mv-btn'; btn.setAttribute('data-sec', s[0]);
        btn.innerHTML = ICON + '<b>Вид</b><small></small>';
        btn.__mvBound = true; btn.addEventListener('click', function () { open(s[0], btn); });
        row.appendChild(btn);
      }
      [].forEach.call(row.children, function (c) { if (c !== btn && !c.hasAttribute('data-mvh')) { c.setAttribute('data-mvh', '1'); c.style.setProperty('display', 'none', 'important'); } });
      var sm = btn.querySelector('small'), t = summary(sec); if (sm.textContent !== t) sm.textContent = t;
    });
    // свёрнутые полки витрины на телефоне
    [].forEach.call(document.querySelectorAll('.wk-showcase'), function (sc) {
      var n = sc.querySelectorAll('.wk-shelf').length, more = sc.querySelector(':scope > .wk-sc-more');
      var key = sc.id || 'sc';
      sc.classList.toggle('wk-sc-open', !!scOpen[key]);
      if (n < 2) { if (more) more.remove(); return; }
      if (!more) {
        more = document.createElement('button'); more.type = 'button'; more.className = 'wk-sc-more'; sc.appendChild(more);
        more.addEventListener('click', function () { scOpen[key] = !scOpen[key]; sc.classList.toggle('wk-sc-open', scOpen[key]); more.textContent = scOpen[key] ? 'Свернуть полки' : 'Ещё полки (' + (n - 1) + ')'; });
      }
      more.textContent = scOpen[key] ? 'Свернуть полки' : 'Ещё полки (' + (n - 1) + ')';
    });
  }
  function mk() {
    if (sheet) return;
    back = document.createElement('div'); back.className = 'wk-mv-back'; back.addEventListener('click', close);
    sheet = document.createElement('div'); sheet.className = 'wk-mv-sheet'; sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-label', 'Настройки вида');
    document.body.appendChild(back); document.body.appendChild(sheet);
  }
  function group(title, items) {
    if (!items.length) return '';
    return '<h4>' + title + '</h4><div class="wk-mv-seg">' + items.map(function (i) { return '<button type="button" data-i="' + i.id + '" class="' + (i.on ? 'on' : '') + '">' + i.label + '</button>'; }).join('') + '</div>';
  }
  var map = {};
  function render() {
    var sec = document.getElementById(cur); if (!sec) return;
    var row = rowOf(sec), id = 0; map = {};
    function reg(el, label, on, close) { var k = 'i' + (id++); map[k] = { el: el, close: close }; return { id: k, label: label, on: on }; }
    var modes = [].slice.call(row.querySelectorAll('.character-view-mode-button')).filter(function (b) { return !/view-mode/i.test(b.getAttributeNames().join(' ')); }).map(function (b) { return reg(b, b.textContent.trim(), b.classList.contains('active'), true); });
    var sizes = [].slice.call(row.querySelectorAll('[data-size],[data-ssize]')).map(function (b) { return reg(b, txt(b) || b.textContent, b.classList.contains('active'), false); });
    var fx = [].slice.call(row.querySelectorAll('[data-fxmode]')).map(function (b) { var on = b.classList.contains('active'); return reg(b, '✨ Эффекты: ' + (on ? 'всегда' : 'при наведении'), on, false); });
    var sc = [].slice.call(sec.querySelectorAll('.wk-sc-toggle')).slice(0, 1).map(function (b) { var hide = /Скрыть/i.test(b.textContent); return reg(b, hide ? 'Скрыть витрину' : 'Показать витрину', !hide, false); });
    var HK = { charactersSection: 'c', fruitsSection: 'f', usefulSection: 'u' }[cur], form = [];
    if (cur === 'storySection') { modes = []; sizes = []; }
    if (HK) {
      var hzNow = document.documentElement.classList.contains('wk-hz-' + HK);
      var setHz = function (on) { try { localStorage.setItem('onePieceWikiHorizV1_' + HK, on ? 'on' : 'off'); } catch (e) {} document.documentElement.classList.toggle('wk-hz-' + HK, on); try { window.dispatchEvent(new Event('wk-settings')); } catch (e) {} };
      form.push(reg({ click: function () { setHz(false); } }, '▮ Вертикальные', !hzNow, false));
      form.push(reg({ click: function () { setHz(true); } }, '▭ Горизонтальные', hzNow, false));
    }
    var ed = [];
    var fab = document.getElementById('wkPeFab');
    if (!mq.matches && fab && !fab.hidden) ed.push(reg(fab, '✥ Правка превью', false, true));
    var okEd = false; try { okEd = typeof window.__wikiCanEdit === 'function' ? !!window.__wikiCanEdit() : false; } catch (e) {}
    if (okEd && window.__wkCompleteness) ed.push(reg({ click: function () { window.__wkCompleteness(); } }, '✔ Панель полноты', false, true));
    var perf = [], P = window.__wkPerf;
    if (P) {
      var pm = P.mode();
      perf.push(reg({ click: function () { P.setMode('auto'); } }, '⚙ Упрощение эффектов: авто' + (P.weak() ? ' (сейчас вкл.)' : ''), pm === 'auto', false));
      perf.push(reg({ click: function () { P.setMode('on'); } }, '🍃 Упрощение эффектов: всегда', pm === 'on', false));
      perf.push(reg({ click: function () { P.setMode('off'); } }, '✨ Упрощение эффектов: выкл.', pm === 'off', false));
      perf.push(reg({ click: function () { P.setGpu(!P.gpu()); } }, '🧪 Лёгкие слои эффектов (эксперимент): ' + (P.gpu() ? 'вкл.' : 'выкл.'), P.gpu(), false));
    }
    sheet.innerHTML = '<div class="wk-mv-grip"></div>' + group('Режим', modes) + group('Размер карточек', sizes) + group('Форма карточек', form) + group('Дополнительно', fx.concat(sc)) + group('Производительность', perf) + group('Редактор', ed) + '<button type="button" class="wk-mv-done">Готово</button>';
  }
  function place() {
    if (mq.matches || !curBtn) { sheet.style.left = sheet.style.top = ''; return; }
    var r = curBtn.getBoundingClientRect(), w = Math.min(380, window.innerWidth - 24);
    sheet.style.top = Math.round(r.bottom + 8) + 'px';
    sheet.style.left = Math.round(Math.max(12, Math.min(r.left, window.innerWidth - w - 12))) + 'px';
  }
  function open(secId, btn) { mk(); cur = secId; curBtn = btn; render(); place(); back.classList.add('on'); sheet.classList.add('on'); }
  function close() { if (!sheet) return; back.classList.remove('on'); sheet.classList.remove('on'); cur = null; }
  document.addEventListener('click', function (e) {
    var mb = e.target.closest && e.target.closest('.wk-mv-btn');
    if (mb && !mb.__mvBound) { var sid = mb.getAttribute('data-sec'); if (!sid) { var sc = mb.closest('section[id]'); sid = sc && sc.id; } if (sid) { open(sid, mb); return; } }
    if (!sheet || !e.target.closest) return;
    if (e.target.closest('.wk-mv-done')) { close(); return; }
    var b = e.target.closest('.wk-mv-sheet [data-i]'); if (!b) return;
    var m = map[b.getAttribute('data-i')]; if (!m) return;
    if (m.close) close();
    m.el.click();
    if (!m.close) setTimeout(function () { if (cur) render(); }, 120);
  });
  window.addEventListener('scroll', function () { if (cur && !mq.matches) close(); }, { passive: true });
  window.addEventListener('keydown', function (e) { if (e.key === 'Escape' && cur) close(); });
  setInterval(ensure, 900);
  document.addEventListener('DOMContentLoaded', ensure);
})();
