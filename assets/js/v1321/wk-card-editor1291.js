/* wk-static-js v1321: wk-card-editor1291 — portrait preview for custom cards only. */
(function (w,d) {
  'use strict';
  var original=w.__wkPvBind;
  var clamp=function(n,lo,hi){return Math.min(hi,Math.max(lo,n));};
  function num(v,fallback){return v==null||v===''||!Number.isFinite(Number(v))?fallback:Number(v);}
  function effective(z){return 100+(clamp(z,100,250)-100)*0.4;}
  function bind(pv,f){
    var q=function(k){return f.querySelector('[data-field="'+k+'"]');};
    if(!q('collection')||!q('article_id')||!q('image_zoom')||typeof w.__wkCardEditorHTML1291!=='function'){if(original)return original(pv,f);return;}
    pv.classList.add('wk-cardpv1291');
    pv.innerHTML='<div class="wk-edpv-h"><b>Превью в Колоде</b><button type="button" data-pvx title="Закрыть">✕</button></div><div class="wk-dk-zoombox wk-cardpv-frame" aria-label="Вертикальная карточка: перетащите фото для кадрирования"></div><div class="wk-cardpv-tools"><label>Масштаб <output data-cardpv-out="z"></output><input type="range" min="100" max="250" step="1" data-cardpv-range="z"></label><label>По горизонтали <output data-cardpv-out="x"></output><input type="range" min="0" max="100" step="1" data-cardpv-range="x"></label><label>По вертикали <output data-cardpv-out="y"></output><input type="range" min="0" max="100" step="1" data-cardpv-range="y"></label><div class="wk-cardpv-buttons"><button type="button" class="wiki-editor-btn" data-cardpv-reset>Сбросить кадр</button></div><small>Перетаскивай изображение, колесом меняй масштаб. Кадр сохраняется кнопкой «Сохранить статью».</small></div>';
    var frame=pv.querySelector('.wk-cardpv-frame'), keys={x:'image_position_x',y:'image_position',z:'image_zoom'}, inputs={},ranges={},outs={}, img=null, empty=null, sig=null, source=null, drag=null, raf=0;
    Object.keys(keys).forEach(function(k){inputs[k]=q(keys[k]);ranges[k]=pv.querySelector('[data-cardpv-range="'+k+'"]');outs[k]=pv.querySelector('[data-cardpv-out="'+k+'"]');});
    function val(k){var el=q(k);return el?String(el.value||''):'';}
    function read(){return {x:clamp(num(inputs.x.value,50),0,100),y:clamp(num(inputs.y.value,50),0,100),z:clamp(num(inputs.z.value,100),100,250)};}
    function sync(){
      if(!inputs.x.isConnected||!inputs.y.isConnected||!inputs.z.isConnected)return;
      var v=read(), name=val('name'),arc=val('arc'),rarity=val('rarity'),collection=val('collection'),url=val('image').trim(),meta=JSON.stringify([name,arc,rarity,collection]);
      if(meta!==sig||!img){
        var t=d.createElement('template');t.innerHTML=w.__wkCardEditorHTML1291({name:name,arc:arc,rarity:rarity,collection:collection,x:v.x,y:v.y,z:v.z});
        var card=t.content.querySelector('.character-item');if(card){['onclick','data-wk-pin','tabindex','role'].forEach(function(k){card.removeAttribute(k);});}
        img=t.content.querySelector('img.character-grid-image');if(!img)return;img.removeAttribute('src');img.removeAttribute('onerror');img.removeAttribute('loading');img.draggable=false;
        frame.replaceChildren(t.content);empty=d.createElement('div');empty.className='wk-cardpv-empty';frame.appendChild(empty);source=null;sig=meta;
        img.onload=function(){if(empty)empty.hidden=true;img.hidden=false;};img.onerror=function(){img.hidden=true;empty.hidden=false;empty.textContent='Не удалось загрузить изображение';};
      }
      if(source!==url){source=url;if(/^(https?:\/\/|data:image\/)/i.test(url)){img.hidden=false;empty.hidden=true;img.src=url;}else{img.removeAttribute('src');img.hidden=true;empty.hidden=false;empty.textContent='Укажи ссылку на изображение';}}
      var pos=v.x+'% '+v.y+'%';img.style.setProperty('object-position',pos,'important');img.style.setProperty('transform-origin',pos,'important');img.style.setProperty('transform','scale('+effective(v.z)/100+')','important');
      ['x','y','z'].forEach(function(k){if(d.activeElement!==ranges[k]&&ranges[k].value!==String(v[k]))ranges[k].value=String(v[k]);outs[k].textContent=k==='z'?Math.round(effective(v.z)*10)/10+'% в Колоде':v[k]+'%';});
    }
    function write(values){var changed=[];Object.keys(values).forEach(function(k){var el=inputs[k];if(!el||!el.isConnected)return;var v=Math.round(clamp(values[k],k==='z'?100:0,k==='z'?250:100));if(Number(el.value)!==v){el.value=String(v);changed.push(el);}});if(changed.length){changed.forEach(function(el){el.dispatchEvent(new Event('input',{bubbles:true}));});}sync();}
    function end(e){if(!drag||e&&e.pointerId!==drag.id)return;if(raf){w.cancelAnimationFrame(raf);raf=0;flush();}drag=null;}
    function flush(){if(!drag||!drag.last)return;var p=drag.last;write({x:drag.x+(p.clientX-drag.sx)/drag.dx*100,y:drag.y+(p.clientY-drag.sy)/drag.dy*100});}
    frame.addEventListener('pointerdown',function(e){if(drag||e.button!==0||!img||!img.naturalWidth||!img.naturalHeight)return;var r=frame.getBoundingClientRect();if(!r.width||!r.height)return;var v=read(),scale=Math.max(r.width/img.naturalWidth,r.height/img.naturalHeight)*effective(v.z)/100;var dx=r.width-img.naturalWidth*scale,dy=r.height-img.naturalHeight*scale;drag={id:e.pointerId,x:v.x,y:v.y,sx:e.clientX,sy:e.clientY,dx:Math.abs(dx)>0.5?dx:-r.width,dy:Math.abs(dy)>0.5?dy:-r.height,last:null};try{frame.setPointerCapture(e.pointerId);}catch(_){}e.preventDefault();});
    frame.addEventListener('pointermove',function(e){if(!drag||drag.id!==e.pointerId)return;drag.last=e;if(!raf)raf=w.requestAnimationFrame(function(){raf=0;flush();});});
    frame.addEventListener('pointerup',end);frame.addEventListener('pointercancel',end);frame.addEventListener('lostpointercapture',end);
    frame.addEventListener('wheel',function(e){if(!img||!img.naturalWidth)return;e.preventDefault();var z=read().z;write({z:100+(effective(z)*Math.exp(-e.deltaY*.0012)-100)/.4});},{passive:false});
    Object.keys(ranges).forEach(function(k){ranges[k].addEventListener('input',function(){var v={};v[k]=Number(ranges[k].value);write(v);});ranges[k].addEventListener('change',function(){inputs[k].dispatchEvent(new Event('change',{bubbles:true}));});});
    pv.querySelector('[data-cardpv-reset]').addEventListener('click',function(){write({x:50,y:50,z:100});});
    ['name','arc','rarity','collection','image',keys.x,keys.y,keys.z].forEach(function(k){var el=q(k);if(el){el.addEventListener('input',sync);el.addEventListener('change',sync);}});
    pv.__sync=sync;sync();
  }
  w.__wkPvBind=bind;
})(window,document);
