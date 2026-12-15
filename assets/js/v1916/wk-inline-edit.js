/* wk-static-js v1115: wk-inline-edit */

(function () {
  'use strict';
  function AS() { try { return typeof appArticleState !== 'undefined' ? appArticleState : null; } catch (e) { return null; } }
  var CFG = {
    character: { root: 'characterArticleContent', wrap: 'characterArticle', arcs: true, photos: true, img: 'person_link', chips: [['connect', 'Связанные статьи']],
      fields: [['nickname', 'Прозвище'], ['status', 'Статус (через запятую)'], ['chapter', 'Глава появления'], ['episode', 'Эпизод появления'], ['person_link', 'Ссылка на фото', 'wide']] },
    story: { root: 'storyArticleContent', wrap: 'storyArticle', desc: true, img: 'image', chips: [['characters', 'Участники'], ['connect', 'Связанные статьи']],
      fields: [['chapters', 'Главы'], ['episodes', 'Эпизоды'], ['saga', 'Сага', 'sel'], ['image', 'Ссылка на изображение', 'wide']] },
    fruit: { root: 'fruitArticleContent', wrap: 'fruitArticle', desc: true, img: 'image', chips: [['connect', 'Связанные статьи']],
      fields: [['type', 'Тип плода', 'sel'], ['appearance', 'Глава появления'], ['episode', 'Эпизод появления'], ['image', 'Ссылка на изображение', 'wide']] },
    useful: { root: 'usefulArticleContent', wrap: 'usefulArticle', desc: true, img: 'image', chips: [['connect', 'Связанные статьи']],
      fields: [['type', 'Категория', 'sel'], ['appearance_chapter', 'Глава появления'], ['appearance_episode', 'Эпизод появления'], ['image', 'Ссылка на изображение', 'wide']] }
  };
  var S = null;
  function canEdit() { try { return typeof window.__wikiCanEdit === 'function' ? !!window.__wikiCanEdit() : false; } catch (e) { return false; } }
  function cur() { var st = AS(); return st && CFG[st.type] ? { t: st.type, c: CFG[st.type], id: String(st.id) } : null; }
  function root() { var c = cur(); return c ? document.getElementById(c.c.root) : null; }
  function arcKey(name) { var l = window.__wkArcList || []; var a = l.filter(function (x) { return x.name === name; })[0]; return a ? a.key : ''; }
  function eh(v) { return String(v == null ? '' : v).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function changed() { if (!S) return 0; return Object.keys(S.vals).filter(function (k) { return S.vals[k] !== S.orig[k]; }).length; }
  function bar() {
    var b = document.querySelector('.wk-ie-bar');
    if (!S) { if (b) b.remove(); return; }
    if (!b) {
      b = document.createElement('div'); b.className = 'wk-ie-bar'; b.setAttribute('role', 'region'); b.setAttribute('aria-label', 'Правка статьи');
      b.innerHTML = '<span class="wk-ie-msg"></span><button type="button" class="wk-ie-act is-save" data-a="save">Сохранить</button><button type="button" class="wk-ie-act" data-a="reset">Сбросить</button>';
      b.addEventListener('click', function (e) { var t = e.target.closest('[data-a]'); if (!t) return; if (t.dataset.a === 'save') save(); else stop(true); });
      document.body.appendChild(b);
    }
    var n = changed();
    b.querySelector('.wk-ie-msg').textContent = n ? 'Изменено полей: ' + n : 'Правь заголовок и текст прямо здесь';
    b.querySelector('.is-save').disabled = !n;
  }
  function fit(ta) { ta.style.height = 'auto'; ta.style.height = (ta.scrollHeight + 4) + 'px'; }
  function tok(t) { return String(t).replace(/[\[\]'"]/g, '').trim(); }
  function chipsWidget(key, label, all, nameOf) {
    var list = String(S.orig[key] || '').split(/[,;\n\r]+/).map(tok).filter(Boolean); S.vals[key] = list.join(', '); S.orig[key] = S.vals[key];
    var w = document.createElement('div'); w.className = 'wk-ie-f is-wide';
    var dl = 'wkIeList_' + key;
    w.innerHTML = '<span>' + label + '</span><div class="wk-ie-chips"></div><input type="text" list="' + dl + '" placeholder="Начни вводить название статьи и выбери из списка" class="wk-ie-add"><datalist id="' + dl + '">' + all.map(function (x) { return '<option value="' + eh(x.name) + '" label="' + eh(x.id) + '"></option>'; }).join('') + '</datalist>';
    var chips = w.querySelector('.wk-ie-chips'), addIn = w.querySelector('.wk-ie-add');
    function draw() {
      S.vals[key] = list.join(', ');
      chips.innerHTML = list.map(function (t, i) { var id = t.split(/\s*@/)[0].trim(); return '<span class="wk-ie-chip">' + eh(nameOf[id] || id) + (t.indexOf('@') >= 0 ? ' <small>' + eh(t.slice(t.indexOf('@'))) + '</small>' : '') + '<button type="button" data-rm="' + i + '" aria-label="Убрать">✕</button></span>'; }).join('') || '<small style="opacity:.6">Пока пусто</small>';
      bar();
    }
    chips.addEventListener('click', function (e) { var bt = e.target.closest('[data-rm]'); if (!bt) return; list.splice(Number(bt.getAttribute('data-rm')), 1); draw(); });
    addIn.addEventListener('change', function () { var v = addIn.value.trim(), hit = all.filter(function (x) { return x.name === v || x.id === v; })[0]; if (hit && hit.id !== S.id && !list.some(function (t) { return t.split(/\s*@/)[0].trim() === hit.id; })) { list.push(hit.id); draw(); } addIn.value = ''; });
    draw(); return w;
  }
  function photosWidget(orig) {
    var ph = []; try { ph = JSON.parse(orig.arc_photos || '[]'); } catch (e) { ph = []; } if (!Array.isArray(ph)) ph = [];
    S.vals.arc_photos = orig.arc_photos || '';
    var faId = window.__wkDeckFirstArc && orig.id ? window.__wkDeckFirstArc(orig.id) : '';
    if (faId && /^(https?:|data:image)/.test(String(orig.person_link || '').trim()) && !ph.some(function (q) { return q && q.arc === faId; })) ph.unshift({ arc: faId, u: String(orig.person_link).trim(), y: orig.person_image_position || '50', x: orig.person_image_position_x || '50', z: orig.person_image_zoom || '100' });
    var pw = document.createElement('div'); pw.className = 'wk-ie-f is-wide'; pw.innerHTML = '<span>Фото по аркам</span><div class="wk-ie-ph"></div><button type="button" class="wk-ie-addph">＋ Добавить фото для арки</button>';
    var phl = pw.querySelector('.wk-ie-ph');
    function dump() { var sA = {}; var out = ph.filter(function (x) { return x.arc && /^(https?:|data:image)/.test(String(x.u || '').trim()); }); out.forEach(function (x) { sA[x.arc] = (sA[x.arc] || 0) + 1; if (sA[x.arc] > 1 && !x.k) x.k = 'n' + sA[x.arc]; }); S.vals.arc_photos = out.length ? JSON.stringify(out) : ''; if (faId) { var r0 = out.filter(function (q) { return q.arc === faId; })[0]; S.vals.person_link = r0 ? String(r0.u).trim() : ''; if (r0) { S.vals.person_image_position = r0.y; S.vals.person_image_position_x = r0.x; S.vals.person_image_zoom = r0.z; } } bar(); }
    function draw() {
      var arcs = window.__wkArcList || [];
      phl.innerHTML = ph.map(function (x, i) { return '<div class="wk-ie-phr" data-i="' + i + '"><select aria-label="Арка"><option value="">— арка —</option>' + arcs.map(function (a) { return '<option value="' + eh(a.id) + '"' + (a.id === x.arc ? ' selected' : '') + '>' + eh(a.name) + '</option>'; }).join('') + '</select><input type="url" placeholder="Ссылка на фото" value="' + eh(x.u || '') + '"><select data-rar aria-label="Редкость карточки"><option value="">Редкость: авто</option>' + [['common', 'Обычная'], ['rare', 'Редкая'], ['epic', 'Эпик'], ['legendary', 'Легенда']].map(function (q) { return '<option value="' + q[0] + '"' + (x.r === q[0] ? ' selected' : '') + '>' + q[1] + '</option>'; }).join('') + '</select><input type="number" min="0" data-ch placeholder="с гл." title="Появится с главы" value="' + eh(x.ch || '') + '" style="width:76px"><input type="number" min="0" data-ep placeholder="с сер." title="Или с серии" value="' + eh(x.ep || '') + '" style="width:76px"><button type="button" data-rmp aria-label="Убрать фото">✕</button></div>'; }).join('');
    }
    phl.addEventListener('input', function (e) { var r2 = e.target.closest('.wk-ie-phr'); if (!r2) return; var x = ph[Number(r2.getAttribute('data-i'))]; if (e.target.hasAttribute('data-rar')) { if (e.target.value) x.r = e.target.value; else delete x.r; } else if (e.target.hasAttribute('data-ch') || e.target.hasAttribute('data-ep')) { var fk = e.target.hasAttribute('data-ch') ? 'ch' : 'ep'; if (Number(e.target.value) > 0) { x[fk] = String(Math.round(Number(e.target.value))); var aid2 = window.__wkArcAt ? window.__wkArcAt(x.ch, x.ep) : ''; if (aid2 && aid2 !== x.arc) { x.arc = aid2; var asel = r2.querySelector('select[aria-label="Арка"]'); if (asel) asel.value = aid2; } } else delete x[fk]; } else if (e.target.tagName === 'SELECT') x.arc = e.target.value; else x.u = e.target.value.trim(); dump(); });
    phl.addEventListener('click', function (e) { var bt = e.target.closest('[data-rmp]'); if (!bt) return; ph.splice(Number(bt.closest('.wk-ie-phr').getAttribute('data-i')), 1); draw(); dump(); });
    pw.querySelector('.wk-ie-addph').addEventListener('click', function () { ph.push({ arc: '', u: '', y: '50', x: '50', z: '100', k: 'p' + Math.random().toString(36).slice(2, 6) }); draw(); });
    draw(); return pw;
  }
  function start() {
    var c = cur(), r = root(); if (!c || !r || S) return;
    var orig = window.__wkInlineRead && window.__wkInlineRead(c.t, c.id); if (!orig) return;
    S = { type: c.t, id: c.id, orig: orig, vals: {}, tas: [] };
    var h1 = r.querySelector('h1');
    if (h1) {
      S.vals.name = orig.name; h1.__wkIeHTML = h1.innerHTML;
      var h0 = h1.textContent.replace(/\s+/g, ' ').trim(), pre = h0.length > orig.name.length && h0.slice(-orig.name.length) === orig.name ? h0.slice(0, h0.length - orig.name.length) : '';
      h1.setAttribute('contenteditable', 'plaintext-only'); h1.setAttribute('spellcheck', 'false');
      if (h1.contentEditable !== 'plaintext-only') h1.setAttribute('contenteditable', 'true');
      h1.addEventListener('input', S.h1in = function () { var tx = h1.textContent.replace(/\s+/g, ' ').trim(); S.vals.name = pre && tx.indexOf(pre) === 0 ? tx.slice(pre.length).trim() : tx; bar(); });
      h1.addEventListener('keydown', function (e) { if (e.key === 'Enter') e.preventDefault(); });
    }
    function addTa(tx, key, label) {
      var ta = document.createElement('textarea'); ta.className = 'wk-ie-ta'; ta.value = orig[key] || ''; ta.setAttribute('aria-label', label);
      tx.hidden = true; tx.after(ta); S.vals[key] = orig[key] || ''; S.tas.push({ ta: ta, tx: tx });
      ta.addEventListener('input', function () { S.vals[key] = ta.value; fit(ta); bar(); }); fit(ta);
    }
    if (c.c.arcs) {
      [].forEach.call(r.querySelectorAll('.wk-arc-item'), function (it) {
        var h3 = it.querySelector('h3'), tx = it.querySelector('.article-text'); if (!h3 || !tx) return;
        var key = arcKey(h3.textContent.trim()); if (!key || !(key in orig)) return; addTa(tx, key, 'Текст арки: ' + h3.textContent.trim());
      });
    }
    if (c.c.desc) { var tx0 = r.querySelector('.description-section .article-text'); if (tx0) addTa(tx0, 'description', 'Описание'); }
    var pn = document.createElement('div'); pn.className = 'wk-ie-panel';
    pn.innerHTML = c.c.fields.map(function (f) {
      var ctl;
      if (f[2] === 'sel') { var opts = (window.__wkInlineOptions && window.__wkInlineOptions(c.t, f[0])) || [], cv = String(orig[f[0]] || ''); if (cv && opts.indexOf(cv) < 0) opts.unshift(cv); ctl = '<select data-k="' + f[0] + '"><option value=""></option>' + opts.map(function (o) { return '<option value="' + eh(o) + '">' + eh(o) + '</option>'; }).join('') + '</select>'; }
      else ctl = '<input type="text" data-k="' + f[0] + '">';
      return '<label class="wk-ie-f' + (f[2] === 'wide' ? ' is-wide' : '') + '"><span>' + eh(f[1]) + '</span>' + ctl + '</label>';
    }).join('');
    [].forEach.call(pn.querySelectorAll('input[data-k],select[data-k]'), function (inp) {
      var k = inp.getAttribute('data-k'); inp.value = orig[k] || ''; S.vals[k] = orig[k] || '';
      inp.addEventListener(inp.tagName === 'SELECT' ? 'change' : 'input', function () {
        S.vals[k] = inp.value.trim(); bar();
        if (k === c.c.img) { var im = r.querySelector('.article-inline-image'); if (im && /^(https?:|data:image)/.test(S.vals[k])) { im.src = S.vals[k]; var w = im.closest('.image-load-error'); if (w) w.classList.remove('image-load-error'); im.classList.remove('wiki-img-failed'); } }
      });
    });
    var all = (window.__wkInlineList && window.__wkInlineList()) || [], nameOf = {}; all.forEach(function (x) { nameOf[x.id] = x.name; });
    c.c.chips.forEach(function (ch) { pn.appendChild(chipsWidget(ch[0], ch[1], all, nameOf)); });
    if (c.c.photos) pn.appendChild(photosWidget(orig));
    S.panel = pn; var anchor = r.querySelector('.article-hero-layout'); if (anchor) anchor.before(pn); else if (h1) h1.after(pn);
    var im0 = r.querySelector('.article-inline-image'); S.img0 = im0 ? im0.getAttribute('src') : null;
    document.body.classList.add('wk-ie-on'); r.classList.add('wk-ie-on');
    bar(); updBtn();
    if (h1) h1.focus();
  }
  function stop(discard) {
    var r = root();
    if (S && r) {
      var h1 = r.querySelector('h1'); if (h1) { h1.removeAttribute('contenteditable'); if (discard && h1.__wkIeHTML != null) h1.innerHTML = h1.__wkIeHTML; if (S.h1in) h1.removeEventListener('input', S.h1in); }
      S.tas.forEach(function (o) { o.ta.remove(); o.tx.hidden = false; });
      if (S.panel) S.panel.remove(); if (discard && S.img0) { var im = r.querySelector('.article-inline-image'); if (im) im.setAttribute('src', S.img0); }
      r.classList.remove('wk-ie-on');
    }
    document.body.classList.remove('wk-ie-on'); S = null; bar(); updBtn();
  }
  function save() {
    if (!S || !changed()) return;
    var vals = {}; Object.keys(S.vals).forEach(function (k) { if (S.vals[k] !== S.orig[k]) vals[k] = S.vals[k]; });
    if ('name' in vals && !vals.name) { alert('Название не может быть пустым.'); return; }
    var ok = false; try { ok = window.__wkInlineSave && window.__wkInlineSave(S.type, S.id, vals); } catch (e) { ok = false; }
    if (ok) stop(false);
  }
  function updBtn() {
    if (!canEdit()) { var b0 = document.querySelector('.wk-ie-btn'); if (b0) b0.remove(); if (S) { S = null; document.body.classList.remove('wk-ie-on'); bar(); } return; } /* v1916 */
    var c = cur(), wrap = c && document.getElementById(c.c.wrap), top = wrap && wrap.querySelector('.article-topbar'), b = document.querySelector('.wk-ie-btn');
    var mob = window.innerWidth <= 900, host = mob ? document.body : top, vis = host && canEdit() && wrap && getComputedStyle(wrap).display !== 'none';
    if (!vis) { if (b) b.remove(); if (S) { S = null; document.body.classList.remove('wk-ie-on'); bar(); } return; }
    if (b && b.parentNode !== host) { b.remove(); b = null; }
    if (!b) { b = document.createElement('button'); b.type = 'button'; b.className = 'wk-ie-btn'; host.appendChild(b); b.addEventListener('click', function () { if (S) stop(true); else start(); }); }
    b.textContent = S ? '✕ Закрыть правку' : '✎ Править в статье';
    b.setAttribute('aria-pressed', S ? 'true' : 'false'); b.setAttribute('aria-label', S ? 'Закрыть правку' : 'Править в статье');
  }
  var t = 0;
  new MutationObserver(function () { if (!t) t = requestAnimationFrame(function () { t = 0; var c = cur(); if (S && (!c || c.id !== S.id || c.t !== S.type)) { stop(true); } else if (S && root() && !root().classList.contains('wk-ie-on')) { S = null; document.body.classList.remove('wk-ie-on'); bar(); } updBtn(); }); }).observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener('keydown', function (e) { if (S && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); save(); } else if (S && e.key === 'Escape' && !changed()) stop(true); });
  setInterval(updBtn, 1500);
})();
