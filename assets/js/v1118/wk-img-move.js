/* wk-static-js v1118: wk-img-move */

/* Перенос картинок статей с чужих сайтов (Pinterest, ImgBB и др.) на свой Cloudinary.
   Cloudinary сам скачивает картинку по старой ссылке; в статьях ссылка заменяется на новую.
   Нужен «unsigned upload preset» в настройках Cloudinary — его имя вводится в окне. */
(function () {
  'use strict';
  var U = window.__wkU, KEY = 'onePieceWikiCloudinaryV1', MAPKEY = 'onePieceWikiImgMoveMapV1';
  var TYPES = ['character', 'story', 'reward', 'fruit', 'useful'];
  var FIELD = /link|image|gallery|photo|poster|card_back|strip/i, SKIP_FIELD = { person_link_fallbacks: 1 };
  var SKIP_HOST = /(^|\.)(res\.cloudinary\.com|wsrv\.nl|weserv\.nl)$/i;
  var URL_RE = /https?:\/\/[^\s"'<>\\|]+/g;
  var running = false, stop = false;

  function readJSON(k) { try { var v = JSON.parse(localStorage.getItem(k) || '{}'); return v && typeof v === 'object' ? v : {}; } catch (e) { return {}; } }
  function host(u) { try { return new URL(u).hostname; } catch (e) { return ''; } }
  function clean(u) { return u.replace(/[),.;\]]+$/, ''); }
  function snapshot() { try { var s = window.__wikiTakeSnapshot ? window.__wikiTakeSnapshot() : null; return s && s.collections ? s : null; } catch (e) { return null; } }
  function eachField(s, fn) {
    TYPES.forEach(function (t) {
      (s.collections[t] || []).forEach(function (r) {
        Object.keys(r).forEach(function (k) {
          if (SKIP_FIELD[k] || k.indexOf('__') === 0 || !FIELD.test(k)) return;
          var v = r[k]; if (v == null || v === '') return;
          var isStr = typeof v === 'string', str = isStr ? v : (typeof v === 'object' ? JSON.stringify(v) : '');
          if (str.indexOf('http') < 0) return;
          fn(t, r, k, str, isStr);
        });
      });
    });
  }
  function scan() {
    var s = snapshot(), out = { urls: [], hosts: {}, cloud: '' }, seen = {}; if (!s) return out;
    eachField(s, function (t, r, k, str) {
      (str.match(URL_RE) || []).forEach(function (u) {
        u = clean(u); var h = host(u); if (!h) return;
        if (/(^|\.)res\.cloudinary\.com$/i.test(h)) { var m = u.match(/res\.cloudinary\.com\/([^\/]+)\//); if (m && !out.cloud) out.cloud = m[1]; return; }
        if (SKIP_HOST.test(h) || seen[u]) return;
        seen[u] = 1; out.urls.push(u); out.hosts[h] = (out.hosts[h] || 0) + 1;
      });
    });
    return out;
  }
  function upload(u, c) {
    var fd = new FormData(); fd.append('file', u); fd.append('upload_preset', c.preset); if (c.folder) fd.append('folder', c.folder);
    return fetch('https://api.cloudinary.com/v1_1/' + encodeURIComponent(c.cloud) + '/image/upload', { method: 'POST', body: fd }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) {
        if (!r.ok || !j || !j.secure_url) throw new Error((j && j.error && j.error.message) || ('HTTP ' + r.status));
        return String(j.secure_url).replace('/image/upload/', '/image/upload/f_auto,q_auto/');
      });
    });
  }
  /* заменить в статьях старые ссылки на новые и сохранить одной пачкой */
  function applyMap(map) {
    var s = snapshot(), ops = []; if (!s || typeof window.__wikiBulkSave !== 'function') return 0;
    var byRec = {};
    eachField(s, function (t, r, k, str, isStr) {
      var out = str.replace(URL_RE, function (u) { var c = clean(u); return map[c] ? map[c] + u.slice(c.length) : u; });
      if (out === str) return;
      var val; try { val = isStr ? out : JSON.parse(out); } catch (e) { return; }
      var key = t + '\u0001' + r.id, op = byRec[key]; if (!op) { op = byRec[key] = { type: t, id: r.id, changes: {} }; ops.push(op); }
      op.changes[k] = val;
    });
    if (!ops.length) return 0;
    try { return window.__wikiBulkSave(ops) || 0; } catch (e) { console.warn('wk-img-move', e); return 0; }
  }

  function open() {
    var old = document.querySelector('.wk-imv-bd'); if (old) old.remove();
    var st = scan(), c = readJSON(KEY);
    var bd = document.createElement('div'); bd.className = 'wk-imv-bd';
    var hosts = Object.keys(st.hosts).sort(function (a, b) { return st.hosts[b] - st.hosts[a]; }).slice(0, 6).map(function (h) { return U.esc(h) + ' — ' + st.hosts[h]; }).join(', ');
    bd.innerHTML = '<div class="wk-imv" role="dialog" aria-label="Перенос картинок">' +
      '<h3>☁ Перенос картинок на Cloudinary</h3>' +
      '<p>Картинок на чужих сайтах: <b data-imv="n">' + st.urls.length + '</b>' + (hosts ? ' (' + hosts + ')' : '') + '. Cloudinary скачает каждую по старой ссылке, а в статьях ссылка сменится на новую.</p>' +
      '<p>Нужен пресет без подписи: в Cloudinary открой Settings → Upload → Upload presets → Add upload preset и выбери Signing mode: Unsigned. Имя пресета впиши ниже.</p>' +
      '<label for="wkImvCloud">Cloud name</label><input id="wkImvCloud" autocomplete="off" value="' + U.esc(c.cloud || st.cloud || '') + '">' +
      '<label for="wkImvPreset">Upload preset (unsigned)</label><input id="wkImvPreset" autocomplete="off" value="' + U.esc(c.preset || '') + '">' +
      '<label for="wkImvFolder">Папка в Cloudinary</label><input id="wkImvFolder" autocomplete="off" value="' + U.esc(c.folder == null ? 'wiki' : c.folder) + '">' +
      '<div class="wk-imv-bar"><span data-imv="bar"></span></div><div class="wk-imv-log" data-imv="log" aria-live="polite"></div>' +
      '<div class="wk-imv-row"><button type="button" class="go" data-imv="go">Перенести</button><button type="button" data-imv="stop" disabled>Остановить</button><button type="button" data-imv="close">Закрыть</button></div>' +
      '</div>';
    (document.getElementById('wikiEditorOverlay') || document.body).appendChild(bd);
    var $ = function (k) { return bd.querySelector('[data-imv="' + k + '"]'); }, log = $('log'), bar = $('bar'), go = $('go'), sb = $('stop');
    if (!st.urls.length) { go.disabled = true; log.textContent = 'Все картинки уже на своём хостинге 🎉'; }
    bd.addEventListener('click', function (e) {
      if (e.target === bd || e.target === $('close')) { if (running) { stop = true; } bd.remove(); return; }
      if (e.target === sb) { stop = true; sb.disabled = true; return; }
      if (e.target !== go || running) return;
      var cf = { cloud: bd.querySelector('#wkImvCloud').value.trim(), preset: bd.querySelector('#wkImvPreset').value.trim(), folder: bd.querySelector('#wkImvFolder').value.trim() };
      if (!cf.cloud || !cf.preset) { log.innerHTML = '<span class="wk-imv-err">Впиши Cloud name и имя пресета.</span>'; return; }
      U.lsSet(KEY, JSON.stringify(cf));
      run(cf, st.urls, function (done, total, fails, last) {
        bar.style.width = (total ? Math.round(done / total * 100) : 100) + '%';
        log.innerHTML = 'Обработано <b>' + done + '</b> из <b>' + total + '</b>' + (fails.length ? ' · <span class="wk-imv-err">не удалось: ' + fails.length + '</span>' : '') + (last ? '\n' + U.esc(last) : '');
      }, function (res) {
        go.disabled = false; sb.disabled = true;
        var txt = (res.fatal ? '<span class="wk-imv-err">Остановлено: ' + U.esc(res.fatal) + '</span>\n' : '') +
          'Перенесено картинок: <b>' + res.moved + '</b>. Обновлено статей: <b>' + res.saved + '</b>.' +
          (res.fails.length ? '\n<span class="wk-imv-err">Не удалось (' + res.fails.length + '), ссылки оставлены как были:</span>\n' + res.fails.slice(0, 8).map(function (f) { return U.esc(f.u + ' — ' + f.e); }).join('\n') : '');
        log.innerHTML = txt;
        var left = scan().urls.length; var nn = $('n'); if (nn) nn.textContent = String(left);
        st = scan();
      });
      go.disabled = true; sb.disabled = false;
    });
  }
  function run(cf, urls, onStep, onDone) {
    running = true; stop = false;
    var map = readJSON(MAPKEY), queue = urls.filter(function (u) { return !map[u]; }), total = urls.length, done = total - queue.length;
    var fails = [], active = 0, fatal = '', firstErrors = 0, okCount = 0, finished = false;
    function finish() {
      if (finished) return; finished = true; running = false;
      var moved = Object.keys(map).length, saved = moved ? applyMap(map) : 0;
      if (saved || !moved) { try { localStorage.removeItem(MAPKEY); } catch (e) {} } else U.lsSet(MAPKEY, JSON.stringify(map));
      onDone({ moved: moved, saved: saved, fails: fails, fatal: fatal });
    }
    function next() {
      if (finished) return;
      if (stop || fatal || !queue.length) { if (!active) finish(); return; }
      var u = queue.shift(); active++;
      upload(u, cf).then(function (nu) {
        map[u] = nu; okCount++; if (okCount % 10 === 0) U.lsSet(MAPKEY, JSON.stringify(map));
      }, function (e) {
        var msg = String(e && e.message || e); fails.push({ u: u, e: msg });
        /* первые три попытки подряд с ошибкой — скорее всего неверный пресет или имя облака: дальше не идём */
        if (!okCount && ++firstErrors >= 3) fatal = msg;
      }).then(function () { active--; done++; onStep(done, total, fails, u); next(); });
    }
    onStep(done, total, fails, '');
    if (!queue.length) { finish(); return; }
    for (var i = 0; i < 3; i++) next();
  }
  window.__wkImgMove = { open: open, scan: scan, applyMap: applyMap };

  function mount() {
    var acts = document.querySelector('#wikiEditorOverlay .wiki-editor-actions');
    if (!acts || acts.querySelector('.wk-imv-btn') || !U.canEdit()) return;
    var b = document.createElement('button'); b.type = 'button'; b.className = 'wk-imv-btn'; b.title = 'Перенести картинки статей на свой Cloudinary';
    b.textContent = '☁ Картинки';
    var sample = acts.querySelector('button'); if (sample && sample.className) b.className = sample.className.replace(/\bwiki-editor-close\b/g, '') + ' wk-imv-btn';
    b.removeAttribute('id');
    b.addEventListener('click', function (e) { e.stopPropagation(); open(); });
    acts.insertBefore(b, acts.querySelector('#wikiEditorClose') || null);
  }
  window.__wkEditorActive1118(mount, true);
})();
