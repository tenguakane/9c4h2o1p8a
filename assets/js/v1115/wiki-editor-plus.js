/* wk-static-js v1115: wiki-editor-plus */

(function () {
  'use strict'; var validUrl = __wkU.validUrl; var esc = __wkU.esc;
  function canEdit() {
    if (!window.WIKI_CLOUD_ENABLED) return true; // локальный режим без учёток
    try { var s = window.__wikiCloud && window.__wikiCloud.session(); return !!(s && (s.role === 'admin' || s.role === 'editor')); } catch (e) { return false; }
  }
  
  
  function arr(type) {
    try {
      if (type === 'character') return characters; if (type === 'story') return storyArcs; if (type === 'reward') return rewards;
      if (type === 'fruit') return fruits; if (type === 'useful') return usefulArticles;
    } catch (e) {}
    return [];
  }
  function byId(type, id) { return arr(type).find(function (x) { return String(x.id) === String(id); }) || null; }
  function segs(v) { try { return parseStoryRangeSegments(v) || []; } catch (e) { return []; } }
  function rangeText(v, unit) { var g = segs(v); if (!g.length) return ''; var a = g[0].start, b = g[g.length - 1].end; return unit + ' ' + (a === b ? a : a + '–' + b); }
  function num(v) { var n = parseInt(String(v || '').replace(/\D+/g, ''), 10); return n > 0 ? n : 0; }

  /* ---------- строки списка ---------- */
  function rowInfo(type, r) {
    var thumb = '', icon = '📄', meta = [];
    if (type === 'character') { thumb = validUrl(r.person_link); icon = '👤'; var st = String(r.status || '').split(',')[0].trim(); if (st) meta.push(st); if (num(r.chapter)) meta.push('гл. ' + num(r.chapter)); else if (num(r.episode)) meta.push('эп. ' + num(r.episode)); else { try { if (window.__wikiFilmOf && window.__wikiFilmOf('character', r)) meta.push('🎬 фильм'); } catch (e) {} } }
    else if (type === 'story') { thumb = validUrl(r.image); icon = '📖'; if (r.saga) meta.push(r.saga); var t = rangeText(r.chapters, 'гл.') || rangeText(r.episodes, 'эп.'); if (t) meta.push(t); }
    else if (type === 'fruit') { thumb = validUrl(r.image); icon = '🍎'; if (r.type) meta.push(r.type); var o = byId('character', r.owner); if (o) meta.push(o.name); }
    else if (type === 'useful') { thumb = validUrl(r.image); icon = '💡'; if (r.type) meta.push(r.type); }
    else if (type === 'reward') { var c = byId('character', r.character_id); thumb = validUrl(r.reward_image) || (c && validUrl(c.person_link)); icon = '💰'; meta.push((Number(r.reward) || 0).toLocaleString('ru-RU') + ' ฿'); if (r.arc) meta.push(r.arc); }
    return { thumb: thumb, icon: icon, meta: meta.join(' · ') };
  }
  function activeType() { var t = document.querySelector('#wikiEditorTabs .wiki-editor-tab.active[data-type]'); return t ? t.getAttribute('data-type') : ''; }
  function enhanceRows() {
    var type = activeType(); if (!type) return;
    document.querySelectorAll('#wikiEditorList .wiki-editor-record[data-id]:not(.wk-rich)').forEach(function (row) {
      var r = byId(type, row.getAttribute('data-id')); if (!r) return;
      var oldTitle = row.querySelector('span') ? row.querySelector('span').childNodes[0] : null;
      var name = oldTitle ? String(oldTitle.textContent || '').replace(/^🔒\s*/, '').trim() : (r.name || r.id);
      var small = row.querySelector('small'); var smallText = small ? small.textContent : '';
      var spoiler = (function () { try { return !!(window.__wikiIsSpoilerActive && window.__wikiIsSpoilerActive(r, type)); } catch (e) { return false; } })(), draft = /ЧЕРНОВИК/i.test(smallText) || r.__wikiDraft === true;
      var info = rowInfo(type, r);
      if (!name) name = String(r.name || '').trim() || 'Без названия';
      row.title = smallText;
      row.classList.add('wk-rich');
      row.innerHTML = '<span class="wk-ed-thumb">' + (info.thumb ? '<img alt="" loading="lazy" src="' + esc(info.thumb) + '" onerror="this.replaceWith(document.createTextNode(\'' + info.icon + '\'))">' : info.icon) + '</span>' +
        '<span class="wk-ed-text"><b>' + esc(name) + (spoiler ? '<span class="wk-ed-flag sp" title="Скрыта: по вашему прогрессу вы сюда ещё не дошли">🔒 впереди</span>' : '') + (draft ? '<span class="wk-ed-flag dr">черновик</span>' : '') + '</b><small>' + esc(info.meta || r.id) + '</small></span><span aria-hidden="true">›</span>';
    });
  }

  /* ---------- шапка редактора: меню «Данные», поиск + «Новая статья» ---------- */
  function enhanceChrome(overlay) {
    var actions = overlay.querySelector('.wiki-editor-actions');
    if (actions && !actions.querySelector('#wkEdDataBtn')) {
      var btn = document.createElement('button'); btn.type = 'button'; btn.id = 'wkEdDataBtn'; btn.className = 'wiki-editor-btn'; btn.textContent = '💾 Данные ▾';
      var menu = document.createElement('div'); menu.className = 'wk-ed-menu'; menu.hidden = true;
      ['wkExportInfo', 'wikiEditorExportHTML', 'wikiEditorExport', 'wikiEditorImportBtn'].forEach(function (id) { var el = overlay.querySelector('#' + id); if (el) menu.appendChild(el); });
      var close = overlay.querySelector('#wikiEditorClose');
      actions.insertBefore(btn, close || null); actions.appendChild(menu);
      btn.addEventListener('click', function (e) { e.stopPropagation(); menu.hidden = !menu.hidden; });
      overlay.addEventListener('click', function (e) { if (!menu.hidden && !menu.contains(e.target) && e.target !== btn) menu.hidden = true; });
      menu.addEventListener('click', function (e) { if (e.target.closest('.wiki-editor-btn')) setTimeout(function () { menu.hidden = true; }, 0); });
    }
    // Поле поиска не переносим в DOM (редактор на это полагается) — раскладку задаёт CSS-сетка колонки.
    var search = overlay.querySelector('#wikiEditorSearch'), add = overlay.querySelector('#wikiEditorNew');
    if (add && !add.__wkLabel) { add.__wkLabel = true; add.textContent = '＋ Новая'; add.title = 'Новая статья'; }
    if (search && !search.__wkPh) { search.__wkPh = true; search.placeholder = 'Найти статью…  (Ctrl+K)'; }
  }

  /* ---------- навигация по статьям над формой ---------- */
  function rows() { return [].slice.call(document.querySelectorAll('#wikiEditorList .wiki-editor-record[data-id]')); }
  function step(d) {
    var list = rows(), i = list.findIndex(function (r) { return r.classList.contains('active'); });
    var next = list[i + d]; if (!next) return;
    next.click();
    setTimeout(function () { var a = document.querySelector('#wikiEditorList .wiki-editor-record.active'); if (a) a.scrollIntoView({ block: 'nearest' }); }, 50);
  }
  function enhanceForm() {
    var form = document.getElementById('wikiEditorForm');
    if (!form || !form.querySelector('[data-field="id"]')) return;
    var list = rows(), i = list.findIndex(function (r) { return r.classList.contains('active'); });
    var nav = form.querySelector(':scope > .wk-ed-nav');
    var sig = i + '/' + list.length;
    if (nav && nav.getAttribute('data-sig') === sig) return;
    if (!nav) { nav = document.createElement('div'); nav.className = 'wk-ed-nav'; form.insertBefore(nav, form.firstChild); }
    nav.setAttribute('data-sig', sig);
    nav.innerHTML = '<button type="button" data-step="-1" title="Предыдущая статья (Alt+↑)"' + (i <= 0 ? ' disabled' : '') + '>‹ Пред.</button>' +
      '<span class="pos">' + (i >= 0 ? (i + 1) + ' из ' + list.length : 'новая статья') + '</span>' +
      '<button type="button" data-step="1" title="Следующая статья (Alt+↓)"' + (i < 0 || i >= list.length - 1 ? ' disabled' : '') + '>След. ›</button>' +
      '<span class="keys"><kbd>Ctrl</kbd>+<kbd>S</kbd> сохранить · <kbd>Alt</kbd>+<kbd>↑</kbd><kbd>↓</kbd> соседняя · <kbd>Ctrl</kbd>+<kbd>K</kbd> поиск · <kbd>Esc</kbd> закрыть</span>';
    nav.querySelectorAll('[data-step]').forEach(function (b) { b.addEventListener('click', function () { step(Number(b.getAttribute('data-step'))); }); });
  }

  var frame = 0, busy = false;
  function enhance() {
    frame = 0;
    var overlay = document.getElementById('wikiEditorOverlay');
    if (!overlay || !overlay.classList.contains('open')) return;
    busy = true;
    try { enhanceChrome(overlay); enhanceRows(); enhanceForm(); } finally { busy = false; }
  }
  function schedule() { if (!frame) frame = requestAnimationFrame(enhance); }

  window.addEventListener('keydown', function (e) {
    var overlay = document.getElementById('wikiEditorOverlay');
    if (!overlay || !overlay.classList.contains('open')) return;
    var k = (e.key || '').toLowerCase();
    function own() { e.preventDefault(); e.stopImmediatePropagation(); }
    if ((e.ctrlKey || e.metaKey) && (k === 's' || k === 'ы')) { var save = overlay.querySelector('#wikiEditorSave'); if (save) { own(); save.click(); } return; }
    if ((e.ctrlKey || e.metaKey) && (k === 'k' || k === 'л')) { var se = overlay.querySelector('#wikiEditorSearch'); if (se) { own(); se.focus(); se.select(); } return; }
    if (e.altKey && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) { own(); step(e.key === 'ArrowDown' ? 1 : -1); return; }
    var typing = /^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName || '') || (document.activeElement && document.activeElement.isContentEditable);
    if (e.key === '/' && !typing) { var s2 = overlay.querySelector('#wikiEditorSearch'); if (s2) { own(); s2.focus(); } return; }
    if (e.key === 'Escape' && !typing && !overlay.querySelector('.wk-ed-menu:not([hidden]), .wk-medal-pop')) { var c = overlay.querySelector('#wikiEditorClose'); if (c) { own(); c.click(); } }
  }, true);

  /* ---------- вход в редактор с сайта ---------- */
  var lastOpened = {};
  function siteButton() {
    var header = document.querySelector('body > header') || document.querySelector('header');
    if (!header) return;
    var btn = document.getElementById('wkEditSite');
    if (!btn) {
      btn = document.createElement('button'); btn.type = 'button'; btn.id = 'wkEditSite'; btn.className = 'wk-edit-site';
      btn.innerHTML = '✏️<span> Редактор</span>'; btn.title = 'Редактор';
      btn.addEventListener('click', function () {
        var tab = document.body.dataset.activeTab || '';
        var map = { characters: 'character', story: 'story', rewards: 'reward', fruits: 'fruit', useful: 'useful' };
        if (typeof window.openWikiEditor === 'function') window.openWikiEditor(map[tab]);
      });
      header.appendChild(btn);
    }
    var show = canEdit() && !!(window.WIKI_CLOUD_ENABLED ? document.getElementById('wkMe') : true);
    if (btn.hidden !== !show) btn.hidden = !show;
    if (!show) return;
    var me = document.getElementById('wkMe'), mobile = window.innerWidth <= 700;
    var bl = '', br = '';
    if (me && mobile) bl = (me.offsetLeft + me.offsetWidth + 8) + 'px';
    else if (me) br = (header.clientWidth - me.offsetLeft + 8) + 'px';
    else br = '14px';
    if (btn.style.left !== bl) btn.style.left = bl;
    if (btn.style.right !== br) btn.style.right = br;
  }
  var ARTICLES = { characterArticle: 'character', storyArticle: 'story', fruitArticle: 'fruit', usefulArticle: 'useful' };
  function articleButtons() {
    Object.keys(ARTICLES).forEach(function (cid) {
      var box = document.getElementById(cid); if (!box) return;
      var type = ARTICLES[cid], bar = box.querySelector('.article-topbar');
      var btn = box.querySelector('.wk-article-edit');
      if (!canEdit() || !bar) { if (btn) btn.remove(); return; }
      if (!btn) {
        btn = document.createElement('button'); btn.type = 'button'; btn.className = 'wk-article-edit'; btn.textContent = '✏️ Редактировать';
        var fav = bar.lastElementChild;
        if (fav && fav !== bar.firstElementChild) bar.insertBefore(btn, fav); else bar.appendChild(btn);
      }
      // Кнопка могла сохраниться в HTML без обработчика (после экспорта страницы) — подключаем клик и к ней.
      if (!btn.__wkBound) {
        btn.__wkBound = true;
        btn.addEventListener('click', function (e) {
          e.preventDefault(); e.stopPropagation();
          var content = document.getElementById(cid + 'Content');
          var id = lastOpened[type] || (content && content.getAttribute('data-wk-plus-for')) || '';
          if (type === 'useful' && !id && window.__wkUsefulOpenId) id = String(window.__wkUsefulOpenId);
          if (id && typeof window.__wikiEditRecord === 'function') window.__wikiEditRecord(type, id);
          else if (typeof window.openWikiEditor === 'function') window.openWikiEditor(type);
        });
      }
    });
  }

  /* ---------- Быстрая правка: клик по любому элементу статьи открывает его поле прямо на месте ---------- */
  var QE = { on: false, pop: null, hov: null, ctx: null };
  var QE_SKIP = /(^__)|fx|shine|position|zoom|style|hue|^id$|^movie_id$|^connect$|^map_hide$|^gallery$|^arc_photos$|^card_|^title_|_prev$|_auto$/;
  var QE_LBL = { name: 'Название / имя', nickname: 'Прозвище', description: 'Описание', crew: 'Экипаж и должности', type: 'Тип', status: 'Статус', chapter: 'Глава появления', episode: 'Эпизод появления', appearance: 'Глава появления', appearance_chapter: 'Глава появления', appearance_episode: 'Эпизод появления', reward: 'Награда', image: 'Ссылка на фото', person_link: 'Ссылка на фото', arc: 'Арка', saga: 'Сага', age: 'Возраст', birthday: 'День рождения', height: 'Рост', origin: 'Родина' };
  function qeNorm(t) { return String(t == null ? '' : t).replace(/\s+/g, ' ').trim().toLowerCase(); }
  function qeLabel(k) { if (/^at_arc_/.test(k)) { try { if (window.__wkArcLabel) return 'Описание: ' + window.__wkArcLabel(k.slice(3)).replace(/^Арка /, 'арка '); } catch (e) {} return 'Описание по арке'; } try { var m = window.__wikiFieldLabels; if (m && m[k]) return m[k]; } catch (e) {} return QE_LBL[k] || k; }
  function qeOpenArticle() {
    var out = null;
    Object.keys(ARTICLES).forEach(function (cid) {
      var box = document.getElementById(cid); if (!box || out) return;
      if (getComputedStyle(box).display === 'none' || !box.offsetParent) return;
      var type = ARTICLES[cid], content = document.getElementById(cid + 'Content');
      var id = lastOpened[type] || (content && content.getAttribute('data-wk-plus-for')) || '';
      if (type === 'useful' && !id && window.__wkUsefulOpenId) id = String(window.__wkUsefulOpenId);
      if (id) out = { cid: cid, type: type, id: id, box: box };
    });
    return out;
  }
  /* Фото и блок «Появление» правятся через панель: там есть поля ссылки, главы и эпизода */
  function qeSpecial(el, art) {
    var PH = { character: 'person_link' }, AP = { character: 'chapter', fruit: 'appearance', useful: 'appearance_chapter', story: 'chapters' };
    if (el.closest('.wk-qe-addphoto, .article-hero-media, .wk-qe-photo') || (el.tagName === 'IMG' && el.closest('#' + art.cid + 'Content .article-hero, #' + art.cid + 'Content .article-hero-media'))) return PH[art.type] || 'image';
    var blk = el.closest('.article-info-block'), h = blk && blk.querySelector('h2');
    if (h && /^появление$/i.test(h.textContent.trim()) && AP[art.type]) return AP[art.type];
    return '';
  }
  function qeFields(raw) {
    var l = [];
    Object.keys(raw || {}).forEach(function (k) {
      if (QE_SKIP.test(k)) return; var v = raw[k];
      if (typeof v === 'number') v = String(v);
      if (typeof v !== 'string' || !v.trim()) return;
      l.push({ k: k, v: v, n: qeNorm(v) });
    });
    return l;
  }
  function qeMatchEl(el, F) {
    var t = qeNorm(el.tagName === 'IMG' ? '' : el.textContent), src = el.tagName === 'IMG' ? (el.getAttribute('src') || '') : '', i, f;
    if (el.tagName === 'IMG' && src) { for (i = 0; i < F.length; i++) if (F[i].v.trim() === src.trim()) return { k: F[i].k }; return null; }
    if (!t || t.length > 700) return null;
    for (i = 0; i < F.length; i++) if (F[i].n === t) return { k: F[i].k };
    var dg = t.replace(/\D/g, '');
    if (dg.length >= 3 && /^[\d\s., ]+(\S{0,8})?$/.test(t)) for (i = 0; i < F.length; i++) if (/^\d+$/.test(F[i].v.replace(/\s/g, '')) && F[i].v.replace(/\s/g, '') === dg) return { k: F[i].k };
    if (t.length <= 400) for (i = 0; i < F.length; i++) {
      f = F[i]; if (!/[\n]| [—–] /.test(f.v)) continue;
      var lines = f.v.split(/\n/);
      for (var j = 0; j < lines.length; j++) {
        var parts = lines[j].split(/\s+[—–]\s+/).map(qeNorm).filter(function (x) { return x.length >= 3; });
        for (var q = 0; q < parts.length; q++) if (t.indexOf(parts[q]) >= 0 && (parts[q].length >= 4 || t === parts[q])) return { k: f.k, line: j };
      }
    }
    if (t.length >= 3) { var best = null; for (i = 0; i < F.length; i++) if (F[i].n.indexOf(t) >= 0 && !/^https?:/.test(F[i].n) && (!best || F[i].n.length < best.n.length)) best = F[i]; if (best) return { k: best.k }; }
    var bt = null; for (i = 0; i < F.length; i++) if (F[i].n.length >= 4 && !/^https?:/.test(F[i].n) && t.indexOf(F[i].n) >= 0 && F[i].n.length / t.length >= 0.6 && (!bt || F[i].n.length > bt.n.length)) bt = F[i];
    return bt ? { k: bt.k } : null;
  }
  function qeToast(t) {
    var d = document.createElement('div'); d.textContent = t; d.style.cssText = 'position:fixed;left:50%;bottom:90px;transform:translateX(-50%);z-index:2147483100;background:#0f172a;color:#e5e7eb;border:1px solid var(--wk-accent,#d8b45a);padding:9px 14px;border-radius:12px;font:600 13px system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.5)';
    document.body.appendChild(d); setTimeout(function () { d.remove(); }, 2600);
  }
  function qeCss() {
    if (document.getElementById('wk-qe-css')) return;
    var st = document.createElement('style'); st.id = 'wk-qe-css';
    st.textContent = '.wk-qe-fab{position:fixed;right:16px;bottom:20px;z-index:2147482000;display:none;align-items:center;gap:6px;height:38px;padding:0 14px;border-radius:999px;border:1px solid var(--wk-accent,#d8b45a);background:#0f172a;color:var(--wk-accent,#d8b45a);font:700 13px system-ui,sans-serif;cursor:pointer;box-shadow:0 8px 22px rgba(0,0,0,.45)}.wk-qe-fab.show{display:inline-flex}.wk-qe-fab[aria-pressed=true]{background:var(--wk-accent,#d8b45a);color:#111}html.ios-app .wk-qe-fab{bottom:86px}' +
      'html.wk-qemode :is(#characterArticle,#storyArticle,#fruitArticle,#usefulArticle) .wk-qe-hov{outline:2px dashed var(--wk-accent,#d8b45a)!important;outline-offset:2px;cursor:text!important}html.wk-qemode :is(#characterArticle,#storyArticle,#fruitArticle,#usefulArticle) :is(a,button){cursor:text}' +
      '.wk-qe-pop{position:fixed;z-index:2147483000;width:min(460px,calc(100vw - 20px));padding:12px;border-radius:14px;background:#0f172a;color:#e5e7eb;border:1px solid var(--wk-accent,#d8b45a);box-shadow:0 18px 50px rgba(0,0,0,.6);font:14px/1.4 system-ui,sans-serif;display:grid;gap:8px}.wk-qe-pop h4{margin:0;font-size:13px;color:var(--wk-accent,#d8b45a)}.wk-qe-pop small{color:#94a3b8;font-size:12px}.wk-qe-pop textarea{width:100%;box-sizing:border-box;min-height:44px;max-height:50vh;resize:vertical;padding:9px 10px;border-radius:10px;border:1px solid rgba(148,163,184,.4);background:#0b1220;color:inherit;font:inherit}.wk-qe-pop textarea:focus{outline:2px solid var(--wk-accent,#d8b45a)}.wk-qe-row{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.wk-qe-row button{font:inherit;font-weight:650;cursor:pointer;border-radius:10px;padding:8px 14px;border:1px solid rgba(148,163,184,.4);background:transparent;color:inherit}.wk-qe-row .ok{background:var(--wk-accent,#d8b45a);color:#111;border-color:transparent}.wk-qe-row .ed{margin-left:auto;font-weight:500;font-size:12px;color:#94a3b8;border:0;padding:6px}@media (max-width:700px){.wk-qe-pop{left:10px!important;right:10px!important;top:auto!important;bottom:10px;width:auto}}';
    document.head.appendChild(st);
  }
  function qeClose() { if (QE.pop) { QE.pop.remove(); QE.pop = null; } if (QE.hov) { QE.hov.classList.remove('wk-qe-hov'); QE.hov = null; } }
  function qeOpen(ctx, hit, el) {
    qeClose(); qeCss(); QE.ctx = ctx;
    var raw = (window.__wikiRawRecord && window.__wikiRawRecord(ctx.type, ctx.id)) || {}, val = String(raw[hit.k] == null ? '' : raw[hit.k]);
    var multi = /\n/.test(val) || val.length > 70 || hit.k === 'crew' || hit.k === 'description';
    var pop = document.createElement('div'); pop.className = 'wk-qe-pop'; pop.setAttribute('role', 'dialog');
    var hint = hit.k === 'crew' ? 'По одному человеку в строке: «ID персонажа — должность». Приписка «@1050/1080» прячет строку до нужной главы/серии.' : '';
    pop.innerHTML = '<h4></h4>' + (hint ? '<small></small>' : '') + '<textarea rows="' + (multi ? Math.min(12, Math.max(3, val.split('\n').length + 1)) : 2) + '" spellcheck="false"></textarea><div class="wk-qe-row"><button type="button" class="ok">Сохранить</button><button type="button" class="no">Отмена</button><button type="button" class="ed">Открыть в редакторе</button></div>';
    pop.querySelector('h4').textContent = qeLabel(hit.k); if (hint) pop.querySelector('small').textContent = hint;
    var ta = pop.querySelector('textarea'); ta.value = val;
    var r = el.getBoundingClientRect(), W = window.innerWidth, H = window.innerHeight, pw = Math.min(460, W - 20);
    pop.style.left = Math.max(10, Math.min(W - pw - 10, r.left)) + 'px';
    document.body.appendChild(pop); QE.pop = pop;
    var ph = pop.offsetHeight, ty = r.bottom + 8;
    if (ty + ph > H - 10) ty = r.top - 8 - ph >= 10 ? r.top - 8 - ph : Math.max(10, H - ph - 10);
    pop.style.top = ty + 'px';
    ta.focus();
    if (hit.line != null) { var ls = val.split('\n'), p0 = 0; for (var i = 0; i < hit.line; i++) p0 += ls[i].length + 1; try { ta.setSelectionRange(p0, p0 + ls[hit.line].length); var lh = parseFloat(getComputedStyle(ta).lineHeight) || 20; ta.scrollTop = Math.max(0, hit.line * lh - 60); } catch (e) {} }
    else { try { ta.select(); } catch (e) {} }
    var save = function () {
      var nv = ta.value; if (!multi || hit.k !== 'description') nv = nv.replace(/[ \t]+$/gm, '');
      if (nv === val) { qeClose(); return; }
      var ch = {}, ok = false; ch[hit.k] = nv;
      try { ok = !!window.__wikiQuickSave(ctx.type, ctx.id, ch); } catch (e) { console.warn(e); }
      qeClose();
      if (!ok) { qeToast('Не удалось сохранить'); return; }
      try { if (typeof window.openArticleByType === 'function') window.openArticleByType(ctx.type, ctx.id); } catch (e) {}
      qeToast('Сохранено: ' + qeLabel(hit.k));
    };
    pop.querySelector('.ok').addEventListener('click', save);
    pop.querySelector('.no').addEventListener('click', qeClose);
    pop.querySelector('.ed').addEventListener('click', function () { qeClose(); if (window.__wikiEditRecord) window.__wikiEditRecord(ctx.type, ctx.id); });
    ta.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.stopPropagation(); qeClose(); } else if (e.key === 'Enter' && (e.ctrlKey || e.metaKey || (!multi && !e.shiftKey))) { e.preventDefault(); save(); } });
  }
  function qeFab() {
    var b = document.getElementById('wkQeFab'), art = canEdit() ? qeOpenArticle() : null;
    if (!art) { if (b) b.classList.remove('show'); if (QE.on) qeSet(false); return; }
    qeCss();
    if (!b) {
      b = document.createElement('button'); b.type = 'button'; b.id = 'wkQeFab'; b.className = 'wk-qe-fab'; b.setAttribute('aria-pressed', 'false');
      b.innerHTML = '<span aria-hidden="true">✎</span><span class="t">Быстрая правка</span>'; b.title = 'Нажимай на любой элемент статьи, чтобы поправить его на месте';
      b.addEventListener('click', function () { qeSet(!QE.on); }); document.body.appendChild(b);
    }
    b.classList.add('show');
  }
  function qeSet(on) {
    QE.on = !!on; document.documentElement.classList.toggle('wk-qemode', QE.on); qeClose();
    var b = document.getElementById('wkQeFab'); if (b) { b.setAttribute('aria-pressed', String(QE.on)); b.querySelector('.t').textContent = QE.on ? 'Готово' : 'Быстрая правка'; }
    if (QE.on) qeToast('Нажми на любой элемент статьи');
  }
  document.addEventListener('mouseover', function (e) {
    if (!QE.on || QE.pop) return; var art = qeOpenArticle(); if (!art || !art.box.contains(e.target) || e.target.closest('.article-topbar')) return;
    if (e.target === art.box || (e.target.matches && e.target.matches('#characterArticle,#storyArticle,#fruitArticle,#usefulArticle'))) { if (QE.hov) { QE.hov.classList.remove('wk-qe-hov'); QE.hov = null; } return; } /* v618: рамка вокруг всей статьи только мешала */
    if (QE.hov && QE.hov !== e.target) QE.hov.classList.remove('wk-qe-hov'); QE.hov = e.target; e.target.classList.add('wk-qe-hov');
  }, true);
  document.addEventListener('click', function (e) {
    if (!QE.on) return;
    if (e.target.closest && (e.target.closest('.wk-qe-pop') || e.target.closest('#wkQeFab'))) return;
    var art = qeOpenArticle(); if (!art || !art.box.contains(e.target) || e.target.closest('.article-topbar')) { if (QE.pop) qeClose(); return; }
    e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
    var raw = (window.__wikiRawRecord && window.__wikiRawRecord(art.type, art.id)) || null; if (!raw) { qeToast('Не нашёл запись статьи'); return; }
    var sp = qeSpecial(e.target, art);
    if (sp && window.__wkQePanel) { qeClose(); try { window.__wkQePanel(art.type, art.id, sp); } catch (er) { console.warn(er); } return; }
    var F = qeFields(raw), el = e.target, hit = null, root = document.getElementById(art.cid + 'Content') || art.box;
    while (el && el !== root.parentNode && el !== document.body) { hit = qeMatchEl(el, F); if (hit) break; el = el.parentElement; }
    if (!hit) { qeToast('Не нашёл, какому полю принадлежит этот элемент. Открой редактор.'); return; }
    qeOpen(art, hit, el);
  }, true);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && QE.on && !QE.pop) qeSet(false); });
  setInterval(qeFab, 1200);

  function start() {
    // Запоминаем, какая статья открыта, чтобы кнопка «Редактировать» открывала именно её.
    var orig = window.recordRecentVisit;
    if (typeof orig === 'function' && !orig.__wkEdit) {
      var w = function (type, id) { lastOpened[type] = String(id); return orig.apply(this, arguments); };
      w.__wkEdit = true; window.recordRecentVisit = w;
    }
    new MutationObserver(function () { if (!busy) schedule(); }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
    siteButton(); articleButtons();
    window.addEventListener('wiki:cloud-ready', function () { siteButton(); articleButtons(); });
    window.addEventListener('resize', siteButton);
    setInterval(function () { siteButton(); articleButtons(); }, 1500);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true }); else start();
})();
