/* wk-static-js v1116: wk-deck-mobile-v3-js */

(function () {
  'use strict';
  /* Колода v3: экран открытия набора на телефоне, эффекты переворота, плавающий переключатель страниц альбома */
  var RM = false; try { RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  function still() { return RM || !!(window.__wkMobileNoMotion && window.__wkMobileNoMotion()); }
  function phone() { try { return window.matchMedia('(max-width: 700px)').matches; } catch (e) { return false; } }
  function rar(el) { return ['legendary', 'epic', 'rare', 'common'].filter(function (r) { return el.classList.contains('r-' + r); })[0] || 'common'; }
  function isOn(el) { return el.classList.contains('on'); }
  function stageOf(pane) { return pane && pane.querySelector('#wkDkPack > .wk-dk-stage:not(.idle):not(.sealed)'); }
  function cards(st) { return [].slice.call(st.querySelectorAll('.wk-dk-row > .wk-pk')); }
  function plural(n, a, b, c) { var m = n % 100, d = n % 10; return m > 10 && m < 20 ? c : d === 1 ? a : d >= 2 && d <= 4 ? b : c; }
  function carousel(st) { var row = st.querySelector('.wk-dk-row'); return !!row && !st.classList.contains('sum') && row.scrollWidth > row.clientWidth + 4; }

  function centerOn(st, el, smooth) {
    var row = st.querySelector('.wk-dk-row'); if (!row || !el || !carousel(st)) return;
    var left = el.offsetLeft - (row.clientWidth - el.offsetWidth) / 2;
    try { row.scrollTo({ left: left, behavior: smooth && !still() ? 'smooth' : 'auto' }); } catch (e) { row.scrollLeft = left; }
  }
  function markCur(st) {
    var row = st.querySelector('.wk-dk-row'), l = cards(st); if (!row || !l.length) return;
    var mid = row.scrollLeft + row.clientWidth / 2, best = 0, bd = 1e9;
    l.forEach(function (el, i) { var d = Math.abs(el.offsetLeft + el.offsetWidth / 2 - mid); if (d < bd) { bd = d; best = i; } });
    l.forEach(function (el, i) { el.classList.toggle('cur', i === best); });
    var dots = st.querySelectorAll('.wk-pkx-dots i'); [].forEach.call(dots, function (d, i) { d.classList.toggle('cur', i === best); });
    st.__cur = best; paint(st);
  }
  function paint(st) {
    var l = cards(st), dots = st.querySelectorAll('.wk-pkx-dots i'), done = 0;
    l.forEach(function (el, i) { var on = isOn(el); if (on) done++; if (dots[i]) dots[i].className = (on ? 'on r-' + rar(el) : '') + (i === st.__cur ? ' cur' : ''); });
    var cnt = st.querySelector('.wk-pkx-cnt'), ttl = st.querySelector('.wk-pkx-ttl');
    if (st.classList.contains('fin')) {
      var nw = l.filter(function (el) { return el.querySelector('.wk-dk-new:not(.dup)'); }).length, dp = l.length - nw;
      if (ttl) ttl.textContent = 'Набор открыт';
      if (cnt) cnt.textContent = (nw ? nw + ' ' + plural(nw, 'новая', 'новые', 'новых') : 'Новых нет') + (dp ? ' · ' + dp + ' ' + plural(dp, 'повтор', 'повтора', 'повторов') : '');
    } else {
      if (ttl) ttl.textContent = 'Открытие набора';
      if (cnt) cnt.textContent = (st.classList.contains('sum') || !phone()) ? 'Открыто ' + done + ' из ' + l.length : 'Карточка ' + ((st.__cur || 0) + 1) + ' из ' + l.length;
    }
    return done >= l.length && l.length > 0;
  }
  function summary(st) {
    if (!st.isConnected) return;
    st.classList.add('sum', 'fin'); cards(st).forEach(function (el) { el.classList.remove('cur'); }); paint(st);
  }
  function mount(pane, fresh) {
    var st = stageOf(pane); if (!st || st.__pkx) return; st.__pkx = 1;
    var row = st.querySelector('.wk-dk-row'), l = cards(st); if (!row || !l.length) return;
    if (fresh && !still()) { st.classList.add('just'); setTimeout(function () { st.classList.add('wk-dealt'); st.classList.remove('just'); }, 1500); }
    var head = document.createElement('div'); head.className = 'wk-pkx-head';
    head.innerHTML = '<b class="wk-pkx-ttl"></b><span class="wk-pkx-cnt" aria-live="polite"></span>';
    st.insertBefore(head, st.firstChild);
    var dots = document.createElement('div'); dots.className = 'wk-pkx-dots'; dots.setAttribute('aria-hidden', 'true');
    dots.innerHTML = l.map(function () { return '<i></i>'; }).join('');
    var hint = document.createElement('p'); hint.className = 'wk-pkx-hint'; hint.textContent = 'Нажми на карточку, чтобы перевернуть. Листай в стороны.';
    row.insertAdjacentElement('afterend', dots); dots.insertAdjacentElement('afterend', hint);
    var raf = 0; row.addEventListener('scroll', function () { if (raf) return; raf = requestAnimationFrame(function () { raf = 0; if (st.isConnected && !st.classList.contains('sum')) markCur(st); }); }, { passive: true });
    if (l.every(isOn)) { summary(st); return; }
    var first = l.filter(function (el) { return !isOn(el); })[0];
    if (l.some(isOn)) hint.classList.add('off');
    requestAnimationFrame(function () { centerOn(st, first, false); markCur(st); });
  }
  function sparks(el) {
    var r = rar(el), n = { common: 0, rare: 8, epic: 12, legendary: 18 }[r];
    var ring = document.createElement('span'); ring.className = 'wk-pkx-ring'; el.appendChild(ring);
    var box = null;
    if (n) {
      box = document.createElement('span'); box.className = 'wk-pkx-sp'; var h = '';
      for (var i = 0; i < n; i++) h += '<i style="--a:' + Math.round(360 / n * i + Math.random() * 18) + 'deg;--d:' + Math.round(70 + Math.random() * 70) + 'px;--t:' + (0.6 + Math.random() * 0.5).toFixed(2) + 's"></i>';
      box.innerHTML = h; el.appendChild(box);
    }
    setTimeout(function () { ring.remove(); if (box) box.remove(); el.classList.remove('wk-pkx-now'); }, 3200);
  }
  function buzz(el) {
    try { if (navigator.vibrate) navigator.vibrate({ common: 8, rare: 14, epic: [10, 40, 20], legendary: [20, 50, 20, 50, 40] }[rar(el)]); } catch (e) {}
  }
  function flip(pane, el) {
    var st = el.closest('.wk-dk-stage'); if (!st || !el.parentNode || !el.parentNode.classList.contains('wk-dk-row')) return;
    if (!still()) { el.classList.add('wk-pkx-now'); sparks(el); }
    if (!still()) buzz(el);
    var hint = st.querySelector('.wk-pkx-hint'); if (hint) hint.classList.add('off');
    var all = paint(st), slow = el.classList.contains('is-var') || rar(el) === 'legendary', wait = phone() ? (still() ? 0 : (slow ? (rar(el) === 'legendary' ? 2600 : 2000) : { common: 1100, rare: 1500, epic: 1900 }[rar(el)])) : (slow ? (rar(el) === 'legendary' ? 1100 : 700) : { common: 120, rare: 220, epic: 380 }[rar(el)]);
    clearTimeout(st.__adv);
    if (still()) { if (all) summary(st); else { var remain = cards(st).filter(function (x) { return !isOn(x); })[0]; if (remain) centerOn(st, remain, false); } return; }
    if (all) { st.__adv = setTimeout(function () { summary(st); }, st.classList.contains('sum') ? 700 : wait + (slow ? 500 : 200)); return; }
    if (st.classList.contains('sum') || !phone()) return;
    st.__adv = setTimeout(function () {
      if (!st.isConnected || st.classList.contains('sum')) return;
      var l = cards(st), i = l.indexOf(el), nx = l.slice(i + 1).concat(l.slice(0, i)).filter(function (x) { return !isOn(x); })[0];
      if (nx && st.__cur === i) centerOn(st, nx, true); // карта сначала задерживается на экране, затем плавно уходит
    }, wait);
  }
  function all(pane) {
    var st = stageOf(pane); if (!st) return;
    clearTimeout(st.__adv); st.classList.add('sum'); cards(st).forEach(function (el) { el.classList.remove('cur'); });
    /* Повторное нажатие «Перевернуть все», когда карты уже открыты, раньше отменяло таймер итогового экрана,
       и кнопка «Закрыть» так и не появлялась. Если всё открыто, итог показываем заново. */
    if (paint(st) && !st.classList.contains('fin')) st.__adv = setTimeout(function () { summary(st); }, 300);
  }
  window.__wkPkx = { mount: mount, flip: flip, all: all };

  /* ---- плавающий переключатель страниц альбома ---- */
  var pg = null, tick = 0;
  function pane() { var p = document.getElementById('wkCabinPaneDeck'); return p && !p.hidden && p.offsetParent ? p : null; }
  function arrows(p) { return p ? p.querySelectorAll('#wkDkColl .wk-al-nav .wk-al-arw') : []; }
  function build() {
    pg = document.createElement('div'); pg.className = 'wk-pkx-pager'; pg.setAttribute('role', 'group'); pg.setAttribute('aria-label', 'Страницы альбома');
    pg.innerHTML = '<button type="button" data-d="0" aria-label="Предыдущая страница">‹</button><span><b></b><small></small></span><button type="button" data-d="1" aria-label="Следующая страница">›</button>';
    pg.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || b.disabled) return;
      var p = pane(), a = arrows(p)[Number(b.getAttribute('data-d'))]; if (!a || a.disabled) return;
      a.click();
      setTimeout(function () {
        var page = p.querySelector('#wkDkColl .wk-al-page'); if (!page) return;
        var top = page.getBoundingClientRect().top + window.pageYOffset - 130;
        try { window.scrollTo({ top: top, behavior: still() ? 'auto' : 'smooth' }); } catch (er) { window.scrollTo(0, top); }
        sync();
      }, 60);
    });
    document.body.appendChild(pg);
  }
  function sync() {
    tick = 0;
    var p = phone() ? pane() : null, page = p && p.querySelector('#wkDkColl .wk-al-page'), nav = p && p.querySelector('#wkDkColl .wk-al-nav');
    var show = false;
    if (page && nav && arrows(p).length === 2 && !p.querySelector('#wkDkPack > .wk-dk-stage:not(.idle)')) {
      var vh = window.innerHeight, r = page.getBoundingClientRect(), n = nav.getBoundingClientRect();
      show = r.top < vh - 220 && r.bottom > vh * 0.6 && n.bottom < 70;
    }
    if (!show) { if (pg) pg.classList.remove('show'); return; }
    if (!pg) build();
    var a = arrows(p), h = page.querySelector('.wk-al-h h4'), pn = p.querySelector('#wkDkColl .wk-al-pn');
    pg.querySelector('b').textContent = h ? h.textContent.trim() : 'Альбом';
    pg.querySelector('small').textContent = pn ? pn.textContent.trim() : '';
    pg.children[0].disabled = !!a[0].disabled; pg.children[2].disabled = !!a[1].disabled;
    pg.classList.add('show');
  }
  function ask() { if (!tick) tick = requestAnimationFrame(sync); }
  window.addEventListener('scroll', ask, { passive: true });
  window.addEventListener('resize', ask);
  document.addEventListener('click', function () { setTimeout(ask, 120); }, true);
})();

