/* wk-static-js v1386: independent desktop background, lazy editor, no polling. */
(function(w,d){'use strict';
 const hub=w.WKMobileHub1233,store=w.WKMobileBackground1240?.desktop;if(!hub||!store)return;
 // v1316: PC art has its own native landscape dimensions and URLs. IDs remain stable for saved preferences.
 const backgrounds=Object.freeze(hub.backgrounds.map(b=>Object.freeze({...b,path:'assets/webp/desktop-hub/backgrounds/'+b.id+'.webp',width:1672,height:941})));
 const backgroundFor=id=>backgrounds.find(b=>b.id===id)||backgrounds[0];
 const account=s=>!s?'':s.role==='guest'?'guest':s.login?'player:'+String(s.login):'';
 const baseView=()=>({x:50,y:50,zoom:1,fit:'cover'});
 const view=v=>({...baseView(),...v.views[v.id]});
 const revoke=u=>{if(u)URL.revokeObjectURL(u);};
 const urlFor=(v,u)=>v.id==='custom'&&v.custom?u:new URL(backgroundFor(v.id).path,d.baseURI).href;
 function mount(root,{session,signal}){
  let key='',epoch=0,job=0,saved=store.normalize(null),savedUrl='',draft=null,draftUrl='',dialog=null,state='idle',busy=false,saving=false,disposed=false,lastSize='';
  const valid=(at,task)=>!disposed&&!signal.aborted&&at===epoch&&(task===undefined||task===job)&&account(session())===key;
  const q=s=>dialog?.querySelector(s);
  function paint(el,v,u,wid,hei,main){if(!el||!wid||!hei)return;const a=view(v),custom=v.id==='custom'&&v.custom,art=custom||backgroundFor(v.id),iw=art.width,ih=art.height;
   const scale=(a.fit==='contain'?Math.min:Math.max)(wid/iw,hei/ih)*a.zoom;
   const css={image:`url("${urlFor(v,u)}")`,pos:`${a.x}% ${a.y}%`,size:`${iw*scale}px auto`};
   for(const [k,value] of Object.entries(main?{'--pano-bg':css.image,'--pano-pos':css.pos,'--pano-size':css.size}:{'background-image':css.image,'background-position':css.pos,'background-size':css.size}))if(el.style.getPropertyValue(k)!==value)el.style.setProperty(k,value);
  }
  function resize(){if(disposed)return;const size=w.innerWidth+'x'+w.innerHeight;if(size!==lastSize){lastSize=size;paint(root,saved,savedUrl,w.innerWidth,w.innerHeight,true);for(const k of ['bg','pos','size']){const v=root.style.getPropertyValue('--pano-'+k);if(d.body.style.getPropertyValue('--pano-article-'+k)!==v)d.body.style.setProperty('--pano-article-'+k,v);}if(dialog?.open&&draft)preview();}}
  function setSaved(v){const old=savedUrl;saved=store.normalize(v);lastSize='';savedUrl=saved.custom?URL.createObjectURL(saved.custom.blob):'';for(const k of ['--pano-bg','--pano-pos','--pano-size'])root.style.removeProperty(k);resize();revoke(old);}
  function setDraft(v){const old=draftUrl;draft=store.normalize(v);draftUrl=draft.custom?URL.createObjectURL(draft.custom.blob):'';render();revoke(old);}
  function close(){job++;busy=false;saving=false;if(dialog?.open)dialog.close();if(dialog){q('.pbg-grid').replaceChildren();q('.pbg-preview').style.removeProperty('background-image');q('input[type=file]').value='';}revoke(draftUrl);draftUrl='';draft=null;}
  async function sync(s,retry=false){const k=account(s);if(k===key&&!retry)return;epoch++;close();key=k;state=k?'loading':'idle';setSaved(null);if(!k)return;const at=epoch;try{const v=await store.read(s);if(!valid(at))return;state='ready';setSaved(v);if(dialog?.open){setDraft(saved);status('');}}catch(e){if(!valid(at))return;state='error';if(dialog?.open){status('Локальное хранилище недоступно. Фон не сохранён.');controls();}}}
  function status(t){if(dialog)q('.pbg-status').textContent=t;}
  function controls(){if(!dialog)return;for(const el of dialog.querySelectorAll('button,input,select'))el.disabled=el.dataset.pbg==='close'?saving:(busy||state!=='ready');}
  function preview(){if(!draft||!dialog?.open)return;const el=q('.pbg-preview'),a=view(draft);el.style.aspectRatio=`${Math.max(1,root.clientWidth||w.innerWidth)} / ${Math.max(1,root.clientHeight||w.innerHeight)}`;paint(el,draft,draftUrl,el.clientWidth,el.clientHeight,false);
   for(const k of ['zoom','x','y']){q(`[data-view="${k}"]`).value=a[k];q(`[data-output="${k}"]`).textContent=(k==='zoom'?Math.round(a[k]*100):a[k])+'%';}q('[data-view=fit]').value=a.fit;
  }
  function select(){if(!draft)return;for(const btn of q('.pbg-grid').querySelectorAll('[data-pick]'))btn.setAttribute('aria-pressed',String(btn.dataset.pick===draft.id));q('[data-pbg=remove]').hidden=!draft.custom;preview();controls();}
  function render(){if(!dialog||!draft)return;const grid=q('.pbg-grid'),old=new Map(Array.from(grid.children,btn=>[btn.dataset.pick,btn]));
   const list=[...backgrounds,...(draft.custom?[{id:'custom',title:'Свой фон',path:draftUrl}]:[])];
   for(let i=0;i<list.length;i++){const b=list[i];let btn=old.get(b.id);old.delete(b.id);
    if(!btn){btn=d.createElement('button');const im=d.createElement('img'),label=d.createElement('span');btn.type='button';btn.dataset.pick=b.id;im.alt='';im.decoding='async';im.loading='lazy';label.textContent=b.title;btn.append(im,label);}
    const im=btn.querySelector('img');if(im.getAttribute('src')!==b.path)im.src=b.path;
    if(grid.children[i]!==btn)grid.insertBefore(btn,grid.children[i]||null);
   }for(const btn of old.values())btn.remove();select();}

  function build(){dialog=d.createElement('dialog');dialog.id='wkPanoramaBg1302';dialog.setAttribute('aria-labelledby','pbg-title');dialog.innerHTML=`<div class="pbg-head"><div><small>ПАНОРАМА · ПК</small><h2 id="pbg-title">Фон главного меню</h2></div><button type="button" data-pbg="close">Закрыть</button></div><p>Пять широкоформатных фонов для ПК. Настройки ПК независимы от телефона. При первом запуске наследуется выбор темы фона, но используется отдельный арт для ПК.</p><div class="pbg-grid"></div><div class="pbg-actions"><button type="button" data-pbg="upload">Загрузить своё изображение</button><button type="button" data-pbg="remove" hidden>Удалить свой фон</button><input type="file" accept="image/png,image/jpeg,image/webp" hidden></div><div class="pbg-edit"><div class="pbg-preview" aria-label="Предпросмотр пропорций текущего окна"><div class="pbg-preview-top"><i></i><i></i></div><div class="pbg-preview-dock">${['articles','deck','voyages','pack','polls','friends','harbor'].map(k=>`<img alt="" src="${hub.iconPath(k)}">`).join('')}<i>▧</i></div></div><div class="pbg-controls"><label>Заполнение экрана<select data-view="fit"><option value="cover">На весь экран</option><option value="contain">Изображение целиком</option></select></label>${[['zoom','Масштаб','1','2','0.05'],['x','По горизонтали','0','100','1'],['y','По вертикали','0','100','1']].map(([k,t,min,max,step])=>`<label>${t} <output data-output="${k}"></output><input type="range" data-view="${k}" min="${min}" max="${max}" step="${step}"></label>`).join('')}<button type="button" data-pbg="center">По центру · 100%</button></div></div><p>PNG, JPEG или WebP до 15 МБ. Свои изображения хранятся в этом браузере, без загрузки в Firebase.</p><div class="pbg-status" role="status" aria-live="polite"></div><div class="pbg-actions pbg-footer"><button type="button" data-pbg="reset">Стандартный фон</button><button type="button" data-pbg="save">Сохранить</button></div>`;d.body.append(dialog);
   dialog.addEventListener('cancel',e=>{e.preventDefault();if(!saving)close();});
   dialog.addEventListener('input',e=>{const k=e.target.dataset.view;if(!draft||busy||state!=='ready'||!['x','y','zoom','fit'].includes(k))return;draft.views[draft.id]={...view(draft),[k]:k==='fit'?e.target.value:Number(e.target.value)};preview();});
   dialog.addEventListener('click',async e=>{const btn=e.target.closest('button');if(!btn||btn.disabled)return;const a=btn.dataset.pbg;if(a==='close'){close();return;}if(!draft||busy||state!=='ready')return;if(btn.dataset.pick){draft.id=btn.dataset.pick;select();return;}if(a==='upload'){q('input[type=file]').click();return;}if(a==='remove'){const old=draftUrl;draft.custom=null;draftUrl='';delete draft.views.custom;if(draft.id==='custom')draft.id=hub.defaultBackground;render();revoke(old);return;}if(a==='center'){draft.views[draft.id]={...baseView(),fit:view(draft).fit};preview();return;}if(a==='reset'){draft.id=hub.defaultBackground;delete draft.views[draft.id];select();return;}if(a==='save'){const s=session(),at=epoch,task=++job,v=store.normalize(draft);busy=true;saving=true;controls();status('Сохранение…');try{await store.write(s,v);if(!valid(at,task))return;setSaved(v);close();}catch(err){if(valid(at,task)){busy=false;saving=false;status('Не удалось сохранить фон. Проверь свободное место в браузере.');controls();}}}});
   q('input[type=file]').addEventListener('change',async e=>{const f=e.target.files?.[0];e.target.value='';if(!f||!draft||busy||state!=='ready')return;const at=epoch,task=++job;busy=true;controls();status('Подготовка изображения…');try{const custom=await store.convert(f);if(!valid(at,task)||!draft)return;const old=draftUrl;draft.custom=custom;draft.id='custom';draft.views.custom=baseView();draftUrl=URL.createObjectURL(custom.blob);render();revoke(old);status('');}catch(err){if(valid(at,task))status(err.message||'Не удалось открыть изображение.');}finally{if(valid(at,task)){busy=false;controls();}}});
  }
  function open(){if(disposed||root.hidden||!account(session()))return;if(state==='error')sync(session(),true);if(!dialog)build();if(dialog.open)return;dialog.showModal();setDraft(saved);status(state==='loading'?'Загрузка настроек…':state==='error'?'Локальное хранилище недоступно.':'');controls();}
  function destroy(){if(disposed)return;disposed=true;epoch++;close();dialog?.remove();dialog=null;for(const k of ['--pano-bg','--pano-pos','--pano-size'])root.style.removeProperty(k);for(const k of ['bg','pos','size'])d.body.style.removeProperty('--pano-article-'+k);revoke(savedUrl);savedUrl='';}
  signal.addEventListener('abort',destroy,{once:true});return {sync,resize,open,close,destroy};
 }
 w.WKPanoramaBackground1302=Object.freeze({mount});
})(window,document);
