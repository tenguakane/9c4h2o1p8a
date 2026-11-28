/* wk-static-js v1115: wiki-settings */

(function () {
  'use strict';
  var root = document.documentElement;
  var K = { text: 'onePieceWikiTextAnimV1', card: 'onePieceWikiCardAnimV1', tilt: 'onePieceWikiTiltV1', sc: 'onePieceWikiShowcaseV1', scv: 'onePieceWikiHorizV1_', mobileStill: 'onePieceWikiMobileStillV1' };
  function isPhone() { try { return /iPhone|iPod|Android.*Mobile|Windows Phone|IEMobile|Opera Mini/i.test(navigator.userAgent) || (window.matchMedia('(max-width:700px)').matches && window.matchMedia('(pointer:coarse)').matches); } catch (e) { return false; } }
  function mobileStill() { try { return isPhone() && localStorage.getItem(K.mobileStill) === 'on'; } catch (e) { return false; } }
  window.__wkMobileNoMotion = mobileStill;
  var SCV = [['c', 'Персонажи'], ['f', 'Плоды'], ['u', 'Полезное'], ['v', 'Избранное'], ['h', 'История']];
  function vget(k) { try { return localStorage.getItem(K.scv + k) === 'on'; } catch (e) { return false; } }
  function get(k) { try { return localStorage.getItem(k) !== 'off'; } catch (e) { return true; } }
  function put(k, on) { try { localStorage.setItem(k, on ? 'on' : 'off'); } catch (e) {} }
  function applyAll() {
    root.classList.toggle('wk-mobile-no-motion', mobileStill());
    root.classList.toggle('wk-tfx-still', !get(K.text) || mobileStill());
    root.classList.toggle('wk-cardfx-off', !get(K.card) || mobileStill());
    root.classList.toggle('wk-tilt-off', !get(K.tilt) || mobileStill());
    root.classList.toggle('wk-sc-off', !get(K.sc));
    SCV.forEach(function (t) { root.classList.toggle('wk-hz-' + t[0], vget(t[0])); });
    root.classList.remove('wk-hz-s'); /* Сюжет: форма карточек больше не выбирается */
    try { window.dispatchEvent(new Event('wk-settings')); } catch (e) {}
  }
  applyAll();
  window.addEventListener('resize', function () { root.classList.toggle('wk-mobile-no-motion', mobileStill()); });
  var THEMES = [['default', '🌑', 'Аметист'], ['ocean', '🌊', 'Океан'], ['light', '📜', 'Светлая'], ['mugiwara', '🏴‍☠️', 'Мугивара'], ['paper', '🗺️', 'Пергамент']];
  var ov = null;
  function row(id, ico, title, sub) { return '<div class="wk-set-row" data-set="' + id + '"><span class="ico" aria-hidden="true">' + ico + '</span><span class="txt"><b>' + title + '</b><small>' + sub + '</small></span><button type="button" class="wk-gyro-sw" role="switch" aria-label="' + title + '"></button></div>'; }
  function build() {
    ov = document.createElement('div'); ov.className = 'wk-set-ov'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'Настройки');
    ov.innerHTML = '<div class="wk-set"><div class="wk-set-head"><span aria-hidden="true">⚙</span><h2>Настройки</h2><button type="button" class="wk-set-x" aria-label="Закрыть">✕</button></div>' +
      '<h3>Анимации</h3>' +
      (isPhone() ? row('mobileStill', '◼', 'Без анимаций — слабый телефон', 'Отключить эффекты и переходы во всём приложении. Наборы показываются сразу, без упаковки и переворотов. Только на этом телефоне.') : '') +
      row('card', '🃏', 'Анимации карточек', 'Эффекты и блики карточек, фото статей и медалей.') +
      row('tilt', '🧊', '3D-наклон', 'Карточки и фото наклоняются за курсором, пальцем или телефоном. Выключено — эффекты остаются, но карточка стоит ровно.') +
      row('gyro', '📱', 'Гироскоп на телефоне', '') +
      row('text', '✨', 'Анимации текста', 'Перелив, мерцание и блики в заголовках. Выключено — цвет остаётся, но не двигается.') +
      '<h3>Форма карточек</h3>' +
      SCV.map(function (t) { return row('scv-' + t[0], '▭', 'Горизонтальные карточки: ' + t[1], 'Вместо вертикальных — горизонтальные: ширина и высота меняются местами. Превью в редакторе покажет так же.'); }).join('') +
      '<h3>Колода</h3>' +
      row('dkgrid', '🗂', 'Режим «Сетка» в коллекции', 'Вернуть переключатель «Сетка / Альбом по аркам». По умолчанию в Колоде только альбом.') +
      '<h3>Шкала появления в статьях</h3><div class="wk-set-ap"><label>Манга <input type="color" data-wkap="chapter" value="' + (window.__wkApVal ? window.__wkApVal('chapter') : '#efc66b') + '"></label><label>Аниме <input type="color" data-wkap="episode" value="' + (window.__wkApVal ? window.__wkApVal('episode') : '#60d9ff') + '"></label><button type="button" data-wkap-reset>Сбросить</button></div>' +
      '<h3>Диагностика</h3><div class="wk-set-ap"><button type="button" data-wk-probe>Найти пульсацию</button> <button type="button" data-wk-packtrace>Записать открытие набора</button></div><p class="wk-sh-hint">Нажми кнопку, за 8 секунд перейди в раздел, где видна пульсация, и подожди ещё 6 секунд: покажу, какие элементы меняют свечение или яркость.</p>' +
      '<h3>Внешний вид</h3>' +
      row('tfx', '🔤', 'Эффекты шрифта', 'Золотые, неоновые и другие заголовки. Выключено — обычный шрифт.') +
      '<h3 data-wk-nolang="1">Мова / Язык</h3><div class="wk-set-themes" role="group" aria-label="Язык">' + [['ru', '🇷🇺', 'Русский'], ['uk', '🇺🇦', 'Українська']].map(function (t) { return '<button type="button" data-set-lang="' + t[0] + '" data-wk-nolang="1"><span aria-hidden="true">' + t[1] + '</span>' + t[2] + '</button>'; }).join('') + '</div><p class="wk-set-note" data-wk-nolang="1" style="margin-top:8px">Українська: літери й слова змінюються автоматично — «и» стає «і», «ы» — «и», «э» — «е» (так само в іменах). Сторінка перезавантажиться.</p>' +
      '<h3>Тема</h3><div class="wk-set-themes" role="group" aria-label="Тема оформления">' + THEMES.map(function (t) { return '<button type="button" data-set-theme="' + t[0] + '"><span aria-hidden="true">' + t[1] + '</span>' + t[2] + '</button>'; }).join('') + '</div>' +
      '<h3>Опасная зона</h3><div class="wk-set-row wk-set-danger" data-set="dkreset"><span class="ico" aria-hidden="true">⚠</span><span class="txt"><b>Обнулить коллекцию</b><small>Стирает все карточки, витрину, список «Ищу» и страницы альбома. Белли, покупки в магазине и оформление останутся. Отменить нельзя.</small></span><button type="button" class="wk-set-dbtn" data-dk-reset>Обнулить…</button></div>' +
      '<p class="wk-set-note">Настройки хранятся только на этом устройстве.</p></div>';
    document.body.appendChild(ov);
    ov.addEventListener('click', function (e) {
      if (e.target === ov || e.target.closest('.wk-set-x')) return close();
      var lg = e.target.closest('[data-set-lang]'); if (lg) { if (window.__wkLang) window.__wkLang.set(lg.getAttribute('data-set-lang')); return; }
      var rb = e.target.closest('[data-dk-reset]'); if (rb) { dkReset(rb); return; }
      var th = e.target.closest('[data-set-theme]'); if (th) { try { window.applyTheme(th.getAttribute('data-set-theme')); } catch (er) {} sync(); return; }
      var sw = e.target.closest('.wk-gyro-sw'); if (!sw) return;
      var id = sw.closest('[data-set]').getAttribute('data-set'), on = sw.getAttribute('aria-checked') !== 'true';
      if (id === 'mobileStill' && isPhone()) { try { localStorage.setItem(K.mobileStill, on ? 'on' : 'off'); } catch (e) {} applyAll(); }
      else if (id === 'card') { put(K.card, on); applyAll(); }
      else if (id === 'text') { put(K.text, on); applyAll(); }
      else if (id === 'tilt') { put(K.tilt, on); applyAll(); }
      else if (id === 'sc') { put(K.sc, on); applyAll(); }
      else if (id.indexOf('scv-') === 0) { put(K.scv + id.slice(4), on); applyAll(); }
      else if (id === 'dkgrid') { try { localStorage.setItem('wkDeckGridV1', on ? 'on' : 'off'); } catch (er) {} try { window.dispatchEvent(new Event('wk-settings')); } catch (er) {} }
      else if (id === 'tfx') { if (window.__wikiTextFxSet) window.__wikiTextFxSet(on); }
      else if (id === 'gyro' && window.__wikiGyro) { window.__wikiGyro.set(on).then(sync, sync); setTimeout(sync, 1500); }
      sync();
    });
  }
  function setSw(id, on, disabled, sub) {
    var r = ov.querySelector('[data-set="' + id + '"]'); if (!r) return;
    r.querySelector('.wk-gyro-sw').setAttribute('aria-checked', on ? 'true' : 'false');
    r.classList.toggle('is-disabled', !!disabled);
    if (sub != null) r.querySelector('small').textContent = sub;
  }
  function sync() {
    if (!ov) return;
    var cardOn = get(K.card), tfxOn = window.__wikiTextFxOn ? window.__wikiTextFxOn() : true;
    if (isPhone()) setSw('mobileStill', mobileStill());
    setSw('card', cardOn);
    var scOn = get(K.sc); setSw('sc', scOn); setSw('dkgrid', (function () { try { return localStorage.getItem('wkDeckGridV1') === 'on'; } catch (e) { return false; } })());
    SCV.forEach(function (t) { setSw('scv-' + t[0], vget(t[0])); });

    setSw('tilt', get(K.tilt) && cardOn, !cardOn, !cardOn ? 'Недоступно, пока выключены анимации карточек.' : null);
    if (cardOn) ov.querySelector('[data-set="tilt"] small').textContent = 'Карточки и фото наклоняются за курсором, пальцем или телефоном. Выключено — эффекты остаются, но карточка стоит ровно.';
    var g = window.__wikiGyro, gAvail = g && g.available();
    setSw('gyro', !!(gAvail && g.wanted() && cardOn), !gAvail || !cardOn, !gAvail ? 'Работает только на телефоне: карточки наклоняются вслед за ним.' : !cardOn ? 'Недоступно, пока выключены анимации карточек.' : g.status());
    setSw('text', get(K.text) && tfxOn, !tfxOn, !tfxOn ? 'Недоступно, пока выключены эффекты шрифта.' : null);
    if (tfxOn) ov.querySelector('[data-set="text"] small').textContent = 'Перелив, мерцание и блики в заголовках. Выключено — цвет остаётся, но не двигается.';
    setSw('tfx', tfxOn);
    var lcur = window.__wkLang ? window.__wkLang.get() : 'ru';
    ov.querySelectorAll('[data-set-lang]').forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-set-lang') === lcur); });
    var cur = (document.body && document.body.dataset.theme) || '';
    ov.querySelectorAll('[data-set-theme]').forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-set-theme') === cur); });
  }
  function open() { if (!ov) build(); sync(); ov.classList.add('open'); var x = ov.querySelector('.wk-set-x'); if (x) x.focus(); }
  var rstT = 0, rstAt = 0;
  function rstBack(b) { clearTimeout(rstT); b.classList.remove('armed'); b.textContent = 'Обнулить…'; }
  /* Двойное подтверждение: первое нажатие «взводит» кнопку на 5 секунд, второе (не раньше чем через 0,7 с) обнуляет */
  function dkReset(b) {
    if (!b.classList.contains('armed')) {
      b.classList.add('armed'); b.textContent = 'Точно? Нажми ещё раз'; rstAt = Date.now();
      clearTimeout(rstT); rstT = setTimeout(function () { rstBack(b); }, 5000); return;
    }
    if (Date.now() - rstAt < 700) return;
    rstBack(b);
    var ok = false; try { ok = !!(window.__wkDeckReset && window.__wkDeckReset()); } catch (er) {}
    b.textContent = ok ? '✓ Готово' : 'Колода не загружена';
    setTimeout(function () { if (!b.classList.contains('armed')) b.textContent = 'Обнулить…'; }, 2500);
  }
  function close() { if (ov) { ov.classList.remove('open'); var rb = ov.querySelector('[data-dk-reset]'); if (rb) rstBack(rb); } }
  window.__wikiOpenSettings = open;
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && ov && ov.classList.contains('open')) close(); });
  // Шестерёнка в Каюте открывает настройки (старое окно темы больше не нужно — тема внутри настроек).
  function wireGear() {
    document.querySelectorAll('.wiki-theme-pop').forEach(function (p) { p.remove(); });
    document.querySelectorAll('.wiki-theme-gear').forEach(function (g) {
      if (g.__wkSet) return;
      var n = g.cloneNode(true); n.__wkSet = 1; n.title = 'Настройки'; n.setAttribute('aria-label', 'Настройки'); n.removeAttribute('aria-expanded');
      n.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); open(); });
      g.parentNode.replaceChild(n, g);
    });
  }
  var wt = 0;
  new MutationObserver(function () { if (!wt) wt = requestAnimationFrame(function () { wt = 0; if (document.querySelector('.wiki-theme-gear:not([title="Настройки"]), .wiki-theme-pop')) wireGear(); }); }).observe(document.body, { childList: true, subtree: true });
  wireGear();
})();
