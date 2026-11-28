/* wk-static-js v1116: wiki-fx-groups */

(function () {
  'use strict';
  // Группы: порядок групп = порядок в списке. Что не попало ни в одну — в «Другие».
  var GROUPS = {
    card_fx: [
      ['🌈 Голограммы и блики', ['gloss', 'cosmos', 'rainbow-foil', 'oilslick', 'holo', 'reverse', 'holo-ocean', 'holo-sunset', 'holo-galaxy', 'holo-aurora', 'holo-gold', 'holo-mono', 'holo-accent', 'holo-sparkle', 'holo-stars', 'holo-rays', 'holo-waves', 'holo-checker', 'holo-grain']],
      ['💿 Покрытия', ['refractor', 'iridescent', 'diagonal', 'crosshatch', 'lenticular', 'matte', 'glass', 'liquid-metal']],
      ['🥇 Фольга', ['gold', 'silver', 'foil-rose', 'foil-copper', 'foil-emerald', 'foil-sapphire', 'foil-ruby', 'foil-violet', 'foil-black', 'foil-accent']],
      ['🎞️ Движение и помехи', ['parallax', 'glitch']],
      ['⚔️ Силы', ['armament', 'strings']]
    ],
    card_shine: [
      ['🌈 Рамки и блики', ['prism', 'accentprism', 'shine', 'goldshine', 'rainbowshine', 'twinkle', 'holodrift', 'neon', 'scorch']],
      ['🔥 Стихии', ['fire', 'phoenix', 'magma', 'lava', 'smoke', 'dark', 'thunder', 'light', 'frost', 'ice', 'sand', 'sea', 'rain', 'poison']],
      ['👑 Воля и бой', ['haki', 'haoclash', 'drums', 'swords', 'daggers', 'claws', 'fangs', 'explosion', 'quake']],
      ['🍎 Дьявольские плоды', ['room', 'souls', 'barrier', 'ghosts', 'love', 'diamond', 'mochi', 'flowers', 'time', 'rust', 'sweets', 'devil']],
      ['🌸 Атмосфера и фактура', ['sakura', 'bubbles', 'poneglyph', 'wanted']]
    ],
    title_fx: [
      ['🎨 Свой', ['custom']],
      ['🥇 Металлы', ['gold', 'chrome', 'bronze']],
      ['🌈 Перелив и радуга', ['shimmer', 'rainbow', 'accent', 'galaxy', 'aurora', 'sunset', 'cotton', 'twilight']],
      ['💡 Свечение', ['neon', 'thunder', 'haki', 'yami', 'gear5', 'mist', 'glitch']],
      ['🔥 Стихии', ['fire', 'phoenix', 'magma', 'ice', 'sea', 'toxic', 'blood']],
      ['💎 Камни и цвета', ['emerald', 'ruby', 'sapphire', 'amber', 'mint', 'peach', 'lilac', 'sakura', 'devilfruit']],
      ['📜 Плакатные, заглавные', ['wanted', 'rainbowcaps', 'marine', 'yonko', 'jollyroger', 'scroll', 'redline', 'dressrosa', 'samurai', 'comic', 'poneglyph']]
    ]
  };
  function short(label) { return label.replace(/^\S+\s/, ''); }
  function group(sel) {
    var key = sel.getAttribute('data-field'); var spec = GROUPS[key]; if (!spec || sel.dataset.wkGrouped) return;
    sel.dataset.wkGrouped = '1';
    var cur = sel.value, opts = Array.prototype.slice.call(sel.querySelectorAll('option'));
    var top = [], byVal = {};
    opts.forEach(function (o) { if (o.value === '' || o.value === 'none') top.push(o); else byVal[o.value] = o; });
    var frag = document.createDocumentFragment(); top.forEach(function (o) { frag.appendChild(o); });
    var used = {}, HIDE = { card_fx: 'gold silver holo-ocean holo-sunset holo-galaxy holo-aurora holo-gold holo-mono foil-rose foil-copper foil-emerald foil-sapphire foil-ruby foil-violet foil-black foil-rose-sparkle foil-copper-hammered foil-black-grain foil-gold-grain', title_fx: 'emerald ruby sapphire amber mint peach lilac sakura', card_shine: 'accentprism goldshine rainbowshine' }[key] || '';
    HIDE = (' ' + HIDE + ' ');
    spec.forEach(function (g) {
      var og = document.createElement('optgroup'); og.label = g[0];
      g[1].forEach(function (v) { if (byVal[v] && (HIDE.indexOf(' ' + v + ' ') < 0 || v === cur)) { og.appendChild(byVal[v]); used[v] = 1; } else if (byVal[v]) used[v] = 1; });
      if (og.children.length) frag.appendChild(og);
    });
    var rest = Object.keys(byVal).filter(function (v) { return !used[v]; });
    if (rest.length) { var og = document.createElement('optgroup'); og.label = '✳️ Другие'; rest.forEach(function (v) { og.appendChild(byVal[v]); }); frag.appendChild(og); }
    sel.innerHTML = ''; sel.appendChild(frag); sel.value = cur;
    // Поиск и быстрые группы
    var host = sel.closest('.wiki-editor-control-shell') || sel;
    var box = document.createElement('div'); box.className = 'wk-fxg';
    var total = sel.querySelectorAll('optgroup option').length;
    box.innerHTML = '<div class="wk-fxg-top"><button type="button" class="wk-fxg-step" data-step="-1" title="Предыдущий эффект (с клавиатуры: ←)">◀</button><button type="button" class="wk-fxg-step" data-step="1" title="Следующий эффект (с клавиатуры: →)">▶</button><input type="search" class="wk-fxg-search" placeholder="Найти эффект…" autocomplete="off"><span class="wk-fxg-count">' + total + ' вариантов</span></div>'
      + '<div class="wk-fxg-chips"><button type="button" class="wk-fxg-chip is-on" data-g="">Все</button>' + Array.prototype.map.call(sel.querySelectorAll('optgroup'), function (og, i) { return '<button type="button" class="wk-fxg-chip" data-g="' + i + '" title="' + og.label + '">' + short(og.label) + '</button>'; }).join('') + '</div>';
    host.parentNode.insertBefore(box, host);
    box.appendChild(host);
    if (key === 'card_fx') {
      var FOILS = [['gold', 'Золото', '#e8c15a'], ['silver', 'Серебро', '#cfd6df'], ['foil-rose', 'Розовое золото', '#e7a591'], ['foil-copper', 'Медь', '#c77b4a'], ['foil-emerald', 'Изумруд', '#2fbf84'], ['foil-ruby', 'Рубин', '#d6304a'], ['foil-violet', 'Фиолет', '#8f5ae0'], ['foil-black', 'Чёрный хром', '#2b2d33']];
      var fr = document.createElement('div'); fr.className = 'wk-foilrow';
      fr.innerHTML = '<span class="wk-foilrow-t">Фольга — цвет</span>' + FOILS.map(function (f) { return '<button type="button" class="wk-foil-sw" data-v="' + f[0] + '" title="' + f[1] + '" aria-label="Фольга: ' + f[1] + '" style="--sw:' + f[2] + '"></button>'; }).join('');
      box.insertBefore(fr, box.querySelector('.wk-fxg-chips'));
      var mark = function () { Array.prototype.forEach.call(fr.querySelectorAll('.wk-foil-sw'), function (b) { b.classList.toggle('is-on', b.dataset.v === sel.value); }); };
      fr.addEventListener('click', function (e) {
        var b = e.target.closest('.wk-foil-sw'); if (!b) return;
        var v = b.dataset.v;
        if (!sel.querySelector('option[value="' + v + '"]')) { var o = document.createElement('option'); o.value = v; o.textContent = b.title; sel.appendChild(o); }
        sel.value = (sel.value === v ? 'none' : v);
        sel.dispatchEvent(new Event('input', { bubbles: true })); sel.dispatchEvent(new Event('change', { bubbles: true })); mark();
      });
      sel.addEventListener('change', mark); mark();
    }
    var input = box.querySelector('.wk-fxg-search'), count = box.querySelector('.wk-fxg-count'), gsel = '';
    function apply() {
      var q = input.value.trim().toLowerCase(), shown = 0, firstVisible = null;
      Array.prototype.forEach.call(sel.querySelectorAll('optgroup'), function (og, i) {
        var any = false;
        Array.prototype.forEach.call(og.children, function (o) {
          var ok = (gsel === '' || String(i) === gsel) && (!q || o.textContent.toLowerCase().indexOf(q) >= 0 || og.label.toLowerCase().indexOf(q) >= 0);
          o.hidden = !ok; o.disabled = !ok && o.value !== sel.value; if (ok) { any = true; shown++; if (!firstVisible) firstVisible = o; }
        });
        og.hidden = !any; og.style.display = any ? '' : 'none';
      });
      count.textContent = (q || gsel !== '') ? 'найдено: ' + shown : total + ' вариантов';
      return firstVisible;
    }
    input.addEventListener('input', apply);
    // Перелистывание: следующий / предыдущий видимый вариант с учётом поиска и выбранной группы
    function step(dir) {
      var all = Array.prototype.filter.call(sel.options, function (o) { return !o.hidden && !(o.parentElement && o.parentElement.hidden) && o.value !== ''; });
      if (!all.length) return;
      var i = all.findIndex(function (o) { return o.value === sel.value; });
      var n = i < 0 ? (dir > 0 ? 0 : all.length - 1) : (i + dir + all.length) % all.length;
      sel.value = all[n].value; sel.dispatchEvent(new Event('input', { bubbles: true })); sel.dispatchEvent(new Event('change', { bubbles: true }));
    }
    box.querySelectorAll('.wk-fxg-step').forEach(function (b) { b.addEventListener('click', function (e) { e.preventDefault(); step(Number(b.getAttribute('data-step'))); }); });
    sel.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') { e.preventDefault(); step(1); } else if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); } });
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); var f = apply(); if (f && sel.value !== f.value) { sel.value = f.value; sel.dispatchEvent(new Event('input', { bubbles: true })); sel.dispatchEvent(new Event('change', { bubbles: true })); } }
      else if (e.key === 'Escape') { e.stopPropagation(); input.value = ''; apply(); }
    });
    box.querySelector('.wk-fxg-chips').addEventListener('click', function (e) {
      var b = e.target.closest('.wk-fxg-chip'); if (!b) return;
      gsel = b.getAttribute('data-g'); box.querySelectorAll('.wk-fxg-chip').forEach(function (c) { c.classList.toggle('is-on', c === b); });
      var f = apply();
      // В выбранной группе сразу показываем первый вариант, если текущий в неё не входит.
      var cur = sel.selectedOptions[0];
      if (gsel !== '' && f && (!cur || cur.hidden || cur.value === '' || cur.value === 'none')) { sel.value = f.value; sel.dispatchEvent(new Event('input', { bubbles: true })); sel.dispatchEvent(new Event('change', { bubbles: true })); }
    });
  }
  var pend = 0;
  new MutationObserver(function () { if (!pend) pend = requestAnimationFrame(function () {
    pend = 0;
    document.querySelectorAll('#wikiEditorForm select[data-field="card_fx"], #wikiEditorForm select[data-field="card_shine"], #wikiEditorForm select[data-field="title_fx"]').forEach(group);
  }); }).observe(document.documentElement, { childList: true, subtree: true });
})();
