/* wk-static-js v1579: wk-mobile-live1236 */
/* v1259: persistent mobile navigation ownership. Existing game handlers remain authoritative. */
(function (w,d) {
  'use strict';
  if(w.__wkMobileLive1236 || !w.WKMobileHub1233 || !w.WKMobileBackground1240?.mount || !d.body) return;
  w.__wkMobileLive1236=true;
  const api=w.WKMobileHub1233, media=w.WKInterfaceMode1299?.mobileMedia||w.matchMedia('(max-width:760px)');
  const build1263=String(d.currentScript?.dataset.wkStaticJs||'1390');
  const css=d.createElement('style'); css.id='wk-mobile-live-css1236'; css.textContent=`
#wkHub1236[hidden],#wkHubReturn1236[hidden]{display:none!important}
#wkHub1236{display:none}#wkHubReturn1236{display:none}
@media(max-width:760px){
html body #wkHub1236:not([hidden]){position:fixed!important;inset:0!important;z-index:1800!important;display:flex!important;flex-direction:column!important;box-sizing:border-box!important;overflow:auto!important;overscroll-behavior:contain;touch-action:pan-y;isolation:isolate;min-width:0;color:#fff!important;background:#142b40 var(--wk-hub-bg) var(--wk-hub-pos1240,center)/var(--wk-hub-size1240,cover) no-repeat!important;padding:calc(10px + env(safe-area-inset-top,0px)) 12px calc(12px + env(safe-area-inset-bottom,0px))!important;font:600 14px/1.2 system-ui,sans-serif!important}
#wkHub1236::before{content:'';position:absolute;inset:0;pointer-events:none;z-index:-1;background:linear-gradient(180deg,#07121ec9 0%,#07121e36 21%,transparent 64%,#07121eb8 100%),linear-gradient(90deg,#08121b66,transparent 28%,transparent 72%,#08121b66)}
html body.wk-hub-open1236{overflow:hidden!important}
#wkHub1236 *,#wkHub1236 *::before,#wkHub1236 *::after{box-sizing:border-box}
html body #wkHub1236 button{font:inherit!important;color:#fff!important;background:none!important;border:0!important;box-shadow:none!important;min-width:0!important;margin:0!important;cursor:pointer;text-transform:none!important;letter-spacing:normal!important;-webkit-tap-highlight-color:transparent}
#wkHub1236 button:focus-visible,#wkHubReturn1236:focus-visible{outline:2px solid var(--c-accent,#f1cf86)!important;outline-offset:3px;border-radius:10px}
#wkHub1236 button:active{transform:scale(.95)}
#wkHub1236 .hub-top{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;align-items:center;flex-shrink:0}
html body #wkHub1236 .hub-player{display:flex!important;align-items:center;gap:9px;text-align:left;padding:7px!important;background:#142433f5!important;border:1px solid color-mix(in srgb,var(--c-accent,#e5bb68) 40%,transparent)!important;border-radius:14px!important;min-height:64px!important}
#wkHub1236 .hub-avatar{display:grid;place-items:center;flex:0 0 48px;width:48px;height:48px;border-radius:12px;overflow:hidden;background:#233b52;border:2px solid var(--c-accent,#e4bd72);font-size:24px;color:#fff}
#wkHub1236 .hub-avatar img{display:block;width:100%!important;height:100%!important;object-fit:cover!important;max-width:none!important}
#wkHub1236 .hub-ident{display:flex;flex-direction:column;min-width:0;gap:4px}#wkHub1236 .hub-name,#wkHub1236 .hub-title{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#wkHub1236 .hub-name{font-size:15px;font-weight:850}#wkHub1236 .hub-title{font-size:11px;font-weight:650}#wkHub1236 .hub-name:not([data-wk-nk]){color:#fff}#wkHub1236 .hub-title:not([data-wk-nk]){color:#f9dfa2}
/* v1292: reuse purchased cosmetics; do not enlist the hub in legacy avatar scanners. */
#wkHub1236 .hub-avatar[data-wk-frm]{border-color:transparent}
#wkHub1236 .hub-avatar[data-wk-frm="ring"]{box-shadow:0 0 0 2px #2b2108,0 0 0 4px #f2c230,0 0 10px 4px rgba(242,194,48,.45)}
#wkHub1236 .hub-avatar[data-wk-frm="wave"]{box-shadow:0 0 0 2px #06233f,0 0 0 4px #38bdf8,0 0 0 6px rgba(56,189,248,.35);animation:wkFrWave 2.6s ease-in-out infinite}
#wkHub1236 .hub-avatar[data-wk-frm="flame"]{box-shadow:0 0 0 2px #2a0a00,0 0 0 4px #ff7a1a,0 0 14px 6px rgba(255,90,20,.6);animation:wkFrFlame 1.4s ease-in-out infinite}
#wkHub1236 .hub-avatar[data-wk-frm="sakura"]{box-shadow:0 0 0 2px #3b0f24,0 0 0 4px #ff8fc0,0 0 14px 5px rgba(255,143,192,.5)}
#wkHub1236 .hub-avatar[data-wk-frm="volt"]{box-shadow:0 0 0 2px #1b1600,0 0 0 4px #fde047,0 0 12px 5px rgba(253,224,71,.6);animation:wkFrVolt 1.1s steps(2,end) infinite}
#wkHub1236 .hub-avatar[data-wk-frm="rainbow"]{box-shadow:0 0 0 2px #0b1120,0 0 0 4px #ff5d5d,0 0 12px 4px rgba(255,93,93,.5);animation:wkFrRainbow 5s linear infinite}
#wkHub1236 .hub-title.wk-ttl{margin:0;padding:0 5px;align-self:flex-start;max-width:100%;line-height:1.2}
@media(prefers-reduced-motion:reduce){#wkHub1236 .hub-avatar[data-wk-frm]{animation:none}}

#wkHub1236 .hub-belli{border-radius:12px;background:#142433f5;border:1px solid #e5bc6770;padding:8px 10px;text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums;color:#ffda83;max-width:42vw;overflow:hidden;text-overflow:ellipsis}#wkHub1236 .hub-belli small{display:block;font-size:10px;color:#e8d4ab;font-weight:600}#wkHub1236 .hub-belli strong{font-size:clamp(12px,3.9vw,17px);font-weight:850}
#wkHub1236 .hub-tools{display:flex;justify-content:flex-end;gap:11px;padding-top:9px;flex-shrink:0}
html body #wkHub1236 .hub-tool{width:44px;height:44px;display:grid!important;place-items:center;padding:2px!important;background:#142433f5!important;border-radius:11px!important}
#wkHub1236 .hub-tool img{width:32px;height:32px;object-fit:contain;filter:drop-shadow(0 2px 3px #0009)}
#wkHub1236 .hub-scene{flex:1 0 auto;display:grid;grid-template-columns:clamp(82px,23vw,104px) minmax(0,1fr) clamp(82px,23vw,104px);align-items:start;gap:0;min-height:385px;padding-top:12px;padding-bottom:12px}
/* v1267: shared rows prevent the pack timer or quiz indicator from shifting one column. */
#wkHub1236 .hub-scene{--hub-icon1267:clamp(42px,12.5vw,62px);grid-template-rows:repeat(4,minmax(calc(var(--hub-icon1267) + 25px),max-content));align-content:start;row-gap:clamp(4px,1vh,10px)}
#wkHub1236 .hub-col{display:contents}
#wkHub1236 .hub-scene>div[aria-hidden="true"]{grid-column:2;grid-row:1/5;align-self:stretch}
#wkHub1236 .hub-col:first-child>.hub-entry{grid-column:1}
#wkHub1236 .hub-col:last-child>.hub-entry{grid-column:3}
#wkHub1236 .hub-col>.hub-entry:nth-child(1){grid-row:1}#wkHub1236 .hub-col>.hub-entry:nth-child(2){grid-row:2}#wkHub1236 .hub-col>.hub-entry:nth-child(3){grid-row:3}#wkHub1236 .hub-col>.hub-entry:nth-child(4){grid-row:4}
#wkHub1236[data-scene="home"] .hub-scene{touch-action:pan-y}
#wkHub1236 .hub-refresh1267 span{font:800 26px/1 system-ui,sans-serif!important;color:#fff;text-shadow:0 1px 3px #000}
#wkHub1236[data-scene]:not([data-scene="home"]) .hub-refresh1267{display:none!important}
@media(max-height:640px){#wkHub1236 .hub-scene{--hub-icon1267:40px;row-gap:4px}}
html body #wkHub1236 .hub-entry{display:flex!important;flex-direction:column!important;align-items:center;justify-content:flex-start;gap:0;padding:0 2px!important;width:100%;min-height:64px!important;border-radius:12px!important;white-space:normal!important;text-align:center;line-height:1.15!important;position:relative}
#wkHub1236 .hub-entry img{width:var(--hub-icon1267,48px);height:var(--hub-icon1267,48px);object-fit:contain;filter:drop-shadow(0 3px 4px #000a);pointer-events:none}
/* v1262: game-style labels sit against the transparent artwork; keep touch targets unchanged. */
#wkHub1236 .hub-entry>.hub-label{display:block;position:relative;z-index:1;margin-top:0;margin-inline:-8px;width:calc(100% + 16px);font:750 clamp(13px,3.7vw,16px)/1.15 system-ui,sans-serif;letter-spacing:0;text-align:center;white-space:nowrap;color:#fff;-webkit-text-stroke:2px #17202b;paint-order:stroke fill;text-shadow:0 2px 2px #000,0 1px 4px #000}
#wkHub1236 .hub-entry[data-hub-route="pack"]>.hub-label{white-space:nowrap;max-width:112px}
#wkHub1236 .hub-pack-state1262{position:absolute;left:max(3px,calc(50% - 37px));top:3px;width:12px;height:12px;border-radius:50%;background:#8af7ac;border:2px solid #0f231b;box-shadow:0 0 0 2px #142433,0 0 8px #8af7ac88;pointer-events:none;z-index:3}
#wkHub1236 .hub-pack-state1262:is([data-state=pending],[data-state=reward]){background:#ffcc70;border-color:#503916;box-shadow:0 0 0 2px #142433,0 0 8px #ffc36b80}
#wkHub1236 .hub-resume1253:disabled{opacity:.55;cursor:not-allowed}
@media(max-height:640px){#wkHub1236 .hub-entry>.hub-label{margin-top:0;font-size:clamp(12px,3.7vw,15px)}}
#wkHub1236 .hub-timer{position:absolute;z-index:3;top:0;left:0;display:block;margin:0;font:700 10px/1.15 system-ui,sans-serif;font-variant-numeric:tabular-nums;color:#ffdf91;background:#152133;padding:3px 4px;border-radius:6px;border:1px solid #d9b260a0;white-space:nowrap;pointer-events:none}
#wkHub1236 .hub-timer[hidden],#wkHub1236 .hub-pack-state1262[hidden]{display:none!important}
#wkHub1236 .hub-context-dock1378:not([hidden]){display:grid;grid-template-columns:repeat(var(--hub-dock-count1378,7),minmax(0,1fr));width:100%;gap:2px;padding:6px 2px;background:#142433f5;border:1px solid #c6ab748c;border-radius:14px;box-sizing:border-box;}
html body #wkHub1236 .hub-context-dock1378 .hub-entry{min-width:0;min-height:60px!important;}
#wkHub1236 .hub-context-dock1378 .hub-entry img{width:clamp(26px,8.8vw,48px);max-width:100%;height:clamp(26px,8.8vw,48px);object-fit:contain}
#wkHub1236 .hub-context-dock1378 .hub-entry>.hub-label{font-size:clamp(9px,2.6vw,13px);white-space:normal;width:100%;margin-inline:0;overflow-wrap:anywhere;line-height:1.15;-webkit-text-stroke:1px #17202b}
#wkHub1236 .hub-context-dock1378 .hub-entry{box-sizing:border-box;justify-content:center;gap:2px}
#wkHub1236[data-scene="bases"] .hub-context-dock1378 .hub-entry img{width:clamp(26px,8.8vw,48px);height:clamp(26px,8.8vw,48px)}
@media(max-width:360px){#wkHub1236 .hub-context-dock1378:not([hidden]){gap:1px;padding-inline:1px}html body #wkHub1236 .hub-context-dock1378 .hub-entry{padding-inline:0!important}#wkHub1236 .hub-context-dock1378 .hub-entry>.hub-label{font-size:9px;letter-spacing:-.15px}}
#wkHub1236 .hub-bottom{margin-top:auto;display:flex;flex-direction:column;align-items:center;gap:4px;flex-shrink:0;text-shadow:0 1px 3px #000}
html body #wkHub1236 .hub-harbor{display:flex!important;align-items:center;justify-content:center;gap:7px;min-height:44px!important;padding:4px 10px!important;font-size:12px!important;font-weight:750!important;border-radius:12px!important;background:#142433f5!important}
#wkHub1236 .hub-harbor img{width:32px;height:32px;object-fit:contain}
#wkHub1236 .hub-dots{display:flex;gap:6px;align-items:center}#wkHub1236 .hub-dots i{width:6px;height:6px;border-radius:10px;background:#fff8}
html body #wkHubReturn1236:not([hidden]){position:fixed!important;right:10px!important;bottom:calc(82px + env(safe-area-inset-bottom,0px))!important;z-index:800!important;display:flex!important;align-items:center;justify-content:center;gap:6px;min-height:44px!important;padding:8px 13px!important;border:1px solid var(--c-accent,#d8b45a)!important;border-radius:24px!important;background:var(--c-surface,#152436)!important;color:var(--c-text,#fff)!important;box-shadow:0 4px 16px #0006!important;font:700 13px system-ui,sans-serif!important;cursor:pointer}
html body.wk-hub-open1236 :is(#wkNoticeButton1187,#mobileBottomNav,.wk-totop,.ios-tabbar,.ios-topbar,body > header){visibility:hidden!important;pointer-events:none!important}
html body.wk-hub-open1236 > .container{visibility:hidden!important}
@media(max-height:640px){#wkHub1236 .hub-col{gap:7px}#wkHub1236 .hub-scene{min-height:330px;padding-top:5px}#wkHub1236 .hub-entry img{width:40px;height:40px}#wkHub1236 .hub-entry{min-height:54px!important}}

#wkHub1236 [hidden],html body #wkHub1236 button[hidden]{display:none!important}
/* v1264: three scenes, with a noninteractive locked teaser on the left. */
#wkHub1236 .hub-dots i[data-page]{width:6px;background:#fff8}
#wkHub1236[data-scene="bases"] .hub-dots i[data-page="bases"],#wkHub1236[data-scene="home"] .hub-dots i[data-page="home"],#wkHub1236[data-scene="harbor"] .hub-dots i[data-page="harbor"]{width:18px;background:var(--c-accent,#f3cf7d)}
#wkHub1236 .hub-scene-nav1264{display:flex;align-items:center;justify-content:space-between;gap:8px;width:min(100%,300px);margin:0 auto}
#wkHub1236[data-scene="home"] .hub-scene-nav1264{padding-bottom:15px}
#wkHub1236[data-scene="bases"] .hub-scene-nav1264{justify-content:flex-end}
#wkHub1236[data-scene="harbor"] .hub-scene-nav1264{justify-content:flex-start}
#wkHub1236[data-scene="bases"] :is(.hub-top,.hub-tools,.hub-resume1253){display:none!important}
#wkHub1236 .hub-bases1264{flex:1 0 auto;display:grid;place-items:center;min-height:240px;padding:24px 4px;color:#fff;text-align:center}
#wkHub1236 .hub-base-sign1264{width:min(86%,280px);padding:24px 12px 20px;border:1px solid #e5bc6766;border-radius:22px;background:color-mix(in srgb,var(--c-surface,#132638) 28%,#08131cb3);box-shadow:0 8px 28px #0005;text-shadow:0 2px 4px #000;display:flex;flex-direction:column;align-items:center;gap:10px}
#wkHub1236 .hub-base-art1264{position:relative;width:142px;height:142px;display:grid;place-items:center}
#wkHub1236 .hub-base-art1264>img{width:100%;height:100%;object-fit:contain;filter:grayscale(.85) brightness(.58) drop-shadow(0 3px 5px #0008);pointer-events:none}
#wkHub1236 .hub-base-lock1264{display:inline-grid;place-items:center;position:relative;width:23px;height:23px;flex:0 0 23px;color:#ffe4a2;font-size:20px;line-height:1;text-shadow:0 2px 4px #000}
#wkHub1236 .hub-base-art1264 .hub-base-lock1264{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:70px;height:70px;font-size:57px;filter:drop-shadow(0 4px 5px #0008)}
#wkHub1236 .hub-base-sign1264 h2{font:900 26px/1.15 system-ui,sans-serif!important;letter-spacing:0;color:#fff!important;margin:0!important;text-shadow:0 2px 4px #000}
#wkHub1236 .hub-base-sign1264 p{font:700 14px/1.4 system-ui,sans-serif;color:#f3dfb8;margin:0;max-width:220px}

#wkHub1236 .hub-port{flex:1 0 auto;min-width:0;padding:12px 0;display:flex;flex-direction:column;gap:10px}
#wkHub1236 .hub-port h2,#wkHub1236 .hub-port h3{margin:0!important;color:#fff!important;text-shadow:0 2px 5px #000;font-weight:850;letter-spacing:0}
#wkHub1236 .hub-port h2{font-size:23px}#wkHub1236 .hub-port h3{font-size:15px}
#wkHub1236 .hp-panel{background:color-mix(in srgb,var(--c-surface,#132638) 24%,#08131c);border:1px solid #e5bc6766;border-radius:15px;padding:11px;box-shadow:0 4px 16px #0006;color:#fff;min-width:0}
#wkHub1236 .hp-head{display:flex;align-items:center;gap:10px}#wkHub1236 .hp-head>img{width:55px;height:55px;object-fit:contain;filter:drop-shadow(0 2px 4px #0008)}
#wkHub1236 .hp-head>div{flex:1;min-width:0}html body #wkHub1236 .hp-home{flex:0 0 auto;background:#142438c9!important;border:1px solid #ffffff55!important;border-radius:9px!important;min-height:44px!important;padding:7px!important;font-size:12px!important}#wkHub1236 .hp-muted{font-size:11px;color:#c7d5e3;line-height:1.4;display:block}
#wkHub1236 .hp-counts{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;margin:9px 0 0}
#wkHub1236 .hp-counts>span{display:flex;flex-direction:column;gap:3px;text-align:center;background:#0b182ba8;border-radius:9px;padding:6px 2px;color:#dce6ef;font-size:10px}
#wkHub1236 .hp-counts b{font-size:19px;color:#ffe1a2;font-variant-numeric:tabular-nums}
#wkHub1236 .hp-actions{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;margin-top:9px}
html body #wkHub1236 .hp-action{display:flex!important;flex-direction:column;align-items:center;justify-content:center;gap:3px;background:#101e31a8!important;border:1px solid #ffffff24!important;border-radius:10px!important;padding:5px 2px!important;min-height:62px!important;font-size:11px!important;line-height:1.18!important;text-align:center}
#wkHub1236 .hp-action img{width:38px;height:38px;object-fit:contain}
#wkHub1236 .hp-list{display:grid;gap:7px;margin-top:8px}#wkHub1236 .hp-ship{display:grid;grid-template-columns:44px minmax(0,1fr);gap:8px;padding:8px;background:#081625b0;border:1px solid #ffffff20;border-radius:11px}
#wkHub1236 .hp-ship>img{width:44px;height:44px;object-fit:contain;align-self:start}
/* v1256: full width, static shipyard artwork; only visible cards are rendered. */
#wkHub1236 .hp-ship:has(.hp-model1256){grid-template-columns:minmax(0,1fr);gap:8px;padding:8px}
#wkHub1236 .hp-model1256{display:grid;place-items:center;position:relative;overflow:hidden;aspect-ratio:8/5;min-width:0;width:100%;background:#122238;border:1px solid #ffffff26;border-radius:9px;isolation:isolate;pointer-events:none}
#wkHub1236 .hp-model1256>img{width:64px;height:64px;object-fit:contain}
#wkHub1236 .hp-model1256>svg{width:100%!important;height:100%!important;max-width:none!important;display:block!important;position:absolute;inset:0;object-fit:contain;margin:0!important}
#wkHub1236 .hp-model1256 *,#wkHub1236 .hp-model1256 *::before,#wkHub1236 .hp-model1256 *::after{animation:none!important;transition:none!important}
#wkHub1236 .hp-model1256[data-art-state="fallback"]::after{content:"Предпросмотр недоступен";position:absolute;bottom:7px;font-size:10px;color:#c7d5e3}

#wkHub1236 .hp-ship[data-status="returned"],#wkHub1236 .hp-ship[data-status="huntReady"],#wkHub1236 .hp-ship[data-status="expeditionReady"]{border-color:#f4ca70;background:#4b371fdd}
#wkHub1236 .hp-name{display:block;overflow-wrap:anywhere;font-size:14px;line-height:1.2}#wkHub1236 .hp-status{color:#ffe0a1;font-size:12px;margin:4px 0;display:block;overflow-wrap:anywhere}
#wkHub1236 .hp-timer{font-variant-numeric:tabular-nums;color:#bfe4ff;font-size:12px}#wkHub1236 .hp-meter{height:5px;border-radius:6px;background:#ffffff25;overflow:hidden;margin:4px 0}#wkHub1236 .hp-meter>i{display:block;height:100%;background:#72d5b1;border-radius:6px}
html body #wkHub1236 .hp-open{border:1px solid #e2bd7777!important;background:#21394e!important;border-radius:9px!important;padding:6px 8px!important;min-height:40px!important;min-width:0!important;font-size:12px!important;font-weight:750!important;text-align:center!important;white-space:normal!important;display:block;width:100%;margin-top:7px!important}
#wkHub1236 .hp-task{padding:7px 0;border-bottom:1px solid #ffffff1f;font-size:12px;line-height:1.35}#wkHub1236 .hp-task:last-child{border-bottom:0}#wkHub1236 .hp-task b{display:block;overflow-wrap:anywhere}#wkHub1236 .hp-task em{font-style:normal;color:#ffe0a1}#wkHub1236 .hp-tasks summary{cursor:pointer;padding:8px 0;color:#ffdf9a;font-size:12px;font-weight:800}
#wkHub1236 .hp-task.ready{color:#ffe1a2}#wkHub1236 .hp-task.claimed{opacity:.7}
#wkHub1236 .hp-empty{padding:10px 0;font-size:12px;line-height:1.5;color:#dce6ef}
@media(max-width:350px){#wkHub1236 .hp-counts>span{font-size:9px}#wkHub1236 .hp-panel{padding:8px}#wkHub1236 .hp-actions{gap:3px}}

/* v1383: compact overview, with real ship artwork retained. */
#wkHub1236 .hp-counts1383{grid-template-columns:repeat(4,minmax(0,1fr))}
#wkHub1236 .hp-fleet1383 .hp-ship:has(.hp-model1256){grid-template-columns:minmax(0,1fr) minmax(0,1fr);align-items:center}
#wkHub1236 .hp-ship-info1383{min-width:0;overflow-wrap:anywhere}
#wkHub1236 .hp-fleet1383 .hp-model1256{box-sizing:border-box}
#wkHub1236 .hp-summary1383 .hp-task.ready .hp-muted{color:#ffe0a1}
@media(max-width:350px){#wkHub1236 .hp-counts1383{gap:3px}#wkHub1236 .hp-fleet1383 .hp-ship:has(.hp-model1256){grid-template-columns:minmax(0,1fr)}}
#wkHub1236 .hub-bases1264:not([hidden]){display:block;min-height:0;padding:8px 4px;flex:1 0 auto;align-self:stretch;width:100%;box-sizing:border-box}
#wkHub1236 .base-overview1384{width:100%;max-width:600px;box-sizing:border-box;margin-inline:auto}
#wkHub1236[data-scene="bases"] .hub-context-dock1378 .hub-entry>.hub-label{font-size:clamp(9px,2.4vw,12px);letter-spacing:-.12px}
#wkHub1236 .base-overview1384{display:grid;gap:10px;background:#142433f5;border:1px solid #c6ab748c;border-radius:14px;padding:12px;text-align:left}
#wkHub1236 .base-head1384{display:flex;align-items:center;gap:12px}#wkHub1236 .base-head1384 h2{color:#f1d398;margin:0}#wkHub1236 .base-art1384{object-fit:contain}
#wkHub1236 .base-overview1384 p{margin:0;color:#fff}#wkHub1236 .base-list1384{display:grid;gap:6px}#wkHub1236 .base-row1384{display:grid;gap:3px;padding:8px;border:1px solid #c6ab744a;border-radius:9px;background:#0c1d2d;color:#fff;overflow-wrap:anywhere}#wkHub1236 .base-muted1384{color:#e7d7b9!important}#wkHub1236 .hub-context-dock1378 button:disabled{opacity:.42;filter:grayscale(.75)}
@media(prefers-reduced-motion:reduce){#wkHub1236 *,#wkHubReturn1236{transition:none!important;animation:none!important}}
}

#wkHub1236 .hub-badge[hidden],#wkHub1236 .hub-completed[hidden]{display:none!important}
#wkHub1236 .hub-badge{position:absolute;top:0;right:8%;min-width:22px;height:22px;padding:2px 5px;display:grid;place-items:center;border:1px solid #ffc8b9;border-radius:99px;background:#c83d36;color:#fff;font-size:11px;font-weight:850;box-shadow:0 2px 4px #0009;font-variant-numeric:tabular-nums;pointer-events:none}
#wkHub1236 .hub-completed{position:absolute;z-index:3;top:calc(var(--hub-icon1267,48px) - 20px);left:0;display:grid;place-items:center;min-height:18px;border-radius:6px;background:#20533c;border:1px solid #a1dbb3;color:#d9ffe5;font:700 10px/1 system-ui,sans-serif;padding:2px 4px;white-space:nowrap;text-shadow:none;pointer-events:none;font-variant-numeric:tabular-nums}
#wkHub1236 .hub-harbor{position:relative}#wkHub1236 .hub-harbor .hub-badge{top:-5px;right:-5px}
@media(max-width:760px){
html body:is(.wk-hub-pack1239,.wk-game-unpack1249){overflow:hidden!important}
html body:is(.wk-hub-pack1239,.wk-game-unpack1249) #wkHubReturn1236,html body:is(.wk-hub-pack1239,.wk-game-unpack1249) :is(#mobileBottomNav,.ios-tabbar,.wk-totop){visibility:hidden!important;pointer-events:none!important}
html:root:root body:is(.wk-hub-pack1239,.wk-game-unpack1249) #wkCabinPaneDeck#wkCabinPaneDeck#wkCabinPaneDeck{position:fixed!important;inset:0!important;width:100%!important;height:100%!important;max-width:none!important;max-height:none!important;z-index:1900!important;overflow:auto!important;overscroll-behavior:contain!important;box-sizing:border-box!important;padding:calc(16px + env(safe-area-inset-top,0px)) 12px calc(16px + env(safe-area-inset-bottom,0px))!important;margin:0!important;background:linear-gradient(#071321df,#071321df),var(--wk-hub-pack-bg1239,none) center/cover no-repeat #071321!important;display:flex!important;flex-direction:column!important;justify-content:safe center!important;align-items:center!important;gap:0!important;border:0!important;border-radius:0!important;transform:none!important}
html body:is(.wk-hub-pack1239,.wk-game-unpack1249) #wkCabinPaneDeck>:not(#wkDkPack):not(#wkDkRules):not(#wkDkCloud){display:none!important}
html body:is(.wk-hub-pack1239,.wk-game-unpack1249) #wkCabinPaneDeck>#wkDkPack{width:100%!important;max-width:480px!important;min-width:0!important;margin:0!important;position:relative}
html body:is(.wk-hub-pack1239,.wk-game-unpack1249) #wkDkPack:has(>.wk-dk-stage.idle){box-sizing:border-box;background:var(--c-surface,#20354a);color:var(--c-text,#fff);border:1px solid var(--c-accent,#e6b966);border-radius:16px;padding:14px;box-shadow:0 12px 40px #0008}
html body:is(.wk-hub-pack1239,.wk-game-unpack1249) #wkDkPack>.hub-pack-head1239{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;margin:0 0 12px;font:800 16px/1.2 system-ui,sans-serif}
#wkDkPack .hub-pack-tools1333{display:flex;flex-wrap:wrap;gap:5px;max-width:100%}
html body:is(.wk-hub-pack1239,.wk-game-unpack1249) #wkDkPack>.hub-pack-head1239 button{min-width:44px;min-height:44px;padding:7px;border:1px solid var(--c-line,#668097);border-radius:10px;background:var(--c-surface-2,#294459);color:var(--c-text,#fff);font:700 13px system-ui,sans-serif;cursor:pointer}
html body:is(.wk-hub-pack1239,.wk-game-unpack1249) #wkDkPack>.hub-pack-head1239 button:disabled{opacity:.45;cursor:wait}
html body:is(.wk-hub-pack1239,.wk-game-unpack1249) #wkDkPack>.wk-dk-stage.idle #wkDkCta{display:flex!important;flex-direction:column!important;align-items:stretch!important}
html body:is(.wk-hub-pack1239,.wk-game-unpack1249) #wkDkPack>.wk-dk-stage.idle #wkDkCta>:not(.wk-dk-open){display:none!important}
/* v1268: retain pack notification and auto-opening controls in the dedicated waiting window. */
html body.wk-hub-pack1239:not(.wk-game-pack-check1249) #wkDkPack>.wk-dk-stage.idle #wkDkCta>:is(#wkDkNt,#wkDkAuto){display:block!important;width:100%;min-width:0;box-sizing:border-box}
html body.wk-hub-pack1239:not(.wk-game-pack-check1249) #wkCabinPaneDeck>#wkDkAutoLog:has(>.wk-dk-autolog){display:block!important;width:100%;max-width:480px;min-width:0;box-sizing:border-box;margin-top:12px}
html body.wk-hub-pack1239:has(#wkDkPack>.wk-dk-stage:not(.idle)) #wkCabinPaneDeck>#wkDkAutoLog{display:none!important}
html body.wk-hub-pack1239 #wkDkNt:empty{display:none!important}
html body.wk-hub-pack1239 #wkCabinPaneDeck:has(#wkFreeHistory1260){justify-content:flex-start!important}
#wkFreeHistory1260{display:grid;gap:10px;margin-top:18px;padding-top:14px;border-top:1px solid var(--c-line,#668097);text-align:left;min-width:0;max-width:100%;color:var(--c-text,#fff)}
#wkFreeHistory1260 h3{font:800 17px/1.3 system-ui,sans-serif;margin:0;color:inherit}
#wkFreeHistory1260 p{font:400 12px/1.5 system-ui,sans-serif;margin:0;color:inherit;opacity:.8;overflow-wrap:anywhere}
#wkFreeHistory1260 article{padding:10px;border:1px solid var(--c-line,#668097);border-radius:12px;background:var(--c-surface-2,#294459);min-width:0;display:grid;gap:6px}
#wkFreeHistory1260 .fh1260-head{display:flex;justify-content:space-between;align-items:baseline;gap:8px;flex-wrap:wrap;font:700 12px/1.3 system-ui,sans-serif}
#wkFreeHistory1260 .fh1260-head small{font-size:11px;opacity:.8}
#wkFreeHistory1260 ul{list-style:none;padding:0;margin:0;display:grid;gap:5px}
#wkFreeHistory1260 li{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:5px;align-items:center;border-left:3px solid #a1a1aa;padding:5px 7px;border-radius:4px;background:color-mix(in srgb,var(--c-surface,#20354a) 75%,transparent);font:600 12px/1.35 system-ui,sans-serif;overflow-wrap:anywhere}
#wkFreeHistory1260 li[data-r=rare]{border-color:#60a5fa}#wkFreeHistory1260 li[data-r=epic]{border-color:#a78bfa}#wkFreeHistory1260 li[data-r=legendary]{border-color:#f4c95d}
#wkFreeHistory1260 li small{display:block;font-size:11px;font-weight:400;opacity:.85}
#wkFreeHistory1260 li em{font:700 10px/1.2 system-ui,sans-serif;font-style:normal;padding:4px 5px;border-radius:5px;border:1px solid var(--c-line,#668097)}
#wkFreeHistory1260 li em.fresh{border-color:#56b88d;color:var(--c-text,#fff);background:color-mix(in srgb,#258756 27%,transparent)}
#wkFreeHistory1260 button{min-height:44px;border:1px solid var(--c-line,#668097);border-radius:10px;color:inherit;background:var(--c-surface-2,#294459);font:700 13px system-ui,sans-serif}
#wkFreeHistory1260 details{border-top:1px solid var(--c-line,#668097);padding-top:10px;display:grid;gap:8px}
#wkFreeHistory1260 details summary{cursor:pointer;font:700 13px/1.4 system-ui,sans-serif;padding:5px 0}

}
`; d.head.append(css);
  const root=d.createElement('main');root.id='wkHub1236';root.hidden=true;root.setAttribute('aria-label','Главное игровое меню');
  const back=d.createElement('button');back.id='wkHubReturn1236';back.hidden=true;back.type='button';back.textContent='⌂ Главная';back.setAttribute('aria-label','Вернуться на главный экран');
  // On desktop or direct article/game entry, keep hidden home art lazy. Home startup keeps its eager icons.
  const eagerHomeArt1278=()=>media.matches&&w.__wkHubLaunch1258?.home!==false;
  const art=k=>`<img loading="${eagerHomeArt1278()?'eager':'lazy'}"${eagerHomeArt1278()&&['articles','deck'].includes(k)?' fetchpriority="high"':''} src="${api.iconPath(k)}" alt="" draggable="false" decoding="async">`;
  const icon=(k,label,extra='',defer=false)=>`<button type="button" class="hub-entry" data-hub-route="${k}">${defer?`<img data-hub-src1385="${api.iconPath(k)}" alt="" draggable="false" decoding="async" width="48" height="48">`:art(k)}<span class="hub-label">${label}</span>${extra}</button>`;
  root.innerHTML=`<div class="hub-top"><button type="button" class="hub-player" data-hub-route="profile" aria-label="Мой профиль"><span class="hub-avatar" id="wkHubAvatar1236">?</span><span class="hub-ident"><span class="hub-name" id="wkHubName1236">Игрок</span><span class="hub-title" id="wkHubTitle1236">—</span></span></button><div class="hub-belli" aria-label="Баланс белли"><small>Белли</small><span class="hub-money1248"><img loading="${eagerHomeArt1278()?'eager':'lazy'}" decoding="async" src="assets/webp/currency/coin.webp?v=1184" alt="" width="23" height="23" draggable="false"><span class="hub-coin-fallback1257" aria-hidden="true" hidden>฿</span><strong id="wkHubBelli1236">—</strong></span></div></div><div class="hub-tools"><button type="button" class="hub-tool" aria-label="Общая доска заданий" title="Задания" data-hub-route="harborTasks">${art('harborTasks')}</button><button type="button" class="hub-tool hub-refresh1267" aria-label="Обновить страницу" title="Обновить страницу"><span aria-hidden="true">↻</span></button><button type="button" class="hub-tool" aria-label="Настройки" data-hub-route="settings">${art('settings')}</button><button type="button" class="hub-tool" aria-label="Журнал" data-hub-route="journal">${art('journal')}<i class="game-journal-count1332" hidden aria-hidden="true"></i></button><button type="button" class="hub-tool hub-account1248" aria-label="Меню аккаунта" title="Меню аккаунта"><span aria-hidden="true">⋯</span></button></div><div class="hub-scene" data-hub-swipe-zone><div class="hub-col">${icon('articles','Статьи')}${icon('pack','Набор карт','<span class="hub-timer" id="wkHubTimer1236">--:--</span><span class="hub-pack-state1262" id="wkHubPackState1239" hidden></span>')}${icon('achievements','Достижения','<span class="hub-badge" data-hub-count="achievements" hidden></span>')}${icon('progress','Прогресс')}</div><div aria-hidden="true"></div><div class="hub-col">${icon('deck','Колода')}${icon('polls','Опросы','<span class="hub-badge" data-hub-count="polls" hidden></span><span class="hub-completed" data-hub-count="quizCompleted" hidden></span>')}${icon('friends','Друзья','<span class="hub-badge" data-hub-count="friends" hidden></span>')}</div></div><div class="hub-bottom"><div class="hub-dots" aria-hidden="true"><i data-page="bases"></i><i data-page="home"></i><i data-page="harbor"></i></div><div class="hub-scene-nav1264"><button type="button" class="hub-harbor hub-bases-nav1264" data-hub-route="bases" aria-label="Базы">← Базы<span class="hub-badge" data-hub-count="sceneBases1421" hidden></span></button><button type="button" class="hub-harbor hub-port-nav1264" data-hub-route="harbor">${art('harbor')}Гавань →</button></div></div>`;
  const coin1257=root.querySelector('.hub-money1248 img'),coinFallback1257=root.querySelector('.hub-coin-fallback1257');
  function coinState1257(ok){coin1257.hidden=!ok;coinFallback1257.hidden=ok;}
  coin1257.addEventListener('load',()=>coinState1257(true));coin1257.addEventListener('error',()=>coinState1257(false));if(coin1257.complete&&!coin1257.naturalWidth)coinState1257(false);
  const homeShip1423=api.mountHomeShip1423(root);
  root.dataset.scene='home';root.setAttribute('data-hub-swipe-zone','');
  const homeScene=root.querySelector('.hub-scene'), port=d.createElement('section');port.className='hub-port';port.hidden=true;port.setAttribute('aria-label','Гавань');homeScene.after(port);
  const bases=d.createElement('section');bases.className='hub-bases1264';bases.hidden=true;bases.setAttribute('aria-label','Базы');
  bases.innerHTML=`<div class="base-overview1384"></div>`;homeScene.before(bases);
  const baseButton=root.querySelector('.hub-bases-nav1264'),harborButton=root.querySelector('.hub-port-nav1264');
  const sceneNav1430=root.querySelector('.hub-scene-nav1264');
  const homeButton1430=d.createElement('button');homeButton1430.type='button';homeButton1430.className='hub-harbor';homeButton1430.dataset.hubRoute='home';homeButton1430.textContent='Главная';
  baseButton.innerHTML='Базы<span class="hub-badge" data-hub-count="sceneBases1421" hidden></span>';
  harborButton.innerHTML='Гавань<span class="hub-badge" data-hub-count="sceneHarbor1421" hidden></span>';
  sceneNav1430.insertBefore(homeButton1430,harborButton);root.querySelector('.hub-tools').after(sceneNav1430);
  const summary1430=d.createElement('button');summary1430.type='button';summary1430.className='hub-harbor hub-summary1430';summary1430.textContent='Состояние';summary1430.hidden=true;summary1430.setAttribute('aria-expanded','false');
  let summaryOpen1430=false;

  const harborDock1378=d.createElement('nav');harborDock1378.className='hub-context-dock1378';harborDock1378.hidden=true;harborDock1378.setAttribute('aria-label','Разделы Гавани');
  harborDock1378.style.setProperty('--hub-dock-count1378',String(api.dockFor1378('harbor').length));
  harborDock1378.innerHTML=api.dockFor1378('harbor').map(([key,label])=>icon(key,label,`<span class="hub-badge" data-hub-count="${key}" hidden></span>`,true)).join('');

  const baseDock1384=d.createElement('nav');baseDock1384.className='hub-context-dock1378';baseDock1384.hidden=true;baseDock1384.setAttribute('aria-label','Разделы Баз');baseDock1384.style.setProperty('--hub-dock-count1378',String(api.dockFor1378('bases').length));baseDock1384.innerHTML=api.dockFor1378('bases').map(([key,label])=>icon(key,label,`<span class="hub-badge" data-hub-count="${key}" hidden></span>`,true)).join('');
  for(const dock of [harborDock1378,baseDock1384]){dock.classList.add('hub-desktop1430');dock.classList.remove('hub-context-dock1378');}
  homeScene.after(harborDock1378,baseDock1384,summary1430,port,bases);
  summary1430.addEventListener('click',()=>{
    if(!active||scene!=='bases')return;summaryOpen1430=!summaryOpen1430;
    summary1430.setAttribute('aria-expanded',String(summaryOpen1430));summary1430.textContent=summaryOpen1430?'Скрыть состояние':'Состояние';
    port.hidden=scene!=='harbor'||!summaryOpen1430;bases.hidden=scene!=='bases'||!summaryOpen1430;
    if(summaryOpen1430){if(scene==='harbor')refreshHarbor();else refreshBases1384();(scene==='harbor'?port:bases).scrollIntoView({block:'start',behavior:'auto'});}else{stopHarborArt1256();root.scrollTop=0;}
  });
  function loadDock1385(){if(!active||root.hidden||d.hidden)return;const dock=scene==='harbor'?harborDock1378:scene==='bases'?baseDock1384:null;if(!dock)return;for(const im of dock.querySelectorAll('img[data-hub-src1385]')){im.loading='eager';im.src=im.dataset.hubSrc1385;delete im.dataset.hubSrc1385;}}
  w.addEventListener('wk-home-ship1425',()=>homeShip1423.sync(session(),active&&scene==='home'));
  d.addEventListener('visibilitychange',()=>{loadDock1385();if(d.hidden)homeShip1423.clear();});
  function refreshBases1384(){if(active&&scene==='bases')api.paintBases1384(bases.querySelector('.base-overview1384'),baseDock1384,session());}
  const version1263=d.createElement('small');version1263.className='hub-version1263';version1263.textContent=/^\d+$/.test(build1263)?build1263:'1390';root.querySelector('.hub-bottom').append(version1263);
  const rewardResume1253=d.createElement('button');rewardResume1253.type='button';rewardResume1253.className='hub-harbor hub-resume1253';rewardResume1253.hidden=true;root.querySelector('.hub-bottom').prepend(rewardResume1253);
  rewardResume1253.addEventListener('click',()=>{const ss=session(),r=w.__wkMobileRewardPending1253?.();if(!active||!ss||ss.role==='guest'||r?.login!==ss.login||rewardResume1253.disabled||d.getElementById('wkArOv'))return;if(!w.__wkRewardResume1322?.())notice('Наградной набор пока недоступен. Проверь Облако.');});
  d.body.append(root,back);root.style.setProperty('--wk-hub-bg',`url("${api.backgroundFor(api.defaultBackground).path}")`);
  const $=id=>d.getElementById(id);const text=(el,value)=>{if(el.textContent!==value)el.textContent=value;};
  let packModal=null, packHadActive=false, progressPage1249=false, progressChild1249=false, owner=null, wantHome=false, routeToken=0, initial=true, active=false, inerted=[], avatarSig='', scene='home', returnScene='home', harborSig='', harborData=null;
  const initialParams=new URLSearchParams(w.__wkHubInitialUrl1236||'');
  const deepLink=w.__wkHubLaunch1258 ? !w.__wkHubLaunch1258.home : !!(initialParams.has('article')&&initialParams.has('id'));
  function session(){try{return w.__wikiCloud?.session?.()||null;}catch(e){return null;}}
  function loginOpen(){const el=$('wkLogin');return !!(el&&!el.hidden&&el.getClientRects().length);}
  function usable(){return media.matches&&!!session()&&!loginOpen();}
  const identity=s=>s?JSON.stringify([String(s.role||""),String(s.login||""),String(s.uid||"")]):null;
  function legacyInert(on){if(on){inerted=[];for(const el of [d.querySelector('body > header'),$('mobileBottomNav'),d.querySelector('body > .container')])if(el&&!el.inert){el.inert=true;inerted.push(el);}}else{for(const el of inerted)el.inert=false;inerted=[];}}
  function hide(){homeShip1423.clear();closeAccount1248();stopHarborArt1256();progressPage1249=false;progressChild1249=false;appearance.close(false);if(active)legacyInert(false);active=false;root.hidden=true;controller.setGestureActive(false);d.body.classList.remove('wk-hub-open1236');back.hidden=!usable();if(typeof shellSync1248==='function')shellSync1248();}
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const formatNum=v=>new Intl.NumberFormat('ru-RU',{maximumFractionDigits:0}).format(v);
  const states={idle:'В гавани',sail:'В плавании',returned:'Ожидает разгрузки',hunt:'На охоте',huntReady:'Охота завершена',waiting:'Ждёт напарника',expedition:'В экспедиции',expeditionReady:'Экспедиция завершена',repair:'На ремонте'};
  const due=x=>['returned','huntReady','expeditionReady'].includes(x.status);
  const underway=x=>['sail','hunt','expedition','waiting'].includes(x.status);
  const meter=(v,m)=>`<div class="hp-meter" aria-hidden="true"><i style="width:${Math.max(0,Math.min(100,m?100*v/m:0))}%"></i></div>`;
  const freeDuration1262=ms=>{const n=Math.min(3599,Math.max(1,Math.ceil(ms/1000)));return `${String(Math.floor(n/60)).padStart(2,'0')}:${String(n%60).padStart(2,'0')}`;};
  const duration=ms=>{const n=Math.max(0,Math.ceil(ms/1000)),h=Math.floor(n/3600);return `${String(h).padStart(2,'0')}:${String(Math.floor(n/60)%60).padStart(2,'0')}:${String(n%60).padStart(2,'0')}`;};
  const openBtn=(tab,label,id)=>`<button type="button" class="hp-open" data-hp-tab="${esc(tab)}"${Number.isInteger(id)?` data-hp-ship="${id}"`:''}>${esc(label)}</button>`;
  let harborObserver1256=null,harborFrame1256=0,harborQueue1256=new Set();
  function stopHarborArt1256(){if(harborObserver1256)harborObserver1256.disconnect();harborObserver1256=null;if(harborFrame1256)w.cancelAnimationFrame(harborFrame1256);harborFrame1256=0;harborQueue1256.clear();}
  function clearHarbor(){stopHarborArt1256();harborData=null;harborSig='';port.replaceChildren();}
  function harborArtFailed1257(el){
    const n=(Number(el.dataset.artAttempts)||0)+1;el.dataset.artAttempts=String(n);
    el.dataset.artState='fallback';el.dataset.artRetry=String(Date.now()+1500*n);
  }
  function renderHarborArt1256(el){
    const ss=session(),id=Number(el.dataset.hpModel),rev=Number(el.dataset.hpRev);
    if(!active||scene!=='harbor'||!el.isConnected||!ss||identity(ss)!==owner||ss.role==='guest'||harborData?.login!==ss.login)return;
    if(!harborData.ships.some(x=>x.id===id&&x.artRev===rev))return;
    let res=null;try{res=w.__wkMobileHarborArt1256?.(ss.login,id,rev);}catch(e){}
    if(!res||res.login!==ss.login||res.id!==id||res.rev!==rev||typeof res.svg!=='string'){harborArtFailed1257(el);return;}
    const t=d.createElement('template');t.innerHTML=res.svg;const svg=t.content.firstElementChild;
    if(t.content.children.length!==1||svg?.localName!=='svg'||svg.namespaceURI!=='http://www.w3.org/2000/svg'){harborArtFailed1257(el);return;}
    // This is trusted renderer markup, not a second game engine. Remove active elements
    // and handlers as defense in depth; keep SVG filters, masks and image layers intact.
    svg.querySelectorAll('script,foreignObject,iframe,object,embed,a,animate,animateTransform,animateMotion,set,style').forEach(n=>n.remove());
    for(const n of [svg,...svg.querySelectorAll('*')])for(const a of Array.from(n.attributes)){
      if(/^on/i.test(a.name))n.removeAttribute(a.name);
      else if(/^(?:xlink:)?href$/i.test(a.name)){
        const v=a.value.trim(),image=n.localName==='image'||n.localName==='feImage';
        if(!v.startsWith('#')&&!(image&&/^(?:https?:\/\/|data:image\/|(?:\.\/)?assets\/webp\/)/i.test(v)))n.removeAttribute(a.name);
      }
    }
    svg.setAttribute('aria-hidden','true');svg.removeAttribute('role');svg.removeAttribute('aria-label');svg.setAttribute('focusable','false');
    el.replaceChildren(svg);el.dataset.artState='ready';
  }
  function drainHarborArt1256(){harborFrame1256=0;if(!active||scene!=='harbor'){stopHarborArt1256();return;}const el=harborQueue1256.values().next().value;if(el){harborQueue1256.delete(el);try{renderHarborArt1256(el);}catch(e){harborArtFailed1257(el);}}if(harborQueue1256.size)harborFrame1256=w.requestAnimationFrame(drainHarborArt1256);}
  function enqueueHarborArt1256(el){if(el.dataset.artState!=='pending')return;harborQueue1256.add(el);if(!harborFrame1256)harborFrame1256=w.requestAnimationFrame(drainHarborArt1256);}
  function observeHarborArt1256(){
    if(!active||scene!=='harbor')return;
    for(const el of port.querySelectorAll('.hp-model1256[data-art-state="fallback"][data-art-retry]')){
      if(Number(el.dataset.artAttempts)<3&&Date.now()>=Number(el.dataset.artRetry))el.dataset.artState='pending';
    }
    const nodes=port.querySelectorAll('.hp-model1256[data-art-state="pending"]');if(!nodes.length)return;
    if(!w.IntersectionObserver){nodes.forEach(enqueueHarborArt1256);return;}
    if(!harborObserver1256)harborObserver1256=new w.IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){harborObserver1256?.unobserve(e.target);enqueueHarborArt1256(e.target);}},{root,rootMargin:'160px 0px'});
    nodes.forEach(el=>{if(!harborQueue1256.has(el))harborObserver1256.observe(el);});
  }

  function switchScene(next){
    if(w.WKMobileLite1512?.active())next='home';
    const changed=scene!==next||root.dataset.scene!==next;if(active&&next!=='harbor'&&!w.__wkLinks1415?.pending()&&!w.__wkLinks1415?.replaying())w.__wkLinks1415?.open(next,next);if(changed&&active)w.__wkPerf1270?.begin?.(next);scene=next;
    if(changed||!harborButton.dataset.scene){
      root.dataset.scene=next;summaryOpen1430=false;summary1430.hidden=next!=='bases';summary1430.textContent='Состояние';summary1430.setAttribute('aria-expanded','false');harborDock1378.hidden=next!=='harbor';baseDock1384.hidden=next!=='bases';homeScene.hidden=next!=='home';port.hidden=true;bases.hidden=true;version1263.hidden=false;baseButton.hidden=false;
      root.setAttribute('aria-label',next==='harbor'?'Гавань':next==='bases'?'Базы':'Главное игровое меню');
      harborButton.dataset.scene=next;for(const b of [baseButton,homeButton1430,harborButton])b.setAttribute('aria-current',b.dataset.hubRoute===next?'page':'false');
      
    }
    loadDock1385();
    appearance.apply();homeShip1423.sync(session(),active&&next==='home');
    if(!harborButton.querySelector('[data-hub-count]'))harborButton.insertAdjacentHTML('beforeend','<span class="hub-badge" data-hub-count="sceneHarbor1421" hidden></span>');
    if(changed)root.scrollTop=0;
    stopHarborArt1256();if(next==='bases')refreshBases1384();if(next==='harbor'&&active&&!w.__wkLinks1415?.pending()&&!w.__wkLinks1415?.replaying()){if(openHarbor1464())return;}
    if(active)w.__wkPerf1270?.ready?.(next);
  }
  function refreshHarbor(projected){
    if(scene!=='harbor'||!active)return;
    const s=session();let data=null;try{const raw=projected===undefined?w.__wkMobileHarborSnapshot1237?.():projected;if(raw&&s&&s.role!=='guest'&&raw.login===s.login)data=raw;}catch(e){}
    harborData=data;
    if(!summaryOpen1430)return;
    const signature=JSON.stringify([s?.login,s?.role,data]);
    if(signature!==harborSig){
      harborSig=signature;
      stopHarborArt1256();
      const oldModels=new Map(Array.from(port.querySelectorAll('.hp-model1256[data-art-state="ready"],.hp-model1256[data-art-retry]')).map(el=>[el.dataset.hpModel+'|'+el.dataset.hpRev,el]));
      const focus=port.contains(d.activeElement)?[d.activeElement.dataset.hpTab,d.activeElement.dataset.hpShip]:null;
      const scroll=root.scrollTop;
      let html=`<div class="hp-head">${art('harbor')}<div><h2>Гавань</h2><span class="hp-muted">Флот, задания и морские путешествия</span></div></div>`;
      if(!data){html+=`<div class="hp-panel hp-empty">${s?.role==='guest'?'Гавань доступна участникам после входа.':'Загрузка данных флота…'}</div>`;}
      else{
        const ships=Array.isArray(data.ships)?data.ships:[], overview=api.harborOverview1383(data), c=overview.counts;
        html+=`<section class="hp-panel"><h3>Мой флот · ${ships.length}</h3><div class="hp-counts hp-counts1383"><span><b>${c.idle}</b>В порту</span><span><b>${c.repair}</b>На ремонте</span><span><b>${c.sailing}</b>В море</span><span><b>${c.ready}</b>Вернулись</span></div></section>`;
        html+=`<section class="hp-panel hp-fleet1383"><h3>Корабли</h3><div class="hp-list">`;
        if(!ships.length&&!data.building)html+=`<div class="hp-empty">Пока нет кораблей. Построй лодку в разделе «Флот».</div>`;
        if(data.building)html+=`<div class="hp-ship">${art('harbor')}<div><b class="hp-name">${esc(data.building.name)} · строится</b><span class="hp-timer" data-hp-end="${Number(data.building.end)||0}"></span></div></div>`;
        for(const x of ships){const label=api.harborAction1383(x);html+=`<article class="hp-ship" data-status="${esc(x.status)}"><div class="hp-model1256" data-hp-model="${Number(x.id)}" data-hp-rev="${Number(x.artRev)||0}" data-art-state="${x.artRev?'pending':'fallback'}">${art('fleet')}</div><div class="hp-ship-info1383"><b class="hp-name">${esc(x.name)}</b><span class="hp-muted">${esc(x.type)} · прочность ${Math.round(x.hp)}%</span>${meter(x.hp,100)}<span class="hp-status">${esc(states[x.status]||'Статус неизвестен')}</span>${x.status!=='idle'?`<span class="hp-muted">${esc(x.detail)}</span>`:''}${x.end>0&&!due(x)&&x.status!=='waiting'?`<span class="hp-timer" data-hp-end="${Number(x.end)}"></span>`:''}${label?openBtn(x.tab,label,x.id):''}</div></article>`;}
        html+='</div></section>';
        if(data.voyPacks>0||data.voyPackActive||data.stash>0){html+='<section class="hp-panel hp-rewards1383"><h3>Добыча и награды</h3>';if(data.voyPacks>0||data.voyPackActive)html+=`<div class="hp-task ready"><b>Наборы из плаваний: ${Math.max(0,Math.floor(Number(data.voyPacks)||0))}</b>${data.voyPackActive?'<span class="hp-muted">Есть недосмотренный набор</span>':''}</div>`;if(data.stash>0)html+=`<div class="hp-task ready"><b>Добыча автоплаваний: ${Math.floor(data.stash)} рейсов</b></div>`;html+=openBtn('voy',data.voyPackActive?'Продолжить распаковку':'К добыче')+'</section>';}
        const taskReady=overview.periods.reduce((n,p)=>n+p.ready,0);
        html+=`<section class="hp-panel hp-tasks hp-summary1383"><div class="hp-head">${art('harborTasks')}<div><h3>Доска заданий</h3><span class="hp-muted">Путь к Ван Пис · ${data.goalDone} из ${data.goalTotal}${taskReady?' · доступно наград: '+taskReady:''}</span></div></div>${meter(data.goalDone,data.goalTotal)}`;
        html+=data.goal?`<div class="hp-task"><b>${esc(data.goal.title)}</b>${meter(data.goal.current,data.goal.total)}<span class="hp-muted">${data.goal.current} из ${data.goal.total} · ${esc(data.goal.reward)}</span></div>`:'<div class="hp-task">Все главные цели выполнены.</div>';
        for(const p of overview.periods){html+=`<div class="hp-task ${p.ready?'ready':''}"><b>${p.label}</b>${p.total===null?`<span class="hp-muted">${ships.length?'Открой доску для обновления':'После постройки лодки'}</span>`:`${meter(p.done,p.total)}<span class="hp-muted">Получено ${p.done} из ${p.total}${p.ready?' · '+p.ready+' к получению':''}</span>`}</div>`;}
        html+='</section>';
      }
      port.innerHTML=html;
      for(const el of port.querySelectorAll('.hp-model1256')){const prev=oldModels.get(el.dataset.hpModel+'|'+el.dataset.hpRev);if(prev)el.replaceWith(prev);}
      if(focus){Array.from(port.querySelectorAll('[data-hp-tab]')).find(el=>el.dataset.hpTab===focus[0]&&el.dataset.hpShip===focus[1])?.focus({preventScroll:true});}
      root.scrollTop=scroll;
    }
    observeHarborArt1256();
    for(const el of port.querySelectorAll('[data-hp-end]'))text(el,+el.dataset.hpEnd>Date.now()?'Осталось '+duration(+el.dataset.hpEnd-Date.now()):'Время вышло · открой раздел');
  }
  const badgeNodes1385=new Map();
  function badge(key,n,label){
    const count=Number.isFinite(n)?Math.max(0,Math.floor(n)):0;
    // Keep stable dock nodes; the scene switch may recreate the harbor shortcut badge.
    let nodes=badgeNodes1385.get(key);if(key==='sceneHarbor1421'||!nodes){nodes=Array.from(root.querySelectorAll(`[data-hub-count="${key}"]`));if(key!=='sceneHarbor1421')badgeNodes1385.set(key,nodes);}
    for(const el of nodes){
      const shown=!!count;
      if(el.hidden===shown)el.hidden=!shown;
      if(shown){text(el,key==='quizCompleted'?'✓ '+count+'/6':count>99?'99+':String(count));const v=label+': '+count;if(el.getAttribute('aria-label')!==v)el.setAttribute('aria-label',v);if(el.title!==v)el.title=v;}else{if(el.hasAttribute('aria-label'))el.removeAttribute('aria-label');if(el.hasAttribute('title'))el.removeAttribute('title');}
    }
  }
  function rewardIndicators(s,data){
    let r=null,h=null,hb=null;
    if(data&&s.role!=='guest'){
      try{const a=w.__wkMobileRewardSnapshot1239?.();if(a?.login===s.login)r=a;}catch(e){}
      try{
        if(w.WKMobileLite1512?.active()){}else if(scene==='harbor'||typeof w.__wkMobileHarborBadges1283!=='function'){
          const a=w.__wkMobileHarborSnapshot1237?.();if(a?.login===s.login)h=a;
        }else{
          const a=w.__wkMobileHarborBadges1283();if(a?.login===s.login)hb=a;
        }
      }catch(e){}
    }
    let pending=null;try{const q=w.__wkMobileRewardPending1253?.();if(data&&s.role!=='guest'&&q?.login===s.login)pending=q;}catch(e){}
    rewardResume1253.hidden=!pending;rewardResume1253.disabled=!!data?.pendingPack;rewardResume1253.title=rewardResume1253.disabled?'Сначала заверши обычный набор':'';if(pending)text(rewardResume1253,'Продолжить: '+pending.title+' · '+pending.n);else text(rewardResume1253,'');
    let social=null;try{const x=w.__wkMobileDeckNav1259?.state();if(data&&s.role!=='guest'&&x?.login===s.login)social=x;}catch(e){}
    badge('friends',social?.incoming,'Входящие предложения обмена');
    badge('achievements',r?.achievements,'Незабранные награды за достижения');
    badge('polls',r?.examPacks,'Наградные наборы за экзамены');
    badge('quizCompleted',r?.quizCompleted,'Выполненные задания опросов (награды начисляются автоматически)');
    const returned=hb?hb.returned:h?.ships?.filter(due).length,tasks=hb?hb.tasks:h?[...(h.daily||[]),...(h.weekly||[])].filter(x=>!x.claimed&&x.current>=x.total).length:0;
    badge('voyages',returned,'Корабли с завершённым плаванием или охотой');
    badge('harborTasks',tasks,'Незабранные награды Гавани');
    const baseData1430=data?api.readBases1384(s):null;const notices=api.sceneNotices1421({returned,tasks},baseData1430);
    badge('baseProduction',baseData1430?.rows?.reduce((n,r)=>n+(Number(r.production1414?.full)||0),0),'Заполненные склады');
    badge('baseExplore',baseData1430?.rows?.reduce((n,r)=>n+(r.eventPending1411?1:0)+[r.exploration1414,r.excavation1564].filter(j=>j&&!j.invalid&&(j.event||(j.end>0&&j.end<=Date.now()))).length,0),'Исследования и события');
    badge('sceneHarbor1421',notices.harbor,notices.harborDetails.join(' · '));badge('sceneBases1421',notices.bases,notices.baseDetails.join(' · '));return h;
  }
  let freeHistLimit1260=api.packHistory1333.initial,freeHistAt1260=0,freeHistSig1260='',freeHistView1260=null;
  function resetFreeHist1260(){freeHistLimit1260=api.packHistory1333.initial;freeHistAt1260=0;freeHistSig1260='';freeHistView1260=null;d.querySelector('#wkFreeHistory1260')?.remove();}
  function paintFreeHist1260(host,ss,force=false){
    let node=host.querySelector('#wkFreeHistory1260');
    const now=Date.now();if(force||!node||now-freeHistAt1260>=1000){
      freeHistAt1260=now;let snap=null;try{snap=w.__wkMobileFreeHistory1260?.();}catch(e){}
      freeHistView1260=snap?.login===ss.login?snap:null;
    }
    const view=freeHistView1260, sig=JSON.stringify([ss.login,freeHistLimit1260,view]);
    if(node&&freeHistSig1260===sig)return;
    if(!node){node=d.createElement('section');node.id='wkFreeHistory1260';node.setAttribute('aria-label','История бесплатных наборов');host.append(node);}
    const wasOpen=node.querySelector('details')?.open||false;freeHistSig1260=sig;
    const el=(tag,txt,cls)=>{const e=d.createElement(tag);if(txt!=null)e.textContent=txt;if(cls)e.className=cls;return e;};
    function row(p){const a=el('article'),h=el('div',null,'fh1260-head');h.append(el('b',api.packHistory1333.date(p.t)),el('small',api.packHistory1333.source(p)));a.append(h);const ul=el('ul');for(const c of p.cards||[]){const li=el('li'),label=el('div',c.name||'Карточка недоступна');if(['common','rare','epic','legendary'].includes(c.rarity))li.dataset.r=c.rarity;const sub=[c.arc,c.rarityName,c.variant].filter(Boolean).join(' · ');if(sub)label.append(el('small',sub));li.append(label);if(typeof c.fresh==='boolean'&&c.rarity)li.append(el('em',c.fresh?'НОВАЯ':'Повтор',c.fresh?'fresh':''));ul.append(li);}a.append(ul);return a;}
    node.replaceChildren(el('h3','История открытий'));
    if(!view){node.append(el('p','История пока недоступна. Ожидаем загрузку колоды.'));return;}
    node.append(el('p',api.packHistory1333.intro));
    const rows=Array.isArray(view.rows)?view.rows:[];
    if(!rows.length)node.append(el('p','Пока нет сохранённых полных открытий.'));
    for(const p of rows.slice(0,freeHistLimit1260))node.append(row(p));
    if(rows.length>freeHistLimit1260){const b=el('button','Показать ещё · '+(rows.length-freeHistLimit1260));b.type='button';b.addEventListener('click',()=>{freeHistLimit1260+=api.packHistory1333.step;paintFreeHist1260(host,ss);});node.append(b);}
    if(Array.isArray(view.legacy)&&view.legacy.length){const det=el('details');det.open=wasOpen;det.append(el('summary','Прежние редкие выпадения · '+view.legacy.length),el('p',api.packHistory1333.legacy));for(const p of view.legacy)det.append(row(p));node.append(det);}
  }
  // v1271: the fast pack poll exists only during an active mobile pack window.
  let packTimer1271=0;
  function reconcilePack1271(){
    const needed=!!(packModal&&media.matches&&!d.hidden);
    if(!needed&&packTimer1271){w.clearInterval(packTimer1271);packTimer1271=0;}
    if(needed&&!packTimer1271)packTimer1271=w.setInterval(()=>{if(packModal&&media.matches&&!d.hidden)syncPackModal();else reconcilePack1271();},150);
  }
  function clearPackModal(){resetFreeHist1260();packModal=null;reconcilePack1271();packHadActive=false;d.body.classList.remove('wk-hub-pack1239','wk-game-pack-check1249','wk-pack-entry1268');d.body.style.removeProperty('--wk-hub-pack-bg1239');d.querySelector('#wkDkPack>.hub-pack-head1239')?.remove();}
  function closePackModal(){if(!packModal||w.__wkMobilePackCheck1239?.()||$('wkDkRules')||$('wkDkCloud')||$('wkArOv')||d.querySelector('dialog[open]'))return;const h=$('wkDkPack');if(h?.querySelector('.wk-dk-stage:not(.idle)'))return;clearPackModal();home();}
  function syncPackModal(){
    if(!packModal)return;
    const ss=session(), pane=$('wkCabinPaneDeck');
    if(!media.matches||!ss||ss.login!==packModal.login||packModal.token!==routeToken||!pane||!pane.getClientRects().length){clearPackModal();return;}
    const host=pane.querySelector('#wkDkPack'), stage=host?.querySelector('.wk-dk-stage');
    if(!stage)return;
    if(!d.body.classList.contains('wk-hub-pack1239')){d.body.style.setProperty('--wk-hub-pack-bg1239',root.style.getPropertyValue('--wk-hub-bg'));d.body.classList.add('wk-hub-pack1239');}
    const opening=!stage.classList.contains('idle');
    if(w.__wkMobilePackCheck1239?.()||stage.querySelector('.wk-test-pack1393'))packModal.auto=false;
    if(!opening&&packModal.auto&&!packModal.started&&!$('wkDkRules')&&!$('wkDkCloud')&&!$('wkArOv')&&!d.querySelector('dialog[open]')){
      let snap=null;try{snap=w.__wkMobileHomeSnapshot1236?.();}catch(e){}
      if(api.packView1333(snap,ss.login).ready){
        const btn=stage.querySelector('#wkDkCta [data-act="open"]');
        if(btn&&!btn.disabled&&!w.__wkMobilePackCheck1239?.()){
          packModal.started=true;btn.click();return;
        }
      }else if(snap?.login===ss.login&&(Number.isFinite(snap.remainingMs)||snap.pendingPack||snap.pendingReward1322))packModal.auto=false;
    }
    if(opening){packModal.auto=false;resetFreeHist1260();d.body.classList.remove('wk-game-pack-check1249');packHadActive=true;host.querySelector('.hub-pack-head1239')?.remove();return;}
    if(packHadActive){packHadActive=false;packModal.auto=false;}
    let head=host.querySelector('.hub-pack-head1239');
    if(!head){head=d.createElement('div');head.className='hub-pack-head1239';head.innerHTML='<span>Набор карт</span><div class="hub-pack-tools1333"><button type="button" data-pack-tool="rules">Правила</button><button type="button" data-pack-tool="cloud">Облако</button><button type="button" data-pack-tool="back" aria-label="Закрыть окно набора">Закрыть</button></div>';host.prepend(head);head.addEventListener('click',e=>{const b=e.target.closest('[data-pack-tool]');if(!b||b.disabled||!packModal)return;const k=b.dataset.packTool;if(k==='back'){closePackModal();return;}if(w.__wkMobilePackCheck1239?.()||$('wkDkRules')||$('wkDkCloud')||$('wkArOv')||d.querySelector('dialog[open]'))return;const native=pane.querySelector('.wk-pane-head [data-act="'+k+'"]');if(native&&!native.disabled)native.click();});}
    const disabled=!!w.__wkMobilePackCheck1239?.(),blocked=disabled||!!($('wkDkRules')||$('wkDkCloud')||$('wkArOv')||d.querySelector('dialog[open]'));for(const b of head.querySelectorAll('button')){const k=b.dataset.packTool,native=k==='back'?null:pane.querySelector('.wk-pane-head [data-act="'+k+'"]');b.disabled=blocked||(k!=='back'&&(!native||native.disabled));}
    text(head.querySelector('span'),disabled?'Проверка облачной колоды…':'Набор карт');
    d.body.classList.toggle('wk-game-pack-check1249',disabled);
    if(!disabled)paintFreeHist1260(host,ss);else resetFreeHist1260();
  }
  d.addEventListener('keydown',e=>{if(e.key==='Escape'&&packModal){closePackModal();}});
  // Existing pack renderer may replace the host after cloud checks or card animations.
  d.addEventListener('click',e=>{if(packModal&&e.target.closest('#wkDkPack'))w.setTimeout(syncPackModal,0);},true);
  function applyHomeCosmetics1292(c){
    c=c||{};
    const avatar=$('wkHubAvatar1236'),name=$('wkHubName1236'),title=$('wkHubTitle1236');
    const attr=(el,k,v)=>{if(v){if(el.getAttribute(k)!==v)el.setAttribute(k,v);}else if(el.hasAttribute(k))el.removeAttribute(k);};
    const nk=String(c.nkc||''),mode=c.nkt;
    const n=mode==='n'||mode==='b'?nk:'',t=mode==='t'||mode==='b'?nk:'';
    attr(avatar,'data-wk-frm',c.avf||'');attr(name,'data-wk-nk',n);attr(title,'data-wk-nk',t);
    if(name.classList.contains('wk-nm')!==!!n)name.classList.toggle('wk-nm',!!n);
    if(title.classList.contains('wk-ttl')!==!!t)title.classList.toggle('wk-ttl',!!t);
  }
  function clearPlayer(){applyHomeCosmetics1292(null);rewardResume1253.hidden=true;rewardResume1253.disabled=false;rewardResume1253.title="";rewardResume1253.textContent="";root.querySelector('[data-hub-route=pack]').setAttribute("aria-label","Набор карт");root.querySelector('[data-hub-route=pack]').removeAttribute("title");avatarSig="";$("wkHubAvatar1236").textContent="?";text($("wkHubName1236"),"Игрок");text($("wkHubTitle1236"),"—");text($("wkHubBelli1236"),"—");text($("wkHubTimer1236"),"--:--");$("wkHubTimer1236").hidden=false;$("wkHubPackState1239").hidden=true;text($("wkHubPackState1239"),"");for(const el of root.querySelectorAll("[data-hub-count]")){el.hidden=true;el.textContent="";el.removeAttribute("title");el.removeAttribute("aria-label");}}
  const balanceFmt1385=new Intl.NumberFormat('ru-RU',{maximumFractionDigits:0});
  let harborOpening1464=false;
  function openHarbor1464(){if(w.WKMobileLite1512?.active())return false;const ss=session();if(harborOpening1464||!active||scene!=='harbor'||!ss||typeof w.wkOpenShipTab!=='function'||w.__wkLinks1415?.pending()||w.__wkLinks1415?.replaying()||(ss.role!=='guest'&&!w.__wkDeckApi?.ready?.()))return false;harborOpening1464=true;try{return go('voyages')===true;}finally{harborOpening1464=false;}}
  function harborBack1464(){const r=w.__wkLinks1415?.current();return returnScene==='harbor'&&['voyages','currentVoyages'].includes(r?.view)?'home':returnScene;}
  function backLabel1464(){const k=harborBack1464();return {harbor:'Плавания',bases:'Базы',home:'Главная'}[k];}
  function refresh(){
    if(!active)return;if(openHarbor1464())return;const s=session();if(!s||identity(s)!==owner){homeShip1423.clear();clearPlayer();return;}homeShip1423.sync(s,scene==='home');
    let snap=null;try{snap=w.__wkMobileHomeSnapshot1236?.();}catch(e){console.warn("mobile snapshot",e);}const data=snap&&snap.login===s.login&&s.role!=='guest'?snap:null;
    text($('wkHubName1236'),String(s.name||s.login||'Гость'));
    text($('wkHubTitle1236'),data?(data.title||'Без титула'):(s.role==='guest'?'Гость':'Загрузка профиля…'));
    text($('wkHubBelli1236'),data?balanceFmt1385.format(data.belli):'—');
    applyHomeCosmetics1292(data?.cosmetics);
    let av='';try{if(s.role!=='guest')av=w.__wkAvHTML?.(s.login)||'';}catch(e){}
    const sig=String(s.login)+'|'+av+'|'+s.name;if(sig!==avatarSig){avatarSig=sig;const host=$('wkHubAvatar1236');if(av)host.innerHTML=av;else host.textContent=String(s.name||s.login||'?').charAt(0).toUpperCase();}
    const timer=$('wkHubTimer1236'), status=$('wkHubPackState1239');
    const view=api.packView1333(data,s.login),btn=root.querySelector('[data-hub-route=pack]');
    timer.hidden=view.state!=='waiting';text(timer,view.timer);status.hidden=view.state==='waiting';status.dataset.state=view.state;status.setAttribute('aria-hidden','true');text(status,'');btn.setAttribute('aria-label','Набор карт · '+view.detail);btn.title=view.detail;
    rewardIndicators(s,data);if(scene==='bases')refreshBases1384();
  }
  function show(){progressPage1249=false;progressChild1249=false;if(!usable()){hide();return;}routeToken++;if(!active){legacyInert(true);summaryOpen1430=false;summary1430.textContent='Состояние';summary1430.setAttribute('aria-expanded','false');port.hidden=true;bases.hidden=true;root.scrollTop=0;}active=true;root.hidden=false;controller.setGestureActive(true);back.hidden=true;d.body.classList.add('wk-hub-open1236');switchScene(controller.getState().scene);w.__wkHubBootDone1258?.();if(!active)return;refresh();if(!active)return;if(scene==='home')w.__wkPerf1270?.boot?.('homeReady');if(typeof shellSync1248==='function')shellSync1248();}
  function notice(s){if(typeof w.__wkToast==='function')w.__wkToast(s);else console.warn(s);}
  function retry(token,fn,n=0,limit=30){if(token!==routeToken||!usable()||identity(session())!==owner)return;try{if(fn())return;}catch(e){console.warn('mobile route',e);}if(n<limit)w.setTimeout(()=>retry(token,fn,n+1,limit),100);else {notice('Раздел не загрузился. Вернись на главный экран и попробуй снова.');if(typeof shellSync1248==='function')shellSync1248();}}
  function openCab(k,token){if(typeof w.switchTab!=='function')return false;w.switchTab('favorites');retry(token,()=>{const b=d.querySelector(`#favoritesSection .cabin-subnav [data-cabin-tab="${k}"],#favoritesSection .cabin-subnav [data-wk-cabin-tab="${k}"]`);if(k==='overview'){if(typeof w.__wkCabOpen==='function'){w.__wkCabOpen('overview');return true;}const o=d.querySelector('#favoritesSection .wk-ov-tab');if(o){o.click();return true;}return false;}if(!b)return false;if(d.documentElement.classList.contains('ios-app')&&typeof w.__wkCabOpen==='function'){w.__wkCabOpen(k);if(!b.classList.contains('active')&&b.getAttribute('aria-selected')!=='true'){b.click();$('favoritesSection')?.classList.add('ios-cabin-in');}}else b.click();return true;});return true;}
  function go(route,tab,ship){
    if(w.WKMobileLite1512?.active()&&w.WKMobileLite1512.marine(route)){notice('Корабли и базы отключены на этом телефоне. Включи их в настройках.');return false;}
    closeQuick1434();
    w.__wkPerf1270?.begin?.(route);
    w.__wkGameRouteChosen1259=true;
    if(route!=='settings'&&route!=='journal')w.__wkMobileDeckNav1259?.closeFleet?.(false);
    closeAccount1248();
    if(route==='settings'){try{if(appearance.open()!==false)return;}catch(e){console.warn('mobile appearance',e);}controller.dispatch({type:'back'});go('legacySettings');return;}
    if(route==='journal'){controller.dispatch({type:'back'});openJournal1332(root.querySelector('[data-hub-route=journal]'));return;}
    returnScene=scene;const label1384={harbor:'Гавань',bases:'Базы',home:'Главная'}[returnScene];back.textContent='← '+label1384;back.setAttribute('aria-label','Вернуться: '+label1384);
    const ss=session();const editShowcase1334=route==='showcase';if(editShowcase1334){if(ss?.role==='guest'){notice('Войди в аккаунт, чтобы изменить витрину.');return;}route='deck';}let autoPack=false;const restore1415=w.__wkLinks1415?.replaying();
    if(route==='pack'&&ss&&ss.role!=='guest'&&!restore1415){let view;try{view=api.packView1333(w.__wkMobileHomeSnapshot1236?.(),ss.login);}catch(e){}if(view?.state==='reward'){controller.dispatch({type:'back'});if(!w.__wkRewardResume1322?.())notice('Наградной набор пока недоступен. Проверь Облако.');return;}autoPack=!!view?.ready||!view||view.detail==='Данные загружаются';}
    d.body.classList.toggle('wk-pack-entry1268',route==='pack');
    // Do not enter a stale native tab if the account's fleet snapshot is not ready.
    const marine1386=['baseManage','baseStaff','baseProduction','baseExplore','baseMaterials','voyages','fleet','harborTasks','crew','duel','currentVoyages','harborLegacy','harborShip','harborVisitors','shipyard'].includes(route);
    if(marine1386){
      const target=tab||({baseManage:'baseManage',baseStaff:'baseStaff',baseProduction:'baseProduction',baseExplore:'baseExplore',baseMaterials:'baseMaterials',harborTasks:'quest',voyages:'voy',fleet:'build',crew:'crew',duel:'duel',currentVoyages:'voy',harborVisitors:'port',shipyard:'build'}[route]);
      if(typeof w.wkOpenShipTab!=='function'||!target||(ss?.role!=='guest'&&!w.__wkMobileHarborTab1237?.(target,ship))){
        notice('Данные флота ещё загружаются или раздел недоступен. Попробуй снова.');
        if(controller.getState().screen||controller.getState().modal)controller.dispatch({type:'back'});
        return false;
      }
    }
    w.__wkLinks1415?.open(route,scene,tab?{panel:tab,...(Number.isInteger(ship)?{ship:String(ship)}:{})}:{});
    if(restore1415&&marine1386)w.__wkRouteDeckDetails1415?.(restore1415);
    const token=++routeToken;wantHome=false;pending1248={route,until:Date.now()+3200,token};hide();
    if(marine1386){w.wkOpenShipTab();return true;}
    if(route==='progress'){progressPage1249=true;loadProgress1249();shellSync1248();w.scrollTo(0,0);return;}
    const legacyTab={articles:'characters',story:'story',fruits:'fruits',rewards:'rewards',useful:'useful'}[route];
    if(legacyTab){retry(token,()=>{if(typeof w.switchTab!=='function')return false;w.switchTab(restore1415?.articleTab||legacyTab);return true;});return;}
    if(route==='deck'||route==='pack'||route==='friends'){retry(token,()=>{if(typeof w.wkOpenDeckTab!=='function')return false;if(typeof w.__wkMobileDeckEntry1238==='function')w.__wkMobileDeckEntry1238(route);if(restore1415)w.__wkRouteDeckDetails1415?.(restore1415);w.wkOpenDeckTab();if(editShowcase1334)retry(token,()=>{const nav=w.__wkMobileDeckNav1259,st=nav?.state(),p=$('wkCabinPaneDeck');if(!st?.ready||!p?.getClientRects().length)return false;if(st.tab!=='me'||st.group==='people'){if(!nav.open('me'))return false;}const edit=p.querySelector('.wk-sc.mine:not(.wl) button[data-tx="showedit"]');if(!edit||edit.disabled||!edit.getClientRects().length||d.body.classList.contains('wk-game-loading1248'))return false;edit.click();return true;});if(route==='friends')retry(token,()=>{const st=w.__wkMobileDeckNav1259?.state();if(session()?.role==='guest'||$('wkCabinPaneDeck')?.querySelector('.wk-dk-gate'))return true;if(!st?.ready)return false;return restore1415?.social?!!w.__wkMobileDeckNav1259?.openFleet(restore1415.social):!!w.__wkMobileDeckNav1259?.open(['feed','people','trade'].includes(restore1415?.panel)?restore1415.panel:'feed');});if(route==='pack'){let repaired=false;retry(token,()=>{const p=$('wkCabinPaneDeck');if(!p||!p.closest('#favoritesSection.active')||p.hidden||!p.getClientRects().length||w.__wkShipOn?.())return false;const pack=$('wkDkPack');if(pack&&pack.getClientRects().length&&pack.querySelector('.wk-dk-stage')){if(session()?.role==='guest'){pack.scrollIntoView({block:'center',behavior:'auto'});return true;}packModal={login:session().login,token,auto:autoPack,started:false};packHadActive=false;syncPackModal();reconcilePack1271();return true;}const gate=p.querySelector('.wk-dk-gate');if(gate)return session()?.role==='guest'||!!gate.querySelector('[data-gate=retry],[data-gate=restore]');const bridge=w.__wkMobileDeckNav1259,st=bridge?.state();if(!repaired&&st?.ready&&st.login===session()?.login){repaired=true;bridge.open('me');}return false;},0,100);}return true;});return;}
    if(route==='legacySettings'){retry(token,()=>{if(typeof w.__wikiOpenSettings!=='function')return false;w.__wikiOpenSettings();return true;});return;}
    const cab={profile:'overview',achievements:'arcs',progressScale:'storyline',progressPeople:'overview',polls:'quiz'}[route];if(cab){progressChild1249=route==='progressScale'||route==='progressPeople';retry(token,()=>openCab(restore1415?.cabinTab||cab,token));if(route==='polls'&&restore1415)w.__wkLinks1415?.restoreQuiz(restore1415.panel);}
  }
  let appearance;try{appearance=w.WKMobileBackground1240.mount(root,{session,onClose(){if(active&&controller.getState().screen==='settings')controller.dispatch({type:'back'});},onGeneral(){go('legacySettings');}});}catch(e){root.remove();back.remove();css.remove();console.warn('Mobile hub unavailable; legacy navigation retained',e);return;}
  // Both controls use the same normal page reload; no storage/cache is cleared.
  let reloadBusy1267=false;
  function reloadHome1267(){
    if(reloadBusy1267||!active||!usable()||scene!=='home'||controller.getState().screen||controller.getState().modal||appearance.opened()||visible1248(menu1248)||d.querySelector('dialog[open],#wkArOv')||packModal)return;
    if(w.__wkMobileReloadBlocked1267?.()){notice('Дождись сохранения колоды, затем обнови страницу.');return;}
    reloadBusy1267=true;
    const btn=root.querySelector('.hub-refresh1267');btn.disabled=true;
    w.setTimeout(()=>{reloadBusy1267=false;btn.disabled=false;},2000);
    try{const u=new URL(w.location.href);for(const k of ['tab','cab','article','id','wkLaunch'])u.searchParams.delete(k);u.hash='';u.searchParams.set('v',String(Date.now()));w.location.replace(u.href);}catch(e){w.location.reload();}
  }
  root.querySelector('.hub-refresh1267').addEventListener('click',reloadHome1267);
  const controller=api.mount(root,{media,gesturesActive:false,onRefresh:reloadHome1267,canGesture:()=>active&&!appearance.opened()&&!visible1248(menu1248)&&!d.querySelector('dialog[open],#wkArOv')&&!packModal,render(s){if(!active)return;const route=s.modal||s.screen;if(route)go(route);else switchScene(s.scene);},onInactive(){routeToken++;hide();back.hidden=true;}});
  port.addEventListener('click',e=>{const b=e.target.closest('[data-hp-tab]');if(!b||!active||scene!=='harbor')return;go('harborLegacy',b.dataset.hpTab,b.hasAttribute('data-hp-ship')?Number(b.dataset.hpShip):undefined);});
  function home(){if(!usable())return;routeToken++;w.__wkMobileDeckNav1259?.closeFleet?.(false);w.__wkGameRouteChosen1259=true;closeAccount1248();pending1248=null;clearPackModal();if(!usable())return;const next=w.WKMobileLite1512?.active()?'home':harborBack1464();w.__wkPerf1270?.begin?.(next);controller.dispatch({type:'reset'});if(next!=='home')controller.dispatch({type:'open',route:next});wantHome=true;show();if(active)root.querySelector(next!=='home'?'.hub-port-nav1264':'.hub-player').focus({preventScroll:true});}
  back.addEventListener('click',home);
  let waitingRoute1415='';
  function restoreRoute1415(){const l=w.__wkLinks1415,r=l?.pending();if(!r||!usable())return false;
    if(w.WKMobileLite1512?.active()&&w.WKMobileLite1512.marine(r.view)){l.clear();returnScene='home';controller.dispatch({type:'reset'});wantHome=true;show();l.open('home','home');return true;}
    if((l.marine(r.view)||l.deck(r.view))&&session()?.role!=='guest'&&!w.__wkDeckApi?.ready?.()){wantHome=false;const key=JSON.stringify(r);if(waitingRoute1415!==key){waitingRoute1415=key;try{(l.marine(r.view)?w.wkOpenShipTab:w.wkOpenDeckTab)?.();}catch(e){}}return true;}
    waitingRoute1415='';const old=l.begin();try{if(active)hide();controller.dispatch({type:'reset'});if(old.scene!=='home')controller.dispatch({type:'open',route:old.scene});returnScene=old.scene;switchScene(old.scene);
      if(l.scene(old.view)){wantHome=true;show();l.open(old.view,old.view);return true;}
      wantHome=false;const ok=go(old.view,['harborLegacy','harborShip','voyages'].includes(old.view)?old.panel:undefined,old.ship==null?undefined:Number(old.ship));
      if(ok===false&&l.marine(old.view)){wantHome=true;show();l.finish();l.open(old.scene,old.scene);}
      return true;
    }finally{l.finish();}}
  function update(){if(!media.matches||d.hidden)return;discoveryFallback1272();const s=session();appearance.sync(s);const who=identity(s);if(who!==owner){closeQuick1434();w.__wkMobileDeckNav1259?.closeFleet?.(false);pending1248=null;if(shell1248)closeAccount1248(true);clearPackModal();owner=who;routeToken++;clearPlayer();returnScene=w.__wkLinks1415?.current()?.scene||'home';back.textContent='⌂ Главная';back.setAttribute('aria-label','Вернуться на главный экран');clearHarbor();wantHome=!!who&&(!initial||!deepLink);if(who)initial=false;hide();controller.dispatch({type:'reset'});}if(!usable()){if(loginOpen())w.__wkHubBootDone1258?.();if(pending1248){routeToken++;pending1248=null;}clearPackModal();if(active||progressPage1249||progressChild1249)hide();clearPlayer();clearHarbor();back.hidden=true;shellSync1248();return;}if(restoreRoute1415())return;if(wantHome&&!active){controller.dispatch({type:'reset'});show();}else if(!active)back.hidden=false;syncPackModal();reconcilePack1271();refresh();scheduleShell1248();}
  media.addEventListener('change',()=>{if(!media.matches){w.__wkMobileDeckNav1259?.closeFleet?.(true);routeToken++;pending1248=null;clearPackModal();wantHome=false;hide();back.hidden=true;}else{wantHome=true;returnScene='home';controller.dispatch({type:'reset'});update();}});
  // Explicit deep links and browser navigation must not be covered by the hub.
  w.addEventListener('popstate',()=>{if(!media.matches)return;w.__wkMobileDeckNav1259?.closeFleet?.(true);w.__wkGameRouteChosen1259=false;pending1248=null;clearPackModal();wantHome=false;routeToken++;hide();w.__wkHubBootDone1258?.();w.setTimeout(update,100);});
  w.addEventListener('wk-deck-changed',update);w.addEventListener('wk-exam-pack-change1149',update);d.addEventListener('wk-avatars-changed',update);w.addEventListener('storage',update);d.addEventListener('visibilitychange',()=>{reconcilePack1271();reconcileShell1271();reconcileHomeClock1289();if(!d.hidden)update();});
  // v1514: pack pushes are queued through the normal pack deep-link lifecycle.
  w.addEventListener('wk-pack-push1514',()=>{if(media.matches)update();});
  w.navigator.serviceWorker?.addEventListener('message',e=>{if(media.matches&&e.data?.kind==='wk-push-open1189'&&!['deck','pack'].includes(e.data.route)){if(e.data.route==='shipyard'&&w.WKMobileLite1512?.active())return;w.__wkLinks1415?.clear();w.__wkMobileDeckNav1259?.closeFleet?.(false);clearPackModal();wantHome=false;routeToken++;hide();}});
  // v1289: remove the idle home poll in background and on desktop.
  let homeClock1289=null;
  function reconcileHomeClock1289(){
    const needed=!d.hidden&&media.matches;
    if(!needed&&homeClock1289!==null){w.clearInterval(homeClock1289);homeClock1289=null;}
    if(needed&&homeClock1289===null)homeClock1289=w.setInterval(()=>{if(!d.hidden&&media.matches)update();},1000);
  }
  media.addEventListener('change',reconcileHomeClock1289);
  reconcileHomeClock1289();
  // Single mobile shell: only the navigation chrome is replaced, never the article or game DOM.
  var pending1248=null, shell1248, articleNav1248, load1248, menu1248, menuParent1248;
  const sections1248=[['characters','Персонажи','Персонажі'],['fruits','Плоды','Плоди'],['rewards','Награды','Нагороди'],['useful','Полезное','Корисне'],['story','Сюжет','Сюжет']];
  const shellStyle1248=d.createElement('style');shellStyle1248.id='wk-game-shell-css1248';shellStyle1248.textContent=`
#wkGameTop1248,#wkGameArticles1248,#wkGameLoading1248{display:none}
#wkGameTop1248[hidden],#wkGameArticles1248[hidden],#wkGameLoading1248[hidden]{display:none!important}
@media(max-width:760px){
#wkHub1236 .hub-money1248{display:flex;align-items:center;justify-content:flex-end;gap:5px;min-width:0}
#wkHub1236 .hub-money1248 img{width:23px!important;height:23px!important;flex:none;object-fit:contain}
#wkHub1236 .hub-money1248 .hub-coin-fallback1257{color:#f5d37c;font-weight:800;font-size:20px;flex:none}
#wkHub1236 .hub-money1248 strong{overflow:hidden;text-overflow:ellipsis;min-width:0}
#wkHub1236 .hub-account1248 span{font-size:24px;font-weight:800;line-height:1}
html:root:root body.wk-game-mobile1248>header,html:root:root body.wk-game-mobile1248 :is(#mobileBottomNav,.ios-tabbar,.ios-large,.mobile-swipe-hint){display:none!important;visibility:hidden!important;pointer-events:none!important}
html:root:root body.wk-game-mobile1248 :is(.wk-grp,#wkNoticeButton1187){display:none!important}
/* Override legacy density rules with repeated IDs, not just the older single-ID selector. */
html:root:root body.wk-game-mobile1248 #mobileBottomNav#mobileBottomNav#mobileBottomNav{display:none!important;visibility:hidden!important;pointer-events:none!important}
html:root:root body.wk-game-mobile1248 #wkCabinPaneDeck#wkCabinPaneDeck#wkCabinPaneDeck .wk-dbar:has(.wk-mdeck1238)>:is(.wk-db-main,.wk-db-sub){display:none!important}
html:root:root body.wk-game-mobile1248 #wkCabinPaneDeck#wkCabinPaneDeck .wk-sh-bal.wk-sh-bal{display:flex!important;justify-content:space-between;align-items:center}

html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249) #wkGameTop1248:not([hidden]){position:sticky!important;top:0!important;z-index:850!important;display:flex!important;align-items:center;gap:6px;min-height:54px;padding:calc(6px + env(safe-area-inset-top,0px)) 10px 6px!important;box-sizing:border-box;background:var(--c-surface,var(--panel,#17283c));color:var(--c-text,var(--text,#f3f6fb));border-bottom:1px solid var(--c-line,#607187);box-shadow:0 3px 12px #0002}
#wkGameTop1248 button{display:grid!important;place-items:center;min-height:44px!important;min-width:44px!important;padding:5px!important;margin:0!important;border-radius:11px!important;border:1px solid var(--c-line,#61758b)!important;background:var(--c-surface-2,var(--c-surface,#20354a))!important;color:var(--c-text,var(--text,#fff))!important;box-shadow:none!important;font:700 14px/1.15 system-ui,sans-serif!important;cursor:pointer}
#wkGameTop1248 button[hidden]{display:none!important}
html:root:root body #wkGameTop1248 #wkHubReturn1236:not([hidden]){position:static!important;inset:auto!important;z-index:auto!important;min-width:44px!important;padding:5px!important;border-radius:11px!important;box-shadow:none!important;white-space:nowrap;font:700 12px/1.1 system-ui,sans-serif!important;color:var(--c-text,var(--text,#fff))!important;background:var(--c-surface-2,var(--c-surface,#20354a))!important;border:1px solid var(--c-line,#61758b)!important}
#wkGameTop1248 #wkHubReturn1236 img{width:26px;height:26px;object-fit:contain;margin:0 auto}
#wkGameTop1248 .game-title1248{min-width:0;flex:1;display:flex;align-items:center;gap:7px;overflow:hidden}
#wkGameTop1248 .game-title1248 img{width:33px;height:33px;object-fit:contain;flex:none}
#wkGameTop1248 .game-title1248 b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font:800 15px/1.2 system-ui,sans-serif}
#wkGameTop1248 .game-fav1248[aria-pressed=true]{color:#d6a53e!important;border-color:#d6a53e!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248>.container{padding-top:8px!important;padding-bottom:calc(22px + env(safe-area-inset-bottom,0px))!important;min-width:0}
html:root:root body.wk-game-articles1248.wk-game-page1248>.container{padding-bottom:calc(80px + env(safe-area-inset-bottom,0px))!important}
html:root:root body.wk-game-mobile1248.wk-mobile-deck1238.wk-game-page1248>.container{padding-bottom:calc(80px + env(safe-area-inset-bottom,0px))!important}
html:root:root body.wk-game-articles1248.wk-game-page1248 #wkGameArticles1248:not([hidden]){position:fixed!important;inset:auto 0 0!important;z-index:750!important;display:grid!important;grid-template-columns:repeat(5,minmax(0,1fr));gap:3px;padding:6px 5px calc(6px + env(safe-area-inset-bottom,0px))!important;box-sizing:border-box;background:var(--c-surface,var(--panel,#17283c));border-top:1px solid var(--c-line,#607187);box-shadow:0 -4px 15px #0002}
#wkGameArticles1248 button{display:flex!important;align-items:center;justify-content:center;min-width:0!important;min-height:48px!important;margin:0!important;padding:5px 1px!important;white-space:normal!important;overflow-wrap:anywhere;text-align:center;font:700 clamp(10px,2.7vw,13px)/1.15 system-ui,sans-serif!important;text-transform:none!important;letter-spacing:0!important;color:var(--c-text,var(--text,#fff))!important;background:transparent!important;border:1px solid transparent!important;border-radius:10px!important;box-shadow:none!important}
#wkGameArticles1248 button[aria-current=page]{border-color:var(--c-accent,#dcb86f)!important;background:color-mix(in srgb,var(--c-accent,#dcb86f) 18%,var(--c-surface,#20354a))!important}
html:root:root body.wk-game-mobile1248 :is(#wkGameTop1248,#wkGameArticles1248) button:focus-visible{outline:2px solid var(--c-accent,#e6b966)!important;outline-offset:1px}
html:root:root body.wk-game-mobile1248.wk-game-deck1248 #favoritesSection :is(.cabin-subnav,.ios-cab-menu),html:root:root body.wk-game-mobile1248.wk-game-ship1248 #favoritesSection :is(.cabin-subnav,.ios-cab-menu){display:none!important}
html:root:root body.wk-game-mobile1248.wk-game-ship1248 #wkCabinPaneDeck .wk-shp-secs{position:relative!important;top:auto!important;display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:6px!important;padding:6px!important;border:1px solid var(--c-line,#607187)!important;border-radius:13px!important;background:var(--c-surface,var(--panel,#17283c))!important;overflow:visible!important}
html:root:root body.wk-game-mobile1248.wk-game-ship1248 #wkCabinPaneDeck .wk-shp-secs button{min-height:44px!important;min-width:0!important;white-space:normal!important;padding:6px!important;border-radius:9px!important;font:700 12px/1.15 system-ui,sans-serif!important;box-shadow:none!important;border:1px solid var(--c-line,#607187)!important;background:var(--c-surface-2,var(--c-surface,#20354a))!important;color:var(--c-text,var(--text,#fff))!important}
html:root:root body.wk-game-mobile1248.wk-game-ship1248 #wkCabinPaneDeck .wk-shp-secs button.on{border-color:var(--c-accent,#dcb86f)!important;background:color-mix(in srgb,var(--c-accent,#dcb86f) 18%,var(--c-surface,#20354a))!important}
html:root:root body.wk-game-mobile1248.wk-game-ship1248 #wkCabinPaneDeck .wk-shp-nav{position:relative!important;top:auto!important}
html:root:root body.wk-game-mobile1248 :is(.wk-sh-bal.wk-sh-bal){display:flex!important;justify-content:space-between;align-items:center;gap:6px;margin:8px 0;padding:8px 10px;border-radius:10px;background:var(--c-surface,#20344a)}
html:root:root body.wk-game-mobile1248 #wkHdrBelli{display:none!important}
html:root:root body.wk-game-mobile1248.wk-game-loading1248>.container{visibility:hidden!important;pointer-events:none!important}
html:root:root body.wk-game-mobile1248.wk-game-loading1248 #wkGameLoading1248:not([hidden]){display:grid!important;place-items:center;min-height:120px;color:var(--c-text,var(--text,#fff));font:700 15px system-ui,sans-serif}
html:root:root body.wk-game-mobile1248>#wkMeMenu:not([hidden]){display:block!important;position:fixed!important;inset:var(--wk-game-menu-top1248,calc(62px + env(safe-area-inset-top,0px))) 10px auto auto!important;z-index:2400!important;width:min(320px,calc(100vw - 20px))!important;max-height:calc(100dvh - var(--wk-game-menu-top1248,62px) - 12px)!important;overflow:auto!important;background:var(--c-surface,var(--panel,#17283c))!important;color:var(--c-text,var(--text,#fff))!important;border:1px solid var(--c-line,#607187)!important;border-radius:13px!important;box-shadow:0 12px 40px #0007;padding:8px!important}
html:root:root body.wk-game-mobile1248>#wkMeMenu button{display:block!important;width:100%!important;min-height:44px!important;white-space:normal!important;text-align:left!important;padding:8px!important;color:inherit!important}
html:root:root body.wk-game-mobile1248>#wkMeMenu[hidden]{display:none!important}
html:root:root body.wk-game-mobile1248.wk-hub-pack1239 :is(#wkGameTop1248,#wkGameArticles1248),html:root:root body.wk-game-mobile1248.wk-game-unpack1249 :is(#wkGameTop1248,#wkGameArticles1248){display:none!important}
@media(max-width:350px){#wkGameTop1248 #wkHubReturn1236:not([hidden]){min-width:44px!important;max-width:73px;white-space:normal!important;overflow-wrap:anywhere}#wkGameTop1248 .game-title1248 img{display:none}#wkGameTop1248 .game-title1248 b{font-size:13px}#wkGameTop1248{gap:4px!important}}
}

#wkGameProgress1249,#wkGameProgressBack1249,#wkGameCabMenu1249,#wkGameJourney1334{display:none}
@media(max-width:760px){
html:root:root body.wk-game-mobile1248.wk-game-page1248 #wkGameJourney1334:not([hidden]){display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;padding:8px;margin:8px 12px;border-radius:12px;border:1px solid var(--game-line1250,var(--c-line,#607187));background:var(--game-panel1250,var(--c-surface,#20354a));box-sizing:border-box}
#wkGameJourney1334 button{min-width:0;min-height:44px;padding:6px 3px;border:1px solid var(--c-line,#607187);border-radius:8px;background:var(--c-surface-2,#20354a);color:var(--c-text,#fff);font:700 12px/1.2 system-ui;white-space:normal;cursor:pointer}
#wkGameJourney1334 button[aria-current=page]{border-color:var(--c-accent,#dcb86f);background:color-mix(in srgb,var(--c-accent,#dcb86f) 18%,var(--c-surface,#20354a))}
#wkGameJourney1334 button[data-journey1334=showcase]{grid-column:1/-1}#wkGameJourney1334[hidden],#wkGameJourney1334 button[hidden]{display:none!important}
html:root:root body.wk-game-mobile1248.wk-game-progress1249>.container{display:none!important}
html:root:root body.wk-game-mobile1248.wk-game-progress1249 #wkGameProgress1249:not([hidden]){display:grid!important;gap:12px;padding:12px 12px calc(20px + env(safe-area-inset-bottom,0px));color:var(--c-text,#fff);font:600 14px/1.4 system-ui,sans-serif}
#wkGameProgress1249 .gp-card{background:var(--c-surface,#20354a);border:1px solid var(--c-line,#607187);border-radius:15px;padding:14px;display:grid;gap:12px;min-width:0}
#wkGameProgress1249 h2,#wkGameProgress1249 h3,#wkGameProgress1249 p{margin:0;color:inherit}
#wkGameProgress1249 .gp-heading{display:flex;align-items:center;gap:10px}#wkGameProgress1249 img{width:44px;height:44px;object-fit:contain;flex:none}
#wkGameProgress1249 form,#wkGameProgress1249 label{display:grid;gap:9px}#wkGameProgress1249 input{width:100%;min-width:0;box-sizing:border-box;min-height:48px;padding:9px;border:1px solid var(--c-line,#607187);border-radius:9px;background:var(--c-surface-2,#13263b);color:var(--c-text,#fff);font:700 18px system-ui}
#wkGameProgress1249 button,#wkGameProgressBack1249{min-height:48px;display:flex;align-items:center;justify-content:center;gap:8px;padding:9px;border:1px solid var(--c-accent,#dcb86f);border-radius:10px;color:var(--c-text,#fff);background:var(--c-surface-2,#20354a);font:700 14px system-ui;cursor:pointer}
html:root:root body.wk-game-mobile1248 #wkGameProgressBack1249:not([hidden]){display:flex!important;margin:8px 12px;width:calc(100% - 24px)}
#wkGameProgress1249[hidden],#wkGameProgressBack1249[hidden],#wkGameCabMenu1249[hidden]{display:none!important}
html:root:root body.wk-game-mobile1248 #wkGameCabMenu1249:not([hidden]){display:block!important;margin:8px 12px;padding:8px 10px;border:1px solid var(--c-line,#607187);border-radius:10px;background:var(--c-surface,#20354a);color:var(--c-text,#fff)}
#wkGameCabMenu1249 summary{cursor:pointer;min-height:36px;line-height:36px;font-weight:700}#wkGameCabMenu1249>div{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}#wkGameCabMenu1249 button{min-height:44px;white-space:normal;padding:6px;border:1px solid var(--c-line,#607187);border-radius:9px;background:var(--c-surface-2,#20354a);color:var(--c-text,#fff)}
html:root:root body.wk-game-mobile1248.wk-game-page1248 #favoritesSection :is(.cabin-hero,.cabin-search-block,.cabin-eyebrow){display:none!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248 #favoritesSection.ios-cabin-in :is(.cabin-subnav,.ios-cab-menu){display:none!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248 #favoritesSection .cabin-new-shell:not(.wk-mov)>#wkProgressCard{display:none!important}
html:root:root body.wk-game-mobile1248.wk-game-ship1248 #wkCabinPaneDeck .wk-shp-side{display:none!important}
html:root:root body.wk-game-mobile1248.wk-game-ship1248 #wkCabinPaneDeck .wk-shp-stabs{display:flex!important;flex-wrap:wrap!important;gap:5px!important;overflow:visible!important}
html:root:root body.wk-game-mobile1248.wk-game-ship1248 #wkCabinPaneDeck .wk-shp-stabs button{min-height:44px!important;border-radius:9px!important;padding:7px!important;background:var(--c-surface-2,var(--c-surface,#20354a))!important;border:1px solid var(--c-line,#607187)!important;color:var(--c-text,#fff)!important}
html:root:root body.wk-game-mobile1248.wk-game-ship1248 #wkCabinPaneDeck .wk-shp-stabs button.on{border-color:var(--c-accent,#dcb86f)!important;background:color-mix(in srgb,var(--c-accent,#dcb86f) 18%,var(--c-surface,#20354a))!important}
html:root:root body.wk-game-pack-check1249 #wkDkPack .wk-dk-stage.idle :is(.wk-dk-idlewrp,.wk-dk-ct){display:none!important}
html:root:root body.wk-game-unpack1249 #wkHubReturn1236,html:root:root body.wk-game-unpack1249 #wkGameProgressBack1249{display:none!important}
}

/* v1250: theme-aware mobile interior presentation. Never applies to desktop or active pack. */
@media(max-width:760px){
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248){--game-panel1250:var(--game-glass1263);--game-panel2-1250:var(--game-glass-control1263);--game-text1250:var(--c-text,var(--text,#f3f6fb));--game-line1250:var(--c-line,#607187);--game-accent1250:var(--c-accent,#dcb86f);--game-radius1250:14px;--game-muted1250:color-mix(in srgb,var(--game-text1250) 76%,transparent)}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) > .container{padding-inline:10px!important;box-sizing:border-box;min-width:0}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #wkCabinPaneDeck#wkCabinPaneDeck{min-width:0!important;max-width:100%!important;box-sizing:border-box}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #wkCabinPaneDeck#wkCabinPaneDeck > .wk-pane-head:has(>.wk-dk-hbtn){display:flex!important;align-items:center!important;justify-content:flex-end!important;flex-wrap:wrap!important;gap:6px!important;padding:6px 0!important;margin:0 0 6px!important;min-height:0!important;background:none!important;border:0!important;box-shadow:none!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #wkCabinPaneDeck#wkCabinPaneDeck > .wk-pane-head:has(>.wk-dk-hbtn)>div:first-child:not(.wk-dk-hbtn){display:none!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #wkCabinPaneDeck#wkCabinPaneDeck > .wk-pane-head .wk-dk-hbtn{display:flex!important;flex-wrap:wrap!important;justify-content:flex-end!important;align-items:center!important;gap:6px!important;min-width:0;max-width:100%}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #wkCabinPaneDeck#wkCabinPaneDeck .wk-dk-hbtn :is(.wk-dk-reset,summary){min-height:44px!important;padding:7px 12px!important;border-radius:10px!important;color:var(--game-text1250)!important;background:var(--game-panel1250)!important;border:1px solid var(--game-line1250)!important;box-shadow:none!important;box-sizing:border-box}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #wkCabinPaneDeck#wkCabinPaneDeck :is(.wk-sh-bal,.wk-db-bal){border:1px solid var(--game-line1250)!important;border-radius:12px!important;padding:10px 12px!important;background:var(--game-panel1250)!important;color:var(--game-text1250)!important;gap:8px!important;min-width:0}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #wkCabinPaneDeck#wkCabinPaneDeck :is(.wk-sh-bal,.wk-db-bal) b{font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #wkCabinPaneDeck#wkCabinPaneDeck :is(.wk-sht,.wk-shp-secs,.wk-shp-stabs,.wk-shp-shopnav,.md-social){background:var(--game-panel1250)!important;border:1px solid var(--game-line1250)!important;border-radius:var(--game-radius1250)!important;padding:6px!important;gap:5px!important;box-sizing:border-box;min-width:0;box-shadow:none!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #wkCabinPaneDeck#wkCabinPaneDeck :is(.wk-sht,.wk-shp-secs,.wk-shp-stabs,.wk-shp-shopnav,.md-social)>button{min-height:44px!important;min-width:0!important;height:auto!important;border-radius:10px!important;padding:6px 5px!important;background:transparent!important;border:1px solid transparent!important;color:var(--game-text1250)!important;font:700 12px/1.25 system-ui,sans-serif!important;text-transform:none!important;letter-spacing:0!important;white-space:normal!important;overflow-wrap:anywhere;box-shadow:none!important;box-sizing:border-box}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #wkCabinPaneDeck#wkCabinPaneDeck :is(.wk-sht,.wk-shp-secs,.wk-shp-stabs,.wk-shp-shopnav,.md-social)>button:is(.on,[aria-selected=true],[aria-pressed=true]){border-color:var(--game-accent1250)!important;background:color-mix(in srgb,var(--game-accent1250) 17%,var(--game-panel1250))!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #wkCabinPaneDeck#wkCabinPaneDeck .wk-shp-secs>button[data-tx="shipsec"]{display:flex!important;align-items:center!important;justify-content:flex-start!important;gap:6px!important;min-height:52px!important;text-align:left!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #wkCabinPaneDeck#wkCabinPaneDeck .wk-shp-secs>button[data-tx="shipsec"]:is([data-t="quest"],[data-t="build"],[data-t="shop"],[data-t="port"]) .wk-shp-mi{display:inline-block!important;width:32px!important;height:32px!important;flex:0 0 32px!important;line-height:0!important;font-size:0!important;background:transparent url("assets/webp/mobile-hub/harbor.webp") center/contain no-repeat!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #wkCabinPaneDeck#wkCabinPaneDeck .wk-shp-secs>button[data-tx="shipsec"]:is([data-t="quest"],[data-t="build"],[data-t="shop"],[data-t="port"]) .wk-shp-mi>*{display:none!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #wkCabinPaneDeck#wkCabinPaneDeck .wk-shp-secs>button[data-tx="shipsec"]:is([data-t="voy"],[data-t="gl"],[data-t="nw"],[data-t="duel"],[data-t="bh"]) .wk-shp-mi{display:inline-block!important;width:32px!important;height:32px!important;flex:0 0 32px!important;line-height:0!important;font-size:0!important;background:transparent url("assets/webp/mobile-hub/voyages.webp") center/contain no-repeat!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #wkCabinPaneDeck#wkCabinPaneDeck .wk-shp-secs>button[data-tx="shipsec"]:is([data-t="voy"],[data-t="gl"],[data-t="nw"],[data-t="duel"],[data-t="bh"]) .wk-shp-mi>*{display:none!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #wkCabinPaneDeck#wkCabinPaneDeck .wk-shp-secs>button[data-tx="shipsec"]:is([data-t="crew"],[data-t="bty"],[data-t="aw"],[data-t="gaz"],[data-t="nt"]) .wk-shp-mi{display:inline-block!important;width:32px!important;height:32px!important;flex:0 0 32px!important;line-height:0!important;font-size:0!important;background:transparent url("assets/webp/mobile-hub/friends.webp") center/contain no-repeat!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #wkCabinPaneDeck#wkCabinPaneDeck .wk-shp-secs>button[data-tx="shipsec"]:is([data-t="crew"],[data-t="bty"],[data-t="aw"],[data-t="gaz"],[data-t="nt"]) .wk-shp-mi>*{display:none!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #wkCabinPaneDeck#wkCabinPaneDeck .wk-shp-secs>button[data-tx="shipsec"]:is([data-t="dz"]) .wk-shp-mi{display:inline-block!important;width:32px!important;height:32px!important;flex:0 0 32px!important;line-height:0!important;font-size:0!important;background:transparent url("assets/webp/mobile-hub/settings.webp") center/contain no-repeat!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #wkCabinPaneDeck#wkCabinPaneDeck .wk-shp-secs>button[data-tx="shipsec"]:is([data-t="dz"]) .wk-shp-mi>*{display:none!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #wkCabinPaneDeck#wkCabinPaneDeck :is(.md-quick,.md-social){margin-block:6px!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #wkCabinPaneDeck#wkCabinPaneDeck .md-quick>button{min-height:44px!important;min-width:0!important;white-space:normal!important;background:var(--game-panel1250)!important;border:1px solid var(--game-line1250)!important;border-radius:12px!important;color:var(--game-text1250)!important;box-shadow:none!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #wkCabinPaneDeck#wkCabinPaneDeck .md-quick>button[aria-current=page]{border-color:var(--game-accent1250)!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #wkCabinPaneDeck#wkCabinPaneDeck :is(.wk-dk-panel,.wk-tx-rc,.wk-tx-card,.wk-sh-pk,.wk-sh-sr,.wk-sh-it,.wk-mk-lot,.wk-ql,.wk-qc,.wk-qr,.wk-qdn,.wk-shp-job,.wk-shp-vy-s,.wk-shp-ach,.wk-shp-mkr,.wk-shp-dup){background:var(--game-panel1250)!important;color:var(--game-text1250)!important;border:1px solid var(--game-line1250)!important;border-radius:var(--game-radius1250)!important;padding:10px!important;box-sizing:border-box;min-width:0!important;box-shadow:none!important;overflow-wrap:anywhere}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #wkCabinPaneDeck#wkCabinPaneDeck :is(.wk-qr.ok,.wk-qc:not(.done),.wk-shp-vy-s:has(button[data-tx="shipclaim"])){border-color:var(--game-accent1250)!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #wkCabinPaneDeck#wkCabinPaneDeck :is(.wk-qr.got,.wk-shp-ach.done){border-color:color-mix(in srgb,#4eae85 60%,var(--game-line1250))!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #wkCabinPaneDeck#wkCabinPaneDeck :is(.wk-qc,.wk-qr,.wk-ql,.wk-shp-vy-s,.wk-tx-rc){margin-block:7px!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #wkCabinPaneDeck#wkCabinPaneDeck :is(.wk-dk-h,.wk-qc h3){font:800 16px/1.3 system-ui,sans-serif!important;color:var(--game-text1250)!important;letter-spacing:0!important;text-transform:none!important;text-shadow:none!important;overflow-wrap:anywhere}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #wkCabinPaneDeck#wkCabinPaneDeck .wk-dk-h{margin:16px 0 8px!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #wkCabinPaneDeck#wkCabinPaneDeck :is(.wk-sh-hint,.wk-dk-fnote,.wk-qn,.wk-qr small,.wk-sh-info p,.wk-shp-vy-s small,.wk-tx-rc small){color:var(--game-muted1250)!important;line-height:1.45!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #wkCabinPaneDeck#wkCabinPaneDeck :is(.wk-qk,.wk-qrw){color:var(--game-text1250)!important;letter-spacing:.025em}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #wkCabinPaneDeck#wkCabinPaneDeck :is(.wk-qr,.wk-sh-sr,.wk-tx-rc,.wk-shp-vy-s,.wk-sh-pk) .wk-tx-btn{min-height:44px!important;max-width:100%;white-space:normal!important;overflow-wrap:anywhere;border-radius:10px!important;padding:7px 9px!important;border:1px solid var(--game-line1250)!important;background:var(--game-panel2-1250)!important;color:var(--game-text1250)!important;box-shadow:none!important;box-sizing:border-box}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #wkCabinPaneDeck#wkCabinPaneDeck :is(.wk-qr,.wk-sh-sr,.wk-tx-rc,.wk-shp-vy-s,.wk-sh-pk,.wk-qc) .wk-tx-btn.pri:not(:disabled){border-color:var(--game-accent1250)!important;background:color-mix(in srgb,var(--game-accent1250) 24%,var(--game-panel1250))!important;color:var(--game-text1250)!important;font-weight:800!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #wkCabinPaneDeck#wkCabinPaneDeck :is(.wk-qr,.wk-sh-sr,.wk-tx-rc,.wk-shp-vy-s,.wk-sh-pk) .wk-tx-btn:disabled{opacity:.58!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #wkCabinPaneDeck#wkCabinPaneDeck :is(.wk-shp-bar,.wk-tx-p,.wk-db-pbar){border-radius:999px!important;min-height:5px;overflow:hidden}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #wkCabinPaneDeck#wkCabinPaneDeck .wk-qr{display:grid!important;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:10px!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #wkCabinPaneDeck#wkCabinPaneDeck .wk-qr>div{min-width:0}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #wkCabinPaneDeck#wkCabinPaneDeck .wk-qc>.wk-tx-btn{width:100%;min-height:44px!important;margin-block:8px!important;border-radius:10px!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection :is(#cabinPaneArcStats,#wkCabinPaneQuiz,#cabinPaneStoryline,#wkProf){min-width:0;max-width:100%;box-sizing:border-box}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #cabinPaneArcStats .achievement-card{background:var(--game-panel1250)!important;border-radius:var(--game-radius1250)!important;border:1px solid var(--game-line1250)!important;color:var(--game-text1250)!important;box-shadow:none!important;min-width:0!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #cabinPaneArcStats .achievement-card.is-earned{border-color:var(--achievement-color,var(--game-accent1250))!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #cabinPaneArcStats .achievement-copy{min-width:0;overflow-wrap:anywhere}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkProf .pf-sc{border-radius:var(--game-radius1250)!important;border:1px solid var(--game-line1250)!important;background:var(--game-panel1250)!important;color:var(--game-text1250)!important;min-width:0!important;box-shadow:none!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz :is(.wk-qz-next,.wk-qz-save){min-height:44px!important;white-space:normal!important;border-radius:10px!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) :is(#wkGameCabMenu1249,#wkGameProgress1249 .gp-card){border-radius:var(--game-radius1250)!important;border-color:var(--game-line1250)!important;background:var(--game-panel1250)!important;color:var(--game-text1250)!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) :is(#wkGameTop1248,#wkGameArticles1248,#wkCabinPaneDeck,#wkGameProgress1249) button:focus-visible{outline:2px solid var(--game-accent1250)!important;outline-offset:2px}
@media(max-width:359px){html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #wkCabinPaneDeck#wkCabinPaneDeck .wk-qr{grid-template-columns:minmax(0,1fr)!important}html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #wkCabinPaneDeck#wkCabinPaneDeck .wk-qr>.wk-tx-btn{width:100%!important}html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #wkCabinPaneDeck#wkCabinPaneDeck .wk-shp-secs>button[data-tx="shipsec"] .wk-shp-mi{width:26px!important;height:26px!important;flex-basis:26px!important}html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) > .container{padding-inline:8px!important}}
}
/* v1254: shipyard mobile-only navigation, original tab buttons remain operative. */
@media(min-width:761px){.wk-ship-name1254[hidden]{display:none!important}}
@media(max-width:760px){
html:root:root body.wk-game-mobile1248.wk-game-page1248.wk-game-ship1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #wkCabinPaneDeck#wkCabinPaneDeck .wk-shp:has(> .wk-shp-secs > [data-tx="shipsec"]){display:flex!important;flex-direction:column!important;align-items:stretch!important;min-width:0!important;max-width:100%!important;gap:5px!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248.wk-game-ship1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #wkCabinPaneDeck#wkCabinPaneDeck .wk-shp:has(> .wk-shp-secs > [data-tx="shipsec"]) > .wk-shp-secs{order:-30;display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:4px!important;padding:5px!important;margin:0 0 2px!important;width:100%!important;box-sizing:border-box}
html:root:root body.wk-game-mobile1248.wk-game-page1248.wk-game-ship1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #wkCabinPaneDeck#wkCabinPaneDeck .wk-shp:has(> .wk-shp-secs > [data-tx="shipsec"]) > .wk-shp-secs:has(>button:nth-child(5)) > button[data-ship-group1254="adm"]{grid-column:1/-1;min-height:40px!important;flex-direction:row!important;justify-content:center!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248.wk-game-ship1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #wkCabinPaneDeck#wkCabinPaneDeck .wk-shp:has(> .wk-shp-secs > [data-tx="shipsec"]) > .wk-shp-secs > button[data-tx="shipsec"]{position:relative!important;display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;gap:3px!important;min-height:66px!important;min-width:0!important;padding:5px 2px!important;margin:0!important;text-align:center!important;font-size:11px!important;line-height:1.15!important;white-space:normal!important;overflow-wrap:normal!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248.wk-game-ship1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #wkCabinPaneDeck#wkCabinPaneDeck .wk-shp:has(> .wk-shp-secs > [data-tx="shipsec"]) > .wk-shp-secs > button[data-tx="shipsec"] .wk-shp-tdot{position:absolute!important;top:4px!important;right:5px!important;left:auto!important;margin:0!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248.wk-game-ship1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #wkCabinPaneDeck#wkCabinPaneDeck .wk-shp:has(> .wk-shp-secs > [data-tx="shipsec"]) > .wk-shp-secs > button[data-ship-group1254="ship"] .wk-shp-mi{display:block!important;width:29px!important;height:29px!important;flex:0 0 29px!important;background:transparent url("assets/webp/mobile-hub/harbor.webp") center/contain no-repeat!important;font-size:0!important;line-height:0!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248.wk-game-ship1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #wkCabinPaneDeck#wkCabinPaneDeck .wk-shp:has(> .wk-shp-secs > [data-tx="shipsec"]) > .wk-shp-secs > button[data-ship-group1254="ship"] .wk-shp-mi > *{display:none!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248.wk-game-ship1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #wkCabinPaneDeck#wkCabinPaneDeck .wk-shp:has(> .wk-shp-secs > [data-tx="shipsec"]) > .wk-shp-secs > button[data-ship-group1254="sea"] .wk-shp-mi{display:block!important;width:29px!important;height:29px!important;flex:0 0 29px!important;background:transparent url("assets/webp/mobile-hub/voyages.webp") center/contain no-repeat!important;font-size:0!important;line-height:0!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248.wk-game-ship1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #wkCabinPaneDeck#wkCabinPaneDeck .wk-shp:has(> .wk-shp-secs > [data-tx="shipsec"]) > .wk-shp-secs > button[data-ship-group1254="sea"] .wk-shp-mi > *{display:none!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248.wk-game-ship1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #wkCabinPaneDeck#wkCabinPaneDeck .wk-shp:has(> .wk-shp-secs > [data-tx="shipsec"]) > .wk-shp-secs > button[data-ship-group1254="crew"] .wk-shp-mi{display:block!important;width:29px!important;height:29px!important;flex:0 0 29px!important;background:transparent url("assets/webp/mobile-hub/friends.webp") center/contain no-repeat!important;font-size:0!important;line-height:0!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248.wk-game-ship1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #wkCabinPaneDeck#wkCabinPaneDeck .wk-shp:has(> .wk-shp-secs > [data-tx="shipsec"]) > .wk-shp-secs > button[data-ship-group1254="crew"] .wk-shp-mi > *{display:none!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248.wk-game-ship1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #wkCabinPaneDeck#wkCabinPaneDeck .wk-shp:has(> .wk-shp-secs > [data-tx="shipsec"]) > .wk-shp-secs > button[data-ship-group1254="look"] .wk-shp-mi{display:block!important;width:29px!important;height:29px!important;flex:0 0 29px!important;background:transparent url("assets/webp/mobile-hub/settings.webp") center/contain no-repeat!important;font-size:0!important;line-height:0!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248.wk-game-ship1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #wkCabinPaneDeck#wkCabinPaneDeck .wk-shp:has(> .wk-shp-secs > [data-tx="shipsec"]) > .wk-shp-secs > button[data-ship-group1254="look"] .wk-shp-mi > *{display:none!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248.wk-game-ship1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #wkCabinPaneDeck#wkCabinPaneDeck .wk-shp:has(> .wk-shp-secs > [data-tx="shipsec"]) > .wk-shp-nav{order:-29;position:relative!important;top:auto!important;margin:0 0 4px!important;min-width:0!important;overflow:visible!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248.wk-game-ship1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #wkCabinPaneDeck#wkCabinPaneDeck .wk-shp:has(> .wk-shp-secs > [data-tx="shipsec"]) > .wk-shp-nav > .wk-shp-stabs{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:4px!important;width:100%!important;margin:0!important;padding:5px!important;overflow:visible!important;box-sizing:border-box}
html:root:root body.wk-game-mobile1248.wk-game-page1248.wk-game-ship1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #wkCabinPaneDeck#wkCabinPaneDeck .wk-shp:has(> .wk-shp-secs > [data-tx="shipsec"]) > .wk-shp-nav > .wk-shp-stabs > button{display:flex!important;align-items:center!important;justify-content:center!important;flex-wrap:wrap!important;gap:4px!important;min-height:44px!important;min-width:0!important;padding:5px 3px!important;margin:0!important;white-space:normal!important;overflow-wrap:anywhere!important;text-align:center!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248.wk-game-ship1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #wkCabinPaneDeck#wkCabinPaneDeck .wk-shp:has(> .wk-shp-secs > [data-tx="shipsec"]) > .wk-shp-nav > .wk-shp-stabs > button:last-child:nth-child(odd){grid-column:1/-1}
html:root:root body.wk-game-mobile1248.wk-game-page1248.wk-game-ship1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #wkCabinPaneDeck#wkCabinPaneDeck .wk-shp:has(> .wk-shp-secs > [data-tx="shipsec"]) > .wk-shp-nav :is(.wk-shp-bdg,.wk-shp-tm){flex-shrink:0;position:static!important;margin:0!important;white-space:nowrap!important;font-variant-numeric:tabular-nums}
html:root:root body.wk-game-mobile1248.wk-game-page1248.wk-game-ship1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #wkCabinPaneDeck#wkCabinPaneDeck .wk-shp:has(> .wk-shp-secs > [data-tx="shipsec"]) > .wk-shp-fleet{display:flex!important;flex-wrap:nowrap!important;align-items:center!important;gap:6px!important;overflow-x:auto!important;overflow-y:hidden!important;max-width:100%!important;min-width:0!important;padding:6px!important;margin:1px 0!important;background:var(--game-panel1250)!important;border:1px solid var(--game-line1250)!important;border-radius:12px!important;box-sizing:border-box;scrollbar-width:thin;overscroll-behavior-x:contain;touch-action:pan-x pan-y}
html:root:root body.wk-game-mobile1248.wk-game-page1248.wk-game-ship1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #wkCabinPaneDeck#wkCabinPaneDeck .wk-shp:has(> .wk-shp-secs > [data-tx="shipsec"]) > .wk-shp-fleet > .wk-shp-fl-t{flex:0 0 auto!important;padding-inline:3px;color:var(--game-muted1250)!important;font-size:11px!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248.wk-game-ship1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #wkCabinPaneDeck#wkCabinPaneDeck .wk-shp:has(> .wk-shp-secs > [data-tx="shipsec"]) > .wk-shp-fleet > button.wk-shp-fl{flex:0 0 auto!important;display:inline-flex!important;flex-wrap:wrap!important;justify-content:center!important;align-items:center!important;gap:3px!important;max-width:180px!important;min-height:46px!important;padding:6px 10px!important;white-space:normal!important;overflow-wrap:anywhere!important;border:1px solid var(--game-line1250)!important;border-radius:10px!important;background:var(--game-panel2-1250)!important;color:var(--game-text1250)!important;box-shadow:none!important;font-size:12px!important;line-height:1.2!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248.wk-game-ship1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #wkCabinPaneDeck#wkCabinPaneDeck .wk-shp:has(> .wk-shp-secs > [data-tx="shipsec"]) > .wk-shp-fleet > button.wk-shp-fl[aria-pressed="true"]{border-color:var(--game-accent1250)!important;background:color-mix(in srgb,var(--game-accent1250) 20%,var(--game-panel1250))!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248.wk-game-ship1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #wkCabinPaneDeck#wkCabinPaneDeck .wk-shp:has(> .wk-shp-secs > [data-tx="shipsec"]) > .wk-shp-fleet > button .wk-ship-name1254[hidden]{display:block!important;flex-basis:100%;font-size:10px;color:var(--game-muted1250)!important;line-height:1.15;white-space:normal;overflow-wrap:anywhere}
html:root:root body.wk-game-mobile1248.wk-game-page1248.wk-game-ship1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #wkCabinPaneDeck#wkCabinPaneDeck .wk-shp:has(> .wk-shp-secs > [data-tx="shipsec"]) > :is(.wk-shp-pvbox,.wk-shp-sp,.wk-shp-top){min-width:0!important;max-width:100%!important;box-sizing:border-box}
html:root:root body.wk-game-mobile1248.wk-game-page1248.wk-game-ship1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #wkCabinPaneDeck#wkCabinPaneDeck .wk-shp:has(> .wk-shp-secs > [data-tx="shipsec"]) > .wk-shp-sp{width:100%!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248.wk-game-ship1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #wkCabinPaneDeck#wkCabinPaneDeck .wk-shp:has(> .wk-shp-secs > [data-tx="shipsec"]) .wk-shp-dzswitch1151{border:1px solid var(--game-line1250)!important;background:var(--game-panel1250)!important;border-radius:12px!important;margin:4px 0!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248.wk-game-ship1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #wkCabinPaneDeck#wkCabinPaneDeck .wk-shp:has(> .wk-shp-secs > [data-tx="shipsec"]) .wk-shp-dzswitch1151 button{min-height:44px!important;border-radius:9px!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248.wk-game-ship1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #wkCabinPaneDeck#wkCabinPaneDeck .wk-shp:has(> .wk-shp-secs > [data-tx="shipsec"]) :is(.wk-shp-pt,.wk-shp-repair1143,.wk-shp-lot,.wk-shp-iv){border-radius:12px!important;min-width:0!important;box-sizing:border-box}
html:root:root body.wk-game-mobile1248.wk-game-page1248.wk-game-ship1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #wkCabinPaneDeck#wkCabinPaneDeck .wk-shp:has(> .wk-shp-secs > [data-tx="shipsec"]) :is(.wk-shp-pt,.wk-shp-repair1143,.wk-shp-lot){background:var(--game-panel1250)!important;color:var(--game-text1250)!important;border:1px solid var(--game-line1250)!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248.wk-game-ship1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #wkCabinPaneDeck#wkCabinPaneDeck .wk-shp:has(> .wk-shp-secs > [data-tx="shipsec"]) .wk-shp-lots{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:6px!important;min-width:0!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248.wk-game-ship1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #wkCabinPaneDeck#wkCabinPaneDeck .wk-shp:has(> .wk-shp-secs > [data-tx="shipsec"]) .wk-shp-lot button{min-height:44px!important;white-space:normal!important;overflow-wrap:anywhere!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248.wk-game-ship1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #wkCabinPaneDeck#wkCabinPaneDeck .wk-shp:has(> .wk-shp-secs > [data-tx="shipsec"]) :is(.wk-shp-stabs,.wk-shp-secs,.wk-shp-fleet) button:focus-visible{outline:2px solid var(--game-accent1250)!important;outline-offset:-2px}
@media(max-width:350px){html:root:root body.wk-game-mobile1248.wk-game-page1248.wk-game-ship1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #wkCabinPaneDeck#wkCabinPaneDeck .wk-shp:has(> .wk-shp-secs > [data-tx="shipsec"]) > .wk-shp-secs > button[data-tx="shipsec"]{font-size:10px!important;padding-inline:1px!important}html:root:root body.wk-game-mobile1248.wk-game-page1248.wk-game-ship1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #wkCabinPaneDeck#wkCabinPaneDeck .wk-shp:has(> .wk-shp-secs > [data-tx="shipsec"]) > .wk-shp-secs > button[data-tx="shipsec"] .wk-shp-mi{width:25px!important;height:25px!important;flex-basis:25px!important}}
}
/* v1255: only mobile quiz presentation; original controls and events stay intact. */
.wk-ex-rules1255{display:none}
@media(max-width:760px){
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz#wkCabinPaneQuiz > .wk-pane-head{display:block!important;margin:0 0 10px!important;padding:0!important;background:none!important;border:0!important;box-shadow:none!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz#wkCabinPaneQuiz > .wk-pane-head > div:first-child > h2{display:none!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz#wkCabinPaneQuiz > .wk-pane-head > div:first-child > p{margin:0 0 8px!important;font-size:12px!important;color:var(--game-muted1250)!important;line-height:1.4!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz#wkCabinPaneQuiz > .wk-pane-head > .wk-seg{background:var(--game-panel1250)!important;color:var(--game-text1250)!important;border:1px solid var(--game-line1250)!important;border-radius:14px!important;box-shadow:none!important;box-sizing:border-box;min-width:0!important;display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:4px!important;padding:5px!important;width:100%!important;margin:0!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz#wkCabinPaneQuiz .wk-seg > button[data-view]{min-height:44px!important;min-width:0!important;white-space:normal!important;overflow-wrap:anywhere;box-sizing:border-box;border-radius:10px!important;box-shadow:none!important;line-height:1.25!important;display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;gap:4px!important;min-height:70px!important;padding:5px 2px!important;background:var(--game-panel2-1250)!important;border:1px solid transparent!important;color:var(--game-text1250)!important;font-size:12px!important;text-align:center!important;margin:0!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz#wkCabinPaneQuiz .wk-seg > button[data-view].active{border-color:var(--game-accent1250)!important;background:color-mix(in srgb,var(--game-accent1250) 18%,var(--game-panel1250))!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz#wkCabinPaneQuiz .wk-seg > button[data-view="play"]::before{content:"";display:block;width:32px;height:32px;flex:none;background:url("assets/webp/mobile-hub/polls.webp") center/contain no-repeat}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz#wkCabinPaneQuiz .wk-seg > button[data-view="exam"]::before{content:"";display:block;width:32px;height:32px;flex:none;background:url("assets/webp/mobile-hub/achievements.webp") center/contain no-repeat}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz#wkCabinPaneQuiz .wk-seg > button[data-view="stats"]::before{content:"";display:block;width:32px;height:32px;flex:none;background:url("assets/webp/mobile-hub/progress.webp") center/contain no-repeat}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz#wkCabinPaneQuiz .wk-qz{display:grid!important;grid-template-columns:minmax(0,1fr)!important;gap:10px!important;min-width:0!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz#wkCabinPaneQuiz .wk-qz-top{background:var(--game-panel1250)!important;color:var(--game-text1250)!important;border:1px solid var(--game-line1250)!important;border-radius:14px!important;box-shadow:none!important;box-sizing:border-box;min-width:0!important;display:grid!important;grid-template-columns:minmax(0,1fr)!important;gap:8px!important;padding:9px!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz#wkCabinPaneQuiz .wk-qz-modes{display:flex!important;flex-wrap:nowrap!important;overflow-x:auto!important;max-width:100%!important;gap:5px!important;padding:2px 0 5px!important;scrollbar-width:thin;touch-action:pan-x pan-y;overscroll-behavior-x:contain}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz#wkCabinPaneQuiz .wk-qz-modes button{min-height:44px!important;min-width:0!important;white-space:normal!important;overflow-wrap:anywhere;box-sizing:border-box;border-radius:10px!important;box-shadow:none!important;line-height:1.25!important;flex:0 0 auto!important;padding:6px 10px!important;background:var(--game-panel2-1250)!important;color:var(--game-text1250)!important;border:1px solid var(--game-line1250)!important;font-size:12px!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz#wkCabinPaneQuiz .wk-qz-modes button.active{border-color:var(--game-accent1250)!important;background:color-mix(in srgb,var(--game-accent1250) 18%,var(--game-panel1250))!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz#wkCabinPaneQuiz .wk-qz-modes button:disabled{opacity:.45!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz#wkCabinPaneQuiz .wk-qz-noimg{min-height:44px!important;min-width:0!important;white-space:normal!important;overflow-wrap:anywhere;box-sizing:border-box;border-radius:10px!important;box-shadow:none!important;line-height:1.25!important;justify-self:start!important;margin:0!important;padding:6px 10px!important;background:var(--game-panel2-1250)!important;color:var(--game-text1250)!important;border:1px solid var(--game-line1250)!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz#wkCabinPaneQuiz .wk-qz-today{display:flex!important;flex-wrap:wrap!important;gap:5px!important;align-items:center!important;color:var(--game-muted1250)!important;font-size:12px!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz#wkCabinPaneQuiz .wk-qz-today b{color:var(--game-text1250)!important;font-variant-numeric:tabular-nums}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz#wkCabinPaneQuiz .wk-qz-payday{margin-left:auto!important;color:var(--game-text1250)!important;border-radius:8px;padding:4px 6px;background:color-mix(in srgb,var(--game-accent1250) 16%,var(--game-panel1250))}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz#wkCabinPaneQuiz :is(.wk-qz-card,.wk-ex-r,.wk-ex-st,.wk-ex-fin,.wk-qz-tile,.wk-qz-chart,.wk-qt1227,.wk-qz-cat,.wk-ex-lkd,.wk-qz-empty){background:var(--game-panel1250)!important;color:var(--game-text1250)!important;border:1px solid var(--game-line1250)!important;border-radius:14px!important;box-shadow:none!important;box-sizing:border-box;min-width:0!important;padding:10px!important;overflow-wrap:anywhere}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz#wkCabinPaneQuiz .wk-qz-card{display:grid!important;grid-template-columns:minmax(0,1fr)!important;gap:10px!important;margin:0!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz#wkCabinPaneQuiz .wk-qz-img{width:100%!important;max-width:170px!important;justify-self:center}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz#wkCabinPaneQuiz .wk-qz-img.wide{max-width:100%!important;aspect-ratio:16/9}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz#wkCabinPaneQuiz .wk-qz-body{min-width:0!important;gap:9px!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz#wkCabinPaneQuiz .wk-qz-kind{flex-wrap:wrap!important;color:var(--game-muted1250)!important;line-height:1.3}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz#wkCabinPaneQuiz .wk-qz-q{font:800 17px/1.35 system-ui,sans-serif!important;color:var(--game-text1250)!important;margin:0!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz#wkCabinPaneQuiz .wk-qz-opts{display:grid!important;grid-template-columns:minmax(0,1fr)!important;gap:6px!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz#wkCabinPaneQuiz .wk-qz-opts.pics{grid-template-columns:repeat(2,minmax(0,1fr))!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz#wkCabinPaneQuiz .wk-qz-opt{min-height:44px!important;min-width:0!important;white-space:normal!important;overflow-wrap:anywhere;box-sizing:border-box;border-radius:10px!important;box-shadow:none!important;line-height:1.25!important;min-height:50px!important;padding:9px!important;background:var(--game-panel2-1250)!important;color:var(--game-text1250)!important;border:1px solid var(--game-line1250)!important;text-align:left!important;font-size:14px!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz#wkCabinPaneQuiz .wk-qz-opt.is-ok{border-color:#36a66c!important;background:color-mix(in srgb,#36a66c 22%,var(--game-panel1250))!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz#wkCabinPaneQuiz .wk-qz-opt.is-bad{border-color:#db6262!important;background:color-mix(in srgb,#db6262 22%,var(--game-panel1250))!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz#wkCabinPaneQuiz .wk-qz-opt.is-dim{opacity:.55!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz#wkCabinPaneQuiz .wk-qz-opt kbd{flex:0 0 24px!important;width:24px!important;height:24px!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz#wkCabinPaneQuiz .wk-qz-opts.pics .wk-qz-opt{padding:5px!important;min-height:0!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz#wkCabinPaneQuiz .wk-qz-help{display:flex!important;flex-wrap:wrap!important;gap:5px!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz#wkCabinPaneQuiz :is(.wk-qz-help button,.wk-qz-skip,.wk-ex-retake,.wk-qz-reset,.wk-qz-save){min-height:44px!important;min-width:0!important;white-space:normal!important;overflow-wrap:anywhere;box-sizing:border-box;border-radius:10px!important;box-shadow:none!important;line-height:1.25!important;padding:7px 10px!important;background:var(--game-panel2-1250)!important;color:var(--game-text1250)!important;border:1px solid var(--game-line1250)!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz#wkCabinPaneQuiz .wk-ex-retake{color:var(--game-muted1250)!important;font-weight:600!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz#wkCabinPaneQuiz .wk-qz-next{min-height:44px!important;min-width:0!important;white-space:normal!important;overflow-wrap:anywhere;box-sizing:border-box;border-radius:10px!important;box-shadow:none!important;line-height:1.25!important;padding:9px 12px!important;border:1px solid var(--game-accent1250)!important;background:color-mix(in srgb,var(--game-accent1250) 25%,var(--game-panel1250))!important;color:var(--game-text1250)!important;font-weight:800!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz#wkCabinPaneQuiz .wk-qz-next:disabled{opacity:.48!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz#wkCabinPaneQuiz .wk-qz-res.show{display:flex!important;flex-wrap:wrap!important;gap:8px!important;color:var(--game-text1250)!important;border:1px solid var(--game-line1250);border-radius:10px!important;padding:9px!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz#wkCabinPaneQuiz .wk-qz-res.ok{border-color:#36a66c!important;background:color-mix(in srgb,#36a66c 14%,var(--game-panel1250))!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz#wkCabinPaneQuiz .wk-qz-res.bad{border-color:#db6262!important;background:color-mix(in srgb,#db6262 14%,var(--game-panel1250))!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz#wkCabinPaneQuiz .wk-qz-res .grow{flex:1 1 100%!important;min-width:0}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz#wkCabinPaneQuiz .wk-qz-res [data-next]{width:100%!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz#wkCabinPaneQuiz .wk-qt1227 > summary{display:flex!important;align-items:center!important;gap:8px!important;min-height:44px!important;cursor:pointer;list-style:none;color:var(--game-text1250)!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz#wkCabinPaneQuiz .wk-qt1227 > summary::before{content:"";width:30px;height:30px;flex:none;background:url("assets/webp/mobile-hub/harbor-tasks.webp") center/contain no-repeat}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz#wkCabinPaneQuiz .wk-qt1227 > summary > span{margin-left:auto!important;font-variant-numeric:tabular-nums;color:var(--game-text1250)!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz#wkCabinPaneQuiz .wk-qt-grid1227{display:grid!important;grid-template-columns:minmax(0,1fr)!important;gap:10px!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz#wkCabinPaneQuiz .wk-qt-grid1227 > section{min-width:0!important;padding:0!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz#wkCabinPaneQuiz .wk-qt-grid1227 h3{font:800 14px/1.3 system-ui!important;margin:8px 0!important;color:var(--game-text1250)!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz#wkCabinPaneQuiz .wk-qt-row1227{background:var(--game-panel1250)!important;color:var(--game-text1250)!important;border:1px solid var(--game-line1250)!important;border-radius:14px!important;box-shadow:none!important;box-sizing:border-box;min-width:0!important;display:grid!important;grid-template-columns:minmax(0,1fr) auto!important;gap:6px!important;padding:8px!important;margin:5px 0!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz#wkCabinPaneQuiz .wk-qt-row1227.done{border-color:#36a66c!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz#wkCabinPaneQuiz .wk-qt-row1227 > div{min-width:0!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz#wkCabinPaneQuiz .wk-qt-row1227 small{display:block!important;color:var(--game-muted1250)!important;margin-top:3px}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz#wkCabinPaneQuiz .wk-qt-row1227 progress{grid-column:1/-1!important;width:100%!important;height:7px!important;accent-color:var(--game-accent1250)}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz#wkCabinPaneQuiz .wk-qt-row1227.done progress{accent-color:#36a66c}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz#wkCabinPaneQuiz .wk-qt1227 > p{font-size:12px!important;color:var(--game-muted1250)!important;line-height:1.4}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz#wkCabinPaneQuiz .wk-ex-top{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:6px!important;margin:0 0 8px!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz#wkCabinPaneQuiz .wk-ex-st small{color:var(--game-muted1250)!important;font-size:11px!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz#wkCabinPaneQuiz .wk-ex-st b{font-size:22px!important;color:var(--game-text1250)!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz#wkCabinPaneQuiz .wk-ex-r{display:grid!important;grid-template-columns:minmax(0,1fr)!important;gap:7px!important;margin:0!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz#wkCabinPaneQuiz .wk-ex-r :is(.wk-ex-n,.wk-ex-rw,.wk-ex-lk,.wk-ex-recover1158,.wk-ex-r > button){grid-column:1/-1!important;grid-row:auto!important;min-width:0!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz#wkCabinPaneQuiz .wk-ex-r > button{grid-column:1/-1!important;grid-row:auto!important;width:100%!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz#wkCabinPaneQuiz .wk-ex-rw small,.wk-ex-n small{color:var(--game-muted1250)!important;opacity:1!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz#wkCabinPaneQuiz .wk-ex-r.lock{opacity:.7!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz#wkCabinPaneQuiz .wk-ex-r.lock:has([data-ex-pack1149]:not([hidden])){opacity:1!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz#wkCabinPaneQuiz .wk-ex-recover1158:has(button:not([hidden])){display:flex!important;justify-content:stretch!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz#wkCabinPaneQuiz [data-ex-pack1149]:not([hidden]){width:100%!important;display:flex!important;align-items:center;justify-content:center;gap:6px}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz#wkCabinPaneQuiz [data-ex-pack1149]:not([hidden])::before{content:"";width:27px;height:27px;flex:none;background:url("assets/webp/mobile-hub/free-pack.webp") center/contain no-repeat}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz#wkCabinPaneQuiz [data-ex-pack1149][hidden]{display:none!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz#wkCabinPaneQuiz .wk-ex-r .wk-ex-recover1158:has(button[hidden]){display:none!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz#wkCabinPaneQuiz .wk-ex-bar{background:var(--game-panel1250)!important;color:var(--game-text1250)!important;border:1px solid var(--game-line1250)!important;border-radius:14px!important;box-shadow:none!important;box-sizing:border-box;min-width:0!important;display:flex!important;gap:10px!important;align-items:center;padding:9px!important;font-size:13px!important;margin-bottom:5px!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz#wkCabinPaneQuiz .wk-ex-bar > span{min-width:0;overflow-wrap:anywhere}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz#wkCabinPaneQuiz .wk-ex-bar b{font-size:24px!important;font-variant-numeric:tabular-nums;color:var(--game-text1250)!important;flex:none}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz#wkCabinPaneQuiz .wk-ex-tm{height:8px!important;border-radius:999px!important;overflow:hidden!important;margin-bottom:9px!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz#wkCabinPaneQuiz .wk-ex-fin.perfect{border-color:var(--game-accent1250)!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz#wkCabinPaneQuiz .wk-ex-fa{display:flex!important;flex-wrap:wrap!important;gap:6px!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz#wkCabinPaneQuiz .wk-ex-fa > button:not([hidden]){flex:1 1 100%!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz#wkCabinPaneQuiz .wk-ex-hint{color:var(--game-muted1250)!important;font-size:12px!important;line-height:1.45!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz#wkCabinPaneQuiz .wk-ex-rules1255{min-height:44px!important;min-width:0!important;white-space:normal!important;overflow-wrap:anywhere;box-sizing:border-box;border-radius:10px!important;box-shadow:none!important;line-height:1.25!important;display:block!important;width:100%;margin:0 0 8px;background:var(--game-panel1250);color:var(--game-text1250);border:1px solid var(--game-line1250);text-align:left;padding:8px 10px}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz#wkCabinPaneQuiz .wk-ex-rules1255[aria-expanded="false"] + .wk-ex-hint{display:none!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz#wkCabinPaneQuiz .wk-qz-tiles{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:6px!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz#wkCabinPaneQuiz .wk-qz-tile:last-child:nth-child(odd){grid-column:1/-1}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz#wkCabinPaneQuiz .wk-qz-tile small,.wk-qz-tile span{color:var(--game-muted1250)!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz#wkCabinPaneQuiz .wk-qz-tile b{font-size:22px!important;color:var(--game-text1250)!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz#wkCabinPaneQuiz .wk-qz-cats{grid-template-columns:minmax(0,1fr)!important;gap:6px!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz#wkCabinPaneQuiz .wk-qz-chart svg{max-width:100%!important;height:auto!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz#wkCabinPaneQuiz .wk-qz-table{display:block!important;overflow-x:auto!important;max-width:100%!important;white-space:normal!important;font-size:12px!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz#wkCabinPaneQuiz .wk-qz-table :is(th,td){padding:6px 4px!important;overflow-wrap:anywhere;color:var(--game-text1250)!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz#wkCabinPaneQuiz .wk-qz-table .n{white-space:nowrap!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz#wkCabinPaneQuiz button:focus-visible{outline:2px solid var(--game-accent1250)!important;outline-offset:-2px}
}
`;d.head.append(shellStyle1248);
  const toolsStyle1332=d.createElement('style');toolsStyle1332.id='wk-tools1332';toolsStyle1332.textContent=`
/* v1332: compact shared journal and contextual native tools, mobile only. */
@media(max-width:760px){
#wkGameTop1248 .game-journal1332,#wkHub1236 [data-hub-route=journal]{position:relative}
#wkGameTop1248 .game-journal-count1332,#wkHub1236 .game-journal-count1332{position:absolute;right:0;top:0;min-width:17px;height:17px;padding:0 3px;display:grid;place-items:center;box-sizing:border-box;border:1px solid #f3c4b0;border-radius:99px;background:#a63832;color:white;font:700 10px/1 system-ui,sans-serif;font-style:normal;pointer-events:none}
#wkGameTop1248 .game-journal-count1332[hidden],#wkHub1236 .game-journal-count1332[hidden]{display:none!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248 #wkGameTop1248:not([hidden]){flex-wrap:wrap;gap:4px;padding-inline:8px!important}
#wkGameTop1248 .game-title1248{flex:1 1 76px;min-width:0}
@media(max-width:390px){#wkGameTop1248 .game-title1248 img{display:none}#wkGameTop1248 .game-title1248 b{font-size:13px}#wkGameTop1248 #wkHubReturn1236:not([hidden]){max-width:74px;white-space:normal!important}}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #wkCabinPaneDeck#wkCabinPaneDeck > .wk-pane-head > .wk-dk-hbtn:not(:has(>details.wk-dk-admin)){display:flex!important;justify-content:flex-end!important;gap:6px!important;flex-wrap:wrap!important;width:100%;min-width:0}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249) #wkCabinPaneDeck#wkCabinPaneDeck > .wk-pane-head .wk-dk-hbtn > button{min-height:44px!important;min-width:0!important;padding:6px 12px!important;font:700 12px/1.2 system-ui,sans-serif!important;white-space:normal!important;letter-spacing:0!important;text-transform:none!important;border:1px solid var(--game-line1250,var(--c-line,#607187))!important;background:var(--game-panel1250,var(--c-surface,#20354a))!important;color:var(--game-text1250,var(--c-text,#fff))!important;border-radius:10px!important}
}
`;d.head.append(toolsStyle1332);
  shell1248=d.createElement('div');shell1248.id='wkGameTop1248';shell1248.hidden=true;shell1248.setAttribute('role','navigation');shell1248.setAttribute('aria-label','Игровой раздел');
  shell1248.innerHTML=`<button type="button" class="game-article-back1248" aria-label="Назад к списку" hidden>←</button><span class="game-title1248"><img alt="" draggable="false"><b>Статьи</b></span><button type="button" class="game-fav1248" aria-label="В избранное" hidden>☆</button><button type="button" class="game-search1248" aria-label="Глобальный поиск">⌕</button><button type="button" class="game-journal1332" aria-label="Журнал" title="Журнал"><svg viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 20a2 2 0 0 0 4 0" stroke-linecap="round" stroke-linejoin="round"/></svg><i class="game-journal-count1332" hidden aria-hidden="true"></i></button><button type="button" class="game-account1248" aria-label="Меню аккаунта">⋯</button>`;
  shell1248.prepend(back);const container1248=d.querySelector('body > .container');if(container1248)container1248.before(shell1248);else d.body.prepend(shell1248);
  articleNav1248=d.createElement('nav');articleNav1248.id='wkGameArticles1248';articleNav1248.hidden=true;articleNav1248.setAttribute('aria-label','Категории статей');articleNav1248.innerHTML=sections1248.map(([k,label])=>`<button type="button" data-game-article="${k}">${label}</button>`).join('');shell1248.append(articleNav1248);
  load1248=d.createElement('div');load1248.id='wkGameLoading1248';load1248.hidden=true;load1248.setAttribute('role','status');load1248.textContent='Загрузка раздела…';shell1248.after(load1248);
  // v1434: contextual shortcuts belong to the mobile header, not a second bottom dock.
  const quick1434=d.createElement('button');quick1434.type='button';quick1434.className='game-quick1434';quick1434.hidden=true;
  quick1434.setAttribute('aria-label','Быстрый переход');quick1434.setAttribute('aria-controls','wkQuick1434');quick1434.setAttribute('aria-expanded','false');quick1434.title='Быстрый переход';
  quick1434.innerHTML='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>';
  shell1248.querySelector('.game-account1248').before(quick1434);
  const quickPanel1434=d.createElement('nav');quickPanel1434.id='wkQuick1434';quickPanel1434.hidden=true;quickPanel1434.setAttribute('aria-label','Быстрый переход');
  quickPanel1434.innerHTML='<div class="quick-heading1434"><b></b><button type="button" data-quick-close1434 aria-label="Закрыть меню">×</button></div><div class="quick-grid1434"></div>';
  quick1434.parentElement.insertBefore(quickPanel1434,articleNav1248);
  const quickGrid1434=quickPanel1434.querySelector('.quick-grid1434');
  let quickScene1434='',quickOwner1434='',quickAt1434=0;
  const quickLabels1434=w.WKMobileLite1512?.active()?{home:'Главная'}:{home:'Главная',harbor:'Гавань',bases:'Базы'};
  function quickContext1434(){const r=w.__wkLinks1415?.current()?.scene;return Object.hasOwn(quickLabels1434,r)?r:Object.hasOwn(quickLabels1434,returnScene)?returnScene:'home';}
  function quickBlocked1434(){return !usable()||active||!!d.querySelector('dialog[open],#wkArOv,#wkTxComp,.wk-set-ov.open,#wkDkRules,#wkDkCloud')||d.body.classList.contains('wk-pack-open')||!!packModal;}
  function closeQuick1434(focus=false){const wasOpen=!quickPanel1434.hidden;quickPanel1434.hidden=true;quick1434.setAttribute('aria-expanded','false');if(focus&&wasOpen&&!quick1434.hidden)quick1434.focus({preventScroll:true});}
  function quickCurrent1434(){const r=w.__wkLinks1415?.current();let v=r?.view; if(v==='deck'||v==='friends'){try{const st=w.__wkMobileDeckNav1259?.state();if(st?.fleet||st?.group==='people')v='friends';else if(st?.ready)v='deck';}catch(e){}}return ({story:'articles',fruits:'articles',rewards:'articles',useful:'articles',currentVoyages:'voyages',shipyard:'fleet',harborShip:'fleet',harborVisitors:'friends',progressScale:'progress',progressPeople:'progress'})[v]||v;}
  function paintQuick1434(force=false){
    if(quickPanel1434.hidden)return;
    const ss=session(),ctx=quickContext1434(),who=identity(ss);
    if(ctx!==quickScene1434||who!==quickOwner1434){quickScene1434=ctx;quickOwner1434=who;quickAt1434=0;
      text(quickPanel1434.querySelector('b'),'Быстрый переход · '+quickLabels1434[ctx]);
      quickGrid1434.innerHTML=api.dockFor1378(ctx).map(([key,label,fallback])=>`<button type="button" data-quick1434="${key}">${art(key)}<span class="quick-fallback1435" hidden aria-hidden="true">${fallback}</span><span>${label}</span><small class="quick-pack1434" hidden></small><i class="quick-count1434" hidden></i></button>`).join('');
      for(const im of quickGrid1434.querySelectorAll('img')){const failed=()=>{im.hidden=true;im.nextElementSibling.hidden=false;};im.addEventListener('error',failed,{once:true});if(im.complete&&!im.naturalWidth)failed();}
    }
    const now=Date.now();if(!force&&now-quickAt1434<1000)return;quickAt1434=now;
    let snap=null;try{snap=w.__wkMobileHomeSnapshot1236?.();}catch(e){}
    const data=ss&&snap?.login===ss.login&&ss.role!=='guest'?snap:null;
    if(ss)rewardIndicators(ss,data);
    const a=ctx==='bases'?api.readBases1384(ss):null,unlocked=!!a?.unlocked;
    const baseAllowed={baseManage:unlocked,baseStaff:unlocked&&!!a?.rows?.some(x=>x.level>0),baseProduction:unlocked,baseExplore:unlocked&&!!a?.rows?.some(x=>x.level>0),baseMaterials:!!a};
    const selected=quickCurrent1434();
    for(const b of quickGrid1434.querySelectorAll('button')){const key=b.dataset.quick1434,cur=key===selected?'page':'false';if(b.getAttribute('aria-current')!==cur)b.setAttribute('aria-current',cur);
      b.disabled=Object.hasOwn(baseAllowed,key)&&!baseAllowed[key];
      const badge=b.querySelector('i'),source=[...root.querySelectorAll(`[data-hub-count="${key}"]`)].find(e=>!e.hidden),value=source?.textContent||'';
      badge.hidden=!value;text(badge,value);if(source?.title)badge.title=source.title;else badge.removeAttribute('title');
      if(key==='pack'){const info=b.querySelector('small'),view=api.packView1333(data,ss?.login);info.hidden=false;text(info,view.state==='waiting'?view.timer:view.ready?'Готов':view.state==='reward'?'Награда':view.state==='pending'?'Продолжить':'');}
    }
  }
  quick1434.addEventListener('click',()=>{if(quickBlocked1434()||quick1434.hidden)return;if(!quickPanel1434.hidden){closeQuick1434();return;}closeAccount1248();quickPanel1434.hidden=false;quick1434.setAttribute('aria-expanded','true');paintQuick1434(true);});
  quickPanel1434.addEventListener('click',e=>{if(e.target.closest('[data-quick-close1434]')){closeQuick1434(true);return;}const b=e.target.closest('[data-quick1434]');if(!b||b.disabled||quickBlocked1434()||quickPanel1434.hidden)return;
    const key=b.dataset.quick1434,ctx=quickContext1434();if(!api.dockFor1378(ctx).some(([k])=>k===key))return;
    closeQuick1434(true);if(key===quickCurrent1434()&&key!=='pack')return;
    // go() is the existing route entry: it saves the URL and runs the existing availability checks.
    scene=ctx;returnScene=ctx;go(key);
  });
  d.addEventListener('pointerdown',e=>{if(!quickPanel1434.hidden&&!quickPanel1434.contains(e.target)&&!quick1434.contains(e.target))closeQuick1434();},true);
  d.addEventListener('keydown',e=>{if(e.key==='Escape'&&!quickPanel1434.hidden){e.preventDefault();closeQuick1434(true);}});
  w.addEventListener('popstate',()=>closeQuick1434());media.addEventListener('change',()=>closeQuick1434());
  function syncQuick1434(show){const allowed=show&&!quickBlocked1434();quick1434.hidden=!allowed;if(!allowed){closeQuick1434();return;}if(!quickPanel1434.hidden)paintQuick1434();}
  const activeSection1248=()=>d.querySelector('body > .container > .section.active');
  const visible1248=e=>!!(e&&!e.hidden&&e.getClientRects().length&&w.getComputedStyle(e).display!=='none'&&w.getComputedStyle(e).visibility!=='hidden');
  const article1248=sec=>sec&&Array.from(sec.querySelectorAll(':scope > .article')).find(visible1248);
  const progress1249=d.createElement('section');progress1249.id='wkGameProgress1249';progress1249.hidden=true;
  progress1249.innerHTML=`<div class="gp-card"><div class="gp-heading">${art('progress')}<div><h2>Мой прогресс</h2><p>Укажи, до какой главы и серии ты дошёл.</p></div></div><form><label>Манга · глава<input name="chapter" type="number" min="0" max="999999" step="1" inputmode="numeric" required disabled></label><label>Аниме · серия<input name="episode" type="number" min="0" max="999999" step="1" inputmode="numeric" required disabled></label><button type="submit" disabled>Сохранить прогресс</button><p class="gp-status" role="status"></p></form></div><div class="gp-card"><h3>Посмотреть прогресс</h3><button type="button" data-progress-target="progressScale">${art('progress')}Шкала прогресса</button><button type="button" data-progress-target="progressPeople">${art('friends')}Прогресс других игроков</button></div>`;
  shell1248.after(progress1249);const progressBack1249=d.createElement('button');progressBack1249.type='button';progressBack1249.id='wkGameProgressBack1249';progressBack1249.hidden=true;progressBack1249.textContent='← Мой прогресс';progress1249.after(progressBack1249);
  const form1334=progress1249.querySelector('form'), fields1334=['chapter','episode'].map(k=>form1334.elements[k]), save1334=form1334.querySelector('button'), status1334=form1334.querySelector('.gp-status');
  let progressOwner1334='',progressBase1334=null,progressDirty1334=false;
  function progressKey1334(s){return s?JSON.stringify([s.uid||'',s.role,s.login]):'';}
  function clearProgress1334(){progressOwner1334='';progressBase1334=null;progressDirty1334=false;fields1334.forEach(i=>{i.value='';i.disabled=true;});save1334.disabled=true;text(status1334,'');}
  function loadProgress1249(){const s=session(),key=progressKey1334(s);if(key!==progressOwner1334){clearProgress1334();progressOwner1334=key;}
    const values=api.progressRead1334(s);fields1334.forEach(i=>i.disabled=!values);save1334.disabled=!values;
    if(!values){text(status1334,'Прогресс ещё не загружен. Если данные изменились, обнови страницу.');return;}
    if(!progressBase1334||values.some((v,i)=>v!==progressBase1334[i])){const conflict=progressDirty1334&&!!progressBase1334;progressBase1334=values;progressDirty1334=false;fields1334.forEach((el,i)=>el.value=String(values[i]));text(status1334,conflict?'Прогресс изменился. Проверь новые значения.':'');}
    else if(status1334.textContent.startsWith('Прогресс ещё не загружен'))text(status1334,'');
  }
  form1334.addEventListener('input',()=>{progressDirty1334=true;text(status1334,'');});
  form1334.addEventListener('submit',e=>{e.preventDefault();const s=session();if(!usable()||!progressPage1249||identity(s)!==owner||!progressOwner1334||progressKey1334(s)!==progressOwner1334||save1334.disabled)return;
    const live=api.progressRead1334(s),draft=fields1334.map(i=>i.valueAsNumber);
    if(!live||!progressBase1334||live.some((v,i)=>v!==progressBase1334[i])){loadProgress1249();return;}
    if(!draft.every(v=>Number.isSafeInteger(v)&&v>=0&&v<=999999)){text(status1334,'Введи целые числа от 0 до 999999.');return;}
    try{if(draft.some((v,i)=>v!==live[i]))w.__wikiSetSpoilerProgress({chapter:draft[0],episode:draft[1]});progressDirty1334=false;progressBase1334=null;loadProgress1249();const actual=api.progressRead1334(s);text(status1334,actual&&actual.every((v,i)=>v===draft[i])?'Прогресс обновлён.':'Не удалось подтвердить сохранение.');}catch(err){text(status1334,'Не удалось обновить прогресс.');}
  });
  // The same three primary destinations are available in every personal section.
  const journeyNav1334=d.createElement('nav');journeyNav1334.id='wkGameJourney1334';journeyNav1334.hidden=true;journeyNav1334.setAttribute('aria-label','Личная страница');journeyNav1334.innerHTML=api.journey1334.map(([k,label])=>`<button type="button" data-journey1334="${k}">${label}</button>`).join('')+'<button type="button" data-journey1334="showcase" hidden>Изменить витрину</button>';shell1248.after(journeyNav1334);
  journeyNav1334.addEventListener('click',e=>{const b=e.target.closest('button[data-journey1334]');if(!b||journeyNav1334.hidden||b.hidden||(b.getAttribute('aria-current')==='page'&&!(b.dataset.journey1334==='progress'&&!progressPage1249))||!usable()||d.querySelector('dialog[open],#wkTxComp,#wkArOv,.wk-set-ov.open')||d.body.classList.contains('wk-pack-open'))return;go(b.dataset.journey1334);});
  function syncJourney1334(page,key,deck,ship,pack,loading){const current=progressPage1249?'progress':key==='favorites'&&!deck&&!ship?(visible1248($('cabinPaneArcStats'))?'achievements':visible1248($('cabinPaneStoryline'))?'progress':visible1248($('wkCabOverview'))||visible1248($('wkProf'))?'profile':''):'';const show=page&&!pack&&!loading&&!!current;journeyNav1334.hidden=!show;for(const b of journeyNav1334.querySelectorAll('button')){const k=b.dataset.journey1334;b.hidden=k==='showcase'&&(current!=='profile'||session()?.role==='guest');const value=k===current?'page':'false';if(b.getAttribute('aria-current')!==value)b.setAttribute('aria-current',value);}}
  progress1249.addEventListener('click',e=>{const b=e.target.closest('[data-progress-target]');if(!b||!progressPage1249||!usable())return;go(b.dataset.progressTarget);});
  progressBack1249.addEventListener('click',()=>{if(!usable())return;go('progress');});
  const cabMenu1249=d.createElement('details');cabMenu1249.id='wkGameCabMenu1249';cabMenu1249.hidden=true;cabMenu1249.innerHTML='<summary>Другие разделы</summary><div></div>';progressBack1249.after(cabMenu1249);
  let cabMenuSig1249='';
  function syncCabMenu1249(page,key,deck,ship,pack,loading){const on=page&&key==='favorites'&&!deck&&!ship&&!pack&&!loading&&!progressPage1249;cabMenu1249.hidden=!on;if(!on){cabMenu1249.open=false;return;}const nav=d.querySelector('#favoritesSection .cabin-subnav');if(!nav)return;const entries=Array.from(nav.querySelectorAll('button')).filter(b=>!b.hidden&&!b.disabled&&w.getComputedStyle(b).display!=='none').map(b=>({key:b.dataset.cabinTab||b.dataset.wkCabinTab||(b.classList.contains('wk-ov-tab')?'overview':''),label:b.querySelector('span:not(.cabin-subtab-icon):not(.cabin-subtab-count)')?.textContent?.trim()||b.textContent.trim()})).filter(x=>x.key&&x.key!=='deck'&&x.label);const sig=JSON.stringify(entries);if(sig===cabMenuSig1249)return;cabMenuSig1249=sig;const box=cabMenu1249.querySelector('div');box.replaceChildren();for(const x of entries){const b=d.createElement('button');b.type='button';b.dataset.cabNew=x.key;b.textContent=x.label;box.append(b);}}
  cabMenu1249.addEventListener('click',e=>{const b=e.target.closest('[data-cab-new]');if(!b||!usable())return;const k=b.dataset.cabNew;cabMenu1249.open=false;progressChild1249=false;if(k==='progress'){go('progress');return;}const token=++routeToken;pending1248=null;retry(token,()=>openCab(k,token));scheduleShell1248();});
  function closeAccount1248(restore=false){if(menu1248)menu1248.hidden=true;if(restore){if(menu1248?.isConnected&&menuParent1248?.isConnected)menuParent1248.append(menu1248);else if(menu1248?.isConnected&&menuParent1248&&!menuParent1248.isConnected)menu1248.remove();menu1248=null;menuParent1248=null;}}
  function openAccount1248(e){e.stopPropagation();if(!usable())return;closeQuick1434();const btn=$('wkMe'),menu=$('wkMeMenu');if(!btn||!menu){notice('Меню аккаунта ещё загружается.');return;}if(menu.parentNode!==d.body){menuParent1248=menu.parentNode;d.body.append(menu);}menu1248=menu;menu.style.setProperty("--wk-game-menu-top1248",Math.ceil(e.currentTarget.getBoundingClientRect().bottom+6)+"px");btn.click();}
  // v1332: a shared read-only journal projection, not another notification scanner.
  function journalState1332(){const s=session(),b=$('wkNoticeButton1187');const ready=!!(s&&s.role!=='guest'&&s.login&&b&&!b.hidden&&b.dataset.njOwner1312===String(s.login));return {b,ready,n:ready?Math.max(0,Math.trunc(Number(b.dataset.njCount1312)||0)):0};}
  function syncJournal1332(){if(!media.matches)return;const {ready,n}=journalState1332();for(const btn of [root.querySelector('[data-hub-route=journal]'),shell1248?.querySelector('.game-journal1332')]){if(!btn)continue;const badge=btn.querySelector('.game-journal-count1332');badge.hidden=!n;text(badge,n>99?'99+':n?String(n):'');const label=ready?'Журнал · '+n+' непрочитанных':'Журнал · доступен после загрузки колоды';if(btn.getAttribute('aria-label')!==label)btn.setAttribute('aria-label',label);if(btn.title!==label)btn.title=label;}}
  function openJournal1332(trigger){if(!usable()||d.querySelector('dialog[open],#wkTxComp,#wkArOv,.wk-set-ov.open')||d.body.classList.contains('wk-pack-open'))return;const {b,ready}=journalState1332();if(!ready){notice('Журнал доступен после загрузки колоды участника.');return;}closeAccount1248();trigger?.focus({preventScroll:true});b.click();}
  shell1248.querySelector('.game-journal1332').addEventListener('click',e=>openJournal1332(e.currentTarget));
  w.addEventListener('wk-journal-status1312',syncJournal1332);w.addEventListener('wiki:cloud-logout',syncJournal1332);
  root.querySelector('.hub-account1248').addEventListener('click',openAccount1248);shell1248.querySelector('.game-account1248').addEventListener('click',openAccount1248);
  shell1248.querySelector('.game-search1248').addEventListener('click',()=>{if(typeof w.openGlobalSearch==='function')w.openGlobalSearch();else d.querySelector('.global-search-mobile-trigger')?.click();});
  function favTarget1248(a){return a?.querySelector('.article-topbar .favorite-button,.article-topbar [id$="ArticleFavorite"] button');}
  shell1248.querySelector('.game-fav1248').addEventListener('click',()=>{favTarget1248(article1248(activeSection1248()))?.click();scheduleShell1248();});
  shell1248.querySelector('.game-article-back1248').addEventListener('click',()=>{const a=article1248(activeSection1248());if(!a)return;const b=a.querySelector('.back-button');if(b)b.click();else if(typeof w.switchTab==='function')w.switchTab(activeSection1248().id.replace(/Section$/,''));scheduleShell1248();});
  articleNav1248.addEventListener('click',e=>{const b=e.target.closest('[data-game-article]');if(!b||active||!usable()||typeof w.switchTab!=='function')return;const k=b.dataset.gameArticle;if(!sections1248.some(x=>x[0]===k))return;if(activeSection1248()?.id===k+'Section'&&!article1248(activeSection1248()))return;pending1248=null;routeToken++;w.switchTab(k);w.scrollTo(0,0);shellSync1248();});
  back.addEventListener('click',()=>closeAccount1248());
  const shipSelection1254=new WeakMap();
  function keepShipSelection1254(pane){
    for(const row of pane?.querySelectorAll('.wk-shp:has(> .wk-shp-secs > [data-tx="shipsec"]) > .wk-shp-fleet')||[]){
      const btn=row.querySelector('button[aria-pressed="true"]:is([data-tx="shipsel"],[data-tx="shipbsel"])');if(!btn||!row.clientWidth||shipSelection1254.get(row)===btn)continue;
      shipSelection1254.set(row,btn);const a=row.getBoundingClientRect(),b=btn.getBoundingClientRect();if(b.left<a.left+6)row.scrollLeft+=b.left-a.left-6;else if(b.right>a.right-6)row.scrollLeft+=b.right-a.right+6;
    }
  }
  function syncQuiz1255(pane){
    if(!pane)return;
    for(const b of pane.querySelectorAll('.wk-pane-head .wk-seg > button[data-view]')){
      const pressed=String(b.classList.contains('active'));if(b.getAttribute('aria-pressed')!==pressed)b.setAttribute('aria-pressed',pressed);
    }
    const hint=pane.querySelector('.wk-ex-hint');
    if(hint&&!hint.previousElementSibling?.classList.contains('wk-ex-rules1255')){
      const btn=d.createElement('button');btn.type='button';btn.className='wk-ex-rules1255';btn.textContent='Правила экзамена ▾';btn.setAttribute('aria-expanded','false');
      btn.addEventListener('click',()=>{const expanded=btn.getAttribute('aria-expanded')!=='true';btn.setAttribute('aria-expanded',String(expanded));text(btn,expanded?'Правила экзамена ▴':'Правила экзамена ▾');});
      hint.before(btn);
    }
  }
  // v1259: the game shell owns navigation for the entire mobile viewport lifetime,
  // independent of auth/loading and of legacy renderDeck/ios-cab-menu replacements.
  const legacySelector1259='body > header,#mobileBottomNav,#wkCabinPaneDeck .md-bottom,.ios-tabbar,.ios-large,.mobile-swipe-hint,.wk-grp,#favoritesSection .cabin-subnav,#favoritesSection .ios-cab-menu,#wkCabinPaneDeck .wk-dbar > .wk-db-main,#wkCabinPaneDeck .wk-dbar > .wk-db-sub';
  const legacyDisplay1259=new Map();
  const guardStyle1259=d.createElement('style');guardStyle1259.id='wk-shell-owner1259';guardStyle1259.textContent=`
@media(max-width:760px){
html[data-wk-mobile-shell1259] body > header,html[data-wk-mobile-shell1259] body #mobileBottomNav,html[data-wk-mobile-shell1259] body :is(.ios-tabbar,.ios-large,.mobile-swipe-hint,.wk-grp){display:none!important;visibility:hidden!important;pointer-events:none!important}
html[data-wk-mobile-shell1259] body #favoritesSection#favoritesSection#favoritesSection#favoritesSection#favoritesSection :is(.cabin-subnav,.ios-cab-menu){display:none!important}
html[data-wk-mobile-shell1259] body #wkCabinPaneDeck#wkCabinPaneDeck#wkCabinPaneDeck#wkCabinPaneDeck#wkCabinPaneDeck .wk-dbar > :is(.wk-db-main,.wk-db-sub){display:none!important}
html[data-wk-mobile-shell1259] body:not(.wk-hub-open1236):not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248):not(.wk-pack-open):not(.wk-game-progress1249) #favoritesSection.active #wkCabinPaneDeck#wkCabinPaneDeck .wk-mdeck1238 .md-bottom{display:grid!important;visibility:visible!important;position:fixed!important;inset:auto 0 0!important;z-index:750!important;grid-template-columns:repeat(3,minmax(0,1fr));pointer-events:auto!important}
html[data-wk-mobile-shell1259] body:is(.wk-hub-open1236,.wk-hub-pack1239,.wk-game-unpack1249,.wk-game-loading1248,.wk-pack-open,.wk-game-progress1249) #wkCabinPaneDeck#wkCabinPaneDeck .md-bottom{display:none!important}
html[data-wk-mobile-shell1259] body.wk-dock-owned1259 #wkCabinPaneDeck#wkCabinPaneDeck#wkCabinPaneDeck#wkCabinPaneDeck#wkCabinPaneDeck .md-bottom{display:none!important}
html[data-wk-mobile-shell1259] body.wk-dock-owned1259>.container{padding-bottom:calc(90px + env(safe-area-inset-bottom,0px))!important}
html[data-wk-mobile-shell1259] body.wk-dock-owned1259 #wkGameDeck1259:not([hidden]){display:grid!important;position:fixed!important;inset:auto 0 0!important;z-index:750!important;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;padding:6px 8px calc(6px + env(safe-area-inset-bottom,0px));box-sizing:border-box;background:var(--c-surface,#20344a);border-top:1px solid var(--c-line,#607187);color:var(--c-text,#fff)}
#wkGameDeck1259 button{position:relative;display:flex!important;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-width:0!important;min-height:58px!important;padding:3px!important;margin:0!important;border-radius:11px!important;border:1px solid transparent!important;background:transparent!important;color:var(--c-text,#fff)!important;font:700 12px/1.15 system-ui,sans-serif!important;box-shadow:none!important;text-transform:none!important}
#wkGameDeck1259 button[aria-current=page]{background:color-mix(in srgb,var(--c-accent,#e5bf73) 15%,var(--c-surface,#132638))!important;border-color:var(--c-accent,#e5bf73)!important}
#wkGameDeck1259 button:disabled{opacity:.55!important}#wkGameDeck1259 img{width:36px;height:36px;object-fit:contain;filter:drop-shadow(0 2px 3px #0005)}#wkGameDeck1259 .dock-count1259{position:absolute;right:7px;top:1px;background:#c53443;color:#fff;border-radius:20px;padding:0 5px;font:700 11px/18px system-ui}
#wkGameDeck1259 [hidden],#wkGameDeck1259 button[hidden]{display:none!important}
html[data-wk-mobile-shell1259] body.wk-dock-owned1259 #wkGameDeck1259[data-social1261="1"]{grid-template-columns:repeat(5,minmax(0,1fr))!important;gap:3px;padding-inline:5px}
#wkGameDeck1259[data-social1261="1"] button{min-height:62px!important;padding:3px 1px!important;font-size:clamp(10px,2.8vw,12px)!important;white-space:normal!important;text-align:center;overflow-wrap:normal}
#wkGameDeck1259[data-social1261="1"] img{width:30px;height:30px;flex:none}
#wkGameDeck1259[data-social1261="1"] .dock-count1259{right:1px;top:0;min-width:18px;text-align:center;padding:0 3px}
html[data-wk-mobile-shell1259] body.wk-mobile-social-fleet1330 #wkCabinPaneDeck .wk-pano-fleet1324{padding-bottom:calc(80px + env(safe-area-inset-bottom,0px))!important;min-width:0}
html[data-wk-mobile-shell1259] body.wk-mobile-social-fleet1330 #wkCabinPaneDeck .wk-pano-fleet1324 .wk-shp-ports{grid-template-columns:minmax(0,1fr)!important}
html[data-wk-mobile-shell1259] body.wk-mobile-social-fleet1330 #wkCabinPaneDeck .wk-pano-fleet1324 .wk-fb-r{grid-template-columns:minmax(0,1fr)!important}

html[data-wk-mobile-shell1259] body.wk-dock-owned1259 #wkGameDeck1259[data-social1261="0"]{grid-template-columns:repeat(5,minmax(0,1fr))!important;gap:3px;padding-inline:5px}
#wkGameDeck1259[data-social1261="0"] button{min-height:66px!important;padding:3px 1px!important;font-size:clamp(9px,2.65vw,12px)!important;white-space:normal!important;text-align:center;overflow-wrap:anywhere}
#wkGameDeck1259[data-social1261="0"] button>span{display:grid;place-items:center;min-height:2.3em;max-width:100%;line-height:1.1}
#wkGameDeck1259[data-social1261="0"] img{width:30px;height:30px;flex:none}
html[data-wk-mobile-shell1259] body #wkCabinPaneDeck#wkCabinPaneDeck #wkTxBody > .wk-sht > :is([data-t="sell"],[data-t="save"]){display:none!important}
html[data-wk-mobile-shell1259] body #wkCabinPaneDeck#wkCabinPaneDeck #wkTxBody:has(> .wk-sht-p.on:is([data-shp="sell"],[data-shp="save"])) > :is(.wk-sht,.wk-pr-launch,.wk-sh-deal-bar,.wk-sh-free){display:none!important}
html[data-wk-mobile-shell1259] body #wkCabinPaneDeck#wkCabinPaneDeck .md-bottom[data-social1261="0"]{grid-template-columns:repeat(5,minmax(0,1fr))!important;gap:3px;padding-inline:5px!important}
html[data-wk-mobile-shell1259] body #wkCabinPaneDeck#wkCabinPaneDeck .md-bottom[data-social1261="0"] button{font-size:clamp(9px,2.65vw,12px)!important;overflow-wrap:anywhere;white-space:normal!important;padding:3px 1px!important;text-align:center}
html[data-wk-mobile-shell1259] body #wkCabinPaneDeck#wkCabinPaneDeck .md-bottom[data-social1261="0"] img{width:30px!important;height:30px!important}
html[data-wk-mobile-shell1259] body #wkCabinPaneDeck .wk-mdeck1238:has(.md-bottom[data-social1261="1"]) .md-quick{display:none!important}
html[data-wk-mobile-shell1259] #wkCabinPaneDeck#wkCabinPaneDeck:has(.md-bottom[data-social1261="0"]) .wk-me-bar{display:none!important}


html[data-wk-mobile-shell1259] body.wk-shell-auth1259 > .container{visibility:hidden!important;pointer-events:none!important}
html[data-wk-mobile-shell1259] body.wk-shell-auth1259 #wkShellAuth1259:not([hidden]){display:grid!important;place-items:center;position:fixed;inset:0;background:var(--c-bg,#142b40);color:var(--c-text,#fff);z-index:850;text-align:center;padding:20px}
}#wkShellAuth1259,#wkGameDeck1259,#wkGameDeck1259[hidden]{display:none}
`;d.head.append(guardStyle1259);
  const dock1259=d.createElement('nav');dock1259.id='wkGameDeck1259';dock1259.hidden=true;dock1259.setAttribute('aria-label','Разделы Колоды');
  dock1259.innerHTML=[['me','Коллекция','deck'],['shop','Магазин','shop'],['sell','Продажа','sell'],['craft','Переработка','recycle'],['save','Сбережения','save'],['people','Колоды','friends'],['ships','Корабли','voyages'],['feed','Лента','journal'],['trade','Обмен','deck'],['bases','Базы','progress']].filter(([key])=>!w.WKMobileLite1512?.active()||!['ships','bases'].includes(key)).map(([key,label,icon])=>`<button type="button" data-dock1259="${key}" aria-current="false">${icon==='save'?'<img src="assets/webp/currency/coin.webp?v=1184" alt="" draggable="false">':art(icon)}<span>${key==='craft'?'Перера&shy;ботка':key==='save'?'Сбере&shy;жения':key==='me'?'Кол&shy;лекция':label}</span><i class="dock-count1259" hidden></i></button>`).join('');shell1248.append(dock1259);
  const socialKeys1330=w.WKMobileLite1512?.active()?['people','feed','trade']:['people','ships','feed','trade','bases'];
  const deckKeys1331=['me','shop','sell','craft','save'];
  const deckLabels1331={me:'Коллекция',shop:'Магазин',sell:'Продажа',craft:'Переработка',save:'Сбережения'};
  const socialLabels1330={people:'Колоды участников',ships:'Корабли участников',feed:'Лента',trade:'Обмен',bases:'Базы участников'};
  dock1259.addEventListener('click',e=>{
    const b=e.target.closest('[data-dock1259]');if(!b||b.disabled||dock1259.hidden||!usable()||active||d.querySelector('dialog[open],#wkTxComp,#wkArOv,.wk-set-ov.open')||d.body.classList.contains('wk-pack-open'))return;
    const key=b.dataset.dock1259,bridge=w.__wkMobileDeckNav1259,token=++routeToken;try{
      if(['ships','bases'].includes(key)){if(!bridge?.openFleet?.(key))notice('Данные флота ещё загружаются.');}
      else if(bridge?.state()?.fleet){
        if(!socialKeys1330.includes(key)||typeof w.wkOpenDeckTab!=='function')return;
        bridge.closeFleet(false);w.__wkMobileDeckEntry1238?.('friends');w.wkOpenDeckTab();
        retry(token,()=>!!w.__wkMobileDeckNav1259?.open(key));
      }else bridge?.open(key);
    }catch(err){console.warn('mobile deck route',err);notice('Раздел ещё не готов.');}w.__wkRouteDeckCapture1415?.();scheduleShell1248();
  });
  function syncDock1259(show){
    const bridge=w.__wkMobileDeckNav1259;show=!!(show&&bridge&&typeof bridge.state==='function'&&typeof bridge.open==='function');
    d.body.classList.toggle('wk-dock-owned1259',show);dock1259.hidden=!show;if(!show)return;
    let state;try{state=bridge.state();}catch(e){state=null;}
    const social=!!state?.fleet||state?.group==='people';dock1259.dataset.social1261=social?'1':'0';dock1259.setAttribute('aria-label',social?'Разделы друзей':'Разделы Колоды');
    for(const b of dock1259.querySelectorAll('button')){const key=b.dataset.dock1259;b.hidden=social?!socialKeys1330.includes(key):!deckKeys1331.includes(key);const selected=String((social?(state?.fleet||state?.tab):state?.deckRoute)===key?'page':'false');if(b.getAttribute('aria-current')!==selected)b.setAttribute('aria-current',selected);b.disabled=!(state?.ready||state?.fleetReady);const badge=b.querySelector('i'),count=key==='trade'?Math.max(0,Number(state?.incoming)||0):0;badge.hidden=!count;text(badge,count?String(count):'');if(social&&socialLabels1330[key])b.setAttribute('aria-label',socialLabels1330[key]+(count?' · '+count:''));else if(!social&&deckLabels1331[key])b.setAttribute('aria-label',deckLabels1331[key]);}
  }
  const authHold1259=d.createElement('div');authHold1259.id='wkShellAuth1259';authHold1259.hidden=true;authHold1259.setAttribute('role','status');authHold1259.textContent='Подключение к аккаунту…';d.body.append(authHold1259);
  function restoreLegacy1259(el,saved){if(el.style.getPropertyValue('display')==='none'&&el.style.getPropertyPriority('display')==='important'){if(saved.value)el.style.setProperty('display',saved.value,saved.priority);else el.style.removeProperty('display');}}
  function ownLegacy1259(el){if(!el?.matches?.(legacySelector1259))return;const val=el.style.getPropertyValue('display'),priority=el.style.getPropertyPriority('display');if(!legacyDisplay1259.has(el)||val!=='none'||priority!=='important')legacyDisplay1259.set(el,{value:val,priority});if(val!=='none'||priority!=='important')el.style.setProperty('display','none','important');}
  function protectShell1259(){
    const enabled=media.matches;
    const changed=d.documentElement.hasAttribute('data-wk-mobile-shell1259')!==enabled;
    d.documentElement.toggleAttribute('data-wk-mobile-shell1259',enabled);
    if(changed)w.__wkMobileDeckVisibility1271?.ownership();
    if(!enabled){for(const [el,saved] of legacyDisplay1259)restoreLegacy1259(el,saved);legacyDisplay1259.clear();if(changed)w.dispatchEvent(new Event('wk-mobile-legacy-changed1273'));return;}
    for(const [el,saved] of legacyDisplay1259)if(!el.isConnected||!el.matches(legacySelector1259)){restoreLegacy1259(el,saved);legacyDisplay1259.delete(el);}
    d.querySelectorAll(legacySelector1259).forEach(ownLegacy1259);
    if(changed)w.dispatchEvent(new Event('wk-mobile-legacy-changed1273'));
  }
  // The scoped observer lifecycle is installed below, after the shell is constructed.
  function shellSync1248(){
    if(!shell1248)return;
    syncJournal1332();
    if(shellFrame1248){w.cancelAnimationFrame(shellFrame1248);shellFrame1248=0;}
    if(d.documentElement.hasAttribute('data-wk-mobile-shell1259')!==media.matches)protectShell1259();
    const on=usable(),page=on&&!active,body=d.body;
    const authHold=media.matches&&!on&&!loginOpen();body.classList.toggle('wk-shell-auth1259',authHold);authHold1259.hidden=!authHold;
    body.classList.toggle('wk-game-mobile1248',on);body.classList.toggle('wk-game-page1248',page);
    if(!on)closeAccount1248(true);
    const sec=activeSection1248(),key=sec?.id.replace(/Section$/,'')||'',group=sections1248.find(x=>x[0]===key),a=page&&article1248(sec),pane=$('wkCabinPaneDeck');
    // Visibility is calculated after clearing the previous loading veil (otherwise it would hide its own readiness check).
    const paneReady=!!(pane&&!pane.hidden&&pane.getClientRects().length&&w.getComputedStyle(pane).display!=='none'&&key==='favorites');
    const ship=page&&paneReady&&!!w.__wkShipOn?.(),deck=page&&paneReady&&!ship;
    body.classList.toggle('wk-game-articles1248',!!(page&&group));body.classList.toggle('wk-game-deck1248',!!deck);body.classList.toggle('wk-game-ship1248',!!ship);
    if(pending1248&&(pending1248.token!==routeToken||!page))pending1248=null;
    const expect=pending1248?.route;
    const waitDeck=expect==='deck'||expect==='pack'||expect==='friends',waitShip=['baseManage','baseStaff','baseProduction','baseExplore','baseMaterials','voyages','fleet','harborTasks','crew','duel','currentVoyages','harborLegacy'].includes(expect);
    const wantedCab={profile:'overview',achievements:'arcs',progressScale:'storyline',progressPeople:'overview',polls:'quiz'}[expect];
    const expectedArticle={articles:'characters',story:'story',fruits:'fruits',rewards:'rewards',useful:'useful'}[expect];
    const cabTarget=wantedCab==='overview'?[$('wkCabOverview'),$('wkProf')]:[wantedCab==='arcs'?$('cabinPaneArcStats'):wantedCab==='storyline'?$('cabinPaneStoryline'):wantedCab==='quiz'?$('wkCabinPaneQuiz'):null];
    // getClientRects is unaffected by the loading veil's visibility:hidden.
    const cabReady=key==='favorites'&&cabTarget.some(el=>el&&!el.hidden&&el.getClientRects().length&&w.getComputedStyle(el).display!=='none');
    if(expect==='progressPeople'&&cabReady){const strip=$('wkProf')?.querySelector('.pf-strip');if(strip)w.requestAnimationFrame(()=>{if(progressChild1249&&visible1248(strip))strip.scrollIntoView({block:'nearest'});});}
    if(expect==='progressScale'&&cabReady){const scale=$('cabinPaneStoryline')?.querySelector('[data-pgv=scale]');if(scale&&!scale.classList.contains('is-on'))scale.click();}
    const packReady1257=expect!=='pack'||!!packModal||!!pane?.querySelector('.wk-dk-gate')||session()?.role==='guest';
    if((waitDeck&&deck&&packReady1257)||(waitShip&&ship)||(wantedCab&&cabReady)||(expectedArticle&&key===expectedArticle)||(expect&&!waitDeck&&!waitShip&&!wantedCab&&!expectedArticle))pending1248=null;
    const perfReady1270=expect&&!pending1248;
    const loading=!!(page&&pending1248&&!progressPage1249&&(waitDeck||waitShip||wantedCab||expectedArticle));body.classList.toggle('wk-game-loading1248',loading);load1248.hidden=!loading;text(load1248,loading&&Date.now()>=pending1248.until?'Раздел не загрузился. Вернись назад и попробуй снова.':'Загрузка раздела…');
    const otherPack=!!(deck&&!progressPage1249&&!loading&&!packModal&&pane?.querySelector('#wkDkPack .wk-dk-stage:not(.idle)'));
    body.classList.toggle('wk-game-unpack1249',otherPack);
    w.__wkMobileDeckVisibility1271?.sync();
    reconcileShell1271();
    if(otherPack)body.style.setProperty('--wk-hub-pack-bg1239',root.style.getPropertyValue('--wk-hub-bg'));else if(!packModal)body.style.removeProperty('--wk-hub-pack-bg1239');
    const pack=body.classList.contains('wk-hub-pack1239')||otherPack;
    body.classList.toggle('wk-game-progress1249',page&&progressPage1249);
    progress1249.hidden=!page||!progressPage1249;if(!progress1249.hidden)loadProgress1249();else if(progressOwner1334)clearProgress1334();
    progressBack1249.hidden=true;
    const fleet1330=!!(ship&&pane?.querySelector('.wk-pano-fleet1324')&&w.__wkMobileDeckNav1259?.state()?.fleet);
    body.classList.toggle('wk-mobile-social-fleet1330',fleet1330);
    syncDock1259((deck||fleet1330)&&!pack&&!loading&&!progressPage1249&&!body.classList.contains('wk-pack-open'));
    syncCabMenu1249(page,key,deck,ship,pack,loading);syncJourney1334(page,key,deck,ship,pack,loading);
    syncQuick1434(page&&!pack&&!loading&&!body.classList.contains('wk-pack-open'));
    shell1248.hidden=!page||pack;articleNav1248.hidden=!page||!group||pack||loading||progressPage1249;
    if(!page)return;
    if(ship&&!fleet1330&&!pack&&!loading)keepShipSelection1254(pane);
    if(key==='favorites'&&!pack&&!loading&&visible1248($('wkCabinPaneQuiz')))syncQuiz1255($('wkCabinPaneQuiz'));
    const uk=/^uk/i.test(d.documentElement.lang||'')||body.classList.contains('lang-uk');
    for(const b of articleNav1248.querySelectorAll('button')){const r=sections1248.find(x=>x[0]===b.dataset.gameArticle);text(b,r[uk?2:1]);const v=r[0]===key?'page':'false';if(b.getAttribute('aria-current')!==v)b.setAttribute('aria-current',v);}
    const cabSelected=d.querySelector('#favoritesSection .cabin-subnav button[aria-selected=true]');const cabTitle=cabSelected?.querySelector('span:not(.cabin-subtab-icon):not(.cabin-subtab-count)')?.textContent?.trim()||d.querySelector('.ios-large h1')?.textContent?.trim();
    // Resolve the visible pane first: legacy aria-selected and ios-large can lag behind routing.
    const cabName1250=key==='favorites'&&([['cabinPaneArcStats','Достижения'],['wkCabinPaneQuiz','Опросы и экзамены'],['cabinPaneStoryline','Шкала прогресса'],['wkCabOverview','Профиль']].find(([id])=>visible1248($(id)))?.[1]);
    const deckState1331=deck?w.__wkMobileDeckNav1259?.state():null;
    const deckName1250=deck&&(deckState1331?.group==='people'?'Друзья':deckLabels1331[deckState1331?.deckRoute]||'Колода');
    const quizName1255=cabName1250==='Опросы и экзамены'?({play:'Опросы',exam:'Экзамены',stats:'Статистика'}[$('wkCabinPaneQuiz')?.querySelector('.wk-seg > button.active[data-view]')?.dataset.view]||'Опросы'):'';
    const workspace1382=ship?pane?.querySelector('[data-workspace1352]')?.dataset.workspace1352:null;
    const baseMode1395=ship?pane?.querySelector('[data-base-mode1395]')?.dataset.baseMode1395:null;
    const duelTab1381=workspace1382==='duels';
    const crewTab1380=workspace1382==='crew';
    const fleetTab1379=workspace1382==='fleet';
    const title=progressPage1249?'Прогресс':fleet1330?'Друзья':loading?(api.routes[expect]?.title||(waitShip?'Верфь':waitDeck?'Колода':wantedCab==='storyline'?'Шкала прогресса':'Загрузка')):group?(a?(a.querySelector('h1')?.textContent?.trim()||group[uk?2:1]):'Статьи'):ship?(pane?.querySelector('.wk-shp-bsr > button[aria-pressed="true"]')?.textContent?.trim()||pane?.querySelector('.wk-shp-stabs button.on')?.getAttribute('data-ship-label1254')||pane?.querySelector('.wk-shp-stabs button.on')?.textContent?.trim()||pane?.querySelector('.wk-shp-secs button.on')?.getAttribute('data-ship-label1254')||pane?.querySelector('.wk-shp-secs button.on')?.textContent?.trim()||'Верфь'):deck?(deckName1250||'Колода'):quizName1255||cabName1250||cabTitle||'Профиль';
    text(shell1248.querySelector('.game-title1248 b'),workspace1382==='bases'?(api.routes[baseMode1395]?.title||'Базы'):duelTab1381?'Дуэли':crewTab1380?'Экипаж':fleetTab1379?'Флот · '+title:workspace1382==='tasks'?'Доска заданий':workspace1382==='voyages'?'Плавания · '+title:workspace1382==='visitors'?'Флоты участников':title);const im=shell1248.querySelector('.game-title1248 img'),path=api.iconPath(progressPage1249||cabName1250==='Шкала прогресса'?'progress':cabName1250==='Профиль'?'profile':group?'articles':fleet1330?'friends':workspace1382==='bases'||loading&&['baseManage','baseStaff','baseProduction','baseExplore'].includes(expect)?(baseMode1395||(['baseProduction','baseExplore'].includes(expect)?expect:'baseManage')):duelTab1381||loading&&expect==='duel'?'duel':crewTab1380||loading&&expect==='crew'?'crew':fleetTab1379||loading&&expect==='fleet'?'fleet':workspace1382==='tasks'||loading&&expect==='harborTasks'?'harborTasks':workspace1382==='voyages'||loading&&expect==='voyages'?'voyages':workspace1382==='visitors'?'friends':ship||waitShip&&loading?'harbor':deck||waitDeck&&loading?(deckName1250==='Магазин'?'shop':deckName1250==='Продажа'?'sell':deckName1250==='Переработка'?'recycle':deckName1250==='Друзья'?'friends':'deck'):expect==='achievements'||cabName1250==='Достижения'||cabTitle==='Достижения'?'achievements':expect==='polls'||/опрос/i.test(cabName1250||cabTitle||'')?'polls':'journal');const iconPath1331=deckName1250==='Сбережения'?'assets/webp/currency/coin.webp?v=1184':path;if(im.getAttribute('src')!==iconPath1331)im.setAttribute('src',iconPath1331);
    const fb=favTarget1248(a),fav=shell1248.querySelector('.game-fav1248'),isFav=!!(fb&&(/★|в избранном|убрать/i.test(fb.textContent)||fb.classList.contains('active')||fb.classList.contains('is-favorite')));fav.hidden=!fb||progressPage1249;fav.setAttribute('aria-pressed',String(isFav));fav.setAttribute('aria-label',isFav?'Убрать из избранного':'В избранное');text(fav,isFav?'★':'☆');shell1248.querySelector('.game-article-back1248').hidden=!a||progressPage1249;
    // Do not overwrite or duplicate the existing back handler; keep the return destination.
    const label=backLabel1464();if(back.textContent!=='← '+label)back.textContent='← '+label;back.setAttribute('aria-label','Вернуться: '+label);
    back.hidden=false;
    if(perfReady1270)w.__wkPerf1270?.ready?.(expect);
  }
  var shellFrame1248=0, shellTimer1271=0;
  function scheduleShell1248(){if(shellFrame1248||d.hidden||!media.matches)return;shellFrame1248=w.requestAnimationFrame(()=>{shellFrame1248=0;shellSync1248();});}
  // The existing 1-second update() is the stable-screen fallback. Keep the
  // 250ms poll only for in-flight routes and non-hub pack animations.
  function reconcileShell1271(){
    const needed=media.matches&&!d.hidden&&!!((pending1248&&Date.now()<pending1248.until)||d.body.classList.contains('wk-game-unpack1249'));
    if(!needed&&shellTimer1271){w.clearInterval(shellTimer1271);shellTimer1271=0;}
    if(needed&&!shellTimer1271)shellTimer1271=w.setInterval(()=>{reconcileShell1271();if(shellTimer1271)scheduleShell1248();},250);
  }
  // v1272: one structural subscription, plus direct attribute targets.
  // No subtree-wide class/style subscription: card flips, SVG weather and editor
  // typing must not enqueue mobile-shell attribute records.
  const routeSelector1272='body > .container,body > .container > .section,body > .container > .section > .article,#wkCabinPaneDeck,.cabin-new-shell,.ios-large h1,#wkDkPack,#wkDkPack .wk-dk-stage,#wkLogin,#wkCabOverview,#wkProf,#cabinPaneArcStats,#cabinPaneStoryline,#wkCabinPaneQuiz,.cabin-subnav button,.md-bottom button,.md-quick button,.wk-seg > button[data-view],.wk-shp-bsr > button,.wk-shp-stabs button,.wk-shp-secs button,.article-topbar .favorite-button,.article-topbar [id$="ArticleFavorite"] button';
  const discoverySelector1272=legacySelector1259+','+routeSelector1272;
  const ownChrome1272='#wkHub1236,#wkGameTop1248,#wkGameDeck1259,#wkGameArticles1248,#wkGameLoading1248,#wkGameProgress1249,#wkGameJourney1334,#wkGameCabMenu1249,#wkShellAuth1259,#wkGameBackdrop1263';
  let observed1272=new Set(), observing1272=false, nextDiscovery1272=0;
  function isOwn1272(el){return !!el?.closest?.(ownChrome1272);}
  function bindAttributes1272(){
    const next=new Set([d.documentElement,d.body,...d.querySelectorAll(discoverySelector1272)]);
    if(next.size===observed1272.size&&[...next].every(el=>observed1272.has(el)))return false;
    // Preserve pending deliveries before dropping obsolete registrations.
    const pending=attrObserver1272.takeRecords();
    if(pending.length)handleAttributes1272(pending,false);
    attrObserver1272.disconnect();observed1272=next;
    for(const el of next){
      const filter=el===d.documentElement?['class','lang','data-wk-mobile-shell1259']:el===d.body?['class','data-active-tab']:['class','style','hidden','id','aria-selected','aria-current','aria-pressed','data-social1261'];
      attrObserver1272.observe(el,{attributes:true,attributeOldValue:true,attributeFilter:filter});
    }
    return true;
  }
  function refreshShellTargets1272(){
    if(!observing1272)return;
    protectShell1259();bindAttributes1272();nextDiscovery1272=Date.now()+2000;
  }
  function handleAttributes1272(records,allowRebind=true){
    if(!observing1272)return;
    let dirty=false,topology=false;
    for(const m of records){
      const el=m.target,key=m.attributeName;
      if(!el.isConnected||m.oldValue===el.getAttribute(key))continue;
      if(el===d.documentElement&&key==='data-wk-mobile-shell1259'){
        if(!el.hasAttribute(key)){protectShell1259();dirty=true;}
        continue;
      }
      if(legacyDisplay1259.has(el)||el.matches?.(legacySelector1259)){
        if(el.matches(legacySelector1259))ownLegacy1259(el);
        else{restoreLegacy1259(el,legacyDisplay1259.get(el));legacyDisplay1259.delete(el);topology=true;}
        // Our own forced display write has no effect on route readiness.
        if(key==='style'&&el.style.getPropertyValue('display')==='none'&&el.style.getPropertyPriority('display')==='important')continue;
      }
      if(key==='id')topology=true;
      dirty=true;
    }
    if(topology&&allowRebind)refreshShellTargets1272();
    if(dirty)scheduleShell1248();
  }
  const attrObserver1272=new MutationObserver(records=>handleAttributes1272(records));
  function structuralTopology1272(m){
    // Removal of a registered descendant must also drop its strong references.
    for(const n of m.removedNodes){
      if(n.nodeType!==1)continue;
      if(observed1272.has(n))return true;
      if(n.childElementCount)for(const t of observed1272)if(n.contains(t))return true;
    }
    for(const n of m.addedNodes){
      if(n.nodeType!==1||isOwn1272(n))continue;
      if(n.matches?.(discoverySelector1272)||(n.childElementCount&&n.querySelector?.(discoverySelector1272)))return true;
    }
    return false;
  }
  const structureObserver1272=new MutationObserver(records=>{
    if(!observing1272)return;
    let dirty=false,topology=false;
    for(const m of records){
      if(isOwn1272(m.target))continue;
      if(structuralTopology1272(m)){topology=true;break;}
      if(observed1272.has(m.target)&&m.target!==d.body&&m.target!==d.documentElement)dirty=true;
    }
    // Restore ownership before paint, even if legacy nav was just replaced.
    if(topology)refreshShellTargets1272();
    if(topology||dirty)scheduleShell1248();
  });
  function reconcileObservers1272(){
    const needed=media.matches&&!d.hidden;
    if(needed===observing1272)return;
    observing1272=needed;
    if(needed){
      refreshShellTargets1272();structureObserver1272.observe(d.body,{childList:true,subtree:true});scheduleShell1248();
    }else{
      attrObserver1272.disconnect();structureObserver1272.disconnect();observed1272.clear();
      if(!media.matches)protectShell1259();
    }
  }
  function discoveryFallback1272(){
    // Reuse v1271's one-second update; no new timer. Covers in-place class/id
    // changes on nodes which were not previously part of the navigation.
    if(observing1272&&Date.now()>=nextDiscovery1272)refreshShellTargets1272();
  }
  if(media.matches&&!d.hidden)reconcileObservers1272();else protectShell1259();
  media.addEventListener('change',reconcileObservers1272);
  d.addEventListener('visibilitychange',reconcileObservers1272);
  d.addEventListener('click',scheduleShell1248,true);w.addEventListener('resize',scheduleShell1248);w.addEventListener('popstate',scheduleShell1248);w.addEventListener('wk-deck-changed',scheduleShell1248);w.__wkMobileShellSchedule1271=scheduleShell1248;

  const glass1263=d.createElement('style');glass1263.id='wk-game-glass-css1263';glass1263.textContent=`
/* v1263: shared mobile background and theme-aware glass, never apply on desktop or during card animations. */
#wkGameBackdrop1263{display:none;pointer-events:none}
@media(max-width:760px){
#wkHub1236 .hub-bottom{position:relative}
#wkHub1236:is([data-scene="harbor"],[data-scene="bases"]) .hub-bottom{position:sticky;bottom:0;z-index:5;background:#142433f5;border-radius:14px;padding:4px 0;}
#wkHub1236 .hub-version1263{position:absolute;right:0;bottom:0;font:600 11px/1.2 system-ui,sans-serif;color:#f1f5f9;letter-spacing:.015em;font-variant-numeric:tabular-nums;text-shadow:0 1px 3px #000,0 0 3px #000;pointer-events:none}
#wkHub1236[data-scene=harbor] .hub-version1263,#wkHub1236 .hub-version1263[hidden]{display:none!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249){
  --game-glass1263:color-mix(in srgb,var(--c-surface,var(--panel,#20354a)) 98%,transparent);
  --game-glass-control1263:var(--c-surface-2,var(--c-surface,#20354a));
  --game-glass-bar1263:var(--c-surface,var(--panel,#20354a));
  isolation:isolate;background:transparent!important;
}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249)>#wkGameBackdrop1263{display:block!important;position:fixed!important;inset:0!important;z-index:-1!important;pointer-events:none!important;background-repeat:no-repeat!important;background-color:#142b40!important;overflow:hidden!important}
#wkGameBackdrop1263::after{content:'';position:absolute;inset:0;background:linear-gradient(180deg,#08152259,#08152224 30%,#08152240 100%);pointer-events:none}
/* Remove only layout wrappers' solid backgrounds. Never clear artwork containers or overlays. */
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249) >.container,
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249) >.container>.section,
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249) >.container>.section>.character-list,
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249) #favoritesSection#favoritesSection :is(.cabin-new-shell,.cabin-new-content,.cabin-new-panel,.cabin-pane,.wk-cabin-pane,#wkCabinPaneDeck,#wkCabinPaneQuiz,#cabinPaneArcStats,#cabinPaneStoryline,#wkProf,#wkCabOverview),
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249) #wkCabinPaneDeck#wkCabinPaneDeck :is(.wk-fd,.wk-tx-top,.wk-dk-grid,.wk-shp,.wk-shp-fleet,.wk-shp-segs){background:transparent!important;box-shadow:none!important}
/* Navigation needs a little more contrast than the content. One blur on each bar, not a filter per tile. */
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249) :is(#wkGameTop1248#wkGameTop1248,#wkGameArticles1248#wkGameArticles1248,#wkGameDeck1259#wkGameDeck1259){background:var(--game-glass-bar1263)!important;-webkit-backdrop-filter:none;backdrop-filter:none;border-color:color-mix(in srgb,var(--c-accent,#dcb86f) 35%,var(--c-line,#607187))!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249) #wkGameTop1248#wkGameTop1248 button{background:var(--game-glass-control1263)!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249) :is(#wkGameArticles1248,#wkGameDeck1259) button[aria-current=page]{background:color-mix(in srgb,var(--c-accent,#dcb86f) 18%,var(--game-glass1263))!important}
/* Existing mobile panels, plus article lists, social feeds and progress. */
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249) >.container>.section :is(.section-search-row,.section-filters-panel,.wk-stats,.wk-chips,.pagination,.wk-showcase,.character-grid-card,.fruit-grid-card,.character-item:not(.reward-ranked-item):not(.story-saga-item)),
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249) >.container>.section>.article,
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249) >.container>.section>.article :is(.description-section,.wk-arc-item,.article-section,.article-info,.character-info),
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249) #wkCabinPaneDeck#wkCabinPaneDeck :is(.wk-fd-it,.wk-tx-card,.wk-tx-rc,.wk-dk-filters,.wk-dfilter1172,.wk-dk-empty,.wk-shp-pt,.wk-shp-it,.wk-shp-fl,.wk-shp-intro),
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249) #favoritesSection#favoritesSection :is(.wk-tl-stats,.wk-tl-chart,.wk-tl-arc,.wk-tl-tools,.pf-sc,.achievement-card,.wk-qz-card,.wk-ex-r,.wk-ex-st,.wk-qz-tile),
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249) :is(#wkGameProgress1249 .gp-card,#wkGameCabMenu1249,#wkGameProgressBack1249){background:var(--game-glass1263)!important;border-color:color-mix(in srgb,var(--c-accent,#dcb86f) 24%,var(--c-line,#607187))!important;box-shadow:0 3px 12px #0002!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249) #wkGameProgress1249 :is(input,button){background:var(--game-glass-control1263)!important}
/* v1268: no duplicate free pack on the collection screen; never hide a sealed or revealed pack. */
html:root:root body.wk-game-mobile1248.wk-game-page1248.wk-game-deck1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-pack-entry1268) #wkCabinPaneDeck#wkCabinPaneDeck > #wkDkPack:has(>.wk-dk-stage.idle),
html:root:root body.wk-game-mobile1248.wk-game-page1248.wk-game-deck1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-pack-entry1268) #wkCabinPaneDeck#wkCabinPaneDeck > #wkDkAutoLog{display:none!important}
/* Keep all three toolbar controls in one row even at 320px. The admin popover spans the toolbar. */
html:root:root body.wk-game-mobile1248.wk-game-page1248.wk-game-deck1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249) #wkCabinPaneDeck#wkCabinPaneDeck > .wk-pane-head > .wk-dk-hbtn:has(>details.wk-dk-admin){display:grid!important;grid-template-columns:minmax(0,1.55fr) minmax(0,1fr) minmax(0,1fr);align-items:start!important;width:100%;position:relative;gap:5px!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248.wk-game-deck1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249) #wkCabinPaneDeck#wkCabinPaneDeck > .wk-pane-head > .wk-dk-hbtn > details.wk-dk-admin{display:block!important;position:static!important;min-width:0;width:100%;flex:none!important;margin:0!important;padding:0!important;border:0!important;background:none!important;box-shadow:none!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248.wk-game-deck1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249) #wkCabinPaneDeck#wkCabinPaneDeck > .wk-pane-head > .wk-dk-hbtn:has(>details.wk-dk-admin) > button,
html:root:root body.wk-game-mobile1248.wk-game-page1248.wk-game-deck1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249) #wkCabinPaneDeck#wkCabinPaneDeck > .wk-pane-head > .wk-dk-hbtn > details.wk-dk-admin > summary{display:flex!important;align-items:center!important;justify-content:center!important;box-sizing:border-box!important;height:48px!important;min-height:48px!important;width:100%!important;min-width:0!important;margin:0!important;padding:4px!important;font:700 12px/1.18 system-ui,sans-serif!important;text-align:center!important;white-space:normal!important;overflow-wrap:anywhere!important;list-style:none!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248.wk-game-deck1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249) #wkCabinPaneDeck#wkCabinPaneDeck > .wk-pane-head > .wk-dk-hbtn > details.wk-dk-admin > summary::-webkit-details-marker{display:none}
html:root:root body.wk-game-mobile1248.wk-game-page1248.wk-game-deck1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249) #wkCabinPaneDeck#wkCabinPaneDeck > .wk-pane-head > .wk-dk-hbtn > details.wk-dk-admin > summary::after{content:'▾';margin-left:3px;flex:none;font-size:10px}
html:root:root body.wk-game-mobile1248.wk-game-page1248.wk-game-deck1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249) #wkCabinPaneDeck#wkCabinPaneDeck > .wk-pane-head > .wk-dk-hbtn > details.wk-dk-admin > .wk-dk-admpop{position:absolute!important;top:calc(100% + 6px)!important;left:0!important;right:0!important;width:100%!important;box-sizing:border-box!important;margin:0!important;z-index:60!important;background:var(--c-surface,#20354a)!important;color:var(--c-text,#fff)!important;max-height:65vh;overflow:auto}
html:root:root body.wk-game-mobile1248.wk-game-page1248.wk-game-deck1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249) #wkCabinPaneDeck#wkCabinPaneDeck > .wk-pane-head > .wk-dk-hbtn > details.wk-dk-admin:not([open]) > .wk-dk-admpop{display:none!important}
/* Preserve visible status tints, rarity colors, images, and all hit targets. */
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249) #wkCabinPaneDeck#wkCabinPaneDeck .wk-fd-it.new{border-color:var(--c-accent,#dcb86f)!important}
}

/* v1269: readable explanatory copy, lightweight standalone headings. */
@media(max-width:760px){
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #wkCabinPaneDeck#wkCabinPaneDeck .wk-tx-top:has(>p):not(:where(.wk-fd-it,.wk-tx-card,.wk-tx-rc,.wk-dk-panel,.wk-dk-modal,.wk-tx-box,.wk-dk-stage,.wk-sh-pk,.wk-sh-it,.wk-sh-sr,.wk-shp-it,.wk-shp-pt,.wk-shp-intro,.wk-shp-vy-s,.wk-shp-job,.wk-shp-ach,.wk-al-cover,.wk-al-grid,.wk-sc,.achievement-card,.wk-qz-card,.wk-ex-fin,.wk-ex-r,.wk-ex-lkd,.wk-qz-tile,.wk-qz-chart,.wk-qt1227,.wk-qz-cat,.pf-sc,.gp-card,.wk-tl-arc,.wk-tl-stats,.wk-tl-chart,.wk-tl-tools,.article,.character-grid-card,.fruit-grid-card,.character-item,.section-filters-panel,.section-search-row,.wk-stats,.wiki-editor-overlay,button,a) *),
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz#wkCabinPaneQuiz >.wk-pane-head > div:first-child > p:not(:where(.wk-fd-it,.wk-tx-card,.wk-tx-rc,.wk-dk-panel,.wk-dk-modal,.wk-tx-box,.wk-dk-stage,.wk-sh-pk,.wk-sh-it,.wk-sh-sr,.wk-shp-it,.wk-shp-pt,.wk-shp-intro,.wk-shp-vy-s,.wk-shp-job,.wk-shp-ach,.wk-al-cover,.wk-al-grid,.wk-sc,.achievement-card,.wk-qz-card,.wk-ex-fin,.wk-ex-r,.wk-ex-lkd,.wk-qz-tile,.wk-qz-chart,.wk-qt1227,.wk-qz-cat,.pf-sc,.gp-card,.wk-tl-arc,.wk-tl-stats,.wk-tl-chart,.wk-tl-tools,.article,.character-grid-card,.fruit-grid-card,.character-item,.section-filters-panel,.section-search-row,.wk-stats,.wiki-editor-overlay,button,a) *),
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection :is(.achievement-header,.cabin-panel-head) p:not(:where(.wk-fd-it,.wk-tx-card,.wk-tx-rc,.wk-dk-panel,.wk-dk-modal,.wk-tx-box,.wk-dk-stage,.wk-sh-pk,.wk-sh-it,.wk-sh-sr,.wk-shp-it,.wk-shp-pt,.wk-shp-intro,.wk-shp-vy-s,.wk-shp-job,.wk-shp-ach,.wk-al-cover,.wk-al-grid,.wk-sc,.achievement-card,.wk-qz-card,.wk-ex-fin,.wk-ex-r,.wk-ex-lkd,.wk-qz-tile,.wk-qz-chart,.wk-qt1227,.wk-qz-cat,.pf-sc,.gp-card,.wk-tl-arc,.wk-tl-stats,.wk-tl-chart,.wk-tl-tools,.article,.character-grid-card,.fruit-grid-card,.character-item,.section-filters-panel,.section-search-row,.wk-stats,.wiki-editor-overlay,button,a) *),
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection :is(.achievement-kicker,.cabin-panel-kicker,.achievement-preview-notice,.wk-chart-note,.wk-ov-stats-note,.cabin-search-tip,.wk-prog-note):not(:where(.wk-fd-it,.wk-tx-card,.wk-tx-rc,.wk-dk-panel,.wk-dk-modal,.wk-tx-box,.wk-dk-stage,.wk-sh-pk,.wk-sh-it,.wk-sh-sr,.wk-shp-it,.wk-shp-pt,.wk-shp-intro,.wk-shp-vy-s,.wk-shp-job,.wk-shp-ach,.wk-al-cover,.wk-al-grid,.wk-sc,.achievement-card,.wk-qz-card,.wk-ex-fin,.wk-ex-r,.wk-ex-lkd,.wk-qz-tile,.wk-qz-chart,.wk-qt1227,.wk-qz-cat,.pf-sc,.gp-card,.wk-tl-arc,.wk-tl-stats,.wk-tl-chart,.wk-tl-tools,.article,.character-grid-card,.fruit-grid-card,.character-item,.section-filters-panel,.section-search-row,.wk-stats,.wiki-editor-overlay,button,a) *),
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz#wkCabinPaneQuiz :is(.wk-ex-hint,.wk-ex-err,.wk-qz-stats > .wk-qz-table):not(:where(.wk-fd-it,.wk-tx-card,.wk-tx-rc,.wk-dk-panel,.wk-dk-modal,.wk-tx-box,.wk-dk-stage,.wk-sh-pk,.wk-sh-it,.wk-sh-sr,.wk-shp-it,.wk-shp-pt,.wk-shp-intro,.wk-shp-vy-s,.wk-shp-job,.wk-shp-ach,.wk-al-cover,.wk-al-grid,.wk-sc,.achievement-card,.wk-qz-card,.wk-ex-fin,.wk-ex-r,.wk-ex-lkd,.wk-qz-tile,.wk-qz-chart,.wk-qt1227,.wk-qz-cat,.pf-sc,.gp-card,.wk-tl-arc,.wk-tl-stats,.wk-tl-chart,.wk-tl-tools,.article,.character-grid-card,.fruit-grid-card,.character-item,.section-filters-panel,.section-search-row,.wk-stats,.wiki-editor-overlay,button,a) *),
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #wkCabinPaneDeck#wkCabinPaneDeck :is(.wk-dk-fnote,.wk-dk-pginfo,.wk-sh-hint,.wk-tx-intro,.wk-tx-note,.wk-tx-msg,.wk-bl-note,.wk-db-sub,.wk-sh-note,.wk-mk-hint,.wk-shp-hint,.wk-shp-warn,.wk-shp-dempty,.wk-shp-awh,.wk-pe-sub,.wk-pe-hint,.wk-pe-msg,.wk-dk-gate,.wk-prefs-note1192,.nj-empty1187):not(:where(.wk-fd-it,.wk-tx-card,.wk-tx-rc,.wk-dk-panel,.wk-dk-modal,.wk-tx-box,.wk-dk-stage,.wk-sh-pk,.wk-sh-it,.wk-sh-sr,.wk-shp-it,.wk-shp-pt,.wk-shp-intro,.wk-shp-vy-s,.wk-shp-job,.wk-shp-ach,.wk-al-cover,.wk-al-grid,.wk-sc,.achievement-card,.wk-qz-card,.wk-ex-fin,.wk-ex-r,.wk-ex-lkd,.wk-qz-tile,.wk-qz-chart,.wk-qt1227,.wk-qz-cat,.pf-sc,.gp-card,.wk-tl-arc,.wk-tl-stats,.wk-tl-chart,.wk-tl-tools,.article,.character-grid-card,.fruit-grid-card,.character-item,.section-filters-panel,.section-search-row,.wk-stats,.wiki-editor-overlay,button,a) *),
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) >.container>.section > :is(p,.favorite-empty,.recent-empty,.character-grid-status-empty,.fruit-grid-type-empty,.pagination-info):not(:where(.wk-fd-it,.wk-tx-card,.wk-tx-rc,.wk-dk-panel,.wk-dk-modal,.wk-tx-box,.wk-dk-stage,.wk-sh-pk,.wk-sh-it,.wk-sh-sr,.wk-shp-it,.wk-shp-pt,.wk-shp-intro,.wk-shp-vy-s,.wk-shp-job,.wk-shp-ach,.wk-al-cover,.wk-al-grid,.wk-sc,.achievement-card,.wk-qz-card,.wk-ex-fin,.wk-ex-r,.wk-ex-lkd,.wk-qz-tile,.wk-qz-chart,.wk-qt1227,.wk-qz-cat,.pf-sc,.gp-card,.wk-tl-arc,.wk-tl-stats,.wk-tl-chart,.wk-tl-tools,.article,.character-grid-card,.fruit-grid-card,.character-item,.section-filters-panel,.section-search-row,.wk-stats,.wiki-editor-overlay,button,a) *),
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection :is(.cabin-tab-panel,.wk-cabin-pane,.cabin-storyline-mount,.cabin-progress-mount)>p:not(:where(.wk-fd-it,.wk-tx-card,.wk-tx-rc,.wk-dk-panel,.wk-dk-modal,.wk-tx-box,.wk-dk-stage,.wk-sh-pk,.wk-sh-it,.wk-sh-sr,.wk-shp-it,.wk-shp-pt,.wk-shp-intro,.wk-shp-vy-s,.wk-shp-job,.wk-shp-ach,.wk-al-cover,.wk-al-grid,.wk-sc,.achievement-card,.wk-qz-card,.wk-ex-fin,.wk-ex-r,.wk-ex-lkd,.wk-qz-tile,.wk-qz-chart,.wk-qt1227,.wk-qz-cat,.pf-sc,.gp-card,.wk-tl-arc,.wk-tl-stats,.wk-tl-chart,.wk-tl-tools,.article,.character-grid-card,.fruit-grid-card,.character-item,.section-filters-panel,.section-search-row,.wk-stats,.wiki-editor-overlay,button,a) *),
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #wkCabinPaneDeck#wkCabinPaneDeck :is(#wkTxBody,#wkDkFriend,#wkDkColl,.wk-shp,.wk-shp-sp,.wk-shp-gv)>p:not(:where(.wk-fd-it,.wk-tx-card,.wk-tx-rc,.wk-dk-panel,.wk-dk-modal,.wk-tx-box,.wk-dk-stage,.wk-sh-pk,.wk-sh-it,.wk-sh-sr,.wk-shp-it,.wk-shp-pt,.wk-shp-intro,.wk-shp-vy-s,.wk-shp-job,.wk-shp-ach,.wk-al-cover,.wk-al-grid,.wk-sc,.achievement-card,.wk-qz-card,.wk-ex-fin,.wk-ex-r,.wk-ex-lkd,.wk-qz-tile,.wk-qz-chart,.wk-qt1227,.wk-qz-cat,.pf-sc,.gp-card,.wk-tl-arc,.wk-tl-stats,.wk-tl-chart,.wk-tl-tools,.article,.character-grid-card,.fruit-grid-card,.character-item,.section-filters-panel,.section-search-row,.wk-stats,.wiki-editor-overlay,button,a) *){
 background:var(--game-glass1263)!important;color:var(--game-text1250)!important;
 border:1px solid var(--game-line1250)!important;border-radius:12px!important;
 padding:9px 11px!important;box-sizing:border-box;min-width:0;max-width:100%;
 line-height:1.45!important;opacity:1!important;overflow-wrap:anywhere;
 text-shadow:none!important;-webkit-text-stroke:0!important;
}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #wkCabinPaneDeck#wkCabinPaneDeck .wk-tx-top:has(>p){flex-wrap:wrap!important;gap:8px!important;margin:0 0 8px!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #wkCabinPaneDeck#wkCabinPaneDeck .wk-tx-top>p{color:var(--game-text1250)!important;opacity:1!important;margin:0!important;flex:1 1 180px;min-width:0;line-height:1.45!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz#wkCabinPaneQuiz .wk-ex-err{color:var(--game-text1250)!important;border-color:#e16b5a!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection :is(.achievement-header,.cabin-panel-head,.wk-pane-head) :is(h2,h3):not(:where(.wk-fd-it,.wk-tx-card,.wk-tx-rc,.wk-dk-panel,.wk-dk-modal,.wk-tx-box,.wk-dk-stage,.wk-sh-pk,.wk-sh-it,.wk-sh-sr,.wk-shp-it,.wk-shp-pt,.wk-shp-intro,.wk-shp-vy-s,.wk-shp-job,.wk-shp-ach,.wk-al-cover,.wk-al-grid,.wk-sc,.achievement-card,.wk-qz-card,.wk-ex-fin,.wk-ex-r,.wk-ex-lkd,.wk-qz-tile,.wk-qz-chart,.wk-qt1227,.wk-qz-cat,.pf-sc,.gp-card,.wk-tl-arc,.wk-tl-stats,.wk-tl-chart,.wk-tl-tools,.article,.character-grid-card,.fruit-grid-card,.character-item,.section-filters-panel,.section-search-row,.wk-stats,.wiki-editor-overlay,button,a) *),
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection :is(.cabin-tab-panel,.wk-cabin-pane)>:is(h2,h3,h4):not(:where(.wk-fd-it,.wk-tx-card,.wk-tx-rc,.wk-dk-panel,.wk-dk-modal,.wk-tx-box,.wk-dk-stage,.wk-sh-pk,.wk-sh-it,.wk-sh-sr,.wk-shp-it,.wk-shp-pt,.wk-shp-intro,.wk-shp-vy-s,.wk-shp-job,.wk-shp-ach,.wk-al-cover,.wk-al-grid,.wk-sc,.achievement-card,.wk-qz-card,.wk-ex-fin,.wk-ex-r,.wk-ex-lkd,.wk-qz-tile,.wk-qz-chart,.wk-qt1227,.wk-qz-cat,.pf-sc,.gp-card,.wk-tl-arc,.wk-tl-stats,.wk-tl-chart,.wk-tl-tools,.article,.character-grid-card,.fruit-grid-card,.character-item,.section-filters-panel,.section-search-row,.wk-stats,.wiki-editor-overlay,button,a) *),
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz#wkCabinPaneQuiz .wk-qz-stats>h3:not(:where(.wk-fd-it,.wk-tx-card,.wk-tx-rc,.wk-dk-panel,.wk-dk-modal,.wk-tx-box,.wk-dk-stage,.wk-sh-pk,.wk-sh-it,.wk-sh-sr,.wk-shp-it,.wk-shp-pt,.wk-shp-intro,.wk-shp-vy-s,.wk-shp-job,.wk-shp-ach,.wk-al-cover,.wk-al-grid,.wk-sc,.achievement-card,.wk-qz-card,.wk-ex-fin,.wk-ex-r,.wk-ex-lkd,.wk-qz-tile,.wk-qz-chart,.wk-qt1227,.wk-qz-cat,.pf-sc,.gp-card,.wk-tl-arc,.wk-tl-stats,.wk-tl-chart,.wk-tl-tools,.article,.character-grid-card,.fruit-grid-card,.character-item,.section-filters-panel,.section-search-row,.wk-stats,.wiki-editor-overlay,button,a) *),
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #wkCabinPaneDeck#wkCabinPaneDeck :is(.wk-dk-h,.wk-shp-h4,.wk-tx-body>h3,.wk-shp>h3):not(:where(.wk-fd-it,.wk-tx-card,.wk-tx-rc,.wk-dk-panel,.wk-dk-modal,.wk-tx-box,.wk-dk-stage,.wk-sh-pk,.wk-sh-it,.wk-sh-sr,.wk-shp-it,.wk-shp-pt,.wk-shp-intro,.wk-shp-vy-s,.wk-shp-job,.wk-shp-ach,.wk-al-cover,.wk-al-grid,.wk-sc,.achievement-card,.wk-qz-card,.wk-ex-fin,.wk-ex-r,.wk-ex-lkd,.wk-qz-tile,.wk-qz-chart,.wk-qt1227,.wk-qz-cat,.pf-sc,.gp-card,.wk-tl-arc,.wk-tl-stats,.wk-tl-chart,.wk-tl-tools,.article,.character-grid-card,.fruit-grid-card,.character-item,.section-filters-panel,.section-search-row,.wk-stats,.wiki-editor-overlay,button,a) *),
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) >.container>.section > :is(h1,h2,h3):not(:where(.wk-fd-it,.wk-tx-card,.wk-tx-rc,.wk-dk-panel,.wk-dk-modal,.wk-tx-box,.wk-dk-stage,.wk-sh-pk,.wk-sh-it,.wk-sh-sr,.wk-shp-it,.wk-shp-pt,.wk-shp-intro,.wk-shp-vy-s,.wk-shp-job,.wk-shp-ach,.wk-al-cover,.wk-al-grid,.wk-sc,.achievement-card,.wk-qz-card,.wk-ex-fin,.wk-ex-r,.wk-ex-lkd,.wk-qz-tile,.wk-qz-chart,.wk-qt1227,.wk-qz-cat,.pf-sc,.gp-card,.wk-tl-arc,.wk-tl-stats,.wk-tl-chart,.wk-tl-tools,.article,.character-grid-card,.fruit-grid-card,.character-item,.section-filters-panel,.section-search-row,.wk-stats,.wiki-editor-overlay,button,a) *),
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) >.container>.section > .character-list > :is(h2,h3):not(:where(.wk-fd-it,.wk-tx-card,.wk-tx-rc,.wk-dk-panel,.wk-dk-modal,.wk-tx-box,.wk-dk-stage,.wk-sh-pk,.wk-sh-it,.wk-sh-sr,.wk-shp-it,.wk-shp-pt,.wk-shp-intro,.wk-shp-vy-s,.wk-shp-job,.wk-shp-ach,.wk-al-cover,.wk-al-grid,.wk-sc,.achievement-card,.wk-qz-card,.wk-ex-fin,.wk-ex-r,.wk-ex-lkd,.wk-qz-tile,.wk-qz-chart,.wk-qt1227,.wk-qz-cat,.pf-sc,.gp-card,.wk-tl-arc,.wk-tl-stats,.wk-tl-chart,.wk-tl-tools,.article,.character-grid-card,.fruit-grid-card,.character-item,.section-filters-panel,.section-search-row,.wk-stats,.wiki-editor-overlay,button,a) *){
 color:#fff!important;background:none!important;border:0!important;box-shadow:none!important;
 -webkit-text-fill-color:currentColor!important;-webkit-text-stroke:.35px #111!important;
 text-shadow:0 1px 2px #000,1px 0 1px #000,-1px 0 1px #000,0 -1px 1px #000!important;
}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection :is(.achievement-header,.cabin-panel-head):has(p){background:none!important;box-shadow:none!important;border:0!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection :is(.achievement-header,.cabin-panel-head) p{margin:6px 0!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz#wkCabinPaneQuiz .wk-ex-r.lock{opacity:1!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-game-unpack1249):not(.wk-game-loading1248) #favoritesSection#favoritesSection #wkCabinPaneQuiz#wkCabinPaneQuiz .wk-ex-r.lock .wk-ex-lk{color:var(--game-muted1250)!important}
}
`;d.head.append(glass1263);
  update();
})(window,document);
