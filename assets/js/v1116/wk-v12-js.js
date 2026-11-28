/* wk-static-js v1116: wk-v12-js */

/* ===================================================================
   Обновление v12 (02.11.2026 · 72):
   — «Сюжет»: размер карточек S / M / L;
   — «Награды»: сменить фото награды прямо с карточки (иконка при наведении).
   =================================================================== */
(function () {
  'use strict'; var canEdit = __wkU.canEdit; var arr = __wkU.gArr; var esc = __wkU.esc;
  
  
  
  function hidden(r) { try { return window.__wikiIsSpoilerActive ? !!window.__wikiIsSpoilerActive(r, 'reward') : false; } catch (e) { return false; } }
  function toast(t) { var n = document.createElement('div'); n.className = 'wk-qe-toast'; n.setAttribute('role', 'status'); n.textContent = t; document.body.appendChild(n); setTimeout(function () { n.remove(); }, 3200); }

  /* ---------- Сюжет: S / M / L ---------- */
  var SKEY = 'wkStorySizeV1';
  function sSize() { return 'l'; } /* Сюжет: размер всегда крупный */
  function storyControls() {
    var sec = document.getElementById('storySection'), list = document.getElementById('storyList'); if (!sec || !list) return;
    if (list.getAttribute('data-wk-size') !== sSize()) list.setAttribute('data-wk-size', sSize());
    var row = sec.querySelector('.character-view-mode-row'); if (!row) return;
    var box = row.querySelector('.wk-vc-story');
    if (!box) {
      box = document.createElement('div'); box.className = 'wk-vc wk-vc-story'; box.setAttribute('role', 'group'); box.setAttribute('aria-label', 'Размер карточек');
      box.innerHTML = '<span class="wk-vc-seg" role="radiogroup" aria-label="Размер карточек">' + [['s', 'S', 'Компактно'], ['m', 'M', 'Обычно'], ['l', 'L', 'Крупно']].map(function (s) { return '<button type="button" data-ssize="' + s[0] + '" title="' + s[2] + '">' + s[1] + '</button>'; }).join('') + '</span>';
      row.appendChild(box);
    }
    if (!box.__wkBound) { box.__wkBound = true; box.addEventListener('click', function (e) { var b = e.target.closest('[data-ssize]'); if (!b) return; try { localStorage.setItem(SKEY, b.getAttribute('data-ssize')); } catch (er) {} storyControls(); try { if (window.__wkHaptic) window.__wkHaptic(5); } catch (er) {} }); }
    var s = sSize(), grid = /display-grid/.test(list.className);
    box.hidden = true;
    box.querySelectorAll('[data-ssize]').forEach(function (b) { var on = b.getAttribute('data-ssize') === s; b.classList.toggle('active', on); b.setAttribute('aria-pressed', String(on)); });
  }

  /* ---------- Награды: фото с карточки ---------- */
  function rewardFor(card) {
    var cid = card.getAttribute('data-character-id'); if (!cid) return null;
    var img = card.querySelector('img.reward-grid-image, img.reward-card-image'), src = img ? img.getAttribute('src') || '' : '';
    var list = arr('rewards').filter(function (r) { return String(r.character_id) === cid && !hidden(r); });
    if (!list.length) return null;
    var byImg = src && list.find(function (r) { return String(r.reward_image || '').trim() === src; });
    if (byImg) return byImg;
    list.sort(function (a, b) { return (parseInt(b.appearance_chapter, 10) || 0) - (parseInt(a.appearance_chapter, 10) || 0) || (Number(b.reward) || 0) - (Number(a.reward) || 0); });
    return list[0];
  }
  function rewardButtons() {
    var on = canEdit();
    document.querySelectorAll('#rewardsList .reward-grid-card, #rewardsList .reward-item-link').forEach(function (card) {
      var b = card.querySelector(':scope > .wk-rw-ph');
      if (!on) { if (b) b.remove(); return; }
      if (b) return;
      b = document.createElement('button'); b.type = 'button'; b.className = 'wk-rw-ph'; b.title = 'Сменить фото награды'; b.setAttribute('aria-label', 'Сменить фото награды'); b.innerHTML = '🖼';
      b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); openPop(card, b); });
      b.addEventListener('keydown', function (e) { e.stopPropagation(); });
      card.appendChild(b);
    });
  }
  var pop = null;
  function closePop() { if (pop) { pop.remove(); pop = null; } }
  function openPop(card, btn) {
    closePop();
    var r = rewardFor(card); if (!r) { toast('Не нашёл награду для этой карточки.'); return; }
    var cur = String(r.reward_image || '').trim(), name = (card.querySelector('.card-title') || {}).textContent || '';
    pop = document.createElement('div'); pop.className = 'wk-rw-pop'; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', 'Фото награды');
    pop.innerHTML = '<div class="wk-rw-top"><b>Фото награды</b><span>' + esc(name.trim()) + ' · ' + (Number(r.reward) || 0).toLocaleString('ru-RU') + ' ฿</span><button type="button" data-x aria-label="Закрыть">✕</button></div>'
      + '<div class="wk-rw-body"><span class="wk-rw-pv"' + (cur ? ' style="background-image:url(&quot;' + esc(cur) + '&quot;)"' : '') + '></span>'
      + '<div class="wk-rw-f"><input type="url" placeholder="Ссылка на картинку" value="' + esc(/^data:/.test(cur) ? '' : cur) + '">'
      + '<div class="wk-rw-btns"><label class="wk-rw-file">📁 Файл<input type="file" accept="image/*" hidden></label><button type="button" data-save class="wk-rw-save">Сохранить</button></div>'
      + '<small>Можно вставить картинку из буфера (Ctrl+V) прямо сюда.</small></div></div>';
    document.body.appendChild(pop);
    var rc = card.getBoundingClientRect(), pw = Math.min(330, window.innerWidth - 16);
    pop.style.width = pw + 'px';
    pop.style.left = Math.max(8, Math.min(window.innerWidth - pw - 8, rc.left + rc.width / 2 - pw / 2)) + 'px';
    var top = rc.top + 40; if (top + 210 > window.innerHeight) top = Math.max(8, window.innerHeight - 220);
    pop.style.top = top + 'px';
    var inp = pop.querySelector('input[type=url]'), pv = pop.querySelector('.wk-rw-pv'), pending = null;
    function show(u) { pv.style.backgroundImage = u ? 'url("' + u.replace(/"/g, '%22') + '")' : ''; }
    inp.addEventListener('input', function () { pending = String(inp.value || '').trim(); if (window.__wkFixGifUrl && pending) { var f = window.__wkFixGifUrl(pending); if (f && f.url) pending = f.url; } show(pending); });
    function takeFile(f) {
      if (!f || !/^image\//.test(f.type)) return;
      if (/gif$/i.test(f.type) && window.__wkGifFile) { window.__wkGifFile(f, function (d) { pending = d; show(d); inp.value = ''; inp.placeholder = 'Загружен файл'; }); return; }
      shrink(f, function (d) { pending = d; show(d); inp.value = ''; inp.placeholder = 'Загружен файл'; });
    }
    pop.querySelector('input[type=file]').addEventListener('change', function (e) { takeFile(e.target.files && e.target.files[0]); });
    pop.addEventListener('paste', function (e) { var it = [].slice.call((e.clipboardData || {}).items || []).find(function (x) { return /^image\//.test(x.type); }); if (it) { e.preventDefault(); takeFile(it.getAsFile()); } });
    pop.querySelector('[data-x]').addEventListener('click', closePop);
    pop.querySelector('[data-save]').addEventListener('click', function () {
      var u = pending == null ? String(inp.value || '').trim() : pending;
      if (u && !/^(https?:\/\/|data:image\/)/i.test(u)) { toast('Нужна прямая ссылка на картинку (https://…).'); return; }
      var ok = false; try { ok = window.__wikiQuickSave('reward', r.id, { reward_image: u }); } catch (er) { console.warn(er); }
      if (!ok) { toast('Не получилось сохранить.'); return; }
      var im = card.querySelector('img.reward-grid-image, img.reward-card-image'); if (im && u) { im.style.display = ''; im.src = u; }
      try { if (window.__wkHaptic) window.__wkHaptic(10); } catch (er) {}
      toast('Фото награды сохранено.'); closePop();
      setTimeout(function () { try { renderRewardList(); } catch (er) {} }, 80);
    });
    setTimeout(function () { inp.focus(); }, 30);
  }
  document.addEventListener('pointerdown', function (e) { if (pop && !pop.contains(e.target) && !(e.target.closest && e.target.closest('.wk-rw-ph'))) closePop(); }, true);
  document.addEventListener('keydown', function (e) { if (pop && e.key === 'Escape') closePop(); });
  window.addEventListener('scroll', function () { closePop(); }, { passive: true });
  function shrink(file, cb) {
    var rd = new FileReader();
    rd.onload = function () {
      var im = new Image();
      im.onload = function () {
        var k = Math.min(1, 900 / Math.max(im.naturalWidth, im.naturalHeight)), cv = document.createElement('canvas');
        cv.width = Math.round(im.naturalWidth * k); cv.height = Math.round(im.naturalHeight * k);
        cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height);
        var out = cv.toDataURL('image/webp', 0.85); if (out.indexOf('data:image/webp') !== 0) out = cv.toDataURL('image/png');
        if (out.length > 900 * 1024) out = cv.toDataURL('image/jpeg', 0.7);
        cb(out);
      };
      im.src = String(rd.result);
    };
    rd.readAsDataURL(file);
  }

  var pend = 0;
  function run() { pend = 0; try { storyControls(); rewardButtons(); } catch (e) { console.warn('v12', e); } }
  function own(n) { return n && n.classList && (n.classList.contains('wk-rw-ph') || n.classList.contains('wk-rw-pop') || n.classList.contains('wk-vc-story')); }
  new MutationObserver(function (ms) {
    for (var i = 0; i < ms.length; i++) { var m = ms[i], only = m.addedNodes.length + m.removedNodes.length > 0, j; for (j = 0; j < m.addedNodes.length; j++) if (!own(m.addedNodes[j])) only = false; for (j = 0; j < m.removedNodes.length; j++) if (!own(m.removedNodes[j])) only = false; if (!only) { if (!pend) pend = requestAnimationFrame(run); return; } }
  }).observe(document.documentElement, { childList: true, subtree: true });
  run();
})();

