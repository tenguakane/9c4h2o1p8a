/* wk-static-js v1118: wiki-img-check-js */

(function () {
  'use strict'; var esc = __wkU.esc;
  var CACHE_KEY = 'onePieceWikiImgCheckV1', OK_KEY = 'onePieceWikiImgOkV1';
  var DAY = 864e5;
  
  function readJ(k) { try { var v = JSON.parse(localStorage.getItem(k) || '{}'); return v && typeof v === 'object' ? v : {}; } catch (e) { return {}; } }
  function writeJ(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function isUrl(u) { return /^https?:\/\//i.test(String(u || '').trim()); }
  // «Это нормальная картинка» — ручная отметка, если проверка ошиблась
  function markedOk(u) { return !!readJ(OK_KEY)[u]; }
  function markOk(u) { var m = readJ(OK_KEY); m[u] = 1; writeJ(OK_KEY, m); var c = readJ(CACHE_KEY); delete c[u]; writeJ(CACHE_KEY, c); }
  function cached(u) { var c = readJ(CACHE_KEY)[u]; if (!c) return null; var ttl = c.s === 'ok' ? 7 * DAY : DAY / 2; return Date.now() - c.t < ttl ? c : null; }
  function store(u, r) { var c = readJ(CACHE_KEY); c[u] = { s: r.s, w: r.w || 0, h: r.h || 0, t: Date.now() }; var keys = Object.keys(c); if (keys.length > 1500) keys.sort(function (a, b) { return c[a].t - c[b].t; }).slice(0, keys.length - 1500).forEach(function (k) { delete c[k]; }); writeJ(CACHE_KEY, c); }

  function load(src, cors, ms) {
    return new Promise(function (res) {
      var im = new Image(), done = false;
      function fin(ok) { if (done) return; done = true; clearTimeout(t); res(ok ? im : null); }
      if (cors) im.crossOrigin = 'anonymous';
      im.referrerPolicy = 'no-referrer-when-downgrade';
      im.onload = function () { fin(im.naturalWidth > 1 && im.naturalHeight > 1); };
      im.onerror = function () { fin(false); };
      var t = setTimeout(function () { fin(false); }, ms || 12000);
      im.src = src;
    });
  }
  // Заглушка «картинка недоступна»: почти без цвета, 2–4 светло-серых тона, большие ровные поля.
  function analyse(im) {
    var cv = document.createElement('canvas'), W = 64, H = Math.max(8, Math.round(64 * im.naturalHeight / im.naturalWidth)); if (H > 128) H = 128;
    cv.width = W; cv.height = H; var ctx = cv.getContext('2d'); ctx.drawImage(im, 0, 0, W, H);
    var d; try { d = ctx.getImageData(0, 0, W, H).data; } catch (e) { return null; }
    var n = 0, sat = 0, lum = 0, lum2 = 0, q = {};
    for (var i = 0; i < d.length; i += 4) {
      if (d[i + 3] < 16) continue;
      var r = d[i], g = d[i + 1], b = d[i + 2], mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (r * .299 + g * .587 + b * .114) / 255;
      n++; sat += (mx - mn) / 255; lum += l; lum2 += l * l;
      var k = (r >> 4) + ',' + (g >> 4) + ',' + (b >> 4); q[k] = (q[k] || 0) + 1;
    }
    if (n < 20) return 'blank';
    sat /= n; lum /= n; var sd = Math.sqrt(Math.max(0, lum2 / n - lum * lum));
    var top = Object.keys(q).map(function (k) { return [k, q[k]]; }).sort(function (a, b) { return b[1] - a[1]; });
    var distinct = top.length, top2 = (top[0][1] + (top[1] ? top[1][1] : 0)) / n;
    var dom = top[0][0].split(',').map(Number), domL = (dom[0] * 16 + 8) / 255;
    if (distinct <= 2 && sd < 0.03) return 'blank';
    if (sat < 0.04 && distinct <= 14 && top2 >= 0.72 && domL >= 0.62 && domL <= 0.955 && sd < 0.1) return 'placeholder';
    return 'ok';
  }
  function proxy(u) { if (/^https?:\/\/(wsrv\.nl|images\.weserv\.nl)\//i.test(u)) return u + (u.indexOf('?') >= 0 ? '&' : '?') + 'w=96&output=png'; return 'https://wsrv.nl/?url=' + encodeURIComponent(u.replace(/^https?:\/\//i, '')) + '&w=96&output=png'; }

  var inflight = {}, queue = [], active = 0, LIMIT = 4;
  function run() {
    while (active < LIMIT && queue.length) {
      var job = queue.shift(); active++;
      job().then(function () { active--; run(); }, function () { active--; run(); });
    }
  }
  // Проверка одной ссылки: {s:'ok'|'broken'|'placeholder'|'blank', w, h}
  function check(u, opts) {
    u = String(u || '').trim(); opts = opts || {};
    if (!isUrl(u)) return Promise.resolve({ s: 'none' });
    if (markedOk(u)) return Promise.resolve({ s: 'ok', manual: true });
    var c = !opts.fresh && cached(u); if (c) return Promise.resolve(c);
    if (inflight[u]) return inflight[u];
    var p = new Promise(function (resolve) {
      queue.push(function () {
        return load(u, false, opts.timeout).then(function (im) {
          if (!im) return { s: 'broken' };
          var r = { s: 'ok', w: im.naturalWidth, h: im.naturalHeight };
          if (opts.quick) return r;
          // Пиксели можно прочитать только через прокси с CORS (wsrv.nl уже используется на сайте)
          return load(proxy(u), true, 8000).then(function (pim) {
            if (pim) { var a = analyse(pim); if (a === 'placeholder' || a === 'blank') r.s = a; }
            return r;
          });
        }).then(function (r) { if (!opts.quick || r.s !== 'ok') store(u, r); resolve(r); delete inflight[u]; });
      });
      run();
    });
    inflight[u] = p; return p;
  }
  window.__wikiImgCheck = check;
  window.__wikiImgMarkOk = markOk;
  window.__wikiImgBad = function (r) { return r && (r.s === 'broken' || r.s === 'placeholder' || r.s === 'blank'); };
  function text(r) {
    if (r.s === 'ok') return ['ok', '✓ Картинка открывается' + (r.w ? ' · ' + r.w + '×' + r.h : '') + (r.manual ? ' (отмечено вручную)' : '')];
    if (r.s === 'broken') return ['bad', '✗ Не загружается: ссылка битая или сайт запрещает показывать картинку'];
    if (r.s === 'placeholder') return ['warn', '⚠ Похоже на заглушку «картинка недоступна» вместо самой картинки'];
    if (r.s === 'blank') return ['warn', '⚠ Картинка пустая (один цвет)'];
    return ['', ''];
  }

  /* ---------- Поля картинок в редакторе ---------- */
  var FIELDS = ['person_link', 'person2_link', 'ts_ship_link', 'ts_flag_link', 'fruit_link', 'fruit2_link', 'ship_link', 'ship2_link', 'flag_link', 'image', 'reward_image'];
  function badge(field, input) {
    var b = field.querySelector(':scope > .wk-ic');
    if (!b) { b = document.createElement('div'); b.className = 'wk-ic'; field.appendChild(b); }
    var u = String(input.value || '').trim();
    if (!u) { b.className = 'wk-ic'; b.innerHTML = ''; return; }
    if (!isUrl(u)) { b.className = 'wk-ic warn'; b.innerHTML = '<span class="b">⚠ Это не ссылка — нужна ссылка, которая начинается с https://</span>'; return; }
    b.className = 'wk-ic'; b.innerHTML = '<span class="b">⏳ Проверяю картинку…</span>';
    var my = b.__seq = (b.__seq || 0) + 1;
    check(u, { fresh: !!b.__fresh }).then(function (r) {
      if (b.__seq !== my) return; b.__fresh = false;
      var t = text(r); b.className = 'wk-ic ' + t[0];
      b.innerHTML = '<span class="b">' + esc(t[1]) + '</span>'
        + (window.__wikiImgBad(r) ? '<button type="button" data-ic-ok title="Если на самом деле картинка нормальная">Это нормальная картинка</button><small>Замени ссылку — например, найди картинку на другом сайте.</small>' : '')
        + '<button type="button" data-ic-re>↻ Проверить ещё раз</button>';
    });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.wk-ic button'); if (!b) return;
    var field = b.closest('[data-editor-field]'), inp = field && field.querySelector('input[data-field]'); if (!inp) return;
    e.preventDefault();
    if (b.hasAttribute('data-ic-ok')) markOk(String(inp.value).trim());
    if (b.hasAttribute('data-ic-re')) { var c = readJ(CACHE_KEY); delete c[String(inp.value).trim()]; writeJ(CACHE_KEY, c); b.closest('.wk-ic').__fresh = true; }
    badge(field, inp);
  });
  var timers = new WeakMap();
  document.addEventListener('input', function (e) {
    var t = e.target; if (!t || !t.matches || !t.matches('#wikiEditorForm input[data-field]')) return;
    if (FIELDS.indexOf(t.getAttribute('data-field')) < 0) return;
    var f = t.closest('[data-editor-field]'); if (!f) return;
    clearTimeout(timers.get(t)); timers.set(t, setTimeout(function () { badge(f, t); }, 700));
  }, true);
  function scanEditor() {
    document.querySelectorAll('#wikiEditorForm [data-editor-field]').forEach(function (f) {
      var k = f.getAttribute('data-editor-field'); if (FIELDS.indexOf(k) < 0) return;
      var inp = f.querySelector('input[data-field="' + k + '"]'); if (!inp || f.__icFor === inp) return;
      f.__icFor = inp; badge(f, inp);
    });
  }

  /* ---------- Проверка всех картинок вики ---------- */
  var TYPES = [['character', 'characters', 'Персонаж'], ['story', 'storyArcs', 'Арка'], ['fruit', 'fruits', 'Плод'], ['reward', 'rewards', 'Награда'], ['useful', 'usefulArticles', 'Статья']];
  var FIELD_NAMES = { person_link: 'фото', person2_link: 'фото после таймскипа', ts_ship_link: 'корабль после таймскипа', ts_flag_link: 'флаг после таймскипа', fruit_link: 'плод', fruit2_link: 'второй плод', ship_link: 'корабль', ship2_link: 'второй корабль', flag_link: 'флаг', image: 'картинка', reward_image: 'плакат награды' };
  function arr(name) { try { var v = eval(name); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
  function allImages() {
    var out = [];
    TYPES.forEach(function (t) {
      arr(t[1]).forEach(function (r) {
        var raw = (r && r.__wikiRaw) || r || {};
        FIELDS.forEach(function (k) { var u = String(raw[k] || '').trim(); if (isUrl(u)) out.push({ type: t[0], tn: t[2], id: raw.id, name: raw.name || (t[0] === 'reward' ? 'Награда: ' + nameOf(raw.character_id) : raw.id), field: k, url: u }); });
      });
    });
    return out;
  }
  function nameOf(id) { var c = arr('characters').find(function (x) { return x.id === id; }); return c ? c.name : id; }
  var scanState = null;
  function openPanel(wrap) {
    var old = document.querySelector('.wk-icp'); if (old) { old.remove(); return; }
    var pop = document.createElement('div'); pop.className = 'wk-icp';
    var r = wrap.getBoundingClientRect();
    pop.style.top = Math.round(r.bottom + 8) + 'px'; pop.style.right = Math.max(8, Math.round(window.innerWidth - r.right)) + 'px';
    (document.getElementById('wikiEditorOverlay') || document.body).appendChild(pop);
    pop.addEventListener('click', function (e) { e.stopPropagation(); });
    draw(pop);
  }
  function draw(pop) {
    var list = allImages(), st = scanState;
    var bad = st ? st.bad : [];
    pop.innerHTML = '<h3>🖼 Проверка картинок</h3><p>Ищет битые ссылки и заглушки «картинка недоступна» во всех статьях: фото, корабли, флаги, плоды, плакаты. Всего ссылок: ' + list.length + '. Результаты запоминаются на неделю.</p>'
      + (st && st.running ? '<div class="wk-icp-bar"><i style="width:' + Math.round(st.done / st.total * 100) + '%"></i></div><p>Проверено ' + st.done + ' из ' + st.total + '…</p>' : '')
      + '<div style="display:flex;gap:8px;flex-wrap:wrap">' + (st && st.running ? '' : '<button type="button" class="act" data-icp-run>' + (st ? '↻ Проверить заново' : '▶ Проверить все картинки') + '</button>') + '</div>'
      + (st && !st.running ? '<div class="wk-icp-sum"><span style="color:#86efac">✓ в порядке: ' + st.ok + '</span><span style="color:#fca5a5">✗ не загружаются: ' + bad.filter(function (b) { return b.r.s === 'broken'; }).length + '</span><span style="color:#fcd34d">⚠ заглушки: ' + bad.filter(function (b) { return b.r.s !== 'broken'; }).length + '</span></div>' : '')
      + (bad.length ? '<div class="wk-icp-list">' + bad.map(function (b, i) {
        return '<button type="button" class="wk-icp-row" data-i="' + i + '"><img alt="" src="' + esc(b.url) + '" onerror="var i=document.createElement(\'i\');i.className=\'x\';this.replaceWith(i)"><span>' + esc(b.name) + '<small>' + esc(b.tn) + ' · ' + esc(FIELD_NAMES[b.field] || b.field) + ' · ' + esc(b.url) + '</small></span><em class="' + (b.r.s === 'broken' ? 'bad' : 'warn') + '">' + (b.r.s === 'broken' ? 'не грузится' : b.r.s === 'blank' ? 'пустая' : 'заглушка') + '</em></button>';
      }).join('') + '</div>' : (st && !st.running ? '<p style="color:#86efac">Все картинки на месте 🎉</p>' : ''));
    var rb = pop.querySelector('[data-icp-run]'); if (rb) rb.addEventListener('click', function () { scanAll(pop, true); });
    pop.querySelectorAll('.wk-icp-row').forEach(function (row) {
      row.addEventListener('click', function () { var b = bad[Number(row.getAttribute('data-i'))]; pop.remove(); if (window.__wikiEditRecord) window.__wikiEditRecord(b.type, b.id); });
    });
  }
  function scanAll(pop, fresh) {
    var list = allImages(); var urls = {}; list.forEach(function (x) { (urls[x.url] = urls[x.url] || []).push(x); });
    var keys = Object.keys(urls);
    scanState = { running: true, total: keys.length, done: 0, ok: 0, bad: [] };
    if (fresh) { var c = readJ(CACHE_KEY); keys.forEach(function (k) { delete c[k]; }); writeJ(CACHE_KEY, c); }
    draw(pop);
    var last = 0;
    Promise.all(keys.map(function (u) {
      return check(u).then(function (r) {
        scanState.done++;
        if (window.__wikiImgBad(r)) urls[u].forEach(function (x) { scanState.bad.push({ type: x.type, tn: x.tn, id: x.id, name: x.name, field: x.field, url: u, r: r }); }); else scanState.ok += urls[u].length;
        if (pop.isConnected && Date.now() - last > 250) { last = Date.now(); draw(pop); }
      });
    })).then(function () { scanState.running = false; scanState.bad.sort(function (a, b) { return (a.r.s === 'broken' ? 0 : 1) - (b.r.s === 'broken' ? 0 : 1) || String(a.name).localeCompare(String(b.name), 'ru'); }); if (pop.isConnected) draw(pop); });
  }
  function mountBtn() {
    var acts = document.querySelector('#wikiEditorOverlay .wiki-editor-actions'); if (!acts || acts.querySelector('.wk-icp-wrap')) return;
    var wrap = document.createElement('span'); wrap.className = 'wk-icp-wrap';
    var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'wiki-editor-btn'; btn.textContent = '🖼 Битые картинки'; btn.title = 'Проверить все картинки вики';
    btn.addEventListener('click', function (e) { e.stopPropagation(); openPanel(wrap); });
    wrap.appendChild(btn);
    var ref = acts.querySelector('.wk-tf-btn-wrap') || acts.querySelector('#wikiEditorClose');
    acts.insertBefore(wrap, ref || null);
  }
  document.addEventListener('click', function (e) { var p = document.querySelector('.wk-icp'); if (p && !p.contains(e.target) && !(e.target.closest && e.target.closest('.wk-icp-wrap'))) p.remove(); });
  window.__wkEditorActive1118(function(){scanEditor();mountBtn();}, false);
})();
