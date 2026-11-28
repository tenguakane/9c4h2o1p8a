/* wk-static-js v1116: wk-avatars-js */

(function () {
  'use strict'; var esc = __wkU.esc;
  var KEY = 'onePieceWikiMedalArtV1', STORAGE_KEY = 'onePieceWikiLocalContentV1';
  function readMap() { try { var v = JSON.parse(localStorage.getItem(KEY) || '{}'); return v && typeof v === 'object' ? v : {}; } catch (e) { return {}; } }
  function writeMap(map) {
    /* v606: _rmC здесь не объявлена — присваивание падало (strict) и сохранение картинки не срабатывало */
    try { localStorage.setItem(KEY, JSON.stringify(map)); } catch (e) {}
    try { var raw = localStorage.getItem(STORAGE_KEY); if (raw) { var d = JSON.parse(raw); d.medalArt = map; d.updatedAt = new Date().toISOString(); localStorage.setItem(STORAGE_KEY, JSON.stringify(d)); } } catch (e) {}
  }
  function accounts() { return (window.__wikiAccounts || ((window.WIKI_CLOUD_CONFIG || {}).accounts) || []).filter(function (a) { return a && a.login; }); }
  function urlOf(login) { var u = String(readMap()['avatar:' + login] || '').trim(); return /^(https?:|data:image\/)/i.test(u) ? u : ''; }
  window.__wkAvatar = urlOf;
  
  var rgbCache = {};
  function rgbOf(c) { if (rgbCache[c]) return rgbCache[c]; var d = document.createElement('i'); d.style.color = c; document.body.appendChild(d); var v = getComputedStyle(d).color; d.remove(); return (rgbCache[c] = v); }
  function apply() {
    var accs = accounts(); if (!accs.length) return;
    var by = {}; accs.forEach(function (a) { if (a.color) by[rgbOf(a.color)] = a; });
    document.querySelectorAll('.wk-ava:not([data-wk-av])').forEach(function (el) {
      var bg = getComputedStyle(el).backgroundColor, a = by[bg];
      if (!a) { var m = (el.getAttribute('style') || '').match(/(?:--c|background(?:-color)?)\s*:\s*([^;]+)/); if (m) a = by[rgbOf(m[1].trim())]; }
      if (!a) return;
      var u = urlOf(a.login); el.setAttribute('data-wk-av', u ? a.login : '');
      if (!u) return;
      el.style.setProperty('--wk-av-c', a.color);
      var im = new Image(); im.onload = function () { el.style.setProperty('background-image', 'url("' + u.replace(/"/g, '%22') + '")', 'important'); }; im.onerror = function () { el.setAttribute('data-wk-av', ''); }; im.src = u;
    });
  }
  function reset() { document.querySelectorAll('.wk-ava[data-wk-av]').forEach(function (el) { el.removeAttribute('data-wk-av'); el.style.removeProperty('background-image'); }); apply(); }
  var pend = 0; function soon() { if (!pend) pend = setTimeout(function () { pend = 0; try { apply(); } catch (e) {} }, 120); }
  new MutationObserver(soon).observe(document.documentElement, { childList: true, subtree: true });
  setInterval(apply, 2500); setTimeout(apply, 800);

  var ov = null;
  function close() { if (ov) { ov.remove(); ov = null; } }
  function open() {
    close(); var accs = accounts();
    ov = document.createElement('div'); ov.className = 'wk-avs-ov';
    ov.innerHTML = '<div class="wk-avs-box" role="dialog" aria-label="Аватарки участников"><h3>👤 Аватарки участников</h3><p>Вставь ссылку на фото для каждого участника. Аватарка появится у всех — в входе, истории правок и статистике. Пустое поле — буква на цветном фоне.</p>' +
      accs.map(function (a) { var u = urlOf(a.login); return '<div class="wk-avs-row" data-l="' + esc(a.login) + '"><span class="wk-avs-pic" style="background-color:' + esc(a.color || '#64748b') + ';' + (u ? 'background-image:url(&quot;' + esc(u) + '&quot;);color:transparent' : '') + '">' + esc((a.name || '?')[0]) + '</span><span class="wk-avs-name" style="color:' + esc(a.color || '#fff') + '">' + esc(a.name || a.login) + '</span><input type="url" inputmode="url" placeholder="https://…" value="' + esc(u) + '" aria-label="Ссылка на фото: ' + esc(a.name || a.login) + '"><small></small></div>'; }).join('') +
      '<div class="wk-avs-act"><button type="button" class="wk-avs-done">Готово</button></div></div>';
    document.body.appendChild(ov);
    ov.addEventListener('click', function (e) { if (e.target === ov || e.target.closest('.wk-avs-done')) close(); });
    ov.querySelectorAll('.wk-avs-row').forEach(function (row) {
      var inp = row.querySelector('input'), pic = row.querySelector('.wk-avs-pic'), msg = row.querySelector('small'), t = 0, login = row.getAttribute('data-l');
      inp.addEventListener('input', function () {
        clearTimeout(t); t = setTimeout(function () {
          var v = inp.value.trim(), m = readMap();
          if (!v) { delete m['avatar:' + login]; writeMap(m); pic.style.backgroundImage = ''; pic.style.color = ''; msg.className = ''; msg.textContent = 'Убрано'; reset(); return; }
          if (!/^(https?:\/\/|data:image\/)/i.test(v)) { msg.className = 'bad'; msg.textContent = 'Нужна ссылка, начинающаяся с https://'; return; }
          var im = new Image(); im.onload = function () { m = readMap(); m['avatar:' + login] = v; writeMap(m); pic.style.backgroundImage = 'url("' + v.replace(/"/g, '%22') + '")'; pic.style.color = 'transparent'; msg.className = ''; msg.textContent = 'Сохранено'; reset(); };
          im.onerror = function () { msg.className = 'bad'; msg.textContent = 'Картинка по ссылке не открылась'; }; im.src = v;
        }, 450);
      });
    });
  }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && ov) close(); });
  function ensure() {
    var bar = document.querySelector('#wikiEditorOverlay .wiki-editor-actions'); if (!bar || bar.querySelector('#wkAvatarsBtn')) return;
    var b = document.createElement('button'); b.className = 'wiki-editor-btn'; b.id = 'wkAvatarsBtn'; b.type = 'button'; b.textContent = '👤 Аватарки';
    b.addEventListener('click', open);
    var anchor = bar.querySelector('#wikiEditorSettings'); if (anchor) anchor.insertAdjacentElement('afterend', b); else bar.appendChild(b);
  }
  setInterval(ensure, 800);
})();
