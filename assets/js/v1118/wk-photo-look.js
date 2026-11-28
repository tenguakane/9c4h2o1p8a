/* wk-static-js v1118: wk-photo-look */

(function () {
  'use strict';
  var PAIRS = [['cs', 'card_style'], ['fx', 'card_fx'], ['amb', 'card_shine']];
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function trio(form) {
    var o = {};
    PAIRS.forEach(function (p) { o[p[0]] = form.querySelector('[data-field="' + p[1] + '"],[data-wk-hold="' + p[1] + '"]'); });
    return o;
  }
  function hold(t, on) {
    PAIRS.forEach(function (p) { var el = t[p[0]]; if (!el) return; if (on) { el.removeAttribute('data-field'); el.setAttribute('data-wk-hold', p[1]); } else { el.removeAttribute('data-wk-hold'); el.setAttribute('data-field', p[1]); } });
  }
  function setVal(el, v) {
    if (!el) return; v = v || '';
    if (el.tagName === 'SELECT' && v && ![].some.call(el.options, function (o) { return o.value === v; })) { var o = document.createElement('option'); o.value = v; o.textContent = v; el.appendChild(o); }
    el.value = v;
  }
  function fire(el) { if (!el) return; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); }
  function photos(form) {
    var h = form.querySelector('[data-field="arc_photos"]'), a = [];
    try { a = JSON.parse(h && h.value || '[]'); } catch (e) { a = []; }
    return (Array.isArray(a) ? a : []).filter(function (x) { return x && x.arc && /^(https?:|data:image)/.test(String(x.u || '').trim()); });
  }
  function arcName(id) { var l = window.__wkArcList || []; var a = l.filter(function (x) { return String(x.id) === String(id); })[0]; return a ? a.name : String(id); }
  function commit(form) {
    var L = form.__wkLook; if (!L || L.id == null) return;
    var h = form.querySelector('[data-field="arc_photos"]'); if (!h) return;
    var arr; try { arr = JSON.parse(h.value || '[]'); } catch (e) { arr = []; }
    var e = (Array.isArray(arr) ? arr : []).filter(function (x) { return x && String(x.arc) === L.id; })[0]; if (!e) return;
    var t = trio(form), fx = t.fx ? t.fx.value : '', am = t.amb ? t.amb.value : '', cs = t.cs ? t.cs.value : '';
    if (fx) e.fx = fx; else delete e.fx;
    if (am) e.amb = am; else delete e.amb;
    if (cs && cs !== '{}') e.cs = cs; else delete e.cs;
    var v = JSON.stringify(arr); if (h.value !== v) { h.value = v; fire(h); }
  }
  function refresh(form) {
    var field = form.querySelector('.wk-cs-panel'); field = field && field.closest('.wiki-editor-field');
    if (field && field.__wkReload) field.__wkReload();
    try { window.__wikiFxPreview && window.__wikiFxPreview(); } catch (e) {}
    drawBar(form, true);
  }
  function switchTo(form, id) {
    var L = form.__wkLook || (form.__wkLook = { id: null, main: null }), t = trio(form); if (!t.cs || !t.fx || !t.amb) return;
    if (L.id != null) commit(form);
    if (id === L.id) return;
    if (L.id == null) { L.main = { cs: t.cs.value, fx: t.fx.value, amb: t.amb.value }; hold(t, true); }
    var vals;
    if (id == null) vals = L.main || { cs: '', fx: '', amb: '' };
    else { var e = photos(form).filter(function (x) { return String(x.arc) === id; })[0] || {}; vals = { cs: e.cs || '', fx: e.fx || '', amb: e.amb || '' }; }
    L.id = id;
    setVal(t.cs, vals.cs); setVal(t.fx, vals.fx); setVal(t.amb, vals.amb);
    if (id == null) { hold(t, false); L.main = null; }
    fire(t.fx); fire(t.amb);
    refresh(form);
  }
  function drawBar(form, force) {
    var tr = trio(form); if (!tr.cs) return;
    var field = tr.cs.closest('.wiki-editor-field'); if (!field || !field.querySelector('.wk-cs-panel')) return;
    var L = form.__wkLook || (form.__wkLook = { id: null, main: null }), list = photos(form);
    if (L.id != null && !list.some(function (x) { return String(x.arc) === L.id; })) { switchTo(form, null); return; }
    var bar = field.querySelector(':scope > .wk-pho-bar');
    var sig = JSON.stringify([L.id, list.map(function (x) { return [x.arc, x.u, !!(x.cs || x.fx || x.amb)]; })]);
    if (!list.length) { if (bar) bar.remove(); return; }
    if (bar && bar.__sig === sig && !force) return;
    if (!bar) { bar = document.createElement('div'); bar.className = 'wk-pho-bar'; field.insertBefore(bar, field.firstChild); bar.addEventListener('click', function (e) { var b = e.target.closest('.wk-pho-b'); if (!b) return; e.preventDefault(); var v = b.getAttribute('data-arc'); switchTo(form, v === '' ? null : v); }); }
    bar.__sig = sig;
    bar.innerHTML = '<small>Оформление для фото: выбери «Общее» или арку, и эффекты, частицы и слои ниже будут относиться только к этому фото. Если у фото ничего не задано, на карточке работает общее оформление.</small>'
      + '<button type="button" class="wk-pho-b is-gen' + (L.id == null ? ' is-on' : '') + '" data-arc="" aria-pressed="' + (L.id == null) + '">Общее</button>'
      + list.map(function (x) { var on = L.id === String(x.arc); return '<button type="button" class="wk-pho-b' + (on ? ' is-on' : '') + '" data-arc="' + esc(x.arc) + '" aria-pressed="' + on + '" title="Оформление для фото этой арки"><i style="background-image:url(&quot;' + esc(String(x.u).trim()) + '&quot;)"></i>' + esc(arcName(x.arc)) + ((x.cs || x.fx || x.amb) ? '<em title="Свои эффекты заданы"></em>' : '') + '</button>'; }).join('');
  }
  function bind(form) {
    if (form.__wkLookBound) return; form.__wkLookBound = true;
    var h = function (e) {
      var L = form.__wkLook; if (!L || L.id == null) return;
      var t = trio(form);
      if (e.target !== t.cs && e.target !== t.fx && e.target !== t.amb) return;
      commit(form);
      try { window.__wikiFxPreview && window.__wikiFxPreview(); } catch (er) {}
      drawBar(form, false);
    };
    form.addEventListener('input', h); form.addEventListener('change', h);
  }
  var tick = 0;
  function run() {
    tick = 0;
    var form = document.getElementById('wikiEditorForm'); if (!form) return;
    if (!form.querySelector('[data-field="arc_photos"]')) return;
    bind(form); drawBar(form, false);
  }
  window.__wkEditorActive1118(run, true);
})();
