/* wk-static-js v1116: wiki-tilt */

(function () {
  'use strict';
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var MAX = 14, HOVER_MAX = 8, MEDAL_MAX = 16;
  function clamp(v, a) { return Math.max(-a, Math.min(a, v)); }
  function setTilt(el, nx, ny, max) {
    // nx, ny ∈ [-1..1] — положение курсора относительно центра.
    if (document.documentElement.classList.contains('wk-tilt-off')) max = 0;
    el.style.setProperty('--ry', (nx * max).toFixed(2) + 'deg');
    el.style.setProperty('--rx', (-ny * max).toFixed(2) + 'deg');
    el.style.setProperty('--ry-n', nx.toFixed(3)); el.style.setProperty('--rx-n', (-ny).toFixed(3));
    el.style.setProperty('--gx', ((nx + 1) * 50).toFixed(1) + '%'); el.style.setProperty('--gy', ((ny + 1) * 50).toFixed(1) + '%');
  }
  function reset(el) { el.classList.remove('is-moving', 'wk-fx-on'); ['--rx', '--ry', '--rx-n', '--ry-n', '--mx', '--my', '--pos', '--o'].forEach(function (k) { el.style.removeProperty(k); }); }
  function norm(el, x, y) { var r = el.getBoundingClientRect(); if (!r.width || !r.height) return null; return [clamp((x - r.left - r.width / 2) / (r.width / 2), 1), clamp((y - r.top - r.height / 2) / (r.height / 2), 1)]; }

  /* ---------- Просмотрщик фото ---------- */
  var wrap = null;
  function viewerWrap() {
    var img = document.getElementById('imageViewerImage'); if (!img) return null;
    if (img.parentNode && img.parentNode.classList && img.parentNode.classList.contains('wk-tilt')) return img.parentNode;
    var w = document.createElement('span'); w.className = 'wk-tilt';
    img.parentNode.insertBefore(w, img); w.appendChild(img);
    var g = document.createElement('span'); g.className = 'wk-tilt-glare'; w.appendChild(g);
    return w;
  }
  function zoomed() { try { return typeof imageZoom !== 'undefined' && imageZoom !== 1; } catch (e) { return false; } }
  function isMedalSrc(src) { try { var m = window.__wikiAchievementMedalArt || {}; return Object.keys(m).some(function (k) { return m[k] === src; }); } catch (e) { return false; } }
  function viewerOpen() { var v = document.getElementById('imageViewer'); return !!(v && v.classList.contains('active')); }
  document.addEventListener('pointermove', function (e) {
    if (e.pointerType === 'touch' || !viewerOpen()) return;
    wrap = wrap || viewerWrap(); if (!wrap) return;
    if (zoomed()) { reset(wrap); return; }
    var n = norm(wrap, e.clientX, e.clientY); if (!n) return;
    wrap.classList.add('is-moving'); setTilt(wrap, n[0], n[1], wrap.classList.contains('is-medal') ? MEDAL_MAX : MAX);
    if (wrap.hasAttribute('data-fx') || wrap.hasAttribute('data-amb')) fxVars(wrap, n[0], n[1], 1);
  }, { passive: true });
  // При каждом открытии: отметить медаль (у неё прозрачный фон — без блика), сбросить наклон.
  // Эффект карточки (голограмма и т.п.) переносится на фото, открытое из статьи или карточки.
  var lastFx = { fx: '', t: 0 };
  document.addEventListener('click', function (e) { var h = e.target && e.target.closest && e.target.closest('[data-fx],[data-amb]'); if (h && !h.closest('#imageViewer')) { var acc = ''; try { acc = getComputedStyle(h).getPropertyValue('--wk-acc').trim(); } catch (er) {} lastFx = { fx: h.getAttribute('data-fx') || '', amb: h.getAttribute('data-amb') || '', acc: acc, t: Date.now() }; } else lastFx = { fx: '', amb: '', acc: '', t: 0 }; }, true);
  function viewerFx(on) {
    if (!wrap) return;
    if (on) {
      wrap.setAttribute('data-fx', on);
      if (!wrap.querySelector(':scope > .wk-fx-a')) { var a = document.createElement('span'); a.className = 'wk-fx-a'; var b = document.createElement('span'); b.className = 'wk-fx-b'; wrap.appendChild(a); wrap.appendChild(b); }
    } else wrap.removeAttribute('data-fx');
  }
  var origOpen = window.openImageViewer;
  if (typeof origOpen === 'function') {
    window.openImageViewer = function (url) {
      var r = origOpen.apply(this, arguments);
      wrap = viewerWrap(); if (wrap) { reset(wrap); var medal = isMedalSrc(url); wrap.classList.toggle('is-medal', medal); var fresh = !medal && Date.now() - lastFx.t < 1500; viewerFx(fresh && lastFx.fx ? lastFx.fx : ''); if (window.__wikiApplyAmb) window.__wikiApplyAmb(wrap, fresh ? lastFx.amb : '', 'viewer'); if (fresh && lastFx.acc) wrap.style.setProperty('--wk-acc', lastFx.acc); else wrap.style.removeProperty('--wk-acc'); }
      return r;
    };
    try { openImageViewer = window.openImageViewer; } catch (e) {}
  }
  document.addEventListener('pointerleave', function () { if (wrap) reset(wrap); });
  // Телефон: наклон пальцем. Одним пальцем ведёшь по фото — оно наклоняется; отпустил — возвращается.
  var touchView = null;
  document.addEventListener('pointerdown', function (e) {
    if (e.pointerType !== 'touch' || !viewerOpen()) return;
    var img = document.getElementById('imageViewerImage');
    if (!img || (e.target !== img && !(wrap && wrap.contains(e.target)))) return;
    if (touchView !== null) { touchView = -1; if (wrap) reset(wrap); return; } // второй палец — это щипок, наклон выключаем
    touchView = e.pointerId;
  }, true);
  document.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'touch' || touchView !== e.pointerId || !viewerOpen()) return;
    wrap = wrap || viewerWrap(); if (!wrap || zoomed()) { if (wrap) reset(wrap); return; }
    var n = norm(wrap, e.clientX, e.clientY); if (!n) return;
    wrap.classList.add('is-moving'); setTilt(wrap, n[0], n[1], wrap.classList.contains('is-medal') ? MEDAL_MAX : MAX);
    if (wrap.hasAttribute('data-fx') || wrap.hasAttribute('data-amb')) fxVars(wrap, n[0], n[1], 1);
  }, true);
  function endView(e) { if (e.pointerType !== 'touch') return; if (touchView === e.pointerId || touchView === -1) { touchView = null; if (wrap) reset(wrap); } }
  document.addEventListener('pointerup', endView, true); document.addEventListener('pointercancel', endView, true);

  /* ---------- Наведение: фото в статьях, полученные медали и карточки каталога ---------- */
  var SEL = '.article-inline-image-wrap, #achievementSections .achievement-card.is-earned .achievement-medal';
  var CARD_SEL = '.character-item';
  var CARD_EXCLUDE = '#wikiEditorOverlay, .wiki-editor-panel, #wkLogin';
  var cur = null, curCard = null;
  /* раскрытая сага на вкладке «Сюжет» — без эффекта; свёрнутая — с эффектом */
  function isOpenSaga(c) {
    if (!c.classList.contains('story-saga-folder')) return false;
    if (c.getAttribute('aria-expanded') === 'true') return true;
    var g = c.closest('.story-saga-group'); return !!(g && g.classList.contains('is-open'));
  }
  // Режим «Список»: строки не наклоняются (наклон остаётся только у карточек-сетки и постеров)
  var GRID_SEL = '.character-display-grid, .story-display-grid, .reward-display-grid, .reward-display-posters, .fruit-display-grid, .useful-display-grid';
  function inListMode(c) { var l = c.closest('.character-list'); return !!(l && !l.matches(GRID_SEL)); }
  function storyArcCard(c) { return !!(c.closest('#storyList') && c.classList.contains('story-saga-item') && !c.classList.contains('story-saga-folder')); } /* арки, фильмы и обложки в Сюжете: без 3D-наклона */
  function noCardTilt(c) { return !!(c.closest(CARD_EXCLUDE) || isOpenSaga(c) || inListMode(c) || storyArcCard(c)); }
  document.addEventListener('click', function (e) {
    var f = e.target && e.target.closest ? e.target.closest('.story-saga-folder') : null;
    if (f) setTimeout(function () { if (isOpenSaga(f)) { cardReset(f); if (curCard === f) curCard = null; } }, 0);
  }, true);
  function cardTilt(el, nx, ny) {
    var r = el.getBoundingClientRect();
    var max = r.width > r.height * 2.2 ? 2.5 : r.width > r.height * 1.3 ? 5 : 9; // широкие строки списка — едва заметно
    if (document.documentElement.classList.contains('wk-tilt-off')) { fxVars(el, nx, ny, 1); return; }
    el.style.setProperty('transition', 'transform .08s linear, box-shadow .25s', 'important');
    el.style.setProperty('transform', 'perspective(900px) rotateX(' + (-ny * max).toFixed(2) + 'deg) rotateY(' + (nx * max).toFixed(2) + 'deg) translateY(-3px) scale(1.015)', 'important');
    el.style.setProperty('box-shadow', (-nx * 10).toFixed(1) + 'px ' + (14 - ny * 6).toFixed(1) + 'px 28px rgba(0,0,0,.45)', 'important');
    fxVars(el, nx, ny, 1);
  }
  function fxVars(el, nx, ny, o) {
    el.style.setProperty('--mx', ((nx + 1) * 50).toFixed(1) + '%'); el.style.setProperty('--my', ((ny + 1) * 50).toFixed(1) + '%');
    el.style.setProperty('--pos', (50 + nx * 35 + ny * 15).toFixed(1) + '%'); el.style.setProperty('--o', String(o));
    el.classList.toggle('wk-fx-on', o > 0);
  }
  window.__wikiFxVars = fxVars;
  function cardReset(el) {
    el.style.setProperty('transition', 'transform .4s cubic-bezier(.2,.8,.2,1), box-shadow .4s', 'important');
    el.style.removeProperty('transform'); el.style.removeProperty('box-shadow');
    ['--mx', '--my', '--pos', '--o'].forEach(function (k) { el.style.removeProperty(k); }); el.classList.remove('wk-fx-on');
    setTimeout(function () { if (el !== curCard) el.style.removeProperty('transition'); }, 450);
  }
  document.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse') return;
    var t = e.target && e.target.closest ? e.target : null;
    var animOff = document.documentElement.classList.contains('wk-cardfx-off');
    var card = t && !animOff ? t.closest(CARD_SEL) : null;
    if (card && noCardTilt(card)) card = null;
    if (curCard && curCard !== card) { cardReset(curCard); curCard = null; }
    if (card) { var cn = norm(card, e.clientX, e.clientY); if (cn) { curCard = card; cardTilt(card, cn[0], cn[1]); } }
    var el = t && !animOff ? t.closest(SEL) : null;
    if (cur && cur !== el) { reset(cur); cur = null; }
    if (!el) return;
    if (!el.classList.contains('wk-hover-tilt')) el.classList.add('wk-hover-tilt');
    cur = el;
    var n = norm(el, e.clientX, e.clientY); if (!n) return;
    el.classList.add('is-moving');
    setTilt(el, n[0], n[1], el.classList.contains('achievement-medal') ? MEDAL_MAX : HOVER_MAX);
    if (el.hasAttribute('data-fx') || el.hasAttribute('data-amb')) fxVars(el, n[0], n[1], 1);
  }, { passive: true });
  document.addEventListener('pointerout', function (e) {
    if (cur && !cur.contains(e.relatedTarget)) { reset(cur); cur = null; }
    if (curCard && !curCard.contains(e.relatedTarget)) { cardReset(curCard); curCard = null; }
  });
  window.addEventListener('scroll', function () { if (curCard) { cardReset(curCard); curCard = null; } if (touchEl) { endTouch(); } }, { passive: true });

  /* ---------- Телефон: наклон карточек пальцем ----------
     Веди пальцем по карточке в сторону — она наклоняется. Вертикальный свайп по-прежнему листает страницу. */
  var touchEl = null, touchKind = '', tStart = null, moved = false, suppressClick = false;
  function touchTarget(t) {
    if (!t || !t.closest || document.documentElement.classList.contains('wk-cardfx-off')) return null;
    var c = t.closest(CARD_SEL); if (c && !noCardTilt(c)) return { el: c, kind: 'card' };
    var o = t.closest(SEL); if (o) return { el: o, kind: 'other' };
    return null;
  }
  function endTouch() {
    if (!touchEl) return;
    if (touchKind === 'card') cardReset(touchEl); else reset(touchEl);
    touchEl = null; tStart = null;
  }
  document.addEventListener('pointerdown', function (e) {
    if (e.pointerType !== 'touch' || viewerOpen()) return;
    var hit = touchTarget(e.target); if (!hit) return;
    if (touchEl && touchEl !== hit.el) endTouch();
    touchEl = hit.el; touchKind = hit.kind; tStart = { x: e.clientX, y: e.clientY, id: e.pointerId }; moved = false;
    if (touchKind === 'other' && !touchEl.classList.contains('wk-hover-tilt')) touchEl.classList.add('wk-hover-tilt');
  }, { passive: true });
  document.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'touch' || !touchEl || !tStart || e.pointerId !== tStart.id) return;
    if (Math.abs(e.clientX - tStart.x) + Math.abs(e.clientY - tStart.y) > 8) moved = true;
    var n = norm(touchEl, e.clientX, e.clientY); if (!n) return;
    if (touchKind === 'card') { curCard = null; cardTilt(touchEl, n[0], n[1]); }
    else { touchEl.classList.add('is-moving'); setTilt(touchEl, n[0], n[1], touchEl.classList.contains('achievement-medal') ? MEDAL_MAX : HOVER_MAX); if (touchEl.hasAttribute('data-fx')) fxVars(touchEl, n[0], n[1], 1); }
  }, { passive: true });
  function touchUp(e) { if (e.pointerType !== 'touch' || !tStart || e.pointerId !== tStart.id) return; if (moved) suppressClick = true; endTouch(); setTimeout(function () { suppressClick = false; }, 350); }
  document.addEventListener('pointerup', touchUp, true); document.addEventListener('pointercancel', function (e) { if (e.pointerType === 'touch' && tStart && e.pointerId === tStart.id) endTouch(); }, true);
  // После наклона пальцем карточка не должна открываться — открывает только короткий тап.
  document.addEventListener('click', function (e) { if (suppressClick) { var hit = touchTarget(e.target); if (hit) { e.preventDefault(); e.stopImmediatePropagation(); } suppressClick = false; } }, true);
})();
