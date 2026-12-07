/* v1560: final public-view guard for legacy historical strips and rollback. */
(function(){
  'use strict';
  var selector='#storyArticleContent [data-wk-plus="links"] .wk-item-card[data-wk-open="character"]';
  function get(type,id){try{return window.__wkPublicRecord1560?.(type,id)||null;}catch(e){return null;}}
  function currentStory(){try{return typeof appArticleState!=='undefined'&&appArticleState?.type==='story'?get('story',appArticleState.id):null;}catch(e){return null;}}
  function safeURL(value){var s=String(value||'').trim();return /^(https?:\/\/|data:image\/)/i.test(s)?s:'';}
  function safeText(node,value){if(node&&node.textContent!==value)node.textContent=value;}
  function sanitizeCard(card,story){
    var rec=get('character',card.getAttribute('data-id'));
    if(!rec||(story&&!window.__wkPublicPair1560?.(story,rec))){card.remove();return;}
    // Read historical fields through the same masks, clamped to both the arc
    // and the current reading progress. No raw names or photos in the strip.
    if(story&&window.__wkHistoricalCharacter1560){rec=window.__wkHistoricalCharacter1560(rec,story);if(!rec){card.remove();return;}}
    var name=String(rec.name||'Персонаж'),meta=String(rec.nickname||rec.status||'');
    if(meta.length>40)meta=meta.slice(0,39).trim()+'…';
    card.title=name;safeText(card.querySelector('.wk-arc-name'),name);safeText(card.querySelector('.wk-arc-meta'),meta);
    var img=card.querySelector('img'),icon=card.querySelector('.wk-card-icon'),u=safeURL(rec.person_link);
    if(u){
      if(!img){img=document.createElement('img');img.alt='';img.loading='lazy';img.decoding='async';card.insertBefore(img,card.firstChild);}
      if(img.getAttribute('src')!==u)img.src=u;
      var x=Number(rec.person_image_position_x),y=Number(rec.person_image_position),z=Number(rec.person_image_zoom);
      x=Number.isFinite(x)?Math.max(0,Math.min(100,x)):50;y=Number.isFinite(y)?Math.max(0,Math.min(100,y)):50;z=Number.isFinite(z)?Math.max(100,Math.min(250,z)):100;
      var pos=x+'% '+y+'%';img.style.objectPosition=pos;img.style.transformOrigin=pos;img.style.transform=z>100?'scale('+(z/100)+')':'';
      if(icon)icon.remove();
    }else{
      if(img)img.remove();
      if(!icon){icon=document.createElement('span');icon.className='wk-card-icon';icon.textContent='👤';card.insertBefore(icon,card.firstChild);}
    }
    card.setAttribute('data-wk-safe1560','1');
  }
  var root=document.getElementById('storyArticleContent');
  function sanitizeStrips(){
    var story=currentStory();
    document.querySelectorAll(selector).forEach(function(card){if(!card.hasAttribute('data-wk-safe1560'))sanitizeCard(card,story);});
    if(root)root.querySelectorAll('[data-wk-plus="links"] .wk-arc-strip').forEach(function(strip){var section=strip.closest('[data-wk-plus="links"]');safeText(section?.querySelector('.wk-count'),String(strip.children.length));});
  }
  if(root&&window.MutationObserver){new MutationObserver(sanitizeStrips).observe(root,{childList:true,subtree:true});}
  function context(){var p=window.__wikiSpoilerProgressNow?.()||window.__wikiSpoilerProgress||{};var films=[];try{films=JSON.parse(localStorage.getItem('onePieceWikiFilmProgressV1')||'null')||window.__wikiFilmProgress||[];}catch(e){}return {ch:Number(p.chapter)||0,ep:Number(p.episode)||0,audit:window.__wikiSpoilerAuditMode?.()===true,films:new Set(Array.isArray(films)?films.map(String):[])};}
  var prev=context(),closing=false;
  function refresh(){
    var next=context(),reduced=next.ch<prev.ch||next.ep<prev.ep||(prev.audit&&!next.audit)||[...prev.films].some(id=>!next.films.has(id));
    prev=next;
    if(root)root.querySelectorAll(selector).forEach(function(card){card.removeAttribute('data-wk-safe1560');});
    sanitizeStrips();
    if(!reduced||closing)return;
    // A previously rendered article can contain stale text, photos and graph
    // nodes. Close it on rollback without changing any saved favorite/history.
    var state;try{state=typeof appArticleState!=='undefined'?appArticleState:null;}catch(e){}
    if(!state)return;
    var content=document.getElementById(state.type+'ArticleContent');
    if(content)content.replaceChildren();
    closing=true;
    try{
      var close=state.type==='character'?window.closeCharacterArticle:state.type==='fruit'?window.closeFruitArticle:state.type==='story'?window.closeStoryArticle:state.type==='useful'?window.closeUsefulArticle:null;
      if(typeof close==='function')close();
    }finally{closing=false;}
  }
  window.__wkRefreshPublic1560=refresh;
  sanitizeStrips();
})();
