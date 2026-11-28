/* wk-static-js v1122: wk-art2 */

(function(){
  'use strict'; var $$ = __wkU.qa; var $ = __wkU.q;
  
  
  function T(e){return String(e&&e.textContent||'').replace(/\s+/g,' ').trim();}
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  var SAGA=null;
  function sagaOf(name){
    if(!SAGA){SAGA={};try{(storyArcs||[]).forEach(function(a){if(a&&a.name&&!SAGA[T({textContent:a.name})])SAGA[String(a.name).trim()]=a.saga||'';});}catch(e){}}
    return SAGA[String(name).trim()]||'';
  }

  /* 1. история по сагам */
  function groupHistory(root){
    $$('.wk-arcs',root).forEach(function(sec){
      var items=$$(':scope > .wk-arc-item',sec); if(!items.length)return;
      var groups=[],cur=null;
      items.forEach(function(it){
        var h=$('h3',it),sg=sagaOf(T(h))||'Прочее';
        if(!cur||cur.n!==sg){cur={n:sg,els:[]};groups.push(cur);} cur.els.push(it);
      });
      groups.forEach(function(g,i){
        var d=document.createElement('details');d.className='wk-sgd';if(i===groups.length-1)d.open=true;
        var col=getComputedStyle(g.els[0]).borderLeftColor;
        var sm=document.createElement('summary');
        sm.innerHTML='<i style="background:'+col+'"></i><b>'+esc(g.n)+'</b><span>'+g.els.length+' '+(g.els.length%10===1&&g.els.length!==11?'арка':(g.els.length%10>=2&&g.els.length%10<=4&&(g.els.length<10||g.els.length>20)?'арки':'арок'))+'</span>';
        d.appendChild(sm);
        g.els[0].before(d); g.els.forEach(function(e){d.appendChild(e);});
      });
    });
  }

  /* 2. досье персонажа */
  function entryName(sel,root){var e=$(sel+' .article-object-name',root);return e?T(e):'';}
  function dossier(root){
    if(!root.classList.contains('wk-art-character'))return;
    var hero=$('.article-hero-layout',root),media=hero&&$('.article-hero-media',hero),det=hero&&$('.article-hero-details',hero);
    if(!media||!det)return;
    var nick=$('.nickname',root),status=$('.character-article-status-list',det),log=$('.wk-log',det);
    var cur=$('.character-reward-card.is-current',root)||$('.character-reward-card',root),bounty='';
    if(cur){var t=T(cur),m=t.match(/(\d[\d\s ]{4,}\d)/),top=t.match(/Место в топе:\s*(\d+)\s*из\s*(\d+)/);if(m)bounty=m[1].replace(/\s+/g,' ')+' ฿'+(top?' · №'+top[1]+' в топе':'');}
    var rows=[
      ['Прозвище',nick?esc(T(nick)):'',''],
      ['Статус',status?status.innerHTML:'','',1],
      ['Команда',esc(entryName('.character-flag-section',root)),'.character-flag-section'],
      ['Плод',esc(entryName('.character-fruits-section',root)),'.character-fruits-section'],
      ['Награда',esc(bounty),'.character-rewards-section'],
      ['Первое появление',log?esc(T(log)):'','']
    ].filter(function(r){return r[1];});
    var sig=rows.map(function(r){return r[0]+r[1];}).join('|');
    var old=$('.wk-dos',media);
    if(old&&old.getAttribute('data-sig')===sig)return;
    if(old)old.remove();
    var tb=document.createElement('table');tb.className='wk-dos';tb.setAttribute('data-sig',sig);
    tb.innerHTML=rows.map(function(r,i){return '<tr'+(r[2]?' data-go="'+r[2]+'" class="go"':'')+'><th>'+r[0]+'</th><td>'+r[1]+'</td></tr>';}).join('');
    tb.addEventListener('click',function(e){var tr=e.target.closest('tr[data-go]');if(!tr)return;var s=$(tr.getAttribute('data-go'),root);if(s)s.scrollIntoView({behavior:'smooth',block:'start'});});
    media.appendChild(tb);
    root.classList.add('wk-dos-on');
    if(innerWidth>900){media.style.setProperty('position','sticky','important');media.style.setProperty('top','84px','important');}
    $$('.article-info-block',det).forEach(function(b){b.classList.add('wk-dos-hide');});
    if(nick)nick.classList.add('wk-dos-hide');
  }

  /* 3. оглавление: подсветка текущего раздела */
  function spy(root){
    var toc=$(':scope > .wk-toc',root);if(!toc)return;
    var links=$$('a',toc);if(!links.length)return;
    var secs=$$('.article-section,.description-section,.wk-arcs',root);
    var act=null;
    links.forEach(function(a){
      var name=T(a).toLowerCase(),sec=secs.filter(function(s){var h=$('h2',s);return h&&T(h).toLowerCase().indexOf(name.slice(0,10))===0;})[0];
      a.__sec=sec||null;
    });
    links.forEach(function(a){if(a.__sec&&a.__sec.getBoundingClientRect().top<150)act=a;});
    links.forEach(function(a){a.classList.toggle('wk-on',a===act);});
  }

  /* 4. «Назад» и соседи в одну строку, одно меню «Править» */
  function topbar(art){
    var tb=$(':scope > .article-topbar',art);if(!tb||tb.__wk)return;
    var row=$(':scope > .wk-crumb-row',art),nav=row&&$('.article-nav',row);
    var back=$('.back-button',tb);
    if(nav&&back){back.after(nav);row.classList.add('wk-crumb-off');row.style.setProperty('display','none','important');}
    var ed=$(':scope > .wk-article-edit:not(.wk-al-btn)',tb),al=$(':scope > .wk-al-btn',tb),ie=$(':scope > .wk-ie-btn',tb);
    var items=[[ed,'В редакторе'],[ie,'Прямо в статье'],[al,'Автоссылки']].filter(function(x){return x[0];});
    tb.__wk=1;
    if(!items.length)return;
    var w=document.createElement('div');w.className='wk-editmenu';
    var b=document.createElement('button');b.type='button';b.className='wk-editmenu-btn';b.textContent='✎ Править ▾';
    var m=document.createElement('div');m.className='wk-editmenu-pop';m.hidden=true;
    items.forEach(function(x){
      var i=document.createElement('button');i.type='button';i.textContent=x[1];
      i.addEventListener('click',function(){m.hidden=true;x[0].click();});
      m.appendChild(i); x[0].classList.add('wk-edit-src'); x[0].style.setProperty('display','none','important');
    });
    b.addEventListener('click',function(e){e.stopPropagation();m.hidden=!m.hidden;});
    // Меню закрываются одним делегированным обработчиком ниже.
    w.appendChild(b);w.appendChild(m);tb.appendChild(w);
  }

  document.addEventListener('click',function(){ $$('.wk-editmenu-pop:not([hidden])').forEach(function(m){m.hidden=true;}); });

  /* 5. плод: владелец в шапке, шкала короче */
  function fruit(root){
    if(!root.classList.contains('wk-art-fruit'))return;
    var det=$('.article-hero-details',root),card=$('.wk-owner-card',root),sec=card&&card.closest('.wk-owner');
    if(det&&card&&sec&&!$('.wk-owner-blk',det)){
      var blk=document.createElement('div');blk.className='article-section article-info-block wk-owner-blk';
      blk.innerHTML='<h2>Владелец</h2>';blk.appendChild(card);
      var first=$('.article-info-block',det);if(first)first.after(blk);else det.prepend(blk);
      sec.classList.add('wk-dos-hide');
      det.style.setProperty('grid-template-columns','repeat(3,minmax(0,1fr))','important');
      var pill=$('.wk-owner-pill',root);if(pill)pill.classList.add('wk-dos-hide');
    }
  }
  function appear(root){
    $$('.wk-appear-note:not(.wk-short)',root).forEach(function(n){
      var full=T(n),b=$('b',n);if(!b)return;
      var short=T(b).replace(/^Глава\s*/,'гл. ').replace(/^Эпизод\s*/,'сер. ');
      n.classList.add('wk-short');n.setAttribute('title',full);n.textContent=short;
    });
  }

  function tick(){
    $$('.article').forEach(function(a){
      if(!a.getClientRects().length)return;
      if(a.style.getPropertyValue('overflow')!=='clip')a.style.setProperty('overflow','clip','important');
      topbar(a);
      var nt=$('.article-nav-title',a);if(nt&&(nt.style.getPropertyValue('display')!=='none'||nt.style.getPropertyPriority('display')!=='important'))nt.style.setProperty('display','none','important');
      $$('.article-topbar .article-nav-buttons button',a).forEach(function(b){if(b.__wk)return;b.__wk=1;[['padding','7px 12px'],['min-height','0'],['height','auto'],['font-size','13px'],['flex-direction','row'],['gap','6px']].forEach(function(p){b.style.setProperty(p[0],p[1],'important');});});
      var root=$(':scope > .wk-art',a);if(!root)return;
      groupHistory(root);dossier(root);fruit(root);appear(root);spy(root);
    });
  }
  function safeTick1122(){try{tick();}catch(e){console.warn('wk-art2',e);}}
  var uiTimer1122 = null;
  function uiVisibility1122() {
    if (document.hidden) { if (uiTimer1122 !== null) clearInterval(uiTimer1122); uiTimer1122 = null; return; }
    if (uiTimer1122 !== null) return;
    
    safeTick1122(); uiTimer1122 = setInterval(safeTick1122, 500);
  }
  document.addEventListener('visibilitychange', uiVisibility1122); uiVisibility1122();
})();
