/* v1561: adapter for the unchanged v1193 quiz engine. All views are read-only. */
(function(){
  'use strict';
  var W=window,U=W.__wkU, originalRaw=U&&U.rawOf,renderQuiz=null,pane=null,dirty=false,refreshing=false,insideExam=false,lastArc='',wrapped=false;
  function current(){
    var p=W.__wikiSpoilerProgressNow?.()||W.__wikiSpoilerProgress||{}, films=W.__wikiFilmProgress||[];
    try{films=JSON.parse(localStorage.getItem('onePieceWikiFilmProgressV1')||'null')||films;}catch(e){}
    return JSON.stringify([Number(p.chapter)||0,Number(p.episode)||0,W.__wikiSpoilerAuditMode?.()===true,Array.isArray(films)?films.slice().sort():[]]);
  }
  var previous=current();
  // The original engine captures rawOf in its local closure at script load.
  // Restore the shared utility immediately after loading, so editors aren't affected.
  if(U&&originalRaw)U.rawOf=function(rec){return W.__wkQuizPhotoRaw1561?.(rec)||{};};
  function actualPane(){return pane&&pane.isConnected?pane:document.getElementById('wkCabinPaneQuiz');}
  function resetPlay(p){
    if(!dirty||refreshing||!p)return;
    var a=p.querySelector('[data-noimg]');if(!a)return;
    // The existing no-image switch is also the engine's reset path (cur, pre,
    // recent). Run both transitions synchronously to retain the preference.
    // The intermediate pending host is detached, so no stale async result paints.
    refreshing=true;
    var key='wkQuizNoImgV1',had=false,setting=null;
    try{setting=localStorage.getItem(key);had=true;}catch(e){}
    try{
      a.click();
      var b=p.querySelector('[data-noimg]');if(b)b.click();
      if(had){if(setting===null)localStorage.removeItem(key);else localStorage.setItem(key,setting);}
      dirty=false;
    }finally{refreshing=false;}
  }
  function protectRegistration(){
    var old=W.__wikiRegisterCabinTab;
    if(typeof old!=='function'||old.__wkQuiz1561)return;
    var fn=function(tab){
      if(tab&&tab.key==='quiz'&&typeof tab.render==='function'){
        renderQuiz=tab.render;var base=renderQuiz;
        tab=Object.assign({},tab,{render:function(p){pane=p;var ret=base.apply(this,arguments);resetPlay(p);return ret;}});
        W.__wikiRegisterCabinTab=old;
      }
      return old.call(this,tab);
    };
    fn.__wkQuiz1561=true;W.__wikiRegisterCabinTab=fn;
  }
  protectRegistration();
  function cleanPool(P){
    if(!P||P.__wkQuizSafe1561)return;
    P.__wkQuizSafe1561=true;
    var available=function(t,r){return r&&r.id&&r.name&&W.__wkPublicRecord1560?.(t,r.id);};
    P.chars=P.chars.filter(r=>available('character',r));
    P.fruits=P.fruits.filter(r=>available('fruit',r)&&W.__wkQuizFruitAllowed1561?.(r));
    P.arcs=P.arcs.filter(r=>available('story',r));
    P.useful=P.useful.filter(r=>available('useful',r));
    var ownerMap=new Map(),byId=new Map(P.chars.map(c=>[c.id,c])),linked=new Map();
    P.chars.forEach(c=>[c.fruit_article_id,c.fruit2_article_id].forEach(id=>{if(id){if(!linked.has(id))linked.set(id,new Set());linked.get(id).add(c.id);}}));
    P.fruits.forEach(f=>{var candidates=new Set([...String(f.owner||'').split(/[,;\n]+/).map(x=>x.trim()).filter(Boolean),...(linked.get(f.id)||[])]);var ids=[...candidates].filter(id=>byId.has(id)&&W.__wkQuizOwner1561?.(f,byId.get(id)));if(ids.length===1)ownerMap.set(f.id,ids[0]);});
    // A historical owner may remain linked to the fruit in the encyclopedia.
    // Don't let the old question generator fall back to the former owner.
    P.chars=P.chars.map(c=>new Proxy(c,{get:function(t,k){
      if(k==='fruit_article_id'||k==='fruit2_article_id'){
        var v=t[k];return ownerMap.get(v)===t.id?v:'';
      }
      return Reflect.get(t,k,t);
    }}));
    P.byId=Object.fromEntries(P.chars.map(c=>[c.id,c]));
    P.fruits=P.fruits.map(f=>new Proxy(f,{get:function(t,k){
      if(k==='owner'){
        return ownerMap.get(t.id)||'';
      }
      return Reflect.get(t,k,t);
    }}));
    P.rewards=P.rewards.filter(r=>available('reward',r)&&P.byId[r.character_id]);
  }
  function installQuestions(){
    var D=W.__wikiQuizDebug;if(!D||wrapped)return;
    wrapped=true;
    D.types.forEach(function(def){var old=def.fn;def.fn=function(P,target){
      cleanPool(P);
      // When repeating an error, rebind to the current projection.
      if(target){var list=def.cat==='fruit'?P.fruits:def.cat==='story'?P.arcs:def.cat==='reward'?P.rewards:def.cat==='useful'?P.useful:P.chars;
        target=list.find(x=>x.id===target.id);if(!target)return null;}
      var q=old.call(this,P,target);if(!q)return null;
      if(def.id==='fruit_owner'||def.id==='fruit_of_char'){
        var c=def.id==='fruit_owner'?P.byId[q.opts?.[q.ans]?.id]:P.chars.find(x=>q.link?.id===x.id);
        // fruit_of_char's link is to the fruit, not necessarily to its owner;
        // use the same unique owner as the old generator when no character ID.
        if(!c)c=P.chars.find(x=>x.id===q.rec?.owner)||P.chars.find(x=>[x.fruit_article_id,x.fruit2_article_id].includes(q.rec?.id));
        if(!c||!W.__wkQuizOwner1561?.(q.rec,c))return null;
      }
      if(def.id==='arc_photo'&&q.rec&&!W.__wkStoryTextOpen1560?.(q.rec))return null;
      return q;
    };});
    var meta=W.__wikiQuizMeta;if(meta&&typeof meta.recName==='function'){
      var oldName=meta.recName;meta.recName=function(qid,rid){var cat=meta.qCat(qid),t=cat==='ship'?'character':cat;
        if(!['character','fruit','story','reward','useful'].includes(t)||!W.__wkPublicRecord1560?.(t,rid))return 'Скрытая статья';
        var v=oldName.apply(this,arguments);return v&&v!==String(rid)?v:'Статья';};
    }
  }
  // The legacy exam start is synchronous. Redispatch only these two buttons
  // within the historical scope; restore the reading progress in finally.
  document.addEventListener('click',function(e){
    if(insideExam||refreshing)return;
    var b=e.target.closest?.('#wkCabinPaneQuiz [data-ex-go],#wkCabinPaneQuiz [data-ex-again]');if(!b||b.disabled)return;
    var id=b.getAttribute('data-ex-go')||lastArc;if(!id||!W.__wkWithExamScope1561)return;
    e.preventDefault();e.stopImmediatePropagation();insideExam=true;
    try{W.__wkWithExamScope1561(id,function(){lastArc=id;b.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,view:W}));});}finally{insideExam=false;}
  },true);
  // The original timer/async image callback is stopped by rendering a new host.
  // If the pane was not opened yet, reset on the next normal render.
  function refresh(){
    var ctx=current();if(ctx===previous)return;previous=ctx;dirty=true;lastArc='';
    var p=actualPane();if(!p)return;
    if(p.querySelector('[data-qz]')&&renderQuiz){
      renderQuiz(p);resetPlay(p);
    }
  }
  // The internal view switch calls its private render; reset before it can
  // present a previous question if the reader changed progress in exam/stats.
  document.addEventListener('click',function(e){
    if(refreshing)return;
    if(e.target.closest?.('#wkCabinPaneQuiz [data-view="play"]'))resetPlay(actualPane());
  });
  W.__wkQuizRefresh1561=refresh;
  W.__wkQuizFinish1561=function(){if(U&&originalRaw)U.rawOf=originalRaw;installQuestions();if(!renderQuiz)protectRegistration();};
  W.addEventListener('storage',function(e){if(!e.key||e.key==='onePieceWikiSpoilerProgressV1'||e.key==='onePieceWikiFilmProgressV1')refresh();});
  W.addEventListener('wiki:spoiler-progress-restored',refresh);
  document.addEventListener('wiki:film-progress-updated',refresh);
  document.addEventListener('wiki:spoiler-audit-mode-changed',refresh);
})();
