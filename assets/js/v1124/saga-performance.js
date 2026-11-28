/* wk-static-js v1124: wk-bundle1117-saga-performance */
/* wk-bundle1117-part: wk-saga-js */
try {
/* wk-static-js v1116: wk-saga-js */

(function () {
  'use strict'; var $ = __wkU.q;
  var KEY = 'onePieceWikiSagaSelV1', busy = false, tm = 0;
  
  function lsGet() { try { return localStorage.getItem(KEY) || ''; } catch (e) { return ''; } }
  function lsSet(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }
  function plural(n, a) { var m = n % 100, d = n % 10; return a[(m > 10 && m < 20) ? 2 : d === 1 ? 0 : (d >= 2 && d <= 4) ? 1 : 2]; }
  function sel(name) {
    try {
      if (typeof storyExpandedSagas === 'undefined') return;
      storyExpandedSagas.clear(); storyExpandedSagas.add(name);
      try { storySelectedSaga = name; } catch (e) {}
      lsSet(name);
      if (typeof renderStoryAccordionFinal === 'function') renderStoryAccordionFinal();
      if (typeof syncUrl === 'function') syncUrl();
    } catch (e) { console.warn(e); }
  }
  function sync() {
    var list = document.getElementById('storyList'); if (!list) return;
    var groups = [].slice.call(list.querySelectorAll(':scope > .story-saga-group'));
    if (!groups.length) { list.classList.remove('sg-on'); return; }
    var names = groups.map(function (g) { var f = $('.story-saga-folder', g); return f ? f.getAttribute('data-story-saga') : ''; });
    var open = groups.filter(function (g) { return g.classList.contains('is-open'); }).map(function (g) { return names[groups.indexOf(g)]; });
    var cur = '';
    try { cur = (typeof storySelectedSaga === 'string' && names.indexOf(storySelectedSaga) >= 0 && open.indexOf(storySelectedSaga) >= 0) ? storySelectedSaga : ''; } catch (e) {}
    if (!cur && open.length) cur = open[0];
    if (!cur) { var saved = lsGet(); cur = names.indexOf(saved) >= 0 ? saved : names[0]; }
    if (open.length !== 1 || open[0] !== cur) { if (!busy) { busy = true; sel(cur); setTimeout(function () { busy = false; }, 60); return; } }
    list.classList.add('sg-on');
    list.style.setProperty('grid-template-columns', 'var(--sg-lc)', 'important'); list.style.setProperty('grid-template-rows', 'var(--sg-rows)', 'important'); list.style.setProperty('align-content', 'start', 'important');
    [].forEach.call(list.querySelectorAll(':scope > .sg-nav,:scope > .sg-head'), function (e) { var nv = e.classList.contains('sg-nav'); e.style.setProperty('grid-column', nv ? '1' : 'var(--sg-hc)', 'important'); e.style.setProperty('grid-row', nv ? 'var(--sg-nr)' : '1', 'important'); });
    groups.forEach(function (g, i) { g.classList.toggle('sg-sel', names[i] === cur); g.style.setProperty('display', 'contents', 'important'); var fo = $('.story-saga-folder', g); if (fo) fo.style.setProperty('display', 'none', 'important'); });
    var sig = names.join('|') + '#' + groups.map(function (g) { var f = $('.story-saga-folder', g), m = f && $('.character-meta', f); return (m ? m.textContent.trim() : '') + (f && $('.wk-saga-tag.is-done', f) ? '+' : ''); }).join(',');
    var nav = $(':scope > .sg-nav', list), head = $(':scope > .sg-head', list);
    if (!nav || nav.getAttribute('data-sig') !== sig) {
      if (nav) nav.remove();
      nav = document.createElement('nav'); nav.className = 'sg-nav'; nav.setAttribute('data-sig', sig); nav.setAttribute('aria-label', 'Саги');
      var h = '<div class="sg-nav-t">Саги</div>';
      groups.forEach(function (g, i) {
        var f = $('.story-saga-folder', g), cs = f ? getComputedStyle(f) : null;
        var c = (cs && cs.getPropertyValue('--story-accent').trim()) || '#94a3b8';
        var nm = f ? ($('.character-name', f) || {}).textContent : names[i];
        var meta = f ? (($('.character-meta', f) || {}).textContent || '').trim() : '';
        var cnt = (meta.match(/\d+/) || [''])[0];
        var done = f && $('.wk-saga-tag.is-done', f) ? '<span class="sg-ok" title="Пройдена">✓</span>' : '';
        h += '<button type="button" class="sg-item" data-sg="' + String(names[i]).replace(/"/g, '&quot;') + '" style="--c:' + c + '" title="' + meta.replace(/"/g, '&quot;') + '"><span class="sg-dot"></span><span class="sg-name">' + String(nm || '').trim() + '</span>' + done + '<span class="sg-cnt">' + cnt + '</span></button>';
      });
      nav.innerHTML = h;
      nav.addEventListener('click', function (e) { var b = e.target.closest('.sg-item'); if (!b) return; var n = b.getAttribute('data-sg'); if (n !== cur2()) { sel(n); try { var r = list.getBoundingClientRect(); if (r.top < 0) window.scrollTo({ top: window.scrollY + r.top - 80, behavior: 'smooth' }); } catch (e2) {} } });
      list.insertBefore(nav, list.firstChild);
    }
    function cur2() { var o = $('.sg-item.on', nav); return o ? o.getAttribute('data-sg') : ''; }
    [].forEach.call(nav.querySelectorAll('.sg-item'), function (b) { var on = b.getAttribute('data-sg') === cur; b.classList.toggle('on', on); if (on) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    var gi = names.indexOf(cur), g = groups[gi], arcs = g && $('.story-saga-arcs', g), f = g && $('.story-saga-folder', g);
    groups.forEach(function (gg) { var a = $('.story-saga-arcs', gg); if (a) { if (gg !== g) a.style.setProperty('display', 'none', 'important'); else a.style.setProperty('display', 'grid', 'important'); if (gg === g) { a.style.setProperty('grid-template-columns', 'var(--sg-ac)', 'important'); a.style.setProperty('grid-column', 'var(--sg-gc)', 'important'); a.style.setProperty('grid-row', 'var(--sg-gr)', 'important'); } else { a.style.removeProperty('grid-template-columns'); a.style.removeProperty('grid-column'); a.style.removeProperty('grid-row'); } } });
    if (!head) { head = document.createElement('div'); head.className = 'sg-head'; list.insertBefore(head, nav.nextSibling); }
    var n = arcs ? arcs.children.length : 0, movie = /фильм/i.test((f && ($('.character-meta', f) || {}).textContent) || '');
    var hsig = cur + '|' + n; var hcol = (f && getComputedStyle(f).getPropertyValue('--story-accent').trim()) || '#64748b';
    if (head.getAttribute('data-sig') === hsig + hcol) return;
    head.setAttribute('data-sig', hsig + hcol);
    head.style.setProperty('--c', (f && getComputedStyle(f).getPropertyValue('--story-accent').trim()) || '#64748b');
    head.innerHTML = '<h2></h2><span>' + n + ' ' + (movie ? plural(n, ['фильм', 'фильма', 'фильмов']) : plural(n, ['арка', 'арки', 'арок'])) + '</span>';
    head.firstChild.textContent = (f && ($('.character-name', f) || {}).textContent || cur).trim();
  }
  function later() { clearTimeout(tm); tm = setTimeout(sync, 60); }
  function boot() {
    var list = document.getElementById('storyList'); if (!list) return false;
    new MutationObserver(function (m) { if (m.some(function (x) { return x.type === 'childList' || (x.type === 'attributes' && x.target.classList && x.target.classList.contains('story-saga-group')); })) later(); })
      .observe(list, { childList: true, subtree: false });
    new MutationObserver(function (m) { if (m.some(function (x) { return x.target.classList && x.target.classList.contains('story-saga-group'); })) later(); }).observe(list, { attributes: true, attributeFilter: ['class'], subtree: true, attributeOldValue: false });
    sync(); return true;
  }
  var t = setInterval(function () { if (boot()) clearInterval(t); }, 300);
})();

} catch (wkBundleError1117) { if (typeof window.reportError === "function") window.reportError(wkBundleError1117); else setTimeout(function(){throw wkBundleError1117;},0); }
/* wk-bundle1117-part: wk-perf-js */
try {
/* wk-static-js v1116: wk-perf-js */

(function () {
  'use strict'; var put = __wkU.lsSet;
  var K_MODE = 'onePieceWikiPerfModeV1', K_GPU = 'onePieceWikiGpuLayersV1', root = document.documentElement;
  function get(k, d) { try { return localStorage.getItem(k) || d; } catch (e) { return d; } }
  
  function weak() {
    var m = navigator.deviceMemory, c = navigator.hardwareConcurrency, con = navigator.connection || {};
    return !!((m && m <= 4) || (c && c <= 4) || con.saveData);
  }
  function apply() {
    var mode = get(K_MODE, 'auto');
    root.classList.toggle('wk-lite', mode === 'on' || (mode === 'auto' && weak()));
    root.classList.toggle('wk-gpu', get(K_GPU, 'on') !== 'off');
    root.classList.toggle('wk-fx-lite', mode === 'on' || (mode === 'auto' && (weak() || window.innerWidth <= 700)));
  }
  window.__wkPerf = {
    mode: function () { return get(K_MODE, 'auto'); },
    setMode: function (v) { put(K_MODE, v); apply(); },
    gpu: function () { return get(K_GPU, 'on') !== 'off'; },
    setGpu: function (on) { put(K_GPU, on ? 'on' : 'off'); apply(); },
    weak: weak
  };
  apply();
  window.addEventListener('resize', function () { clearTimeout(window.__wkFxT); window.__wkFxT = setTimeout(apply, 300); });
  /* 6. Лёгкие эффекты: размытие фона и размытые слои заменяются обычной полупрозрачной заливкой (только при html.wk-fx-lite) */
  function liteCss() {
    if (document.getElementById('wk-fx-lite-css')) return;
    var out = [], seen = {};
    function pre(sel) { return sel.split(',').map(function (x) { x = x.trim(); return x && x.indexOf('html.wk-fx-lite') !== 0 ? 'html.wk-fx-lite ' + x : x; }).filter(Boolean).join(','); }
    function walk(rules) {
      for (var i = 0; i < rules.length; i++) {
        var r = rules[i];
        if (r.type === 1 && r.style) {
          var st = r.style, bf = st.getPropertyValue('backdrop-filter') || st.getPropertyValue('-webkit-backdrop-filter'), f = st.getPropertyValue('filter'), sel = r.selectorText || '';
          if (!sel || sel.indexOf('wk-fx-lite') >= 0) continue;
          if (bf && bf !== 'none' && !seen['b' + sel]) { seen['b' + sel] = 1; out.push(pre(sel) + '{backdrop-filter:none!important;-webkit-backdrop-filter:none!important;background-color:rgba(12,17,28,.9)!important}'); }
          if (f && /blur\(/.test(f) && !seen['f' + sel]) { seen['f' + sel] = 1; var nf = f.replace(/blur\([^)]*\)/g, '').replace(/\s+/g, ' ').trim() || 'none'; out.push(pre(sel) + '{filter:' + nf + '!important}'); }
        } else if (r.cssRules && r.type !== 7) { try { walk(r.cssRules); } catch (e) {} }
      }
    }
    for (var i = 0; i < document.styleSheets.length; i++) { try { walk(document.styleSheets[i].cssRules); } catch (e) {} }
    var el = document.createElement('style'); el.id = 'wk-fx-lite-css'; el.textContent = out.join('\n'); document.head.appendChild(el);
  }
  setTimeout(function () { (window.requestIdleCallback || setTimeout)(liteCss); }, 1200);

  /* 1. IntersectionObserver: карточки дальше ~1,5 экрана выключаются из отрисовки */
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (!observed1121.has(e.target) || !e.target.isConnected) return; if (e.isIntersecting) e.target.removeAttribute('data-wk-off'); else e.target.setAttribute('data-wk-off', '1'); });
  }, { rootMargin: '1500px 0px' }) : null;
  var observed1121 = new Set();
  var FX_ROOT1124 = '.catalog-item-shell,.character-item,.article-inline-image-wrap,.wk-fx-preview';
  var fxTracked1124 = new Set();
  function fxRoot1124(el) { return el.matches(FX_ROOT1124) && !(el.matches('.character-item') && el.closest('.catalog-item-shell')); }
  var fxIO1124 = 'IntersectionObserver' in window ? new IntersectionObserver(function(entries){
    entries.forEach(function(e){var el=e.target;if(!fxTracked1124.has(el)||!el.isConnected)return;
      if(e.isIntersecting)el.removeAttribute('data-wk-fx-off1124');else el.setAttribute('data-wk-fx-off1124','1');
    });
  },{rootMargin:'100px'}) : null;
  function fxVisibility1124(){if(document.hidden)root.setAttribute('data-wk-fx-hidden1124','1');else root.removeAttribute('data-wk-fx-hidden1124');}
  document.addEventListener('visibilitychange',fxVisibility1124);fxVisibility1124();
  function prune1121() {
    if(io)observed1121.forEach(function(el){if(!el.isConnected){io.unobserve(el);observed1121.delete(el);el.removeAttribute('data-wk-io');el.removeAttribute('data-wk-off');}});
    if(fxIO1124)fxTracked1124.forEach(function(el){if(!el.isConnected||!fxRoot1124(el)){fxIO1124.unobserve(el);fxTracked1124.delete(el);el.removeAttribute('data-wk-fx-off1124');}});
  }
  var tm = 0;
  function scan() {
    tm = 0; if (!io) return;
    prune1121();
    var n = document.querySelectorAll('.catalog-item-shell');
    for (var i = 0; i < n.length; i++) { if(observed1121.has(n[i])) continue; observed1121.add(n[i]); n[i].setAttribute('data-wk-io', '1'); io.observe(n[i]); }
    if(fxIO1124)document.querySelectorAll(FX_ROOT1124).forEach(function(el){if(!fxRoot1124(el)||fxTracked1124.has(el))return;fxTracked1124.add(el);fxIO1124.observe(el);});
  }
  function later() { if (!tm) tm = setTimeout(scan, 250); }
  function boot() {
    if (!document.body) return false;
    new MutationObserver(function (m) { if(m.some(function(x){return x.removedNodes.length;})) prune1121(); if(m.some(function(x){return x.addedNodes.length;})) later(); }).observe(document.body, { childList: true, subtree: true });
    scan(); return true;
  }
  if (!boot()) document.addEventListener('DOMContentLoaded', boot);

  /* 5. Поиск не перерисовывает список на каждую букву: события input склеиваются на 140 мс */
  var IDS = { search: 1, storySearch: 1, fruitsSearch: 1, usefulSearch: 1, rewardsSearch: 1, fruitSearch: 1, rewardSearch: 1 }, pend = new WeakMap(), re = false;
  document.addEventListener('input', function (e) {
    var t = e.target; if (re || !t || !IDS[t.id] || e.isComposing) return;
    e.stopImmediatePropagation();
    clearTimeout(pend.get(t));
    pend.set(t, setTimeout(function () { re = true; try { t.dispatchEvent(new Event('input', { bubbles: true })); } finally { re = false; } }, 140));
  }, true);

  /* Avoid second-pass image downsampling on phones: visible images are promoted by the DPR-aware loader. */
  (function () {
    try { if (/iPhone|iPod|Android.*Mobile|Windows Phone|IEMobile|Opera Mini/i.test(navigator.userAgent) ||
      (matchMedia('(max-width:700px)').matches && matchMedia('(pointer:coarse)').matches)) return; } catch (e) {}
    var L = { characterList: 'c', fruitsList: 'f', usefulList: 'u', rewardsList: 'r' };
    try { if (localStorage.getItem('onePieceWikiThumbsV1') === 'off') return; } catch (e) {}
    function hz(k) { try { return localStorage.getItem('onePieceWikiHorizV1_' + k) === 'on'; } catch (e) { return false; } }
    // v1111: one observer for all four lists, with per-list settings and batch deduplication.
    var roots1111 = new Map();
    var thumbObserver1111 = new MutationObserver(function (ms) {
      var seen = new Set(), modes = new Map();
      ms.forEach(function (m) {
        var el = m.target; while (el && !roots1111.has(el)) el = el.parentNode;
        if (!el) return;
        if (!modes.has(el)) modes.set(el, el.getAttribute('data-wk-size') !== 'l' && !hz(roots1111.get(el)));
        if (!modes.get(el)) return;
        [].forEach.call(m.addedNodes, function (n) {
          if (n.nodeType !== 1 || !el.contains(n)) return;
          var imgs = n.tagName === 'IMG' ? [n] : n.querySelectorAll('img');
          [].forEach.call(imgs, function (im) {
            if (seen.has(im)) return; seen.add(im);
            var s = im.getAttribute('src') || ''; if (s.indexOf('i.pinimg.com/736x/') >= 0) im.setAttribute('src', s.replace('/736x/', '/474x/'));
          });
        });
      });
    });
    Object.keys(L).forEach(function (id) {
      var el = document.getElementById(id); if (!el) return;
      roots1111.set(el, L[id]); thumbObserver1111.observe(el, {childList:true, subtree:true});
    });
  })();
})();

} catch (wkBundleError1117) { if (typeof window.reportError === "function") window.reportError(wkBundleError1117); else setTimeout(function(){throw wkBundleError1117;},0); }
