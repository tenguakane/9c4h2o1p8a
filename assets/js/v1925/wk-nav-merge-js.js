/* wk-static-js v1810: wk-nav-merge-js (v1116 + relevant-only attribute observer) */

(function () {
  'use strict';
  var doc = document, root = doc.documentElement;
  var GROUP = ['characters', 'fruits', 'rewards', 'useful'];
  var LBL = { characters: 'Персонажи', fruits: 'Плоды', rewards: 'Награды', useful: 'Полезное' };
  var UKL = { characters: 'Персонажі', fruits: 'Плоди', rewards: 'Нагороди', useful: 'Корисне' };
  var SHIP_SVG = '<svg class="wk-i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 16h18l-2.5 4.5h-13z"/><path d="M12 3v13M12 4l6.5 9.5H12M11 6.5 6 13.5h5"/></svg>';
  function shipOn() { try { return !!(window.__wkShipOn && window.__wkShipOn()); } catch (e) { return false; } }
  var DECK_SVG = '<svg class="wk-i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="7" y="3" width="12" height="16" rx="2"/><path d="M4 7v12a2 2 0 0 0 2 2h9"/></svg>';
  function $(s, r) { return (r || doc).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || doc).querySelectorAll(s)); }
  function ios() { return root.classList.contains('ios-app'); }
  function uk() { return /uk/i.test(root.lang || '') || !!doc.querySelector('html[data-lang="uk"], body.lang-uk'); }

  function activeKey() { var s = $('.container > .section.active'); return s ? s.id.replace(/Section$/, '') : 'favorites'; }
  function deckOpen() {
    var p = doc.getElementById('wkCabinPaneDeck'), f = doc.getElementById('favoritesSection');
    if (!p || p.hidden || p.offsetParent === null) return false;
    if (ios() && f && !f.classList.contains('ios-cabin-in')) return false;
    return true;
  }
  function currentGroup() {
    var k = activeKey();
    if (k === 'favorites') return deckOpen() ? (shipOn() ? 'ship' : 'deck') : 'favorites';
    return GROUP.indexOf(k) >= 0 ? 'characters' : k;
  }

  /* ---- переход на вкладку «Колода» ---- */
  function openDeck(ev, ship) {
    try { if (window.__wkShipMode) window.__wkShipMode(!!ship); } catch (e) {}
    if (typeof window.switchTab === 'function') window.switchTab('favorites');
    var n = 0;
    (function go() {
      var el = $('#favoritesSection .cabin-subnav [data-wk-cabin-tab="deck"]');
      if (el) { if (ios() && window.__wkCabOpen) window.__wkCabOpen('deck'); else el.click(); window.scrollTo(0, 0); if(typeof syncUrl==='function')syncUrl(); setTimeout(paint, 60); setTimeout(paint, 400); return; }
      if (++n < 25) setTimeout(go, 80);
    })();
  }
  window.wkOpenDeckTab = function () { openDeck(null, false); };
  function openShip() { openDeck(null, true); }
  window.wkOpenShipTab = openShip;

  /* ---- кнопки: ПК и нижняя панель ---- */
  function ensureButtons() {
    var nav = $('.main-tabs-center');
    if (nav && !doc.getElementById('tabDeck')) {
      var b = doc.createElement('button'); b.id = 'tabDeck'; b.className = 'main-tab'; b.type = 'button'; b.title = 'Колода';
      b.innerHTML = '<span class="wk-ic" aria-hidden="true">' + DECK_SVG + '</span> Колода';
      b.addEventListener('click', openDeck);
      var before = doc.getElementById('tabRewards') || doc.getElementById('tabUseful'); nav.insertBefore(b, before);
    }
    var dkb = doc.getElementById('tabDeck');
    if (nav && dkb && !doc.getElementById('tabShip')) {
      var sb = doc.createElement('button'); sb.id = 'tabShip'; sb.className = 'main-tab'; sb.type = 'button'; sb.title = 'Верфь';
      sb.innerHTML = '<span class="wk-ic" aria-hidden="true">' + SHIP_SVG + '</span> Верфь';
      sb.setAttribute('data-wk-t0', 'Верфь');
      sb.addEventListener('click', openShip);
      nav.insertBefore(sb, dkb.nextSibling);
    } else if (nav && dkb) { var sb0 = doc.getElementById('tabShip'); if (sb0 && sb0.previousElementSibling !== dkb) nav.insertBefore(sb0, dkb.nextSibling); }
    var chb = doc.getElementById('tabCharacters');
    var shb = doc.getElementById('tabShip'), slb = uk() ? 'Верф' : 'Верфь';
    if (shb) { [].slice.call(shb.childNodes).forEach(function (n) { if (n.nodeType === 3 && n.nodeValue.trim() && n.nodeValue.trim() !== slb) n.nodeValue = ' ' + slb + ' '; }); if (shb.getAttribute('data-wk-t0') !== slb) shb.setAttribute('data-wk-t0', slb); }
    if (chb) { var lb = uk() ? 'Статті' : 'Статьи'; [].slice.call(chb.childNodes).forEach(function (n) { if (n.nodeType === 3 && n.nodeValue.trim() && n.nodeValue.trim() !== lb) n.nodeValue = ' ' + lb + ' '; }); if (chb.getAttribute('data-wk-t0') !== lb) chb.setAttribute('data-wk-t0', lb); }
    var mn = doc.getElementById('mobileBottomNav');
    if (mn) {
      mn.style.setProperty('grid-template-columns', 'repeat(5,minmax(0,1fr))', 'important');
      ['rewards', 'fruits', 'useful'].forEach(function (k) { var x = $('[data-mobile-tab="' + k + '"]', mn); if (x && x.style.display !== 'none') x.style.setProperty('display', 'none', 'important'); });
      var m = $('[data-mobile-tab="deck"]', mn);
      if (!m) {
        m = doc.createElement('button'); m.type = 'button'; m.setAttribute('data-mobile-tab', 'deck'); m.style.setProperty('--mobile-tab-accent', '#e8b84a');
        m.innerHTML = '🃏<span>Колода</span>'; m.addEventListener('click', openDeck);
        mn.insertBefore(m, $('[data-mobile-tab="rewards"]', mn) || $('[data-mobile-tab="useful"]', mn));
      }
      if (ios() && !m.querySelector('svg')) {
        [].slice.call(m.childNodes).forEach(function (n) { if (n.nodeType === 3) n.textContent = ''; });
        m.insertAdjacentHTML('afterbegin', DECK_SVG);
      }
      var ms = $('[data-mobile-tab="ship"]', mn);
      if (!ms) {
        ms = doc.createElement('button'); ms.type = 'button'; ms.setAttribute('data-mobile-tab', 'ship'); ms.style.setProperty('--mobile-tab-accent', '#5fb4d8');
        ms.innerHTML = '⛵<span>Верфь</span>'; ms.addEventListener('click', openShip);
        mn.insertBefore(ms, m.nextSibling);
      }
      if (ios() && !ms.querySelector('svg')) {
        [].slice.call(ms.childNodes).forEach(function (n) { if (n.nodeType === 3) n.textContent = ''; });
        ms.insertAdjacentHTML('afterbegin', SHIP_SVG);
      }
      var mc = $('[data-mobile-tab="characters"] span', mn), ml = uk() ? 'Статті' : 'Статьи';
      if (mc && mc.textContent !== ml) mc.textContent = ml;
      var msp = $('span', ms), msl = uk() ? 'Верф' : 'Верфь'; if (msp && msp.textContent !== msl) msp.textContent = msl;
    }
  }

  /* ---- переключатель «Персонажи | Плоды | Награды» ---- */
  function ensureBars() {
    GROUP.forEach(function (k) {
      var sec = doc.getElementById(k + 'Section'); if (!sec || $(':scope > .wk-grp', sec)) return;
      var bar = doc.createElement('div'); bar.className = 'wk-grp'; bar.setAttribute('role', 'tablist'); bar.setAttribute('aria-label', 'Раздел');
      bar.innerHTML = GROUP.map(function (g) { return '<button type="button" role="tab" data-g="' + g + '">' + LBL[g] + '</button>'; }).join('');
      bar.addEventListener('click', function (e) {
        var b = e.target.closest('button[data-g]'); if (!b) return;
        var g = b.getAttribute('data-g'); if (g === activeKey()) return;
        if (typeof window.switchTab === 'function') window.switchTab(g);
        window.scrollTo(0, 0);
      });
      sec.insertBefore(bar, sec.firstChild);
    });
  }
  function artShown(sec) {
    return $$(':scope > .article', sec).some(function (a) { return getComputedStyle(a).display !== 'none'; });
  }

  // если значки справа заезжают на вкладки — прячем иконки у вкладок
  function fit() {
    if (window.innerWidth <= 700) { root.classList.remove('wk-nav-tight'); return; }
    var was = root.classList.contains('wk-nav-tight'); root.classList.remove('wk-nav-tight');
    var c = $('.main-tabs-center'); if (!c) return;
    var cr = c.getBoundingClientRect(), left = 1e9;
    if (cr.top < 50) $$('#wkPackBell, .wk-acc-btn, .wk-hdr-toggle').forEach(function (e) { var r = e.getBoundingClientRect(); if (r.width > 0 && r.left > cr.left) left = Math.min(left, r.left); });
    if (cr.right + 8 > left) root.classList.add('wk-nav-tight');
  }
  var lastSig = '';
  function paint() {
    ensureButtons(); ensureBars();
    $$('#tabDeck, [data-mobile-tab="deck"]').forEach(function (b) {
      if (!b.querySelector('.wk-pk-dot')) { var d = doc.createElement('i'); d.className = 'wk-pk-dot'; d.setAttribute('aria-hidden', 'true'); b.appendChild(d); }
    });
    $$('#tabFavorites, [data-mobile-tab="favorites"]').forEach(function (b) {
      if (!b.querySelector('.wk-dl-dot')) { var d = doc.createElement('i'); d.className = 'wk-dl-dot'; d.setAttribute('aria-hidden', 'true'); b.appendChild(d); }
    });
    var g = currentGroup(), k = activeKey(), sig = g + '|' + k + '|' + ios() + '|' + uk();
    $$('.main-tab').forEach(function (b) {
      var id = b.id.replace(/^tab/, '').toLowerCase(), on = id === g;
      if (b.classList.contains('active') !== on) b.classList.toggle('active', on);
    });
    $$('[data-mobile-tab]').forEach(function (b) {
      var on = b.getAttribute('data-mobile-tab') === g;
      if (b.classList.contains('active') !== on) b.classList.toggle('active', on);
    });
    GROUP.forEach(function (s) {
      var sec = doc.getElementById(s + 'Section'), bar = sec && $(':scope > .wk-grp', sec); if (!bar) return;
      bar.hidden = artShown(sec);
      $$('button', bar).forEach(function (b) {
        var on = b.getAttribute('data-g') === s; if (b.classList.contains('on') !== on) { b.classList.toggle('on', on); b.setAttribute('aria-selected', on ? 'true' : 'false'); }
        var t = (uk() ? UKL : LBL)[b.getAttribute('data-g')]; if (b.textContent !== t) b.textContent = t;
      });
    });
    root.classList.toggle('wk-deckmain', g === 'deck' || g === 'ship');
    root.classList.toggle('wk-shipmain', g === 'ship');
    fit();
    if (sig !== lastSig) { setTimeout(function () { try { window.dispatchEvent(new Event('resize')); } catch (e) {} }, 80); }
    lastSig = sig;
  }

  /* v1810: paint() reads only sections, articles, tabs, the header, the bottom bar, the cabin and the deck pane's
     ancestors. Attribute changes elsewhere (card colours, lazy images, effects while scrolling) cannot change its result. */
  var NAV_REL1810 = '.section, .article, .main-tab, [data-mobile-tab], .wk-grp, #favoritesSection, #wkCabinPaneDeck, .container';
  var NAV_IN1810 = 'header, .wk-grp, .main-tabs, .main-tabs-center, .mobile-bottom-nav, nav#mobileBottomNav';
  function navRelevant1810(t) {
    if (!t || t.nodeType !== 1) return false;
    if (t === doc.body) return true;
    try {
      if (t.matches(NAV_REL1810) || t.closest(NAV_IN1810)) return true;
      var p = doc.getElementById('wkCabinPaneDeck'); if (p && t.contains(p)) return true;
    } catch (e) { return true; }
    return false;
  }
  var raf = 0;
  function sched() { if (raf) return; raf = requestAnimationFrame(function () { raf = 0; try { paint(); } catch (e) {} }); }
  function init() {
    paint();
    try { new MutationObserver(function (ms) { for (var i = 0; i < ms.length; i++) { var t = ms[i].target; if (t && t.closest && t.closest('#wkMe')) continue; /* v1925 */ if (!(t && t.id !== 'wkCabinPaneDeck' && t.closest && t.closest('#wkCabinPaneDeck')) && navRelevant1810(t)) { sched(); return; } } }).observe(doc.body, { subtree: true, attributes: true, attributeFilter: ['class', 'hidden', 'style'] }); } catch (e) {}
    doc.addEventListener('click', function (e) { var t = e.target; if (t && t.closest && t.closest('#wkCabinPaneDeck') && !t.closest('a[href], [data-open], [data-art]')) return; setTimeout(sched, 60); setTimeout(sched, 350); }, true);
    window.addEventListener('popstate', function () { setTimeout(sched, 60); }); window.addEventListener('resize', sched);
    // «Каюта» всегда ведёт в каюту, а не в ранее открытую колоду
    $$('#tabFavorites, [data-mobile-tab="favorites"]').forEach(function (b) {
      b.addEventListener('click', function () {
        [140, 450, 900].forEach(function (dl) { setTimeout(function () {
          if (activeKey() !== 'favorites' || !deckOpen()) return;
          try { if (window.__wkShipMode) window.__wkShipMode(false); } catch (e) {}
          if (ios()) { var back = $('.ios-nav-back'); if (back && !back.hidden) back.click(); }
          else { var ov = $('#favoritesSection .cabin-subnav .wk-ov-tab'); if (ov) ov.click(); }
          sched(); try { localStorage.setItem('onePieceWikiCabinSubtabV3', 'favorites'); localStorage.setItem('onePieceWikiCabinExtraTabV1', ''); } catch (e) {} setTimeout(function () { try { if (typeof syncUrl === 'function') syncUrl(); } catch (e) {} }, 200);
        }, dl); });
      });
    });
    setTimeout(function () { try { window.dispatchEvent(new Event('resize')); } catch (e) {} }, 300);
    // перехватываем switchTab: активная вкладка считается заново после любого перехода
    var orig = window.switchTab;
    if (typeof orig === 'function' && !orig.__wkNav) {
      var w = function () { var r = orig.apply(this, arguments); setTimeout(sched, 0); return r; }; w.__wkNav = 1; window.switchTab = w;
    }
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init); else init();
  setTimeout(init2, 1200); function init2() { sched(); }
})();

