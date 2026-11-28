/* wk-static-js v1116: useful-article-images-and-view-fix-script */

(function installUsefulArticleAndImageFixes() {
  'use strict';
  const usefulSection = document.getElementById('usefulSection');
  const usefulArticle = document.getElementById('usefulArticle');

  function isValidImage(value) {
    const text = String(value || '').trim();
    return !!text && text !== 'Нет' && text !== 'null' && text !== 'undefined';
  }

  function usefulRecord(id) {
    return (typeof usefulArticleMap !== 'undefined' && usefulArticleMap && usefulArticleMap[id])
      || (typeof usefulArticles !== 'undefined' && usefulArticles || []).find(x => String(x.id) === String(id))
      || null;
  }

  function enhanceUsefulCatalogImages() {
    const list = document.getElementById('usefulList');
    if (!list) return;
    list.querySelectorAll('[data-useful-id]').forEach(card => {
      let id = card.dataset.usefulId || '';
      try { id = decodeURIComponent(id); } catch (_) {}
      const record = usefulRecord(id);
      const title = card.querySelector('.character-name');
      if (!record || !isValidImage(record.image)) {
        card.querySelector('.useful-catalog-image-wrap')?.remove();
        return;
      }
      const imageUrl = String(record.image).trim();
      let wrap = card.querySelector('.useful-catalog-image-wrap');
      if (!wrap) {
        wrap = document.createElement('div');
        wrap.className = 'useful-catalog-image-wrap';
        const img = document.createElement('img');
        img.loading = 'lazy';
        img.decoding = 'async';
        img.alt = String(record.name || 'Иллюстрация статьи');
        img.onerror = function () { wrap.remove(); };
        wrap.appendChild(img);
      }
      const img = wrap.querySelector('img');
      if (img && img.getAttribute('src') !== imageUrl) img.src = imageUrl;
      if (img) {
        img.alt = String(record.name || 'Иллюстрация статьи');
        const y=Number(record.image_position),x=Number(record.image_position_x),zoom=Number(record.image_zoom);
        const py=Number.isFinite(y)?Math.max(0,Math.min(100,y)):50,px=Number.isFinite(x)?Math.max(0,Math.min(100,x)):50,pz=Number.isFinite(zoom)?Math.max(100,Math.min(250,zoom)):100;
        img.style.setProperty('object-position',`${px}% ${py}%`,'important');
        img.style.setProperty('transform',`scale(${pz/100})`,'important');
        img.style.setProperty('transform-origin',`${px}% ${py}%`,'important');
      }
      if (title && wrap.nextElementSibling !== title) card.insertBefore(wrap, title);
    });
  }

  /* Extend the existing cabin thumbnail helper for useful-article images; leave other types untouched. */
  if (typeof window.cabinCardMediaMarkup === 'function') {
    const originalMediaMarkup = window.cabinCardMediaMarkup;
    window.cabinCardMediaMarkup = function(type, id) {
      if (type === 'useful') {
        const record = usefulRecord(id);
        if (!record || (window.__wikiIsSpoilerActive ? window.__wikiIsSpoilerActive(record,'useful') : record.__wikiSpoiler) || !isValidImage(record.image)) return '';
        const url = String(record.image).trim();
        const alt = String(record.name || 'Иллюстрация статьи');
        const y=Number(record.image_position),x=Number(record.image_position_x),zoom=Number(record.image_zoom);
        const py=Number.isFinite(y)?Math.max(0,Math.min(100,y)):50,px=Number.isFinite(x)?Math.max(0,Math.min(100,x)):50,pz=Number.isFinite(zoom)?Math.max(100,Math.min(250,zoom)):100;
        return `<div class="cabin-card-media cabin-card-media-useful"><img src="${escapeAttribute(url)}" alt="${escapeAttribute(alt)}" style="object-position:${px}% ${py}%;transform:scale(${pz/100});transform-origin:${px}% ${py}%;" loading="lazy" decoding="async" onerror="this.parentElement.classList.add('is-missing');this.remove();"></div>`;
      }
      return originalMediaMarkup.apply(this, arguments);
    };
  }

  /* Force article mode at the section level so !important grid styles cannot leave the catalogue visible. */
  if (typeof window.openUsefulArticle === 'function') {
    const originalOpenUsefulArticle = window.openUsefulArticle;
    window.openUsefulArticle = function(id, source = 'useful') {
      const record = usefulRecord(id);
      if (record && !(window.__wikiIsSpoilerActive ? window.__wikiIsSpoilerActive(record,'useful') : record.__wikiSpoiler) && usefulSection) usefulSection.classList.add('useful-article-open');
      try {
        const result = originalOpenUsefulArticle.apply(this, arguments);
        if (record && !(window.__wikiIsSpoilerActive ? window.__wikiIsSpoilerActive(record,'useful') : record.__wikiSpoiler) && usefulSection) usefulSection.classList.add('useful-article-open');
        return result;
      } catch (error) {
        usefulSection?.classList.remove('useful-article-open');
        throw error;
      }
    };
  }

  if (typeof window.closeUsefulArticle === 'function') {
    const originalCloseUsefulArticle = window.closeUsefulArticle;
    window.closeUsefulArticle = function(...args) {
      /* Remove the force-display class before running the original close handler,
         otherwise its !important rule would keep the article visible. */
      usefulSection?.classList.remove('useful-article-open');
      const result = originalCloseUsefulArticle.apply(this, args);
      /* If browser-history navigation intentionally kept the article open, restore the class. */
      if (usefulArticle && usefulArticle.style.display !== 'none') {
        usefulSection?.classList.add('useful-article-open');
      }
      return result;
    };
  }

  /* The original source list is already rendered at startup; enhance it once now and after future filter/search renders. */
  if (typeof window.renderUsefulList === 'function') {
    const originalRenderUsefulList = window.renderUsefulList;
    window.renderUsefulList = function(...args) {
      const result = originalRenderUsefulList.apply(this, args);
      enhanceUsefulCatalogImages();
      return result;
    };
    renderUsefulList = window.renderUsefulList;
  }

  enhanceUsefulCatalogImages();

  /* Cabin items have already been drawn during boot; redraw them so useful articles gain their image immediately. */
  if (typeof window.renderFavoritesList === 'function') window.renderFavoritesList();
  if (typeof window.renderRecentVisits === 'function') window.renderRecentVisits();
})();
