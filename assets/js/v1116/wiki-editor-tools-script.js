/* wk-static-js v1116: wiki-editor-tools-script */

(function(){ var $$ = __wkU.qa; var $ = __wkU.q;
if(window.__wikiEditorTools)return;window.__wikiEditorTools=1;
var DK='onePieceWikiEditorDraftV1',EK='onePieceWikiLastExportV1',UK='onePieceWikiUnexportedV1';

function esc(t){return String(t==null?'':t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v);}catch(e){}return null;}
function overlayOpen(){var o=document.getElementById('wikiEditorOverlay');return !!(o&&o.classList.contains('open'));}
function isDirty(){var d=document.getElementById('wikiEditorDirtyState');return !!(d&&d.classList.contains('dirty'));}
// уведомления вместо alert
var box=document.createElement('div');box.id='wkToasts';box.setAttribute('aria-live','polite');document.body.appendChild(box);
function toast(m,k){var t=document.createElement('div');t.className='wk-toast '+(k||'');t.textContent=m;box.appendChild(t);setTimeout(function(){t.remove();},m.length>140?9000:5000);}
var origAlert=window.alert;
window.alert=function(m){if(overlayOpen()){m=String(m);toast(m,/не удалось|ошиб|не может|не создан|уже используется|заполни/i.test(m)?'err':(/сохранен/i.test(m)?'ok':''));return;}return origAlert.apply(window,arguments);};
// защита от потери и горячие клавиши
window.addEventListener('beforeunload',function(e){if(overlayOpen()&&isDirty()){e.preventDefault();e.returnValue='';}});
document.addEventListener('keydown',function(e){
  if((e.ctrlKey||e.metaKey)&&!e.shiftKey&&!e.altKey&&(e.code==='KeyS'||e.key==='s'||e.key==='S')&&overlayOpen()){
    var b=document.getElementById('wikiEditorSave');if(b){e.preventDefault();b.click();}}});
// напоминание об экспорте
function ago(ts){var d=Math.floor((Date.now()-ts)/86400000);return d<1?'сегодня':(d===1?'вчера':d+' дн. назад');}
function exportInfo(){var h=$('.wiki-editor-head h2');if(!h)return;var el=$('#wkExportInfo');if(!el){el=document.createElement('span');el.id='wkExportInfo';el.className='wk-export';h.insertAdjacentElement('afterend',el);}
  var ts=Number(ls(EK)||0),un=ls(UK)==='1',txt,warn=false;
  if(!ts){txt='💾 Экспорт ещё не делали';warn=true;}else{txt='💾 Экспорт: '+ago(ts);warn=(Date.now()-ts)>7*86400000;}
  if(un){txt+=' · есть изменения без экспорта';warn=true;}
  if(el.textContent!==txt)el.textContent=txt;if(el.classList.contains('warn')!==warn)el.classList.toggle('warn',warn);}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('#wikiEditorExport,#wikiEditorExportHTML,#wikiEditorSave');if(!b)return;
  if(b.id==='wikiEditorSave'){setTimeout(function(){if(!isDirty()){ls(UK,'1');baseline=read(host());exportInfo();}},450);}
  else{ls(EK,String(Date.now()));ls(UK,'0');exportInfo();}},true);
// работа с полями формы
function host(){return document.getElementById('wikiEditorForm');}
function fields(h){return $$('[data-field]',h).filter(function(el){return el.type!=='hidden';});}
function read(h){var o={};if(!h)return o;fields(h).forEach(function(el){var k=el.getAttribute('data-field');o[k]=el.type==='checkbox'?el.checked:(el.multiple?[].slice.call(el.selectedOptions).map(function(x){return x.value;}):el.value);});return o;}
function write(h,vals){Object.keys(vals).forEach(function(k){var el=$('[data-field="'+k+'"]',h);if(!el||el.type==='hidden')return;var v=vals[k];
  if(el.type==='checkbox')el.checked=!!v;else if(el.multiple){[].forEach.call(el.options,function(o){o.selected=v.indexOf(o.value)>=0;});}else el.value=v;
  el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));});}
