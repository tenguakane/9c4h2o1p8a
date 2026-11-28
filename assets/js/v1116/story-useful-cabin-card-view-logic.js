/* wk-static-js v1116: story-useful-cabin-card-view-logic */

(function initStoryUsefulCabinCardViews() {
    const safeGet = key => { try { return localStorage.getItem(key); } catch (_) { return null; } };
    const safeSet = (key, value) => { try { localStorage.setItem(key, value); } catch (_) {} };
    const validMode = (key) => safeGet(key) === 'list' ? 'list' : 'grid';

    let storyCatalogViewMode = 'grid'; /* Сюжет: только карточки */
    let usefulCatalogViewMode = 'grid';
    let cabinCatalogViewMode = 'grid';

    function switchMarkup(scope, label, mode, fn) {
        return `<div class="character-view-mode-row story-useful-view-switch" role="group" aria-label="Режим отображения: ${label}">
            <button type="button" class="character-view-mode-button ${mode === 'list' ? 'active' : ''}" data-${scope}-catalog-view-mode="list" onclick="${fn}('list')" aria-pressed="${mode === 'list' ? 'true' : 'false'}">☷ Список</button>
            <button type="button" class="character-view-mode-button ${mode === 'grid' ? 'active' : ''}" data-${scope}-catalog-view-mode="grid" onclick="${fn}('grid')" aria-pressed="${mode === 'grid' ? 'true' : 'false'}">▦ Карточки</button>
        </div>`;
    }

    function addRowSwitch(sectionId, html) {
        const section = document.getElementById(sectionId);
        const row = section && section.querySelector(':scope > .section-search-row');
        if (row && !row.querySelector('.story-useful-view-switch')) row.insertAdjacentHTML('beforeend', html);
    }

    addRowSwitch('storySection', switchMarkup('story', 'сюжета', storyCatalogViewMode, 'setStoryCatalogViewMode'));
    addRowSwitch('usefulSection', switchMarkup('useful', 'полезных статей', usefulCatalogViewMode, 'setUsefulCatalogViewMode'));

    const cabinSection = document.getElementById('favoritesSection');
    const cabinIntro = cabinSection && cabinSection.querySelector(':scope > .section-intro');
    if (cabinIntro) {
        if (!cabinSection.querySelector(':scope > .cabin-view-mode-row')) {
            cabinIntro.insertAdjacentHTML('afterend', switchMarkup('cabin', 'каюты', cabinCatalogViewMode, 'setCabinCatalogViewMode').replace('story-useful-view-switch', 'cabin-view-mode-row'));
        }
        const cabinSwitch = cabinSection.querySelector(':scope > .cabin-view-mode-row');
        const cabinSearch = cabinSection.querySelector(':scope > .cabin-global-search');
        let toolbar = cabinSection.querySelector(':scope > .cabin-toolbar-row');
        if (!toolbar) {
            toolbar = document.createElement('div');
            toolbar.className = 'cabin-toolbar-row';
            cabinIntro.insertAdjacentElement('afterend', toolbar);
        }
        /* На широком экране описание Каюты и три инструмента располагаются в одной строке. */
        if (cabinIntro) toolbar.appendChild(cabinIntro);
        if (cabinSwitch) toolbar.appendChild(cabinSwitch);
        if (cabinSearch) toolbar.appendChild(cabinSearch);

        // Group favorites and recent visits into a balanced, responsive dashboard.
        let dashboard = cabinSection.querySelector(':scope > .cabin-dashboard-main');
        if (!dashboard) {
            const favoritesHeading = cabinSection.querySelector(':scope > .favorites-section-heading');
            const favoritesList = cabinSection.querySelector(':scope > #favoritesList');
            const historyPanel = cabinSection.querySelector(':scope > .favorites-history');
            dashboard = document.createElement('div');
            dashboard.className = 'cabin-dashboard-main';
            const favoritesPanel = document.createElement('section');
            favoritesPanel.className = 'cabin-dashboard-panel cabin-favorites-panel';
            favoritesPanel.setAttribute('aria-label', 'Избранные статьи');
            if (favoritesHeading) favoritesPanel.appendChild(favoritesHeading);
            if (favoritesList) favoritesPanel.appendChild(favoritesList);
            if (historyPanel) {
                historyPanel.classList.add('cabin-dashboard-panel', 'cabin-recent-panel');
                dashboard.appendChild(favoritesPanel);
                dashboard.appendChild(historyPanel);
            } else {
                dashboard.appendChild(favoritesPanel);
            }
            toolbar.insertAdjacentElement('afterend', dashboard);
        }
    }

    function updateButtons(scope, mode) {
        document.querySelectorAll(`[data-${scope}-catalog-view-mode]`).forEach(button => {
            const active = button.getAttribute(`data-${scope}-catalog-view-mode`) === mode;
            button.classList.toggle('active', active);
            button.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
    }
    function applyStoryMode() {
        const list = document.getElementById('storyList');
        if (list) list.classList.toggle('story-display-grid', storyCatalogViewMode === 'grid');
        updateButtons('story', storyCatalogViewMode);
    }
    function applyUsefulMode() {
        const list = document.getElementById('usefulList');
        if (list) list.classList.toggle('useful-display-grid', usefulCatalogViewMode === 'grid');
        updateButtons('useful', usefulCatalogViewMode);
    }
    function applyCabinMode() {
        const favorites = document.getElementById('favoritesList');
        const recent = document.getElementById('recentVisitsList');
        if (favorites) favorites.classList.toggle('cabin-display-grid', cabinCatalogViewMode === 'grid');
        if (recent) recent.classList.toggle('cabin-display-grid', cabinCatalogViewMode === 'grid');
        updateButtons('cabin', cabinCatalogViewMode);
    }

    window.setStoryCatalogViewMode = function(mode) {
        storyCatalogViewMode = 'grid';
        applyStoryMode();
        if (typeof renderStoryAccordionFinal === 'function') renderStoryAccordionFinal();
    };
    window.setUsefulCatalogViewMode = function(mode) {
        usefulCatalogViewMode = 'grid';
        applyUsefulMode();
        if (typeof renderUsefulList === 'function') renderUsefulList();
        applyUsefulMode();
    };
    window.setCabinCatalogViewMode = function(mode) {
        cabinCatalogViewMode = 'grid';
        applyCabinMode();
    };

    if (typeof renderStoryAccordionFinal === 'function') {
        const original = renderStoryAccordionFinal;
        renderStoryAccordionFinal = function(...args) {
            const result = original.apply(this, args);
            applyStoryMode();
            // The renderer replaces story cards' DOM; repaint with the live saga palette
            // synchronously so mobile CSS never leaves freshly rendered movie cards stale.
            try { window.__wikiReapplyAccentSettings?.(); } catch (_) {}
            return result;
        };
    }
    if (typeof renderUsefulList === 'function') {
        const original = renderUsefulList;
        renderUsefulList = function(...args) {
            const result = original.apply(this, args);
            applyUsefulMode();
            return result;
        };
    }
    if (typeof renderFavoritesList === 'function') {
        const original = renderFavoritesList;
        renderFavoritesList = function(...args) {
            const result = original.apply(this, args);
            applyCabinMode();
            return result;
        };
    }
    if (typeof renderRecentVisits === 'function') {
        const original = renderRecentVisits;
        renderRecentVisits = function(...args) {
            const result = original.apply(this, args);
            applyCabinMode();
            return result;
        };
    }

    applyStoryMode();
    applyUsefulMode();
    applyCabinMode();
})();
