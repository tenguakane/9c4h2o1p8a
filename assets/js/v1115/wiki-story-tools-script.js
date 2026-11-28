/* wk-static-js v1115: wiki-story-tools-script */

(function(){ var $$ = __wkU.qa; var $ = __wkU.q;
if(window.__wikiStoryTools)return;window.__wikiStoryTools=1;
var sec=document.getElementById('storySection');if(!sec)return;

function esc(t){return String(t==null?'':t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function visArcs(){try{return storyArcs.filter(function(a){return !(window.__wikiIsSpoilerActive?window.__wikiIsSpoilerActive(a,'story'):a.__wikiSpoiler);});}catch(e){return [];}}
function prog(k){try{return storyOngoingProgressValue(k)||0;}catch(e){return 0;}}
function segs(v){try{return parseStoryRangeSegments(v)||[];}catch(e){return [];}}
function cnt(g){return g.reduce(function(s,r){return s+r.end-r.start+1;},0);}
function cov(g,p){return g.reduce(function(s,r){return s+Math.max(0,Math.min(r.end,p)-r.start+1);},0);}
function fmt(g){if(!g.length)return '—';var a=g[0].start,b=g[g.length-1].end;return (a===b?a:a+'–'+b)+(g.length>1?' (с пропусками)':'');}
var S={},order=[],maxSize=1,F={k:'all',unf:false},panel='',mode='c';
function info(a){var cs=segs(a.chapters),es=segs(a.episodes),mt=cnt(cs),at=cnt(es),mc=(window.__wikiIsArcSkipped&&window.__wikiIsArcSkipped(a.id,'manga'))?0:cov(cs,prog('chapter')),ac=(window.__wikiIsArcSkipped&&window.__wikiIsArcSkipped(a.id,'anime'))?0:cov(es,prog('episode')),t=[];
  if(!a.movie){if(mt)t.push([mc,mt]);if(at)t.push([ac,at]);}
  var st='none';if(t.length){st=t.every(function(x){return x[0]>=x[1];})?'done':(t.some(function(x){return x[0]>0;})?'current':'upcoming');}
  return {a:a,cs:cs,es:es,mt:mt,at:at,mc:mc,ac:ac,st:st,mp:mt?mc/mt:null,ap:at?ac/at:null,size:mt||Math.round(at*0.7)};}
function compute(){S={};order=[];maxSize=1;visArcs().forEach(function(a){var i=info(a);S[a.id]=i;order.push(i);if(!a.movie&&i.size>maxSize)maxSize=i.size;});}
function rowId(r){var id=r.getAttribute('data-story-arc-id');if(id)return id;var m=(r.getAttribute('onclick')||'').match(/openStoryArticle\('([^']+)'/);return m?m[1]:'';}
function bars(mp,ap){var h='';if(mp!=null)h+='<b class="m"><i style="width:'+Math.round(mp*100)+'%"></i></b>';if(ap!=null)h+='<b class="a"><i style="width:'+Math.round(ap*100)+'%"></i></b>';return h?'<span class="wso-bars">'+h+'</span>':'';}
function pct(x){return x==null?'':Math.round(x*100)+'%';}
function setOv(el,sig,html){var ov=$('.wiki-story-ov',el);if(!ov){ov=document.createElement('span');ov.className='wiki-story-ov';ov.setAttribute('aria-hidden','true');el.appendChild(ov);}
  if(ov.getAttribute('data-sig')!==sig){ov.setAttribute('data-sig',sig);ov.innerHTML=html;}}
function decorate(){
  $$('#storyList .story-arc-child .story-saga-item').forEach(function(r){var i=S[rowId(r)];if(!i)return;
    r.setAttribute('data-wiki-state',i.st);r.setAttribute('data-wiki-kind',i.a.filler?'filler':(i.a.movie?'movie':'canon'));
    var tip=[];if(i.mp!=null)tip.push('📖 '+pct(i.mp));if(i.ap!=null)tip.push('📺 '+pct(i.ap));
    r.removeAttribute('title');
    var dot=(i.st==='done'||i.st==='current')?'<i class="wso-dot '+i.st+'"></i>':'';
    // Верхняя полоска размера арки убрана; оставляем только индикатор состояния.
    setOv(r,i.st+'|'+pct(i.mp)+'|'+pct(i.ap),dot);});
  $$('#storyList .story-saga-folder').forEach(function(f){var n=f.getAttribute('data-story-saga'),mt=0,mc=0,at=0,ac=0;
    order.forEach(function(i){if(!i.a.movie&&(i.a.saga||'Без саги')===n){mt+=i.mt;mc+=i.mc;at+=i.at;ac+=i.ac;}});
    var ov=$('.wiki-story-ov',f);if(ov)ov.remove();});
}
function passes(i){var a=i.a;if(F.k==='canon'&&(a.filler||a.movie))return false;if(F.k==='filler'&&!a.filler)return false;if(F.k==='movie'&&!a.movie)return false;if(F.k==='key'&&!a.key)return false;if(F.unf&&i.st==='done')return false;return true;}
function active(){return F.k!=='all'||F.unf;}
function applyFilter(){
  $$('#storyList .story-arc-child').forEach(function(sh){var r=$('.story-saga-item',sh),i=r&&S[rowId(r)];sh.classList.toggle('wst-hide',!!(active()&&i&&!passes(i)));});
  var any=false;$$('#storyList .story-saga-group').forEach(function(g){var sh=$$('.story-arc-child',g),vis=sh.some(function(x){return !x.classList.contains('wst-hide');});any=any||vis;g.classList.toggle('wst-hide',active()&&sh.length>0&&!vis);});
  var em=$('.wst-empty',tools);em.hidden=!(active()&&!any&&$('#storyList .story-saga-group'));
  /* В режиме одной саги другие саги скрыты, поэтому проверяем, осталось ли что-то именно на экране. */
  var lst=document.getElementById('storyList'), note=document.getElementById('wkStoryFilterEmpty');
  if(lst){
    var shown=$$('#storyList .story-arc-child').some(function(x){return x.offsetParent!==null;});
    var need=active()&&!shown&&$$('#storyList .story-arc-child').length>0;
    if(need&&!note){note=document.createElement('div');note.id='wkStoryFilterEmpty';note.className='wk-story-fempty';note.innerHTML='<p>Под выбранные фильтры здесь ничего не подходит.</p><button type="button" class="wst-btn">Сбросить фильтры</button>';note.querySelector('button').addEventListener('click',function(){F.k='all';F.unf=false;filtersChanged();});lst.parentNode.insertBefore(note,lst.nextSibling);}
    if(note)note.hidden=!need;
  }
}
function expand(names){try{names.forEach(function(n){storyExpandedSagas.add(n);});renderStoryAccordionFinal();if(typeof syncUrl==='function')syncUrl();}catch(e){}}
function goArc(id){var i=S[id];if(!i)return;var sg=i.a.saga||'Без саги';try{if(!storyExpandedSagas.has(sg))expand([sg]);}catch(e){}
  requestAnimationFrame(function(){var r=$$('#storyList .story-saga-item').filter(function(x){return rowId(x)===id;})[0];if(r){r.scrollIntoView({behavior:'smooth',block:'center'});r.classList.add('wst-flash');setTimeout(function(){r.classList.remove('wst-flash');},1500);}});}
function goSaga(n){try{if(!storyExpandedSagas.has(n))expand([n]);}catch(e){}
  requestAnimationFrame(function(){var f=$$('#storyList .story-saga-folder').filter(function(x){return x.getAttribute('data-story-saga')===n;})[0];if(f)f.scrollIntoView({behavior:'smooth',block:'start'});});}
function trackArc(kind){var p=prog(kind),k=kind==='chapter'?'cs':'es';if(!p)return null;
  var c=order.filter(function(i){return !i.a.movie&&i[k].length;}).sort(function(a,b){return a[k][0].start-b[k][0].start;});
  return c.filter(function(i){return i[k][i[k].length-1].end>=p;})[0]||null;}
function here0(){var m=trackArc('chapter'),a=trackArc('episode'),cur=order.filter(function(i){return i.st==='current';})[0]||order.filter(function(i){return i.st==='upcoming';})[0],h='<span class="wst-here-t">Вы здесь</span>';
  if(!prog('chapter')&&!prog('episode'))return h+'<span class="wst-note">Прогресс не задан — укажите его в настройках спойлеров.</span>';
  if(m)h+='<button type="button" data-act="arc" data-id="'+esc(m.a.id)+'">📖 Гл. '+prog('chapter')+' · '+esc(m.a.name)+'</button>';
  if(a)h+='<button type="button" data-act="arc" data-id="'+esc(a.a.id)+'">📺 Сер. '+prog('episode')+' · '+esc(a.a.name)+'</button>';
  if(cur)h+='<button type="button" class="primary" data-act="arc" data-id="'+esc(cur.a.id)+'">К текущей арке →</button>';return h;}
function here(){var h=here0();if(active()){var nm={canon:'Канон',filler:'Филлеры',movie:'Фильмы',key:'Ключевые'},t=[];if(F.k!=='all')t.push(nm[F.k]);if(F.unf)t.push('без пройденного');h+='<button type="button" class="wst-active" data-act="reset">Фильтр: '+t.join(' · ')+' ✕</button>';}return h;}
function badge(){var b=document.getElementById('storyFiltersButton');if(!b)return;var n=(F.k!=='all'?1:0)+(F.unf?1:0),x=b.querySelector('.wst-badge');if(!n){if(x)x.remove();return;}if(!x){x=document.createElement('span');x.className='wst-badge';b.appendChild(x);}x.textContent=n;}
function color(n){var f=$$('#storyList .story-saga-folder').filter(function(x){return x.getAttribute('data-story-saga')===n;})[0];
  var c=f?getComputedStyle(f).getPropertyValue('--story-accent').trim():'';return c||'#64748b';}
function sagas(){var o=[],seen={};visArcs().forEach(function(a){var n=a.saga&&a.saga!=='Нет'?a.saga:'Без саги';if(!seen[n]){seen[n]=1;o.push(n);}});return o;}
function nav(){}
function stats(){}
function convert(m,n){var k=m==='c'?'cs':'es',out=[];
  order.forEach(function(i){if(i.a.movie)return;i[k].forEach(function(r){if(n>=r.start&&n<=r.end&&out.indexOf(i)<0)out.push(i);});});
  if(!out.length)return '<div class="muted">Номер не найден в заполненных арках (арки без диапазонов не учитываются).</div>';
  return out.map(function(i){var o=m==='c'?i.es:i.cs;return '<div class="res"><strong>'+esc(i.a.name)+'</strong><span class="muted">'+esc(i.a.saga||'')+'</span><span>📖 гл. '+fmt(i.cs)+'</span><span>📺 сер. '+fmt(i.es)+'</span><button type="button" class="wst-btn" data-act="arc" data-id="'+esc(i.a.id)+'">Показать в списке</button></div>';}).join('');}
function merge(r){r.sort(function(a,b){return a.start-b.start||a.end-b.end;});var o=[];r.forEach(function(x){var l=o[o.length-1];if(l&&x.start<=l.end+1)l.end=Math.max(l.end,x.end);else o.push({start:x.start,end:x.end});});return o;}
function nofill(upTo){var ok=[],all=0,fl=0,miss=0,pe=prog('episode');
  order.forEach(function(i){if(i.a.movie)return;if(!i.es.length){miss++;return;}all+=i.at;if(i.a.filler)fl+=i.at;else i.es.forEach(function(r){ok.push({start:r.start,end:r.end});});});
  var g=merge(ok);if(upTo&&pe)g=g.map(function(r){return {start:r.start,end:Math.min(r.end,pe)};}).filter(function(r){return r.end>=r.start;});
  return {text:g.map(function(r){return r.start===r.end?r.start:r.start+'-'+r.end;}).join(', '),n:cnt(g),all:all,fl:fl,miss:miss};}
function copy(t,ta){try{navigator.clipboard.writeText(t).catch(function(){ta.select();document.execCommand('copy');});}catch(e){ta.select();try{document.execCommand('copy');}catch(_){}}}
var tlSig='';function tl(){var by={},names=[];order.forEach(function(i){if(i.a.movie)return;var n=i.a.saga||'Без саги';if(!by[n]){by[n]=[];names.push(n);}by[n].push(i);});
  var sig=order.map(function(i){return i.a.id+i.st;}).join();if(sig===tlSig)return;tlSig=sig;
  $('.wtl',tools).innerHTML=names.map(function(n){var c=color(n);return '<div class="wtl-saga"><div class="wtl-lab">'+esc(n)+'</div><div class="wtl-row">'+by[n].map(function(i){return '<button type="button" class="wtl-b" style="width:'+Math.max(10,Math.round(i.size*2))+'px;--c:'+esc(c)+'" data-act="arc" data-id="'+esc(i.a.id)+'" data-st="'+i.st+'" data-k="'+(i.a.filler?'filler':'canon')+'" title="'+esc(i.a.name)+(i.mt?' · гл. '+i.mt:'')+(i.at?' · сер. '+i.at:'')+'"></button>';}).join('')+'</div></div>';}).join('');}
// каркас
/* Сохранённый снимок страницы уже содержит неактивные копии этих блоков — убираем их, чтобы не было дублей. */
Array.prototype.forEach.call(document.querySelectorAll('#wikiStoryTools,#wikiStoryHere'),function(n){n.remove();});
var tools=document.createElement('div');tools.id='wikiStoryTools';
tools.innerHTML='<div class="wst-groups">'+'<div class="wst-g"><div class="wst-gl">Тип арок</div><div class="wst-segc"><button class="wst-chip on" data-k="all">Все</button><button class="wst-chip" data-k="canon">Канон</button><button class="wst-chip" data-k="filler">Филлеры</button><button class="wst-chip" data-k="movie">Фильмы</button><button class="wst-chip" data-k="key">Ключевые</button></div></div>'+'<div class="wst-g"><div class="wst-gl">Прогресс</div><button class="wst-chip wst-switch" data-unf="1" aria-pressed="false"><i></i>Скрыть пройденное</button></div>'+'<div class="wst-g"><div class="wst-gl">Инструменты</div><div class="wst-row"><button class="wst-btn" data-p="conv">Глава ⇄ серия</button><button class="wst-btn" data-p="nofill">🎞 Серии без филлеров</button></div></div>'+'</div>'+'<div class="wst-panel" data-pn="conv" hidden><div class="wst-conv"><span class="wst-seg"><button type="button" data-m="c" class="on">Глава</button><button type="button" data-m="e">Серия</button></span><input type="text" inputmode="numeric" placeholder="Номер, например 105" aria-label="Номер главы или серии"><button type="button" class="wst-btn" data-act="conv">Найти</button></div><div class="wst-out"></div></div>'+'<div class="wst-panel" data-pn="nofill" hidden><div class="wst-row"><label class="wst-note"><input type="checkbox" data-act="upto"> Только до моей серии</label><button type="button" class="wst-btn" data-act="copy">Копировать</button></div><textarea class="wst-ta" readonly aria-label="Серии без филлеров"></textarea><div class="wst-note wst-nf-note"></div></div>'+''+'<div class="wst-empty" hidden>Нет арок под выбранный фильтр.</div>';
var anchor=$('#storyFiltersPanel',sec)||$('#storyList',sec);if(!anchor)return;
var hereBox=document.createElement('div');hereBox.className='wst-here';hereBox.id='wikiStoryHere';anchor.parentNode.insertBefore(hereBox,anchor);
if(anchor.id==='storyFiltersPanel')anchor.appendChild(tools);else anchor.parentNode.insertBefore(tools,anchor);
var hereEl=hereBox,inp=$('.wst-conv input',tools),out=$('.wst-out',tools),ta=$('.wst-ta',tools);
function runConv(){var n=parseInt(inp.value,10);out.innerHTML=n>0?convert(mode,n):'<div class="muted">Введите номер.</div>';}
function runNofill(){var r=nofill($('[data-act="upto"]',tools).checked);ta.value=r.text||'—';
  $('.wst-nf-note',tools).textContent='Серий в списке: '+r.n+' из '+r.all+' (филлеров исключено: '+r.fl+').'+(r.miss?' Арок без данных об эпизодах пока не учтено: '+r.miss+'.':'');}
function showPanel(p){panel=(panel===p)?'':p;$$('.wst-panel',tools).forEach(function(x){x.hidden=x.getAttribute('data-pn')!==panel;});$$('[data-p]',tools).forEach(function(b){b.classList.toggle('on',b.getAttribute('data-p')===panel);});
  if(panel==='nofill')runNofill();if(panel==='conv')inp.focus();}
function onTools(e){var b=e.target.closest('button');if(!b||!(tools.contains(b)||hereBox.contains(b)))return;
  var act=b.getAttribute('data-act');
  if(b.hasAttribute('data-p'))return showPanel(b.getAttribute('data-p'));
  if(b.hasAttribute('data-k')&&b.classList.contains('wst-chip')){F.k=b.getAttribute('data-k');filtersChanged();return;}
  if(b.hasAttribute('data-unf')){F.unf=!F.unf;filtersChanged();return;}
  if(b.hasAttribute('data-m')){mode=b.getAttribute('data-m');$$('.wst-seg button',tools).forEach(function(x){x.classList.toggle('on',x===b);});if(inp.value)runConv();return;}
  if(act==='conv')return runConv();
  if(act==='arc')return goArc(b.getAttribute('data-id'));
  if(act==='saga')return goSaga(b.getAttribute('data-n'));
  if(act==='reset'){F.k='all';F.unf=false;return filtersChanged();}
  if(act==='copy')return copy(ta.value,ta);}
tools.addEventListener('click',onTools);hereBox.addEventListener('click',onTools);
tools.addEventListener('change',function(e){if(e.target.getAttribute('data-act')==='upto')runNofill();});
inp.addEventListener('keydown',function(e){if(e.key==='Enter')runConv();});
function filtersChanged(){$$('.wst-chip[data-k]',tools).forEach(function(c){c.classList.toggle('on',c.getAttribute('data-k')===F.k);});
  var u=$('[data-unf]',tools);u.classList.toggle('on',F.unf);u.setAttribute('aria-pressed',F.unf?'true':'false');
  if(active()){var set={};order.forEach(function(i){if(passes(i))set[i.a.saga||'Без саги']=1;});expand(Object.keys(set));}applyFilter();hereEl.innerHTML=here();badge();}
// поиск по номеру в строке поиска
var si=document.getElementById('storySearch');
if(si)si.addEventListener('input',function(){var v=si.value,m=v.match(/^\s*(гл|глава|ch|chapter)\.?\s*(\d+)\s*$/i),e2=v.match(/^\s*(сер|серия|эп|эпизод|ep|episode)\.?\s*(\d+)\s*$/i);
  var hit=m?['c',m[2]]:(e2?['e',e2[2]]:null);if(!hit)return;mode=hit[0];$$('.wst-seg button',tools).forEach(function(x){x.classList.toggle('on',x.getAttribute('data-m')===mode);});
  var fp=document.getElementById('storyFiltersPanel');if(fp&&fp.hidden&&typeof toggleSectionFilters==='function')toggleSectionFilters('story');if(panel!=='conv')showPanel('conv');inp.value=hit[1];runConv();});
// обновление
var raf=0,pSig='';
function refresh(){raf=0;try{compute();hereEl.innerHTML=here();stats();decorate();applyFilter();nav();if(panel==='nofill')runNofill();
  // Не раскрываем сагу автоматически при открытии вкладки «Сюжет».
  }catch(e){console.warn('story-tools',e);}try{lsMo&&lsMo.takeRecords();}catch(e){}}
function sched(){if(!raf)raf=requestAnimationFrame(refresh);}
var ls=$('#storyList');var lsMo=null;if(ls){lsMo=new MutationObserver(function(rs){if(rs.every(function(r){return r.target.closest&&r.target.closest('.sg-nav,.sg-head');}))return;sched();});lsMo.observe(ls,{childList:true,subtree:true});}
var st0=$('#storyStats');if(st0)new MutationObserver(sched).observe(st0,{childList:true,subtree:true,characterData:true});
function chk(){var p=prog('chapter')+'|'+prog('episode');if(p!==pSig){pSig=p;tlSig='';sched();}}
document.addEventListener('click',function(){setTimeout(chk,350);},true);document.addEventListener('visibilitychange',chk);window.addEventListener('storage',chk);
pSig=prog('chapter')+'|'+prog('episode');refresh();
})();
