/* wk-static-js v1123: wk-bundle1117-editor-effects */
/* wk-bundle1117-part: wk-v13-js */
try {
/* wk-static-js v1115: wk-v13-js */

/* ===================================================================
   Обновление v13 (02.11.2026 · 74): редактор — отдельная вкладка «Оформление».
   «📝 Статья» — имя, описание, привязки; «✨ Оформление» — эффекты карточки
   и заголовка на всю ширину экрана с живыми превью в разных местах сайта.
   =================================================================== */
(function () {
  'use strict'; var $ = __wkU.q;
  var view = 'main';
  try { view = sessionStorage.getItem('wkEdView') === 'look' ? 'look' : 'main'; } catch (e) {}
  
  function q(f, k) { return f.querySelector('[data-field="' + k + '"],[data-wk-hold="' + k + '"]'); }
  function val(f, k) { var el = q(f, k); return el ? String(el.value || '').trim() : ''; }
  function fxSection(f) { var el = q(f, 'card_fx') || q(f, 'title_fx'); return el ? el.closest('.wiki-editor-section') : null; }

  function setView(f, v) {
    view = v; try { sessionStorage.setItem('wkEdView', v); } catch (e) {}
    f.setAttribute('data-wk-view', v);
    var ov = document.getElementById('wikiEditorOverlay'); if (ov) ov.classList.toggle('wk-ed-wide', v === 'look');
    f.querySelectorAll('.wk-view-bar [data-view]').forEach(function (b) { var on = b.getAttribute('data-view') === v; b.classList.toggle('active', on); b.setAttribute('aria-selected', String(on)); });
    var sec = fxSection(f);
    if (sec && v === 'look' && sec.classList.contains('collapsed')) { sec.classList.remove('collapsed'); var h = sec.querySelector('[aria-expanded]'); if (h) h.setAttribute('aria-expanded', 'true'); }
    var sc = f.closest('.wiki-editor-main') || f; sc.scrollTop = 0; f.scrollTop = 0;
    if (v === 'look') schedule();
  }
  function mount() {
    var f = document.getElementById('wikiEditorForm'); if (!f) { var ov0 = document.getElementById('wikiEditorOverlay'); if (ov0) ov0.classList.remove('wk-ed-wide'); return; }
    var sec = fxSection(f);
    var bar = f.querySelector(':scope > .wk-view-bar');
    if (!sec) { if (bar) bar.remove(); f.removeAttribute('data-wk-view'); var ov1 = document.getElementById('wikiEditorOverlay'); if (ov1) ov1.classList.remove('wk-ed-wide'); return; }
    sec.classList.add('wk-look-sec');
    if (!bar) {
      bar = document.createElement('div'); bar.className = 'wk-view-bar'; bar.setAttribute('role', 'tablist');
      bar.innerHTML = '<button type="button" role="tab" data-view="main">📝 Статья<small>имя, описание, привязки</small></button><button type="button" role="tab" data-view="look">✨ Оформление<small>эффекты карточки и заголовка</small></button>';
      var anchor = f.querySelector(':scope > .wiki-editor-form-title');
      if (anchor) anchor.after(bar); else f.insertBefore(bar, f.firstChild);
      bar.addEventListener('click', function (e) { var b = e.target.closest('[data-view]'); if (b) setView(f, b.getAttribute('data-view')); });
    }
    if (f.getAttribute('data-wk-view') !== view) setView(f, view);
    stage(f, sec);
  }

  /* ---------- Живые превью в разных местах ---------- */
  var PLACES = [['cat', 'Каталог', 'карточка M'], ['hero', 'Витрина', 'большая карточка'], ['shelf', 'Полка', 'маленькая'], ['map', 'Карта связей', 'кружок']];
  function stage(f, sec) {
    var fields = sec.querySelector('.wiki-editor-fields'); if (!fields) return null;
    var st = fields.querySelector(':scope > .wk-lk-stage');
    if (!st) {
      st = document.createElement('div'); st.className = 'wk-lk-stage';
      st.innerHTML = '<div class="wk-lk-head"><b>Как карточка выглядит на сайте</b><small>Превью обновляются сразу, пока ты меняешь настройки. Наведи на карточку — эффекты оживут.</small></div><div class="wk-lk-row">'
        + PLACES.map(function (p) { return '<figure class="wk-lk is-' + p[0] + '"><div class="wk-lk-card"><img class="wk-lk-img" alt=""><div class="wk-lk-txt"><div class="wk-lk-title card-title"></div><span class="wk-lk-chip"></span></div></div><figcaption>' + p[1] + '<small>' + p[2] + '</small></figcaption></figure>'; }).join('') + '</div>';
      fields.insertBefore(st, fields.firstChild);
      st.querySelectorAll('.wk-lk-card').forEach(function (c) { c.addEventListener('pointerenter', function () { c.classList.add('wk-live', 'is-moving'); }); c.addEventListener('pointerleave', function () { c.classList.remove('wk-live', 'is-moving'); }); });
    }
    return st;
  }
  function pvBind(pv, f) {
    function S() { return f.__wkPv || (f.__wkPv = { mode: '', src: '', x: 50, y: 50, z: 100 }); }
    function refresh() { schedule(); setTimeout(pvSync, 350); }
    pv.addEventListener('change', function (e) {
      var t = e.target;
      if (t.hasAttribute('data-pvsrc')) { S().mode = t.value; refresh(); pvSync(); }
      else if (t.hasAttribute('data-pvfile') && t.files && t.files[0]) {
        var fr = new FileReader(); fr.onload = function () { Object.assign(S(), { mode: 'own', src: String(fr.result), x: 50, y: 50, z: 100 }); pvSync(); schedule(); }; fr.readAsDataURL(t.files[0]); t.value = '';
      }
    });
    pv.addEventListener('input', function (e) {
      var r = e.target; if (!r.hasAttribute || !r.hasAttribute('data-pvr')) return;
      var k = r.getAttribute('data-pvr'), v = Number(r.value), st = S(), o = pv.querySelector('[data-pvo="' + k + '"]'); if (o) o.textContent = v + (k === 'z' ? '%' : '%');
      if (st.mode === 'own') { st[k] = v; schedule(); return; }
      if (/^a:\d+$/.test(st.mode)) { var box = f.querySelector('.wk-ap-ed'), api = box && box.__wkAp, p = {}; p[k] = v; if (api) { api.set(Number(st.mode.slice(2)), p); schedule(); } }
    });
    pv.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-pvup')) { var fi = pv.querySelector('[data-pvfile]'); if (fi) fi.click(); }
      else if (b.hasAttribute('data-pvurl')) { var u = window.prompt('Ссылка на картинку для превью (не сохраняется в статью)', ''); u = String(u || '').trim(); if (/^https?:\/\//i.test(u)) { Object.assign(S(), { mode: 'own', src: u, x: 50, y: 50, z: 100 }); pvSync(); schedule(); } }
    });
    function pvSync() {
      var pvs0 = pv.querySelector('.wk-pvs'); if (pvs0) pvs0.hidden = !f.querySelector('[data-field="arc_photos"]');
      var sel = pv.querySelector('[data-pvsrc]'); if (!sel) return;
      var st = S(); if (!st.__auto) { var l0 = pvList(f); if (l0.length) { st.__auto = 1; if (!st.mode) { st.mode = 'a:' + l0[l0.length - 1].i; schedule(); } } }
      var arcs = window.__wkArcList || [], nm = function (id) { return (arcs.filter(function (a) { return a.id === id; })[0] || {}).name || 'арка'; };
      var opts = '<option value="">Как на сайте</option>' + pvList(f).map(function (o, n) { return '<option value="a:' + o.i + '">Фото арки: ' + nm(o.x.arc).replace(/</g, '&lt;') + (pvList(f).filter(function (q) { return q.x.arc === o.x.arc; }).length > 1 ? ' №' + (n + 1) : '') + '</option>'; }).join('') + (st.src ? '<option value="own">Своё фото (временное)</option>' : '');
      if (sel.__o !== opts) { sel.innerHTML = opts; sel.__o = opts; }
      if (!/^a:\d+$/.test(st.mode) || !pvList(f).some(function (q) { return 'a:' + q.i === st.mode; })) { if (/^a:\d+$/.test(st.mode)) st.mode = ''; }
      sel.value = st.mode;
      var cr = pv.querySelector('.wk-pvs-c'), c = st.mode === 'own' ? st : (/^a:\d+$/.test(st.mode) ? (function () { var o = pvList(f).filter(function (q) { return 'a:' + q.i === st.mode; })[0]; return o ? pvCrop(o) : null; })() : null);
      if (cr) { cr.hidden = !c; if (c) { ['x', 'y', 'z'].forEach(function (k) { var r = cr.querySelector('[data-pvr="' + k + '"]'), o = cr.querySelector('[data-pvo="' + k + '"]'); if (r && document.activeElement !== r) r.value = c[k]; if (o) o.textContent = Math.round(c[k]) + '%'; }); var nt = cr.querySelector('[data-pvnote]'); if (nt) nt.textContent = (st.mode === 'own' ? 'Временное фото: в статью не попадёт, только для просмотра. ' : 'Кадр записывается в фото этой арки. ') + 'Тяни фото на карточке, колесо мыши — масштаб. «В колоде» и «Витрина» (горизонтальная) настраиваются отдельно от каталога.'; } }
    }
    function target() { var st = S(); if (st.mode === 'own' && st.src) return { own: true }; if (/^a:\d+$/.test(st.mode || '')) { var idx = Number(st.mode.slice(2)), o = pvList(f).filter(function (q) { return q.i === idx; })[0]; if (o) return { idx: idx, o: o }; } return null; }
    function curOf(t, place) { var c = t.own ? S() : pvCrop(t.o); if (place === 'hero' && c.hc) return c.hc; if (place === 'deck') return c.dk || { x: c.x, y: c.y, z: 100 + Math.min(150, c.z - 100) * 0.4 }; return { x: c.x, y: c.y, z: c.z }; }
    function commit(t, place, c) {
      var x = Math.round(c.x * 10) / 10, y = Math.round(c.y * 10) / 10, z = Math.round(c.z * 10) / 10;
      if (t.own) { var st = S(); if (place === 'hero') st.hc = { x: x, y: y, z: z }; else if (place === 'deck') st.dk = { x: x, y: y, z: z }; else { st.x = x; st.y = y; st.z = z; } schedule(); return; }
      var box = f.querySelector('.wk-ap-ed'), api = box && box.__wkAp; if (!api) return;
      api.set(t.idx, place === 'hero' ? { hc: x + ',' + y + ',' + z } : place === 'deck' ? { dx: x, dy: y, dz: z } : { x: x, y: y, z: z }); schedule();
    }
    var dg = null;
    pv.addEventListener('pointerdown', function (e) {
      var card = e.target.closest && e.target.closest('.wk-lk-card'); if (!card || !pv.contains(card)) return; var t = target(); if (!t) return;
      var place = (card.closest('.wk-lk').className.match(/is-(\w+)/) || [])[1]; var c = curOf(t, place);
      var im0 = card.querySelector('.wk-lk-img'), cw = card.offsetWidth || 1, ch = card.offsetHeight || 1, nw = im0 && im0.naturalWidth, nh = im0 && im0.naturalHeight, sc = nw && nh ? Math.max(cw / nw, ch / nh) : 0;
      dg = { card: card, img: im0, place: place, t: t, sx: e.clientX, sy: e.clientY, c: c, n: c, dx: sc ? cw - c.z / 100 * nw * sc : 0, dy: sc ? ch - c.z / 100 * nh * sc : 0, cw: cw, ch: ch, raf: 0, ev: null }; window.__wkPvBusy = 1; card.classList.add('wk-pvdrag'); card.classList.remove('wk-live', 'is-moving'); try { card.setPointerCapture(e.pointerId); } catch (er) {} e.preventDefault();
    });
    pv.addEventListener('pointermove', function (e) {
      if (!dg) return; dg.ev = e; if (dg.raf) return;
      dg.raf = requestAnimationFrame(function () {
        if (!dg) return; dg.raf = 0; var ev = dg.ev, mx = ev.clientX - dg.sx, my = ev.clientY - dg.sy;
        var nx = dg.c.x, ny = dg.c.y;
        if (Math.abs(dg.dx) > 0.5) nx = dg.c.x + mx / dg.dx * 100; else nx = dg.c.x - mx / dg.cw * 100;
        if (Math.abs(dg.dy) > 0.5) ny = dg.c.y + my / dg.dy * 100; else ny = dg.c.y - my / dg.ch * 100;
        nx = Math.round(Math.max(0, Math.min(100, nx)) * 10) / 10; ny = Math.round(Math.max(0, Math.min(100, ny)) * 10) / 10;
        dg.n = { x: nx, y: ny, z: dg.c.z }; var img = dg.img; if (img) { img.style.objectPosition = nx + '% ' + ny + '%'; img.style.transformOrigin = nx + '% ' + ny + '%'; }
      });
    });
    function dgEnd() { if (!dg) return; var d = dg; dg = null; if (d.raf) cancelAnimationFrame(d.raf); d.card.classList.remove('wk-pvdrag'); if (d.n !== d.c) commit(d.t, d.place, d.n); setTimeout(function () { window.__wkPvBusy = 0; }, 60); }
    pv.addEventListener('pointerup', dgEnd); pv.addEventListener('pointercancel', dgEnd);
    var wh = null;
    pv.addEventListener('wheel', function (e) {
      var card = e.target.closest && e.target.closest('.wk-lk-card'); if (!card) return; var t = target(); if (!t) return; e.preventDefault();
      var place = (card.closest('.wk-lk').className.match(/is-(\w+)/) || [])[1];
      if (!wh || wh.card !== card) { wh = { card: card, place: place, t: t, c: curOf(t, place), z: 0, tm: 0 }; wh.z = wh.c.z; }
      wh.z = Math.max(100, Math.min(250, Math.round(wh.z * Math.exp(-e.deltaY * 0.0012) * 10) / 10));
      window.__wkPvBusy = 1; var img = card.querySelector('.wk-lk-img'); if (img) img.style.transform = 'scale(' + wh.z / 100 + ')';
      clearTimeout(wh.tm); var w0 = wh; wh.tm = setTimeout(function () { commit(w0.t, w0.place, { x: w0.c.x, y: w0.c.y, z: w0.z }); wh = null; setTimeout(function () { window.__wkPvBusy = 0; }, 60); }, 220);
    }, { passive: false });
    window.__wkPvSel = function (fm, n) { if (fm !== f) return; var st = S(); st.mode = 'a:' + n; st.__auto = 1; try { pvSync(); } catch (e) {} schedule(); };
    pv.__sync = pvSync; setTimeout(pvSync, 200);
  }
  window.__wkPvBind = pvBind;
  var pend = 0;
  function schedule() { if (pend) return; pend = setTimeout(function () { pend = 0; update(); }, 300); }
  /* ---------- Источник фото для бокового превью «Как увидит читатель» ---------- */
  function pvList(f) { var l = []; try { l = JSON.parse(val(f, 'arc_photos') || '[]'); } catch (e) {} return (Array.isArray(l) ? l : []).map(function (x, i) { return { i: i, x: x }; }).filter(function (o) { return o.x && /^(https?:|data:image)/.test(String(o.x.u || '').trim()); }); }
  function pvHc(v) { var m = String(v || '').split(','); if (m.length < 3 || m[0] === '') return null; return { x: +m[0], y: +m[1], z: +m[2] }; }
  function pvCrop(o) { var x = o.x, px = x.x == null || x.x === '' ? 50 : Number(x.x), py = x.y == null || x.y === '' ? 50 : Number(x.y), pz = Math.max(100, Number(x.z) || 100); var dk = x.dz != null && String(x.dz) !== '' ? { x: Number(x.dx) || 50, y: Number(x.dy) || 50, z: Math.max(100, Number(x.dz) || 100) } : null; return { src: String(x.u).trim(), x: px, y: py, z: pz, hc: pvHc(x.hc), dk: dk }; }
  function pvOverride(f) {
    var S = f.__wkPv; if (!S) return null;
    if (S.mode === 'own' && S.src) return { src: S.src, x: S.x, y: S.y, z: S.z, hc: S.hc || null, dk: S.dk || null };
    if (/^a:\d+$/.test(S.mode || '')) { var idx = Number(S.mode.slice(2)), o = pvList(f).filter(function (q) { return q.i === idx; })[0]; if (o) return pvCrop(o); }
    return null;
  }
  function cropStyle(f, place) {
    var PV = place === 'map' ? null : pvOverride(f);
    if (PV) { var PH = place === 'hero' && PV.hc ? PV.hc : place === 'deck' ? (PV.dk || { x: PV.x, y: PV.y, z: 100 + Math.min(150, PV.z - 100) * 0.4 }) : PV; return { src: PV.src, pos: PH.x + '% ' + PH.y + '%', tr: 'scale(' + PH.z / 100 + ')', org: PH.x + '% ' + PH.y + '%' }; }
    var LK = f.__wkLook; if (LK && LK.id != null) { try { var pj = JSON.parse(val(f, 'arc_photos') || '[]').filter(function (x) { return x && String(x.arc) === LK.id; })[0]; if (pj && /^(https?:|data:image)/.test(String(pj.u || '').trim())) { var px = pj.x == null || pj.x === '' ? 50 : Number(pj.x), py = pj.y == null || pj.y === '' ? 50 : Number(pj.y), pz = Math.max(100, Number(pj.z) || 100); return { src: String(pj.u).trim(), pos: px + '% ' + py + '%', tr: 'scale(' + pz / 100 + ')', org: px + '% ' + py + '%' }; } } catch (e) {} }
    // для персонажей берём кадры из блока «Кадр в разных карточках» — он всегда актуален
    if (place === 'map') {
      var mc = window.__wkMapEditorCrop ? window.__wkMapEditorCrop() : null, ms = val(f, q(f, 'person_link') ? 'person_link' : 'image');
      if (mc) return { src: ms, pos: mc.x + '% ' + mc.y + '%', tr: 'scale(' + mc.z / 100 + ')', org: mc.x + '% ' + mc.y + '%' };
    }
    var map = { cat: 'm', deck: 'm', hero: 'hero', shelf: 'shelf', map: 'm' };
    var im = document.querySelector('#wikiEditorOverlay .wk-csz.is-' + map[place] + ' .wk-csz-frame > img');
    if (im && im.getAttribute('src')) return { src: im.getAttribute('src'), pos: im.style.objectPosition, tr: im.style.transform, org: im.style.transformOrigin };
    var pre = q(f, 'person_link') ? 'person_' : '';
    var src = val(f, pre ? 'person_link' : 'image');
    if (pre && !/^(https?:|data:image)/.test(String(src || '').trim())) { var pl = pvList(f); if (pl.length) { var pc = pvCrop(pl[pl.length - 1]); return { src: pc.src, pos: pc.x + '% ' + pc.y + '%', tr: 'scale(' + pc.z / 100 + ')', org: pc.x + '% ' + pc.y + '%' }; } }
    var n = function (k, d) { var v = Number(val(f, pre + k)); return val(f, pre + k) === '' || !isFinite(v) ? d : v; };
    var x = n('image_position_x', 50), y = n('image_position', 50), z = Math.max(100, n('image_zoom', 100));
    return { src: src, pos: x + '% ' + y + '%', tr: 'scale(' + z / 100 + ')', org: x + '% ' + y + '%' };
  }
  function update() {
    if (window.__wkPvBusy) { pend = setTimeout(function () { pend = 0; update(); }, 200); return; }
    var f = document.getElementById('wikiEditorForm'); if (!f) return;
    var pvp = document.getElementById('wkEdPv'), look = f.getAttribute('data-wk-view') === 'look';
    if (pvp && pvp.getClientRects().length === 0) pvp = null;
    if (!look && !pvp) return;
    var sec = fxSection(f); var st = look && sec ? stage(f, sec) : null; if (!st && !pvp) return;
    var figs = (st ? [].slice.call(st.querySelectorAll('.wk-lk')) : []).concat(pvp ? [].slice.call(pvp.querySelectorAll('.wk-lk')) : []);
    var pv = f.querySelector('.wk-fx-preview');
    var fx = pv ? pv.getAttribute('data-fx') || '' : '';
    var amb = pv ? pv.getAttribute('data-amb') || '' : '';
    var acc = pv ? (pv.style.getPropertyValue('--wk-acc') || getComputedStyle(pv).getPropertyValue('--wk-acc')).trim() : '';
    var cs = val(f, 'card_style'), tfx = val(f, 'title_fx'), tst = val(f, 'title_style');
    if (tfx === 'none') tfx = '';
    try { var pv0 = document.getElementById('wkEdPv'); if (pv0 && pv0.__sync) pv0.__sync(); } catch (e) {}
    var name = val(f, 'name') || 'Название', chip = (val(f, 'status').split(',')[0] || val(f, 'type') || val(f, 'saga') || val(f, 'arc') || '').trim();
    var rar = val(f, 'rarity');
    var ed = window.__wkCutEditorState ? window.__wkCutEditorState() : null;
    figs.forEach(function (fig, i) {
      var place = fig.className.match(/is-(\w+)/)[1], card = fig.querySelector('.wk-lk-card'), img = card.querySelector('.wk-lk-img');
      var c = cropStyle(f, place);
      if (c.src && /^(https?:|data:image)/.test(c.src)) { if (img.getAttribute('src') !== c.src) img.setAttribute('src', c.src); img.hidden = false; } else { img.removeAttribute('src'); img.hidden = true; }
      img.style.objectPosition = c.pos; img.style.transform = c.tr; img.style.transformOrigin = c.org;
      if (acc) card.style.setProperty('--wk-acc', acc); else card.style.removeProperty('--wk-acc');
      if (rar) card.setAttribute('data-wk-rar', rar); else card.removeAttribute('data-wk-rar');
      if (place === 'map') { var TC = { person_link: '#60a5fa' }; card.style.setProperty('--wk-mapc', q(f, 'person_link') ? '#60a5fa' : (q(f, 'chapters') ? '#fbbf24' : (q(f, 'owner') ? '#f472b6' : '#34d399'))); return; }
      // эффект карточки
      if (fx && fx !== 'none') {
        if (card.getAttribute('data-fx') !== fx) card.setAttribute('data-fx', fx);
        if (!card.querySelector(':scope > .wk-fx-a')) { var a = document.createElement('span'); a.className = 'wk-fx-a'; var b = document.createElement('span'); b.className = 'wk-fx-b'; card.appendChild(a); card.appendChild(b); }
      } else card.removeAttribute('data-fx');
      try { if (window.__wikiApplyAmb) window.__wikiApplyAmb(card, amb, 'wk-lk-' + i); } catch (e) {}
      try { if (window.__wikiApplyCardStyle) window.__wikiApplyCardStyle(card, cs, 'wk-lk-' + i); } catch (e) {}
      // заголовок
      var t = card.querySelector('.wk-lk-title');
      if (t.textContent !== name) t.textContent = name;
      t.setAttribute('data-tfx-text', name); t.title = name;
      if (tfx) t.setAttribute('data-tfx', tfx); else t.removeAttribute('data-tfx');
      try { if (window.__wikiApplyTitleStyle) window.__wikiApplyTitleStyle(t, tst, tfx); } catch (e) {}
      var ch = card.querySelector('.wk-lk-chip'); ch.textContent = chip; ch.hidden = !chip;
      // PNG-режим
      try {
        if (window.__wkApplyCut) {
          var v = ed && ed.v ? ed.v : ''; if (v === 'photo' && !ed.back) v = 'plain';
          window.__wkApplyCut(card, v, ed ? ed.back : '', ed ? ed.cfg : null, { front: img });
        }
      } catch (e) {}
    });
  }
  window.__wkLookUpdate = schedule;

  var mp = 0;
  new MutationObserver(function (ms) {
    for (var i = 0; i < ms.length; i++) { var t = ms[i].target; if (t && t.closest && t.closest('.wk-lk-stage')) continue; if (!mp) mp = requestAnimationFrame(function () { mp = 0; try { mount(); } catch (e) { console.warn('v13', e); } }); break; }
  }).observe(document.documentElement, { childList: true, subtree: true });
  ['input', 'change', 'click', 'pointerup'].forEach(function (ev) { document.addEventListener(ev, function (e) { if (e.target && e.target.closest && e.target.closest('#wikiEditorForm') && !e.target.closest('.wk-lk-stage')) schedule(); }, true); });
  // большое превью эффекта меняет атрибуты — повторяем их
  new MutationObserver(function (ms) { if (ms.some(function (m) { return m.target.classList && m.target.classList.contains('wk-fx-preview'); })) schedule(); }).observe(document.documentElement, { attributes: true, subtree: true, attributeFilter: ['data-fx', 'data-amb', 'style'] });
})();


} catch (wkBundleError1117) { if (typeof window.reportError === "function") window.reportError(wkBundleError1117); else setTimeout(function(){throw wkBundleError1117;},0); }
/* wk-bundle1117-part: wk-v14-js */
try {
/* wk-static-js v1116: wk-v14-js */

/* ===================================================================
   Обновление v14 (02.11.2026 · 75): кадр иконки для карты связей.
   Поле записи map_crop = "x,y,z" (по умолчанию — кадр карточки).
   Работает в карте связей статьи, в «Карте мира» и в превью редактора.
   =================================================================== */
(function () {
  'use strict'; var raw = __wkU.rawById;
  
  function num(v, a, b, d) { v = Number(v); return v === '' || !isFinite(v) ? d : Math.max(a, Math.min(b, v)); }
  function parse(v) { var m = String(v || '').split(','); if (m.length < 3 || m[0] === '') return null; return { x: num(m[0], 0, 100, 50), y: num(m[1], 0, 100, 30), z: num(m[2], 100, 400, 100) }; }
  function fromRec(t, r) {
    if (!r) return { x: 50, y: 30, z: 100 };
    var own = parse(r.map_crop); if (own) return own;
    var pre = t === 'character' ? 'person_' : '';
    return { x: num(r[pre + 'image_position_x'], 0, 100, 50), y: num(r[pre + 'image_position'], 0, 100, t === 'character' ? 25 : 50), z: num(r[pre + 'image_zoom'], 100, 400, 100) };
  }
  var cache = {}, cacheT = 0;
  function mapCrop(t, id) {
    if (t === 'arc') t = 'story';
    var now = Date.now(); if (now - cacheT > 1500) { cache = {}; cacheT = now; }
    var k = t + ':' + id; if (!(k in cache)) cache[k] = fromRec(t, raw(t, id));
    return cache[k];
  }
  window.__wkMapCrop = mapCrop;
  // Геометрия как у object-fit:cover + object-position + scale() вокруг той же точки
  function geom(iw, ih, box, c) {
    if (!iw || !ih) return null;
    var s0 = box / Math.min(iw, ih), w0 = iw * s0, h0 = ih * s0;
    var l0 = -(w0 - box) * c.x / 100, t0 = -(h0 - box) * c.y / 100, z = c.z / 100;
    var ox = box * c.x / 100, oy = box * c.y / 100;
    return { x: ox + (l0 - ox) * z, y: oy + (t0 - oy) * z, w: w0 * z, h: h0 * z };
  }
  window.__wkMapGeom = geom;
  function cssCrop(img, c) { img.style.objectFit = 'cover'; img.style.objectPosition = c.x + '% ' + c.y + '%'; img.style.transform = 'scale(' + c.z / 100 + ')'; img.style.transformOrigin = c.x + '% ' + c.y + '%'; }

  /* ---------- Карта связей в статье (SVG) ---------- */
  var sizes = new Map(), sizing = new Map(), SIZE_LIMIT1123 = 256;
  function natural(url, cb) {
    if (!url) return;
    if (sizes.has(url)) { var sz = sizes.get(url); sizes.delete(url); sizes.set(url,sz); cb(sz); return; }
    if (sizing.has(url)) { sizing.get(url).push(cb); return; }
    var callbacks = [cb], im = new Image(), done = false;
    sizing.set(url,callbacks); im.decoding = 'async';
    var timer = setTimeout(function(){finish(false);im.removeAttribute('src');},10000);
    function finish(ok) {
      if(done)return; done=true;clearTimeout(timer);im.onload=im.onerror=null;sizing.delete(url);
      if(!ok||!im.naturalWidth||!im.naturalHeight)return;
      var sz=[im.naturalWidth,im.naturalHeight];sizes.set(url,sz);
      if(sizes.size>SIZE_LIMIT1123)sizes.delete(sizes.keys().next().value);
      callbacks.forEach(function(fn){try{fn(sz);}catch(e){if(window.reportError)window.reportError(e);}});
    }
    im.onload=function(){finish(true);};im.onerror=function(){finish(false);};im.src=url;
  }
  function fixSvg(svg) {
    svg.querySelectorAll('g.wk-rel-node[data-type][data-id]').forEach(function (g) {
      var im = g.querySelector('image'), cl = g.querySelector('clipPath circle'); if (!im || !cl) return;
      var t = g.getAttribute('data-type'); if (!/^(character|fruit|useful|arc)$/.test(t)) return;
      var c = mapCrop(t, g.getAttribute('data-id')), href = im.getAttribute('href') || im.getAttributeNS('http://www.w3.org/1999/xlink', 'href');
      var cx = +cl.getAttribute('cx'), cy = +cl.getAttribute('cy'), r = +cl.getAttribute('r') + 2;
      var sig = [c.x, c.y, c.z, href, cx, cy, r].join('|'); if (im.__wkSig === sig) return; im.__wkSig = sig;
      natural(href, function (sz) {
        if (!im.isConnected || im.__wkSig !== sig) return;
        var gm = geom(sz[0], sz[1], r * 2, c); if (!gm) return;
        im.setAttribute('preserveAspectRatio', 'none');
        im.setAttribute('x', (cx - r + gm.x).toFixed(1)); im.setAttribute('y', (cy - r + gm.y).toFixed(1));
        im.setAttribute('width', gm.w.toFixed(1)); im.setAttribute('height', gm.h.toFixed(1));
      });
    });
  }
  function scanSvgs() { document.querySelectorAll('.wk-rel-canvas svg').forEach(fixSvg); }

  /* ---------- Редактор: «Иконка на карте связей» ---------- */
  function editorWho(form) {
    var id = form.querySelector('[data-field="id"]'); id = id ? String(id.value || '').trim() : ''; if (!id) return null;
    var t = form.querySelector('[data-field="person_link"]') ? 'character' : null;
    if (!t) ['fruit', 'useful', 'story'].some(function (x) { if (raw(x, id)) { t = x; return true; } return false; });
    return t ? { type: t, id: id } : null;
  }
  function imgOf(form) {
    var v = ['person_link', 'image'].map(function (k) { var el = form.querySelector('[data-field="' + k + '"]'); return el ? String(el.value || '').trim() : ''; }).filter(Boolean)[0] || '';
    return /^(https?:|data:image)/.test(v) ? v : '';
  }
  var MS = null; // { key, type, id, crop, own }
  window.__wkMapEditorCrop = function () { return MS ? MS.crop : null; };
  function mount() {
    var form = document.getElementById('wikiEditorForm'); if (!form) { MS = null; return; }
    var sec = (form.querySelector('[data-field="card_fx"]') || form.querySelector('[data-field="title_fx"]')); sec = sec && sec.closest('.wiki-editor-section');
    var fields = sec && sec.querySelector('.wiki-editor-fields'); if (!fields) return;
    var who = editorWho(form); if (!who) return;
    var key = who.type + ':' + who.id, box = fields.querySelector(':scope > .wk-map-ed');
    if (box && box.getAttribute('data-for') === key) { sync(box, form); return; }
    if (box) box.remove();
    var r = raw(who.type, who.id) || {};
    MS = { key: key, type: who.type, id: who.id, own: !!parse(r.map_crop), crop: fromRec(who.type, r) };
    box = document.createElement('div'); box.className = 'wk-map-ed'; box.setAttribute('data-for', key);
    box.innerHTML = '<b class="wk-map-l">🕸 Иконка на карте связей</b>'
      + '<div class="wk-map-row"><div class="wk-map-frames"><span class="wk-map-circ is-big" title="Тяни — сдвинуть, колесо — масштаб"><img alt=""></span><span class="wk-map-circ is-mid"><img alt=""></span><span class="wk-map-circ is-sm"><img alt=""></span></div>'
      + '<div class="wk-map-side"><small>Тяни фото в большом круге, колесо или щипок — масштаб. Так кружок будет выглядеть в карте связей статьи и в «Карте мира».</small><output class="wk-map-out"></output><button type="button" class="wk-map-reset" data-map-reset>⟲ как в карточке</button></div></div>';
    var ref = fields.querySelector(':scope > .wk-cut-ed'); if (ref) ref.after(box); else fields.appendChild(box);
    wire(box);
    sync(box, form);
  }
  function sync(box, form) {
    var u = imgOf(form), c = MS.crop;
    box.querySelectorAll('.wk-map-circ img').forEach(function (im) { if (u) { if (im.getAttribute('src') !== u) im.setAttribute('src', u); im.hidden = false; } else { im.removeAttribute('src'); im.hidden = true; } cssCrop(im, c); });
    box.querySelector('.wk-map-out').textContent = (MS.own ? 'Свой кадр' : 'Как в карточке') + ' · ' + Math.round(c.x) + '% / ' + Math.round(c.y) + '% · ×' + (c.z / 100).toFixed(1);
    box.classList.toggle('is-own', MS.own);
    try { if (window.__wkLookUpdate) window.__wkLookUpdate(); } catch (e) {}
  }
  function wire(box) {
    var fr = box.querySelector('.wk-map-circ.is-big'), drag = null, ptr = {}, t = 0;
    function save(now) {
      clearTimeout(t);
      var go = function () { var c = MS.crop, v = MS.own ? [Math.round(c.x), Math.round(c.y), Math.round(c.z)].join(',') : ''; try { window.__wikiQuickSave(MS.type, MS.id, { map_crop: v }); } catch (e) { console.warn(e); } cache = {}; setTimeout(function () { scanSvgs(); if (window.__wkAtlasRebuild) window.__wkAtlasRebuild(); }, 50); };
      if (now) go(); else t = setTimeout(go, 350);
    }
    fr.addEventListener('pointerdown', function (e) { fr.setPointerCapture(e.pointerId); ptr[e.pointerId] = [e.clientX, e.clientY]; var ids = Object.keys(ptr); if (ids.length === 2) { var a = ptr[ids[0]], b = ptr[ids[1]]; drag = { pinch: Math.hypot(a[0] - b[0], a[1] - b[1]), z: MS.crop.z }; } else drag = { x: e.clientX, y: e.clientY, c: { x: MS.crop.x, y: MS.crop.y, z: MS.crop.z } }; e.preventDefault(); });
    fr.addEventListener('pointermove', function (e) {
      if (!drag || !ptr[e.pointerId]) return; ptr[e.pointerId] = [e.clientX, e.clientY]; var form = document.getElementById('wikiEditorForm');
      if (drag.pinch) { var ids = Object.keys(ptr); if (ids.length < 2) return; var a = ptr[ids[0]], b = ptr[ids[1]]; MS.crop = { x: MS.crop.x, y: MS.crop.y, z: num(drag.z * Math.hypot(a[0] - b[0], a[1] - b[1]) / drag.pinch, 100, 400, 100) }; }
      else { var rc = fr.getBoundingClientRect(), k = drag.c.z > 100 ? Math.min(300, 100 / (drag.c.z / 100 - 1)) : 100; MS.crop = { x: num(drag.c.x - (e.clientX - drag.x) / rc.width * k, 0, 100, 50), y: num(drag.c.y - (e.clientY - drag.y) / rc.height * k, 0, 100, 50), z: drag.c.z }; }
      MS.own = true; sync(box, form);
    });
    function up(e) { delete ptr[e.pointerId]; if (drag && !Object.keys(ptr).length) { drag = null; save(true); } else if (drag && drag.pinch) drag = null; }
    fr.addEventListener('pointerup', up); fr.addEventListener('pointercancel', up);
    fr.addEventListener('wheel', function (e) { e.preventDefault(); MS.crop = { x: MS.crop.x, y: MS.crop.y, z: num(MS.crop.z + (e.deltaY < 0 ? 10 : -10), 100, 400, 100) }; MS.own = true; sync(box, document.getElementById('wikiEditorForm')); save(); }, { passive: false });
    box.querySelector('[data-map-reset]').addEventListener('click', function (e) { e.preventDefault(); MS.own = false; var r = raw(MS.type, MS.id) || {}; var rr = Object.assign({}, r, { map_crop: '' }); MS.crop = fromRec(MS.type, rr); sync(box, document.getElementById('wikiEditorForm')); save(true); });
  }

  var pend = 0;
  function run() { pend = 0; try { scanSvgs(); mount(); } catch (e) { console.warn('v14', e); } }
  new MutationObserver(function (ms) {
    for (var i = 0; i < ms.length; i++) { var t = ms[i].target; if (t && t.closest && t.closest('.wk-map-ed, .wk-lk-stage')) continue; if (!pend) pend = requestAnimationFrame(run); break; }
  }).observe(document.documentElement, { childList: true, subtree: true });
  // кадр карточки в форме меняется — если своего кадра нет, иконка повторяет его
  document.addEventListener('input', function (e) {
    if (!MS || MS.own || !e.target || !e.target.closest || !e.target.closest('#wikiEditorForm')) return;
    var f = e.target.getAttribute('data-field') || ''; if (!/image_position|image_zoom|person_link|^image$/.test(f)) return;
    var form = document.getElementById('wikiEditorForm'), pre = MS.type === 'character' ? 'person_' : '';
    var g = function (k, d) { var el = form.querySelector('[data-field="' + pre + k + '"]'); return el ? num(el.value, 0, 400, d) : d; };
    MS.crop = { x: g('image_position_x', 50), y: g('image_position', 50), z: Math.max(100, g('image_zoom', 100)) };
    var box = form.querySelector('.wk-map-ed'); if (box) sync(box, form);
  }, true);
})();


} catch (wkBundleError1117) { if (typeof window.reportError === "function") window.reportError(wkBundleError1117); else setTimeout(function(){throw wkBundleError1117;},0); }
/* wk-bundle1117-part: wk-v15-js */
try {
/* wk-static-js v1116: wk-v15-js */

/* ===================================================================
   Обновление v15 (02.11.2026 · 78): цвета «Радужной фольги».
   Поле записи foil_cfg = {"p":"rainbow|accent|gold|pearl|ocean|sunset|aurora|fire|custom","c":["#..",..]}
   =================================================================== */
(function () {
  'use strict'; var raw = __wkU.rawById;
  var PRESETS = [
    ['rainbow', 'Радуга', ['#ff3399', '#ff8a1f', '#ffe14a', '#5cff6e', '#22e3ff', '#5b7bff', '#b452ff']],
    ['accent', 'Цвет статьи', null],
    ['gold', 'Золото', ['#fff3c4', '#f6c453', '#d98f2b', '#fff8dc', '#c9861d']],
    ['pearl', 'Перламутр', ['#ffffff', '#cfe0ff', '#ffd6f0', '#d6fff4', '#ece4ff']],
    ['ocean', 'Океан', ['#00f0ff', '#00a8ff', '#3d6bff', '#00ffc6']],
    ['sunset', 'Закат', ['#ff2d95', '#ff6a3d', '#ffc23d', '#ff4f8b']],
    ['aurora', 'Северное сияние', ['#3dff9e', '#00e0ff', '#9d5cff', '#3dffd0']],
    ['fire', 'Пламя', ['#ff2a00', '#ff8a00', '#ffe600', '#ff4d00']],
    ['custom', 'Свои цвета', null]
  ];
  var BY = {}; PRESETS.forEach(function (p) { BY[p[0]] = p; });
  function hex(v) { v = String(v || '').trim(); return /^#[0-9a-f]{6}$/i.test(v) ? v.toLowerCase() : ''; }
  function parse(s) { var o = {}; try { o = typeof s === 'object' && s ? s : JSON.parse(s || '{}') || {}; } catch (e) {} var p = BY[o.p] ? o.p : 'rainbow'; var c = (Array.isArray(o.c) ? o.c : []).map(hex).filter(Boolean).slice(0, 6); if (p === 'custom' && c.length < 2) c = ['#ff3399', '#22e3ff', '#ffe14a']; return { p: p, c: c }; }
  function toRgb(h) { var n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function rgb2hsl(r, g, b) { r /= 255; g /= 255; b /= 255; var mx = Math.max(r, g, b), mn = Math.min(r, g, b), h = 0, s = 0, l = (mx + mn) / 2; if (mx !== mn) { var d = mx - mn; s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; } return [h, s * 100, l * 100]; }
  function cssColor(v) { v = String(v || '').trim(); if (hex(v)) return v; var m = v.match(/rgba?\(([^)]+)\)/); if (m) { var a = m[1].split(/[ ,]+/).map(Number); return '#' + a.slice(0, 3).map(function (x) { return ('0' + Math.round(x).toString(16)).slice(-2); }).join(''); } return ''; }
  function accentPalette(acc) {
    acc = cssColor(acc) || '#d8b45a'; var h = rgb2hsl.apply(null, toRgb(acc)), H = h[0], S = Math.max(70, h[1]);
    return [[H - 35, S, 62], [H, S, 58], [H + 25, S, 70], [H + 55, S - 10, 66], [H - 10, S, 76]].map(function (x) { return 'hsl(' + Math.round((x[0] + 360) % 360) + ' ' + Math.round(Math.min(100, x[1])) + '% ' + x[2] + '%)'; });
  }
  function colorsOf(cfg, acc) { if (cfg.p === 'accent') return accentPalette(acc); if (cfg.p === 'custom') return cfg.c; return BY[cfg.p][2]; }
  function grad(cols) {
    var seq = cols.concat(cols).concat([cols[0]]), n = seq.length - 1;
    return 'linear-gradient(115deg,' + seq.map(function (c, i) { return c + ' ' + (i / n * 100).toFixed(1) + '%'; }).join(',') + ')';
  }
  window.__wkFoilGrad = function (cfg, acc) { return grad(colorsOf(parse(cfg), acc)); };

  
  function identify(el) {
    var oc = el.getAttribute('onclick') || '', m;
    var pn = el.getAttribute('data-wk-pin'); if (pn) { try { var pid = String(JSON.parse(decodeURIComponent(pn)).id || '').split('@')[0].split('#')[0]; if (pid) return { type: 'character', id: pid }; } catch (e) {} }
    if ((m = oc.match(/open(?:Recent|Favorite)Article\('(\w+)',\s*'([^']+)'/))) return { type: m[1], id: m[2] };
    if ((m = oc.match(/openCharacterArticle\('([^']+)'/))) return { type: 'character', id: m[1] };
    if ((m = oc.match(/openFruitArticle\('([^']+)'/))) return { type: 'fruit', id: m[1] };
    if ((m = oc.match(/openUsefulArticle\('([^']+)'/))) return { type: 'useful', id: m[1] };
    if (el.hasAttribute('data-story-arc-id')) return { type: 'story', id: el.getAttribute('data-story-arc-id') };
    var f = el.getAttribute('data-fruit-id'); if (f) { try { f = decodeURIComponent(f); } catch (e) {} return { type: 'fruit', id: f }; }
    var u = el.getAttribute('data-useful-id'); if (u) { try { u = decodeURIComponent(u); } catch (e) {} return { type: 'useful', id: u }; }
    var c = el.getAttribute('data-character-id'); if (c) return { type: 'character', id: c };
    return null;
  }
  var ARTICLES = { characterArticleContent: 'character', storyArticleContent: 'story', fruitArticleContent: 'fruit', usefulArticleContent: 'useful' };
  var FS = null; // настройки фольги открытой в редакторе записи
  window.__wkFoilEditor = function () { return FS; };
  var lastGrad = { g: '', t: 0 };
  function cfgFor(el) {
    if (el.closest('#wikiEditorOverlay')) return FS ? FS.cfg : null;
    if (el.classList.contains('wk-tilt')) return Date.now() - lastGrad.t < 2000 ? { grad: lastGrad.g } : null;
    var art = el.closest('[id$="ArticleContent"]');
    if (art && el.classList.contains('article-inline-image-wrap')) { var id = art.getAttribute('data-wk-plus-for'); return id ? parse((raw(ARTICLES[art.id], id) || {}).foil_cfg) : null; }
    var who = identify(el); return who ? parse((raw(who.type, who.id) || {}).foil_cfg) : null;
  }
  function accOf(el) { var cs = getComputedStyle(el); return (cs.getPropertyValue('--wk-acc') || cs.getPropertyValue('--catalog-accent') || cs.getPropertyValue('--user-accent') || '').trim(); }
  function apply(el) {
    var cfg = cfgFor(el), g = '';
    if (cfg && cfg.grad) g = cfg.grad;
    else if (cfg && cfg.p !== 'rainbow') g = grad(colorsOf(cfg, accOf(el)));
    if (g) { if (el.style.getPropertyValue('--rf-grad') !== g) el.style.setProperty('--rf-grad', g); }
    else if (el.style.getPropertyValue('--rf-grad')) el.style.removeProperty('--rf-grad');
  }
  function run() { pend = 0; document.querySelectorAll('[data-fx="rainbow-foil"]').forEach(function (el) { try { apply(el); } catch (e) {} }); document.querySelectorAll('[style*="--rf-grad"]:not([data-fx="rainbow-foil"])').forEach(function (el) { el.style.removeProperty('--rf-grad'); }); try { mount(); } catch (e) { console.warn('v15', e); } }
  var pend = 0;
  function sched() { if (!pend) pend = requestAnimationFrame(run); }
  new MutationObserver(function (ms) { for (var i = 0; i < ms.length; i++) { var t = ms[i].target; if (ms[i].type === 'attributes' && ms[i].attributeName === 'style') continue; if (t && t.closest && t.closest('.wk-foil-ed')) continue; sched(); return; } }).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-fx'] });
  document.addEventListener('click', function (e) { var h = e.target && e.target.closest && e.target.closest('[data-fx="rainbow-foil"]'); if (h && !h.closest('#imageViewer')) { lastGrad = { g: h.style.getPropertyValue('--rf-grad') || '', t: Date.now() }; } }, true);

  /* ---------- Редактор ---------- */
  function editorWho(form) {
    var id = form.querySelector('[data-field="id"]'); id = id ? String(id.value || '').trim() : ''; if (!id) return null;
    var t = form.querySelector('[data-field="person_link"]') ? 'character' : null;
    if (!t) ['fruit', 'useful', 'story', 'reward'].some(function (x) { if (raw(x, id)) { t = x; return true; } return false; });
    return t ? { type: t, id: id } : null;
  }
  function mount() {
    var form = document.getElementById('wikiEditorForm'); if (!form) { FS = null; return; }
    var fxSel = form.querySelector('[data-field="card_fx"]'); if (!fxSel) return;
    var pv = form.querySelector('.wk-fx-preview'), cur = pv ? pv.getAttribute('data-fx') : fxSel.value;
    var holder = fxSel.closest('.wiki-editor-field[class]') || fxSel.parentNode;
    var top = form.querySelector('.wiki-editor-field:has([data-field="card_style"])') || holder;
    var who = editorWho(form); if (!who) return;
    var key = who.type + ':' + who.id, box = top.querySelector(':scope > .wk-foil-ed');
    if (!box || box.getAttribute('data-for') !== key) {
      if (box) box.remove();
      FS = { key: key, type: who.type, id: who.id, cfg: parse((raw(who.type, who.id) || {}).foil_cfg) };
      box = document.createElement('div'); box.className = 'wk-foil-ed'; box.setAttribute('data-for', key);
      var fxrow = top.querySelector(':scope > .wk-fx-row'); if (fxrow) fxrow.after(box); else top.insertBefore(box, top.firstChild);
      build(box);
    }
    var on = cur === 'rainbow-foil'; box.hidden = !on;
  }
  function build(box) {
    var c = FS.cfg, acc = '';
    try { var pv = document.querySelector('#wikiEditorForm .wk-fx-preview'); acc = pv ? accOf(pv) : ''; } catch (e) {}
    box.innerHTML = '<b class="wk-foil-l">🌈 Цвета радужной фольги</b>'
      + '<div class="wk-foil-pre">' + PRESETS.map(function (p) {
        var g = p[0] === 'custom' ? grad(c.c.length >= 2 ? c.c : ['#ff3399', '#22e3ff', '#ffe14a']) : grad(colorsOf({ p: p[0], c: [] }, acc));
        return '<button type="button" data-foil="' + p[0] + '" class="' + (c.p === p[0] ? 'active' : '') + '" aria-pressed="' + (c.p === p[0]) + '"><i style="background:' + g + '"></i>' + p[1] + '</button>';
      }).join('') + '</div>'
      + '<div class="wk-foil-custom"' + (c.p === 'custom' ? '' : ' hidden') + '>' + (c.p === 'custom' ? c.c : ['#ff3399', '#22e3ff', '#ffe14a']).map(function (h, i) { return '<label class="wk-foil-col"><input type="color" data-ci="' + i + '" value="' + h + '"><button type="button" data-cdel="' + i + '" title="Убрать цвет">✕</button></label>'; }).join('')
      + '<button type="button" class="wk-foil-add" data-cadd' + ((c.p === 'custom' ? c.c.length : 3) >= 6 ? ' hidden' : '') + '>＋ цвет</button></div>'
      + '<small>«Цвет статьи» подбирает оттенки под цвет статьи (статус, сагу, тип). В «Своих цветах» — от 2 до 6 цветов, переходы между ними плавные.</small>';
    box.onclick = function (e) {
      var b = e.target.closest('[data-foil]'); if (b) { e.preventDefault(); var p = b.getAttribute('data-foil'); FS.cfg.p = p; if (p === 'custom' && FS.cfg.c.length < 2) FS.cfg.c = ['#ff3399', '#22e3ff', '#ffe14a']; save(); build(box); return; }
      var d = e.target.closest('[data-cdel]'); if (d) { e.preventDefault(); if (FS.cfg.c.length > 2) { FS.cfg.c.splice(Number(d.getAttribute('data-cdel')), 1); save(); build(box); } return; }
      if (e.target.closest('[data-cadd]')) { e.preventDefault(); if (FS.cfg.c.length < 6) { var last = FS.cfg.c[FS.cfg.c.length - 1] || '#ffffff'; FS.cfg.c.push(shift(last)); save(); build(box); } }
    };
    box.oninput = function (e) { var t = e.target; if (!t.matches('[data-ci]')) return; FS.cfg.c[Number(t.getAttribute('data-ci'))] = t.value; save(true); var cb = box.querySelector('[data-foil="custom"] i'); if (cb) cb.style.background = grad(FS.cfg.c); };
  }
  function shift(h) { var r = toRgb(hex(h) || '#ffffff'), x = rgb2hsl(r[0], r[1], r[2]); var hh = (x[0] + 60) % 360; return hslHex(hh, Math.max(60, x[1]), Math.min(70, Math.max(45, x[2]))); }
  function hslHex(h, s, l) { s /= 100; l /= 100; var k = function (n) { return (n + h / 30) % 12; }, a = s * Math.min(l, 1 - l), f = function (n) { return l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1))); }; return '#' + [f(0), f(8), f(4)].map(function (v) { return ('0' + Math.round(v * 255).toString(16)).slice(-2); }).join(''); }
  var st = 0;
  function save(soft) {
    var go = function () { var c = FS.cfg, v = c.p === 'rainbow' ? '' : JSON.stringify(c.p === 'custom' ? { p: 'custom', c: c.c } : { p: c.p }); try { window.__wikiQuickSave(FS.type, FS.id, { foil_cfg: v }); } catch (e) { console.warn(e); } sched(); };
    clearTimeout(st); sched(); if (soft) st = setTimeout(go, 300); else go();
    try { if (window.__wkLookUpdate) window.__wkLookUpdate(); } catch (e) {}
  }
  document.addEventListener('change', function (e) { if (e.target && e.target.closest && e.target.closest('#wikiEditorForm')) setTimeout(sched, 60); }, true);
  document.addEventListener('click', function (e) { if (e.target && e.target.closest && e.target.closest('#wikiEditorForm')) setTimeout(sched, 120); }, true);
})();


} catch (wkBundleError1117) { if (typeof window.reportError === "function") window.reportError(wkBundleError1117); else setTimeout(function(){throw wkBundleError1117;},0); }
