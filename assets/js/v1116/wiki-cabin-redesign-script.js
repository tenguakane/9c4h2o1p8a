/* wk-static-js v1116: wiki-cabin-redesign-script */

(function(){ var $$ = __wkU.qa; var $ = __wkU.q;
if(window.__wikiCabinRedesign)return;window.__wikiCabinRedesign=1;
var TK='onePieceWikiVisitTimesV1';
try{ if(typeof recordRecentVisit==='function'&&!recordRecentVisit.__w){
  var orig=recordRecentVisit,w=function(t,i){try{var m=JSON.parse(localStorage.getItem(TK)||'{}');m[t+':'+i]=Date.now();localStorage.setItem(TK,JSON.stringify(m));}catch(e){}return orig.apply(this,arguments);};
  w.__w=1;window.recordRecentVisit=w;} }catch(e){}


function ago(ts){var d=(Date.now()-ts)/1000;if(d<60)return'только что';if(d<3600)return Math.floor(d/60)+' мин назад';if(d<86400)return Math.floor(d/3600)+' ч назад';if(d<172800)return'вчера';return Math.floor(d/86400)+' дн назад';}
var sec=$('#favoritesSection');if(!sec)return;
// шестерёнка для темы: окно живёт в <body>, чтобы шапка его не обрезала
var hero=$('.cabin-hero',sec),ctl=hero&&$('.cabin-theme-control',hero);
if(hero&&ctl&&!$('.wiki-theme-gear',hero)){
  var g=document.createElement('button');g.type='button';g.className='wiki-theme-gear';g.title='Тема оформления';g.setAttribute('aria-label','Тема оформления');g.setAttribute('aria-expanded','false');g.textContent='⚙';
  hero.appendChild(g);
  var pop=document.createElement('div');pop.className='wiki-theme-pop';pop.setAttribute('role','dialog');pop.setAttribute('aria-label','Тема оформления');
  var lab=document.createElement('span');lab.className='wiki-theme-pop-label';lab.textContent='Тема';pop.appendChild(lab);
  var sw=$('.theme-switcher',ctl);if(sw)pop.appendChild(sw);
  document.body.appendChild(pop);
  var close=function(){pop.classList.remove('open');g.setAttribute('aria-expanded','false');};
  g.addEventListener('click',function(e){e.stopPropagation();if(pop.classList.contains('open'))return close();
    pop.classList.add('open');g.setAttribute('aria-expanded','true');
    var r=g.getBoundingClientRect(),w=pop.offsetWidth;
    pop.style.left=Math.max(8,Math.min(r.right-w,window.innerWidth-w-8))+'px';pop.style.top=(r.bottom+8)+'px';});
  document.addEventListener('click',function(e){if(!pop.contains(e.target))close();});
  document.addEventListener('keydown',function(e){if(e.key==='Escape')close();});
  window.addEventListener('resize',close);window.addEventListener('scroll',close,{passive:true});
}
// блок «Продолжить»
var strip=document.createElement('section');strip.className='wiki-continue';strip.setAttribute('aria-label','Продолжить');
var anchor=$('.cabin-search-block',sec)||$('.cabin-subnav',sec);
if(anchor)anchor.parentNode.insertBefore(strip,$('.cabin-subnav',sec)||anchor.nextSibling);
var sig='';
function esc(t){return String(t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function buildStrip(){
  var items=[],card=$('#recentVisitsList>.character-item'),arc=$('.voyage-arcs .voyage-arc');
  if(card){var t=$('.card-title,.character-name',card),im=$('img',card);
    items.push({k:'v',label:'Продолжить',title:t?t.textContent.trim():'Последняя статья',img:im?im.getAttribute('src'):'',icon:'📖',sub:''});}
  if(arc){var n=$('.voyage-arc-name',arc),r=$('.voyage-arc-range',arc);
    items.push({k:'a',label:arc.getAttribute('data-status')==='current'?'Текущая арка':'Следующая арка',title:n?n.textContent.trim():'',img:'',icon:'🧭',sub:r?r.textContent.trim():''});}
  var ns=JSON.stringify(items);if(ns===sig)return;sig=ns;
  strip.innerHTML=items.map(function(it){return '<button type="button" class="wiki-continue-card" data-wk="'+it.k+'"><span class="wiki-continue-thumb">'+(it.img?'<img src="'+esc(it.img)+'" alt="">':it.icon)+'</span><span class="wiki-continue-text"><small>'+esc(it.label)+'</small><strong>'+esc(it.title)+'</strong>'+(it.sub?'<span>'+esc(it.sub)+'</span>':'')+'</span><span class="wiki-continue-go" aria-hidden="true">→</span></button>';}).join('');
}
strip.addEventListener('click',function(e){var b=e.target.closest('.wiki-continue-card');if(!b)return;
  var t=b.getAttribute('data-wk')==='v'?$('#recentVisitsList>.character-item'):$('.voyage-arcs .voyage-arc .voyage-arc-open');if(t)t.click();});
// превью в папках избранного
function stacks(){$$('.favorite-category-group',sec).forEach(function(gp){
  var f=$('.favorite-category-folder',gp);if(!f||$('.wiki-fav-stack',f))return;
  var imgs=$$('.favorite-category-items img',gp).slice(0,4);if(!imgs.length)return;
  var st=document.createElement('span');st.className='wiki-fav-stack';st.setAttribute('aria-hidden','true');
  imgs.forEach(function(i){var c=document.createElement('img');c.src=i.currentSrc||i.src;c.alt='';c.loading='lazy';c.onerror=function(){c.remove();};st.appendChild(c);});
  var meta=$('.card-meta-right',f);f.insertBefore(st,meta||f.lastChild);});}
// время посещений
function times(){var m={};try{m=JSON.parse(localStorage.getItem(TK)||'{}');}catch(e){}
  $$('#recentVisitsList>.character-item').forEach(function(c){var b=$('[data-favorite-type]',c);if(!b)return;
    var ts=m[b.getAttribute('data-favorite-type')+':'+b.getAttribute('data-favorite-id')];if(!ts)return;
    var l=$('.wiki-visit-time',c),txt=ago(ts);
    if(!l){l=document.createElement('span');l.className='wiki-visit-time';c.appendChild(l);}if(l.parentNode!==c)c.appendChild(l);
    if(l.textContent!==txt)l.textContent=txt;});}
// очистка истории
function clearBtn(){var h=$('#cabinPaneHistory .cabin-panel-head');if(!h)return;
  /* Кнопка могла попасть в HTML из сохранённой страницы — тогда обработчика у неё нет. Подключаем один раз. */
  var b=$('.wiki-clear-history',h);
  if(!b){b=document.createElement('button');b.type='button';b.className='wiki-clear-history';b.textContent='Очистить';h.appendChild(b);}
  if(!b.__wkB){b.__wkB=1;b.addEventListener('click',function(){if(!confirm('Очистить историю посещений?'))return;
    try{recentVisits=[];saveRecentVisits();renderRecentVisits();localStorage.removeItem(TK);}catch(e){console.warn(e);}});}
  var empty=false;try{empty=!(Array.isArray(recentVisits)&&recentVisits.length);}catch(e){}
  if(b.disabled!==empty)b.disabled=empty;}
function tidy(){$$('#recentVisitsList .card-title').forEach(function(t){
  if(t.children.length)return;var x=t.textContent,m=x.match(/^\s*\p{Extended_Pictographic}\uFE0F?\s*/u);
  if(m&&x.slice(m[0].length).trim())t.textContent=x.slice(m[0].length);});}
var raf=0;
function refresh(){raf=0;try{tidy();buildStrip();stacks();times();clearBtn();}catch(e){console.warn('cabin',e);}}
new MutationObserver(function(ms){
  if(ms.every(function(m){return strip.contains(m.target);}))return;
  if(!raf)raf=requestAnimationFrame(refresh);
}).observe(sec,{childList:true,subtree:true});
refresh();
})();
