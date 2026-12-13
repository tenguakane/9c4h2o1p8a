/* One Piece Wiki v1515. Standalone push worker; leave the offline PWA worker alone. */
self.addEventListener('install', function(e){e.waitUntil(self.skipWaiting());});
self.addEventListener('activate', function(e){e.waitUntil(self.clients.claim());});
var ROOT1189=new URL('./',self.location.href);
function route1189(route,kind,tag){
  if(/^(voyage|expedition)(-|_|$)/i.test(kind||'')||/^wk-(voyage|expedition)(-|_|$)/i.test(tag||'')||['voyage','voyages','currentVoyages'].includes(route))return 'voyages';
  return route==='shipyard'||/^(build|repair|boss)(-|_|$)/i.test(kind||'')?'shipyard':'deck';
}
function url1189(r){
  var u=new URL(ROOT1189.href);
  u.searchParams.set('tab','favorites');
  u.searchParams.set('cab',r==='voyages'?'shipyard':route1189(r));
  if(r==='voyages'){u.searchParams.set('view','voyages');u.searchParams.set('scene','harbor');u.searchParams.set('panel','voy');}
  u.searchParams.set('wkLaunch','push');
  return u.href;
}
// Persist only confirmed showNotification calls; old workers still read the numeric last timestamp.
function receipt1189(write,query){return new Promise(function(resolve){var empty={at:0,match:false};try{var req=indexedDB.open('wk-push-receipt1189',1);req.onupgradeneeded=function(){if(!req.result.objectStoreNames.contains('state'))req.result.createObjectStore('state');};req.onerror=function(){resolve(empty);};req.onsuccess=function(){var db=req.result,tx=db.transaction('state',write?'readwrite':'readonly'),store=tx.objectStore('state'),out={at:0,match:false},r=store.get('last'),h=store.get('packReceipts1193');r.onsuccess=function(){out.at=Number(r.result)||0;};h.onsuccess=function(){var list=Array.isArray(h.result)?h.result:[];list=list.filter(function(x){return x&&Date.now()-x.at<7*86400000;}).slice(-100);if(write){out.at=write.at;store.put(write.at,'last');if(write.kind==='pack'&&write.uid&&write.readyAt){list=list.filter(function(x){return x.uid!==write.uid||x.readyAt!==write.readyAt;});list.push({uid:write.uid,readyAt:write.readyAt,at:write.at});store.put(list.slice(-100),'packReceipts1193');}}if(query&&query.uid&&query.readyAt)out.match=list.some(function(x){return x.uid===query.uid&&x.readyAt===Number(query.readyAt);});};tx.oncomplete=function(){db.close();resolve(out);};tx.onabort=tx.onerror=function(){db.close();resolve(empty);};};}catch(e){resolve(empty);}});}
// Device-local setting written by the page. No account or other-device changes.
function marine1515(kind,route,tag){return /^(voyage|build|repair|boss|base|expedition|duel|marine|ship|market)(-|_|$)/i.test(kind||'')||/^(shipyard|ship|harbor|bases|voyages|fleet|crew|duel|baseManage)$/i.test(route||'')||/^wk-(voyage|build|repair|boss|base|expedition|duel|marine|ship|market)(-|$)/i.test(tag||'');}
function lite1515(){return new Promise(function(resolve){try{var req=indexedDB.open('wk-push-receipt1189',1);req.onupgradeneeded=function(){if(!req.result.objectStoreNames.contains('state'))req.result.createObjectStore('state');};req.onerror=req.onblocked=function(){resolve(false);};req.onsuccess=function(){var db=req.result,tx=db.transaction('state','readonly'),r=tx.objectStore('state').get('mobileLite1515'),on=false;r.onsuccess=function(){on=r.result===true;};tx.oncomplete=function(){db.close();resolve(on);};tx.onerror=tx.onabort=function(){db.close();resolve(false);};};}catch(e){resolve(false);}});}
self.addEventListener('push',function(e){var d={};try{d=e.data?e.data.json():{};}catch(_){}var n=d.notification||{},p=d.data||{},at=Date.now(),kind=String(p.kind||d.kind||'pack'),route=route1189(p.route||d.route,kind),readyAt=Number(p.readyAt||d.readyAt)||0;
  var uid=String(p.uid||'').slice(0,128);
  var event=String(p.eventId||p.id||d.eventId||'').replace(/[^a-zA-Z0-9:_-]/g,'').slice(0,120),tag=kind==='pack'?'wk-deck-pack':event?'wk-'+kind+'-'+event:'wk-'+kind+'-'+at;
  var title=String(n.title||p.title||d.title||'Набор карточек готов').slice(0,160),body=String(n.body||p.body||d.body||'Можно открыть новый набор в Колоде.').slice(0,400);
  e.waitUntil(lite1515().then(function(lite){if(lite&&marine1515(kind,p.route||d.route||route,tag))return;return self.registration.showNotification(title,{body:body,tag:tag,icon:new URL('icon-192.png',ROOT1189).href,data:{route:route,readyAt:readyAt,remote:true,uid:uid,kind:kind}}).then(function(){return Promise.all([receipt1189({at:at,kind:kind,uid:uid,readyAt:readyAt}),self.clients.matchAll({type:'window',includeUncontrolled:true}).then(function(list){list.forEach(function(c){if(c.url.startsWith(ROOT1189.href))c.postMessage({kind:'wk-push-received1189',at:at});});})]);});}));
});
self.addEventListener('message',function(e){if(e.data&&e.data.kind==='wk-push-status1189'&&e.ports&&e.ports[0])e.waitUntil(receipt1189(0,e.data).then(function(r){e.ports[0].postMessage({kind:'wk-push-status1189',at:r.at,match:r.match});}));});
self.addEventListener('notificationclick',function(e){e.notification.close();var data=e.notification.data||{},r=route1189(data.route,data.kind,e.notification.tag);e.waitUntil(lite1515().then(function(lite){if(lite&&marine1515(e.notification.data&&e.notification.data.kind,r,e.notification.tag))return;return self.clients.matchAll({type:'window',includeUncontrolled:true}).then(function(list){for(var i=0;i<list.length;i++){var c=list[i],u=new URL(c.url);if(u.origin===ROOT1189.origin&&(u.pathname===ROOT1189.pathname||u.pathname===ROOT1189.pathname+'index.html')&&'focus' in c){c.postMessage({kind:'wk-push-open1189',route:r,notificationKind:data.kind});return c.focus();}}return self.clients.openWindow(url1189(r));});}));});