var baseline={},origId='',timer=0;
function saveDraft(){var h=host();if(!h||!$('[data-wk-init]',h))return;
  if(isDirty()){var d=read(h);ls(DK,JSON.stringify({id:origId,ts:Date.now(),values:d}));}
  else{try{var cur=JSON.parse(ls(DK)||'null');if(cur&&cur.id===origId)ls(DK,null);}catch(e){}}
  var r=$('[data-wk-reset]',h);if(r)r.disabled=!isDirty();}
function onEdit(){clearTimeout(timer);timer=setTimeout(saveDraft,1200);var r=$('[data-wk-reset]',host());if(r)setTimeout(function(){r.disabled=!isDirty();},50);}
// кириллица -> ID
var TR={а:'a',б:'b',в:'v',г:'g',д:'d',е:'e',ё:'e',ж:'zh',з:'z',и:'i',й:'y',к:'k',л:'l',м:'m',н:'n',о:'o',п:'p',р:'r',с:'s',т:'t',у:'u',ф:'f',х:'h',ц:'c',ч:'ch',ш:'sh',щ:'sch',ъ:'',ы:'y',ь:'',э:'e',ю:'yu',я:'ya'};
function slug(t){return String(t).toLowerCase().split('').map(function(c){return TR[c]!==undefined?TR[c]:c;}).join('').replace(/[^a-z0-9]+/g,'_').replace(/^_+|_+$/g,'').slice(0,40);}
// пересечения диапазонов
function segs(v){try{return parseStoryRangeSegments(v)||[];}catch(e){return [];}}
function overlaps(h,key){var inp=$('[data-field="'+key+'"]',h),note=$('[data-wk-overlap="'+key+'"]',h);if(!inp||!note)return;
  var mine=segs(inp.value),res=[];
  try{storyArcs.forEach(function(a){if(String(a.id)===origId||a.movie)return;var th=segs(a[key]);
    mine.forEach(function(m){th.forEach(function(t){var s0=Math.max(m.start,t.start),e0=Math.min(m.end,t.end);if(s0<=e0)res.push('«'+a.name+'» ('+(s0===e0?s0:s0+'–'+e0)+')');});});});}catch(e){}
  var u=res.filter(function(x,i){return res.indexOf(x)===i;});
  note.textContent=u.length?'⚠ Пересекается с: '+u.slice(0,3).join(', ')+(u.length>3?' и ещё '+(u.length-3):''):'';}
// картинки: вставка и перетаскивание
function toUri(file,cb){if(file&&file.type==='image/gif'&&window.__wkGifFile){window.__wkGifFile(file,cb);return;}var r=new FileReader();r.onload=function(){var im=new Image();im.onload=function(){var sc=Math.min(1,720/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.width*sc));c.height=Math.max(1,Math.round(im.height*sc));c.getContext('2d').drawImage(im,0,0,c.width,c.height);var u=c.toDataURL('image/webp',.8);if(u.indexOf('image/webp')<0)u=c.toDataURL('image/jpeg',.8);cb(u);};im.onerror=function(){toast('Не удалось прочитать изображение.','err');};im.src=r.result;};r.readAsDataURL(file);}
function takeImage(el,file){if(!file||!/^image\//.test(file.type))return false;toUri(file,function(u){el.value=u;el.dispatchEvent(new Event('input',{bubbles:true}));
  toast('Изображение вставлено ('+Math.round(u.length/1370)+' КБ). Оно хранится в браузере, поэтому лучше небольшие картинки.',u.length>200000?'err':'ok');});return true;}
