/* wk-static-js v1116: wk-v594-js */

(function(){try{
var PR=['boxShadow','filter','opacity','outlineColor','backgroundColor','borderTopColor','textShadow','backgroundImage','transform'];
function path(e){var c=String(e.className&&e.className.baseVal!==undefined?e.className.baseVal:e.className||'').trim().split(/\s+/).slice(0,3).join('.');return e.tagName.toLowerCase()+(e.id?'#'+e.id:'')+(c?'.'+c:'')}
function short(v){v=String(v);return v.length>70?v.slice(0,67)+'…':v}
function lines(){try{var st=String(new Error().stack||'').split('\n').slice(3,8),o=[];st.forEach(function(l){var m=l.match(/(?:at\s+([^\s(]+)\s*\()?[^()\s]*?:(\d+):(\d+)\)?\s*$/);if(m&&o.length<3)o.push((m[1]&&m[1]!=='at'?m[1]+'@':'')+m[2])});return o.join('<')}catch(e){return '?'}}
function startTrace(sec){
 var cards=[].slice.call(sec.querySelectorAll('.character-item,.fruit-item,.useful-item,.story-saga-item,[class*="grid-card"]')).slice(0,80);
 var cset=new Set(cards),sset=new Set(cards.map(function(c){return c.style})),conts=new Set(cards.map(function(c){return c.parentElement}));
 var rec={},tl=[],t0=performance.now(),undo=[];
 function add(k,v){var r=rec[k]||(rec[k]={n:0,v:v});r.n++;var nw=Math.round(performance.now()-t0);if(tl.length<45&&!(window.__wkTl&&window.__wkTl[0]===k&&nw-window.__wkTl[1]<80)){tl.push(nw+'мс '+k.slice(0,90))}window.__wkTl=[k,nw]}
 var PROPS={'box-shadow':1,'background':1,'background-image':1,'background-color':1,'border-color':1,'color':1,'filter':1,'opacity':1,'transform':1};
 function wrapP(proto,name,fn){var o=proto[name];if(!o)return;proto[name]=fn(o);undo.push(function(){proto[name]=o})}
 wrapP(CSSStyleDeclaration.prototype,'setProperty',function(o){return function(p,v,pr){try{if(sset.has(this)&&PROPS[p])add('set '+p+' ← '+lines(),String(v).slice(0,50))}catch(e){}return o.apply(this,arguments)}});
 wrapP(CSSStyleDeclaration.prototype,'removeProperty',function(o){return function(p){try{if(sset.has(this)&&PROPS[p])add('remove '+p+' ← '+lines(),'')}catch(e){}return o.apply(this,arguments)}});
 wrapP(Element.prototype,'removeAttribute',function(o){return function(a){try{if(cset.has(this)&&(a==='style'||a==='class'))add('removeAttribute '+a+' ← '+lines(),'')}catch(e){}return o.apply(this,arguments)}});
 wrapP(Element.prototype,'setAttribute',function(o){return function(a,v){try{if(cset.has(this)&&(a==='style'||a==='class'))add('setAttribute '+a+' ← '+lines(),String(v).slice(0,50))}catch(e){}return o.apply(this,arguments)}});
 ['appendChild','insertBefore','removeChild','replaceChild'].forEach(function(n){wrapP(Node.prototype,n,function(o){return function(){try{if(conts.has(this))add('список.'+n+' ← '+lines(),'')}catch(e){}return o.apply(this,arguments)}})});
 ['append','prepend','replaceChildren'].forEach(function(n){wrapP(Element.prototype,n,function(o){return function(){try{if(conts.has(this))add('список.'+n+' ← '+lines(),'')}catch(e){}return o.apply(this,arguments)}})});
 try{var d=Object.getOwnPropertyDescriptor(Element.prototype,'innerHTML');var os=d.set;Object.defineProperty(Element.prototype,'innerHTML',{configurable:true,get:d.get,set:function(v){try{if(conts.has(this))add('список.innerHTML ← '+lines(),'')}catch(e){}return os.call(this,v)}});undo.push(function(){Object.defineProperty(Element.prototype,'innerHTML',d)})}catch(e){}
 function ev(e){try{var t=e.target;if(t&&cset.has(t))add(e.type+' '+(e.propertyName||e.animationName||''),'')}catch(x){}}
 ['transitionrun','animationstart'].forEach(function(n){document.addEventListener(n,ev,true);undo.push(function(){document.removeEventListener(n,ev,true)})});
 var mo=new MutationObserver(function(ms){ms.forEach(function(m){if(m.type==='attributes'&&cset.has(m.target))add('мутация '+m.attributeName,'');if(m.type==='childList'&&conts.has(m.target)&&(m.addedNodes.length||m.removedNodes.length))add('мутация список +'+m.addedNodes.length+' −'+m.removedNodes.length,'')})});
 conts.forEach(function(c){if(c)mo.observe(c,{childList:true});});cards.forEach(function(c){mo.observe(c,{attributes:true,attributeFilter:['style','class']})});
 return {stop:function(){mo.disconnect();undo.forEach(function(f){try{f()}catch(e){}});
  var k=Object.keys(rec).sort(function(a,b){return rec[b].n-rec[a].n}).slice(0,16).map(function(x){return rec[x].n+'× '+x+(rec[x].v?'   = '+rec[x].v:'')});
  return '\n\nКто меняет карточки ('+cards.length+' шт.):\n'+(k.join('\n')||'никто')+'\n\nХронология:\n'+(tl.join('\n')||'-')}}}
function probe(ms,done){
 var sec=document.querySelector('.section.active')||document.body;var TR=startTrace(sec);
 var els=[document.documentElement,document.body].concat([].slice.call(sec.querySelectorAll('*'))).filter(function(e){return e.nodeType===1&&(e.offsetParent||e===document.body||e===document.documentElement)}).slice(0,1400);
 var pseudo=els.filter(function(e){return /character|catalog|story|fruit|reward|useful|article|wk-cbg|wk-amb/.test(String(e.className&&e.className.baseVal!==undefined?e.className.baseVal:e.className))}).slice(0,300);
 var seen=new Map();
 function snap(){
  els.forEach(function(e){var c=getComputedStyle(e);PR.forEach(function(p){var v=c[p];var k=e;var m=seen.get(k)||{};var a=m[p]||(m[p]={vals:[],ch:0,last:null});if(a.last!==v){if(a.last!==null)a.ch++;a.last=v;if(a.vals.indexOf(v)<0&&a.vals.length<4)a.vals.push(v)}seen.set(k,m)})});
  pseudo.forEach(function(e){['::before','::after'].forEach(function(ps){var c=getComputedStyle(e,ps);if(c.content==='none'&&c.display==='inline')return;['opacity','boxShadow','filter','backgroundColor'].forEach(function(p){var v=c[p];var k=e;var m=seen.get(k)||{};var key=ps+p;var a=m[key]||(m[key]={vals:[],ch:0,last:null});if(a.last!==v){if(a.last!==null)a.ch++;a.last=v;if(a.vals.indexOf(v)<0&&a.vals.length<4)a.vals.push(v)}seen.set(k,m)})})});
 }
 snap();var n=0,step=140,total=Math.round(ms/step);
 var iv=setInterval(function(){snap();if(++n>=total){clearInterval(iv);
  var rows=[];seen.forEach(function(m,e){Object.keys(m).forEach(function(p){if(m[p].ch>=2&&m[p].vals.length>1)rows.push({n:m[p].ch,p:p,e:e,v:m[p].vals})})});
  rows.sort(function(a,b){return b.n-a.n});
  var grp={};rows.forEach(function(r){var k=r.p+' @ '+path(r.e);var g=grp[k]||(grp[k]={n:r.n,c:0,v:r.v});g.c++});
  var lnn=Object.keys(grp).slice(0,18).map(function(k){var g=grp[k];return g.n+'× '+k+(g.c>1?'  (×'+g.c+' шт.)':'')+'\n    '+short(g.v[0])+'  ↔  '+short(g.v[1])});
  var an={};try{document.getAnimations().forEach(function(a){var t=a.effect&&a.effect.target;var it=a.effect&&a.effect.getTiming().iterations;if(a.playState!=='running'||it!==Infinity)return;var k=(a.animationName||a.transitionProperty||'js')+' @ '+(t?path(t):'?');an[k]=(an[k]||0)+1})}catch(e){}
  var al=Object.keys(an).slice(0,14).map(function(k){return an[k]+'× '+k});
  done('Раздел: '+(sec.id||'?')+', элементов: '+els.length+'\n\nМеняется во времени:\n'+(lnn.join('\n')||'ничего не найдено')+'\n\nБесконечные анимации сейчас:\n'+(al.join('\n')||'нет')+TR.stop())}},step)}
function show(txt){var o=document.getElementById('wkProbeOv');if(o)o.remove();o=document.createElement('div');o.id='wkProbeOv';
 o.style.cssText='position:fixed;inset:0;z-index:2147483600;background:rgba(0,0,0,.72);display:flex;align-items:center;justify-content:center;padding:12px';
 o.innerHTML='<div style="max-width:min(760px,100%);max-height:88vh;display:flex;flex-direction:column;gap:8px;background:#0f172a;color:#e5e7eb;border:1px solid #475569;border-radius:14px;padding:14px"><b>Результат поиска пульсации</b><pre style="margin:0;overflow:auto;white-space:pre-wrap;word-break:break-word;font:12px/1.4 ui-monospace,monospace"></pre><div style="display:flex;gap:8px;justify-content:flex-end"><button type="button" data-cp style="padding:8px 14px;border-radius:10px">Копировать</button><button type="button" data-x style="padding:8px 14px;border-radius:10px">Закрыть</button></div></div>';
 o.querySelector('pre').textContent=txt;document.body.appendChild(o);
 o.addEventListener('click',function(e){if(e.target===o||e.target.closest('[data-x]'))o.remove();else if(e.target.closest('[data-cp]')){try{navigator.clipboard.writeText(txt)}catch(x){}}})}
window.__wkPulseProbe=function(ms){probe(ms||6000,show)};
/* v601: запись открытия набора — что именно пересобирает упаковку */
var PKARM=0;
function pkTrace(){
 var pane=document.getElementById('wkCabinPaneDeck');if(!pane){show('Колода не открыта');return}
 var t0=performance.now(),log=[],undo=[],last='';
 function L(s){if(log.length<70)log.push(Math.round(performance.now()-t0)+'мс '+s)}
 function d(n){return n&&n.nodeType===1?(n.tagName.toLowerCase()+(n.id?'#'+n.id:'')+'.'+String(n.className&&n.className.baseVal!==undefined?n.className.baseVal:n.className||'').trim().split(/\s+/).slice(0,2).join('.')):'#text'}
 function wrapP(proto,name,fn){var o=proto[name];if(!o)return;proto[name]=fn(o);undo.push(function(){proto[name]=o})}
 try{var de=Object.getOwnPropertyDescriptor(Element.prototype,'innerHTML'),os=de.set;Object.defineProperty(Element.prototype,'innerHTML',{configurable:true,get:de.get,set:function(v){try{if(pane.contains(this)||this===pane)L('innerHTML '+d(this)+' ← '+lines())}catch(e){}return os.call(this,v)}});undo.push(function(){Object.defineProperty(Element.prototype,'innerHTML',de)})}catch(e){}
 try{var dO=Object.getOwnPropertyDescriptor(Element.prototype,'outerHTML'),oo=dO.set;Object.defineProperty(Element.prototype,'outerHTML',{configurable:true,get:dO.get,set:function(v){try{if(pane.contains(this))L('outerHTML '+d(this)+' ← '+lines())}catch(e){}return oo.call(this,v)}});undo.push(function(){Object.defineProperty(Element.prototype,'outerHTML',dO)})}catch(e){}
 ['remove','replaceWith'].forEach(function(n){wrapP(Element.prototype,n,function(o){return function(){try{if(pane.contains(this))L(n+' '+d(this)+' ← '+lines())}catch(e){}return o.apply(this,arguments)}})});
 var mo=new MutationObserver(function(ms){ms.forEach(function(m){if(m.type==='childList'){var ad=[].slice.call(m.addedNodes).filter(function(n){return n.nodeType===1}).map(d),rm=[].slice.call(m.removedNodes).filter(function(n){return n.nodeType===1}).map(d);if(ad.length||rm.length)L('дети '+d(m.target)+' +['+ad.slice(0,3)+'] −['+rm.slice(0,3)+']')}else if(m.attributeName==='class'&&/wk-(dk-stage|wrp|pk)\b/.test(String(m.target.className)))L('class '+d(m.target)+' → '+String(m.target.className).slice(0,60));else if(m.attributeName==='hidden')L('hidden '+d(m.target))})});
 mo.observe(pane,{childList:true,subtree:true,attributes:true,attributeFilter:['class','hidden']});
 var hc=new Set(document.documentElement.classList);
 var iv=setInterval(function(){var w=document.querySelector('#wkDkPack .wk-wrp'),st=document.querySelector('#wkDkPack .wk-dk-stage');var cs=(w||st)?getComputedStyle(w||st):null;
  var s=(w?'wrp':st?'stage:'+String(st.className).replace('wk-dk-stage','').trim():'нет')+' op='+(cs?cs.opacity:'-')+' h='+((w||st)?Math.round((w||st).getBoundingClientRect().height):0)+' y='+Math.round(window.scrollY);
  if(s!==last){L('вид: '+s);last=s}
  var nc=new Set(document.documentElement.classList),ad=[].filter.call(nc,function(x){return!hc.has(x)}),rm=[].filter.call(hc,function(x){return!nc.has(x)});if(ad.length||rm.length){L('html +'+ad+' −'+rm);hc=nc}},33);
 setTimeout(function(){clearInterval(iv);mo.disconnect();undo.forEach(function(f){try{f()}catch(e){}});show('Запись открытия набора (7 с)\n\n'+(log.join('\n')||'ничего не менялось'))},7000);
}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-wk-packtrace]');if(b){PKARM=1;var ov=b.closest('.wk-set-ov');if(ov)ov.style.display='none';var bar=document.createElement('div');bar.style.cssText='position:fixed;left:50%;bottom:20px;transform:translateX(-50%);z-index:2147483600;padding:12px 16px;border-radius:14px;background:#0f172a;color:#e5e7eb;border:1px solid #d8b45a;font:600 14px/1.35 system-ui,sans-serif;text-align:center';bar.textContent='Открой Колоду и нажми «Открыть набор»: запись начнётся сама';document.body.appendChild(bar);setTimeout(function(){bar.remove();if(ov)ov.style.display=''},6000);return}
 if(PKARM&&e.target.closest&&e.target.closest('#wkCabinPaneDeck [data-act="open"]')){PKARM=0;pkTrace()}},true);

document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-wk-probe]');if(!b)return;
 var ov=b.closest('.wk-set-ov');if(ov)ov.style.display='none';
 var bar=document.createElement('div');bar.style.cssText='position:fixed;left:50%;bottom:20px;transform:translateX(-50%);z-index:2147483600;max-width:calc(100% - 24px);padding:12px 16px;border-radius:14px;background:#0f172a;color:#e5e7eb;border:1px solid #d8b45a;font:600 14px/1.35 system-ui,sans-serif;text-align:center';document.body.appendChild(bar);
 var left=window.__wkProbeDelay||8;function msg(){bar.textContent='Перейди в раздел, где видна пульсация. Запись начнётся через '+left+' с'}msg();
 var t=setInterval(function(){left--;if(left>0){msg();return}
  clearInterval(t);bar.textContent='Идёт запись, 6 секунд…';
  probe(6000,function(txt){bar.remove();if(ov)ov.style.display='';show(txt)})},1000)});
}catch(e){}})();
