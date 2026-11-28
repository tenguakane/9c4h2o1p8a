/* wk-static-js v1116: story-article-photo-support */

(function installStoryArticlePhotos(){
  'use strict';
  const validImageUrl = value => /^(https?:\/\/|data:image\/)/i.test(String(value || '').trim());
  const clamp = (value, min, max, fallback) => {
    const n = Number(value);
    return Number.isFinite(n) ? Math.max(min, Math.min(max, n)) : fallback;
  };
  const arcById = id => Array.isArray(storyArcs) ? storyArcs.find(a => String(a.id) === String(id)) : null;
  const imageUrlFor = arc => {
    const url = String(arc?.image || '').trim();
    return url && url !== 'Нет' && validImageUrl(url) ? url : '';
  };

  /* Синхронизируем миниатюры со всеми путями отрисовки вкладки «Сюжет»:
     основной список, поиск, раскрытые саги и повторный рендер после сохранения. */
  function decorateStoryArcCards(root = document) {
    if (!root?.querySelectorAll) return;
    const cards = root.querySelectorAll('#storyList .story-arc-child .character-item.story-saga-item, #storyList .story-saga-item[data-story-arc-id]');
    cards.forEach(card => {
      if (card.classList.contains('story-saga-folder')) return;
      let id = String(card.dataset.storyArcId || '').trim();
      if (!id) {
        const onclick = String(card.getAttribute('onclick') || '');
        const match = onclick.match(/openStoryArticle\(['"]([^'"]+)['"]/);
        if (match) id = match[1];
      }
      if (!id) {
        const title = String(card.querySelector('.character-name')?.textContent || '').replace(/^(?:Арка|Фильм|Обложка)\s*:\s*/i, '').trim();
        const found = storyArcs.find(a => String(a.name || '').trim() === title);
        if (found) id = String(found.id);
      }
      if (!id) return;
      card.dataset.storyArcId = id;
      const arc = arcById(id);
      const stripUrl = (() => { const u = String(arc?.strip_image || '').trim(); return u && u !== 'Нет' && validImageUrl(u) ? u : ''; })();
      const url = stripUrl || imageUrlFor(arc);
      let thumb = card.querySelector(':scope > .story-card-thumb');
      if (!url) {
        thumb?.remove();
        card.classList.remove('has-story-image');
        return;
      }
      if (!thumb && card.dataset.wkImgBad === url) { card.classList.remove('has-story-image'); return; }
      if (!thumb) {
        thumb = document.createElement('div');
        thumb.className = 'story-card-thumb';
        thumb.setAttribute('aria-hidden', 'true');
        const img = document.createElement('img');
        img.loading = 'lazy';
        img.decoding = 'async';
        img.alt = '';
        img.onerror = () => { card.dataset.wkImgBad = url; thumb.remove(); card.classList.remove('has-story-image'); };
        thumb.appendChild(img);
        card.insertBefore(thumb, card.firstChild);
      }
      card.classList.add('has-story-image');
      const img = thumb.querySelector('img');
      const own = ['strip_position_x', 'strip_position', 'strip_zoom'].some(k => String(arc[k] ?? '').trim() !== '');
      const x = own ? clamp(arc.strip_position_x, 0, 100, 50) : stripUrl ? 50 : clamp(arc.image_position_x, 0, 100, 50);
      const y = own ? clamp(arc.strip_position, 0, 100, 50) : stripUrl ? 50 : clamp(arc.image_position, 0, 100, 50);
      const zoom = own ? clamp(arc.strip_zoom, 100, 250, 100) : stripUrl ? 100 : clamp(arc.image_zoom, 100, 250, 100);
      if (img) {
        img.alt = '';
        img.style.objectPosition = `${x}% ${y}%`;
        img.style.transform = `scale(${zoom / 100})`;
        img.style.transformOrigin = `${x}% ${y}%`;
        if (img.getAttribute('src') !== url) img.src = url;
      }
    });
    const openId = window.__wikiStoryPhotoCurrentId;
    const article = document.getElementById('storyArticle');
    if (openId && article && getComputedStyle(article).display !== 'none') syncStoryArticleHero(openId);
  }

  /* Photo card in Cabin > Favorites and Cabin > History uses the same crop values. */
  if (typeof window.cabinCardMediaMarkup === 'function') {
    const originalCabinCardMediaMarkup = window.cabinCardMediaMarkup;
    window.cabinCardMediaMarkup = function(type, id) {
      if (type !== 'story') return originalCabinCardMediaMarkup.call(this, type, id);
      const arc = arcById(id);
      const url = imageUrlFor(arc);
      if (!arc || !url || (window.__wikiIsSpoilerActive ? window.__wikiIsSpoilerActive(arc, 'story') : arc.__wikiSpoiler)) return '';
      const x = clamp(arc.image_position_x, 0, 100, 50);
      const y = clamp(arc.image_position, 0, 100, 50);
      const zoom = clamp(arc.image_zoom, 100, 250, 100);
      return `<div class="cabin-card-media cabin-card-media-story"><img src="${escapeAttribute(url)}" alt="${escapeAttribute(arc.name || '')}" loading="lazy" decoding="async" style="object-position:${x}% ${y}%;transform:scale(${zoom / 100});transform-origin:${x}% ${y}%;" onerror="this.parentElement.classList.add('is-missing');this.remove();"></div>`;
    };
  }

  /* Add/update a hero image beneath the arc title without changing article text. */
  function syncStoryArticleHero(id) {
    const arc = arcById(id);
    const content = document.getElementById('storyArticleContent');
    if (!content) return;
    content.querySelectorAll(':scope > .story-article-hero').forEach(node => node.remove());
    const url = imageUrlFor(arc);
    if (!arc || !url) return;
    const hero = document.createElement('div');
    hero.className = 'story-article-hero';
    const img = document.createElement('img');
    img.src = url;
    img.alt = arc.name || '';
    img.loading = 'eager';
    img.decoding = 'async';
    img.style.objectPosition = `${clamp(arc.image_position_x, 0, 100, 50)}% ${clamp(arc.image_position, 0, 100, 50)}%`;
    img.style.transform = `scale(${clamp(arc.image_zoom, 100, 250, 100) / 100})`;
    img.style.transformOrigin = img.style.objectPosition;
    img.onerror = () => hero.remove();
    hero.appendChild(img);
    hero.addEventListener('click', event => {
      event.stopPropagation();
      if (typeof window.openImageViewer === 'function') window.openImageViewer(url);
    });
    const heading = content.querySelector('h1');
    if (heading) heading.insertAdjacentElement('afterend', hero);
    else content.insertBefore(hero, content.firstChild);
  }
  window.__wikiSyncStoryArticleHero = syncStoryArticleHero;
  if (typeof window.openStoryArticle === 'function') {
    const originalOpenStoryArticle = window.openStoryArticle;
    window.openStoryArticle = function(id, source) {
      const result = originalOpenStoryArticle.apply(this, arguments);
      const arc = arcById(id);
      const article = document.getElementById('storyArticle');
      const heading = document.querySelector('#storyArticleContent h1');
      const shownTitle = String(heading?.textContent || '').replace(/^(?:Арка|Фильм|Обложка)\s*:\s*/i, '').replace(/\s+/g, ' ').trim();
      const expectedTitle = String(arc?.name || '').replace(/\s+/g, ' ').trim();
      if (arc && article && getComputedStyle(article).display !== 'none' && shownTitle === expectedTitle) {
        window.__wikiStoryPhotoCurrentId = String(id || '');
        syncStoryArticleHero(id);
      }
      return result;
    };
  }

  /* Render the current cards immediately and observe future list updates. */
  const start = () => {
    decorateStoryArcCards();
    const list = document.getElementById('storyList');
    if (list && !list.__wikiStoryPhotoObserver) {
      list.__wikiStoryPhotoObserver = true;
      list.removeAttribute('data-story-photo-observer');
      const observer = new MutationObserver(records => {
        if (records.some(record => record.type === 'childList')) decorateStoryArcCards(list);
      });
      observer.observe(list, { childList: true, subtree: true });
    }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
  else start();
  window.addEventListener('wiki:content-updated', start);
})();
