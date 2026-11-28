/* wk-static-js v1116: wiki-cabin-compact-script */

(function () {
  'use strict';
  var KEY = 'onePieceWikiAchievementSectionsV1';
  function load() { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } }
  function save(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} }
  var busy = false;
  function pct(card) { var t = card.querySelector('.achievement-progress-track'); return t ? Number(t.getAttribute('aria-valuenow')) || 0 : 0; }

  function enhance() {
    var root = document.getElementById('achievementSections');
    if (!root) return;
    busy = true;
    try {
      var state = load();
      root.querySelectorAll('.achievement-section').forEach(function (sec) {
        var head = sec.querySelector(':scope > .achievement-section-head');
        if (!head) return;
        var title = (head.querySelector('h3') || head).textContent.trim();
        var cards = [].slice.call(sec.querySelectorAll('.achievement-card'));
        var earned = cards.filter(function (c) { return c.classList.contains('is-earned'); }).length;
        if (!head.classList.contains('wk-collapsible')) {
          head.classList.add('wk-collapsible');
          head.setAttribute('role', 'button'); head.tabIndex = 0;
          var mini = document.createElement('span'); mini.className = 'wk-ach-mini'; mini.setAttribute('aria-hidden', 'true');
          cards.slice(0, 8).forEach(function (c) {
            var img = c.querySelector('.achievement-medal img');
            var el;
            if (img && img.getAttribute('src')) { el = document.createElement('img'); el.alt = ''; el.src = img.getAttribute('src'); el.onerror = function () { this.style.visibility = 'hidden'; }; }
            else el = document.createElement('i');
            if (!c.classList.contains('is-earned')) el.className = 'is-off';
            mini.appendChild(el);
          });
          var bar = document.createElement('span'); bar.className = 'wk-ach-bar'; bar.innerHTML = '<b style="width:' + (cards.length ? Math.round(earned / cards.length * 100) : 0) + '%"></b>';
          var chev = document.createElement('span'); chev.className = 'wk-ach-chevron'; chev.textContent = '▾'; chev.setAttribute('aria-hidden', 'true');
          var count = head.querySelector('.achievement-section-count');
          var h3 = head.querySelector('h3');
          if (h3) h3.after(mini); else head.prepend(mini);
          if (count) count.before(bar); else head.appendChild(bar);
          head.appendChild(chev);
          var toggle = function () {
            var s = load(); var collapsed = !sec.classList.contains('wk-collapsed');
            sec.classList.toggle('wk-collapsed', collapsed); s[title] = collapsed ? 1 : 0; save(s);
            head.setAttribute('aria-expanded', String(!collapsed));
          };
          head.addEventListener('click', toggle);
          head.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });
        }
        // По умолчанию разделы свёрнуты: главное видно в «Ближе всего к получению», остальное раскрывается по клику.
        var collapsed = title in state ? !!state[title] : true;
        sec.classList.toggle('wk-collapsed', collapsed);
        head.setAttribute('aria-expanded', String(!collapsed));
      });

      // Поиск или фильтр — показываем результаты во всех разделах.
      var q = document.querySelector('#favoritesSection .achievement-search-wrap input');
      var activeFilter = document.querySelector('#achievementFilters .achievement-filter.active');
      var filtering = (q && q.value.trim()) || (activeFilter && activeFilter !== document.querySelector('#achievementFilters .achievement-filter'));
      root.classList.toggle('wk-ach-searching', !!filtering);

      // «Ближе всего к получению»: три неполученные медали с наибольшим прогрессом.
      var box = document.getElementById('wkNextMedals');
      var pool = [].slice.call(root.querySelectorAll('.achievement-card:not(.is-earned)')).filter(function (c) { return c.offsetParent !== null || c.closest('.wk-collapsed'); });
      pool.sort(function (a, b) { return pct(b) - pct(a); });
      var top = pool.slice(0, 3);
      if (!top.length || filtering) { if (box) box.remove(); return; }
      if (!box) { box = document.createElement('section'); box.id = 'wkNextMedals'; box.className = 'wk-next-medals'; root.parentNode.insertBefore(box, root); }
      box.innerHTML = '<h3>Ближе всего к получению</h3><div class="wk-next-grid"></div>';
      var grid = box.querySelector('.wk-next-grid');
      top.forEach(function (c) {
        var clone = c.cloneNode(true);
        clone.removeAttribute('data-achievement-card');
        var medal = clone.querySelector('.achievement-medal');
        if (medal) { medal.removeAttribute('role'); medal.removeAttribute('tabindex'); }
        grid.appendChild(clone);
      });
    } finally { busy = false; }
  }
  var frame = 0;
  function schedule() { if (!frame) frame = requestAnimationFrame(function () { frame = 0; var root1111 = document.getElementById('achievementSections'); if (window.__wkVisibleInit1111) window.__wkVisibleInit1111(root1111, enhance); else enhance(); }); }
  function start() {
    var root = document.getElementById('achievementSections');
    if (!root) return;
    new MutationObserver(function () { if (!busy) schedule(); }).observe(root, { childList: true });
    document.addEventListener('input', function (e) { if (e.target.closest && e.target.closest('#favoritesSection .achievement-search-wrap')) schedule(); }, true);
    document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('#achievementFilters')) setTimeout(schedule, 30); }, true);
    schedule();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true }); else start();
})();