var IMG=['person_link','image','reward_image'];
function initForm(){var h=host();if(!h||$('[data-wk-init]',h))return;
  var mk=document.createElement('span');mk.hidden=true;mk.setAttribute('data-wk-init','1');h.insertBefore(mk,h.firstChild);
  baseline=read(h);var idEl=$('[data-field="id"]',h);origId=idEl?String(idEl.value):'';
  // ID для новых записей из названия
  if(idEl&&/^[a-z]+_new\d*$/i.test(origId)){idEl.setAttribute('data-wk-auto','1');idEl.setAttribute('data-wk-prefix',origId.split('_')[0]);}
  // сброс правок
  var fa=$('.wiki-editor-footer-actions',h);if(fa&&!$('[data-wk-reset]',fa)){var rb=document.createElement('button');rb.type='button';rb.className='wiki-editor-btn';rb.setAttribute('data-wk-reset','1');rb.textContent='↩ Сбросить правки';rb.disabled=!isDirty();fa.insertBefore(rb,fa.firstChild);}
  // пересечения
  if($('[data-field="chapters"]',h)){['chapters','episodes'].forEach(function(k){var cn=$('[data-story-range-count="'+k+'"]',h);if(!cn)return;var n=document.createElement('small');n.className='wk-overlap';n.setAttribute('data-wk-overlap',k);cn.insertAdjacentElement('afterend',n);overlaps(h,k);});}
  // подсказки к полям картинок
  IMG.forEach(function(k){var el=$('[data-field="'+k+'"]',h);if(!el||$('.wk-hint',el.parentNode))return;var s=document.createElement('small');s.className='wk-hint';s.textContent='Можно вставить картинку из буфера (Ctrl+V) или перетащить файл на поле.';el.insertAdjacentElement('afterend',s);});
  // черновик
  try{var d=JSON.parse(ls(DK)||'null');
    if(d&&d.id===origId&&JSON.stringify(d.values)!==JSON.stringify(baseline)){
      var b=document.createElement('div');b.className='wk-draft';var t=new Date(d.ts);
      b.innerHTML='<span>Найден несохранённый черновик от '+('0'+t.getHours()).slice(-2)+':'+('0'+t.getMinutes()).slice(-2)+' ('+ago(d.ts)+').</span><button type="button" class="wiki-editor-btn primary" data-wk-restore>Восстановить</button><button type="button" class="wiki-editor-btn" data-wk-discard>Отбросить</button>';
      h.insertBefore(b,mk.nextSibling);}}catch(e){}
}
function wire(){var h=host();if(!h||h.__wk)return;h.__wk=1;
  new MutationObserver(function(){initForm();}).observe(h,{childList:true});
  h.addEventListener('input',function(e){var t=e.target;onEdit();
    if(t.getAttribute&&t.getAttribute('data-field')==='name'){var id=$('[data-field="id"]',h);if(id&&id.getAttribute('data-wk-auto')==='1'){var sl=slug(t.value);if(sl){id.value=id.getAttribute('data-wk-prefix')+'_'+sl;id.dispatchEvent(new Event('input',{bubbles:true}));}}}
    if(t.getAttribute&&t.getAttribute('data-field')==='id'&&e.isTrusted)t.setAttribute('data-wk-auto','0');
    var k=t.getAttribute&&t.getAttribute('data-field');if(k==='chapters'||k==='episodes')overlaps(h,k);});
  h.addEventListener('change',onEdit);
  h.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;
    if(b.hasAttribute('data-wk-restore')){try{var d=JSON.parse(ls(DK));write(h,d.values);toast('Черновик восстановлен.','ok');}catch(x){}var bn=b.closest('.wk-draft');if(bn)bn.remove();}
    else if(b.hasAttribute('data-wk-discard')){ls(DK,null);var bn2=b.closest('.wk-draft');if(bn2)bn2.remove();}
    else if(b.hasAttribute('data-wk-reset')){if(!isDirty())return;if(!confirm('Вернуть поля к последнему сохранённому состоянию?'))return;write(h,baseline);ls(DK,null);toast('Правки сброшены.');}});
  h.addEventListener('paste',function(e){var t=e.target;if(!t.getAttribute||IMG.indexOf(t.getAttribute('data-field'))<0)return;var f=null;[].forEach.call((e.clipboardData&&e.clipboardData.files)||[],function(x){if(!f&&/^image\//.test(x.type))f=x;});if(f&&takeImage(t,f))e.preventDefault();});
  h.addEventListener('dragover',function(e){var t=e.target;if(t.getAttribute&&IMG.indexOf(t.getAttribute('data-field'))>=0)e.preventDefault();});
  h.addEventListener('drop',function(e){var t=e.target;if(!t.getAttribute||IMG.indexOf(t.getAttribute('data-field'))<0)return;var f=e.dataTransfer&&e.dataTransfer.files&&e.dataTransfer.files[0];if(f&&takeImage(t,f))e.preventDefault();});
  initForm();exportInfo();}
wire();
new MutationObserver(function(){wire();exportInfo();}).observe(document.body,{childList:true});
setInterval(function(){if(overlayOpen())exportInfo();},60000);
})();
