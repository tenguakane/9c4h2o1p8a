/* wk-static-js v1394: wk-arc-photo-guard */
/* v1243 — lossless pre-save validation for the existing full/inline arc-photo editors. */
(function (w) {
  'use strict';
  const own=(o,k)=>Object.prototype.hasOwnProperty.call(o||{},k);
  const str=v=>String(v==null?'':v).trim();
  const obj=v=>v&&typeof v==='object'&&!Array.isArray(v);
  const good=v=>/^https?:\/\/[^\s]+$/i.test(str(v))||/^data:image\/[a-z0-9.+-]+(?:;[^,\s]*)?,[^\s]+$/i.test(str(v));
  function parse(v){
    const a=Array.isArray(v)?v:(str(v)?JSON.parse(v):[]);
    if(!Array.isArray(a)||a.some(x=>!obj(x)))throw Error('Некорректный JSON фотографий');
    return a.map(x=>({...x}));
  }
  function field(x,k){return str(x[k])||({x:'50',y:'50',z:'100'}[k]||'');}
  const compareKeys=['arc','u','ch','ep','r','x','y','z','k'];
  function equivalent(a,b,keys=compareKeys){return a.length===b.length&&a.every((x,i)=>keys.every(k=>field(x,k)===field(b[i],k)));}
  function baseline(orig,first){
    const a=parse(orig.arc_photos);
    if(first&&good(orig.person_link)&&!a.some(x=>str(x.arc)===first))a.unshift({arc:first,u:str(orig.person_link),x:field({x:orig.person_image_position_x},'x'),y:field({y:orig.person_image_position},'y'),z:field({z:orig.person_image_zoom},'z')});
    return a;
  }
  function matcher(arr){
    const used=new Set();return function(x){
      let n=-1;const key=str(x.k),arc=str(x.arc),u=str(x.u);
      if(key)n=arr.findIndex((a,i)=>!used.has(i)&&str(a.k)===key&&str(a.arc)===arc);
      if(n<0)n=arr.findIndex((a,i)=>!used.has(i)&&str(a.arc)===arc&&str(a.u)===u&&(!key||!str(a.k)||str(a.k)===key));
      if(n<0&&key){const hits=arr.map((a,i)=>str(a.k)===key&&!used.has(i)?i:-1).filter(i=>i>=0);if(hits.length===1)n=hits[0];}
      if(n<0)return null;used.add(n);return arr[n];
    };
  }
  const bad=(errors)=>({ok:false,errors});
  function prepare(rows,orig,serialized,first,mode){
    let old,stored,base;
    try{old=parse(orig.arc_photos);stored=parse(serialized);base=baseline(orig,first);}catch(e){return bad([{i:-1,message:'Существующие данные фотографий повреждены. Статья не сохранена; необходима проверка JSON.'}]);}
    const oldMatch=matcher(base),storedMatch=matcher(stored),errors=[],out=[];
    const arcs=new Set((w.__wkArcList||[]).map(a=>String(a.id)));
    rows.forEach((row,i)=>{
      const x={...row};
      // Older characters may have the virtual first-appearance arc; the inline select has no option for it.
      if(!str(x.arc)&&first==='_first'&&!str(x.ch)&&!str(x.ep)&&base.some(a=>str(a.arc)==='_first'&&str(a.u)===str(x.u)))x.arc='_first';
      const prior=oldMatch(x),latest=storedMatch(x),p={...(prior||{}),...(latest||{}),...x};
      // Existing photo-look module may have changed effects in the hidden JSON after the row was mounted.
      if(mode==='full'&&latest){['fx','amb','cs','dx','dy','dz','hc'].forEach(k=>{if(own(latest,k))p[k]=latest[k];else delete p[k];});}
      p.u=str(x.u);p.arc=str(x.arc);
      const problems=[];
      for(const k of ['ch','ep']){const v=str(x[k]);if(v&&(!/^\d+$/.test(v)||!Number.isSafeInteger(Number(v))||Number(v)<=0))problems.push(k==='ch'?'глава должна быть целым положительным числом':'эпизод должен быть целым положительным числом');else if(v)p[k]=String(Number(v));else delete p[k];}
      if(!p.arc&&!problems.length){try{p.arc=str(w.__wkArcAt?.(p.ch||'',p.ep||''));}catch(e){}}
      if(!p.arc)problems.push('выбери арку из списка или укажи главу/эпизод из известной арки');
      else if(!arcs.has(p.arc)&&!(p.arc==='_first'&&first==='_first'&&prior))problems.push('выбранная арка отсутствует в текущем списке');
      if(!good(p.u))problems.push('укажи полную ссылку HTTP/HTTPS или корректное встроенное изображение');
      if(problems.length){errors.push({i,message:problems.join('; ')});return;}
      for(const k of ['x','y','z'])p[k]=field(p,k);
      for(const k of ['r','k','fx','amb','cs','hc','dx','dy','dz']){if(p[k]==null||p[k]==='')delete p[k];}
      out.push(p);
    });
    if(errors.length)return bad(errors);
    // Preserve existing deck keys; do not silently reassign explicit duplicate keys.
    const counts=new Map(),keys=new Set();
    if(first&&good(orig.person_link)&&!out.some(x=>x.arc===first))counts.set(first,1);
    out.forEach((x,i)=>{const n=(counts.get(x.arc)||0)+1;counts.set(x.arc,n);if(n>1&&!x.k)x.k='n'+n;const k=x.arc+(n>1?'~'+str(x.k):'');if(keys.has(k))errors.push({i,message:'дублирующийся идентификатор карточки в одной арке'});keys.add(k);});
    if(errors.length)return bad(errors);
    const unchanged=mode==='raw'?equivalent(out,old)&&JSON.stringify(old)===JSON.stringify(stored):equivalent(out,base)&&JSON.stringify(old)===JSON.stringify(stored);
    // Do not turn an untouched legacy primary image into an unsolicited new record.
    const text=unchanged?(Array.isArray(orig.arc_photos)?JSON.stringify(orig.arc_photos):String(orig.arc_photos||'')):(out.length?JSON.stringify(out):'');
    const primary={};
    if(!unchanged&&first){const head=out.find(x=>x.arc===first);if(head){primary.person_link=head.u;primary.person_image_position=head.y;primary.person_image_position_x=head.x;primary.person_image_zoom=head.z;}else if(mode!=='raw'||old.some(x=>str(x.arc)===first)){primary.person_link='';}}
    return {ok:true,text,changed:!unchanged,primary,rows:out,errors:[]};
  }
  function badNumericInputs(host,selector){
    const errors=[];if(host)host.querySelectorAll(selector).forEach((row,i)=>{if([...row.querySelectorAll('input[type=number]')].some(el=>el.validity?.badInput))errors.push({i,message:'введи целый номер главы или эпизода'});});return errors;
  }
  function full(host,orig,first){
    const numeric=badNumericInputs(host,'.wk-ap-row');if(numeric.length)return bad(numeric);
    const h=host.querySelector('[data-field="arc_photos"]'),box=host.querySelector('.wk-ap-ed');
    if(!h)return bad([{i:-1,message:'Поле фотографий не найдено'}]);
    let rows;try{rows=box&&box.__wkAp?box.__wkAp.list():parse(h.value);}catch(e){return bad([{i:-1,message:'Не удалось прочитать строки фотографий'}]);}
    // If legacy widget has not mounted yet, do not interpret missing UI as deletion.
    return prepare(rows,orig,h.value,first,box&&box.__wkAp?'full':'raw');
  }
  function readInline(panel){
    return [...panel.querySelectorAll('.wk-ie-phr')].map(r=>({arc:r.querySelector('select[aria-label="Арка"]')?.value||'',u:r.querySelector('input[type="url"]')?.value||'',r:r.querySelector('[data-rar]')?.value||'',ch:r.querySelector('[data-ch]')?.value||'',ep:r.querySelector('[data-ep]')?.value||''}));
  }
  function inline(panel,orig,vals,first){
    const numeric=badNumericInputs(panel,'.wk-ie-phr');if(numeric.length)return bad(numeric);
    const v=own(vals,'arc_photos')?vals.arc_photos:orig.arc_photos;
    let rows;
    try{rows=panel&&panel.querySelector('.wk-ie-ph')?readInline(panel):parse(v);}catch(e){return bad([{i:-1,message:'Данные фотографий не удалось прочитать'}]);}
    return prepare(rows,orig,v,first,panel&&panel.querySelector('.wk-ie-ph')?'inline':'raw');
  }
  function mark(result,host){
    if(!host)return;
    const box=host.querySelector('.wk-ap-ed,.wk-ie-ph');if(!box)return;
    const rows=box.querySelectorAll('.wk-ap-row,.wk-ie-phr');
    rows.forEach((r,i)=>{
      const err=(result.errors||[]).find(e=>e.i===i);let note=r.querySelector('.wk-ap-validation1243');
      if(err){if(!note){note=document.createElement('div');note.className='wk-ap-validation1243';note.setAttribute('role','status');r.append(note);}if(note.textContent!==err.message)note.textContent=err.message;r.setAttribute('data-photo-invalid1243','1');}
      else{if(note)note.remove();r.removeAttribute('data-photo-invalid1243');}
    });
  }
  function report(result,host){
    mark(result,host);const text='Фото по аркам: статья не сохранена.\n'+result.errors.map(e=>(e.i>=0?'Фото '+(e.i+1)+': ':'')+e.message).join('\n');
    const status=document.getElementById('wikiEditorSaveStatus');if(status){status.textContent=text;status.className='wiki-editor-save-status error';}
    w.alert(text);
    if(host){const first=host.querySelector('[data-photo-invalid1243]');if(first)first.scrollIntoView({block:'nearest'});}
  }
  // Live row warnings are separate from the actual mandatory pre-save validation.
  function live(){
    document.querySelectorAll('#wikiEditorForm .wk-ap-ed,.wk-ie-panel .wk-ie-ph').forEach(box=>{
      const isFull=box.classList.contains('wk-ap-ed'),host=box.closest(isFull?'#wikiEditorForm':'.wk-ie-panel');if(!host)return;
      let rows;try{rows=isFull?box.__wkAp?.list():readInline(host);}catch(e){return;}if(!rows)return;
      const errors=[];const arcs=new Set((w.__wkArcList||[]).map(a=>String(a.id)));
      let legacy=null;try{if(!isFull&&typeof appArticleState!=='undefined'&&appArticleState?.type==='character'&&w.__wkDeckFirstArc?.(appArticleState.id)==='_first')legacy=w.__wkInlineRead?.('character',appArticleState.id);}catch(e){}
      rows.forEach((x,i)=>{const problems=[];for(const k of ['ch','ep']){const v=str(x[k]);if(v&&(!/^\d+$/.test(v)||!Number.isSafeInteger(Number(v))||Number(v)<=0))problems.push(k==='ch'?'некорректная глава':'некорректный эпизод');}let arc=str(x.arc);if(!arc&&legacy&&!str(x.ch)&&!str(x.ep)&&str(legacy.person_link)===str(x.u))arc='_first';if(!arc&&!problems.length)try{arc=str(w.__wkArcAt?.(x.ch,x.ep));}catch(e){}if(arc!=='_first'&&(!arc||!arcs.has(arc)))problems.push('выбери арку или укажи известную главу/эпизод');if(!good(x.u))problems.push('добавь корректную ссылку на фото');if(problems.length)errors.push({i,message:problems.join('; ')});});
      mark({errors},host);
    });
  }
  if(typeof document!=='undefined'){
    const css=document.createElement('style');css.textContent='.wk-ap-validation1243{grid-column:1/-1;flex:1 0 100%;font-size:12px;line-height:1.4;color:#b42318;background:rgba(255,130,100,.13);border-radius:7px;padding:6px 8px;overflow-wrap:anywhere}[data-photo-invalid1243]{outline:1px solid #e56b56;outline-offset:1px}.wk-ie-phr[data-photo-invalid1243]{flex-wrap:wrap}html[data-theme="dark"] .wk-ap-validation1243{color:#ffb3a4}';document.head.append(css);
    let frame=0;const schedule=()=>{if(!frame)frame=requestAnimationFrame(()=>{frame=0;live();});};
    document.addEventListener('input',e=>{if(e.target.closest?.('.wk-ap-ed,.wk-ie-ph'))schedule();});document.addEventListener('change',e=>{if(e.target.closest?.('.wk-ap-ed,.wk-ie-ph'))schedule();});
    // Detect new/deleted rows and arc-picker selection without observing the warning's own DOM.
    new MutationObserver(ms=>{if(ms.some(m=>[...m.addedNodes,...m.removedNodes].some(n=>n.nodeType===1&&(n.matches?.('.wk-ap-ed,.wk-ap-row,.wk-ie-panel,.wk-ie-phr,.wk-ie-ph')||n.querySelector?.('.wk-ap-ed,.wk-ap-row,.wk-ie-panel,.wk-ie-phr,.wk-ie-ph')))))schedule();}).observe(document.documentElement,{childList:true,subtree:true});
    document.addEventListener('click',e=>{if(e.target.closest?.('.wk-ap-ed,.wk-ie-ph'))schedule();});
    document.addEventListener('mousedown',e=>{if(e.target.closest?.('.wk-arcpick-list'))schedule();});
  }
  w.WKArcPhotoGuard1243={parse,prepare,full,inline,report,live};
})(window);
