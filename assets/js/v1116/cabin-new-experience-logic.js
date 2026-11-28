/* wk-static-js v1116: cabin-new-experience-logic */

(function initCabinNewExperience() {
  const section = document.getElementById('favoritesSection');
  if (!section || section.dataset.cabinExperienceV3 === '1') return;
  section.dataset.cabinExperienceV3 = '1';
  const safeGet = key => { try { return localStorage.getItem(key); } catch (_) { return null; } };
  const safeSet = (key, value) => { try { localStorage.setItem(key, value); } catch (_) {} };

  const intro = section.querySelector('.section-intro');
  const search = section.querySelector('.cabin-global-search');
  const favoritesHeading = section.querySelector('.favorites-section-heading');
  const favoritesList = section.querySelector('#favoritesList');
  const historySection = section.querySelector('.favorites-history');
  const recentList = section.querySelector('#recentVisitsList');

  /* Preserve the site's shared theme system; the new palette is mounted in the Cabin hero below. */

  section.querySelectorAll('.cabin-view-mode-row, .cabin-random-toolbar-button, .cabin-random-article-card, #wikiStatsStrip, .cabin-dashboard-footer').forEach(node => node.remove());
  const oldToolbar = section.querySelector('.cabin-toolbar-row');
  const oldDashboard = section.querySelector('.cabin-dashboard-main');
  if (oldToolbar) oldToolbar.remove();
  if (oldDashboard) oldDashboard.remove();
  if (intro) intro.remove();

  const app = document.createElement('div');
  app.className = 'cabin-new-shell';
  app.innerHTML = `
    <header class="cabin-hero">
      <div class="cabin-hero-copy">
        <span class="cabin-eyebrow">ONE PIECE WIKI · ЛИЧНОЕ ПРОСТРАНСТВО</span>
        <h1><span class="cabin-hero-mark" aria-hidden="true">⚓</span><span>Каюта</span></h1>
        <p>Твоё личное место в энциклопедии: быстро находи нужные материалы, возвращайся к избранному и продолжай с того места, где остановился.</p>
      </div>
      <div class="cabin-theme-control" aria-label="Цветовая тема">
        <span class="cabin-theme-label">Тема</span>
        <div class="theme-switcher cabin-theme-switcher" role="group" aria-label="Цветовая тема">
          <button type="button" data-theme-value="default" title="Аметист" aria-label="Аметист">🌑</button>
          <button type="button" data-theme-value="ocean" title="Океан" aria-label="Океан">🌊</button>
          <button type="button" data-theme-value="light" title="Светлая" aria-label="Светлая">📜</button>
          <button type="button" data-theme-value="mugiwara" title="Мугивара" aria-label="Мугивара">🏴‍☠️</button>
          <button type="button" data-theme-value="paper" title="Пергамент" aria-label="Пергамент">🗺️</button>
        </div>
      </div>
      <div class="cabin-hero-ornament" aria-hidden="true">⌖</div>
    </header>
    <section class="cabin-search-block" aria-label="Поиск по энциклопедии">
      <div class="cabin-search-heading"><strong>Что будем искать?</strong><span>Персонажи · арки · плоды · статьи</span></div>
      <div class="cabin-search-mount"></div>
      <div class="cabin-search-tip">Начни вводить название — подходящие материалы появятся прямо здесь.</div>
    </section>
    <nav class="cabin-subnav" role="tablist" aria-label="Разделы каюты">
      <button type="button" class="cabin-subtab" role="tab" id="cabinTabFavorites" data-cabin-tab="favorites" aria-controls="cabinPaneFavorites" aria-selected="true"><span class="cabin-subtab-icon" aria-hidden="true">☆</span><span>Избранное</span><span class="cabin-subtab-count" id="cabinFavoriteCount">0</span></button>
      <button type="button" class="cabin-subtab" role="tab" id="cabinTabHistory" data-cabin-tab="history" aria-controls="cabinPaneHistory" aria-selected="false"><span class="cabin-subtab-icon" aria-hidden="true">◷</span><span>История</span><span class="cabin-subtab-count" id="cabinHistoryCount">0</span></button>
      <button type="button" class="cabin-subtab" role="tab" id="cabinTabProgress" data-cabin-tab="progress" aria-controls="cabinPaneProgress" aria-selected="false"><span class="cabin-subtab-icon" aria-hidden="true">◉</span><span>Прогресс</span></button>
    </nav>
    <section class="cabin-tab-panel cabin-favorites-panel" id="cabinPaneFavorites" role="tabpanel" aria-labelledby="cabinTabFavorites">
      <div class="cabin-panel-head"><div><h2>Избранные статьи</h2><p>Материалы, к которым хочется быстро вернуться.</p></div><span class="cabin-panel-kicker">SAVED LIBRARY</span></div>
      <div class="cabin-favorites-mount"></div>
    </section>
    <section class="cabin-tab-panel cabin-history-panel" id="cabinPaneHistory" role="tabpanel" aria-labelledby="cabinTabHistory" hidden>
      <div class="cabin-panel-head"><div><h2>Последние посещения</h2><p>Недавно открытые статьи — продолжай изучение мира.</p></div><span class="cabin-panel-kicker">RECENTLY OPENED</span></div>
      <div class="cabin-history-mount"></div>
    </section>
    <section class="cabin-tab-panel cabin-progress-panel" id="cabinPaneProgress" role="tabpanel" aria-labelledby="cabinTabProgress" hidden>
      <div class="cabin-panel-head"><div><h2>Мой путь по Гранд-Лайну</h2><p>Визуальная карта прохождения манги и аниме, рассчитанная по диапазонам арок в энциклопедии.</p></div><span class="cabin-panel-kicker">VOYAGE LOG</span></div>
      <div id="cabinProgressDashboard" class="cabin-progress-mount"></div>
    </section>
  `;
  section.replaceChildren(app);

  const currentTheme = document.body?.dataset?.theme || safeGet('onePieceWikiTheme') || 'default';
  app.querySelectorAll('[data-theme-value]').forEach(button => {
    button.classList.toggle('active', button.dataset.themeValue === currentTheme);
    button.addEventListener('click', () => {
      if (typeof window.applyTheme === 'function') window.applyTheme(button.dataset.themeValue);
      else document.body.dataset.theme = button.dataset.themeValue;
      if (typeof window.syncUrl === 'function') window.syncUrl();
    });
  });

  if (search) app.querySelector('.cabin-search-mount').appendChild(search);
  if (favoritesList) {
    favoritesList.classList.remove('cabin-display-grid');
    favoritesList.classList.add('cabin-redesigned-list');
    app.querySelector('.cabin-favorites-mount').appendChild(favoritesList);
  }
  if (recentList) {
    recentList.classList.remove('cabin-display-grid');
    recentList.classList.add('cabin-redesigned-list');
    app.querySelector('.cabin-history-mount').appendChild(recentList);
  }
  if (favoritesHeading) favoritesHeading.remove();
  if (historySection) historySection.remove();

  /* Cabin no longer exposes the old List/Grid toggle; fix its internal rendering to the one designed here. */
  try { if (typeof window.setCabinCatalogViewMode === 'function') window.setCabinCatalogViewMode('grid'); } catch (_) {}
  if (favoritesList) favoritesList.classList.add('cabin-redesigned-list');
  if (recentList) recentList.classList.add('cabin-redesigned-list');

  function activateTab(name, persist = true) {
    const allowed = ['favorites', 'history', 'progress', 'storyline', 'arcs'];
    const chosen = name === 'progress' ? 'storyline' : (allowed.includes(name) ? name : 'favorites');
    section.querySelectorAll('[data-cabin-tab]').forEach(button => {
      const active = button.dataset.cabinTab === chosen;
      button.setAttribute('aria-selected', active ? 'true' : 'false');
      button.classList.toggle('active', active);
      button.tabIndex = active ? 0 : -1;
    });
    const panes = {
      favorites: document.getElementById('cabinPaneFavorites'),
      history: document.getElementById('cabinPaneHistory'),
      progress: document.getElementById('cabinPaneProgress'),
      storyline: document.getElementById('cabinPaneStoryline'),
      arcs: document.getElementById('cabinPaneArcStats')
    };
    Object.entries(panes).forEach(([key, pane]) => { if (pane) pane.hidden = key !== chosen; });
    if (persist) safeSet('onePieceWikiCabinSubtabV3', chosen);
    if (chosen === 'progress') document.dispatchEvent(new CustomEvent('wiki:cabin-progress-open'));
    if (chosen === 'storyline') document.dispatchEvent(new CustomEvent('wiki:cabin-storyline-open'));
  }
  let lastTouchTab = '';
  let lastTouchTabAt = 0;
  section.querySelectorAll('[data-cabin-tab]').forEach(button => {
    button.addEventListener('pointerup', event => {
      if (event.pointerType !== 'touch') return;
      lastTouchTab = button.dataset.cabinTab;
      lastTouchTabAt = Date.now();
      activateTab(lastTouchTab);
    }, { passive: true });
    button.addEventListener('click', () => {
      if (lastTouchTab === button.dataset.cabinTab && Date.now() - lastTouchTabAt < 700) {
        lastTouchTab = '';
        return;
      }
      activateTab(button.dataset.cabinTab);
    });
    button.addEventListener('keydown', event => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      const tabs = Array.from(section.querySelectorAll('[data-cabin-tab]'));
      const index = tabs.indexOf(button);
      const nextButton = tabs[(index + (event.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
      nextButton?.focus();
      activateTab(nextButton?.dataset.cabinTab);
    });
  });

  /* Keep the inline accent styles copied from the matching catalogue cards.
     Removing them here made the Cabin lose the original status/type/saga colors. */
  function updateCounts() {
    const fav = favoritesList ? favoritesList.querySelectorAll('.favorite-category-items > .character-item').length : 0;
    const hist = recentList ? recentList.querySelectorAll(':scope > .character-item').length : 0;
    const fc = document.getElementById('cabinFavoriteCount');
    const hc = document.getElementById('cabinHistoryCount');
    if (fc) fc.textContent = String(fav);
    if (hc) hc.textContent = String(hist);
  }
  updateCounts();
  [favoritesList, recentList].filter(Boolean).forEach(root => {
    const observer = new MutationObserver(() => { updateCounts(); });
    observer.observe(root, { subtree: true, childList: true, attributes: true, attributeFilter: ['style'] });
  });

  const savedTab = safeGet('onePieceWikiCabinSubtabV3') || safeGet('onePieceWikiCabinSubtabV2');
  activateTab(['favorites','history','progress','storyline'].includes(savedTab) ? savedTab : 'favorites', false);
})();
