/* wk-static-js v1116: wk-v19-js */

/* v19: «Топы» — копирование топ-10 картинкой */
(function () {
  'use strict';
  var W = 760, PAD = 32, ROW = 88, PH = 68, SC = 2;
  function toast(t) { var n = document.createElement('div'); n.className = 'wk-top-toast'; n.setAttribute('role', 'status'); n.textContent = t; document.body.appendChild(n); setTimeout(function () { n.remove(); }, 4200); }
  function css(v, d) { try { return getComputedStyle(document.documentElement).getPropertyValue(v).trim() || d; } catch (e) { return d; } }
  // Сначала прямая загрузка; если сайт-источник не отдаёт картинку чужим страницам — через публичный прокси wsrv.nl (он добавляет CORS).
  function tryLoad(url) {
    return new Promise(function (res) {
      var im = new Image(); im.crossOrigin = 'anonymous'; im.decoding = 'async';
      var done = false, t = setTimeout(function () { if (!done) { done = true; res(null); } }, 9000);
      im.onload = function () { if (!done) { done = true; clearTimeout(t); res(im); } };
      im.onerror = function () { if (!done) { done = true; clearTimeout(t); res(null); } };
      im.src = url;
    });
  }
  // Цепочка: прямая загрузка → wsrv.nl → images.weserv.nl → corsproxy.io → allorigins. Кадрируем сами, прокси отдаёт целое фото.
  var PROXIES = [
    function (u) { return { url: 'https://wsrv.nl/?url=' + encodeURIComponent(u) + '&w=400&output=jpg&q=88' }; },
    function (u) { return { url: 'https://images.weserv.nl/?url=' + encodeURIComponent(u) + '&w=400&output=jpg&q=88' }; },
    function (u) { return { url: 'https://corsproxy.io/?url=' + encodeURIComponent(u), blob: true }; },
    function (u) { return { url: 'https://api.allorigins.win/raw?url=' + encodeURIComponent(u), blob: true }; }
  ];
  async function viaBlob(url) {
    var ctl = new AbortController(), t = setTimeout(function () { ctl.abort(); }, 12000);
    try {
      var r = await fetch(url, { signal: ctl.signal }); if (!r.ok) throw new Error('HTTP ' + r.status);
      var bl = await r.blob(); if (!/^image\//.test(bl.type)) throw new Error('не картинка: ' + bl.type);
      var obj = URL.createObjectURL(bl), im = await tryLoad(obj); setTimeout(function () { URL.revokeObjectURL(obj); }, 4000); return im;
    } catch (e) { return null; } finally { clearTimeout(t); }
  }
  async function loadImg(src, pos) {
    if (!src) return null;
    if (/^data:/i.test(src)) return tryLoad(src);
    var im = await tryLoad(src); if (im) return im;
    for (var i = 0; i < PROXIES.length; i++) {
      var p = PROXIES[i](src);
      im = p.blob ? await viaBlob(p.url) : await tryLoad(p.url);
      if (im) { im.__wkVia = i; return im; }
    }
    console.warn('v19: фото не загрузилось ни напрямую, ни через прокси:', src);
    return null;
  }
  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function fit(c, text, max) { text = String(text || ''); if (c.measureText(text).width <= max) return text; while (text.length > 1 && c.measureText(text + '…').width > max) text = text.slice(0, -1); return text + '…'; }
  function readCol(col) {
    var who = (col.querySelector('h3') || {}).textContent || '';
    var h3 = col.querySelector('h3'); var name = h3 && h3.querySelector('i') ? (h3.childNodes[1] ? h3.childNodes[1].textContent : '').trim() : who.trim();
    if (!name && h3) name = Array.prototype.filter.call(h3.childNodes, function (n) { return n.nodeType === 3; }).map(function (n) { return n.textContent; }).join('').trim();
    var rows = Array.prototype.map.call(col.querySelectorAll('.wk-top-row'), function (r) {
      var b = r.querySelector('.wk-top-name b'), s = r.querySelector('.wk-top-name small'), th = r.querySelector('.wk-top-thumb');
      var nm = b ? Array.prototype.filter.call(b.childNodes, function (n) { return n.nodeType === 3; }).map(function (n) { return n.textContent; }).join('').trim() : '';
      var empty = !!r.querySelector('.wk-top-pick.is-empty');
      return { rank: r.getAttribute('data-rank'), name: nm, sub: s ? s.textContent.trim() : '', img: th ? (th.getAttribute('data-src') || '') : '', pos: th ? (th.getAttribute('data-pos') || '50% 30%') : '50% 30%', empty: empty, locked: r.classList.contains('is-locked') };
    });
    return { name: name, color: getComputedStyle(col).getPropertyValue('--who').trim() || '#d8b45a', rows: rows };
  }
  function drawCover(c, im, x, y, w, h, pos) {
    var p = String(pos || '50% 30%').split(/\s+/), px = parseFloat(p[0]) / 100, py = parseFloat(p[1] != null ? p[1] : '30') / 100;
    if (!isFinite(px)) px = .5; if (!isFinite(py)) py = .3;
    var s = Math.max(w / im.naturalWidth, h / im.naturalHeight), dw = im.naturalWidth * s, dh = im.naturalHeight * s;
    c.drawImage(im, x - (dw - w) * px, y - (dh - h) * py, dw, dh);
  }
  async function render(data, title) {
    var rows = data.rows, H = PAD + 78 + rows.length * ROW + 52;
    var cv = document.createElement('canvas'); cv.width = W * SC; cv.height = H * SC; var c = cv.getContext('2d'); c.scale(SC, SC);
    var imgs = await Promise.all(rows.map(function (r) { return r.empty || r.locked ? null : loadImg(r.img, r.pos); }));
    var fail = rows.filter(function (r, i) { return r.img && !r.empty && !r.locked && !imgs[i]; }).length;
    var FF = 'system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif';
    var bg = c.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#0f1622'); bg.addColorStop(1, '#070a10');
    c.fillStyle = bg; c.fillRect(0, 0, W, H);
    c.fillStyle = data.color; c.fillRect(0, 0, W, 4);
    // шапка
    c.beginPath(); c.arc(PAD + 22, PAD + 24, 22, 0, 7); c.fillStyle = data.color; c.fill();
    c.fillStyle = '#0b1120'; c.font = '800 22px ' + FF; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText((data.name || '?')[0].toUpperCase(), PAD + 22, PAD + 25);
    c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillStyle = '#f4efe2'; c.font = '600 26px ' + FF; c.fillText(fit(c, title, W - PAD * 2 - 64), PAD + 56, PAD + 22);
    c.fillStyle = '#8f9bad'; c.font = '500 14px ' + FF; c.fillText('Топ участника: ' + data.name, PAD + 56, PAD + 44);
    var y = PAD + 78;
    rows.forEach(function (r, i) {
      var top = y + i * ROW;
      rr(c, PAD, top, W - PAD * 2, ROW - 8, 14); c.fillStyle = 'rgba(255,255,255,.04)'; c.fill();
      var rk = Number(r.rank), mc = rk === 1 ? '#e9b949' : rk === 2 ? '#c9d1dc' : rk === 3 ? '#c9814f' : 'rgba(255,255,255,.08)';
      rr(c, PAD + 12, top + (ROW - 8) / 2 - 17, 34, 34, 10); c.fillStyle = mc; c.fill();
      c.fillStyle = rk <= 3 ? '#171007' : '#cfd6e0'; c.font = '800 16px ' + FF; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(rk), PAD + 29, top + (ROW - 8) / 2 + 1);
      var px = PAD + 60, py = top + (ROW - 8 - PH) / 2;
      c.save(); rr(c, px, py, PH, PH, 12); c.clip();
      c.fillStyle = r.locked ? '#1b2431' : '#1a2230'; c.fillRect(px, py, PH, PH);
      if (imgs[i]) drawCover(c, imgs[i], px, py, PH, PH, r.pos);
      else { c.fillStyle = '#5f6b7d'; c.font = '700 26px ' + FF; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(r.locked ? '?' : (r.empty ? '' : (r.name || '?')[0]), px + PH / 2, py + PH / 2 + 1); }
      c.restore();
      c.textAlign = 'left'; c.textBaseline = 'alphabetic';
      var tx = px + PH + 16, mw = W - PAD - 16 - tx;
      c.fillStyle = r.empty ? '#5f6b7d' : (r.locked ? '#8f9bad' : '#f4efe2'); c.font = '600 20px ' + FF;
      c.fillText(fit(c, r.empty ? 'Место свободно' : (r.locked ? 'Пока скрыто' : r.name), mw), tx, top + (ROW - 8) / 2 - (r.sub && !r.empty ? 2 : -7));
      if (r.sub && !r.empty) { c.fillStyle = '#8f9bad'; c.font = '500 14px ' + FF; c.fillText(fit(c, r.sub, mw), tx, top + (ROW - 8) / 2 + 20); }
    });
    c.fillStyle = '#5f6b7d'; c.font = '500 13px ' + FF; c.textAlign = 'left'; c.fillText('One Piece Wiki', PAD, H - 22);
    c.textAlign = 'right'; c.fillText(new Date().toLocaleDateString('ru-RU'), W - PAD, H - 22);
    var blob = await new Promise(function (res) { try { cv.toBlob(res, 'image/png'); } catch (e) { res(null); } });
    return { blob: blob, fail: fail };
  }
  function download(blob, name) { var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000); }
  async function copy(col, btn) {
    var data = readCol(col);
    var cat = document.querySelector('[data-top-cat].active'), title = cat ? Array.prototype.filter.call(cat.childNodes, function (n) { return n.nodeType === 3; }).map(function (n) { return n.textContent; }).join('').trim() : 'Топ';
    var sm = cat && cat.querySelector('small');
    var top = (sm ? sm.textContent.trim() : ('топ-' + data.rows.length)); top = top.charAt(0).toUpperCase() + top.slice(1);
    var full = top + ' — ' + title.replace(/^[^\p{L}\p{N}]+/u, '');
    btn.disabled = true;
    try {
      var out = await render(data, full);
      if (!out.blob) { toast('Не получилось собрать картинку.'); return; }
      var note = out.fail ? ' ' + out.fail + ' ' + (out.fail === 1 ? 'фото не загрузилось' : 'фото не загрузились') + ' даже через прокси — там буква вместо фото.' : '';
      var ok = false;
      try { if (navigator.clipboard && window.ClipboardItem) { await navigator.clipboard.write([new ClipboardItem({ 'image/png': out.blob })]); ok = true; } } catch (e) {}
      if (ok) toast('Картинка скопирована — вставь её в чат.' + note);
      else { download(out.blob, 'top-' + (data.name || 'wiki') + '.png'); toast('Буфер обмена недоступен — картинка сохранена файлом.' + note); }
    } catch (e) { console.warn('v19', e); toast('Не получилось собрать картинку.'); }
    finally { btn.disabled = false; }
  }
  var ICON = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V6.5A2.5 2.5 0 0 0 13.5 4h-7A2.5 2.5 0 0 0 4 6.5v7A2.5 2.5 0 0 0 6.5 16H8"/></svg>';
  function mount() {
    document.querySelectorAll('.wk-tops-col').forEach(function (col) {
      var h = col.querySelector('h3'); if (!h || h.querySelector('.wk-top-copy')) return;
      var b = document.createElement('button'); b.type = 'button'; b.className = 'wk-top-copy'; b.title = 'Скопировать этот топ-10 картинкой'; b.setAttribute('aria-label', 'Скопировать этот топ картинкой'); b.innerHTML = ICON + '<span>Копировать</span>';
      b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); copy(col, b); });
      h.appendChild(b);
    });
  }
  var pend = 0; new MutationObserver(function () { if (pend) return; pend = requestAnimationFrame(function () { pend = 0; try { mount(); } catch (e) {} }); }).observe(document.body, { childList: true, subtree: true });
  mount();
})();

