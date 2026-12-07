/* wk-static-js v1579: wiki-cloud-module */
/* wk-static-js v1192: wiki-cloud-module; allow own push settings on mobile */

(function () {
  'use strict'; var esc = __wkU.esc; var lsGet = __wkU.lsGet;
  var CFG = window.WIKI_CLOUD_CONFIG || {};
  var ENABLED = !!window.WIKI_CLOUD_ENABLED;
  var ACCOUNTS = (CFG.accounts || []).slice();
  var GUEST = CFG.guest || { name: 'Гость', progress: { chapter: 0, episode: 0 } };
  var SESSION_KEY = 'wkCloudSessionV1', CONTENT_KEY = 'wkCloudContentV1', TOPS_CACHE_KEY = 'wkCloudTopsV1', STORAGE_KEY = 'onePieceWikiLocalContentV1';
  var PROGRESS_KEY = 'onePieceWikiSpoilerProgressV1';
  // Прогресс гостя живёт только в этом браузере (в облако гость писать не может) и переживает выход из учётки.
  var GUEST_PROGRESS_KEY = 'wkGuestProgressV1';
  // Личные данные участника, которые ездят вместе с учёткой.
  var PERSONAL_KEYS = ['onePieceWikiViewedV1', PROGRESS_KEY, 'onePieceWikiFilmProgressV1', 'onePieceWikiFavorites', 'onePieceWikiRecentVisits', 'onePieceWikiSkippedArcsV1', 'onePieceWikiQuizV1', 'onePieceWikiAvatarV1', 'onePieceWikiUnitTitlesV1', 'wkPhPickV1'];
  var SDK = 'https://www.gstatic.com/firebasejs/10.12.2/';
  var TYPES = ['character', 'story', 'reward', 'fruit', 'useful', 'card'];
  // Защита только клиентская: серверные правила Firestore не распознают тип устройства.
  // На смартфоне можно менять только колоду, обмены, аукцион и создать свой аккаунт.
  var PHONE_READ_ONLY = /Android.*Mobile|iPhone|iPod|Windows Phone|Opera Mini|IEMobile/i.test(navigator.userAgent) ||
    (navigator.userAgentData && navigator.userAgentData.mobile === true) ||
    (/iPad/i.test(navigator.userAgent)) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  window.__wkPhoneReadOnly = !!PHONE_READ_ONLY;


  window.__wikiAccounts = ACCOUNTS;
  
  function readJSON(k, d) { try { var v = JSON.parse(lsGet(k) || 'null'); return v == null ? d : v; } catch (e) { return d; } }
  function session() { return readJSON(SESSION_KEY, null); }
  function account(login) { return ACCOUNTS.find(function (a) { return a.login === login; }) || null; }
  
  function colorOf(login) { var a = account(login); return a ? a.color : '#94a3b8'; }
  function nameOf(login) { var a = account(login); return a ? a.name : (login === 'guest' ? GUEST.name : login || '—'); }

  window.__wikiCloud = { enabled: ENABLED, session: session, account: account, accounts: ACCOUNTS, colorOf: colorOf, nameOf: nameOf };
  if (!ENABLED) return; // локальный режим: всё как раньше

  /* ---------- перехват записи в localStorage ---------- */
  var muted = 0, listeners = [];
  function onStorageWrite(fn) { listeners.push(fn); }
  function emit(key, value) { if (muted) return; listeners.forEach(function (fn) { try { fn(key, value); } catch (e) {} }); }
  (function hookStorage() {
    var ls; try { ls = window.localStorage; } catch (e) { return; }
    if (!ls) return;
    var isNative = typeof Storage !== 'undefined' && ls instanceof Storage;
    if (isNative) {
      var set = Storage.prototype.setItem, rem = Storage.prototype.removeItem;
      Storage.prototype.setItem = function (k, v) {
        if (this === ls && PERSONAL_KEYS.indexOf(String(k)) >= 0 && lsGet(String(k)) === String(v)) return;
        set.call(this, k, v); if (this === window.localStorage) emit(String(k), String(v));
      };
      Storage.prototype.removeItem = function (k) {
        if (this === ls && PERSONAL_KEYS.indexOf(String(k)) >= 0 && lsGet(String(k)) === null) return;
        rem.call(this, k); if (this === window.localStorage) emit(String(k), null);
      };
    } else {
      var s2 = ls.setItem.bind(ls), r2 = ls.removeItem.bind(ls);
      ls.setItem = function (k, v) { if (PERSONAL_KEYS.indexOf(String(k)) >= 0 && lsGet(String(k)) === String(v)) return; s2(k, v); emit(String(k), String(v)); };
      ls.removeItem = function (k) { if (PERSONAL_KEYS.indexOf(String(k)) >= 0 && lsGet(String(k)) === null) return; r2(k); emit(String(k), null); };
    }
  })();
  function quietSet(k, v) { muted++; try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} finally { muted--; } }

  /* ---------- уведомления ---------- */
  function toast(text, action, ms) {
    var zone = document.querySelector('.wk-toast-zone');
    if (!zone) { zone = document.createElement('div'); zone.className = 'wk-toast-zone'; document.body.appendChild(zone); }
    var t = document.createElement('div'); t.className = 'wk-toast'; t.textContent = text;
    if (action) { var b = document.createElement('button'); b.type = 'button'; b.textContent = action.label; b.addEventListener('click', function () { t.remove(); action.run(); }); t.appendChild(b); }
    zone.appendChild(t);
    setTimeout(function () { t.remove(); }, ms || (action ? 12000 : 3800));
  }
  window.__wkToast = toast;
  function canEditRole(r) { return !PHONE_READ_ONLY && (r === 'admin' || r === 'editor'); }
  function canViewEdits(r) { return r === 'admin' || r === 'editor'; }
  function articleEditAccess1265() {
    var s=session();
    if(PHONE_READ_ONLY)return {ok:false,code:'article-editor-phone-readonly',message:'Редактирование статей со смартфона запрещено.'};
    if(!s||!canEditRole(s.role))return {ok:false,code:'article-editor-role',message:'У текущего аккаунта нет прав редактора.'};
    if(!me||me.uid!==s.uid||!auth||!auth.currentUser||auth.currentUser.uid!==s.uid)return {ok:false,code:'article-auth-not-ready',message:'Firebase ещё не подтвердил текущий аккаунт редактора.'};
    var marker=readJSON(DRAFT_OWNER1245,{});
    if(lsGet(DRAFT_OWNER1245)&&marker.uid!==s.uid)return {ok:false,code:'article-draft-owner-mismatch',message:'Обнаружены неотправленные правки другого аккаунта. Автоматическая запись заблокирована.'};
    if(!draftReady1245){var st=articleWriteStatus1242();var code=st&&st.state==='error'&&st.code||'article-draft-not-ready';return {ok:false,code:code,message:'Резервное хранилище правок не готово. '+diagReason1246(code)};}
    return {ok:true,code:'',message:''};
  }
  window.__wkArticleEditAccess1265=articleEditAccess1265;
  window.__wikiCanEdit = function () { return articleEditAccess1265().ok; };
  window.__wikiNoEditNotice = function () { toast(PHONE_READ_ONLY ? 'На телефоне статьи и настройки открыты только для чтения.' : 'Редактор доступен только администратору и редактору.'); };

  /* ---------- роль на странице ---------- */
  function applyRoleAttrs() {
    var s = session();
    document.documentElement.setAttribute('data-wk-role', s ? s.role : 'none');
    if (typeof window.__wikiRefreshCabinTabs === 'function') window.__wikiRefreshCabinTabs();
    renderMe();
  }

  /* ---------- фото профиля ---------- */
  var AV_KEY = 'onePieceWikiAvatarV1';
  var SH_KEY = 'wkSharedAvatarsV1';
  function avNorm(v) { return v && /^(https?:\/\/|data:image\/)/i.test(String(v.u || '')) ? { u: String(v.u), x: +v.x >= 0 ? +v.x : 50, y: +v.y >= 0 ? +v.y : 50, z: +v.z >= 50 ? +v.z : 100 } : null; }
  function avShared(login) { var m = readJSON(SH_KEY, {}) || {}; return avNorm(m[login]); }
  function avGet(login) { var s0 = session(), own = !login || (s0 && login === s0.login); if (own) { var a = avNorm(readJSON(AV_KEY, null)); if (a) return a; return s0 ? avShared(s0.login) : null; } return avShared(login); }
  function myCloud() { return typeof me !== 'undefined' && me && typeof db !== 'undefined' && db; }
  /* Фото участника лежит в его документе tops/{uid}.av: читают все вошедшие, пишет только владелец (общий doc content/avatars может писать лишь редактор) */
  function publishMine(av) {
    if (!myCloud() || !fb) return Promise.resolve();
    return fb.fs.setDoc(fb.fs.doc(db, 'tops', me.uid), { login: me.login, name: me.name, av: av ? JSON.stringify(av) : '' }, { merge: true });
  }
  /* v1201: only maintenance polls; never intercept gameplay or save timers. */
  function maintenanceClock1201(doc, win, clock, later, cancel) {
    var jobs = Object.create(null), suspended = false;
    function active() { return !suspended && doc.visibilityState === 'visible'; }
    function clear(j) { if (j.timer !== null) { cancel(j.timer); j.timer = null; } }
    function arm(j) {
      clear(j);
      if (!active() || j.busy || jobs[j.key] !== j) return;
      j.timer = later(function () {
        j.timer = null;
        if (!active() || jobs[j.key] !== j) return;
        if (clock() < j.due) { arm(j); return; }
        j.busy = true; j.last = clock(); j.due = j.last + j.period;
        function done() { j.busy = false; if (jobs[j.key] === j) { j.due = Math.max(j.due, clock() + 100); arm(j); } }
        try { Promise.resolve(j.run()).then(done, done); } catch (e) { done(); }
      }, Math.max(0, j.due - clock()));
    }
    function refresh() {
      Object.keys(jobs).forEach(function (k) {
        var j = jobs[k];
        if (!active()) { clear(j); return; }
        var now = clock();
        if (j.last !== null && now - j.last >= j.resumeMin) j.due = Math.min(j.due, now + j.resumeDelay);
        if (j.due <= now) j.due = now + j.resumeDelay;
        arm(j);
      });
    }
    doc.addEventListener('visibilitychange', refresh);
    win.addEventListener('pagehide', function () { suspended = true; refresh(); });
    win.addEventListener('pageshow', function () { if (suspended) { suspended = false; refresh(); } });
    return {
      add: function (key, run, first, period, resumeMin, resumeDelay) {
        if (jobs[key]) return false;
        jobs[key] = {key:key, run:run, period:period, resumeMin:resumeMin, resumeDelay:resumeDelay, timer:null, busy:false, last:null, due:clock()+first};
        arm(jobs[key]); return true;
      },
      remove: function (key) { if (jobs[key]) { clear(jobs[key]); delete jobs[key]; } },
      info: function () { return Object.keys(jobs).map(function(k){var j=jobs[k];return {name:k,scheduled:j.timer!==null,busy:j.busy};}); }
    };
  }
  var maintenance1201 = maintenanceClock1201(document, window, function(){return performance.now();}, setTimeout, clearTimeout);
  window.__wkMaintenanceTimers1201 = function () { return maintenance1201.info(); };
  var avatarFlight1201 = null;
  function loadSharedAvatars(topsSnapshot1111) {
    if (!myCloud() || !fb) return;
    if (avatarFlight1201 && avatarFlight1201.owner === cacheOwner1204()) return avatarFlight1201.promise;
    var flight = {owner:cacheOwner1204()}; avatarFlight1201 = flight;
    function done(){ if(avatarFlight1201===flight) avatarFlight1201=null; }
    flight.promise = Promise.resolve().then(function(){ if(cacheOwner1204()===flight.owner) return fetchSharedAvatars1201(topsSnapshot1111); }).then(done,done);
    return flight.promise;
  }
  /* v1204: share only in-flight public tops reads, never cache transaction results. */
  var topsRead1204 = null;
  function cacheOwner1204() { return me ? String(me.uid) + ':' + bootEpoch1203 : ''; }
  function authoritative1204(snap) {
    return !!snap && !(snap.metadata && (snap.metadata.fromCache || snap.metadata.hasPendingWrites));
  }
  function readTops1204() {
    var owner = cacheOwner1204();
    if (!owner || !db || !fb) return Promise.reject(new Error('no-cloud'));
    if (topsRead1204 && topsRead1204.owner === owner) return topsRead1204.promise;
    var flight = {owner:owner}; topsRead1204 = flight;
    flight.promise = Promise.resolve().then(function () {
      if (cacheOwner1204() !== owner) throw new Error('stale-account');
      return fb.fs.getDocs(fb.fs.collection(db, 'tops'));
    }).then(function (qs) {
      if (topsRead1204 === flight) topsRead1204 = null;
      return qs;
    }, function (err) {
      if (topsRead1204 === flight) topsRead1204 = null;
      throw err;
    });
    return flight.promise;
  }
  var CACHE_META_VERSION1204 = 'wkRecMetaGenerationV1204';
  function validRecordMeta1204(version) {
    if (typeof version !== 'string' && typeof version !== 'number') return false;
    if (lsGet(CACHE_META_VERSION1204) !== JSON.stringify(version)) return false;
    var raw = lsGet(REC_META_KEY);
    if (raw == null) return false;
    try { var o = JSON.parse(raw); return !!o && typeof o === 'object' && !Array.isArray(o); }
    catch (e) { return false; }
  }
  function storeArticleCache1204(next, rmeta, version) {
    // Remove only our derived marker; never clear article data or player saves.
    quietSet(CACHE_META_VERSION1204, null);
    var raw = JSON.stringify(next), rm = JSON.stringify(rmeta);
    // v1209: HTML's storage hook removes empty fields before writing. Compare the
    // exact compact representation, not the larger original server payload.
    if (typeof window.__wkSlimArticleCache1209 === 'function') raw = window.__wkSlimArticleCache1209(raw);
    quietSet(CONTENT_KEY, raw);
    if (lsGet(CONTENT_KEY) !== raw) throw new Error('cloud-local-storage-full: недостаточно памяти браузера для копии статей');
    quietSet(REC_META_KEY, rm);
    if (lsGet(REC_META_KEY) !== rm) throw new Error('cloud-local-storage-full: метаданные статей не сохранены');
    quietSet(CACHE_META_VERSION1204, JSON.stringify(version));
    return raw;
  }
  function fetchSharedAvatars1201(topsSnapshot1111) {
    try {
      if (!myCloud() || !fb) return;
      var avatarOwner1111 = cacheOwner1204();
      var p1 = fb.fs.getDoc(fb.fs.doc(db, 'content', 'avatars')).catch(function () { return null; });
      var p2 = authoritative1204(topsSnapshot1111) && typeof topsSnapshot1111.forEach === 'function' ? Promise.resolve(topsSnapshot1111) : readTops1204().catch(function () { return null; });
      return Promise.all([p1, p2]).then(function (r) {
        if (cacheOwner1204() !== avatarOwner1111) return;
        var snap = r[0], qs = r[1], m = {}, mineCloud = '';
        // One failed or cache-only read must not erase avatars from the other source.
        if (!authoritative1204(snap) || !authoritative1204(qs)) return;
        if (snap && snap.exists()) { var d = snap.data() || {}; Object.keys(d).forEach(function (k) { if (k.indexOf('a_') !== 0) return; try { var v = JSON.parse(d[k] || 'null'); if (v) m[k.slice(2)] = v; } catch (e) {} }); }
        if (qs) qs.forEach(function (ds) {
          var t = ds.data() || {}; if (!t.login) return;
          if (t.login === me.login) mineCloud = t.av || '';
          if (!t.av) return; try { var v2 = JSON.parse(t.av); if (v2 && v2.u) m[t.login] = v2; } catch (e) {}
        });
        var prev = lsGet(SH_KEY), nxt = JSON.stringify(m); if (prev !== nxt) { try { localStorage.setItem(SH_KEY, nxt); } catch (e) {} renderMe(); avChanged(); }
        /* своё фото, выбранное раньше, выкладываем, чтобы его видели остальные */
        var mine = avNorm(readJSON(AV_KEY, null));
        if (!PHONE_READ_ONLY && mine && qs && mineCloud !== JSON.stringify(mine)) return publishMine(mine).catch(function () {});
      }).catch(function () {});
    } catch (e) {}
  }
  if (!window.__wkAvPoll) { window.__wkAvPoll = 1; maintenance1201.add('avatars', loadSharedAvatars, 180000, 180000, 60000, 600); }
  function saveShared(login, av) {
    var m = readJSON(SH_KEY, {}) || {}; if (av) m[login] = av; else delete m[login];
    try { localStorage.setItem(SH_KEY, JSON.stringify(m)); } catch (e) {}
    avChanged();
    if (myCloud() && fb) { var o = {}; o['a_' + login] = av ? JSON.stringify(av) : ''; o.updatedBy = me.login; return fb.fs.setDoc(fb.fs.doc(db, 'content', 'avatars'), o, { merge: true }); }
    return Promise.resolve();
  }
  function canSetFor(login) { var s0 = session(); if (PHONE_READ_ONLY || !s0 || s0.role === 'guest') return false; if (login === s0.login) return true; return canEditRole(s0.role) && login !== 'dima'; }
  function avImg(av) { return '<img alt="" draggable="false" src="' + esc(av.u) + '" style="object-position:' + av.x + '% ' + av.y + '%;transform:scale(' + (av.z / 100) + ');transform-origin:' + av.x + '% ' + av.y + '%">'; }
  window.__wkAvHTML = function (login) { var a = avGet(login); return a ? avImg(a) : ''; };
  function avChanged() { try { document.dispatchEvent(new Event('wk-avatars-changed')); } catch (e) {} }
  function avInner(s) { var av = s.role === 'guest' ? null : avGet(s.login); return av ? avImg(av) : esc(s.role === 'guest' ? '👀' : s.name[0]); }
  function avatarDialog(target) {
    var s = session(); if (!s || s.role === 'guest') return;
    var tl = target && target.login || s.login, tn = target && target.name || s.name;
    if (!canSetFor(tl)) { toast('Менять это фото нельзя.'); return; }
    var own = tl === s.login;
    var old = document.getElementById('wkAvDlg'); if (old) old.remove();
    var cur = avGet(tl) || { u: '', x: 50, y: 50, z: 100 };
    var d = document.createElement('div'); d.id = 'wkAvDlg'; d.className = 'wk-av-dlg';
    d.innerHTML = '<div class="wk-av-card" role="dialog" aria-label="Сменить фото"><h3>' + (own ? 'Сменить фото' : 'Фото: ' + esc(tn)) + '</h3>' +
      '<div class="wk-av-up"><button type="button" data-av="upload" class="pri">📁 Загрузить с устройства</button><input type="file" id="wkAvFile" accept="image/*" hidden></div>' +
      '<label class="wk-av-f"><span>или ссылка на картинку</span><input type="url" id="wkAvUrl" placeholder="https://…" value="' + (/^data:/i.test(cur.u) ? '' : esc(cur.u)) + '"></label>' +
      '<div class="wk-av-pv" id="wkAvPv" title="Перетаскивай, чтобы сдвинуть кадр"></div>' +
      '<label class="wk-av-f"><span>Масштаб <b id="wkAvZv">' + cur.z + '%</b></span><input type="range" id="wkAvZ" min="100" max="400" step="5" value="' + cur.z + '"></label>' +
      '<div class="wk-av-act"><button type="button" data-av="save" class="pri">Сохранить</button><button type="button" data-av="clear">Убрать фото</button><button type="button" data-av="cancel">Отмена</button></div></div>';
    document.body.appendChild(d);
    var pv = d.querySelector('#wkAvPv'), url = d.querySelector('#wkAvUrl'), z = d.querySelector('#wkAvZ'), zv = d.querySelector('#wkAvZv');
    function paint() {
      var u = (cur.u || '').trim();
      if (!/^(https?:\/\/|data:image\/)/i.test(u)) { pv.innerHTML = '<span>' + esc(tn[0]) + '</span>'; return; }
      pv.innerHTML = avImg({ u: u, x: cur.x, y: cur.y, z: cur.z });
      var im = pv.querySelector('img'); if (im) im.onerror = function () { pv.innerHTML = '<span>⚠</span>'; };
    }
    url.addEventListener('input', function () { cur.u = url.value.trim(); paint(); });
    d.querySelector('#wkAvFile').addEventListener('change', function () {
      var f = this.files && this.files[0]; this.value = ''; if (!f) return;
      if (!/^image\//i.test(f.type)) { toast('Выбери файл-картинку.'); return; }
      var rd = new FileReader();
      rd.onerror = function () { toast('Не удалось прочитать файл.'); };
      rd.onload = function () {
        var im = new Image();
        im.onerror = function () { toast('Не удалось открыть картинку (формат не поддерживается?).'); };
        im.onload = function () {
          try {
            var W = im.naturalWidth || im.width, H = im.naturalHeight || im.height, k = Math.min(1, 360 / Math.max(W, H));
            var cv = document.createElement('canvas'); cv.width = Math.max(1, Math.round(W * k)); cv.height = Math.max(1, Math.round(H * k));
            var cx = cv.getContext('2d'); cx.fillStyle = '#0b1120'; cx.fillRect(0, 0, cv.width, cv.height); cx.drawImage(im, 0, 0, cv.width, cv.height);
            cur.u = cv.toDataURL('image/jpeg', 0.86); cur.x = 50; cur.y = 50; cur.z = 100; z.value = 100; zv.textContent = '100%'; url.value = ''; paint();
          } catch (er) { toast('Не удалось обработать картинку.'); }
        };
        im.src = rd.result;
      };
      rd.readAsDataURL(f);
    });
    z.addEventListener('input', function () { cur.z = +z.value; zv.textContent = cur.z + '%'; paint(); });
    var drag = null;
    pv.addEventListener('pointerdown', function (e) { drag = { x: e.clientX, y: e.clientY, cx: cur.x, cy: cur.y }; try { pv.setPointerCapture(e.pointerId); } catch (er) {} });
    pv.addEventListener('pointermove', function (e) { if (!drag) return; var k = 100 / Math.max(60, pv.clientWidth) * (100 / cur.z) * 1.2; cur.x = Math.max(0, Math.min(100, drag.cx - (e.clientX - drag.x) * k)); cur.y = Math.max(0, Math.min(100, drag.cy - (e.clientY - drag.y) * k)); cur.x = Math.round(cur.x); cur.y = Math.round(cur.y); paint(); });
    pv.addEventListener('pointerup', function () { drag = null; });
    function close() { d.remove(); }
    d.addEventListener('click', function (e) {
      if (e.target === d) return close();
      var b = e.target.closest('[data-av]'); if (!b) return; var a = b.getAttribute('data-av');
      if (a === 'cancel') return close();
      if (a === 'upload') { d.querySelector('#wkAvFile').click(); return; }
      if (a === 'clear') { if (own) { try { localStorage.removeItem(AV_KEY); } catch (er) {} publishMine(null).catch(function () {}); if (avShared(tl)) { saveShared(tl, null).catch(function () {}); } } else saveShared(tl, null).catch(function () { toast('Не удалось сохранить в облако.'); }); renderMe(); return close(); }
      if (a === 'save') {
        var u = (cur.u || '').trim();
        if (!/^(https?:\/\/|data:image\/)/i.test(u)) { toast('Загрузи фото или вставь ссылку на картинку (http/https).'); return; }
        var av = { u: u, x: cur.x, y: cur.y, z: cur.z };
        if (own) { try { localStorage.setItem(AV_KEY, JSON.stringify(av)); } catch (er) { toast('Не удалось сохранить фото.'); return; } publishMine(av).catch(function () { toast('Фото сохранено у тебя, но в облако не ушло — другие его пока не увидят.'); }); renderMe(); close(); }
        else { saveShared(tl, av).then(function () { renderMe(); close(); toast('Фото для «' + tn + '» сохранено.'); }).catch(function () { toast('Не удалось сохранить в облако (нужны права редактора).'); }); }
      }
    });
    document.addEventListener('keydown', function esc2(e) { if (e.key === 'Escape') { close(); document.removeEventListener('keydown', esc2); } });
    paint(); setTimeout(function () { url.focus(); }, 30);
  }
  /* ---------- бейдж учётки ---------- */
  var syncState = 'idle';
  window.__wikiAvatarDialog = function (t) { avatarDialog(t); };
  /* ===== v616: индикатор неотправленных правок, сверка версии сайта, автокопии, подпись редактора ===== */
  var BUILD = (function () { var m = /·\s*(\d+)/.exec(typeof WIKI_VERSION !== 'undefined' ? String(WIKI_VERSION) : ''); return m ? +m[1] : 0; })();
  var REC_META_KEY = 'wkRecMetaV1';
  var EXLAB = { medalArt: 'фото и эффекты достижений', customAchievements: 'свои достижения', accentSettings: 'цвета оформления', rewardRankColors: 'цвета наград', hiddenFruitIds: 'скрытые плоды' };
  function recMetaGet() { return readJSON(REC_META_KEY, {}) || {}; }
  function recMetaSet(keys, at) {
    try { var m = recMetaGet(); keys.forEach(function (k) { m[k] = { by: me.login, n: me.name, at: at }; }); quietSet(REC_META_KEY, JSON.stringify(m)); document.dispatchEvent(new CustomEvent('wiki:recmeta')); } catch (e) {}
  }
  function contentDiff() {
    if (!base) return null;
    var snap = readJSON(STORAGE_KEY, null); if (!snap || !snap.collections) return null;
    var cur = contentOf(snap), n = 0;
    TYPES.forEach(function (t) { (cur.collections[t] || []).forEach(function (r) { if (!r || r.id == null) return; var b = base.recs[recId(t, r.id)]; if (b === undefined || changedFields(b, JSON.stringify(r)).length) n++; }); });
    var ex = EXTRA_KEYS.filter(function (k) { return JSON.stringify(cur[k] == null ? null : cur[k]) !== base.extra[k]; });
    return { n: n, extra: ex };
  }
  function pendingInfo() {
    var s = session(), out = []; if (!s || s.role === 'guest') return out;
    if (canEditRole(s.role) && lsGet(PENDING_KEY)) {
      var d = null; try { d = contentDiff(); } catch (e) {}
      if (d) { if (d.n) out.push('статьи: ' + d.n); d.extra.forEach(function (k) { out.push(EXLAB[k] || k); }); if (!d.n && !d.extra.length) out.push('правки статей (ждут отправки)'); }
      else out.push('правки статей, фото достижений и настроек');
    }
    var dk = Array.from(new Set(Object.keys(dirty || {}).concat(Object.keys(personalSent || {})))); if (dk.length) out.push('личные данные: ' + dk.length);
    if (syncState === 'error' && !out.length) out.push('последняя отправка не удалась');
    return out;
  }
  function sendNow() {
    var s = session(); if (!s || s.role === 'guest') return Promise.resolve();
    var p = [];
    if (canEditRole(s.role)) p.push(flushContent());
    p.push(flushPersonal());
    return Promise.all(p).catch(function () {}).then(function () { renderMe(); });
  }
  maintenance1201.add('profile', function () { if (session()) renderMe(); }, 5000, 5000, 5000, 100);

  /* --- сверка версии сайта --- */
  var staleShown = 0;
  function showStale(cur) {
    if (staleShown && Date.now() - staleShown < 1800000) return; staleShown = Date.now();
    var old = document.getElementById('wkStale'); if (old) old.remove();
    var b = document.createElement('div'); b.id = 'wkStale'; b.className = 'wk-stale'; b.setAttribute('role', 'alert');
    b.innerHTML = '<span>⚠ Вышла новая версия сайта (· ' + cur + '), у тебя · ' + BUILD + '. Старая версия может затереть данные в облаке. Обнови страницу.</span><button type="button" data-a="r">Обновить</button><button type="button" data-a="x" aria-label="Скрыть">✕</button>';
    b.querySelector('[data-a=r]').addEventListener('click', function () { location.reload(); });
    b.querySelector('[data-a=x]').addEventListener('click', function () { b.remove(); });
    document.body.appendChild(b);
  }
  var siteAt = 0;
  function checkSite() {
    if (!me || !db || !BUILD || Date.now() - siteAt < 60000) return; siteAt = Date.now();
    var ref = fb.fs.doc(db, 'content', 'site');
    var owner1201 = me.uid;
    return fb.fs.getDoc(ref).then(function (snap) {
      if (!me || me.uid !== owner1201) return;
      var cur = snap.exists() ? (+snap.data().build || 0) : 0;
      if (cur > BUILD) showStale(cur);
      else if (BUILD > cur && canEditRole(me.role)) return fb.fs.setDoc(ref, { build: BUILD, at: new Date().toISOString(), by: me.login }).catch(function () {});
    }, function () {});
  }
  maintenance1201.add('site-version', checkSite, 6000, 600000, 60000, 500);

  /* --- автокопии статей и настроек в облаке: content/bak_*, хранится 10 последних --- */
  var BAK_CHUNK = 400000, BAK_KEEP = 10;
  function kyivDay() { try { return new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Kyiv' }).replace(/-/g, ''); } catch (e) { return new Date().toISOString().slice(0, 10).replace(/-/g, ''); } }
  function toB64(buf) { var u = new Uint8Array(buf), s = '', i; for (i = 0; i < u.length; i += 8192) s += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); return btoa(s); }
  function fromB64(b) { var s = atob(b), u = new Uint8Array(s.length), i; for (i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; }
  function packStr(str) {
    if (typeof CompressionStream === 'undefined') return Promise.resolve({ z: 0, s: str });
    return new Response(new Blob([str]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer().then(function (b) { return { z: 1, s: toB64(b) }; }, function () { return { z: 0, s: str }; });
  }
  function unpackStr(z, s) {
    if (!z) return Promise.resolve(s);
    return new Response(new Blob([fromB64(s)]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
  }
  /* v1568: server snapshot completeness is verified against ordered IDs, not only a legacy counter. */
  function verifySnapshot1568(meta,docs) {
    if(!meta||!Number.isSafeInteger(meta.version)||meta.version<=0)throw Error('Некорректная версия content/meta');
    var order;try{order=JSON.parse(meta.order||'{}');}catch(e){throw Error('Повреждён список ID в content/meta');}
    if(!order||typeof order!=='object'||Array.isArray(order))throw Error('Повреждён список ID в content/meta');
    var expected=new Set(), keys=Object.create(null);
    TYPES.forEach(function(t){var ids=order[t];if(ids===undefined)return;if(!Array.isArray(ids))throw Error('Повреждён порядок '+t);ids.forEach(function(id){if(!validArticleId1205(id))throw Error('Некорректный ID в порядке '+t);var k=recId(t,id);if(expected.has(k))throw Error('Повтор ID в порядке: '+k);expected.add(k);});});
    docs.forEach(function(d){var x=d.data(),r;if(!x||!TYPES.includes(x.type)||typeof x.json!=='string')throw Error('Повреждена облачная запись: '+d.id);try{r=JSON.parse(x.json);}catch(e){throw Error('Повреждён JSON записи: '+d.id);}if(!r||typeof r!=='object'||Array.isArray(r))throw Error('Повреждена статья: '+d.id);verifyArticleDoc1205(d.id,x,r,keys);keys[d.id]=true;});
    var missing=Array.from(expected).filter(k=>!keys[k]);if(missing.length)throw Error('Не хватает '+missing.length+' записей из списка content/meta: '+missing.slice(0,5).join(', '));
    var mismatch=typeof meta.records!=='number'||meta.records!==docs.length;
    if(mismatch&&!expected.size)throw Error('Счётчик не совпадает, а список ID пуст: полноту базы подтвердить нельзя');
    return {count:docs.length,expected:meta.records,mismatch:mismatch,ordered:expected.size};
  }
  async function stableSnapshot1568(expectedVersion) {
    var ref=fb.fs.doc(db,'content','meta');
    for(var attempt=0;attempt<3;attempt++){
      var m=await fb.fs.getDocFromServer(ref);if(!m.exists())throw Error('Нет content/meta');var meta=m.data();
      if(expectedVersion!==undefined&&meta.version!==expectedVersion)throw Error('Версия облака изменилась после сверки: '+expectedVersion+' → '+meta.version+'. Повтори сверку');
      var qs=await fb.fs.getDocsFromServer(fb.fs.collection(db,'records')),docs=qs.docs;
      var check=await fb.fs.getDocFromServer(ref);if(!check.exists())throw Error('content/meta исчез во время чтения');
      if((m.metadata&&(m.metadata.fromCache||m.metadata.hasPendingWrites))||(qs.metadata&&(qs.metadata.fromCache||qs.metadata.hasPendingWrites))||(check.metadata&&(check.metadata.fromCache||check.metadata.hasPendingWrites)))throw Error('Сервер не подтвердил чистый снимок базы');
      if(check.data().version!==meta.version){if(expectedVersion!==undefined||attempt===2)throw Error('Облако изменяется во время чтения: '+meta.version+' → '+check.data().version+'. Повтори сверку');continue;}
      var info=verifySnapshot1568(meta,docs);return {meta:meta,docs:docs,ref:ref,info:info};
    }
  }
  async function cloudSnapshot(expectedVersion) {
    var s=await stableSnapshot1568(expectedVersion),meta=s.meta;
    var recs=s.docs.map(function(d){var x=d.data();return {k:d.id,t:x.type,i:x.id,j:x.json,u:x.updatedAt||'',b:x.by||'',n:x.byName||''};});
    return {v:1,meta:{order:meta.order||'{}',extra:meta.extra||'{}',version:meta.version,updatedAt:meta.updatedAt||'',updatedBy:meta.updatedBy||''},recs:recs};
  }
  function makeBackup(tag, expectedVersion, preparedSnapshot) {
    if (!me || !db || !canEditRole(me.role)) return Promise.reject(new Error('нет прав'));
    var id = 'bak_' + kyivDay() + (tag ? '_' + tag : ''), recsN = 0, raw = 0;
    return (preparedSnapshot ? Promise.resolve(preparedSnapshot) : cloudSnapshot(expectedVersion)).then(function (snap) {
      recsN = snap.recs.length; var str = JSON.stringify(snap); raw = str.length; return packStr(str);
    }).then(function (p) {
      var parts = [], i; for (i = 0; i < p.s.length; i += BAK_CHUNK) parts.push(p.s.slice(i, i + BAK_CHUNK));
      var ops = parts.map(function (c, n) { return { ref: fb.fs.doc(db, 'content', id + '_c' + n), data: { kind: 'bakchunk', bak: id, i: n, d: c } }; });
      return writeBatches(ops).then(function () {
        return fb.fs.setDoc(fb.fs.doc(db, 'content', id), { kind: 'bakhdr', day: kyivDay(), at: new Date().toISOString(), by: me.login, byName: me.name, n: parts.length, z: p.z, recs: recsN, size: raw, tag: tag || '' });
      });
    }).then(function () { return pruneBackups(); }).then(function () { return id; });
  }
  function listBackups() {
    var q = fb.fs.query(fb.fs.collection(db, 'content'), fb.fs.where('kind', '==', 'bakhdr'));
    return fb.fs.getDocs(q).then(function (qs) { var out = []; qs.forEach(function (d) { var x = d.data() || {}; x.id = d.id; out.push(x); }); out.sort(function (a, b) { return String(b.at).localeCompare(String(a.at)); }); return out; });
  }
  function pruneBackups() {
    return listBackups().then(function (l) {
      var old = l.slice(BAK_KEEP), ops = [];
      old.forEach(function (h) { ops.push({ ref: fb.fs.doc(db, 'content', h.id), del: true }); for (var i = 0; i < (h.n || 0); i++) ops.push({ ref: fb.fs.doc(db, 'content', h.id + '_c' + i), del: true }); });
      return ops.length ? writeBatches(ops) : null;
    });
  }
  var bakAutoAt = 0;
  function autoBackup() {
    if (!me || !db || !canEditRole(me.role) || Date.now() - bakAutoAt < 3600000) return; bakAutoAt = Date.now();
    var id = 'bak_' + kyivDay();
    var owner1201 = me.uid;
    return fb.fs.getDoc(fb.fs.doc(db, 'content', id)).then(function (snap) { if (!me || me.uid !== owner1201 || snap.exists()) return; return makeBackup(''); }).catch(function (e) { console.warn('Автокопия не создалась:', e); });
  }
  maintenance1201.add('auto-backup', autoBackup, 25000, 3 * 3600000, 3600000, 2500);
  function fmtSize(n) { n = +n || 0; return n > 1048576 ? (n / 1048576).toFixed(1) + ' МБ' : Math.max(1, Math.round(n / 1024)) + ' КБ'; }
  function fmtWhen(iso) { var d = new Date(iso); return isNaN(d) ? '' : d.toLocaleString('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }); }
  function restoreBackup(h) {
    if (!me || me.role !== 'admin') return;
    if (!confirm('Откатить статьи, фото и настройки к копии от ' + fmtWhen(h.at) + '? Перед откатом сделаю ещё одну копию текущего состояния.')) return;
    toast('Откат: делаю копию текущего состояния…', null, 8000);
    var hh = new Date(); var pre = 'pre' + ('0' + hh.getHours()).slice(-2) + ('0' + hh.getMinutes()).slice(-2);
    makeBackup(pre).then(function () {
      var ps = []; for (var i = 0; i < (h.n || 0); i++) ps.push(fb.fs.getDoc(fb.fs.doc(db, 'content', h.id + '_c' + i)));
      return Promise.all(ps);
    }).then(function (ds) {
      var s = ds.map(function (d) { return d.exists() ? String((d.data() || {}).d || '') : ''; }).join('');
      return unpackStr(h.z, s);
    }).then(function (txt) {
      var snap = JSON.parse(txt); if (!snap || !snap.recs || !snap.meta) throw new Error('копия повреждена');
      return fb.fs.getDocs(fb.fs.collection(db, 'records')).then(function (qs) {
        var keep = {}, ops = [], now = new Date().toISOString();
        snap.recs.forEach(function (r) { keep[r.k] = 1; ops.push({ ref: fb.fs.doc(db, 'records', r.k), data: { type: r.t, id: String(r.i), json: r.j, updatedAt: now, by: r.b || '', byName: r.n || '' } }); });
        qs.forEach(function (d) { if (!keep[d.id]) ops.push({ ref: d.ref, del: true }); });
        ops.push({ ref: fb.fs.doc(db, 'content', 'meta'), data: { version: Date.now(), updatedAt: now, updatedBy: me.login, order: snap.meta.order, extra: snap.meta.extra, records: snap.recs.length } });
        return writeBatches(ops);
      });
    }).then(function () { toast('Откат выполнен, перезагружаю страницу…', null, 4000); setTimeout(function () { try { localStorage.removeItem(REC_META_KEY); } catch (e) {} location.reload(); }, 1500); }, function (e) { toast('Откат не удался: ' + (e && (e.message || e.code) || 'ошибка') + '. Данные не менялись, кроме новой копии.', null, 9000); });
  }
  function backupsDialog() {
    var old = document.getElementById('wkBak'); if (old) old.remove();
    var bd = document.createElement('div'); bd.id = 'wkBak'; bd.className = 'wk-bak-bd';
    bd.innerHTML = '<div class="wk-bak" role="dialog" aria-label="Копии в облаке"><h3>🗄 Копии в облаке</h3><p>Раз в сутки сайт сам сохраняет статьи, фото достижений и настройки. Хранятся последние ' + BAK_KEEP + ' копий.</p><div class="wk-bak-list" data-b="list">Загружаю…</div><div class="wk-bak-row"><button type="button" data-b="new">＋ Создать копию сейчас</button><button type="button" data-b="x">Закрыть</button></div></div>';
    document.body.appendChild(bd);
    var list = bd.querySelector('[data-b=list]');
    function paint() {
      listBackups().then(function (l) {
        if (!l.length) { list.textContent = 'Копий пока нет. Первая появится сама в течение дня или по кнопке ниже.'; return; }
        list.innerHTML = '<table><thead><tr><th>Когда</th><th>Кто</th><th>Статей</th><th>Размер</th><th></th></tr></thead><tbody>' + l.map(function (h, i) {
          return '<tr><td>' + esc(fmtWhen(h.at)) + (h.tag ? ' <small>' + (/^pre/.test(h.tag) ? 'перед откатом' : /^m\d/.test(h.tag) ? 'вручную' : esc(h.tag)) + '</small>' : '') + '</td><td>' + esc(nameOf(h.by)) + '</td><td>' + (h.recs || 0) + '</td><td>' + fmtSize(h.size) + '</td><td>' + (me && me.role === 'admin' ? '<button type="button" data-r="' + i + '">↩ Откатить</button>' : '') + '</td></tr>';
        }).join('') + '</tbody></table>';
        list.querySelectorAll('[data-r]').forEach(function (b) { b.addEventListener('click', function () { bd.remove(); restoreBackup(l[+b.getAttribute('data-r')]); }); });
      }, function (e) { list.textContent = 'Не удалось получить список: ' + (e && (e.code || e.message) || 'ошибка'); });
    }
    paint();
    bd.addEventListener('click', function (e) { if (e.target === bd) bd.remove(); });
    bd.querySelector('[data-b=x]').addEventListener('click', function () { bd.remove(); });
    bd.querySelector('[data-b=new]').addEventListener('click', function (ev) {
      var b = ev.currentTarget; b.disabled = true; b.textContent = 'Сохраняю…';
      var hh = new Date(), tag = 'm' + ('0' + hh.getHours()).slice(-2) + ('0' + hh.getMinutes()).slice(-2);
      makeBackup(tag).then(function () { b.disabled = false; b.textContent = '＋ Создать копию сейчас'; paint(); toast('Копия сохранена в облаке.'); }, function (e) { b.disabled = false; b.textContent = '＋ Создать копию сейчас'; toast('Копия не создалась: ' + (e && (e.code || e.message) || 'ошибка')); });
    });
  }
  window.__wikiBackupsDialog = backupsDialog;

  /* v616: единоразово дотягиваем в облако то, что редактор успел сделать у себя, но что не дошло (свои достижения, фото медалей) */
  function healExtras() {
    if (!me || !db || !canEditRole(me.role)) return;
    var metaRef = fb.fs.doc(db, 'content', 'meta');
    fb.fs.getDoc(metaRef).then(function (snap) {
      if (!snap.exists()) return;
      var meta = snap.data(), extra = {}; try { extra = JSON.parse(meta.extra || '{}') || {}; } catch (e) {}
      var cloudCA = Array.isArray(extra.customAchievements) ? extra.customAchievements : [], cloudMA = extra.medalArt && typeof extra.medalArt === 'object' ? extra.medalArt : {};
      var keep = readJSON('wkExtrasKeepV616', {}) || {};
      var locCA = Array.isArray(keep.ca) ? keep.ca.slice() : [], locMA = keep.ma && typeof keep.ma === 'object' ? Object.assign({}, keep.ma) : {};
      var ids = {}; cloudCA.forEach(function (a) { if (a && a.id != null) ids[String(a.id)] = 1; });
      var addCA = locCA.filter(function (a) { return a && a.id != null && !ids[String(a.id)]; });
      var addMA = Object.keys(locMA).filter(function (k) { return !(k in cloudMA) && locMA[k] != null && locMA[k] !== ''; });
      if (!addCA.length && !addMA.length) { quietSet('wkExtrasKeepV616', null); return; }
      extra.customAchievements = cloudCA.concat(addCA);
      var nm = Object.assign({}, cloudMA); addMA.forEach(function (k) { nm[k] = locMA[k]; }); extra.medalArt = nm;
      var hops = [], hex = extraOut(extra, hops);
      return writeBatches(hops).then(function () { return fb.fs.setDoc(metaRef, { extra: hex, version: Date.now(), updatedAt: new Date().toISOString(), updatedBy: me.login }, { merge: true }); }).then(function () {
        quietSet('wkExtrasKeepV616', null);
        try { window.__wikiCustomAchievements = extra.customAchievements; quietSet('onePieceWikiCustomAchievementsV1', JSON.stringify(extra.customAchievements)); quietSet('onePieceWikiMedalArtV1', JSON.stringify(nm)); Object.keys(nm).forEach(function (k) { if (window.__wikiAchievementMedalArt && nm[k] && String(k).indexOf(':') < 0 && k.indexOf('fx') !== 0) window.__wikiAchievementMedalArt[k] = nm[k]; }); document.dispatchEvent(new CustomEvent('wiki:custom-achievements-updated')); } catch (e) {}
        toast('Дотянул в облако то, что не успело сохраниться: своих достижений ' + addCA.length + ', настроек медалей ' + addMA.length + '. Остальные увидят после обновления страницы.', null, 9000);
      });
    }).catch(function (e) { console.warn('Дотягивание не удалось:', e); });
  }
  // Автодотягивание старых локальных медалей выключено: оно обходило проверку конфликтов.
  // Сохрани локальную резервную копию и импортируй её вручную при необходимости.
  // setTimeout(healExtras, 14000);
  // v1288: one delegated outside-click listener, never capture retired menus.
  var meMenuDismiss1288;
  function renderMe() {
    var header = document.querySelector('body > header') || document.querySelector('header');
    if (!header) return;
    if (getComputedStyle(header).position === 'static') header.style.position = 'relative';
    var s = session();
    var btn = document.getElementById('wkMe');
    if (!s) { if (btn) btn.remove(); var staleMenu = document.getElementById('wkMeMenu'); if (staleMenu) staleMenu.remove(); return; }
    if (!btn) {
      btn = document.createElement('button'); btn.type = 'button'; btn.id = 'wkMe'; btn.className = 'wk-me';
      header.appendChild(btn);
      var menu = document.createElement('div'); menu.className = 'wk-me-menu'; menu.id = 'wkMeMenu'; menu.hidden = true; header.appendChild(menu);
      btn.addEventListener('click', function (e) { e.stopPropagation(); renderMenu(); menu.hidden = !menu.hidden; });
      if (!meMenuDismiss1288) {
        meMenuDismiss1288 = true;
        document.addEventListener('click', function (e) { var current = document.getElementById('wkMeMenu'); if (current && !current.contains(e.target)) current.hidden = true; });
      }
    }
    var pend = []; try { pend = pendingInfo(); } catch (e) {}
    var sync = s.role === 'guest' ? '' : (syncState === 'saving' ? '☁ …' : pend.length ? '☁ ↑' + pend.length : syncState === 'error' || contentLoadStatus === 'error' ? '⚠' : contentLoadStatus === 'partial' ? '☁ ≈' : contentLoadStatus === 'empty' || contentLoadStatus === 'pending' ? '☁ ?' : contentLoadStatus === 'loading' ? '☁ …' : '☁ ✓');
    btn.style.setProperty('--c', s.role === 'guest' ? '#94a3b8' : colorOf(s.login));
    btn.innerHTML = '<span class="wk-ava' + (s.role !== 'guest' && avGet(s.login) ? ' has-img' : '') + '">' + avInner(s) + '</span><span class="wk-me-name">' + esc(s.name) + '</span><span class="wk-sync" title="' + esc(pend.length ? 'Ещё не отправлено в облако: ' + pend.join('; ') : contentLoadStatus === 'error' ? 'Ошибка загрузки статей — смотри диагностику' : contentLoadStatus === 'partial' ? 'Статьи загружены не полностью' : syncState === 'error' ? 'Не удалось сохранить в облако — повторю попытку' : 'Данные синхронизированы') + '">' + sync + '</span>';
  }
  window.__wikiRenderMe = function () { renderMe(); };
  function renderMenu() {
    var menu = document.getElementById('wkMeMenu'); if (!menu) return;
    var s = session(); if (!s) return;
    var roleText = s.role === 'editor' ? 'Редактор: правит статьи, видит статистику и историю правок, свой прогресс, топ и избранное' : s.role === 'admin' ? 'Администратор: редактор статей и статистика' : s.role === 'guest' ? 'Гость: только просмотр, прогресс до ' + GUEST.progress.chapter + ' главы и ' + GUEST.progress.episode + ' серии' : 'Участник: свой прогресс, избранное и топ';
    var pend2 = []; try { pend2 = pendingInfo(); } catch (e) {}
    menu.innerHTML = '<div><b>' + esc(s.name) + '</b><br><small>' + esc(roleText) + '</small></div>' +
      (s.role === 'guest' ? '' : pend2.length ? '<div class="wk-pend"><b>⬆ Ожидают отправки</b><ul>' + pend2.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul><button type="button" data-me="sendnow">Отправить сейчас</button></div>' : '<div class="wk-pend ok">☁ Нет отмеченных неотправленных правок (это не сверка с ПК)</div>') +
      '<button type="button" data-me="sync-check">☁ Загрузить последнюю облачную версию</button>' +
      (!PHONE_READ_ONLY && canEditRole(s.role) ? '<button type="button" data-me="pc-reconcile">↔ Сверить статьи и фото этого ПК с Firebase</button>' : '') +
      (!PHONE_READ_ONLY && canEditRole(s.role) ? '<button type="button" data-me="article-diagnostics">Диагностика сохранения</button>' : '') +
      (!PHONE_READ_ONLY && canEditRole(s.role) ? '<button type="button" data-me="article-draft">Скачать резервную копию правок</button>' : '') +
      (contentLoadStatus === 'error' ? '<div class="wk-pend">⚠ Загрузка статей: ' + esc((contentDiagnostics().code || 'ошибка').slice(0, 85)) + '</div>' : '') +
      (contentLoadStatus === 'partial' ? '<div class="wk-pend">⚠ Некоторые статьи отсутствуют в облаке. Локальные сохранены.</div>' : '') +
      (canEditRole(s.role) ? '<button type="button" data-me="article-migration1567">Обновить статьи из data.json</button>' : '') +
      (canEditRole(s.role) ? '<button type="button" data-me="backups">🗄 Копии в облаке</button>' : '') +
      (canEditRole(s.role) ? '<button type="button" data-me="editor">✏️ Открыть редактор статей</button>' : '') +
      (canEditRole(s.role) && lsGet(CONFLICT_KEY) ? '<button type="button" data-me="conflicts">Скачать конфликтующие версии (JSON)</button>' : '') +
      (!PHONE_READ_ONLY && s.role === 'admin' ? '<button type="button" data-me="regs">👥 Новые участники</button>' : '') +
      (!PHONE_READ_ONLY && s.role === 'admin' ? '<button type="button" data-me="replace">☁️ Заменить статьи в облаке из файла</button>' : '') +
      (!PHONE_READ_ONLY && s.role !== 'guest' ? '<button type="button" data-me="photo">🖼️ Сменить фото</button>' : '') +
      (canEditRole(s.role) ? ACCOUNTS.filter(function (a) { return a.login !== s.login && a.login !== 'dima' && a.role !== 'guest' && !a.reg; }).map(function (a) { return '<button type="button" data-me="photo-of" data-login="' + esc(a.login) + '">🖼️ Фото: ' + esc(a.name) + '</button>'; }).join('') : '') +
      '<button type="button" data-me="switch">🔁 Сменить учётку</button><button type="button" data-me="logout">🚪 Выйти</button>';
    menu.querySelectorAll('[data-me]').forEach(function (b) {
      b.addEventListener('click', function () {
        menu.hidden = true;
        var act = b.getAttribute('data-me');
        if (act === 'editor' && typeof window.openWikiEditor === 'function') window.openWikiEditor();
        if (act === 'replace') toast('Полная замена облака отключена для защиты статей. Используй резервные копии или редактор.');
        if (act === 'sendnow') { toast('Отправляю…'); sendNow().then(function () { var p3 = []; try { p3 = pendingInfo(); } catch (e) {} toast(p3.length ? 'Не всё отправилось: ' + p3.join('; ') : 'Всё отправлено в облако.'); }); }
        if (act === 'sync-check') { toast('Загружаю статьи из Firebase…'); retryCloudContent(true); }
        if (act === 'pc-reconcile') reconcilePcWithCloud();
        if (act === 'article-migration1567') openArticleMigration1567();
        if (act === 'backups') backupsDialog();
        if (act === 'conflicts') exportCloudConflicts();
        if (act === 'article-diagnostics') showArticleDiag1246();
        if (act === 'article-draft') exportArticleDraft1245();
        if (act === 'regs') regAdminOpen();
        if (act === 'photo') avatarDialog();
        if (act === 'photo-of') { var a2 = account(b.getAttribute('data-login')); if (a2) avatarDialog({ login: a2.login, name: a2.name }); }
        if (act === 'logout' || act === 'switch') logout();
      });
    });
  }

  /* ---------- окно входа ---------- */
  var pickedLogin = '';
  function showLogin(message) {
    var box = document.getElementById('wkLogin');
    if (!box) {
      box = document.createElement('div'); box.id = 'wkLogin'; box.className = 'wk-login'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true');
      box.innerHTML = '<div class="wk-login-card"><h2>⚓ One Piece Wiki</h2><p>Кто сегодня на палубе? Выберите свою учётку.</p>' +
        '<div class="wk-login-grid">' + ACCOUNTS.filter(function (a) { return !a.reg; }).map(function (a) {
          return '<button type="button" class="wk-acc" data-login="' + esc(a.login) + '" style="--c:' + esc(a.color) + '"><span class="wk-ava">' + esc(a.name[0]) + '</span><span><b>' + esc(a.name) + '</b><small>' + (a.role === 'admin' ? 'администратор' : a.role === 'editor' ? 'редактор' : 'участник') + '</small></span></button>';
        }).join('') + '</div>' +
        '<form class="wk-login-pass" hidden><input type="password" autocomplete="current-password" placeholder="Пароль" aria-label="Пароль"><button class="wk-btn" type="submit">Войти</button></form>' +
        '<div class="wk-login-err" aria-live="polite"></div><div class="wk-login-busy">Подключаюсь…</div>' +
        '<div class="wk-reg"><button type="button" class="wk-reg-toggle">✨ Новый участник<small>регистрация по имени и паролю · вход для уже зарегистрированных</small></button>' +
        '<form class="wk-reg-form" hidden><div class="wk-reg-tabs"><button type="button" data-m="new" class="on">Регистрация</button><button type="button" data-m="in">Вход</button></div>' +
        '<input name="n" type="text" maxlength="24" placeholder="Твоё имя" autocomplete="username" aria-label="Имя"><input name="p" type="password" placeholder="Пароль (от 6 символов)" autocomplete="new-password" aria-label="Пароль"><button class="wk-btn" type="submit">Зарегистрироваться</button></form></div>' +
        '<button type="button" class="wk-login-guest">👀 Войти как гость<small>статьи только для чтения · свой прогресс по главам и сериям хранится в этом браузере</small></button></div>';
      document.body.appendChild(box);
      var form = box.querySelector('form'), input = form.querySelector('input');
      box.querySelectorAll('.wk-acc').forEach(function (b) {
        b.addEventListener('click', function () {
          pickedLogin = b.getAttribute('data-login');
          box.querySelectorAll('.wk-acc').forEach(function (x) { x.classList.toggle('is-picked', x === b); });
          form.hidden = false; input.value = ''; setErr(''); input.focus();
        });
      });
      form.addEventListener('submit', function (e) { e.preventDefault(); if (pickedLogin && input.value) loginWithPassword(pickedLogin, input.value); });
      box.querySelector('.wk-login-guest').addEventListener('click', loginGuest);
      var rf = box.querySelector('.wk-reg-form'), rmode = 'new';
      box.querySelector('.wk-reg-toggle').addEventListener('click', function () { rf.hidden = !rf.hidden; if (!rf.hidden) rf.querySelector('[name=n]').focus(); });
      rf.querySelectorAll('.wk-reg-tabs button').forEach(function (tb) { tb.addEventListener('click', function () { rmode = tb.getAttribute('data-m'); rf.querySelectorAll('.wk-reg-tabs button').forEach(function (x) { x.classList.toggle('on', x === tb); }); rf.querySelector('[type=submit]').textContent = rmode === 'new' ? 'Зарегистрироваться' : 'Войти'; rf.querySelector('[name=p]').setAttribute('autocomplete', rmode === 'new' ? 'new-password' : 'current-password'); }); });
      rf.addEventListener('submit', function (e) { e.preventDefault(); registerNew(rf.querySelector('[name=n]').value, rf.querySelector('[name=p]').value, rmode); });
    }
    box.hidden = false; setBusy(false); setErr(message || '');
  }
  function hideLogin() { var b = document.getElementById('wkLogin'); if (b) b.hidden = true; }
  function setErr(t) { var e = document.querySelector('#wkLogin .wk-login-err'); if (e) e.textContent = t; }
  function setBusy(on) { var b = document.getElementById('wkLogin'); if (b) b.classList.toggle('is-busy', !!on); document.querySelectorAll('#wkLogin button, #wkLogin input').forEach(function (x) { x.disabled = !!on; }); }
  function authError(e) {
    var c = (e && e.code) || '';
    if (/invalid-credential|wrong-password|user-not-found|invalid-email|invalid-login/.test(c)) return 'Неверный пароль.';
    if (/too-many-requests/.test(c)) return 'Слишком много попыток. Подождите немного.';
    if (/network/.test(c)) return 'Нет соединения с интернетом.';
    if (/operation-not-allowed|admin-restricted/.test(c)) return 'Этот способ входа не включён в настройках Firebase.';
    return 'Не получилось войти: ' + (c || (e && e.message) || 'неизвестная ошибка');
  }

  /* ---------- Firebase ---------- */
  var fb = null, app = null, auth = null, db = null, me = null; // me = {uid, login, name, role}
  window.__wkFirebase = function () { return { fb: fb, app: app, db: db, auth: auth, me: me }; };
  var sdkPending1111 = null;
  function loadSDK() {
    if (sdkPending1111) return sdkPending1111;
    if (fb && app && auth && db) return Promise.resolve(fb);
    sdkPending1111 = Promise.all([import(SDK + 'firebase-app.js'), import(SDK + 'firebase-auth.js'), import(SDK + 'firebase-firestore.js')]).then(function (m) {
      fb = { app: m[0], auth: m[1], fs: m[2] };
      if (PHONE_READ_ONLY) {
        // Разрешённые пути: собственная колода (только через транзакцию),
        // обмены и аукцион, а также первоначальная регистрация игрока.
        // Это предохранитель приложения, НЕ проверка устройства на сервере.
        var rawFS = fb.fs, guardedFS = Object.assign({}, rawFS);
        function mobileWriteDenied() {
          return Promise.reject(new Error('phone-read-only: записи статей и настроек с телефона запрещены'));
        }
        function docPath(ref) { return ref && typeof ref.path === 'string' ? ref.path : ''; }
        function ownTop(ref) { return !!(me && docPath(ref) === 'tops/' + me.uid); }
        function ownPush1192(ref, data) {
          var uid = auth && auth.currentUser && auth.currentUser.uid;
          return !!(uid && docPath(ref) === 'push/' + uid && data && typeof data === 'object'
            && Object.keys(data).every(function(k) { return ['tokens','email','readyAt','voyage1190','voyage1190Tokens','build1191Tokens','repair1191Tokens','boss1191Tokens','ship1192Tokens','devices1192'].indexOf(k) >= 0; }));
        }
        function gameDoc(ref) { return /^(trades|market)\/[^/]+$/.test(docPath(ref)); }
        function gameCollection(ref) { return /^(trades|market)$/.test(docPath(ref)); }
        function ownRegistration(ref, data) {
          var uid = auth && auth.currentUser && auth.currentUser.uid;
          return !!(uid && docPath(ref) === 'people/' + uid && data && data.uid === uid);
        }
        function ownPersonal(ref, data) {
          if (!(me && docPath(ref) === 'users/' + me.uid && data && typeof data === 'object')) return false;
          if (Object.keys(data).some(function (k) { return k !== 'keys' && k !== 'updatedAt'; })) return false;
          var kk = data.keys; return !!kk && typeof kk === 'object' && Object.keys(kk).every(function (k) { return PERSONAL_KEYS.indexOf(k) >= 0; });
        }
        guardedFS.setDoc = function (ref, data, options) {
          if (ownPush1192(ref, data) || gameDoc(ref) || ownRegistration(ref, data) || ownPersonal(ref, data)) return rawFS.setDoc(ref, data, options);
          return mobileWriteDenied();
        };
        guardedFS.addDoc = function (ref, data) {
          return gameCollection(ref) ? rawFS.addDoc(ref, data) : mobileWriteDenied();
        };
        guardedFS.updateDoc = function (ref) {
          return gameDoc(ref) ? rawFS.updateDoc.apply(null, arguments) : mobileWriteDenied();
        };
        guardedFS.deleteDoc = function (ref) {
          return gameDoc(ref) ? rawFS.deleteDoc(ref) : mobileWriteDenied();
        };
        guardedFS.writeBatch = function () {
          var batch = rawFS.writeBatch.apply(null, arguments), rejected = false;
          var wrapper = {
            set: function (ref, data, options) {
              if (!gameDoc(ref)) rejected = true;
              else batch.set(ref, data, options);
              return wrapper;
            },
            update: function (ref) {
              if (!gameDoc(ref)) rejected = true;
              else batch.update.apply(batch, arguments);
              return wrapper;
            },
            delete: function (ref) {
              if (!gameDoc(ref)) rejected = true;
              else batch.delete(ref);
              return wrapper;
            },
            commit: function () { return rejected ? mobileWriteDenied() : batch.commit(); }
          };
          return wrapper;
        };
        guardedFS.runTransaction = function (database, fn, options) {
          return rawFS.runTransaction(database, function (tx) {
            var blocked = function () { throw new Error('phone-read-only: транзакция запрещена'); };
            var guard = {
              get: function (ref) { return tx.get(ref); },
              set: function (ref, data, options) {
                var keys = data && Object.keys(data);
                var deckOnly = keys && keys.indexOf('deck') !== -1 && keys.every(function (key) {
                  return ['login', 'name', 'deck', 'deckAt', 'deckBest', 'deckBestAt', 'deckPrev', 'deckPrevAt', 'shipBest', 'shipBestAt'].indexOf(key) >= 0;
                });
                if (ownPush1192(ref, data) && options && options.merge === true) return tx.set(ref, data, options);
                if (ownTop(ref) && deckOnly && options && options.merge === true) return tx.set(ref, data, options);
                if (gameDoc(ref)) return tx.set(ref, data, options);
                return blocked();
              },
              update: function (ref) {
                if (gameDoc(ref)) return tx.update.apply(tx, arguments);
                return blocked();
              },
              delete: function (ref) {
                if (gameDoc(ref)) return tx.delete(ref);
                return blocked();
              }
            };
            return fn(guard);
          }, options);
        };
        fb.fs = guardedFS;
      }
      app = fb.app.initializeApp(CFG.firebase);
      auth = fb.auth.getAuth(app);
      db = fb.fs.getFirestore(app);
      var emu = window.__WK_FIREBASE_EMULATOR;
      if (emu) { try { fb.auth.connectAuthEmulator(auth, 'http://' + emu.host + ':' + emu.authPort); fb.fs.connectFirestoreEmulator(db, emu.host, emu.firestorePort); } catch (e) {} }
      return fb;
    }).then(function (v) { sdkPending1111 = null; return v; }, function (err) { sdkPending1111 = null; fb = null; throw err; });
    return sdkPending1111;
  }
  function emailOf(login) { return login + '@' + (CFG.emailDomain || 'op-wiki.app'); }
  function loginWithPassword(login, pass) {
    setBusy(true); setErr('');
    loadSDK().then(function () { return fb.auth.signInWithEmailAndPassword(auth, emailOf(login), pass); })
      .catch(function (e) { setBusy(false); setErr(authError(e)); });
  }
  function loginGuest() {
    setBusy(true); setErr('');
    loadSDK().then(function () { return fb.auth.signInAnonymously(auth); })
      .catch(function (e) { setBusy(false); setErr(authError(e)); });
  }
  function logout() {
    var finish = function () {
      quietSet(SESSION_KEY, null);
      PERSONAL_KEYS.forEach(function (k) { quietSet(k, null); });
      try { sessionStorage.clear(); } catch (e) {}
      location.reload();
    };
    var owner=me && me.uid;
    flushAll().then(async function () {
      if(owner && lsGet(PENDING_KEY)) {
        await ensureArticleDraft1245();
        var m=readJSON(DRAFT_OWNER1245,null);
        if(!m || m.uid!==owner || !draftState1245 || draftState1245.uid!==owner || !draftState1245.entry || draftState1245.entry.token!==m.token) throw writeError1242('article-draft-not-secure');
      }
      draftReady1245=false;
      return auth ? fb.auth.signOut(auth) : null;
    }).then(finish,function(e){toast('Выход остановлен: резервная копия правок не подтверждена ('+String(e.code||e.message)+'). Скачай JSON правок.',{label:'Скачать',run:exportArticleDraft1245},20000);});
  }
  /* ---------- новые участники ---------- */
  var pendingRegName = '';
  var TRL = { 'а': 'a', 'б': 'b', 'в': 'v', 'г': 'g', 'ґ': 'g', 'д': 'd', 'е': 'e', 'ё': 'e', 'є': 'e', 'ж': 'zh', 'з': 'z', 'и': 'i', 'і': 'i', 'ї': 'i', 'й': 'y', 'к': 'k', 'л': 'l', 'м': 'm', 'н': 'n', 'о': 'o', 'п': 'p', 'р': 'r', 'с': 's', 'т': 't', 'у': 'u', 'ф': 'f', 'х': 'h', 'ц': 'c', 'ч': 'ch', 'ш': 'sh', 'щ': 'sch', 'ъ': '', 'ы': 'y', 'ь': '', 'э': 'e', 'ю': 'yu', 'я': 'ya' };
  function slugOf(name) { var o = ''; String(name || '').toLowerCase().split('').forEach(function (c) { o += TRL[c] != null ? TRL[c] : c; }); return o.replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 20); }
  function regColor(login) {
    var h = 0, i; for (i = 0; i < login.length; i++) h = (h * 31 + login.charCodeAt(i)) % 360;
    var l = .62, a = .65 * Math.min(l, 1 - l), f = function (n) { var k = (n + h / 30) % 12, c = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1); return ('0' + Math.round(255 * c).toString(16)).slice(-2); };
    return '#' + f(0) + f(8) + f(4);
  }
  function addReg(login, name, uid, at) {
    if (!login) return; var ex = account(login);
    if (ex) { if (ex.reg) { if (name) ex.name = name; if (uid) ex.uid = uid; } return; }
    ACCOUNTS.push({ login: login, name: name || login, color: regColor(login), role: 'member', reg: true, gender: '', uid: uid || '', at: at || '' });
  }
  function loadPeople() {
    if (!db) return Promise.resolve();
    return fb.fs.getDocs(fb.fs.collection(db, 'people')).then(function (qs) { qs.forEach(function (d) { var x = d.data(); if (x && x.login) addReg(x.login, x.name, x.uid || d.id, x.createdAt); }); }).catch(function (e) { console.warn('Люди:', e); });
  }
  function checkBanned(u) {
    if (!u.reg || !db) return Promise.resolve(true);
    return fb.fs.getDoc(fb.fs.doc(db, 'banned', u.uid)).then(function (snap) {
      if (!me || me.uid !== u.uid || !auth.currentUser || auth.currentUser.uid !== u.uid) return false;
      if (!snap.exists()) return true;
      quietSet(SESSION_KEY, null); return fb.auth.signOut(auth).then(function () { showLogin('Эта учётка удалена администратором.'); return false; });
    }, function () { return true; });
  }
  function regError(e) {
    var c = (e && e.code) || '';
    if (/email-already-in-use/.test(c)) return 'Такое имя уже занято. Если это ты, нажми «Вход» и введи пароль. Иначе добавь к имени цифру или фамилию.';
    if (/weak-password/.test(c)) return 'Пароль слишком короткий: нужно от 6 символов.';
    if (/operation-not-allowed|admin-restricted/.test(c)) return 'Регистрация выключена в настройках Firebase.';
    return authError(e);
  }
  function registerNew(name, pass, mode) {
    name = String(name || '').replace(/\s+/g, ' ').trim().slice(0, 24);
    var login = slugOf(name), taken = account(login);
    if (!login) { setErr('Имя должно содержать буквы или цифры.'); return; }
    if (['guest', 'admin', 'anonymous'].indexOf(login) >= 0 || (taken && !taken.reg)) { setErr('Это имя занято основной учёткой. Выбери другое.'); return; }
    if (mode === 'in') { loginWithPassword(login, pass); return; }
    if (String(pass || '').length < 6) { setErr('Пароль: от 6 символов.'); return; }
    setBusy(true); setErr(''); pendingRegName = name;
    loadSDK().then(function () { return fb.auth.createUserWithEmailAndPassword(auth, emailOf(login), pass); })
      .then(function (cred) {
        try { fb.auth.updateProfile(cred.user, { displayName: name }); } catch (e) {}
        return fb.fs.setDoc(fb.fs.doc(db, 'people', cred.user.uid), { uid: cred.user.uid, login: login, name: name, createdAt: new Date().toISOString() }).catch(function (e) { console.warn('people:', e); });
      })
      .catch(function (e) { pendingRegName = ''; setBusy(false); setErr(regError(e)); });
  }
  function regAdminOpen() {
    if (!me || me.role !== 'admin') return;
    var old = document.getElementById('wkRegAdmin'); if (old) old.remove();
    var ov = document.createElement('div'); ov.id = 'wkRegAdmin'; ov.className = 'wk-reg-ov'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true');
    function paint(msg) {
      var list = ACCOUNTS.filter(function (a) { return a.reg; });
      ov.innerHTML = '<div class="wk-reg-box"><header><h3>Новые участники</h3><button type="button" data-ra="close" aria-label="Закрыть">✕</button></header>' +
        (list.length ? '<ul>' + list.map(function (a) { return '<li><span class="wk-reg-dot" style="background:' + esc(a.color) + '"></span><b>' + esc(a.name) + '</b><small>' + esc(a.login) + (a.at ? ' · ' + new Date(a.at).toLocaleDateString('ru-RU') : '') + '</small><button type="button" data-ra="del" data-login="' + esc(a.login) + '">Удалить</button></li>'; }).join('') + '</ul>' : '<p>Новых участников пока нет.</p>') +
        '<p class="wk-reg-note">Удаление стирает их данные (топы, колоду, лоты) и закрывает доступ: войти они больше не смогут. Сама запись входа остаётся в Firebase Console → Authentication, её можно убрать там.</p><div class="wk-reg-msg" aria-live="polite">' + esc(msg || '') + '</div></div>';
    }
    paint(''); document.body.appendChild(ov);
    ov.addEventListener('click', function (e) {
      if (e.target === ov) { ov.remove(); return; }
      var b = e.target.closest && e.target.closest('[data-ra]'); if (!b) return;
      if (b.getAttribute('data-ra') === 'close') { ov.remove(); return; }
      var a = account(b.getAttribute('data-login')); if (!a || !a.reg || !a.uid) { paint('Не нашёл идентификатор учётки. Обнови страницу.'); return; }
      if (!window.confirm('Удалить участника «' + a.name + '»? Его данные будут стёрты, вход закрыт.')) return;
      b.disabled = true; deleteReg(a).then(function () { paint('Удалено: ' + a.name); }, function (er) { paint('Не получилось: ' + ((er && er.code) || (er && er.message) || 'ошибка') + '. Проверь, что правила Firebase обновлены.'); });
    });
  }
  function deleteReg(a) {
    var del = function (col) { return fb.fs.deleteDoc(fb.fs.doc(db, col, a.uid)).catch(function () {}); };
    return fb.fs.setDoc(fb.fs.doc(db, 'banned', a.uid), { uid: a.uid, login: a.login, name: a.name, at: new Date().toISOString(), by: me.login })
      .then(function () { return Promise.all([del('people'), del('tops'), del('users'), del('push')]); })
      .then(function () { return fb.fs.getDocs(fb.fs.collection(db, 'market')); })
      .then(function (qs) { var jobs = []; qs.forEach(function (d) { var x = d.data() || {}; if (x.seller === a.login) jobs.push(fb.fs.deleteDoc(d.ref).catch(function () {})); }); return Promise.all(jobs); })
      .then(function () { var i = ACCOUNTS.indexOf(a); if (i >= 0) ACCOUNTS.splice(i, 1); try { delete topsCache.byLogin[a.login]; quietSet(TOPS_CACHE_KEY, JSON.stringify(topsCache)); } catch (e) {} });
  }
  function resolveUser(user) {
    if (!user) return null;
    if (user.isAnonymous) return { uid: user.uid, login: 'guest', name: GUEST.name, role: 'guest' };
    var email = String(user.email || '').toLowerCase();
    var acc = ACCOUNTS.find(function (a) { return emailOf(a.login).toLowerCase() === email; });
    if (acc) return { uid: user.uid, login: acc.login, name: acc.name, role: acc.role === 'admin' || acc.role === 'editor' ? acc.role : 'member', reg: !!acc.reg };
    var dom = '@' + (CFG.emailDomain || 'op-wiki.app').toLowerCase();
    if (email.length > dom.length && email.slice(-dom.length) === dom) {
      var lg = email.slice(0, -dom.length), nm = pendingRegName || user.displayName || lg;
      addReg(lg, nm, user.uid, '');
      return { uid: user.uid, login: lg, name: nm, role: 'member', reg: true };
    }
    return null;
  }

  /* ---------- общий цикл запуска ---------- */
  /* v1203: start independent reads together, preserve the pending-write barrier. */
  var bootStarted1203 = false, bootEpoch1203 = 0;
  var personalProgressUid1323 = '';
  window.__wikiCloud.personalProgressReady1323 = function () { var u=session(); return !!(u && me && u.uid===me.uid && u.uid===personalProgressUid1323); };
  function boot() {
    if (bootStarted1203) return;
    bootStarted1203 = true;
    applyRoleAttrs();
    if (!session()) showLogin();
    loadSDK().then(function () {
      fb.auth.onAuthStateChanged(auth, function (user) {
        var epoch = ++bootEpoch1203;
        personalProgressUid1323 = '';
        stopCloudWatch1287(); backsFlight1287 = null; backsWriteState1287 = {count:0};
        var u = resolveUser(user);
        if (user && !u) { fb.auth.signOut(auth); showLogin('Эта учётка не входит в список участников вики.'); return; }
        if (!u) { draftReady1245=false; articleDiag1246=null; var diagClosed=document.getElementById('wkArticleDiag1246');if(diagClosed)diagClosed.remove(); personalSwitch1110(null); me = null; quietSet(SESSION_KEY, null); applyRoleAttrs(); showLogin(); return; }
        var prev = session();
        draftReady1245=false; articleDiag1246=null; var diagDialog=document.getElementById('wkArticleDiag1246');if(diagDialog)diagDialog.remove(); clearTimeout(contentTimer); contentTimer=0; articleReceipt1244=null;
        personalSwitch1110(u); me = u;
        quietSet(SESSION_KEY, JSON.stringify(u));
        hideLogin(); applyRoleAttrs();
        function current() { return epoch === bootEpoch1203 && me && me.uid === u.uid; }
        var switched = !prev || prev.uid !== u.uid;
        var hasPending = false;
        var bootTops1111 = null, bootTopsAt1111 = 0;
        // Check the ban before starting the write or the reads. A failed ban read
        // retains the existing offline policy of checkBanned.
        checkBanned(u).then(function (ok) {
          if (!ok || !current()) return null;
          // People is independent of the pending article write and the other reads.
          var people = loadPeople();
          return prepareArticleDraft1245(u,prev,current).then(function(prepared){
          if(!prepared || !current()) return null;
          hasPending=!!lsGet(PENDING_KEY) && canEditRole(u.role);
          var first = hasPending ? flushContent().then(function (wrote) {
            if (!current()) return;
            if (lsGet(PENDING_KEY)) toast('Есть правки, которые ещё не дошли до облака. Они сохранены в этом браузере.');
            else if (wrote && articleWrite1242 && articleWrite1242.state==='committed') toast('Неотправленные правки проверены на сервере ✓');
            else if (wrote) toast('Запись принята; проверь актуальную версию статьи.');
            else toast('Новых изменений для Firebase не обнаружено.');
          }) : Promise.resolve();
          return first.then(function () {
            if (!current()) return null;
            return Promise.all([
              syncContent().catch(function (e) { if (current()) cloudLoadFailed(e, true); return false; }),
              syncPersonal(switched).then(function (changed) { if (current()) personalProgressUid1323 = u.uid; return changed; }).catch(function (e) { console.warn('Личные данные не загружены, локальные не стираю:', e); return false; }),
              loadAllTops(function (qs) { if (current()) { bootTops1111 = qs; bootTopsAt1111 = Date.now(); } }),
              people
            ]);
          });
          });
        }).then(function (r) {
          if (!r || !current()) return;
          var reload = r[0] || r[1];
          if (reload) {
            if (reloadOnce('boot:' + u.uid + ':' + (r[0] ? 'c' + lastSyncVersion : '') + (r[1] ? 'p' : ''))) return;
            toast('Данные обновлены, повторная автоматическая перезагрузка остановлена. При необходимости обнови страницу вручную.');
          }
          startStats();
          if (typeof window.__wikiRefreshCabinTabs === 'function') window.__wikiRefreshCabinTabs(true);
          window.dispatchEvent(new CustomEvent('wiki:cloud-ready', { detail: u }));
          watchCloud(); try { loadSharedAvatars(Date.now() - bootTopsAt1111 <= 10000 ? bootTops1111 : null); } catch (e) {} watchPersonal();
        }).catch(function (e) {
          if (!current()) return;
          console.warn('Облако:', e);
          if (String(e && e.message || '').indexOf('content') >= 0 || String(e && e.message || '').indexOf('record') >= 0)
            toast('Статьи из облака не загружены полностью. Локальную копию не заменяю. Проверь соединение и обнови страницу.', null, 11000);
          startStats();
        });
      });
    }).catch(function (e) {
      bootStarted1203 = false;
      console.warn('Не удалось загрузить Firebase:', e);
      if (!session()) showLogin('Не удалось подключиться к облаку. Проверьте интернет и обновите страницу.');
      else toast('Облако недоступно — работаю с сохранённой копией.');
    });
  }
  function reloadOnce(tag) {
    var key = 'wkReloadedFor';
    try { if (sessionStorage.getItem(key) === tag) return false; sessionStorage.setItem(key, tag); } catch (e) {}
    location.reload(); return true;
  }

  /* =========================================================
     СТАТЬИ В ОБЛАКЕ
     records/{type~id} = { type, id, json, updatedAt }
     content/meta = { version, updatedAt, updatedBy, order(json), extra(json) }
     ========================================================= */
  function localSnapshot() {
    var s = readJSON(STORAGE_KEY, null);
    if (s && s.collections) return s;
    try { var node = document.getElementById('wikiEmbeddedBackup'); var d = node ? JSON.parse(node.textContent || '{}') : null; if (d && d.collections) return d; } catch (e) {}
    return null;
  }
  function contentOf(snap) {
    return {
      collections: snap.collections || {},
      accentSettings: snap.accentSettings || {},
      rewardRankColors: snap.rewardRankColors || {},
      customAchievements: Array.isArray(snap.customAchievements) ? snap.customAchievements : [],
      hiddenFruitIds: Array.isArray(snap.hiddenFruitIds) ? snap.hiddenFruitIds : [],
      medalArt: snap.medalArt && typeof snap.medalArt === 'object' ? snap.medalArt : {}
    };
  }
  function recId(type, id) { return type + '~' + String(id).replace(/\//g, '_'); }
  var lastSyncVersion = '';

  /* v617: большие картинки медалей (data:URL) не помещались в content/meta (лимит документа ~1 МБ) и вся отправка падала. Теперь они лежат отдельными документами content/img_* */
  var IMG_MIN = 40000;
  function imgId(s) { var h1 = 5381, h2 = 52711, i, c; for (i = 0; i < s.length; i++) { c = s.charCodeAt(i); h1 = ((h1 * 33) ^ c) >>> 0; h2 = ((h2 * 33) ^ c) >>> 0; } return h1.toString(36) + h2.toString(36) + s.length.toString(36); }
  function extraOut(extra, ops) {
    var e = JSON.parse(JSON.stringify(extra || {})), m = e.medalArt;
    if (m && typeof m === 'object') Object.keys(m).forEach(function (k) {
      var v = m[k];
      if (typeof v === 'string' && v.length > IMG_MIN && v.length < 900000 && v.indexOf('data:') === 0) { var id = imgId(v); ops.push({ ref: fb.fs.doc(db, 'content', 'img_' + id), data: { kind: 'medalimg', id: id, d: v } }); m[k] = 'cloud:' + id; }
    });
    return JSON.stringify(e);
  }
  /* большие картинки при загрузке уменьшаем до 192 px: в облаке остаётся оригинал, а в браузере (лимит ~5 МБ) не копится десяток мегабайт */
  function shrinkImg(u) {
    return new Promise(function (res) {
      if (typeof u !== 'string' || u.indexOf('data:image') !== 0 || u.length < 60000) return res(u);
      var done = false, fin = function (v) { if (!done) { done = true; res(v); } };
      setTimeout(function () { fin(u); }, 5000);
      try {
        var im = new Image();
        im.onload = function () {
          try {
            var sc = Math.min(1, 192 / Math.max(im.width, im.height)), c = document.createElement('canvas');
            c.width = Math.max(1, Math.round(im.width * sc)); c.height = Math.max(1, Math.round(im.height * sc));
            c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
            var o = ''; try { o = c.toDataURL('image/webp', 0.88); } catch (e) {} if (o.indexOf('data:image/webp') !== 0) o = c.toDataURL('image/png');
            fin(o.length < u.length ? o : u);
          } catch (e) { fin(u); }
        };
        im.onerror = function () { fin(u); }; im.src = u;
      } catch (e) { fin(u); }
    });
  }
  function shrinkExtra(extra) {
    var m = extra && extra.medalArt; if (!m || typeof m !== 'object') return Promise.resolve(extra);
    var keys = Object.keys(m).filter(function (k) { return typeof m[k] === 'string' && m[k].indexOf('data:image') === 0 && m[k].length >= 60000; });
    return Promise.all(keys.map(function (k) { return shrinkImg(m[k]).then(function (v) { m[k] = v; }); })).then(function () { return extra; });
  }
  function resolveExtra(meta) {
    var extra = {}; try { extra = JSON.parse(meta.extra || '{}') || {}; } catch (e) {}
    var m = extra.medalArt; if (!m || typeof m !== 'object') return Promise.resolve(extra);
    var need = Object.keys(m).filter(function (k) { return typeof m[k] === 'string' && m[k].indexOf('cloud:') === 0; });
    if (!need.length) return shrinkExtra(extra);
    return fb.fs.getDocsFromServer(fb.fs.query(fb.fs.collection(db, 'content'), fb.fs.where('kind', '==', 'medalimg'))).then(function (qs) {
      var by = {}; qs.forEach(function (d) { var x = d.data() || {}; if (x.id && x.d) by[x.id] = x.d; });
      need.forEach(function (k) {
        var id = m[k].slice(6);
        if (by[id]) { m[k] = by[id]; return; }
        // Повреждённая ссылка на фото не должна блокировать ВСЕ статьи.
        var old = readJSON(CONTENT_KEY, null), oldArt = old && old.data && old.data.medalArt;
        if (oldArt && typeof oldArt[k] === 'string' && oldArt[k].indexOf('data:image') === 0) m[k] = oldArt[k];
        else delete m[k];
        console.warn('Cloud medal image unavailable:', id);
      });
      return shrinkExtra(extra);
    });
  }
  /* Облачный счётчик records мог быть ошибочным в старых HTML: успешный
     серверный getDocsFromServer возвращает полный QuerySnapshot или ошибку,
     а не «часть документов». Для проверки полноты надёжнее сверять meta.order.
     При подозрении на потерю документов сохраняем локальную копию. */
  var contentLoadStatus = 'idle', cloudRetryTimer = 0, cloudRetryCount = 0, cloudRetryBusy = null;
  var CLOUD_DIAG_KEY = 'wkCloudSyncDiagnosticV2';
  function contentDiagnostics() { return readJSON(CLOUD_DIAG_KEY, {}) || {}; }
  function updateContentStatus(status, data) {
    contentLoadStatus = status;
    var item = Object.assign({ at: new Date().toISOString(), state: status }, data || {});
    quietSet(CLOUD_DIAG_KEY, JSON.stringify(item));
    window.__wkCloudSyncDiagnostic = item;
    try { renderMe(); } catch (e) {}
  }
  window.__wkCloudSyncStatus = contentDiagnostics;
  /* v1205: validate identity before a remote record can replace the local article cache. */
  function validArticleId1205(id) {
    return (typeof id === 'string' && id.trim() !== '' && id === id.trim()) ||
      (typeof id === 'number' && Number.isSafeInteger(id));
  }
  function validArticleCollections1205(collections) {
    if (!collections || typeof collections !== 'object' || Array.isArray(collections)) return false;
    var seen = new Set();
    return TYPES.every(function (t) {
      return Array.isArray(collections[t]) && collections[t].every(function (r) {
        if (!r || typeof r !== 'object' || Array.isArray(r) || !validArticleId1205(r.id)) return false;
        var k = recId(t, r.id);
        if (seen.has(k)) return false;
        seen.add(k); return true;
      });
    });
  }
  function verifyArticleDoc1205(docId, data, parsed, seen) {
    if (!validArticleId1205(parsed.id) || (data.id != null && (!validArticleId1205(data.id) || String(data.id) !== String(parsed.id))) ||
        recId(data.type, parsed.id) !== docId || Object.prototype.hasOwnProperty.call(seen, docId)) {
      throw new Error('invalid-record-identity: ' + docId);
    }
  }
  function recordKeyMap(collections) {
    var out = {};
    TYPES.forEach(function (t) {
      (collections[t] || []).forEach(function (r) { if (r && r.id != null) out[recId(t, r.id)] = true; });
    });
    return out;
  }
  function missingOrdered(order, keys) {
    var missing = [];
    TYPES.forEach(function (t) {
      (Array.isArray(order[t]) ? order[t] : []).forEach(function (rid) {
        var k = recId(t, rid); if (!keys[k]) missing.push(k);
      });
    });
    return missing;
  }
  function syncContent(force) {
    var owner1204 = cacheOwner1204();
    function current1204() { return !!owner1204 && cacheOwner1204() === owner1204; }
    var ref = fb.fs.doc(db, 'content', 'meta');
    updateContentStatus('loading');
    return fb.fs.getDocFromServer(ref).then(function (snap) {
      if (!current1204()) return false;
      if (!snap.exists()) {
        // Удаление и первичный импорт нельзя маскировать под «синхронизировано».
        updateContentStatus('empty', { message: 'В Firestore нет content/meta. Нужна явная первичная загрузка с ПК.' });
        return false;
      }
      var meta = snap.data(), order;
      try { order = JSON.parse(meta.order || '{}'); } catch (e) { throw new Error('invalid-content-order: ' + String(e.message || e)); }
      // Не подменяем несохранённые правки редактора облачной версией.
      if (lsGet(PENDING_KEY) && canEditRole(me.role)) {
        updateContentStatus('pending', { message: 'Локальные правки ожидают отправки' });
        return false;
      }
      var cache = readJSON(CONTENT_KEY, null), cached = cache && cache.data && cache.data.collections;
      if (!force && cached && cache.version === meta.version && !cache.provisional && validRecordMeta1204(meta.version) &&
          validArticleCollections1205(cached) &&
          !missingOrdered(order, recordKeyMap(cached)).length) {
        updateContentStatus('ok', { version: meta.version, records: Object.keys(recordKeyMap(cached)).length, source: 'cache' });
        return false;
      }
      return Promise.all([
        fb.fs.getDocsFromServer(fb.fs.collection(db, 'records')),
        resolveExtra(meta)
      ]).then(function (rr) {
        if (!current1204()) return false;
        var qs = rr[0], extra = rr[1], rmeta = {}, byType = {}, docKeys = {};
        TYPES.forEach(function (t) { byType[t] = []; });
        qs.forEach(function (d) {
          var x = d.data();
          if (!x || TYPES.indexOf(x.type) < 0 || typeof x.json !== 'string') throw new Error('invalid-record: ' + d.id);
          var parsed;
          try { parsed = JSON.parse(x.json); } catch (e) { throw new Error('invalid-record-json: ' + d.id); }
          if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('invalid-record-json: ' + d.id);
          verifyArticleDoc1205(d.id, x, parsed, docKeys);
          byType[x.type].push(parsed);
          docKeys[d.id] = true;
          if (x.updatedAt || x.by) rmeta[d.id] = { by: x.by || '', n: x.byName || '', at: x.updatedAt || '' };
        });
        var missing = missingOrdered(order, docKeys), counterMismatch = typeof meta.records === 'number' && qs.size !== meta.records;
        // В старых версиях meta.records мог быть устаревшим. Если ВСЕ ID из порядка
        // присутствуют, устаревший счётчик не мешает получать статьи.
        if (counterMismatch) console.warn('Cloud records counter differs from server snapshot:', { expected: meta.records, actual: qs.size, missingFromOrder: missing.length });
        var provisional = missing.length > 0;
        if (provisional) {
          // Любые отсутствующие записи дополняем из последней локальной копии,
          // НЕ считаем такую базу полностью синхронизированной и НЕ разрешаем запись.
          var local = cached || (readJSON(STORAGE_KEY, null) || {}).collections || {};
          TYPES.forEach(function (t) {
            var have = {}; byType[t].forEach(function (r) { have[recId(t, r.id)] = true; });
            (Array.isArray(local[t]) ? local[t] : []).forEach(function (r) {
              var k = r && r.id != null ? recId(t, r.id) : '';
              if (k && !have[k]) { byType[t].push(r); have[k] = true; }
            });
          });
        }
        TYPES.forEach(function (t) {
          var pos = {}; (Array.isArray(order[t]) ? order[t] : []).forEach(function (id, i) { pos[id] = i; });
          byType[t].sort(function (a, b) { var pa = pos[a.id], pb = pos[b.id]; return (pa == null ? 1e9 : pa) - (pb == null ? 1e9 : pb); });
        });
        var data = {
          version: 1, updatedAt: meta.updatedAt, updatedBy: meta.updatedBy || '',
          collections: byType, accentSettings: extra.accentSettings || {},
          rewardRankColors: extra.rewardRankColors || {}, customAchievements: extra.customAchievements || [],
          hiddenFruitIds: extra.hiddenFruitIds || [], medalArt: extra.medalArt || {}
        };
        // Контроль версии после ДВУХ отдельных чтений: избегаем смешивания поколений.
        return fb.fs.getDocFromServer(ref).then(function (verifiedMeta) {
          if (!current1204()) return false;
          if (lsGet(PENDING_KEY) && canEditRole(me.role)) { updateContentStatus('pending'); return false; }
          if (!verifiedMeta.exists() || verifiedMeta.data().version !== meta.version)
            throw new Error('cloud-content-changed-during-load');
          var next = { version: provisional ? 'partial:' + meta.version : meta.version, provisional: provisional, data: data };
          if (!validArticleCollections1205(next.data.collections)) throw new Error('invalid-record-collection: inconsistent article identities');
          var storedRaw1209 = storeArticleCache1204(next, rmeta, meta.version);
          lastSyncVersion = String(meta.version);
          var diag = { version: meta.version, records: qs.size, expected: typeof meta.records === 'number' ? meta.records : null,
            missing: missing.slice(0, 12), missingTotal: missing.length, counterMismatch: counterMismatch };
          updateContentStatus(provisional ? 'partial' : 'ok', diag);
          if (provisional) console.warn('Cloud content incomplete; local articles retained, cloud writes blocked:', diag);
          // Перезагружаем страницу, чтобы ядро использовало новую копию, включая частичную.
          if (cache && cache.version === next.version && JSON.stringify(cache.data) === JSON.stringify(JSON.parse(storedRaw1209).data)) {
            try { document.dispatchEvent(new CustomEvent('wiki:recmeta')); } catch (e) {}
            return false;
          }
          return true;
        });
      });
    });
  }
  function cloudErrorText(e) {
    var code = String(e && (e.code || e.message) || 'unknown');
    if (/permission-denied/.test(code)) return 'Firebase запретил чтение. Проверь опубликованные правила и проект.';
    if (/unavailable|network|offline|deadline-exceeded|failed-precondition/.test(code)) return 'Нет устойчивого соединения с Firebase.';
    if (/cloud-local-storage-full|quota/.test(code)) return 'В браузере недостаточно места для копии статей. Локальные данные не стирались.';
    if (/record-|invalid-record|invalid-content|cloud-content-changed/.test(code)) return 'Данные облака неконсистентны или изменились во время загрузки.';
    return 'Не удалось загрузить статьи с сервера.';
  }
  function cloudLoadFailed(e, show) {
    var code = String(e && (e.code || e.message) || 'unknown');
    console.warn('Cloud sync failed:', code, e);
    updateContentStatus('error', { code: code.slice(0, 160) });
    if (show) toast(cloudErrorText(e) + ' Причина: ' + code.slice(0, 95),
      { label: 'Повторить', run: retryCloudContent }, 19000);
    scheduleCloudRetry();
  }
  function scheduleCloudRetry() {
    if (cloudRetryTimer || !me) return;
    var seconds = [10, 25, 60, 120, 180][Math.min(cloudRetryCount++, 4)];
    cloudRetryTimer = setTimeout(function () { cloudRetryTimer = 0; retryCloudContent(false); }, seconds * 1000);
  }
  function retryCloudContent(show) {
    clearTimeout(cloudRetryTimer); cloudRetryTimer = 0;
    if (!me || !db) return Promise.resolve(false);
    if (cloudRetryBusy) return cloudRetryBusy;
    cloudRetryBusy = syncContent(show === true).then(function (changed) {
      cloudRetryCount = 0;
      if (contentLoadStatus === 'partial' && show !== false)
        toast('Получены доступные статьи; часть облачных записей отсутствует. Локальные копии сохранены, редактирование заблокировано.', null, 12500);
      if (contentLoadStatus === 'empty' && show !== false)
        toast('Облако статей пустое: content/meta отсутствует. Автозаливка старого HTML отключена.', null, 12500);
      if (changed && show === true) location.reload(); // Пользователь явно запросил свежие документы, даже при той же версии meta.
      else if (changed) reloadOnce('cloud:' + me.uid + ':' + lastSyncVersion + ':' + (contentLoadStatus === 'partial' ? 'partial' : 'ok'));
      else if (show !== false && contentLoadStatus === 'ok') toast('Получена актуальная версия Firebase. Наличие дополнительных статей или фото на ПК этим не проверяется.');
      return changed;
    }).catch(function (e) { cloudLoadFailed(e, show !== false); return false; }).then(function (v) { cloudRetryBusy = null; return v; });
    return cloudRetryBusy;
  }
  window.addEventListener('online', function () {
    if (me && db && (contentLoadStatus === 'error' || contentLoadStatus === 'partial')) retryCloudContent(false);
  });
  window.__wkRetryCloudContent = function () { return retryCloudContent(true); };
  /* v622: ручная, проверяемая сверка содержимого ПК с Firestore. По умолчанию
     НЕ затираем существующие статьи и НЕ удаляем записи. Сначала показываем
     серверный diff и требуем отдельное подтверждение. */
  /* v1567: three-way article migration. The package is a field patch, never a full replacement. */
  var migrationBusy1567=false;
  function cell1567(obj,k){return Object.prototype.hasOwnProperty.call(obj,k)?{v:obj[k]}:{};}
  function eq1567(a,b){return JSON.stringify(a)===JSON.stringify(b);}
  function visual1567(k){return /(?:zoom|crop|gallery|photo|image|portrait|poster_link|person_link)/i.test(k);}
  function patchPlan1567(pack, data, docs){
    if(pack.schema!==1||!Array.isArray(pack.rows)||!data.collections)throw Error('Неверный формат пакета обновления');
    var types=['character','story','reward','fruit','useful'], records=new Map(), seen=new Set(), groups=[], missing=0, already=0;
    types.forEach(t=>{if(!Array.isArray(data.collections[t]))throw Error('В data.json отсутствует '+t);data.collections[t].forEach(r=>{var k=recId(t,r.id);if(records.has(k))throw Error('Повтор ID в data.json');records.set(k,r);});});
    var remote=new Map(docs.map(d=>[d.id,d.data()]));
    pack.rows.forEach(row=>{
      var k=recId(row.t,row.id), target=records.get(k), prev=remote.get(k);
      if(!types.includes(row.t)||!target||seen.has(k)||!Array.isArray(row.fields))throw Error('Несовместимый пакет обновления: '+k);seen.add(k);
      var keys=new Set();row.fields.forEach(f=>{if(typeof f.k!=='string'||['id','name','__proto__','prototype','constructor'].includes(f.k)||keys.has(f.k)||!eq1567(cell1567(target,f.k),f.after))throw Error('Пакет не соответствует data.json: '+k+' / '+f.k);keys.add(f.k);});
      if(!prev){missing++;return;}
      var old=JSON.parse(prev.json);if(String(old.id)!==String(row.id)||prev.type!==row.t)throw Error('Несовпадение облачного ID: '+k);
      var fields=[];row.fields.forEach(f=>{var current=cell1567(old,f.k);if(eq1567(current,f.after)){already++;return;}
        var conflict=!eq1567(current,f.before), visual=visual1567(f.k);
        fields.push({k:f.k,before:f.before,after:f.after,current:current,conflict:conflict,visual:visual,pick:!conflict&&!visual});});
      if(fields.length)groups.push({key:k,t:row.t,id:row.id,title:recTitle(old),prev:prev,old:old,fields:fields});
    });return {groups:groups,missing:missing,already:already,total:records.size};
  }
  function merge1567(g){var r=JSON.parse(JSON.stringify(g.old));g.fields.filter(f=>f.pick).forEach(f=>{if(Object.prototype.hasOwnProperty.call(f.after,'v'))r[f.k]=f.after.v;else delete r[f.k];});return r;}
  /* v1569: rebase only reviewed fields in a transaction; unrelated changes never invalidate the entire import. */
  function migrationRebase1569(g, remote, backup){
    var picked=g.fields.filter(f=>f.pick);
    if(!remote||!backup)return {skip:true,reason:'Запись отсутствует',fields:picked.map(f=>f.k)};
    var old=JSON.parse(remote.json), saved=JSON.parse(backup.j);
    if(remote.type!==g.t||String(old.id)!==String(g.id)||backup.t!==g.t||String(saved.id)!==String(g.id))throw Error('Несовпадение ID: '+g.key);
    var todo=picked.filter(f=>!eq1567(cell1567(old,f.k),f.after));
    var conflicts=todo.filter(f=>!eq1567(cell1567(old,f.k),f.current)||!eq1567(cell1567(old,f.k),cell1567(saved,f.k)));
    if(conflicts.length)return {skip:true,reason:'Изменено после сверки или резервной копии',fields:conflicts.map(f=>f.k)};
    if(!todo.length)return {already:true};
    var r=JSON.parse(JSON.stringify(old));todo.forEach(f=>{if(Object.prototype.hasOwnProperty.call(f.after,'v'))r[f.k]=f.after.v;else delete r[f.k];});
    return {raw:JSON.stringify(r),count:todo.length};
  }
  function cleanMigrationRead1569(snap){if(!snap||(snap.metadata&&(snap.metadata.fromCache||snap.metadata.hasPendingWrites)))throw Error('Транзакция не подтверждена сервером');return snap;}
  async function migrationCommit1569(groups,backupMap,ref,guard){
    guard();return fb.fs.runTransaction(db,async function(tx){
      guard();var metaSnap=cleanMigrationRead1569(await tx.get(ref));if(!metaSnap.exists())throw Error('Нет content/meta');
      var meta=metaSnap.data();if(!Number.isSafeInteger(meta.version)||meta.version<=0)throw Error('Некорректная версия content/meta');
      var refs=groups.map(g=>fb.fs.doc(db,'records',g.key));
      var snaps=await Promise.all(refs.map(r=>tx.get(r)));guard();
      var writes=[],skipped=[],already=0,changed=0,fields=0,now=new Date().toISOString();
      groups.forEach((g,i)=>{var snap=cleanMigrationRead1569(snaps[i]),remote=snap.exists()?snap.data():null;
        if(remote){var parsed=JSON.parse(remote.json);verifyArticleDoc1205(g.key,remote,parsed,Object.create(null));}
        var result=migrationRebase1569(g,remote,backupMap.get(g.key));
        if(result.skip){skipped.push({title:g.title,fields:result.fields,reason:result.reason});return;}
        if(result.already){already++;return;}
        writes.push({ref:refs[i],data:Object.assign({},remote,{type:g.t,id:String(g.id),json:result.raw,updatedAt:now,by:me.login,byName:me.name})});
        writes.push(editOp(g.t,g.id,g.title,'update',remote.json,result.raw));changed++;fields+=result.count;
      });
      if(changed){writes.push({ref:ref,data:Object.assign({},meta,{version:Math.max(Date.now(),meta.version+1),updatedAt:now,updatedBy:me.login})});
        validateArticleWrites1242(writes);if(writes.reduce((n,o)=>n+articleDocBytes1242(o.data),0)>3500000){var err=Error('Порция слишком большая');err.code='migration-chunk-size';throw err;}
        guard();writes.forEach(o=>tx.set(o.ref,o.data));}
      return {changed:changed,fields:fields,already:already,skipped:skipped};
    });
  }
  function migrationAllowed1567(){return !PHONE_READ_ONLY&&me&&auth&&auth.currentUser&&auth.currentUser.uid===me.uid&&canEditRole(me.role)&&db&&draftReady1245&&!lsGet(PENDING_KEY);}
  function openArticleMigration1567(){
    if(!migrationAllowed1567()){toast('Нужен ПК редактора и отсутствие неотправленных правок.');return;}
    if(migrationBusy1567||document.getElementById('wkArticleMigration1567'))return;
    var modal=document.createElement('div');modal.id='wkArticleMigration1567';modal.className='wk-cloud-compare';
    modal.innerHTML=`<div class="wk-cloud-compare-card" role="dialog" aria-modal="true" aria-label="Обновление статей из data.json" style="width:min(1050px,96vw);max-width:1050px;max-height:92vh;overflow:hidden;display:flex;flex-direction:column"><h3>Обновление статей из data.json</h3><p>Сравнение с исходным экспортом и текущим Firebase. Выбираются только изменённые поля; чужие записи, игровые данные и настройки вне пакета не заменяются.</p><div data-report class="wk-cloud-report" aria-live="polite">Загрузка…</div><div data-controls hidden style="min-height:0;flex:1;flex-direction:column;overflow:hidden"><div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:10px 0"><button data-a="safe">Выбрать безопасные текстовые правки</button><button data-a="none">Снять все</button><label><input type="checkbox" data-visual> Включать безопасные правки изображений и масштаба</label></div><div style="display:flex;flex-wrap:wrap;gap:8px"><input data-search placeholder="Поиск по имени или ID" style="flex:1;min-width:140px"><select data-filter><option value="all">Все отличия</option><option value="conflict">Ручные правки / конфликты</option><option value="safe">Без конфликтов</option><option value="visual">Превью и изображения</option></select></div><p data-count aria-live="polite"></p><div data-rows style="min-height:0;overflow:auto;flex:1"></div><div style="display:flex;gap:8px;align-items:center"><button data-a="prev">←</button><span data-page></span><button data-a="next">→</button></div></div><pre data-skipped hidden style="white-space:pre-wrap;overflow:auto;max-height:28vh;color:#ffd0a1"></pre><div class="wk-cloud-actions" style="flex-wrap:wrap;margin-top:12px;flex-shrink:0"><button data-a="refresh">Повторить сверку</button><button data-a="write" class="wk-cloud-write" disabled>Создать копию и применить выбранное</button><button data-a="reload" hidden>Загрузить статьи из Firebase</button><button data-a="close">Закрыть</button></div></div>`;
    var style=document.createElement('style');style.textContent='#wkArticleMigration1567 [data-controls]:not([hidden]){display:flex}#wkArticleMigration1567 [hidden]{display:none!important}#wkArticleMigration1567 [data-controls] button,#wkArticleMigration1567 [data-search],#wkArticleMigration1567 [data-filter]{background:#172434;color:#edf2fa;border:1px solid #61748b;border-radius:7px;padding:8px;font:inherit}#wkArticleMigration1567 [data-search]::placeholder{color:#a5b5c7}#wkArticleMigration1567 [data-controls] button:disabled{opacity:.45}#wkArticleMigration1567 [data-report]{flex-shrink:0}';modal.appendChild(style);
    document.body.appendChild(modal);
    var $=s=>modal.querySelector(s), report=$('[data-report]'), controls=$('[data-controls]'), host=$('[data-rows]'), write=$('[data-a="write"]'), refresh=$('[data-a="refresh"]'), close=$('[data-a="close"]'), reload=$('[data-a="reload"]');
    var plan=null, snapshot=null, busy=false, page=0, size=15, account=me.uid;
    function lock(v){busy=v;refresh.disabled=v;close.disabled=v;controls.inert=v;write.disabled=v||!plan||!selected().length;reload.disabled=v;}
    function selected(){return plan?plan.groups.filter(g=>g.fields.some(f=>f.pick)):[];}
    function stats(){if(!plan)return;var fields=plan.groups.flatMap(g=>g.fields);$('[data-count]').textContent='Выбрано: '+fields.filter(f=>f.pick).length+' полей / '+selected().length+' статей. Конфликтов: '+fields.filter(f=>f.conflict).length+'.';write.disabled=busy||!selected().length;}
    function label(c){return Object.prototype.hasOwnProperty.call(c,'v')?(typeof c.v==='string'?c.v:JSON.stringify(c.v,null,2)):'(поля нет)';}
    function detail(f){return '<div style="display:grid;gap:5px;margin:8px 0 12px"><label><input type="checkbox" data-field="'+esc(f.k)+'" '+(f.pick?'checked':'')+'> '+esc(f.k)+(f.conflict?' · КОНФЛИКТ — ручная проверка':f.visual?' · изображение / масштаб':'')+'</label><details><summary>Сравнить значения</summary>'+[['Исходный экспорт',f.before],['Сейчас в Firebase',f.current],['Новое значение',f.after]].map(x=>'<small>'+x[0]+'</small><pre style="white-space:pre-wrap;overflow-wrap:anywhere;max-height:180px;overflow:auto;margin:3px 0 8px">'+esc(label(x[1]))+'</pre>').join('')+'</details></div>';}
    function render(){if(!plan)return;var q=$('[data-search]').value.trim().toLocaleLowerCase('ru'), filter=$('[data-filter]').value;var groups=plan.groups.filter(g=>(!q||(g.title+' '+g.id).toLocaleLowerCase('ru').includes(q))&&g.fields.some(f=>filter==='all'||filter==='conflict'&&f.conflict||filter==='safe'&&!f.conflict||filter==='visual'&&f.visual));var pages=Math.max(1,Math.ceil(groups.length/size));page=Math.max(0,Math.min(page,pages-1));host.innerHTML=groups.slice(page*size,(page+1)*size).map(g=>'<details data-group="'+esc(g.key)+'" style="border:1px solid #64748b55;border-radius:8px;padding:9px;margin:6px 0"><summary>'+esc(g.title)+' · '+g.fields.length+' полей'+(g.fields.some(f=>f.conflict)?' · конфликт':'')+'</summary>'+g.fields.map(detail).join('')+'</details>').join('')||'<p>Нет отличий по фильтру.</p>';$('[data-page]').textContent=(page+1)+' / '+pages+' · '+groups.length+' статей';$('[data-a="prev"]').disabled=page===0;$('[data-a="next"]').disabled=page+1>=pages;stats();}
    async function load(){if(busy)return;plan=null;snapshot=null;controls.hidden=true;reload.hidden=true;$('[data-skipped]').hidden=true;$('[data-visual]').checked=false;lock(true);report.textContent='Читаю data.json, пакет изменений и документы Firestore…';try{
      var [a,b]=await Promise.all(['data.json?v=1569','assets/data/article-patch-v1567.json?v=1569'].map(u=>fetch(u,{cache:'no-store'}).then(r=>{if(!r.ok)throw Error('Не загрузился '+u);return r.json();})));
      var server=await stableSnapshot1568(),ref=server.ref,meta=server.meta,docs=server.docs,info=server.info;
      if(!migrationAllowed1567()||me.uid!==account)throw Error('Сеанс изменился');plan=patchPlan1567(b,a,docs);snapshot={meta:meta,ref:ref,info:info};report.textContent='data.json: '+plan.total+' статей · Firebase: '+docs.length+' записей · отличаются '+plan.groups.length+' статей · уже совпадают '+plan.already+' полей · отсутствуют в облаке '+plan.missing+' статей (пропущены).'+(info.mismatch?' Служебный счётчик: '+String(info.expected)+'; фактически: '+info.count+'. Все '+info.ordered+' ID из порядка проверены.':' Все '+info.ordered+' ID из порядка проверены.');controls.hidden=false;page=0;render();
    }catch(e){report.textContent='Сверка не выполнена: '+String(e.message||e);}finally{lock(false);}}
    async function apply(){if(busy||!plan||!snapshot||!migrationAllowed1567()||me.uid!==account)return;var groups=selected(), count=groups.reduce((n,g)=>n+g.fields.filter(f=>f.pick).length,0), conflicts=groups.reduce((n,g)=>n+g.fields.filter(f=>f.pick&&f.conflict).length,0);if(!count||!confirm('Применить '+count+' полей в '+groups.length+' статьях? Выбрано конфликтов: '+conflicts+'. Перед записью будет создана резервная копия. Изменения записываются порциями; при сбое ранее завершённые порции сохранятся.'))return;
      lock(true);migrationBusy1567=true;var done=0,processed=0, appliedFields=0, already=0, skipped=[],backup='',ref=snapshot.ref;
      function guard(){if(!migrationAllowed1567()||me.uid!==account)throw Error('Сеанс изменился или появились неотправленные правки');}
      function showSkipped(){var el=$('[data-skipped]');el.hidden=!skipped.length;el.textContent=skipped.map(x=>x.title+' — '+x.reason+': '+x.fields.join(', ')).join('\n');}
      try{guard();report.textContent='Читаю актуальную облачную базу для резервной копии…';
        var fresh=await cloudSnapshot();guard();var backupMap=new Map(fresh.recs.map(r=>[r.k,r]));
        report.textContent='Создаю резервную копию облачной базы…';backup=await makeBackup('v1569_'+Date.now(),undefined,fresh);guard();
        var head=await fb.fs.getDocFromServer(fb.fs.doc(db,'content',backup));if(!head.exists()||head.data().kind!=='bakhdr'||head.data().recs!==fresh.recs.length)throw Error('Резервная копия не подтверждена или число записей не совпадает');
        var size=20;while(processed<groups.length){guard();var chunk=groups.slice(processed,processed+size),res;
          report.textContent='Копия: '+backup+' · проверено '+processed+' / '+groups.length+' · обновлено '+done+' · пропущено '+skipped.length+'…';
          try{res=await migrationCommit1569(chunk,backupMap,ref,guard);}catch(e){if(e.code==='migration-chunk-size'&&size>1){size=Math.max(1,Math.floor(size/2));continue;}throw e;}
          processed+=chunk.length;done+=res.changed;appliedFields+=res.fields;already+=res.already;skipped.push(...res.skipped);
        }
        report.textContent='Firebase подтвердил '+done+' статей / '+appliedFields+' полей. Уже совпадали: '+already+' статей. Пропущено из-за новых конфликтов: '+skipped.length+'. Резервная копия: '+backup+'. '+(skipped.length?'Повторите сверку для пропущенных. ':'')+'Загрузите свежие статьи из Firebase.';
      }catch(e){report.textContent='Остановка: '+String(e.message||e)+' · проверено '+processed+' / '+groups.length+' статей; обновлено '+done+'. '+(backup?'Копия: '+backup+'. ':'')+'Повторите сверку перед продолжением.';}
      finally{showSkipped();migrationBusy1567=false;plan=null;snapshot=null;controls.hidden=true;reload.hidden=done===0;if(done){quietSet(CONTENT_KEY,null);updateContentStatus('loading',{message:'Требуется загрузить обновлённые статьи Firebase'});}lock(false);}
    }
    modal.addEventListener('change',e=>{if(busy||!plan)return;var t=e.target;if(t.matches('[data-field]')){var g=plan.groups.find(x=>x.key===t.closest('[data-group]').dataset.group), f=g&&g.fields.find(x=>x.k===t.dataset.field);if(f){f.pick=t.checked;stats();}}else if(t.matches('[data-filter]')){page=0;render();}else if(t.matches('[data-visual]')){plan.groups.forEach(g=>g.fields.forEach(f=>{if(f.visual&&!f.conflict)f.pick=t.checked;}));render();}});
    $('[data-search]').addEventListener('input',()=>{page=0;render();});modal.addEventListener('click',e=>{var b=e.target.closest('[data-a]');if(!b||busy)return;switch(b.dataset.a){case 'close':modal.remove();break;case 'reload':modal.remove();retryCloudContent(true);break;case 'refresh':load();break;case 'write':apply();break;case 'safe':if(plan){plan.groups.forEach(g=>g.fields.forEach(f=>f.pick=!f.conflict&&(!f.visual||$('[data-visual]').checked)));render();}break;case 'none':if(plan){plan.groups.forEach(g=>g.fields.forEach(f=>f.pick=false));render();}break;case 'prev':page--;render();break;case 'next':page++;render();break;}});load();
  }
  window.__wkArticleMigration1567=openArticleMigration1567;

  function reconcilePcWithCloud() {
    if (PHONE_READ_ONLY || !me || !canEditRole(me.role) || !db || !draftReady1245 || lsGet(PENDING_KEY)) {
      toast('Эта проверка и отправка выполняются только на ПК редактора.'); return;
    }
    var candidates = [], source = null, server = null, diff = null, loading = false;
    function addCandidate(id, title, data) {
      if (!data || !data.collections || TYPES.some(function (t) { return !Array.isArray(data.collections[t]); })) return;
      var n = TYPES.reduce(function (sum, t) { return sum + data.collections[t].length; }, 0);
      candidates.push({ id: id, title: title, data: data, count: n });
    }
    var live = null;
    try { live = window.__wikiTakeSnapshot && window.__wikiTakeSnapshot(); } catch (e) {}
    addCandidate('live', 'Открытые сейчас статьи и фото ПК', live);
    addCandidate('local', 'Сохранённая локальная база ПК', readJSON(STORAGE_KEY, null));

    if (!candidates.length) { toast('На ПК нет пригодной локальной базы для сравнения.'); return; }
    source = candidates[0];
    var modal = document.createElement('div'); modal.className = 'wk-cloud-compare';
    modal.innerHTML = '<div class="wk-cloud-compare-card" role="dialog" aria-modal="true" aria-label="Сверка ПК с Firebase">' +
      '<h3>Сверка материалов ПК с Firebase</h3>' +
      '<p>Сравниваются реальные документы Firestore, а не отметка «отправлено». Ничего не записывается без подтверждения.</p>' +
      '<label>Источник на этом ПК <select data-src></select></label>' +
      '<div data-report class="wk-cloud-report">Читаю Firestore…</div>' +
      '<div class="wk-cloud-choices" data-choices hidden>' +
      '<label><input type="checkbox" data-pick="missing" checked> Добавить отсутствующие в облаке статьи</label>' +
      '<label><input type="checkbox" data-pick="modified"> Заменить отличающиеся статьи версией ПК (только вручную!)</label>' +
      '<label><input type="checkbox" data-pick="photos" checked> Обновить отличающиеся фотографии и эффекты достижений</label>' +
      '<label><input type="checkbox" data-pick="achievements" checked> Добавить или обновить собственные достижения</label>' +
      '</div>' +
      '<div class="wk-cloud-actions"><button type="button" data-a="refresh">Повторить проверку</button>' +
      '<button type="button" class="wk-cloud-write" data-a="write" disabled>Отправить выбранное в облако</button>' +
      '<button type="button" data-a="close">Закрыть</button></div></div>';
    document.body.appendChild(modal);
    var sourceSelect = modal.querySelector('[data-src]'), report = modal.querySelector('[data-report]'), choices = modal.querySelector('[data-choices]');
    var writeButton = modal.querySelector('[data-a="write"]');
    candidates.forEach(function (c) {
      var opt = document.createElement('option'); opt.value = c.id;
      opt.textContent = c.title + ' (' + c.count + ' записей)'; sourceSelect.appendChild(opt);
    });
    var fileOption=document.createElement('option');fileOption.value='migration1567';fileOption.textContent='Статьи из data.json — безопасное обновление полей';sourceSelect.appendChild(fileOption);
    function close() { modal.remove(); }
    function textShort(values) { return values.length ? esc(values.slice(0, 15).join(', ')) + (values.length > 15 ? ' …' : '') : 'нет'; }
    function artEqual(local, remote) {
      if (JSON.stringify(local) === JSON.stringify(remote)) return true;
      if (typeof local === 'string' && local.slice(0, 5) === 'data:' &&
          typeof remote === 'string' && remote === 'cloud:' + imgId(local)) return true;
      return false;
    }
    function makeDiff(candidate) {
      var data = candidate.data, cloud = server;
      var records = {}, localIds = {}, fresh = [], modified = [];
      cloud.docs.forEach(function (d) { records[d.id] = d.data(); });
      TYPES.forEach(function (t) { (data.collections[t] || []).forEach(function (r) {
        if (!r || r.id == null) return;
        var k = recId(t, r.id), raw = JSON.stringify(r);
        if (localIds[k]) return;
        localIds[k] = true;
        var prev = records[k], item = { k: k, t: t, r: r, raw: raw, prev: prev, title: String(recTitle(r)) };
        if (!prev) fresh.push(item);
        else if (typeof prev.json === 'string' && changedFields(prev.json, raw).length) modified.push(item);
      }); });
      var extra = {}; try { extra = JSON.parse(cloud.meta.extra || '{}') || {}; } catch (e) { throw new Error('Облачные настройки повреждены: ' + e.message); }
      var photos = [], ca = [];
      var myArt = data.medalArt && typeof data.medalArt === 'object' ? data.medalArt : {}, cloudArt = extra.medalArt && typeof extra.medalArt === 'object' ? extra.medalArt : {};
      Object.keys(myArt).forEach(function (k) {
        if (myArt[k] == null || myArt[k] === '') return;
        if (!artEqual(myArt[k], cloudArt[k])) photos.push({ key: k, value: myArt[k], prev: cloudArt[k] });
      });
      var cloudCA = Array.isArray(extra.customAchievements) ? extra.customAchievements : [];
      var cloudAchievements = {};
      cloudCA.forEach(function (x) { if (x && x.id != null) cloudAchievements[String(x.id)] = x; });
      (Array.isArray(data.customAchievements) ? data.customAchievements : []).forEach(function (x) {
        if (!x || x.id == null) return;
        var old = cloudAchievements[String(x.id)];
        if (!old || JSON.stringify(old) !== JSON.stringify(x)) ca.push({ key: String(x.id), value: x });
      });
      return { missing: fresh, modified: modified, photos: photos, achievements: ca, cloudCount: cloud.docs.length,
        localCount: Object.keys(localIds).length, localIds: localIds, extra: extra };
    }
    function renderDiff() {
      if (!server) return;
      try { diff = makeDiff(source); } catch (e) { report.textContent = String(e.message || e); choices.hidden = true; writeButton.disabled = true; return; }
      var cnt = function (k) { return diff[k].length; };
      report.innerHTML = '<div><b>Firestore:</b> ' + diff.cloudCount + ' записей, версия ' + esc(String(server.meta.version || '?')) +
        ', последнее изменение ' + esc(server.meta.updatedAt || 'неизвестно') + '</div>' +
        '<div><b>Выбранный источник ПК:</b> ' + diff.localCount + ' записей</div>' +
        '<div>Отсутствуют в Firebase: <b>' + cnt('missing') + '</b> · отличающиеся статьи: <b>' + cnt('modified') +
        '</b> · отличающиеся фото/эффекты: <b>' + cnt('photos') + '</b> · свои достижения: <b>' + cnt('achievements') + '</b></div>' +
        (cnt('missing') ? '<p><b>Новые:</b> ' + textShort(diff.missing.map(function (x) { return x.title; })) + '</p>' : '') +
        (cnt('modified') ? '<p><b>Отличаются:</b> ' + textShort(diff.modified.map(function (x) { return x.title; })) + '</p>' : '') +
        (cnt('photos') ? '<p><b>Фото и эффекты:</b> ' + textShort(diff.photos.map(function (x) { return x.key; })) + '</p>' : '') +
        '<p class="wk-cloud-help">Новые записи добавляются без удаления чужих. Замена уже существующих статей выключена по умолчанию. Снимок облака будет повторно проверен транзакцией при отправке.</p>';
      choices.hidden = false;
      writeButton.disabled = !['missing','modified','photos','achievements'].some(function (k) { return cnt(k) && modal.querySelector('[data-pick="' + k + '"]').checked; });
    }
    function load() {
      if (loading) return Promise.resolve(); loading = true; writeButton.disabled = true;
      report.textContent = 'Читаю документы непосредственно из Firebase…'; choices.hidden = true;
      var ref = fb.fs.doc(db, 'content', 'meta');
      return fb.fs.getDocFromServer(ref).then(function (snap) {
        if (!snap.exists()) throw new Error('content/meta отсутствует — автоматическая заливка отключена');
        var meta = snap.data();
        return fb.fs.getDocsFromServer(fb.fs.collection(db, 'records')).then(function (docs) {
          return fb.fs.getDocFromServer(ref).then(function (next) {
            if (!next.exists() || next.data().version !== meta.version) throw new Error('Облако изменилось во время сверки. Повтори проверку.');
            return { meta: meta, docs: docs.docs };
          });
        });
      }).then(function (r) {
        server = r; renderDiff();
      }).catch(function (e) {
        server = null; diff = null;
        report.textContent = 'Не удалось сверить с Firebase: ' + String(e && (e.code || e.message) || e);
      }).then(function () { loading = false; });
    }
    function selected(k) { return !!modal.querySelector('[data-pick="' + k + '"]').checked; }
    function write() {
      if (loading || !server || !diff) return;
      var fresh = selected('missing') ? diff.missing : [], modified = selected('modified') ? diff.modified : [],
        photos = selected('photos') ? diff.photos : [], achievements = selected('achievements') ? diff.achievements : [];
      var n = fresh.length + modified.length + photos.length + achievements.length;
      if (!n) return;
      var message = 'Отправить в Firebase из выбранной копии ПК:\n' +
        '• новых статей: ' + fresh.length + '\n• замен существующих статей: ' + modified.length +
        '\n• фото/эффектов: ' + photos.length + '\n• собственных достижений: ' + achievements.length +
        '\n\nЗаписи, отсутствующие в выбранной копии ПК, НЕ будут удалены. Запись отменится, если облако изменится до завершения.';
      if (!window.confirm(message)) return;
      var meta = server.meta, metaRef = fb.fs.doc(db, 'content', 'meta');
      var now = new Date().toISOString(), ops = [], logs = [], order = {}, extra = JSON.parse(JSON.stringify(diff.extra));
      try { order = JSON.parse(meta.order || '{}'); } catch (e) { report.textContent = 'Неправильный порядок статей в облаке'; return; }
      fresh.concat(modified).forEach(function (item) {
        ops.push({ ref: fb.fs.doc(db, 'records', item.k), data: { type: item.t, id: String(item.r.id), json: item.raw, updatedAt: now, by: me.login, byName: me.name } });
        logs.push(editOp(item.t, item.r.id, item.title, item.prev ? 'update' : 'create', item.prev && item.prev.json || null, item.raw));
        if (!Array.isArray(order[item.t])) order[item.t] = [];
        if (!order[item.t].some(function (id) { return recId(item.t, id) === item.k; })) order[item.t].push(item.r.id);
      });
      if (photos.length) {
        if (!extra.medalArt || typeof extra.medalArt !== 'object') extra.medalArt = {};
        photos.forEach(function (x) { extra.medalArt[x.key] = x.value; });
      }
      if (achievements.length) {
        var combined = Array.isArray(extra.customAchievements) ? extra.customAchievements.slice() : [];
        achievements.forEach(function (x) {
          var i = combined.findIndex(function (a) { return a && String(a.id) === x.key; });
          if (i < 0) combined.push(x.value); else combined[i] = x.value;
        });
        extra.customAchievements = combined;
      }
      // Все изображения участвуют в одной транзакции: частично записанного
      // контента и обновлённой meta после сбоя быть не должно.
      var encodedExtra = extraOut(extra, ops);
      if (encodedExtra.length > 850000) { report.textContent = 'Слишком много фото для одного документа Firestore. Отправляй более мелкими порциями.'; return; }
      var version = Math.max(Date.now(), (+meta.version || 0) + 1);
      ops.push({ ref: metaRef, data: { version: version, updatedAt: now, updatedBy: me.login,
        order: JSON.stringify(order), extra: encodedExtra, records: diff.cloudCount + fresh.length } });
      if (ops.length + logs.length > 350) { report.textContent = 'Слишком много изменений для одной транзакции. Выбери меньше категорий и повтори.'; return; }
      loading = true; writeButton.disabled = true;
      report.textContent = 'Отправляю выбранные данные в Firebase; параллельные изменения защищены…';
      commitContentCAS(ops, logs, metaRef, meta.version).then(function () {
        quietSet(CONTENT_KEY, null);
        updateContentStatus('loading', { message: 'После ручного восстановления загружаю подтверждённую облачную версию' });
        toast('Firebase подтвердил запись: новых статей ' + fresh.length + ', обновлений ' + modified.length +
          ', фото ' + photos.length + ', достижений ' + achievements.length + '.');
        report.textContent = 'Запись подтверждена Firebase. На другом устройстве открой «Загрузить последнюю облачную версию». Здесь страницу можно обновить.';
        choices.hidden = true;
        server = null; diff = null;
      }).catch(function (e) {
        report.textContent = 'Отправка отменена: ' + String(e && (e.code || e.message) || e) + '. Локальные данные не удалены; повтори сверку.';
      }).then(function () { loading = false; });
    }
    sourceSelect.addEventListener('change', function () {
      if(sourceSelect.value==='migration1567'){close();openArticleMigration1567();return;}
      source = candidates.find(function (c) { return c.id === sourceSelect.value; }) || candidates[0]; renderDiff();
    });
    modal.addEventListener('change', function (e) { if (e.target.matches('[data-pick]')) renderDiff(); });
    modal.addEventListener('click', function (e) {
      if (e.target === modal) return close();
      var b = e.target.closest('[data-a]'); if (!b) return;
      var act = b.getAttribute('data-a');
      if (act === 'close') close();
      if (act === 'refresh') load();
      if (act === 'write') write();
    });
    load();
  }
  window.__wkComparePcCloud = reconcilePcWithCloud;
  // Транзакционная запись правок: метаданные, записи и история изменяются вместе.
  // Если другой редактор обновил content/meta после чтения, ничего не перезаписываем.
  function commitContentCAS(ops, logs, metaRef, expectedVersion, guard1242) {
    logs = logs || [];
    var writes = ops.concat(logs);
    if (writes.length > 350) return Promise.reject(new Error('too-many-content-changes: сохрани правки меньшими порциями'));
    try { if (guard1242) guard1242(); validateArticleWrites1242(writes); } catch(e) { return Promise.reject(e); }
    return fb.fs.runTransaction(db, function (tx) {
      if (guard1242) guard1242();
      return tx.get(metaRef).then(function (snap) {
        if (guard1242) guard1242();
        if(!snap||(snap.metadata&&(snap.metadata.fromCache||snap.metadata.hasPendingWrites)))throw writeError1242('article-readback-not-server','Версия транзакции не подтверждена сервером');
        var actual = snap.exists() ? snap.data().version : null;
        if (actual !== expectedVersion) {
          var err = new Error('cloud-version-conflict: облако изменилось — сохранение будет повторено после сверки');
          err.code = 'cloud-version-conflict'; throw err;
        }
        writes.forEach(function (op) { if (op.del) tx.delete(op.ref); else tx.set(op.ref, op.data); });
        return true;
      });
    });
  }
  function writeBatches(ops, onProgress) {
    var chunks = []; for (var i = 0; i < ops.length; i += 400) chunks.push(ops.slice(i, i + 400));
    var done = 0;
    return chunks.reduce(function (p, chunk) {
      return p.then(function () {
        var b = fb.fs.writeBatch(db);
        chunk.forEach(function (op) { if (op.del) b.delete(op.ref); else b.set(op.ref, op.data); });
        return b.commit().then(function () { done += chunk.length; if (onProgress) onProgress(done, ops.length); });
      });
    }, Promise.resolve());
  }
  
  /* Перед записью сверяемся с облаком: если кто-то (Дима или Валик) успел сохранить свои правки,
     не затираем их порядок/настройки и просим обновить страницу. */
  function pushContent(content, prevContent, all) {
    if (PHONE_READ_ONLY) return Promise.reject(new Error('phone-read-only'));
    var cloudCopy = readJSON(CONTENT_KEY, null);
    if (cloudCopy && cloudCopy.provisional) return Promise.reject(new Error('cloud-partial-content: не перезаписывать неполную базу'));
    var cache = readJSON(CONTENT_KEY, null), cachedVer = cache && cache.version;
    var check = prevContent ? fb.fs.getDoc(fb.fs.doc(db, 'content', 'meta')).then(function (snap) { return snap.exists() ? snap.data() : null; }, function () { return null; }) : Promise.resolve(null);
    return check.then(function (cloudMeta) {
      var stale = cloudMeta && cachedVer != null && cloudMeta.version !== cachedVer ? cloudMeta : null;
      return pushContentNow(content, prevContent, all, stale);
    });
  }
  function changedFields(a, b) {
    var x = {}, y = {}; try { x = a ? JSON.parse(a) : {}; } catch (e) {} try { y = b ? JSON.parse(b) : {}; } catch (e) {}
    var keys = Object.create(null); Object.keys(x).concat(Object.keys(y)).forEach(function (k) { keys[k] = 1; });
    // Поле, которого не было, и пустое/значение по умолчанию — не правка (так выглядят новые поля схемы).
    function blank(v,k) { return v === undefined || v === null || v === '' || v === false || v === 0 || (Array.isArray(v) && !v.length) || (/(?:^|_)position(?:_[xy])?$/.test(k) && String(v)==='50') || (/(?:^|_)zoom$/.test(k) && String(v)==='100'); }
    return Object.keys(keys).filter(function (k) {
      if (k === 'updatedAt' || JSON.stringify(x[k]) === JSON.stringify(y[k])) return false;
      if ((!Object.prototype.hasOwnProperty.call(x,k) || !Object.prototype.hasOwnProperty.call(y,k)) && blank(x[k],k) && blank(y[k],k)) return false;
      return true;
    });
  }
  var editSeq = 0;
  function editOp(type, rid, title, action, before, after) {
    var ts = Date.now(), id = ts + '_' + me.login + '_' + (editSeq++) + Math.random().toString(36).slice(2, 6);
    return { ref: fb.fs.doc(db, 'edits', id), data: { uid: me.uid, login: me.login, name: me.name, ts: ts, type: type, id: String(rid), title: String(title || rid), action: action, fields: changedFields(before, after), before: before || null, after: after || null } };
  }
  function recTitle(r) { return r && (r.name || r.character_id || r.id) || ''; }
  function pushContentNow(content, prevContent, all, stale) {
    var now = new Date().toISOString(), ops = [], logOps = [], order = {};
    var prev = {};
    if (prevContent && prevContent.collections) TYPES.forEach(function (t) { (prevContent.collections[t] || []).forEach(function (r) { prev[recId(t, r.id)] = JSON.stringify(r); }); });
    var seen = {};
    TYPES.forEach(function (t) {
      order[t] = [];
      (content.collections[t] || []).forEach(function (r) {
        if (!r || r.id == null) return;
        var id = recId(t, r.id), json = JSON.stringify(r);
        order[t].push(r.id); seen[id] = 1;
        var real = !prev[id] || (prev[id] !== json && changedFields(prev[id], json).length > 0);
        if (all || real) ops.push({ ref: fb.fs.doc(db, 'records', id), data: Object.assign({ type: t, id: String(r.id), json: json, updatedAt: now }, real ? { by: me.login, byName: me.name } : {}) });
        if (prevContent && real) logOps.push(editOp(t, r.id, recTitle(r), prev[id] ? 'update' : 'create', prev[id] || null, json));
      });
    });
    Object.keys(prev).forEach(function (id) {
      if (seen[id]) return;
      ops.push({ ref: fb.fs.doc(db, 'records', id), del: true });
      var old = null; try { old = JSON.parse(prev[id]); } catch (e) {}
      logOps.push(editOp(id.split('~')[0], old ? old.id : id.split('~').slice(1).join('~'), recTitle(old), 'delete', prev[id], null));
    });
    if (stale) {
      // Чужие новые статьи остаются в порядке; чужие настройки не затираем, если сам их не менял.
      try {
        var cloudOrder = JSON.parse(stale.order || '{}');
        TYPES.forEach(function (t) { (cloudOrder[t] || []).forEach(function (rid) { var k = recId(t, rid); if (!seen[k] && !prev[k]) order[t].push(rid); }); });
      } catch (e) {}
    }
    var extra = { accentSettings: content.accentSettings, rewardRankColors: content.rewardRankColors, customAchievements: content.customAchievements, hiddenFruitIds: content.hiddenFruitIds, medalArt: content.medalArt || {} };
    var prevExtra = prevContent ? JSON.stringify({ accentSettings: prevContent.accentSettings, rewardRankColors: prevContent.rewardRankColors, customAchievements: prevContent.customAchievements, hiddenFruitIds: prevContent.hiddenFruitIds, medalArt: prevContent.medalArt || {} }) : '';
    if (stale && JSON.stringify(extra) === prevExtra) { try { extra = JSON.parse(stale.extra || '{}'); } catch (e) {} }
    var orderJson = JSON.stringify(order);
    var prevOrder = prevContent ? JSON.stringify((function () { var o = {}; TYPES.forEach(function (t) { o[t] = (prevContent.collections[t] || []).map(function (r) { return r.id; }); }); return o; })()) : '';
    if (!ops.length && JSON.stringify(extra) === prevExtra && orderJson === prevOrder) return Promise.resolve(false);
    var version = Date.now();
    ops.push({ ref: fb.fs.doc(db, 'content', 'meta'), data: { version: version, updatedAt: now, updatedBy: me.login, order: orderJson, extra: extraOut(extra, ops), records: Object.keys(seen).length } });
    return fb.fs.getDocFromServer(fb.fs.doc(db, 'content', 'meta')).then(function (existing) {
      if (existing.exists() && !prevContent) throw new Error('cloud-already-initialized: полная первичная загрузка отменена');
      if (existing.exists()) throw new Error('full-content-replace-disabled: используй защищённое сохранение');
      return fb.fs.getDocsFromServer(fb.fs.collection(db, 'records')).then(function (records) {
        if (!records.empty) throw new Error('partial-cloud-initialization: записи в облаке уже есть, но нет meta');
      return writeBatches(ops, all ? function (d, n) { if (n > 50 && d < n) toast('Загружено в облако: ' + d + ' из ' + n, null, 1500); } : null).then(function () {
      var data = { version: 1, updatedAt: now, updatedBy: me.login, collections: content.collections, accentSettings: content.accentSettings, rewardRankColors: content.rewardRankColors, customAchievements: content.customAchievements, hiddenFruitIds: content.hiddenFruitIds, medalArt: content.medalArt || {} };
      quietSet(CONTENT_KEY, JSON.stringify({ version: stale ? 0 : version, data: data }));
      if (logOps.length) writeBatches(logOps).catch(function (e) { console.warn('История правок не записалась (проверь правила Firestore для edits):', e); });
      if (all) toast('Статьи загружены в облако ✓');
      if (stale) toast('Твои правки сохранены. Пока ты работал, ' + nameOf(stale.updatedBy) + ' тоже вносил изменения — обнови страницу, чтобы их увидеть.', { label: 'Обновить', run: function () { syncContent().then(function () { location.reload(); }, function () { location.reload(); }); } });
      return true;
      });
      });
    });
  }
  var contentTimer = 0, contentBusy = null, pendingSeq = 0;
  /* v1242: diagnostic metadata only, no copies of photos or private article text. */
  var articleWrite1242 = null;
  var articleDiag1246 = null;
  function diagCode1246(value) {
    var code=String(value||'').split(':')[0].trim();
    return /^[a-zA-Z][a-zA-Z0-9_-]{0,89}$/.test(code)?code:(code?'unknown-error':'');
  }
  function diagText1246(value,max) { return String(value==null?'':value).replace(/[\u0000-\u001f\u007f]/g,' ').slice(0,max||160); }
  function diagPath1246(value) {
    var p=String(value||'');
    if(p==='content/meta')return p;
    if(/^records\/[^/]+$/.test(p))return diagText1246(p,180);
    if(/^edits\//.test(p))return 'edits/[history]';
    if(/^content\//.test(p))return 'content/[metadata]';
    return '';
  }
  function diagStage1246(stage,detail,owner) {
    var u=me||session();if(!u||!canEditRole(u.role)||(owner&&cacheOwner1204()!==owner))return;
    if(!articleDiag1246||articleDiag1246.uid!==u.uid)articleDiag1246={uid:u.uid,stage:'',events:[],articles:[],extraFields:[]};
    var d=articleDiag1246,x=detail||{};d.stage=stage;d.at=new Date().toISOString();
    if(stage==='start'||stage==='local'){d.articles=[];d.extraFields=[];d.truncated=false;d.code='';d.document='';d.bytes=0;d.conflictFields=[];d.photoRows=[];d.problemArticle=null;d.version=null;d.serverVersion=null;}
    if(Array.isArray(x.articles)){d.articles=x.articles.slice(0,40).map(function(a){return {type:diagText1246(a.type,32),id:diagText1246(a.id,120),action:a.action||'update',fields:(a.fields||[]).slice(0,60).map(function(k){return diagText1246(k,80);})};});d.truncated=x.articles.length>40||x.articles.some(function(a){return (a.fields||[]).length>60;});}
    if(Array.isArray(x.extraFields))d.extraFields=x.extraFields.slice(0,20).map(function(k){return diagText1246(k,80);});
    if(x.problemArticle)d.problemArticle={type:diagText1246(x.problemArticle.type,32),id:diagText1246(x.problemArticle.id,120)};
    if(x.code!==undefined)d.code=diagCode1246(x.code);
    if(x.document!==undefined)d.document=diagPath1246(x.document);
    if(Number.isFinite(x.bytes))d.bytes=x.bytes;
    if(Number.isSafeInteger(x.version))d.version=x.version;
    if(Number.isSafeInteger(x.serverVersion))d.serverVersion=x.serverVersion;
    if(Array.isArray(x.conflictFields))d.conflictFields=x.conflictFields.slice(0,60).map(function(k){return diagText1246(k,80);});
    if(Array.isArray(x.photoRows))d.photoRows=x.photoRows.slice(0,40).map(function(k){return Number(k);}).filter(Number.isInteger);
    d.events.push({stage:stage,at:d.at,code:diagCode1246(x.code),document:diagPath1246(x.document)});if(d.events.length>30)d.events.shift();
  }
  function diagError1246(e,stage,ref) {
    if(!e||typeof e!=='object')e=writeError1242('unknown-error');
    if(!e.articleStage)e.articleStage=stage;
    if(ref&&!e.docPath)e.docPath=ref.path||'';
    return e;
  }
  function diagReason1246(code) {
    var exact={'permission-denied':'Firebase отказал в доступе. Проверь роль, активную сессию и правила. Точная причина внутри правил сервером не сообщается.','unauthenticated':'Firebase не подтвердил авторизацию.','unavailable':'Сервер временно недоступен или пропало соединение.','deadline-exceeded':'Истекло время ожидания ответа сервера.','resource-exhausted':'Исчерпан лимит или квота сервиса.','article-document-too-large':'Документ слишком велик. Замени крупное встроенное фото внешней ссылкой.','content-field-conflict':'Одни и те же поля изменены локально и в облаке. Скачай конфликтующие версии.','cloud-version-conflict':'Версия контента изменилась во время отправки.','article-cloud-meta-invalid':'Версия или число статей в метаданных Firebase некорректны.','article-cloud-order-invalid':'Порядок статей в Firebase повреждён. Сохранение заблокировано.','article-baseline-missing':'Нет подтверждённой базы сравнения. Сохрани резервную копию перед обновлением страницы.','arc-photo-validation':'Фотография не прошла проверку формы. Исправь отмеченные строки.','article-readback-history':'Не подтверждён документ истории правок.','article-readback-mismatch':'Серверные данные не совпадают с ожидаемыми.','article-draft-commit-ambiguous':'Исход прежней транзакции неизвестен; повторная запись заблокирована.','QuotaExceededError':'Недостаточно места для резервной копии.'};
    if(/^ReferenceError-/.test(code))return 'Ошибка JavaScript в редакторе. Код содержит этап и, если известна, переменную. Проверь версию сборки; это не отказ правил Firebase.';
    if(exact[code])return exact[code];if(/^article-draft-/.test(code))return 'Резервная копия или её владелец не подтверждены. Не удаляй данные браузера.';
    if(/^article-readback-/.test(code))return 'Контрольное чтение не подтвердило результат. Не создавай повторную правку до сверки.';
    if(/^article-auth-/.test(code))return 'Сессия редактора не подтверждена.';
    return code?'Смотри код и стадию сбоя. Точная причина не установлена.':'';
  }
  function diagReport1246() {
    var u=session();if(!u||!canEditRole(u.role)||!me||me.uid!==u.uid)return null;
    var d=articleDiag1246&&articleDiag1246.uid===u.uid?articleDiag1246:null;
    var status=articleWriteStatus1242(),st=draftState1245&&draftState1245.uid===u.uid?draftState1245:null,entry=st&&st.entry;
    var marker=readJSON(DRAFT_OWNER1245,null),owned=!!(marker&&marker.uid===u.uid),pending=owned&&!!lsGet(PENDING_KEY);
    var code=d?d.code||'':diagCode1246(status&&status.code);
    return {build:BUILD,stage:d&&d.stage||'idle',state:d&&['form-validation','form-save-blocked'].indexOf(d.stage)>=0?'validation-error':status&&status.state||'unknown',code:code,reason:diagReason1246(code),document:d&&d.document||'',problemArticle:d&&d.problemArticle||null,bytes:d&&d.bytes||0,version:d&&d.version||null,serverVersion:d&&d.serverVersion||null,articles:d?d.articles:[],extraFields:d?d.extraFields:[],conflictFields:d?d.conflictFields:[],photoRows:d?d.photoRows:[],truncated:!!(d&&d.truncated),events:d?d.events:[],backup:{pending:pending,ready:!!(draftReady1245&&st),snapshotConfirmed:!!(pending&&entry&&entry.local&&entry.token===marker.token&&!st.failure),receipt:!!(entry&&entry.receipt),acknowledged:!!(entry&&entry.receipt&&entry.receipt.ack),storageError:!!(st&&st.failure)},connection:typeof navigator==='undefined'?'unknown':navigator.onLine?'online':'offline',role:u.role,generatedAt:new Date().toISOString()};
  }
  function showArticleDiag1246() {
    var report=diagReport1246();if(!report)return;
    var old=document.getElementById('wkArticleDiag1246');if(old)old.remove();
    var dlg=document.createElement('dialog');dlg.id='wkArticleDiag1246';dlg.style.cssText='width:min(680px,94vw);max-height:85vh;overflow:auto;padding:18px;border:1px solid #999;border-radius:14px;background:var(--card-bg,#fff);color:var(--text-color,#222);z-index:2147483000';
    dlg.innerHTML='<h2 style="margin:0 0 12px">Диагностика сохранения</h2><p data-summary></p><p data-backup></p><pre data-report style="white-space:pre-wrap;overflow-wrap:anywhere;max-height:48vh;overflow:auto;font-size:12px"></pre><div style="display:flex;flex-wrap:wrap;gap:8px"><button type="button" data-refresh>Обновить отчёт</button><button type="button" data-export>Скачать отчёт JSON</button><button type="button" data-close>Закрыть</button></div><small>Отчёт содержит ID статей и имена полей, но не тексты, фотографии, UID или токены. Данные диагностики — за текущую сессию.</small>';
    var stageNames={idle:'Нет попытки в этой сессии',local:'Локальная правка',start:'Начало отправки',backup:'Резервная копия',diff:'Список изменений','compare-local':'Сравнение с локальной базой','read-cloud-meta':'Чтение версии Firebase','read-cloud-records':'Чтение статей с сервера','compare-fields':'Сравнение полей','document-size':'Проверка размера документов','backup-receipt':'Резервирование транзакции',transaction:'Транзакция Firebase','backup-ack':'Сохранение подтверждения','recover-receipt':'Восстановление транзакции','verify-meta':'Проверка версии','verify-history':'Проверка истории','verify-record':'Проверка статьи','verify-final-meta':'Итоговая проверка версии','finish-backup':'Завершение резервирования','form-validation':'Проверка формы','form-save-blocked':'Сохранение формы заблокировано',committed:'Подтверждено сервером',superseded:'Подтверждено, но есть новая версия',unchanged:'Новых изменений нет'};
    function refresh(){var r=diagReport1246();if(!r){dlg.close();return null;}dlg.querySelector('[data-summary]').textContent='Стадия: '+(stageNames[r.stage]||r.stage)+' · '+r.state+(r.code?' · '+r.code:'')+'\n'+r.reason;dlg.querySelector('[data-backup]').textContent='Неотправленные правки: '+(r.backup.pending?'есть':'нет отметки')+' · Резервная копия: '+(r.backup.snapshotConfirmed?'подтверждена':r.backup.pending?'не подтверждена':'нет ожидающей копии');dlg.querySelector('[data-report]').textContent=JSON.stringify(r,null,2);return r;}
    dlg.querySelector('[data-refresh]').onclick=refresh;dlg.querySelector('[data-close]').onclick=function(){dlg.close();};dlg.querySelector('[data-export]').onclick=function(){var r=refresh();if(!r)return;var url=URL.createObjectURL(new Blob([JSON.stringify(r,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='one_piece_article_diagnostics_v1266.json';document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(url);},1000);};
    dlg.addEventListener('close',function(){dlg.remove();});document.body.appendChild(dlg);refresh();if(dlg.isConnected)dlg.showModal();
  }
  window.__wkArticleDiagnostics1246=diagReport1246;
  window.__wkOpenArticleDiagnostics1246=showArticleDiag1246;
  window.__wkArticleFormError1265=function(type,id,code){diagStage1246('local',{articles:[{type:type,id:id,fields:[]}]});diagStage1246('form-save-blocked',{code:code});};
  window.__wkArticlePhotoError1246=function(type,id,rows){diagStage1246('local',{articles:[{type:type,id:id,fields:['arc_photos']}]});diagStage1246('form-validation',{code:'arc-photo-validation',photoRows:rows});};

  function articleWriteStatus1242() {
    var u = session();
    return articleWrite1242 && u && articleWrite1242.uid === u.uid ? Object.assign({}, articleWrite1242) : null;
  }
  window.__wkArticleWriteStatus1242 = articleWriteStatus1242;
  function paintArticleWrite1242() {
    var el = document.getElementById('wikiEditorSaveStatus'), d = articleWriteStatus1242();
    if (!el || !d) return;
    var msg = {pending:'Локально сохранено · ожидает Firebase',sending:'Отправка статей и истории в Firebase…',verifying:'Firebase принял запись · проверка статей и истории…',unverified:'Результат записи пока не подтверждён: '+(d.code||'ошибка'),superseded:'Запись принята; сервер уже содержит более новую версию. Обнови страницу.',committed:'Firebase: статьи и история проверены на сервере ✓',unchanged:'Новых изменений для Firebase не обнаружено',error:'В Firebase не сохранено: ' + (d.code || 'ошибка')}[d.state];
    if (!msg) return;
    var btn=el.parentNode&&el.parentNode.querySelector('[data-article-diag1246]');if(!btn&&el.parentNode){btn=document.createElement('button');btn.type='button';btn.setAttribute('data-article-diag1246','1');btn.textContent='Диагностика';btn.onclick=showArticleDiag1246;el.after(btn);}
    el.textContent = msg; el.className = 'wiki-editor-save-status' + ((d.state === 'error' || d.state === 'unverified' || d.state === 'superseded') ? ' error' : d.state === 'committed' ? ' success' : '');
  }
  window.__wkPaintArticleWrite1242 = paintArticleWrite1242;
  function noteArticleWrite1242(state, detail) {
    var u = me || session(); if (!u) return;
    var prev = articleWrite1242 && articleWrite1242.uid === u.uid && ['sending','verifying','unverified'].indexOf(articleWrite1242.state) >= 0 && ['verifying','unverified','committed','superseded','unchanged','error'].indexOf(state) >= 0 ? articleWrite1242 : {};
    articleWrite1242 = Object.assign({},prev,{uid:u.uid,state:state,at:new Date().toISOString()},detail || {});
    try { paintArticleWrite1242(); } catch(e) {}
  }
  function writeError1242(code, message) { var e = new Error(message || code); e.code = code; return e; }
  function articleOwner1242(owner) {
    return !!owner && cacheOwner1204() === owner && !!me && !!auth && !!auth.currentUser && auth.currentUser.uid === me.uid && canEditRole(me.role);
  }
  function articleGuard1242(owner) { if (!articleOwner1242(owner)) throw writeError1242('article-auth-changed','Сессия редактора изменилась или не подтверждена Firebase'); }
  /* A lower bound on Firestore field bytes. Reject only definitely oversized documents;
     normal Firestore overhead is still checked by the server. */
  function articleDocBytes1242(data) {
    function size(v) {
      if (typeof v === 'string') return docU8(v) + 1;
      if (Array.isArray(v)) return v.reduce(function(n,x){return n+size(x);},0);
      if (v && typeof v === 'object') return Object.keys(v).reduce(function(n,k){return n+docU8(k)+1+size(v[k]);},0);
      return typeof v === 'number' ? 8 : 1;
    }
    return size(data || {});
  }
  function validateArticleWrites1242(ops) {
    ops.forEach(function(op){
      if (op.del || !op.data) return;
      var bytes = articleDocBytes1242(op.data);
      if (bytes > 1048576) {
        var path = String(op.ref && op.ref.path || 'document');
        var err = writeError1242('article-document-too-large', 'Документ ' + path + ' превышает лимит Firestore: ' + bytes + ' байт');
        err.docPath = path; err.bytes = bytes; err.articleStage='document-size';if(op.data.type&&op.data.id!=null)err.articleTarget={type:op.data.type,id:String(op.data.id)}; throw err;
      }
    });
  }
  // Пока правки не дошли до облака, эта отметка не даёт затереть их облачной копией при перезагрузке.
  var PENDING_KEY = 'wkCloudPendingV1';
  function scheduleContentPush() {
    if (PHONE_READ_ONLY) return;
    if (!me || !canEditRole(me.role)) return;
    clearTimeout(contentTimer);
    setSync('saving');
    contentTimer = setTimeout(flushContent, 1400);
  }
  /* ---------- Безопасная отправка правок ----------
     Раньше в облако уходила вся копия статей этой страницы, сравнённая с облачным кэшем.
     Если страница была открыта давно (или файл обновили), её копия устаревала, и любое сохранение
     возвращало старые версии чужих статей — правки коллег пропадали.
     Теперь: страница помнит, какими статьи были при открытии («база»), и отправляет ТОЛЬКО поля,
     которые изменил этот человек. Перед записью берётся свежая облачная версия статьи, правка
     накладывается поверх неё — чужие поля не трогаются. */
  var EXTRA_KEYS = ['accentSettings', 'rewardRankColors', 'customAchievements', 'hiddenFruitIds', 'medalArt'];
  var baseTrusted1242 = false;
  var base = null; // { recs: {type~id: json}, extra: {key: json}, order: {type: json} }
  function baseFrom(content) {
    var b = { recs: {}, extra: {}, order: {} };
    if (!content || !content.collections) return b;
    TYPES.forEach(function (t) {
      var ids = [];
      (content.collections[t] || []).forEach(function (r) { if (!r || r.id == null) return; b.recs[recId(t, r.id)] = JSON.stringify(r); ids.push(r.id); });
      b.order[t] = JSON.stringify(ids);
    });
    EXTRA_KEYS.forEach(function (k) { b.extra[k] = JSON.stringify(content[k] == null ? null : content[k]); });
    return b;
  }
  function captureBase(reason) {
    if (base) return;
    var cache = readJSON(CONTENT_KEY, null);
    var pending = !!lsGet(PENDING_KEY);
    // Остались неотправленные правки с прошлого раза — сравниваем с последней облачной копией этого браузера.
    /* v617: «база» — это то, что было в облаке при загрузке (кэш), а не текущая локальная копия: иначе первая же правка (фото медали, импорт) считалась базой и в облако не уходила */
    if (cache && cache.data && cache.data.collections) { base = baseFrom(contentOf(cache.data)); baseTrusted1242 = true; return; }
    if (pending) return; // never make unsent local edits their own comparison baseline
    var snap = window.__wikiTakeSnapshot ? window.__wikiTakeSnapshot() : null;
    if (!snap || !snap.collections) snap = readJSON(STORAGE_KEY, null);
    if (snap && snap.collections) base = baseFrom(contentOf(snap));
  }
  function setField(obj, k, mine) { if (Object.prototype.hasOwnProperty.call(mine, k)) obj[k] = mine[k]; else delete obj[k]; }
  var CONFLICT_KEY = 'wkCloudConflictsV1';
  function saveCloudConflict(key, baseline, local, remote) {
    try {
      var entries = readJSON(CONFLICT_KEY, []);
      if (!Array.isArray(entries)) entries = [];
      entries.unshift({ at: new Date().toISOString(), key: key, base: baseline, local: local, cloud: remote });
      quietSet(CONFLICT_KEY, JSON.stringify(entries.slice(0, 5)));
    } catch (e) { console.warn('Не удалось записать копию конфликта:', e); }
  }
  function cloudConflict(key, baseVersion, mine, cloud) {
    saveCloudConflict(key, baseVersion, mine, cloud);
    var err = new Error('content-field-conflict: обе стороны изменили одни и те же поля (' + key + '); ни одна не перезаписана');
    err.code = 'content-field-conflict'; err.articleStage='compare-fields';
    if(key.indexOf('record:')===0){var tail=key.slice(7),idx=tail.lastIndexOf(':');if(idx>=0){err.docPath='records/'+tail.slice(0,idx);err.conflictFields=tail.slice(idx+1).split(',');}}
    return err;
  }
  function exportCloudConflicts() {
    var data = lsGet(CONFLICT_KEY);
    if (!data) { toast('Сохранённых конфликтов пока нет.'); return; }
    var url = URL.createObjectURL(new Blob([data], { type: 'application/json;charset=utf-8' }));
    var a = document.createElement('a'); a.href = url;
    a.download = 'one_piece_cloud_conflicts_' + new Date().toISOString().slice(0, 10) + '.json';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
  }
  window.__wkExportCloudConflicts = exportCloudConflicts;
  // v1244: a transaction acknowledgement and a verified readback are distinct.
  // Keep the acknowledged operation in memory until readback succeeds. A retry
  // must not write records or immutable history again. Durable drafts are v1245.
  var articleReceipt1244 = null;
  /* v1245: local journal. A snapshot and its original comparison base are stored
     under the authenticated UID, with a stable transaction receipt BEFORE writes. */
  var DRAFT_OWNER1245='wkArticleDraftOwner1245', draftReady1245=false, draftState1245=null, draftDB1245=null;
  function draftToken1245(){return Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)+'-'+Math.random().toString(36).slice(2);}
  function draftOpen1245(){
    if(draftDB1245)return draftDB1245;
    draftDB1245=new Promise(function(resolve,reject){
      if(!window.indexedDB){reject(writeError1242('article-draft-storage-unavailable'));return;}
      var req=window.indexedDB.open('wkArticleDrafts1245',1);
      req.onupgradeneeded=function(){if(!req.result.objectStoreNames.contains('drafts'))req.result.createObjectStore('drafts',{keyPath:'uid'});};
      req.onsuccess=function(){var d=req.result;d.onversionchange=function(){d.close();draftDB1245=null;};resolve(d);};
      req.onerror=function(){reject(req.error||writeError1242('article-draft-storage-unavailable'));};
      req.onblocked=function(){reject(writeError1242('article-draft-storage-blocked'));};
    }).catch(function(e){draftDB1245=null;throw e;});
    return draftDB1245;
  }
  async function draftRead1245(uid){
    var d=await draftOpen1245();
    return new Promise(function(resolve,reject){var tx=d.transaction('drafts','readonly'),r=tx.objectStore('drafts').get(uid);r.onsuccess=function(){resolve(r.result||null);};r.onerror=function(){reject(r.error);};tx.onabort=function(){reject(tx.error||writeError1242('article-draft-read-aborted'));};});
  }
  async function draftWrite1245(uid,expected,next){
    var d=await draftOpen1245();
    return new Promise(function(resolve,reject){
      var tx;try{tx=d.transaction('drafts','readwrite',{durability:'strict'});}catch(e){tx=d.transaction('drafts','readwrite');}
      var store=tx.objectStore('drafts'),r=store.get(uid),failure=null;
      tx.oncomplete=function(){resolve(next);};tx.onabort=tx.onerror=function(){reject(failure||tx.error||writeError1242('article-draft-write-aborted'));};
      r.onsuccess=function(){try{var old=r.result||null;if((old&&old.revision||null)!==expected)throw writeError1242('article-draft-other-tab','Резервная копия изменилась в другой вкладке');store.put(next);}catch(e){failure=e;tx.abort();}};
    });
  }
  function draftPatch1245(st,patch){
    var job=st.queue.then(async function(){
      var old=st.entry, delta=typeof patch==='function'?patch(old):patch;if(delta===null)return old;
      var next=Object.assign({},old||{uid:st.uid,local:null,baseline:null,receipt:null},delta,{uid:st.uid,revision:draftToken1245(),at:new Date().toISOString()});
      await draftWrite1245(st.uid,old&&old.revision||null,next);st.entry=next;return next;
    });
    st.queue=job.catch(function(e){st.failure=e;});return job;
  }
  function draftContent1245(raw){var v=typeof raw==='string'?JSON.parse(raw):raw;if(!v||!validArticleCollections1205(v.collections))throw writeError1242('article-draft-invalid-snapshot');return Object.assign({version:1,updatedAt:v.updatedAt||new Date().toISOString()},contentOf(v));}
  function draftMarker1245(uid,token){var m=JSON.stringify({uid:uid,token:token});quietSet(DRAFT_OWNER1245,m);quietSet(PENDING_KEY,String(Date.now()));if(lsGet(DRAFT_OWNER1245)!==m||!lsGet(PENDING_KEY))throw writeError1242('article-draft-marker-failed');}
  function draftSave1245(st,local,token){
    captureBase('draft');var baseline=base?JSON.parse(JSON.stringify(base)):null;
    var trusted=!!baseTrusted1242;return draftPatch1245(st,function(old){return {local:local,token:token,baseline:old&&old.baseline||baseline,trusted:old&&old.baseline?!!old.trusted:trusted};});
  }
  function draftError1245(e){console.warn('Article draft:',e);diagStage1246('backup',{code:e&&(e.code||e.name)});noteArticleWrite1242('error',{code:String(e&& (e.code||e.name||e.message)||'article-draft-error')});try{toast('Резервная копия правок не подтверждена. Не закрывай страницу; скачай JSON.',{label:'Скачать',run:exportArticleDraft1245},18000);}catch(_){} }
  async function ensureArticleDraft1245(){
    var st=draftState1245;if(!st||!me||st.uid!==me.uid)throw writeError1242('article-draft-not-ready');
    await st.queue;
    var marker=readJSON(DRAFT_OWNER1245,null);
    if(!lsGet(PENDING_KEY))return st;
    if(!marker||marker.uid!==st.uid)throw writeError1242('article-draft-owner-mismatch');
    if(!st.entry||st.entry.token!==marker.token||!st.entry.local)throw writeError1242('article-draft-snapshot-not-ready');
    if(st.failure)throw st.failure;
    return st;
  }
  async function exportArticleDraft1245(){
    var u=me,owner=cacheOwner1204();if(!articleOwner1242(owner))return;
    var entry=null;try{entry=await draftRead1245(u.uid);}catch(e){}
    if(!articleOwner1242(owner))return;
    var m=readJSON(DRAFT_OWNER1245,null), local=null;
    if(m&&m.uid===u.uid){try{local=draftContent1245(lsGet(STORAGE_KEY));}catch(e){}}
    if(!entry&&!local){toast('Резервных правок этого аккаунта нет.');return;}
    var url=URL.createObjectURL(new Blob([JSON.stringify({format:'one-piece-article-draft-1245',uid:u.uid,entry:entry,latestLocal:local},null,2)],{type:'application/json'}));
    var a=document.createElement('a');a.href=url;a.download='one_piece_article_draft_'+new Date().toISOString().slice(0,10)+'.json';document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(url);},2000);
  }
  async function prepareArticleDraft1245(u,prev,current){
    draftReady1245=false;var oldState=draftState1245;
    if(oldState)await oldState.queue;
    if(!current())return false;
    var marker=readJSON(DRAFT_OWNER1245,null), pending=!!lsGet(PENDING_KEY), reload=false;
    try{
      if(pending&&!marker){if(!prev||!prev.uid||!canEditRole(prev.role))throw writeError1242('article-draft-legacy-owner-unknown');marker={uid:prev.uid,token:draftToken1245()};draftMarker1245(marker.uid,marker.token);}
      if(marker&&(marker.uid!==u.uid||!canEditRole(u.role))){
        // Never attribute the previous user's snapshot to the new editor. If its
        // copy has not reached IndexedDB, archive it with the original baseline.
        var foreign=await draftRead1245(marker.uid);if(!current())return false;
        if(pending&&(!foreign||foreign.token!==marker.token||!foreign.local)){
          var c=readJSON(CONTENT_KEY,null), b=foreign&&foreign.baseline?foreign.baseline:oldState&&oldState.uid===marker.uid&&base?base:c&&c.data?baseFrom(contentOf(c.data)):null;
          var next=Object.assign({},foreign||{uid:marker.uid,receipt:null},{uid:marker.uid,token:marker.token,local:draftContent1245(lsGet(STORAGE_KEY)),baseline:b,trusted:foreign&&foreign.baseline?!!foreign.trusted:!!(b&&c&&!c.provisional&&c.data&&validArticleCollections1205(c.data.collections)),revision:draftToken1245(),at:new Date().toISOString()});
          await draftWrite1245(marker.uid,foreign&&foreign.revision||null,next);
        }
        if(!current())return false;
        var clean=readJSON(CONTENT_KEY,null);if(!clean||!clean.data||!validArticleCollections1205(clean.data.collections))throw writeError1242('article-baseline-missing');
        // Archived owner remains durable even if the browser cache cannot be reset.
        quietSet(STORAGE_KEY,JSON.stringify(clean.data));
        if(!equalArticleValue1244(contentOf(draftContent1245(lsGet(STORAGE_KEY))),contentOf(clean.data)))throw writeError1242('article-draft-restore-failed');
        quietSet(PENDING_KEY,null);quietSet(DRAFT_OWNER1245,null);
        marker=null;pending=false;reload=true;base=null;baseTrusted1242=false;
      }
      if(!canEditRole(u.role)){draftState1245=null;if(reload){location.reload();return false;}return true;}
      var entry=await draftRead1245(u.uid);if(!current())return false;
      var st={uid:u.uid,entry:entry,queue:Promise.resolve(),failure:null};draftState1245=st;
      if(pending&&marker&&marker.uid===u.uid&&(!entry||entry.token!==marker.token)){
        if(entry&&entry.baseline){base=entry.baseline;baseTrusted1242=!!entry.trusted;}
        await draftSave1245(st,draftContent1245(lsGet(STORAGE_KEY)),marker.token);entry=st.entry;
      }
      // A crash between durable completion and clearing the browser flag is
      // not a new edit. Never rebuild a completed transaction from the old cache.
      if(entry&&!entry.local&&!entry.receipt&&pending&&marker&&entry.token===marker.token){
        quietSet(PENDING_KEY,null);quietSet(DRAFT_OWNER1245,null);pending=false;marker=null;
        var cc=readJSON(CONTENT_KEY,null);if(cc){cc.version=0;quietSet(CONTENT_KEY,JSON.stringify(cc));}
        base=entry.baseline||null;baseTrusted1242=!!entry.trusted;
      }
      if(entry&&entry.local){
        if(!current())return false;
        var actual=null;try{actual=draftContent1245(lsGet(STORAGE_KEY));}catch(e){}
        var same=actual&&equalArticleValue1244(contentOf(actual),contentOf(entry.local));
        if(!same||!pending||!marker||marker.token!==entry.token){
          quietSet(STORAGE_KEY,JSON.stringify(entry.local));
          var saved=draftContent1245(lsGet(STORAGE_KEY));if(!equalArticleValue1244(contentOf(saved),contentOf(entry.local)))throw writeError1242('article-draft-restore-failed');
          draftMarker1245(u.uid,entry.token);reload=true;
        }
        base=entry.baseline;baseTrusted1242=!!entry.trusted;pendingSeq++;
        if(entry.receipt)articleReceipt1244=restoreArticleReceipt1245(entry.receipt,entry.token);
      }
      if(reload){location.reload();return false;}
      if(entry&&!entry.local&&!entry.receipt&&entry.baseline&&!pending){await draftPatch1245(st,{baseline:null,trusted:false});if(!current())return false;}
      draftReady1245=true;return true;
    }catch(e){if(current())draftError1245(e);return false;}
  }
  function packArticleReceipt1245(r,expected,after,token){
    function op(x){return {path:x.ref.path,del:!!x.del,data:x.del?null:x.data};}
    return {version:r.version,expected:expected,ops:r.ops.map(op),logs:r.logs.map(op),after:after,token:token,ack:false};
  }
  function restoreArticleReceipt1245(data,currentToken){
    function op(x){return {ref:fb.fs.doc(db,...x.path.split('/')),del:x.del,data:x.data};}
    return {owner:cacheOwner1204(),seq:data.token===currentToken?pendingSeq:pendingSeq-1,version:data.version,metaRef:fb.fs.doc(db,'content','meta'),ops:data.ops.map(op),logs:data.logs.map(op),saved:data,ack:!!data.ack,finish:function(){
      base=data.after;baseTrusted1242=true;
      var cache=readJSON(CONTENT_KEY,null);if(cache){cache.version=0;quietSet(CONTENT_KEY,JSON.stringify(cache));}
    }};
  }
  async function recoverArticleReceipt1245(r){
    if(r.ack)return;
    var m=await readArticleServer1244(r.metaRef,r.owner),v=m.exists()?m.data().version:null;
    if(v===r.saved.expected){
      // The old CAS version still exists. Reuse the exact original history IDs.
      await commitContentCAS(r.ops,r.logs,r.metaRef,r.saved.expected,function(){articleGuard1242(r.owner);});
      r.ack=true;return;
    }
    // A later version alone is not proof of our commit; only the original
    // immutable history (or an exact same-version readback) can prove it.
    if(v===r.version|| (v>r.version&&r.logs.length))return;
    throw writeError1242('article-draft-commit-ambiguous','Не удалось доказать результат прежней транзакции; повторная запись заблокирована');
  }
  async function finishArticleDraft1245(r,result){
    var st=draftState1245;await st.queue;articleGuard1242(r.owner);
    if(st.failure)throw st.failure;
    if(!st.entry||!st.entry.receipt||st.entry.receipt.version!==r.version)throw writeError1242('article-draft-receipt-missing');
    var current=false;
    await draftPatch1245(st,function(old){
      if(!old||!old.receipt||old.receipt.version!==r.version)throw writeError1242('article-draft-receipt-missing');
      current=old.token===r.saved.token;
      return {receipt:null,baseline:r.saved.after,trusted:true,local:current?null:old.local};
    });
    articleGuard1242(r.owner);
    r.finish(result);return current;
  }

  function equalArticleValue1244(a,b) {
    if(a===b)return true;
    if(!a||!b||typeof a!=='object'||typeof b!=='object'||Array.isArray(a)!==Array.isArray(b))return false;
    if(Array.isArray(a))return a.length===b.length&&a.every(function(v,i){return equalArticleValue1244(v,b[i]);});
    var keys=Object.keys(a);return keys.length===Object.keys(b).length&&keys.every(function(k){return Object.prototype.hasOwnProperty.call(b,k)&&equalArticleValue1244(a[k],b[k]);});
  }
  function readArticleServer1244(ref,owner) {
    articleGuard1242(owner);
    return fb.fs.getDocFromServer(ref).then(function(snap){
      articleGuard1242(owner);
      if(!snap|| (snap.metadata&&(snap.metadata.fromCache||snap.metadata.hasPendingWrites)))throw writeError1242('article-readback-not-server','Контрольное чтение не подтверждено сервером');
      return snap;
    });
  }
  async function verifyArticleReceipt1244(receipt) {
    var owner=receipt.owner, metaOp=receipt.ops.find(function(op){return op.ref.path===receipt.metaRef.path;});
    if(!metaOp)throw writeError1242('article-readback-no-meta');
    var expected=metaOp.data.version;
    diagStage1246('verify-meta',{version:receipt.version},owner);
    var first=await readArticleServer1244(receipt.metaRef,owner), initial=first.exists()?first.data():null;
    if(!initial||!Number.isSafeInteger(initial.version)||initial.version<expected)throw writeError1242('article-readback-meta');
    var initialVersion=initial.version;
    var writes=receipt.ops.concat(receipt.logs).filter(function(op){return op.ref.path!==receipt.metaRef.path;});
    var mismatches=[], historyMismatch=[];
    for(var i=0;i<writes.length;i+=12){
      await Promise.all(writes.slice(i,i+12).map(async function(op){
        var snap=await readArticleServer1244(op.ref,owner).catch(function(e){throw diagError1246(e,'verify-'+(op.ref.path.indexOf('edits/')===0?'history':'record'),op.ref);});
        var match=op.del?!snap.exists():snap.exists()&&equalArticleValue1244(op.data,snap.data());
        if(!match)(op.ref.path.indexOf('edits/')===0?historyMismatch:mismatches).push(op.ref.path);
      }));
    }
    diagStage1246('verify-final-meta',{},owner);
    var last=await readArticleServer1244(receipt.metaRef,owner), final=last.exists()?last.data():null;
    if(!final||!Number.isSafeInteger(final.version)||final.version!==initialVersion)throw writeError1242('article-readback-version-moving');
    if(historyMismatch.length){var he=writeError1242('article-readback-history');he.docPath=historyMismatch[0];he.articleStage='verify-history';throw he;}
    var metaMatch=equalArticleValue1244(metaOp.data,final);
    if(final.version===expected&&(!metaMatch||mismatches.length)){var er=writeError1242('article-readback-mismatch');er.docPath=mismatches[0]||receipt.metaRef.path;er.articleStage='verify-record';throw er;}
    // A later editor may have changed/deleted a record. The original immutable
    // history is verified, but do not claim the current article still matches.
    return {state:final.version>expected?'superseded':'committed',version:expected,serverVersion:final.version,checkedRecords:writes.filter(function(op){return op.ref.path.indexOf('records/')===0;}).length,changedAfterWrite:mismatches.length,verifiedHistory:receipt.logs.length};
  }
  function completeArticleReceipt1244(receipt) {
    articleGuard1242(receipt.owner);
    diagStage1246('recover-receipt',{version:receipt.version,articles:receipt.logs.map(function(l){return {type:l.data.type,id:l.data.id,action:l.data.action,fields:l.data.fields};})},receipt.owner);
    noteArticleWrite1242('verifying',{version:receipt.version});
    return recoverArticleReceipt1245(receipt).then(function(){return verifyArticleReceipt1244(receipt);}).then(async function(result){
      articleGuard1242(receipt.owner);
      diagStage1246('finish-backup',{serverVersion:result.serverVersion},receipt.owner);
      await finishArticleDraft1245(receipt,result);
      articleReceipt1244=null;
      return Object.assign(result,{seq:receipt.seq});
    });
  }
  var contentRepairInProgress = false;
  function safePush(owner1242, seq1244) {
    articleGuard1242(owner1242);
    if(articleReceipt1244 && articleReceipt1244.owner===owner1242)return completeArticleReceipt1244(articleReceipt1244);
    if(articleReceipt1244)articleReceipt1244=null;
    if (contentRepairInProgress) return Promise.reject(writeError1242('article-repair-busy','Выполняется восстановление статей')); 
    diagStage1246('compare-local',{},owner1242);
    var draftAtStart1245=draftState1245&&draftState1245.entry, tokenAtStart1245=draftAtStart1245&&draftAtStart1245.token;
    var cloudCopy = readJSON(CONTENT_KEY, null);
    if (contentLoadStatus === 'partial' || (cloudCopy && cloudCopy.provisional))
      return Promise.reject(new Error('cloud-partial-content: неполная облачная база; запись заблокирована'));
    if (!cloudCopy || !cloudCopy.data || !validArticleCollections1205(cloudCopy.data.collections)) return Promise.reject(writeError1242('article-baseline-missing','Нет полной облачной базы для сравнения; локальная копия сохранена'));
    captureBase('push');
    if (!baseTrusted1242) return Promise.reject(writeError1242('article-baseline-missing','Страница открыта без подтверждённой облачной базы; экспортируй локальные правки и обнови страницу'));
    var snap = draftAtStart1245&&draftAtStart1245.local; if (!snap || !snap.collections || !base) return Promise.reject(writeError1242('article-local-snapshot-missing','Не найдена локальная копия статей для отправки'));
    var cur = contentOf(snap), changes = [], curKeys = {};
    if(!validArticleCollections1205(cur.collections))return Promise.reject(new Error('invalid-record-collection: локальная база содержит конфликтующие ID'));
    if (TYPES.some(function (t) { return !Array.isArray(snap.collections[t]); })) {
      return Promise.reject(new Error('incomplete-local-content: локальная база неполная, отправка заблокирована'));
    }
    TYPES.forEach(function (t) {
      (cur.collections[t] || []).forEach(function (r) {
        if (!r || r.id == null) return;
        var k = recId(t, r.id), j = JSON.stringify(r); curKeys[k] = 1;
        var b = base.recs[k];
        if (b === undefined) changes.push({ t: t, id: r.id, k: k, mine: r, j: j, b: null, fields: Object.keys(r) });
        else { var f = changedFields(b, j); if (f.length) changes.push({ t: t, id: r.id, k: k, mine: r, j: j, b: b, fields: f }); }
      });
    });
    var deletes = Object.keys(base.recs).filter(function (k) { return !curKeys[k]; });
    diagStage1246('diff',{articles:changes.map(function(c){return {type:c.t,id:c.id,action:c.b?'update':'create',fields:c.fields};}).concat(deletes.map(function(k){return {type:k.split('~')[0],id:k.split('~').slice(1).join('~'),action:'delete',fields:[]};}))},owner1242);
    // Массовые исчезновения в локальном кэше обычно означают сбой загрузки, а не удаление пользователем.
    if (deletes.length > Math.max(5, Math.ceil(Object.keys(base.recs).length * .05))) {
      return Promise.reject(new Error('mass-delete-guard: обнаружено слишком много удалённых локальных записей (' + deletes.length + ')'));
    }
    var extraKeys = EXTRA_KEYS.filter(function (k) { return JSON.stringify(cur[k] == null ? null : cur[k]) !== base.extra[k]; });
    diagStage1246('diff',{extraFields:extraKeys},owner1242);
    var curOrder = {}; TYPES.forEach(function (t) { curOrder[t] = (cur.collections[t] || []).filter(function (r) { return r && r.id != null; }).map(function (r) { return r.id; }); });
    noteArticleWrite1242('sending',{records:changes.length,deletes:deletes.length,extra:extraKeys.length,fields:changes.slice(0,20).map(function(c){return {id:String(c.id),type:c.t,fields:c.fields.slice(0,40)};})});
    var orderChanged1247=TYPES.some(function(t){return JSON.stringify(curOrder[t])!==base.order[t];});
    if (!changes.length && !deletes.length && !extraKeys.length && !orderChanged1247) return Promise.resolve(false);
    var metaRef = fb.fs.doc(db, 'content', 'meta');
    // Сначала читаем версию, затем записи. CAS ниже отменит запись, если версия сменилась.
    diagStage1246('read-cloud-meta',{},owner1242);
    return readArticleServer1244(metaRef,owner1242).catch(function(e){throw diagError1246(e,'read-cloud-meta',metaRef);}).then(function (metaSnap) {
      articleGuard1242(owner1242);
      diagStage1246('read-cloud-records',{},owner1242);
      function readRecord(k){var ref=fb.fs.doc(db,'records',k);return readArticleServer1244(ref,owner1242).catch(function(e){throw diagError1246(e,'read-cloud-records',ref);});}
      var reads = changes.map(function(c){return readRecord(c.k);}).concat(deletes.map(readRecord));
      return Promise.all(reads).then(function (docs) { return [metaSnap].concat(docs); });
    }).then(function (res) {
      articleGuard1242(owner1242);
      diagStage1246('compare-fields',{},owner1242);
      var metaSnap = res[0], meta = metaSnap.exists() ? metaSnap.data() : null;
      if (!meta) throw writeError1242('article-cloud-meta-missing','В облаке нет content/meta; первичная загрузка выполняется отдельно администратором');
      if(!Number.isSafeInteger(meta.version)||meta.version<=0||!Number.isSafeInteger(meta.records)||meta.records<0)throw writeError1242('article-cloud-meta-invalid','Некорректная версия или число записей Firebase');
      var now = new Date().toISOString(), ops = [], logOps = [], merged = 0, written = {}, removed = [], keptDeleted = 0, createdN = 0, removedN = 0;
      changes.forEach(function (c, i) {
        var d = res[1 + i], cj = d.exists() ? d.data().json : null, out = c.j;
        if(d.exists() && typeof cj!=='string')throw cloudConflict('invalid-remote:'+c.k,c.b,c.j,cj);
        if(d.exists()){var remote1206;try{remote1206=JSON.parse(cj);verifyArticleDoc1205(c.k,d.data(),remote1206,{});}catch(e){throw cloudConflict('invalid-remote:'+c.k,c.b,c.j,cj);}}
        if(!d.exists() && c.b)throw cloudConflict('remote-deleted:'+c.k,c.b,c.j,null);
        if (cj && c.b && changedFields(c.b, cj).length) {
          // Кто-то менял эту же статью: берём облачную версию и кладём сверху только свои поля.
          var obj = {}; try { obj = JSON.parse(cj); } catch (e) {}
          var changedRemote = changedFields(c.b, cj);
          var overlaps = c.fields.filter(function (field) {
            return changedRemote.indexOf(field) >= 0 && JSON.stringify(obj[field]) !== JSON.stringify(c.mine[field]);
          });
          if (overlaps.length) throw cloudConflict('record:' + c.k + ':' + overlaps.join(','), c.b, c.j, cj);
          c.fields.forEach(function (f) { setField(obj, f, c.mine); });
          out = JSON.stringify(obj); merged++;
        } else if (cj && !c.b) {
          if(changedFields(cj,c.j).length)throw cloudConflict('duplicate-create:'+c.k,null,c.j,cj);
          out=cj;
        }
        if (cj === out) { written[c.k] = out; return; }
        if (!d.exists()) createdN++;
        ops.push({ ref: fb.fs.doc(db, 'records', c.k), data: { type: c.t, id: String(c.id), json: out, updatedAt: now, by: me.login, byName: me.name } });
        logOps.push(editOp(c.t, c.id, recTitle(c.mine), cj ? 'update' : 'create', cj || c.b, out));
        written[c.k] = out;
      });
      deletes.forEach(function (k, i) {
        var d = res[1 + changes.length + i], cj = d.exists() ? d.data().json : null;
        if (!d.exists()) { removed.push(k); return; }
        try { if(typeof cj!=='string'||!cj)throw new Error('invalid');var parsed=JSON.parse(cj);if(!parsed||typeof parsed!=='object'||Array.isArray(parsed))throw new Error('invalid');verifyArticleDoc1205(k,d.data(),parsed,{}); } catch(e){throw cloudConflict('invalid-remote:'+k,base.recs[k],null,cj);}
        if (changedFields(base.recs[k], cj).length) throw cloudConflict('delete:'+k,base.recs[k],null,cj); // Не подтверждать несостоявшееся удаление.
        ops.push({ ref: fb.fs.doc(db, 'records', k), del: true }); removed.push(k); removedN++;
        var old = null; try { old = JSON.parse(cj); } catch (e) {}
        logOps.push(editOp(k.split('~')[0], old ? old.id : k.split('~').slice(1).join('~'), recTitle(old), 'delete', cj, null));
      });
      // Порядок: облачный + свои новые статьи в конец, без удалённых
      var order; try { order=JSON.parse(meta.order||'{}');if(!order||typeof order!=='object'||Array.isArray(order)||TYPES.some(function(t){return order[t]!==undefined&&(!Array.isArray(order[t])||order[t].some(function(id){return !validArticleId1205(id);})||new Set(order[t].map(function(id){return recId(t,id);})).size!==order[t].length);}))throw new Error('invalid'); }catch(e){throw writeError1242('article-cloud-order-invalid','Повреждён порядок статей в Firebase');}
      TYPES.forEach(function (t) {
        var list = (order[t] || []).slice();
        removed.forEach(function (k) { if (k.split('~')[0] !== t) return; var rid = k.split('~').slice(1).join('~'); list = list.filter(function (x) { return recId(t, x) !== k; }); });
        var mineMoved = JSON.stringify(curOrder[t]) !== base.order[t] && changes.every(function (c) { return c.t !== t || c.b; }) && !removed.some(function (k) { return k.split('~')[0] === t; });
        if (mineMoved) {
          var key=function(id){return recId(t,id);}, remoteSet=new Set(list.map(key)), baseIds=JSON.parse(base.order[t]||'[]'), baseSet=new Set(baseIds.map(key)), localSet=new Set(curOrder[t].map(key));
          var shared=function(id){var k=key(id);return remoteSet.has(k)&&baseSet.has(k)&&localSet.has(k);};
          var before=baseIds.filter(shared).map(key), mineOrder=curOrder[t].filter(shared), mineKeys=mineOrder.map(key), remoteKeys=list.filter(shared).map(key);
          if(!equalArticleValue1244(remoteKeys,before)&&!equalArticleValue1244(remoteKeys,mineKeys))throw cloudConflict('order:'+t,before,mineKeys,remoteKeys);
          // Replace only slots occupied by common records, preserving other editors' additions/deletions.
          var pos=0,remoteValues=new Map(list.map(function(id){return [key(id),id];}));
          list=list.map(function(id){return shared(id)?remoteValues.get(key(mineOrder[pos++])):id;});
        }
        changes.forEach(function (c) { if (c.t === t && !list.some(function(id){return recId(t,id)===c.k;})) list.push(c.id); });
        order[t] = list;
      });
      // Общие настройки: меняем только свои ключи
      var extra = {}; try { extra = JSON.parse(meta.extra || '{}'); } catch (e) {}
      extraKeys.forEach(function (k) {
        var mine = cur[k], was = null; try { was = JSON.parse(base.extra[k]); } catch (e) {}
        if (mine && typeof mine === 'object' && !Array.isArray(mine)) {
          var target = extra[k] && typeof extra[k] === 'object' && !Array.isArray(extra[k]) ? extra[k] : {}, w = was && typeof was === 'object' ? was : {};
          Object.keys(mine).concat(Object.keys(w)).forEach(function (sk) {
            if (JSON.stringify(mine[sk]) !== JSON.stringify(w[sk])) {
              if (JSON.stringify(target[sk]) !== JSON.stringify(w[sk]) && JSON.stringify(target[sk]) !== JSON.stringify(mine[sk]))
                throw cloudConflict('extra:' + k + ':' + sk, w[sk], mine[sk], target[sk]);
              if (Object.prototype.hasOwnProperty.call(mine, sk)) target[sk] = mine[sk]; else delete target[sk];
            }
          });
          extra[k] = target;
        } else {
          if (JSON.stringify(extra[k]) !== JSON.stringify(was) && JSON.stringify(extra[k]) !== JSON.stringify(mine))
            throw cloudConflict('extra:' + k, was, mine, extra[k]);
          extra[k] = mine;
        }
      });
      var cache = readJSON(CONTENT_KEY, null);
      var foreign = !(cache && cache.version === meta.version) && meta.updatedBy !== me.login;
      if (!ops.length && !extraKeys.length && JSON.stringify(order) === meta.order) { base = baseFrom(cur); return false; }
      var version = Math.max(Date.now(), (+meta.version || 0) + 1);
      ops.push({ ref: metaRef, data: { version: version, updatedAt: now, updatedBy: me.login, order: JSON.stringify(order), extra: extraOut(extra, ops), records: Math.max(0, (meta.records || 0) + createdN - removedN) } });
      return Promise.resolve().then(async function () {
        articleGuard1242(owner1242);
        diagStage1246('document-size',{version:version},owner1242);
        validateArticleWrites1242(ops.concat(logOps));
        if(ops.length+logOps.length>350)throw new Error('too-many-content-changes');
        var receipt={owner:owner1242,seq:seq1244,version:version,metaRef:metaRef,ops:ops,logs:logOps,finish:function(result1244){
        // База — то, что этот человек видит у себя: дальше снова отправятся только его новые правки.
        changes.forEach(function (c) { base.recs[c.k] = c.j; });
        try { recMetaSet(changes.filter(function (c) { return written[c.k] != null; }).map(function (c) { return c.k; }), now); } catch (e) {}
        removed.forEach(function (k) { delete base.recs[k]; });
        deletes.forEach(function (k) { delete base.recs[k]; });
        EXTRA_KEYS.forEach(function (k) { base.extra[k] = JSON.stringify(cur[k] == null ? null : cur[k]); });
        TYPES.forEach(function (t) { base.order[t] = JSON.stringify(curOrder[t]); });
        // Кэш облака: свои записи кладём поверх; если в облаке были чужие изменения — при следующем входе он обновится целиком.
        try {
          var cd = cache && cache.data && cache.data.collections ? cache.data : { version: 1, collections: {} };
          TYPES.forEach(function (t) {
            var arr = (cd.collections[t] || []).slice(), idx = {};
            arr.forEach(function (r, i) { if (r && r.id != null) idx[recId(t, r.id)] = i; });
            Object.keys(written).forEach(function (k) { if (k.split('~')[0] !== t) return; var obj = JSON.parse(written[k]); if (idx[k] != null) arr[idx[k]] = obj; else arr.push(obj); });
            removed.forEach(function (k) { if (k.split('~')[0] !== t || idx[k] == null) return; arr[idx[k]] = null; });
            cd.collections[t] = arr.filter(Boolean);
          });
          EXTRA_KEYS.forEach(function (k) { if (extra[k] !== undefined) cd[k] = extra[k]; });
          cd.updatedAt = now; cd.updatedBy = me.login;
          quietSet(CONTENT_KEY, JSON.stringify({ version: foreign || merged || result1244.state==='superseded' ? 0 : version, data: cd }));
        } catch (e) {}
        // История записана в той же транзакции, что и сами статьи.
        if (result1244.state==='committed' && (merged || foreign)) toast('Твои правки сохранены и аккуратно совмещены с правками ' + nameOf(meta.updatedBy) + '. Обнови страницу, чтобы увидеть всё вместе.', { label: 'Обновить', run: function () { syncContent().then(function () { location.reload(); }); } }, 15000);
        if (keptDeleted) toast('Статью не удалил из облака: её успели изменить. Обнови страницу и удали снова, если нужно.');
        }};
        var st=draftState1245;
        receipt.saved=packArticleReceipt1245(receipt,meta.version,baseFrom(cur),tokenAtStart1245);
        await st.queue;articleGuard1242(owner1242);
        if(st.failure)throw st.failure;
        diagStage1246('backup-receipt',{},owner1242);
        await draftPatch1245(st,{receipt:receipt.saved});
        articleGuard1242(owner1242);articleReceipt1244=receipt;
        try{
          diagStage1246('transaction',{},owner1242);
          await commitContentCAS(ops,logOps,metaRef,meta.version,function(){articleGuard1242(owner1242);});
          receipt.ack=true;
        }catch(e){
          if(articleOwner1242(owner1242)&&/^(permission-denied|invalid-argument|cloud-version-conflict|failed-precondition)$/.test(String(e.code||''))){
            await draftPatch1245(st,{receipt:null});articleReceipt1244=null;
          }
          throw e;
        }
        diagStage1246('backup-ack',{},owner1242);
        if(articleOwner1242(owner1242))await draftPatch1245(st,{receipt:Object.assign({},receipt.saved,{ack:true})});
        return completeArticleReceipt1244(receipt);
      });
    });
  }
  function flushContent() {
    clearTimeout(contentTimer); contentTimer = 0;
    var owner1242 = cacheOwner1204();
    if (!draftReady1245 || !articleOwner1242(owner1242) || !db || !fb) {
      if (lsGet(PENDING_KEY) && me && canEditRole(me.role)) noteArticleWrite1242('error',{code:'article-auth-unconfirmed'});
      return Promise.resolve(false);
    }
    var run = function () {
      if (!articleOwner1242(owner1242)) return false;
      var seqAtStart = pendingSeq;
      var hadPending = !!lsGet(PENDING_KEY);
      // Promise.resolve catches synchronous failures in diff construction as well.
      return Promise.resolve().then(async function(){
        if(!hadPending&&!articleReceipt1244)return false;
        diagStage1246('start',{},owner1242);diagStage1246('backup',{},owner1242);
        await ensureArticleDraft1245();articleGuard1242(owner1242);
        seqAtStart=pendingSeq;
        return safePush(owner1242,seqAtStart);
      }).then(async function (wrote) {
        if (!articleOwner1242(owner1242)) return false;
        if (pendingSeq === (wrote ? wrote.seq : seqAtStart)) {
          var st=draftState1245;
          if(hadPending&&st&&st.entry&&st.entry.local&&!st.entry.receipt){
            await draftPatch1245(st,function(old){return pendingSeq===(wrote?wrote.seq:seqAtStart)&&old&&!old.receipt?{local:null,baseline:null,trusted:false}:null;});
            if(!articleOwner1242(owner1242))return false;
          }
          if(pendingSeq !== (wrote ? wrote.seq : seqAtStart)){scheduleContentPush();return !!wrote;}
          var currentMarker=readJSON(DRAFT_OWNER1245,null);
          if(currentMarker&&(!st||!st.entry||currentMarker.uid!==st.uid||currentMarker.token!==st.entry.token))throw writeError1242('article-draft-other-tab');
          quietSet(PENDING_KEY, null);quietSet(DRAFT_OWNER1245,null);
          setSync('ok');
          if(hadPending||wrote)diagStage1246(wrote?wrote.state:'unchanged',{code:'',version:wrote&&wrote.version,serverVersion:wrote&&wrote.serverVersion},owner1242);
          if (hadPending || wrote) noteArticleWrite1242(wrote ? wrote.state : 'unchanged',Object.assign({code:'',document:'',bytes:0},wrote||{}));
          if(wrote&&wrote.state==='committed')toast('Firebase: статьи и история проверены на сервере ✓');
          if(wrote&&wrote.state==='superseded')toast('Запись принята, история проверена; в облаке уже более новая версия. Обнови страницу.',{label:'Обновить',run:function(){syncContent().then(function(){location.reload();});}},15000);
        } else { setSync('saving'); noteArticleWrite1242('pending'); scheduleContentPush(); }
        return !!wrote;
      }).catch(function (e) {
        if (!articleOwner1242(owner1242)) return false;
        console.warn('Не сохранилось в облако:', e); setSync('error');
        var code = String(e && (e.code || e.name==='QuotaExceededError'&&e.name || e.message) || 'ошибка');
        diagStage1246(e&&e.articleStage||articleDiag1246&&articleDiag1246.stage||'unknown',{code:code,document:e&&e.docPath||'',bytes:e&&e.bytes||0,conflictFields:e&&e.conflictFields||[],problemArticle:e&&e.articleTarget},owner1242);
        if(articleReceipt1244&&articleReceipt1244.owner===owner1242){
          noteArticleWrite1242('unverified',{code:code.slice(0,180),document:e&&e.docPath||'',version:articleReceipt1244.version});
          toast('Результат транзакции не проверен ('+code+'). Повторим сверку по сохранённому журналу.',{label:'Проверить',run:function(){flushContent();}},15000);
          clearTimeout(contentTimer);contentTimer=setTimeout(flushContent,20000);return false;
        }
        noteArticleWrite1242('error',{code:code.slice(0,180),document:e&&e.docPath||'',bytes:e&&e.bytes||0});
        if(/article-draft-/.test(code)||/QuotaExceeded|AbortError|InvalidStateError/.test(String(e&&e.name||''))){draftError1245(e);return false;}
        if (code.indexOf('content-field-conflict') >= 0) {
          toast('Обе версии статьи изменились. Облако не перезаписано; твоя версия осталась локально. Скачай конфликт и сравни.', { label: 'Скачать JSON', run: exportCloudConflicts }, 20000);
          return false;
        }
        if (/article-document-too-large/.test(code)) {
          toast('Сохранение заблокировано: документ '+String(e.docPath||'')+' превышает 1 МиБ. Локальные правки сохранены. Используй внешнюю ссылку вместо большого встроенного фото.',null,20000); return false;
        }
        if (/mass-delete-guard|incomplete-local-content|too-many-content-changes|article-baseline-missing|article-local-snapshot-missing|article-cloud-meta-missing|article-cloud-meta-invalid|article-cloud-order-invalid|cloud-partial-content|permission-denied/.test(code)) {
          toast('Сохранение заблокировано ('+code+'). Локальные правки сохранены. Проверь облачную базу, права редактора и резервную копию.',null,20000); return false;
        }
        toast('Не удалось сохранить статьи (' + code + '). Локальные правки сохранены; повторю после проверки облака.', { label: 'Повторить', run: function () { flushContent(); } });
        clearTimeout(contentTimer); contentTimer = setTimeout(flushContent, 20000);
        return false;
      });
    };
    contentBusy = (contentBusy || Promise.resolve()).then(run, run);
    return contentBusy;
  }

  /* ---------- Файл новее облака: подтягиваем в облако то, что новее в HTML (только админ, при входе) ----------
     Раньше облако всегда побеждало файл: загруженный на GitHub файл с новыми фото/текстами выглядел как старый,
     пока не сделаешь импорт JSON. Теперь при входе админа каждая статья сравнивается так:
       • в облаке правка НОВЕЕ файла (updatedAt записи > времени создания файла) — остаётся облачная, правки Валика целы;
       • иначе, если в файле статья отличается по полям, — в облако уходит версия из файла;
       • статья есть только в файле — добавляется, если её не удаляли в облаке после создания файла;
       • статьи, которых нет в файле, не трогаются и не удаляются.
     Каждое изменение пишется в «Историю правок» (там работает «↩ Вернуть как было»). Повторно то же самое не делается:
     после записи updatedAt в облаке становится новее файла. */
  

  /* ---------- Полная замена статей в облаке данными из этого HTML-файла (только администратор) ----------
     Берёт встроенную в файл копию (wikiEmbeddedBackup), записывает в облако все её статьи, удаляет
     из облака статьи, которых в файле нет, и ставит порядок и общие настройки из файла.
     Личные данные участников (прогресс, избранное, топы, история просмотров) не трогаются. */
  function fileSnapshot() {
    try { if (window.__wkDataOffline || window.__wkDataMissing) return null; var n = document.getElementById('wikiEmbeddedBackup'); var d = n ? JSON.parse(n.textContent || '{}') : null; return d && d.collections ? d : null; } catch (e) { return null; }
  }
  var replaceBusy = false;
  
  // Коллега сохранил правки, пока страница открыта — подсказываем обновить (свои правки при этом не теряются).
  var cloudWatch1287 = null, notifiedVersion = '';
  function stopCloudWatch1287() {
    var old = cloudWatch1287; cloudWatch1287 = null; notifiedVersion = '';
    maintenance1201.remove('content-meta');
    if (old && old.off) { try { old.off(); } catch (e) {} }
  }
  function watchCloud() {
    if (!db || !fb || !me || !cloudActor1199(me.uid)) return;
    var owner = cacheOwner1204(), uid = me.uid;
    if (cloudWatch1287 && cloudWatch1287.owner === owner) return;
    stopCloudWatch1287();
    var watcher = {owner:owner, off:null}; cloudWatch1287 = watcher;
    function current() { return cloudWatch1287 === watcher && cacheOwner1204() === owner && cloudActor1199(uid); }
    var ref = fb.fs.doc(db, 'content', 'meta');
    function accept(snap) {
      if (!current() || !snap || !snap.exists() || (snap.metadata && snap.metadata.fromCache)) return;
      var meta = snap.data() || {}, cache = readJSON(CONTENT_KEY, null);
      if (cache && (cache.version === meta.version || cache.version === 'partial:' + meta.version)) return;
      // Телефон и обычные читатели сами подтягивают статьи; не пишут в Firebase.
      if (!canEditRole(me.role) && !lsGet(PENDING_KEY)) { retryCloudContent(false); return; }
      if (meta.updatedBy === me.login || String(meta.version) === notifiedVersion) return;
      notifiedVersion = String(meta.version);
      toast(nameOf(meta.updatedBy) + ' сохранил(а) правки в статьях. Обнови страницу, чтобы увидеть их.',
        { label: 'Обновить', run: function () { if (current()) flushAll().then(function () { if (current()) return retryCloudContent(true); }); } }, 20000);
    }
    if (fb.fs.onSnapshot) {
      try { watcher.off = fb.fs.onSnapshot(ref, accept, function (e) { if (current()) console.warn('Cloud watcher:', e); }); }
      catch (e) { console.warn('Cloud watcher unavailable:', e); }
    }
    function check() {
      if (!current() || document.visibilityState !== 'visible') return;
      return fb.fs.getDocFromServer(ref).then(accept).catch(function () {});
    }
    maintenance1201.add('content-meta', check, 240000, 240000, 60000, 800);
  }
  function setSync(s) { syncState = s; renderMe(); }

  /* =========================================================
     ЛИЧНЫЕ ДАННЫЕ: users/{uid} = { login, name, keys: {localStorageKey: value|null}, updatedAt }
     ========================================================= */
  var dirty = {}, personalTimer = 0, personalFlight = null, personalSent = {}, personalEpoch = 0, personalFails = 0, personalOwner = '';
  function personalSwitch1110(u) {
    var uid = u ? u.uid : '';
    if (uid === personalOwner) return;
    personalOwner = uid; personalEpoch++; clearTimeout(personalTimer); personalTimer = 0;
    dirty = {}; personalSent = {}; personalFlight = null; personalFails = 0;
    if (persOff) { try { persOff(); } catch(e) {} persOff = null; } persUid = '';
  }
  function personalCurrent1110(uid, epoch) { return !!(me && me.uid === uid && personalEpoch === epoch); }
  function personalSchedule1110(delay) {
    clearTimeout(personalTimer); personalTimer = setTimeout(function(){ personalTimer = 0; flushPersonal(); }, delay);
  }
  function syncPersonal(switched) {
    if (me.role === 'guest') {
      var want = lsGet(GUEST_PROGRESS_KEY) || JSON.stringify({ chapter: GUEST.progress.chapter, episode: GUEST.progress.episode });
      var cur = lsGet(PROGRESS_KEY), changed = false;
      if (cur !== want) { quietSet(PROGRESS_KEY, want); changed = true; }
      if (switched) ['onePieceWikiFilmProgressV1', 'onePieceWikiFavorites', 'onePieceWikiRecentVisits', 'onePieceWikiSkippedArcsV1'].forEach(function (k) { if (lsGet(k) != null) { quietSet(k, null); changed = true; } });
      return Promise.resolve(changed);
    }
    var uid = me.uid, epoch = personalEpoch, ref = fb.fs.doc(db, 'users', uid);
    return fb.fs.getDocFromServer(ref).then(function (snap) {
      if (!personalCurrent1110(uid, epoch)) return false;
      var keys;
      if (!snap.exists()) {
        // Первый вход: админ переносит то, что уже есть в этом браузере; участники начинают с чистого листа.
        keys = {};
        PERSONAL_KEYS.forEach(function (k) { keys[k] = me.role === 'admin' ? lsGet(k) : null; });
        if (PHONE_READ_ONLY) return false; // если облачная учётка ещё не создана, локальные настройки телефона не стираем
        return fb.fs.setDoc(ref, { login: me.login, name: me.name, role: me.role, keys: keys, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }).then(function () { return personalCurrent1110(uid, epoch) ? applyKeys(keys) : false; });
      }
      keys = snap.data().keys || {};
      return applyKeys(keys);
    });
  }
  function applyKeys(keys) {
    var changed = false;
    PERSONAL_KEYS.forEach(function (k) {
      if (dirty[k] || Object.prototype.hasOwnProperty.call(personalSent,k)) return;
      var has = Object.prototype.hasOwnProperty.call(keys, k), v = has ? keys[k] : null;
      /* Ключ добавили позже: если в облаке его ещё нет, а на устройстве есть, не стираем, а отправляем в облако */
      if (!has && lsGet(k) != null && me.role !== 'guest') { schedulePersonalPush(k); return; }
      if (lsGet(k) !== v) { quietSet(k, v); changed = true; if (k === 'onePieceWikiUnitTitlesV1') { try { if (window.__wkUnitTitlesReset) window.__wkUnitTitlesReset(); } catch (e) {} } }
    });
    return changed;
  }
  function schedulePersonalPush(key) {
    if (!me || me.role === 'guest') return;
    dirty[key] = true;
    if (syncState !== 'saving') setSync('saving');
    if (!personalFlight && !personalTimer) personalSchedule1110(personalFails ? Math.min(30000, 2000 * personalFails) : 1000);
  }
  function flushPersonal() {
    clearTimeout(personalTimer); personalTimer = 0;
    if (!me || me.role === 'guest' || !db) return Promise.resolve(false);
    var uid = me.uid, epoch = personalEpoch;
    if (personalFlight) return personalFlight.then(function(ok){
      return ok && personalCurrent1110(uid,epoch) && Object.keys(dirty).length ? flushPersonal() : ok;
    });
    var keys = {};
    Object.keys(dirty).forEach(function (k) { keys[k] = lsGet(k); });
    if (!Object.keys(keys).length) return Promise.resolve(true);
    if (navigator.onLine === false) { if(syncState !== 'error') setSync('error'); return Promise.resolve(false); }
    var sent = dirty; dirty = {}; personalSent = keys;
    var payload = PHONE_READ_ONLY ? {keys:keys,updatedAt:new Date().toISOString()} : {login:me.login,name:me.name,role:me.role,keys:keys,updatedAt:new Date().toISOString()};
    function finish(ok,e) {
      if (!personalCurrent1110(uid,epoch)) return false;
      personalFlight = null; personalSent = {};
      if (ok) personalFails = 0;
      else { personalFails++; Object.keys(sent).forEach(function(k){ dirty[k] = true; }); console.warn(e); }
      var more = Object.keys(dirty).length > 0;
      setSync(ok ? (more ? 'saving' : 'ok') : 'error');
      if (more && navigator.onLine !== false) personalSchedule1110(ok ? 0 : Math.min(30000, 2000 * personalFails));
      return ok;
    }
    personalFlight = Promise.resolve().then(function(){
      if (!personalCurrent1110(uid,epoch)) return false;
      return fb.fs.setDoc(fb.fs.doc(db,'users',uid),payload,{merge:true}).then(function(){return true;});
    }).then(function(ok){return finish(ok);},function(e){return finish(false,e);});
    return personalFlight;
  }
  window.addEventListener('online',function(){ if(Object.keys(dirty).length) flushPersonal(); });
  document.addEventListener('visibilitychange',function(){if(!document.hidden && Object.keys(dirty).length && !personalFlight && !personalTimer) personalSchedule1110(300);});
  /* Живая подписка на личные данные: прогресс по манге/аниме, фильмы, избранное меняются на другом устройстве, пока страница открыта */
  var persOff = null, persUid = '', persToastAt = 0;
  function watchPersonal() {
    try {
      if (!me || me.role === 'guest' || !db || !fb || !fb.fs.onSnapshot) return;
      if (persOff && persUid === me.uid) return;
      if (persOff) { try { persOff(); } catch (e) {} persOff = null; }
      persUid = me.uid;
      var uid = me.uid, epoch = personalEpoch;
      persOff = fb.fs.onSnapshot(fb.fs.doc(db, 'users', uid), function (snap) {
        try {
          if (!personalCurrent1110(uid,epoch)) return;
          if (!snap.exists() || (snap.metadata && (snap.metadata.hasPendingWrites || snap.metadata.fromCache))) return;
          var keys = (snap.data() || {}).keys || {};
          var prog0 = lsGet(PROGRESS_KEY) + '|' + lsGet('onePieceWikiFilmProgressV1');
          var changed = applyKeys(keys);
          if (!changed) return;
          var prog1 = lsGet(PROGRESS_KEY) + '|' + lsGet('onePieceWikiFilmProgressV1');
          if (prog0 !== prog1 && Date.now() - persToastAt > 4000) {
            persToastAt = Date.now();
            toast('Прогресс обновлён на другом устройстве.', { label: 'Обновить страницу', run: function () { location.reload(); } }, 20000);
          }
        } catch (e) {}
      }, function () {});
    } catch (e) {}
  }
  function flushAll() { try { if (deckTimer) { clearTimeout(deckTimer); pushDeck(); } } catch (e) {} return Promise.all([flushPersonal(), (contentTimer || lsGet(PENDING_KEY)) ? flushContent() : Promise.resolve(), flushTops()]).catch(function () {}); }
  window.addEventListener('pagehide', function () { flushAll(); });
  window.addEventListener('online',function(){if(draftReady1245&&lsGet(PENDING_KEY))flushContent();});
  window.addEventListener('beforeunload',function(e){if(draftReady1245&&lsGet(PENDING_KEY)){e.preventDefault();e.returnValue='';}});
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') flushAll(); });

  onStorageWrite(function (key) {
    /* v612: фото достижений лежали только в этом браузере: если снимка редактора ещё не было, в облако они не уходили */
    if (key === 'onePieceWikiMedalArtV1' || key === 'onePieceWikiCustomAchievementsV1') {
      try {
        var ms = me || session();
        if (ms && draftReady1245 && me && me.uid===ms.uid && canEditRole(ms.role)) {
          captureBase('medal'); /* «база» берётся до правки, иначе облако не увидит разницу */
          var fld = key === 'onePieceWikiMedalArtV1' ? 'medalArt' : 'customAchievements', mm = JSON.parse(localStorage.getItem(key) || (fld === 'medalArt' ? '{}' : '[]'));
          var raw0 = localStorage.getItem(STORAGE_KEY), d0 = raw0 ? JSON.parse(raw0) : (window.__wikiTakeSnapshot ? window.__wikiTakeSnapshot() : null);
          if (d0 && d0.collections && JSON.stringify(d0[fld] || (fld === 'medalArt' ? {} : [])) !== JSON.stringify(mm)) { d0[fld] = mm; d0.updatedAt = new Date().toISOString(); localStorage.setItem(STORAGE_KEY, JSON.stringify(d0)); }
        }
      } catch (e) {}
    }
    if(key===STORAGE_KEY&&draftReady1245&&me&&canEditRole(me.role)&&draftState1245&&draftState1245.uid===me.uid){
      try{
        var local=draftContent1245(lsGet(STORAGE_KEY)), token=draftToken1245();
        pendingSeq++;draftMarker1245(me.uid,token);if(!articleReceipt1244)diagStage1246('local',{});noteArticleWrite1242('pending');
        var draftOwner1247=cacheOwner1204();draftSave1245(draftState1245,local,token).catch(function(e){if(articleOwner1242(draftOwner1247))draftError1245(e);});
      }catch(e){draftError1245(e);}
    }
    if (!me) return;
    if (key === 'onePieceWikiDeckV1') scheduleDeckPush();
    if (PERSONAL_KEYS.indexOf(key) >= 0) {
      if (me.role === 'guest') {
        if (key === PROGRESS_KEY) { var gv = lsGet(PROGRESS_KEY); if (gv) quietSet(GUEST_PROGRESS_KEY, gv); }
        return;
      }
      schedulePersonalPush(key);
    } else if (key === STORAGE_KEY && draftReady1245 && canEditRole(me.role)) scheduleContentPush();
  });

  /* =========================================================
     КОЛОДА: копия коллекции лежит в tops/{uid}.deck, чтобы другие участники могли её посмотреть
     ========================================================= */
  var deckTimer = 0;
  function scheduleDeckPush() {}
  function pushDeck() { deckTimer = 0; return Promise.resolve(); }
  /* Что хранится в tops/{uid}.deck. Это же видят другие участники в «Колоде друга». */
  function slimDeck(d) {
  var slim = { packs: d.packs || 0, pity: d.pity || 0, last: d.last || 0, open: d.open || null, owned: d.owned, tr: d.tr || {}, got: d.got || {}, show: d.show || [], showCap: d.showCap || 3, cos: d.cos || {}, frame: d.frame || '', bg: d.bg || '', alb: d.alb || '', back: d.back || '', hold: d.hold || {}, ev: d.ev || [], belli: d.belli || 0, ach: d.ach || {}, achB: d.achB || {}, daily: d.daily || null, shield: d.shield || 0, bless: d.bless || 0, pig: d.pig || null, ttl: d.ttl || null, inc: d.inc || {}, incD: d.incD || {}, incLog: d.incLog || [], spent: d.spent || 0, bought: d.bought || 0, crafted: d.crafted || 0, sold: d.sold || 0, qpay: d.qpay || 0, want: d.want || [], pages: d.pages || [], rev: d.rev || 0 };
    ['showLift1326', 'pick', 'achOpen', 'feedSeen', 'maxBuy', 'mk', 'sld', 'spd', 'vBoost', 'vpity', 'lk', 'dl', 'pigX', 'pigE', 'auto', 'autoN', 'autoOff', 'autoLog','autoSeen', 'orn', 'bgt', 'avf', 'nkc', 'qsw', 'prof', 'ship', 'exam', 'crf', 'mapColor', 'sv1199', 'voyPacks1216', 'quizTasks1227', 'freePackHistory1260'].forEach(function (k) { if (d[k] !== undefined && d[k] !== null) slim[k] = d[k]; });
    return slim;
  }
  /* Размер документа tops/{uid}: лимит Firestore 1 МиБ. В нём лежат текущая колода, две её копии (deckBest, deckPrev) и копия корабля. Кириллица в UTF-8 занимает 2 байта. */
  var DOC_LIM = 1048576, DOC_HARD = .95, DOC_MAX = .995;
  function docU8(t) { if (typeof t !== 'string') return 0; try { return new TextEncoder().encode(t).length; } catch (e) { try { return unescape(encodeURIComponent(t)).length; } catch (e2) { return t.length * 2; } } }
  function docSizeInfo(x) {
    x = x && typeof x === 'object' ? x : {}; var n = 160; Object.keys(x).forEach(function (k) { var v = x[k]; n += k.length + 1 + (typeof v === 'string' ? docU8(v) + 1 : 8); });
    return { n: n, lim: DOC_LIM, pc: n / DOC_LIM, p: { deck: docU8(x.deck), best: docU8(x.deckBest), prev: docU8(x.deckPrev), ship: docU8(x.shipBest) } };
  }
  function docNote(x) { try { var o = docSizeInfo(x); window.__wkDocSize = o; return o; } catch (e) { return null; } }
  /* Что реально будет в документе после записи. Если близко к лимиту, новые копии не делаем (старые не трогаем). */
  function docFit(x, put) {
    var merged = Object.assign({}, x, put), info = docSizeInfo(merged), skipped = false;
    if (info.pc > DOC_HARD) { ['deckBest', 'deckBestAt', 'deckPrev', 'deckPrevAt'].forEach(function (k) { delete put[k]; }); merged = Object.assign({}, x, put); info = docSizeInfo(merged); skipped = true; }
    return { put: put, info: info, skipped: skipped, big: info.pc > DOC_MAX };
  }
  window.__wkDocFit = docFit; window.__wkDocInfo = docSizeInfo; window.__wkDocNote = docNote;
  function parseDeckDoc(x) { if (!x || !x.deck) return null; try { var d=JSON.parse(x.deck);return d&&typeof d==='object'&&!Array.isArray(d)&&d.owned&&typeof d.owned==='object'&&!Array.isArray(d.owned)?d:null; } catch (e) { return null; } }
  /* v1200: guard malformed economy and account mismatches before writes. Not a server anti-cheat. */
  function economyMap1200(m){
    return !!m&&typeof m==='object'&&!Array.isArray(m)&&Object.keys(m).every(function(k){return k!=='__proto__'&&k!=='constructor'&&k!=='prototype'&&Number.isSafeInteger(m[k])&&m[k]>=0;});
  }
  function economyValid1200(d){
    return !!d&&economyMap1200(d.owned)&&['belli','packs','pity','voyPacks1216'].every(function(k){return d[k]===undefined||Number.isSafeInteger(d[k])&&d[k]>=0;})&&(!d.ship||d.ship.inv===undefined||economyMap1200(d.ship.inv));
  }
  function assertEconomy1200(d){if(!economyValid1200(d))throw new Error('invalid-economy');}
  /* v1413: validate changed island fields before normal CAS commits. This runs in
     the browser; Firestore rules cannot inspect the JSON string deck. Never rewrite old data. */
  function islandChangesValid1413(oldDeck,nextDeck){
    var oldShip=oldDeck&&oldDeck.ship||{},ship=nextDeck&&nextDeck.ship||{},oldBases=oldShip.base||{},bases=ship.base||{};
    var routes={grand:{jungle:2,volcano:5,ruins:10},gl_drum:{ice:2,peaks:5,mine:10},newworld:{oasis:2,temple:5,tombs:10},gl_sky:{clouds:2,yard:5,skyruins:10}},bonus={common:2,rare:4,epic:6,legendary:8,var:10},materials=['wood','tar','rope','canvas','iron','bronze','silk','dial'];
    function map(v){return !!v&&typeof v==='object'&&!Array.isArray(v);}
    function own(o,k){return Object.prototype.hasOwnProperty.call(o,k);}
    function int(v,min,max){return Number.isSafeInteger(v)&&v>=min&&v<=max;}
    function same(a,b){return JSON.stringify(a)===JSON.stringify(b);}
    function delta(a,b,check){return same(a,b)||check(b,a);}
    function count(v){return int(v,0,Number.MAX_SAFE_INTEGER);}
    function isDig1564(j){return !!j&&own(j,'dig1442');}
    function exp1564(b){return isDig1564(b.exp1402)?undefined:b.exp1402;}
    function dig1564(b){return b.dig1564===undefined?(isDig1564(b.exp1402)?b.exp1402:undefined):b.dig1564;}
    function jobConflict1564(b){return b.dig1564!==undefined&&(!isDig1564(b.dig1564)||isDig1564(b.exp1402));}
    function reserved1564(m,id,kind){return Object.keys(bases).some(function(k){var x=bases[k]||{};return [exp1564(x),dig1564(x)].some(function(j,i){return !(k===id&&i===kind)&&j&&Array.isArray(j.team1403)&&j.team1403.some(function(z){return z&&z.cid===m.cid;});});});}
    function time(v){return int(v,1,Number.MAX_SAFE_INTEGER);}
    function scoutRank1458(team,scout,checkXp){var m=team&&team[0],scouts={common:3,rare:6,epic:10,legendary:15,var:20};if(!m||!own(scouts,m.t))return false;if(!own(m,'rank1458'))return scout===scouts[m.t];if(team.length!==1||!int(m.rank1458,1,5))return false;if(checkXp){var xp=0;try{var key='staff1457_'+encodeURIComponent(m.cid);xp=(ship.cnt||{})[key]||0;}catch(e){return false;}if(!count(xp)||m.rank1458!==1+[200,600,1200,2000].filter(function(t){return xp>=t;}).length)return false;}return scout===Math.round(scouts[m.t]*(100+(m.rank1458-1)*5)/100);}
    var counters=['prodCollected1412' ,'exp1402','expEvent1410','expRiskWin1410','bev'];
    var prevCnt=oldShip.cnt||{},nextCnt=ship.cnt||{};
    // v1460: protect all new progression counters against accidental rollback or malformed values on normal CAS saves.
    // This is client validation, not authorization or a server anti-cheat.
    function progressKey1460(k){return /^(?:xp1452_|ship1454_|crew1455_|staff1457_|p1451_)/.test(k);}
    function canonicalProgressKey1460(k){
      if(/^xp1452_[0-6]$|^ship1454_[0-6]_(?:xp|voy|auto|pirates|bossWin|bossLoss|team)$/.test(k))return true;
      if(/^p1451_(?:total|victory|loss|escape|talk|auto|enemy_(?:raiders|corsairs|boarders|squadron)|(?:tactic|success)_(?:gun|board|escape|talk)|trophy_(?:raiders_seal|corsair_sabre|boarding_hook|flagship_banner))$/.test(k))return true;
      if(/^(?:crew1455_|staff1457_)/.test(k)){try{var prefix=k.startsWith('crew1455_')?'crew1455_':'staff1457_',id=decodeURIComponent(k.slice(prefix.length));return !!id&&id.length<=256&&prefix+encodeURIComponent(id)===k;}catch(e){return false;}}
      return false;
    }
    var progressKeys=new Set(Object.keys(prevCnt).concat(Object.keys(nextCnt)).filter(progressKey1460));
    for(var key of progressKeys){if(!delta(prevCnt[key],nextCnt[key],function(n,o){return canonicalProgressKey1460(key)&&count(n)&&(!count(o)||n>=o);}))return false;}
    if(!counters.every(function(k){return delta((oldShip.cnt||{})[k],(ship.cnt||{})[k],function(n,o){return count(n)&&(!count(o)||n>=o);});}))return false;
    return Object.keys(routes).every(function(id){var a=oldBases[id]||{},b=bases[id]||{},r=routes[id],lv=Number(b.lv)||0,slots=lv>=5?3:lv>=3?2:lv>=1?1:0;
      // v1442: excavation grants are accepted only as the exact result of a completed persisted job.
      var pools1442={"grand":{"jungle":[["fossil",55],["amber",25]],"volcano":[["obsidian",40]],"ruins":[["giant_compass",22],["giant_relic",3]]},"gl_drum":{"ice":[["ice_shard",55],["snow_amulet",25]],"peaks":[["summit_bell",40]],"mine":[["silver_lantern",22],["winter_crown",3]]},"newworld":{"oasis":[["sand_seal",55],["oasis_vessel",25]],"temple":[["sun_idol",40]],"tombs":[["ancient_tablet",22],["desert_relic",3]]},"gl_sky":{"clouds":[["cloud_fragment",55],["sky_shell",25]],"yard":[["sky_compass",40]],"skyruins":[["golden_feather",22],["sky_relic",3]]}}[id],oldDig=dig1564(a),newDig=dig1564(b),oldExp=exp1564(a),newExp=exp1564(b);
      var digChanged=!same(oldDig,newDig),expChanged=!same(oldExp,newExp);
      if(jobConflict1564(b)&&(!same(a.exp1402,b.exp1402)||!same(a.dig1564,b.dig1564)||!same(a.artifacts1441,b.artifacts1441)))return false;
      // Each CAS saves one job action. Moving an unchanged old dig to its new slot is not a dig action.
      if(digChanged&&expChanged)return false;
      if(isDig1564(b.exp1402)&&!same(a.exp1402,b.exp1402))return false;
      if(a.dig1564!==undefined&&isDig1564(b.exp1402))return false;
      function validDig(j,base){if(!map(j)||!own(r,j.k)||!own(pools1442,j.k)||!time(j.t0)||!time(j.t1)||!int(j.dig1442,0,99)||j.balance1413!==1||j.event1410!==undefined||!Array.isArray(j.team1403)||j.team1403.length!==1||!map(j.team1403[0]))return false;var m=j.team1403[0],scouts={common:3,rare:6,epic:10,legendary:15,var:20};return typeof m.k==='string'&&!!m.k&&typeof m.cid==='string'&&!!m.cid&&own(bonus,m.t)&&scoutRank1458(j.team1403,j.scout1403,false)&&Number(base.lv)>= (r[j.k]===2?1:r[j.k]===5?3:5)&&base.expProgress1409&&base.expProgress1409[j.k]===5&&j.t1-j.t0===Math.round(r[j.k]*7200000*(100-Math.min(40,bonus[m.t]+j.scout1403))/100);}
      function validInventory(raw){return raw===undefined||map(raw)&&Object.keys(raw).every(function(k){var rec=raw[k];return Object.values(pools1442).some(function(pool){return pool.some(function(a){return a[0]===k;});})&&map(rec)&&Object.keys(rec).length===3&&int(rec.count,1,999999)&&time(rec.firstAt)&&time(rec.lastAt)&&rec.firstAt<=rec.lastAt;});}
      if(oldDig&&digChanged){
        var job=oldDig;if(newDig!==undefined||!validDig(job,a)||Date.now()<job.t1||!validInventory(a.artifacts1441)||!same(a.expProgress1409,b.expProgress1409))return false;
        var n=0,hit=pools1442[job.k].find(function(x){n+=x[1];return job.dig1442<n;});
        if(hit){var old=a.artifacts1441||{},next=b.artifacts1441,prior=old[hit[0]],record=next&&next[hit[0]];if(!validInventory(next)||!record||record.count!==(prior?prior.count+1:1)||record.firstAt!==(prior?prior.firstAt:record.lastAt)||record.lastAt<Math.max(job.t1,prior?prior.lastAt:0)||record.lastAt>Date.now()+60000)return false;var expected=Object.assign({},old);expected[hit[0]]=record;if(!same(expected,next))return false;}
        else if(!same(a.artifacts1441,b.artifacts1441))return false;
      }else if(!same(a.artifacts1441,b.artifacts1441)&&!(a.artifacts1441===undefined&&map(b.artifacts1441)&&Object.keys(b.artifacts1441).length===0))return false;
      if(newDig&&digChanged){
        var j=newDig,m=j.team1403&&j.team1403[0],staff=b.crew&&b.crew.arc;if(oldDig!==undefined||!validDig(j,b)||!scoutRank1458(j.team1403,j.scout1403,true)||!validInventory(b.artifacts1441)||!same(a.expProgress1409,b.expProgress1409)||!staff||!m||staff.k!==m.k||reserved1564(m,id,1)||!nextDeck.owned||!(nextDeck.owned[m.k]>0)||b.expLast1402!==j.t0||j.t0<=(a.expLast1402||0)||j.t0>Date.now()+60000)return false;
      }
      if(!delta(a.prod1396,b.prod1396,function(n){return n===undefined||map(n)&&Object.keys(n).every(function(k){var p=n[k];return /^[0-2]$/.test(k)&&+k<slots&&map(p)&&materials.indexOf(p.m)>=0&&time(p.at);});}))return false;
      if(!delta(a.prodLv1399,b.prodLv1399,function(n,o){return int(n,1,Math.min(5,lv))&&(!int(o,1,5)||n>=o);}))return false;
      if(!delta(a.prodStaff1400,b.prodStaff1400,function(n){return n===undefined||int(n,0,3000);}))return false;
      if(!delta(a.prodJob1399,b.prodJob1399,function(j){return j===undefined||map(j)&&int(j.tr,2,Math.min(5,lv))&&j.tr===(b.prodLv1399||1)+1&&time(j.t0)&&time(j.t1)&&j.t1-j.t0===[0,0,12,24,48,96][j.tr]*3600000;}))return false;
      if(!delta(a.expLast1402,b.expLast1402,function(n,o){return time(n)&&(!time(o)||n>=o);}))return false;
      if(!delta(a.expProgress1409,b.expProgress1409,function(n,o){return map(n)&&Object.keys(n).every(function(k){return own(r,k)&&int(n[k],0,5);})&&Object.keys(r).every(function(k){return !(o&&int(o[k],0,5))||Number(n[k]||0)>=o[k];});}))return false;
      if(!delta(a.evd,b.evd,function(n,o){return count(n)&&(!count(o)||n>=o);}))return false;
      return delta(oldExp,newExp,function(j,prev){if(j===undefined)return !!prev&&Date.now()>=prev.t1&&!(prev.event1410&&!prev.event1410.choice);if(!map(j)||!own(r,j.k)||!time(j.t0)||!time(j.t1)||j.t1<=j.t0)return false;
        var dur=r[j.k]*3600000,req=dur===7200000?1:dur===18000000?3:5;if(lv<req)return false;
        if(own(j,'balance1413')&&j.balance1413!==1)return false;
        if(own(j,'team1403')){if(!Array.isArray(j.team1403)||j.team1403.length<1||j.team1403.length>slots )return false;var ranked=j.team1403.some(function(m){return map(m)&&own(m,'rank1458');});if(ranked?!scoutRank1458(j.team1403,j.scout1403,!prev||prev.t0!==j.t0):[0,3,6,10,15,20].indexOf(j.scout1403)<0)return false;var seen=new Set(),n=j.scout1403;for(var m of j.team1403){if(!map(m)||typeof m.k!=='string'||!m.k||typeof m.cid!=='string'||!m.cid||seen.has(m.cid)||!own(bonus,m.t))return false;seen.add(m.cid);n+=bonus[m.t];}dur=Math.round(dur*(100-Math.min(40,n))/100);}
        if(j.t1-j.t0!==dur)return false;if(!prev&&!ranked)return false;if(prev&&prev.t0!==j.t0)return false;if(ranked&&!prev){var scout=j.team1403[0],staff=b.crew&&b.crew.sct;if(!staff||staff.k!==scout.k||reserved1564(scout,id,0)||b.expLast1402!==j.t0||j.t0<=(a.expLast1402||0)||j.t0>Date.now()+60000||!nextDeck.owned||!(nextDeck.owned[scout.k]>0))return false;}var e=j.event1410;if(e!=null&&(!map(e)||!int(e.roll,0,99)||['','safe','risk','skip'].indexOf(e.choice)<0))return false;
        if(prev&&prev.t0===j.t0){var before=Object.assign({},prev),after=Object.assign({},j);delete before.event1410;delete after.event1410;if(!same(before,after))return false;if(prev.event1410){if(!e||e.roll!==prev.event1410.roll||prev.event1410.choice&&e.choice!==prev.event1410.choice)return false;}else if(e)return false;}
        return true;});
    });
  }
  function actorValid1200(actor){
    return !!(actor&&cloudActor1199(actor.uid)&&me.role!=='guest'&&me.login===actor.login&&typeof auth.currentUser.email==='string'&&auth.currentUser.email.toLowerCase()===emailOf(actor.login).toLowerCase());
  }
  function assertIdentity1200(x,actor){if(x.login!==undefined&&x.login!==actor.login)throw new Error('deck-identity');}
  function cloudSaveId1199(d){return String(d&&d.sv1199||'');}
  function cloudActor1199(uid){return !!(me&&me.uid===uid&&auth&&auth.currentUser&&auth.currentUser.uid===uid);}
  function cloudSaveToken1199(){try{return crypto.randomUUID();}catch(e){return Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)+'-'+Math.random().toString(36).slice(2);}}

  window.__wkDeckCloud = {
    enabled: function () { return !!(me && db && fb && me.role !== 'guest' || me && db && fb); },
    load: function () {
      if (!db || !fb) return Promise.resolve({});
      return fb.fs.getDocs(fb.fs.collection(db, 'tops')).then(function (qs) {
        var by = {}; qs.forEach(function (d) { var x = d.data(); if (x && x.login && x.deck) { try { by[x.login] = { name: x.name, deck: JSON.parse(x.deck), at: x.deckAt }; } catch (e) {} } });
        return by;
      });
    },
    find1215: function(){
      if(!me||!db||!fb||me.role==='guest')return Promise.reject(new Error('no-cloud'));
      var uid=me.uid,login=me.login;
      return fb.fs.getDocsFromServer(fb.fs.collection(db,'tops')).then(function(qs){
        if(!cloudActor1199(uid)||me.login!==login)throw new Error('account-changed');
        if(qs.metadata&&(qs.metadata.fromCache||qs.metadata.hasPendingWrites))throw new Error('snapshot-not-confirmed');
        var by=Object.create(null);qs.forEach(function(d){var x=d.data();if(!x||typeof x.login!=='string'||!x.deck)return;try{var deck=JSON.parse(x.deck);if(deck&&deck.owned&&typeof deck.owned==='object'&&!Array.isArray(deck.owned))by[x.login]={name:x.name,deck:deck,at:x.deckAt};}catch(e){}});return by;
      });
    },
    push: pushDeck,
    /* Своя колода: один документ. */
    own: function () {
      if (!me || !db || !fb) return Promise.reject(new Error('no-cloud'));
      var uid=me.uid;return fb.fs.getDocFromServer(fb.fs.doc(db,'tops',uid)).then(function(snap){if(!cloudActor1199(uid))throw new Error('account-changed');if(snap.metadata&&(snap.metadata.fromCache||snap.metadata.hasPendingWrites))throw new Error('snapshot-not-confirmed');if(!snap.exists())return null;var x=snap.data();docNote(x);var d=parseDeckDoc(x);if(x.deck!==undefined&&!d)throw new Error('deck-corrupt');return d;});
    },
    /* Запись только если в облаке всё ещё та версия, из которой мы исходили. Иначе { conflict: true, deck } — ничего не пишется.
       Если колода в облаке пропала, а мы её раньше видели или есть копия — { lost: true }, пустая колода поверх не пишется (кроме force).
       Перед перезаписью прежняя колода уходит в копии: deckBest (самая богатая) и deckPrev (не чаще раза в 20 минут). */
    commit: function (deck, baseRev, force, baseToken) {
      if (!me || !db || !fb) return Promise.reject(new Error('no-cloud'));
      var actor1199={uid:me.uid,login:me.login,name:me.name},ref=fb.fs.doc(db,'tops',actor1199.uid);
      var rich = function (d) { var n = 0; try { Object.keys(d.owned || {}).forEach(function (k) { if ((+d.owned[k] || 0) > 0) n++; }); } catch (e) {} return n + (+d.belli || 0) / 1000; };
      return fb.fs.runTransaction(db, function (tx) {
        return tx.get(ref).then(function (snap) {
          if(!cloudActor1199(actor1199.uid))throw new Error('account-changed');
          if(me.login!==actor1199.login)throw new Error('account-changed');
          if(me.role!=='guest'&&!actorValid1200(actor1199))throw new Error('account-changed');
          var x = snap.exists() ? snap.data() : {}, cur = parseDeckDoc(x), curRev = cur ? (+cur.rev || 0) : 0;
          assertIdentity1200(x,actor1199);
          var BLD = 0; try { var bm = /·\s*(\d+)/.exec(String(WIKI_VERSION)); BLD = bm ? +bm[1] : 0; } catch (e) {}
          if (BLD && ((cur && +cur.cv) || 0) > BLD) return { stale: true };
          if(cur&&cloudSaveId1199(deck)&&cloudSaveId1199(cur)===cloudSaveId1199(deck)&&curRev===(+deck.rev||0))return {ok:true,already:true,deck:cur,size:docSizeInfo(x)};
          if(!cur&&x.deck!==undefined)return {lost:true};
          if(!cur&&!force&&((+baseRev||0)||x.deckBest||x.deckPrev||x.shipBest))return {lost:true};
          if(cur&&(curRev!==( +baseRev||0)||cloudSaveId1199(cur)!==String(baseToken||'')))return {conflict:true,deck:cur};
          if(!deck||!deck.owned||!cloudSaveId1199(deck)||!Number.isSafeInteger(+deck.rev)||+deck.rev<=curRev)throw new Error('invalid-save-revision');
          assertEconomy1200(deck); var sl0 = slimDeck(deck); if (BLD) sl0.cv = Math.max(BLD, (cur && +cur.cv) || 0); if (cur && cur.ship && typeof cur.ship === 'object' && sl0.ship === undefined) sl0.ship = cur.ship;
          assertEconomy1200(sl0);
          if(!force&&!islandChangesValid1413(cur,sl0))throw new Error('invalid-island-state1413');
          var shScore = function (q) { if (!q || typeof q !== 'object') return -1; var n = 0; try { Object.keys(q.cnt || {}).forEach(function (k) { n += Math.min(+q.cnt[k] || 0, 1e6); }); } catch (e) {} return (+q.lv || 0) * 1e7 + n; };
          var shBest = null; try { shBest = x.shipBest ? JSON.parse(x.shipBest) : null; } catch (e) {}
          var shPut = null;
          if (sl0.ship && shScore(sl0.ship) >= shScore(shBest)) shPut = JSON.stringify(sl0.ship);
          else if (cur && cur.ship && shScore(cur.ship) > shScore(shBest)) shPut = JSON.stringify(cur.ship);
          var put = { login: actor1199.login, name: actor1199.name, deck: JSON.stringify(sl0), deckAt: new Date().toISOString() };
          if (cur && x.deck) {
            var best = null; try { best = x.deckBest ? JSON.parse(x.deckBest) : null; } catch (e) {}
            if (!best || rich(cur) >= rich(best)) { put.deckBest = x.deck; put.deckBestAt = x.deckAt || ''; }
            var pa = x.deckPrevAt ? Date.parse(x.deckPrevAt) : 0;
            if (!x.deckPrev || !(Date.now() - pa < 1200000)) { put.deckPrev = x.deck; put.deckPrevAt = new Date().toISOString(); }
          }
          if (shPut) { put.shipBest = shPut; put.shipBestAt = new Date().toISOString(); }
          var fit = docFit(x, put); window.__wkDocSize = fit.info;
          if (fit.big) throw new Error('doc-too-large');
          tx.set(ref, put, { merge: true });
          return { ok: true, deck:sl0, size: fit.info, skipped: fit.skipped };
        });
      });
    },
    /* Копии колоды из облака: { best, prev } (разобранные объекты или null) */
    bak: function () {
      if (!me || !db || !fb) return Promise.reject(new Error('no-cloud'));
      var uid=me.uid;return fb.fs.getDocFromServer(fb.fs.doc(db,'tops',uid)).then(function(snap){if(!cloudActor1199(uid))throw new Error('account-changed');
        var x = snap.exists() ? snap.data() : {}, o = { best: null, prev: null }; if (snap.exists()) docNote(x);
        try { if (x.deckBest) o.best = JSON.parse(x.deckBest); } catch (e) {}
        try { if (x.deckPrev) o.prev = JSON.parse(x.deckPrev); } catch (e) {}
        try { if (x.shipBest) o.ship = JSON.parse(x.shipBest); } catch (e) {}
        try { o.cur = parseDeckDoc(x); } catch (e) {} o.bestAt = x.deckBestAt || ''; o.prevAt = x.deckPrevAt || ''; o.shipAt = x.shipBestAt || '';
        return o;
      });
    },
    watchOwn: function (cb, onErr) {
      if (!me || !db || !fb) return function () {};
      var uid=me.uid;var off=fb.fs.onSnapshot(fb.fs.doc(db,'tops',uid),{includeMetadataChanges:true},function(snap){if(!cloudActor1199(uid)||snap.metadata.fromCache||snap.metadata.hasPendingWrites)return;var x=snap.exists()?snap.data():{},d=parseDeckDoc(x);if(x.deck!==undefined&&!d){if(onErr)onErr(new Error('deck-corrupt'));return;}cb(d,false);},function(e){if(onErr&&cloudActor1199(uid))onErr(e);});
      return function () { try { off(); } catch (e) {} };
    },
    /* Живая подписка на колоды: читаются только изменившиеся документы. cb(by) — тот же вид, что у load(). */
    watch: function (cb, onErr) {
      var cache = {}, dead = false;
      var off = fb.fs.onSnapshot(fb.fs.collection(db, 'tops'), function (snap) {
        snap.docChanges().forEach(function (ch) {
          var x = ch.doc.data() || {};
          if (ch.type === 'removed' || !x.login || !x.deck) { if (x.login) delete cache[x.login]; return; }
          try { cache[x.login] = { name: x.name, deck: JSON.parse(x.deck), at: x.deckAt }; } catch (e) {}
        });
        if (!dead) cb(Object.assign({}, cache));
      }, function (e) { if (!dead && onErr) onErr(e); });
      return function () { dead = true; try { off(); } catch (e) {} };
    }
  };
  /* ОБМЕН: trades/{id} = { from, to, fromEmail, toEmail, give[], want[], note, status: pending|accepted|declined|cancelled, appliedFrom } */
  /* v1194: lot and the acting player's deck are committed together. */
  function marketError1194(code) { var e = new Error(code); e.code = code; return e; }
  function marketDeckPut1194(tx, ref, x, cur, next, actor, build) {
    var sl = slimDeck(next); sl.sv1199=cloudSaveToken1199();sl.cv = Math.max(build, +cur.cv || 0);
    if (cur.ship && sl.ship === undefined) sl.ship = cur.ship;
    assertEconomy1200(sl);
    var now = new Date().toISOString(), put = {login: actor.login, name: actor.name, deck: JSON.stringify(sl), deckAt: now};
    function rich(d) { return Object.keys(d.owned || {}).filter(function(k){return +d.owned[k]>0;}).length + (+d.belli||0)/1000; }
    var best = null; try { best = JSON.parse(x.deckBest || 'null'); } catch(e) {}
    if (!best || rich(cur) >= rich(best)) { put.deckBest = x.deck; put.deckBestAt = x.deckAt || ''; }
    if (!x.deckPrev || !(Date.now() - Date.parse(x.deckPrevAt || '') < 1200000)) { put.deckPrev = x.deck; put.deckPrevAt = now; }
    function shipScore(q) { if (!q || typeof q !== 'object') return -1; return (+q.lv||0)*1e7 + Object.keys(q.cnt||{}).reduce(function(n,k){return n+Math.min(+q.cnt[k]||0,1e6);},0); }
    var sb = null; try { sb = JSON.parse(x.shipBest || 'null'); } catch(e) {}
    var sh = sl.ship && shipScore(sl.ship)>=shipScore(sb) ? sl.ship : cur.ship && shipScore(cur.ship)>shipScore(sb) ? cur.ship : null;
    if(sh){put.shipBest=JSON.stringify(sh);put.shipBestAt=now;}
    var fit = docFit(x,put); if(fit.big) throw marketError1194('doc-too-large');
    tx.set(ref,fit.put,{merge:true}); return {deck:sl,size:fit.info};
  }
  window.__wkMarket = {
    enabled: function () { return !!(me && db && fb && me.role !== 'guest'); },
    list: function () { return fb.fs.getDocsFromServer(fb.fs.collection(db, 'market')).then(function(qs){var out=[];qs.forEach(function(d){var x=d.data()||{};x.id=d.id;out.push(x);});return out;}); },
    getLot: function(id) { return fb.fs.getDocFromServer(fb.fs.doc(db,'market',id)).then(function(s){return s.exists()?Object.assign({id:id},s.data()):null;}); },
    newId: function () { return fb.fs.doc(fb.fs.collection(db,'market')).id; },
    ownServer: function () { if(!me||!db||!fb)return Promise.reject(marketError1194('no-cloud'));return fb.fs.getDocFromServer(fb.fs.doc(db,'tops',me.uid)).then(function(s){return s.exists()?parseDeckDoc(s.data()):null;}); },
    atomic: function(mode, expected, baseRev, change, baseToken) {
      if (!me || !db || !fb || me.role==='guest') return Promise.reject(marketError1194('no-cloud'));
      var actor = {uid:me.uid,login:me.login,name:me.name}, id=expected.id;
      if(typeof id!=='string'||!id||id.length>128||id.indexOf('/')>=0||id==='.'||id==='..'||['create','buy','settle','expire','cancel'].indexOf(mode)<0)return Promise.reject(marketError1194('market-changed'));
    var ref=fb.fs.doc(db,'market',id), own=fb.fs.doc(db,'tops',actor.uid);
      return fb.fs.runTransaction(db, async function(tx){
        var snaps=await Promise.all([tx.get(own),tx.get(ref)]);
        if(!me||me.uid!==actor.uid||!auth||!auth.currentUser||auth.currentUser.uid!==actor.uid)throw marketError1194('market-account');
        if(!actorValid1200(actor))throw marketError1194('market-account');
        var x=snaps[0].exists()?snaps[0].data():{}, cur=parseDeckDoc(x), lot=snaps[1].exists()?snaps[1].data():null;
        if(!cur||!cur.owned)throw marketError1194('market-deck-missing');
        assertIdentity1200(x,actor);assertEconomy1200(cur);
        var build=0;try{build=+(/·\s*(\d+)/.exec(String(WIKI_VERSION))||[])[1]||0;}catch(e){}
        if(!build||(+cur.cv||0)>build)throw marketError1194('market-stale');
        var marks=cur.mk||{}, mark=mode==='buy'?'b:'+id:mode==='create'?'r:'+id:id;
        // Durable operation receipt is part of the same deck write, even if the lot was deleted later.
        if(marks[mark] || (mode==='create'&&marks[id])) {
          if(mode==='buy'||mode==='create'||!lot)return {deck:cur,already:true,lot:lot||expected};
          // Legacy seller marker: money/materials were already saved; only remove the matching lot.
          if((mode==='settle'&&lot.status==='sold'||mode==='expire'&&lot.status==='open'&&lot.expiresMs<=Date.now()||mode==='cancel'&&lot.status==='open') && lot.seller===actor.login && (!lot.sellerUid||lot.sellerUid===actor.uid) && lot.key===expected.key && lot.price===expected.price){
            tx.delete(ref);return {deck:cur,already:true,lot:lot};
          }
          throw marketError1194('market-changed');
        }
        if((+cur.rev||0)!==(+baseRev||0)||cloudSaveId1199(cur)!==String(baseToken||''))return {conflict:true,deck:cur};
        if(mode==='create') {
          if(lot)throw marketError1194('market-changed');
          if(typeof expected.key!=='string'||!expected.key||!Number.isSafeInteger(expected.price)||expected.price<100||expected.price>10000000)throw marketError1194('market-price');
          lot={seller:actor.login,sellerUid:actor.uid,sellerEmail:emailOf(actor.login).toLowerCase(),sellerName:actor.name,key:expected.key,price:expected.price,status:'open',createdAt:new Date().toISOString(),expiresMs:Date.now()+72*3600000};
        } else {
          if(!lot||lot.key!==expected.key||lot.price!==expected.price||lot.seller!==expected.seller||(expected.sellerUid&&lot.sellerUid!==expected.sellerUid))throw marketError1194('market-changed');
          if(!Number.isSafeInteger(lot.price)||lot.price<100||lot.price>10000000)throw marketError1194('market-price');
          if(mode==='buy'){
            if(lot.seller===actor.login||lot.sellerUid===actor.uid||lot.status!=='open'||!Number.isFinite(lot.expiresMs)||lot.expiresMs<=Date.now())throw marketError1194('market-closed');
          }else{
            if(lot.seller!==actor.login||(lot.sellerUid&&lot.sellerUid!==actor.uid))throw marketError1194('market-account');
            if(mode==='settle'&&lot.status!=='sold'||mode==='expire'&&(lot.status!=='open'||lot.expiresMs>Date.now())||mode==='cancel'&&(lot.status!=='open'||lot.expiresMs<=Date.now()))throw marketError1194('market-closed');
            if(['settle','expire','cancel'].indexOf(mode)<0)throw marketError1194('market-mode');
          }
        }
        var next=JSON.parse(JSON.stringify(cur));
        change(next,lot,id,mode); next.rev=Math.max(Date.now(),(+cur.rev||0)+1);
        var result=marketDeckPut1194(tx,own,x,cur,next,actor,build);
        if(mode==='create')tx.set(ref,lot);
        else if(mode==='buy')tx.update(ref,{status:'sold',buyer:actor.login,buyerUid:actor.uid,buyerName:actor.name,soldAt:new Date().toISOString()});
        else tx.delete(ref);
        result.lot=Object.assign({id:id},lot);return result;
      });
    }
  };
  /* Общая конфигурация цен магазина. Отдельный документ, не входит в колоды игроков. */
  window.__wkShopPrices = {
    enabled: function () { return !!(me && db && fb); },
    watch: function (cb, onErr) {
      if (!me || !db || !fb) return function () {};
      var ref = fb.fs.doc(db, 'content', 'shop_prices');
      return fb.fs.onSnapshot(ref, function (snap) {
        var x = snap.exists() ? snap.data() || {} : {};
        cb(x.prices && typeof x.prices === 'object' ? x.prices : {}, x.updatedAt || '', x.updatedBy || '', typeof x.defaultOrn === 'string' ? x.defaultOrn : '', x.fullBackUnlocks || {});
      }, function (e) { if (onErr) onErr(e); });
    },
    save: function (prices) {
      if (!me || !db || !fb || me.role !== 'admin') return Promise.reject(new Error('no-admin-rights'));
      return fb.fs.setDoc(fb.fs.doc(db, 'content', 'shop_prices'), {
        prices: prices, updatedBy: me.login, updatedAt: new Date().toISOString()
      }, { mergeFields: ['prices', 'updatedBy', 'updatedAt'] });
    },
    saveFullBackUnlocks: function (map) {
      if (!me || !db || !fb || me.role !== 'admin') return Promise.reject(new Error('no-admin-rights'));
      var clean = {};
      Object.keys(map || {}).forEach(function(id) {
        if (!/^full(compass|skull|fruit|bolt|denden|sunny|logpose|zunesha|ace|drumsnow|merry|shankspromise|rogerlegacy|lastisland|doflamingo|laboon|kaido)$/.test(id)) return;
        var v = map[id] || {}, ch = Number(v.ch), ep = Number(v.ep);
        if (!Number.isSafeInteger(ch) || !Number.isSafeInteger(ep) || ch < 0 || ep < 0 || ch > 99999 || ep > 99999) throw new Error('invalid-threshold');
        clean[id] = {ch:ch,ep:ep};
      });
      return fb.fs.setDoc(fb.fs.doc(db, 'content', 'shop_prices'), {fullBackUnlocks:clean, updatedBy:me.login, updatedAt:new Date().toISOString()}, {merge:true});
    },
    /* Орнамент рубашек по умолчанию для всех, кто не выбрал свой: '' (классика), 'none' или id орнамента. */
    saveDefaultOrn: function (id) {
      id = String(id || '');
      if (!me || !db || !fb || me.role !== 'admin') return Promise.reject(new Error('no-admin-rights'));
      if (id !== '' && id !== 'none' && !/^o[a-z0-9]{3,14}$/.test(id)) return Promise.reject(new Error('invalid-ornament'));
      return fb.fs.setDoc(fb.fs.doc(db, 'content', 'shop_prices'), {
        defaultOrn: id, updatedBy: me.login, updatedAt: new Date().toISOString()
      }, { merge: true });
    }
  };
  /* v1287: share only concurrent cosmetic catalog reads. No persisted or TTL cache. */
  var backsFlight1287 = null, backsWriteState1287 = {count:0};
  function readBacks1287() {
    var owner = cacheOwner1204(), uid = me && me.uid;
    function current() { return !!owner && cacheOwner1204() === owner && cloudActor1199(uid); }
    if (!db || !fb || !current() || me.role === 'guest') return Promise.reject(new Error('not-connected'));
    if (!backsWriteState1287.count && backsFlight1287 && backsFlight1287.owner === owner) return backsFlight1287.promise;
    var flight = {owner:owner};
    if (!backsWriteState1287.count) backsFlight1287 = flight;
    function clear() { if (backsFlight1287 === flight) backsFlight1287 = null; }
    flight.promise = Promise.resolve().then(function () {
      if (!current()) throw new Error('account-changed');
      return fb.fs.getDocs(fb.fs.collection(db, 'backs'));
    }).then(function (qs) {
      clear();
      if (!current()) throw new Error('account-changed');
      return qs;
    }, function (e) { clear(); throw e; });
    return flight.promise;
  }
  function trackBacksWrite1287(promise) {
    var state = backsWriteState1287;
    backsFlight1287 = null; state.count++;
    function done() { state.count--; if (backsWriteState1287 === state) backsFlight1287 = null; }
    return Promise.resolve(promise).then(function (v) { done(); return v; }, function (e) { done(); throw e; });
  }
  window.__wkBacks = {
    enabled: function () { return !!(me && db && fb && me.role !== 'guest'); },
    list: function () { return readBacks1287().then(function (qs) { var out = []; qs.forEach(function (d) { var x = d.data() || {}; out.push({ id: d.id, n: String(x.name || ''), price: Number(x.price) || 0, d: String(x.d || ''), z: Number(x.z) > 0 ? Number(x.z) : 1, ch: Math.max(0, Math.floor(Number(x.ch) || 0)), ep: Math.max(0, Math.floor(Number(x.ep) || 0)), at: String(x.at || '') }); }); return out; }); },
    save: function (o) { return trackBacksWrite1287(fb.fs.setDoc(fb.fs.doc(db, 'backs', o.id), { name: String(o.n), price: Math.round(o.price), d: String(o.d), z: Math.min(2.5, Math.max(0.3, Number(o.z) || 1)), ch: Math.max(0, Math.floor(Number(o.ch) || 0)), ep: Math.max(0, Math.floor(Number(o.ep) || 0)), by: me.login, at: new Date().toISOString() })); },
    remove: function (id) { return trackBacksWrite1287(fb.fs.deleteDoc(fb.fs.doc(db, 'backs', id))); }
  };
  /* Авторские угловые орнаменты хранятся вместе с загрузками рубашек:
     коллекция backs, отдельный префикс o. Правила доступа те же. */
  window.__wkOrnaments = {
    enabled: function () { return !!(me && db && fb && me.role !== 'guest'); },
    list: function () {
      if (!this.enabled()) return Promise.reject(new Error('not-connected'));
      return readBacks1287().then(function (qs) {
        var out = []; qs.forEach(function (doc) {
          if (!/^o[a-z0-9]{3,14}$/.test(doc.id)) return;
          var d = doc.data() || {};
          out.push({ id: doc.id, n: String(d.name || ''), price: Number(d.price) || 0,
            d: String(d.d || ''), s: Number(d.s) >= 60 && Number(d.s) <= 110 ? Number(d.s) : 100, sy: Number(d.sy) >= 90 && Number(d.sy) <= 130 ? Number(d.sy) : 100, sx: Number(d.sx) >= 90 && Number(d.sx) <= 130 ? Number(d.sx) : 100, at: String(d.at || '') });
        }); return out;
      });
    },
    save: function (orn) {
      if (!me || !db || !fb || (me.role !== 'admin' && me.role !== 'editor')) return Promise.reject(new Error('no-editor-rights'));
      if (!/^o[a-z0-9]{3,14}$/.test(String(orn.id)) || !/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(String(orn.d)) ||
          String(orn.d).length >= 500000 || !Number.isSafeInteger(orn.price) || orn.price < 0 || orn.price > 10000000)
        return Promise.reject(new Error('invalid-ornament'));
      return trackBacksWrite1287(fb.fs.setDoc(fb.fs.doc(db, 'backs', orn.id), {
        kind: 'ornament', name: String(orn.n || '').slice(0, 40), price: orn.price,
        d: String(orn.d), s: Math.min(110, Math.max(60, Number(orn.s) || 100)), sy: Math.min(130, Math.max(90, Number(orn.sy) || 100)), sx: Math.min(130, Math.max(90, Number(orn.sx) || 100)), by: me.login, at: new Date().toISOString()
      }));
    },
    remove: function (id) {
      if (!me || !db || !fb || me.role !== 'admin') return Promise.reject(new Error('no-admin-rights'));
      if (!/^o[a-z0-9]{3,14}$/.test(String(id))) return Promise.reject(new Error('invalid-id'));
      return trackBacksWrite1287(fb.fs.deleteDoc(fb.fs.doc(db, 'backs', id)));
    }
  };
  /* Свои носовые фигуры по ссылке на PNG: коллекция backs, id вида uf…, пишут админ и редактор */
  window.__wkFigs = {
    enabled: function () { return !!(me && db && fb && me.role !== 'guest'); },
    list: function () {
      if (!this.enabled()) return Promise.reject(new Error('not-connected'));
      return readBacks1287().then(function (qs) {
        var out = []; qs.forEach(function (doc) {
          if (!/^uf[a-z0-9]{2,14}$/.test(doc.id)) return;
          var d = doc.data() || {};
          out.push({ id: doc.id, n: String(d.name || ''), price: Number(d.price) || 0, url: String(d.url || ''), at: String(d.at || '') });
        }); return out;
      });
    },
    save: function (w) {
      if (!me || !db || !fb || (me.role !== 'admin' && me.role !== 'editor')) return Promise.reject(new Error('no-editor-rights'));
      if (!/^uf[a-z0-9]{2,14}$/.test(String(w.id)) || !/^https:\/\/[^\s"'<>\\]{4,500}$/i.test(String(w.url)) || !Number.isSafeInteger(w.price) || w.price < 0 || w.price > 10000000)
        return Promise.reject(new Error('invalid-figure'));
      return trackBacksWrite1287(fb.fs.setDoc(fb.fs.doc(db, 'backs', w.id), { kind: 'figure', name: String(w.n || '').slice(0, 40), price: w.price, url: String(w.url), by: me.login, at: new Date().toISOString() }));
    },
    remove: function (id) {
      if (!me || !db || !fb || (me.role !== 'admin' && me.role !== 'editor')) return Promise.reject(new Error('no-editor-rights'));
      if (!/^uf[a-z0-9]{2,14}$/.test(String(id))) return Promise.reject(new Error('invalid-id'));
      return trackBacksWrite1287(fb.fs.deleteDoc(fb.fs.doc(db, 'backs', id)));
    }
  };
  /* Свои фоны витрины по ссылке: коллекция backs, id вида uw…, поле url (картинка лежит у внешнего хоста). */
  window.__wkWalls = {
    enabled: function () { return !!(me && db && fb && me.role !== 'guest'); },
    list: function () {
      if (!this.enabled()) return Promise.reject(new Error('not-connected'));
      return readBacks1287().then(function (qs) {
        var out = []; qs.forEach(function (doc) {
          if (!/^uw[a-z0-9]{2,14}$/.test(doc.id)) return;
          var d = doc.data() || {};
          out.push({ id: doc.id, n: String(d.name || ''), price: Number(d.price) || 0, url: String(d.url || ''), at: String(d.at || '') });
        }); return out;
      });
    },
    save: function (w) {
      if (!me || !db || !fb || me.role !== 'admin') return Promise.reject(new Error('no-admin-rights'));
      if (!/^uw[a-z0-9]{2,14}$/.test(String(w.id)) || !/^https?:\/\/[^\s"'<>\\]{3,780}$/i.test(String(w.url)) ||
          !Number.isSafeInteger(w.price) || w.price < 0 || w.price > 10000000)
        return Promise.reject(new Error('invalid-wall'));
      return trackBacksWrite1287(fb.fs.setDoc(fb.fs.doc(db, 'backs', w.id), { kind: 'wall', name: String(w.n || '').slice(0, 40), price: w.price, url: String(w.url), by: me.login, at: new Date().toISOString() }));
    },
    remove: function (id) {
      if (!me || !db || !fb || me.role !== 'admin') return Promise.reject(new Error('no-admin-rights'));
      if (!/^uw[a-z0-9]{2,14}$/.test(String(id))) return Promise.reject(new Error('invalid-id'));
      return trackBacksWrite1287(fb.fs.deleteDoc(fb.fs.doc(db, 'backs', id)));
    }
  };

/* Авторские фоны рубашек по ссылке. Хранятся в backs как отдельный тип,
   поэтому действующие правила Firebase (name, price, d) остаются совместимыми. */
window.__wkBackTextures = {
  enabled: function () { return !!(me && db && fb && me.role !== 'guest'); },
  list: function () {
    if (!this.enabled()) return Promise.reject(new Error('not-connected'));
    return readBacks1287().then(function(qs) {
      var out = [];
      qs.forEach(function(doc) {
        if (!/^ut[a-z0-9]{3,14}$/.test(doc.id)) return;
        var d = doc.data() || {};
        if (d.kind !== 'back_texture') return;
        out.push({ id: doc.id, n: String(d.name || ''), price: Number(d.price),
          url: String(d.url || ''), z: Number(d.z) || 100, at: String(d.at || '') });
      });
      return out;
    });
  },
  save: function(o) {
    if (!me || !db || !fb || (me.role !== 'admin' && me.role !== 'editor')) return Promise.reject(new Error('no-editor-rights'));
    var u = String(o.url || '').trim();
    if (!/^ut[a-z0-9]{3,14}$/.test(String(o.id)) ||
        !/^https?:\/\/[^\s"'<>\\]{3,780}$/i.test(u) ||
        !String(o.n || '').trim() || String(o.n).length > 40 ||
        !Number.isSafeInteger(o.price) || o.price < 1000 || o.price > 10000000 ||
        !Number.isSafeInteger(o.z) || o.z < 80 || o.z > 250) {
      return Promise.reject(new Error('invalid-texture'));
    }
    return trackBacksWrite1287(fb.fs.setDoc(fb.fs.doc(db, 'backs', o.id), {
      kind: 'back_texture', name: String(o.n).trim(), price: o.price, d: '',
      url: u, z: o.z, by: me.login, at: new Date().toISOString()
    }));
  },
  remove: function(id) {
    if (!me || !db || !fb || me.role !== 'admin') return Promise.reject(new Error('no-admin-rights'));
    if (!/^ut[a-z0-9]{3,14}$/.test(String(id))) return Promise.reject(new Error('invalid-id'));
    return trackBacksWrite1287(fb.fs.deleteDoc(fb.fs.doc(db, 'backs', id)));
  }
};

  window.__wkI18n = {
    enabled: function () { return !!(me && db && fb && me.role !== 'guest'); },
    get: function () { return fb.fs.getDocs(fb.fs.collection(db, 'i18n')).then(function (qs) { var t = ''; qs.forEach(function (d) { if (d.id === 'uk') t = String((d.data() || {}).d || ''); }); return t; }); },
    set: function (txt) { return fb.fs.setDoc(fb.fs.doc(db, 'i18n', 'uk'), { d: String(txt), by: me.login, at: new Date().toISOString() }); }
  };
  window.__wkNews = {
    enabled: function () { return !!(me && db && fb && me.role !== 'guest'); },
    list: function () { return fb.fs.getDocs(fb.fs.collection(db, 'news')).then(function (qs) { var out = []; qs.forEach(function (d) { var x = d.data() || {}; out.push({ id: d.id, t: String(x.title || ''), b: String(x.body || ''), at: String(x.at || '') }); }); return out; }); },
    add: function (t, b) { return fb.fs.addDoc(fb.fs.collection(db, 'news'), { title: String(t), body: String(b), by: me.login, at: new Date().toISOString() }); },
    remove: function (id) { return fb.fs.deleteDoc(fb.fs.doc(db, 'news', id)); }
  };
  window.__wkTrades = {
    enabled: function () { return !!(me && db && fb && me.role !== 'guest'); },
    list: function () {
      var C = fb.fs.collection(db, 'trades'), seen = {}, out = [];
      return Promise.all([fb.fs.getDocsFromServer(fb.fs.query(C, fb.fs.where('from', '==', me.login))), fb.fs.getDocsFromServer(fb.fs.query(C, fb.fs.where('to', '==', me.login)))]).then(function (r) {
        r.forEach(function (qs) { qs.forEach(function (d) { if (seen[d.id]) return; seen[d.id] = 1; var x = d.data() || {}; x.id = d.id; out.push(x); }); });
        out.sort(function (a, b) { return String(b.createdAt || '').localeCompare(String(a.createdAt || '')); }); return out;
      });
    },
    /* Живая подписка: обмены, где я отправитель или получатель. cb(list) вызывается при любом изменении. */
    watch: function (cb, onErr) {
      var C = fb.fs.collection(db, 'trades'), maps = [{}, {}], off = [], dead = false;
      function emit() {
        var seen = {}, out = [];
        maps.forEach(function (m) { Object.keys(m).forEach(function (id) { if (!seen[id]) { seen[id] = 1; out.push(m[id]); } }); });
        out.sort(function (a, b) { return String(b.createdAt || '').localeCompare(String(a.createdAt || '')); }); if (!dead) cb(out);
      }
      [['from', 0], ['to', 1]].forEach(function (q) {
        off.push(fb.fs.onSnapshot(fb.fs.query(C, fb.fs.where(q[0], '==', me.login)), {includeMetadataChanges:true}, function (snap) {
          if(snap.metadata.fromCache||snap.metadata.hasPendingWrites)return; var m = {}; snap.forEach(function (d) { var x = d.data() || {}; x.id = d.id; m[d.id] = x; }); maps[q[1]] = m; emit();
        }, function (e) { if (!dead && onErr) onErr(e); }));
      });
      return function () { dead = true; off.forEach(function (f) { try { f(); } catch (e) {} }); };
    },
    remove: function(id){return fb.fs.deleteDoc(fb.fs.doc(db,'trades',id));}
  };
  /* v1195: transaction touches only the acting player's deck and trade document. */
  window.__wkTrades.newId = function(){return fb.fs.doc(fb.fs.collection(db,'trades')).id;};
  window.__wkTrades.ownServer = window.__wkMarket.ownServer;
  window.__wkTrades.getTrade = function(id){return fb.fs.getDocFromServer(fb.fs.doc(db,'trades',id)).then(function(s){return s.exists()?Object.assign({id:id},s.data()):null;});};
  window.__wkTrades.atomic = function(mode, expected, baseRev, change, baseToken){
    if(!me||!db||!fb||me.role==='guest')return Promise.reject(marketError1194('no-cloud'));
    var actor={uid:me.uid,login:me.login,name:me.name},mail=emailOf(me.login).toLowerCase(),id=expected.id;
    if(typeof id!=='string'||!id||id.length>128||id.indexOf('/')>=0||id==='.'||id==='..'||['create','accept','decline','cancel','settle','refund','release'].indexOf(mode)<0)return Promise.reject(marketError1194('market-changed'));
    var ref=fb.fs.doc(db,'trades',id),own=fb.fs.doc(db,'tops',actor.uid);
    return fb.fs.runTransaction(db,async function(tx){
      var snaps=await Promise.all([tx.get(own),tx.get(ref)]);
      if(!me||me.uid!==actor.uid||!auth||!auth.currentUser||auth.currentUser.uid!==actor.uid)throw marketError1194('market-account');
      if(!actorValid1200(actor))throw marketError1194('market-account');
      var x=snaps[0].exists()?snaps[0].data():{},cur=parseDeckDoc(x),t=snaps[1].exists()?snaps[1].data():null;
      if(!cur||!cur.owned)throw marketError1194('market-deck-missing');
      assertIdentity1200(x,actor);assertEconomy1200(cur);
      var build=0;try{build=+(/·\s*(\d+)/.exec(String(WIKI_VERSION))||[])[1]||0;}catch(e){}
      if(!build||(+cur.cv||0)>build)throw marketError1194('market-stale');
      var tr=cur.tr||{},mark=tr[id];
      if(mode==='create'&&(tr['r:'+id]||mark))return {deck:cur,already:true,trade:t};
      if(mode==='accept'&&mark==='to'||mode==='refund'&&mark==='ref'||mode==='cancel'&&(mark==='cancel'||mark==='ref')||mode==='decline'&&mark==='decline'||mode==='release'&&mark==='cancel'||mode==='settle'&&mark==='from'&&(!t||t.appliedFrom===true))return {deck:cur,already:true,trade:t};
      if((+cur.rev||0)!==(+baseRev||0)||cloudSaveId1199(cur)!==String(baseToken||''))return {conflict:true,deck:cur};
      if(mode==='create'){
        if(t||typeof expected.to!=='string'||!expected.to||emailOf(expected.to).toLowerCase()===mail)throw marketError1194('trade-changed');
        t={from:actor.login,fromName:actor.name,fromUid:actor.uid,fromEmail:mail,to:expected.to,toEmail:emailOf(expected.to).toLowerCase(),give:expected.give||[],want:expected.want||[],gift:!!expected.gift,pack:!!expected.pack,price:expected.price||0,note:String(expected.note||'').slice(0,140),item:String(expected.item||'').slice(0,40),status:'pending',createdAt:new Date().toISOString(),appliedFrom:false};
        if(String(expected.item||'').length>40)throw marketError1194('trade-item');
      }else{
        if(!t||t.from!==expected.from||t.to!==expected.to||t.fromEmail!==expected.fromEmail||t.toEmail!==expected.toEmail||t.fromUid!==expected.fromUid||JSON.stringify(t.give)!==JSON.stringify(expected.give)||JSON.stringify(t.want)!==JSON.stringify(expected.want)||!!t.pack!==!!expected.pack||!!t.gift!==!!expected.gift||t.price!==expected.price||String(t.item||'')!==String(expected.item||''))throw marketError1194('trade-changed');
        var from=t.from===actor.login&&t.fromUid===actor.uid&&t.fromEmail===mail,to=t.to===actor.login&&t.toEmail===mail;
        if(mode==='accept'||mode==='decline'){if(!to||t.status!=='pending')throw marketError1194('trade-closed');}
        else if(mode==='cancel'){if(!from||t.status!=='pending')throw marketError1194('trade-closed');}
        else if(mode==='settle'){if(!from||t.status!=='accepted')throw marketError1194('trade-closed');if(t.appliedFrom===true)throw marketError1194('trade-legacy');}
        else if(mode==='release'){if(!from||t.pack||['declined','cancelled'].indexOf(t.status)<0)throw marketError1194('trade-closed');}
        else if(mode==='refund'){if(!from||!t.pack||['declined','cancelled'].indexOf(t.status)<0)throw marketError1194('trade-closed');}
        else throw marketError1194('trade-closed');
        if(mode==='accept'){
          var sender=await tx.get(fb.fs.doc(db,'tops',t.fromUid)),sd=sender.exists()?parseDeckDoc(sender.data()):null;
          if(!sd||!sd.owned)throw marketError1194('trade-sender');
          if(!economyValid1200(sd)||(sender.data().login!==undefined&&sender.data().login!==t.from))throw marketError1194('trade-sender');
          var sr=(sd.tr||{})['r:'+id];
          if(sr&&(!Array.isArray(sr.give)||JSON.stringify(sr.give)!==JSON.stringify(t.give)||sr.pack!==!!t.pack||sr.price!==(t.price||0)||sr.item!==String(t.item||'')))throw marketError1194('trade-sender');
          if(!t.pack){var counts=Object.create(null);(t.give||[]).forEach(function(k){counts[k]=(counts[k]||0)+1;});if(Object.keys(counts).some(function(k){return (+sd.owned[k]||0)<counts[k];}))throw marketError1194('trade-sender');}
        }
      }
      var next=JSON.parse(JSON.stringify(cur));
      change(next,t,id,mode,expected);next.rev=Math.max(Date.now(),(+cur.rev||0)+1);
      var result=marketDeckPut1194(tx,own,x,cur,next,actor,build);
      if(mode==='create')tx.set(ref,t);
      else if(mode==='accept'||mode==='decline'||mode==='cancel'){t.status={accept:'accepted',decline:'declined',cancel:'cancelled'}[mode];t.answeredAt=new Date().toISOString();tx.update(ref,{status:t.status,answeredAt:t.answeredAt});}
      else if(mode==='settle'){t.appliedFrom=true;tx.update(ref,{appliedFrom:true});}
      result.trade=Object.assign({id:id},t);return result;
    });
  };
  setTimeout(scheduleDeckPush, 6000);

  /* =========================================================
     ТОПЫ: tops/{uid} = { login, name, lists, updatedAt }
     ========================================================= */
  var topsCache = readJSON(TOPS_CACHE_KEY, { byLogin: {} });
  if (!topsCache || !topsCache.byLogin || typeof topsCache.byLogin !== 'object' || Array.isArray(topsCache.byLogin)) topsCache = {byLogin:{}};
  var topsDirty = null, topsTimer = 0;
  function loadAllTops(onSnapshot1111) {
    var owner1111 = cacheOwner1204();
    return readTops1204().then(function (qs) {
      if (cacheOwner1204() !== owner1111 || !authoritative1204(qs)) return false;
      if (typeof onSnapshot1111 === 'function') onSnapshot1111(qs);
      var by = {};
      qs.forEach(function (d) {
        var x = d.data(); if (!x || !x.login) return;
        try {
          var lists = JSON.parse(x.lists || '{}');
          if (!lists || typeof lists !== 'object' || Array.isArray(lists)) throw new Error('invalid-lists');
          by[x.login] = {lists:lists, updatedAt:x.updatedAt, uid:d.id};
        } catch(e) {
          var old = topsCache.byLogin[x.login];
          by[x.login] = old && old.uid === d.id ? old : {lists:{},uid:d.id};
          console.warn('Повреждённый топ:', d.id);
        }
      });
      // Перенос старых локальных топов (Дима/Женя) в облако при первом входе.
      if (me.role !== 'guest' && !by[me.login]) {
        var old = readJSON('onePieceWikiTopListsV1', null);
        var mine = old && old.lists && old.lists[me.login];
        if (mine && Object.keys(mine).some(function (k) { return (mine[k] || []).some(Boolean); })) { by[me.login] = { lists: mine, updatedAt: new Date().toISOString() }; topsDirty = mine; flushTops(); }
      }
      topsCache = { byLogin: by, loadedAt: Date.now() };
      quietSet(TOPS_CACHE_KEY, JSON.stringify(topsCache));
      return false;
    }).catch(function (e) { console.warn('Топы:', e); return false; });
  }
  function flushTops() {
    if (PHONE_READ_ONLY) return Promise.resolve(false);
    clearTimeout(topsTimer); topsTimer = 0;
    if (!topsDirty || !me || me.role === 'guest' || !db) return Promise.resolve();
    var lists = topsDirty; topsDirty = null;
    return fb.fs.setDoc(fb.fs.doc(db, 'tops', me.uid), { login: me.login, name: me.name, lists: JSON.stringify(lists), updatedAt: new Date().toISOString() }, { merge: true })
      .then(function () { setSync('ok'); }, function (e) { topsDirty = topsDirty || lists; setSync('error'); console.warn(e); });
  }
  window.__wikiTopsStore = {
    people: function () { return ACCOUNTS.map(function (a) { return { key: a.login, name: a.name, color: a.color, reg: !!a.reg }; }); },
    me: function () { var s = session(); return s && s.role !== 'guest' ? s.login : ''; },
    editable: function (key) { var s = session(); return !!(!PHONE_READ_ONLY && s && s.role !== 'guest' && s.login === key); },
    get: function (key) { var e = topsCache.byLogin[key]; return e ? e.lists : {}; },
    set: function (key, lists) {
      if (!this.editable(key)) return;
      topsCache.byLogin[key] = { lists: lists, updatedAt: new Date().toISOString() };
      quietSet(TOPS_CACHE_KEY, JSON.stringify(topsCache));
      topsDirty = lists; setSync('saving'); clearTimeout(topsTimer); topsTimer = setTimeout(flushTops, 900);
    },
    refresh: function () { return db && me ? loadAllTops() : Promise.resolve(); },
    note: function () { var s = session(); return s && s.role === 'guest' ? 'Гость может смотреть топы участников, но не составлять свой.' : ''; }
  };

  /* =========================================================
     СТАТИСТИКА
     sessions/{id} = { uid, login, name, role, start, last, durationSec, device }
     events/{id}   = { uid, login, kind: 'view'|'tab', targetType, targetId, targetName, ts }
     ========================================================= */
  var sessionId = '', visibleMs = 0, visibleSince = 0, statsStarted = false;
  function rid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 10); }
  function device() {
    var ua = navigator.userAgent || '';
    var os = /Android/i.test(ua) ? 'Android' : /iPhone|iPad|iOS/i.test(ua) ? 'iOS' : /Windows/i.test(ua) ? 'Windows' : /Mac OS/i.test(ua) ? 'macOS' : /Linux/i.test(ua) ? 'Linux' : 'другое';
    var br = /Edg\//.test(ua) ? 'Edge' : /OPR\//.test(ua) ? 'Opera' : /YaBrowser/.test(ua) ? 'Яндекс' : /Firefox\//.test(ua) ? 'Firefox' : /Chrome\//.test(ua) ? 'Chrome' : /Safari\//.test(ua) ? 'Safari' : 'браузер';
    return br + ' · ' + os + (window.innerWidth <= 760 ? ' · телефон' : '');
  }
  function startStats() {
    if (statsStarted || !me || !db) return; statsStarted = true;
    sessionId = rid(); visibleSince = document.visibilityState === 'visible' ? Date.now() : 0;
    var now = Date.now();
    fb.fs.setDoc(fb.fs.doc(db, 'sessions', sessionId), { uid: me.uid, login: me.login, name: me.name, role: me.role, start: now, last: now, durationSec: 0, device: device() }).catch(function () {});
    setInterval(heartbeat, 60000);
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'visible') { if (!visibleSince) visibleSince = Date.now(); }
      else { if (visibleSince) { visibleMs += Math.max(0, Date.now() - visibleSince); visibleSince = 0; heartbeat(); } }
    });
  }
  function heartbeat() {
    if (!sessionId || !db) return;
    var ms = visibleMs + (visibleSince ? Math.max(0, Date.now() - visibleSince) : 0);
    fb.fs.setDoc(fb.fs.doc(db, 'sessions', sessionId), { last: Date.now(), durationSec: Math.round(ms / 1000) }, { merge: true }).catch(function () {});
  }
  function recordName(type, id) {
    try {
      var src = type === 'character' ? characters : type === 'story' ? storyArcs : type === 'fruit' ? fruits : type === 'useful' ? usefulArticles : type === 'reward' ? rewards : [];
      var r = src.find(function (x) { return String(x.id) === String(id); });
      if (!r) return String(id);
      if (type === 'reward') { var c = characters.find(function (x) { return x.id === r.character_id; }); return 'Награда: ' + (c ? c.name : id); }
      return r.name || String(id);
    } catch (e) { return String(id); }
  }
  var lastView = '', lastViewAt1201 = 0;
  function logEvent(kind, targetType, targetId) {
    if (!me || !db || !statsStarted) return;
    var key = kind + ':' + targetType + ':' + targetId;
    var now1201 = performance.now();
    if (key === lastView && now1201 - lastViewAt1201 < 4000) return;
    lastView = key; lastViewAt1201 = now1201;
    fb.fs.setDoc(fb.fs.doc(db, 'events', rid()), { uid: me.uid, login: me.login, kind: kind, targetType: targetType, targetId: String(targetId), targetName: kind === 'view' ? recordName(targetType, targetId) : String(targetId), ts: Date.now(), session: sessionId }).catch(function () {});
  }
  function wrapGlobal(name, after) {
    var orig = window[name]; if (typeof orig !== 'function' || orig.__wkStats) return;
    var w = function () { var r = orig.apply(this, arguments); try { after.apply(null, arguments); } catch (e) {} return r; };
    w.__wkStats = true; window[name] = w;
  }

  /* =========================================================
     ПАНЕЛЬ СТАТИСТИКИ ДЛЯ АДМИНА (вкладка «Каюты»)
     ========================================================= */
  var ST_KEY = 'wkStatsPrefsV1';
  function fmtDur(sec) { sec = Math.round(sec || 0); if (sec < 60) return sec + ' с'; var m = Math.round(sec / 60); if (m < 60) return m + ' мин'; var h = Math.floor(m / 60); return h + ' ч ' + (m % 60) + ' мин'; }
  function ago(ms) { var s = (Date.now() - ms) / 1000; if (s < 60) return 'только что'; var m = Math.round(s / 60); if (m < 60) return m + ' мин назад'; var h = Math.round(m / 60); if (h < 24) return h + ' ч назад'; var d = Math.round(h / 24); return d + ' дн назад'; }
  function day(ms) { var d = new Date(ms); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  var TYPE_ICON = { character: '👤', story: '📖', fruit: '🍎', useful: '💡', reward: '💰' };
  var TAB_NAMES = { favorites: 'Каюта', characters: 'Персонажи', story: 'Сюжет', rewards: 'Награды', fruits: 'Плоды', useful: 'Полезное' };
  /* ---------- история правок ---------- */
  var FIELD_NAMES = { arc_photos: 'фото по аркам', name: 'название', nickname: 'прозвище', person_link: 'фото', person2_link: 'второе фото', timeskip_description: 'таймскип', description: 'описание', status: 'статус', chapter: 'глава', episode: 'эпизод', image: 'картинка', type: 'тип', owner: 'владелец', connect: 'связи', characters: 'персонажи', chapters: 'главы', episodes: 'эпизоды', saga: 'сага', arc: 'арка', saga_anime: 'сага (аниме)', arc_anime: 'арка (аниме)', reward: 'сумма', reward_image: 'фото награды', key: 'ключевые события', appearance: 'глава появления', appearance_chapter: 'глава появления', appearance_episode: 'эпизод появления', fruit_article_id: 'плод', fruit2_article_id: 'второй плод', not_needed: 'отметки «не нужно»', flag: 'флаг', ship: 'корабль', id: 'ID' };
  function fieldName(k) { if (/image_position|image_zoom/.test(k)) return 'кадрирование'; if (/^__wiki/.test(k)) return ''; return FIELD_NAMES[k] || k; }
  function uniq(a) { var o = []; a.forEach(function (x) { if (x && o.indexOf(x) < 0) o.push(x); }); return o; }
  function editVerb(e, g) {
    var v = { create: ['создал', 'создала', 'создал(а)'], update: ['изменил', 'изменила', 'изменил(а)'], delete: ['удалил', 'удалила', 'удалил(а)'], revert: ['откатил', 'откатила', 'откатил(а)'] }[e.action] || ['изменил', 'изменила', 'изменил(а)'];
    return v[g];
  }
  function shortVal(v) { if (v == null || v === '') return '—'; if (typeof v !== 'string') v = JSON.stringify(v); return v.length > 220 ? v.slice(0, 219) + '…' : v; }
  function diffHTML(e) {
    var a = {}, b = {}; try { a = e.before ? JSON.parse(e.before) : {}; } catch (er) {} try { b = e.after ? JSON.parse(e.after) : {}; } catch (er) {}
    var keys = (e.fields || []).filter(function (k) { return fieldName(k); });
    if (e.action === 'create' || e.action === 'delete') keys = keys.filter(function (k) { return (e.action === 'create' ? b : a)[k] !== '' && (e.action === 'create' ? b : a)[k] != null && !(Array.isArray((e.action === 'create' ? b : a)[k]) && !(e.action === 'create' ? b : a)[k].length); }).slice(0, 12);
    if (!keys.length) return '<div class="wk-ed-diff"><i>Изменились только служебные поля.</i></div>';
    return '<div class="wk-ed-diff">' + keys.map(function (k) {
      return '<div><b>' + esc(fieldName(k)) + '</b>' + (e.action !== 'create' ? '<del>' + esc(shortVal(a[k])) + '</del>' : '') + (e.action !== 'delete' ? '<ins>' + esc(shortVal(b[k])) + '</ins>' : '') + '</div>';
    }).join('') + '</div>';
  }
  function editsBoxHTML(edits, prefs) {
    var who = prefs.editsWho || 'all';
    var editors = uniq(edits.map(function (e) { return e.login; }));
    var list = edits.filter(function (e) { return who === 'all' || e.login === who; });
    var since7 = Date.now() - 7 * 86400000, week = edits.filter(function (e) { return e.ts > since7; });
    var byPerson = {}; week.forEach(function (e) { byPerson[e.login] = (byPerson[e.login] || 0) + 1; });
    var head = '<div class="wk-ed-hist-head"><h3>История правок<small>' + edits.length + ' последних</small></h3><div class="wk-seg" role="group" aria-label="Кто правил">' +
      ['all'].concat(editors).map(function (l) { return '<button type="button" data-edits-who="' + esc(l) + '" class="' + (who === l ? 'active' : '') + '">' + (l === 'all' ? 'Все' : esc(nameOf(l))) + '</button>'; }).join('') + '</div></div>' +
      (week.length ? '<div class="wk-ed-week">За неделю: ' + Object.keys(byPerson).map(function (l) { return '<b>' + esc(nameOf(l)) + '</b> — ' + byPerson[l]; }).join(' · ') + '</div>' : '');
    if (!edits.length) return '<div class="wk-st-box wk-ed-hist wk-ed-none"><h3>История правок</h3><span>пока пусто — здесь появятся правки Димы и Валика: кто, когда, какую статью и какие поля</span></div>';
    if (!list.length) return '<div class="wk-st-box wk-ed-hist">' + head + '<div class="wk-st-empty">У этого человека правок нет.</div></div>';
    return '<div class="wk-st-box wk-ed-hist">' + head + '<div class="wk-ed-list">' + list.slice(0, 120).map(function (e, i) {
      var acc = account(e.login) || {}, g = acc.gender === 'f' ? 1 : acc.gender === 'm' ? 0 : 2;
      var fields = uniq((e.fields || []).map(fieldName)).slice(0, 5);
      var when = new Date(e.ts);
      return '<div class="wk-ed-item" data-edit-i="' + i + '"><span class="wk-ava" style="background:' + esc(acc.color || '#94a3b8') + '">' + esc((e.name || nameOf(e.login) || '?')[0]) + '</span>' +
        '<div class="wk-ed-main"><div><b>' + esc(e.name || nameOf(e.login)) + '</b> ' + editVerb(e, g) + ' ' + (TYPE_ICON[e.type] || '') + ' ' + (PHONE_READ_ONLY ? '<b class="wk-ed-open">«' + esc(e.title) + '»</b>' : '<button type="button" class="wk-ed-open" data-edit-open>«' + esc(e.title) + '»</button>') +
        (e.action === 'update' && fields.length ? '<span class="wk-ed-fields"> · ' + esc(fields.join(', ')) + ((e.fields || []).length > 5 ? '…' : '') + '</span>' : '') + '</div>' +
        '<div class="wk-ed-meta"><em title="' + esc(when.toLocaleString('ru-RU')) + '">' + ago(e.ts) + ' · ' + when.toLocaleString('ru-RU', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) + '</em>' +
        '<button type="button" data-edit-diff>Что изменилось</button>' + (e.action !== 'revert' && !PHONE_READ_ONLY ? '<button type="button" data-edit-revert>↩ Вернуть как было</button>' : '') + '</div><div class="wk-ed-diff-host" hidden></div></div></div>';
    }).join('') + '</div></div>';
  }
  function bindEdits(pane, prefs) {
    var edits = pane.__wkEdits || [];
    var who = prefs.editsWho || 'all';
    var list = edits.filter(function (e) { return who === 'all' || e.login === who; });
    pane.querySelectorAll('[data-edits-who]').forEach(function (b) { b.addEventListener('click', function () { prefs.editsWho = b.getAttribute('data-edits-who'); quietSet(ST_KEY, JSON.stringify(prefs)); var box = pane.querySelector('.wk-ed-hist'); if (box) { box.outerHTML = editsBoxHTML(edits, prefs); bindEdits(pane, prefs); } }); });
    pane.querySelectorAll('.wk-ed-item').forEach(function (row) {
      var e = list[Number(row.getAttribute('data-edit-i'))]; if (!e) return;
      row.querySelector('[data-edit-diff]').addEventListener('click', function () { var h = row.querySelector('.wk-ed-diff-host'); if (h.hidden && !h.innerHTML) h.innerHTML = diffHTML(e); h.hidden = !h.hidden; });
      var op = row.querySelector('[data-edit-open]'); if (op) op.addEventListener('click', function () { try { if (e.action !== 'delete' && window.__wikiEditRecord) window.__wikiEditRecord(e.type, e.id); } catch (er) {} });
      var rv = row.querySelector('[data-edit-revert]');
      if (rv) rv.addEventListener('click', function () { revertEdit(e); });
    });
  }
  function revertEdit(e) {
    var what = e.action === 'create' ? 'удалить статью «' + e.title + '», созданную этой правкой' : e.action === 'delete' ? 'восстановить удалённую статью «' + e.title + '»' : 'вернуть статью «' + e.title + '» к состоянию до этой правки';
    if (!confirm('Точно ' + what + '?\n\nЕсли после этой правки статью меняли ещё, те изменения тоже откатятся.')) return;
    var rid = recId(e.type, e.id), ref = fb.fs.doc(db, 'records', rid), now = new Date().toISOString();
    var metaRef = fb.fs.doc(db, 'content', 'meta');
    fb.fs.getDocFromServer(metaRef).then(function (metaSnap) {
      if (!metaSnap.exists()) throw new Error('Нет метаданных облака');
      var meta = metaSnap.data();
      return fb.fs.getDocFromServer(ref).then(function (snap) {
        var current = snap.exists() ? snap.data().json : null, hadRecord = snap.exists();
        var ops = [];
        if (e.before) ops.push({ ref: ref, data: { type: e.type, id: String(e.id), json: e.before, updatedAt: now, by: me.login, byName: me.name } });
        else if (hadRecord) ops.push({ ref: ref, del: true });
        var log = editOp(e.type, e.id, e.title, 'revert', current, e.before); log.data.revertOf = e._id || '';
        var order = {}; try { order = JSON.parse(meta.order || '{}'); } catch (er) {}
        order[e.type] = (order[e.type] || []).filter(function (x) { return String(x) !== String(e.id); });
        if (e.before) order[e.type].push(e.id);
        var delta = e.before && !hadRecord ? 1 : (!e.before && hadRecord ? -1 : 0);
        ops.push({ ref: metaRef, data: Object.assign({}, meta, {
          version: Math.max(Date.now(), (+meta.version || 0) + 1), updatedAt: now, updatedBy: me.login,
          order: JSON.stringify(order), records: Math.max(0, (+meta.records || 0) + delta)
        }) });
        return commitContentCAS(ops, [log], metaRef, meta.version);
      });
    }).then(function () {
      var c = readJSON(CONTENT_KEY, null); if (c) { c.version = 0; quietSet(CONTENT_KEY, JSON.stringify(c)); }
      toast('Готово: «' + e.title + '» возвращена. Обновляю страницу…');
      syncContent().then(function () { location.reload(); }, function () { location.reload(); });
    }, function (er) { toast('Не получилось откатить: ' + (er && (er.code || er.message))); });
  }
    /* v606: один раз проставить пустые «эпизод» там, где указана глава (аниме уже дошло до этих глав).
     Пишет только пустые поля, логирует в «Правки» (откат доступен), поднимает версию content/meta. */
  var FILL_EPS = {"char_surume":["character","episode",524],"char_lilith":["character","episode",1099],"char_shaka":["character","episode",1099],"char_edison":["character","episode",1099],"char_pythagoras":["character","episode",1099],"char_atlas":["character","episode",1099],"char_york":["character","episode",1099],"char_bian":["character","episode",640],"char_kabu":["character","episode",640],"char_onimaru":["character","episode",932],"char_snack":["character","episode",869],"char_bluegrass":["character","episode",1128],"char_prince_grus":["character","episode",967],"article_isl_ohara":["useful","appearance_episode",275],"article_isl_egghead":["useful","appearance_episode",1094],"article_ship_noah":["useful","appearance_episode",523],"article_ship_thrillerbark":["useful","appearance_episode",337],"article_race_threeeyes":["useful","appearance_episode",571],"article_race_kuja":["useful","appearance_episode",411],"article_race_shandia":["useful","appearance_episode",153],"article_race_birkans":["useful","appearance_episode",153],"article_race_hybrids":["useful","appearance_episode",783],"article_road_poneglyph":["useful","appearance_episode",751],"article_weapon_climatact":["useful","appearance_episode",117],"article_weapon_swordgrades":["useful","appearance_episode",48],"article_weapon_yoru":["useful","appearance_episode",23],"article_weapon_pacifista":["useful","appearance_episode",385],"article_ability_rokushiki":["useful","appearance_episode",264],"article_ability_blackleg":["useful","appearance_episode",20],"article_tool_eternalpose":["useful","appearance_episode",64],"article_tool_dials":["useful","appearance_episode",153],"article_mat_adam":["useful","appearance_episode",229]};
  function fillMissingEpisodes() {
    if (!db || !me || me.role !== 'admin') return Promise.reject(new Error('Нужен вход администратора.'));
    var ids = Object.keys(FILL_EPS), metaRef = fb.fs.doc(db, 'content', 'meta');
    return Promise.all(ids.map(function (k) { return fb.fs.getDoc(fb.fs.doc(db, 'records', recId(FILL_EPS[k][0], k))); })).then(function (snaps) {
      var now = new Date().toISOString(), ops = [], logs = [], done = 0, skipped = 0;
      snaps.forEach(function (sn, i) {
        var k = ids[i], f = FILL_EPS[k];
        if (!sn.exists()) { skipped++; return; }
        var raw = sn.data().json, o; try { o = JSON.parse(raw); } catch (e) { skipped++; return; }
        if (String(o[f[1]] == null ? '' : o[f[1]]).trim()) { skipped++; return; }
        o[f[1]] = String(f[2]); var out = JSON.stringify(o);
        ops.push({ ref: sn.ref, data: { type: f[0], id: String(k), json: out, updatedAt: now, by: me.login, byName: me.name } });
        logs.push(editOp(f[0], k, recTitle(o), 'update', raw, out)); done++;
      });
      if (!ops.length) return { done: 0, skipped: skipped };
      return fb.fs.getDocFromServer(metaRef).then(function (metaSnap) {
        if (!metaSnap.exists()) throw new Error('Нет метаданных облака');
        var meta = metaSnap.data();
        ops.push({ ref: metaRef, data: Object.assign({}, meta, { version: Math.max(Date.now(), (+meta.version || 0) + 1), updatedAt: now, updatedBy: me.login }) });
        return commitContentCAS(ops, logs, metaRef, meta.version);
      }).then(function () { return { done: done, skipped: skipped }; });
    });
  }
/* ---------- Безопасный перенос недостающих записей из текущего HTML в облако ----------
     Важно: облачный кэш при старте намеренно является главным источником записей.
     Поэтому новые записи из встроенного HTML не видны автоматически. Эта операция
     добавляет только отсутствующие character/fruit/reward-записи и никогда не перезаписывает
     документ, уже существующий в Firestore. */
  function importMissingBundledArticlesToCloud() {
    if (!db || !me || me.role !== 'admin') return Promise.reject(new Error('Нужен вход администратора.'));
    if (window.__wkDataOffline || window.__wkDataMissing) return Promise.reject(new Error('Файл data.json не загрузился — операция недоступна без сети.'));
    var node = document.getElementById('wikiEmbeddedBackup');
    var source;
    try { source = node ? JSON.parse(node.textContent || '{}') : null; }
    catch (e) { return Promise.reject(new Error('Не удалось прочитать встроенную базу HTML.')); }
    if (!source || !source.collections) return Promise.reject(new Error('Во встроенном HTML нет базы статей.'));

    function nameKey(value) {
      var v = String(value == null ? '' : value).trim().toLowerCase().replace(/ё/g, 'е');
      try { if (v.normalize) v = v.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); } catch (e) {}
      return v.replace(/[^a-zа-я0-9]/gi, '');
    }
    function duplicateKey(type, record) {
      if (type === 'reward') {
        var parts = [record && record.character_id, record && record.reward, record && record.arc, record && record.saga].map(nameKey);
        return parts.every(function (v) { return !!v; }) ? parts.join('|') : '';
      }
      return nameKey(record && record.name);
    }
    var targetTypes = ['character', 'fruit', 'reward', 'story', 'useful'];
    var metaRef = fb.fs.doc(db, 'content', 'meta');
    return fb.fs.getDoc(metaRef).then(function (metaSnap) {
      if (!metaSnap.exists()) throw new Error('В облаке ещё нет основной записи content/meta. Сначала откройте Wiki под администратором и дождитесь первичной загрузки.');
      var meta = metaSnap.data() || {};
      var order = {};
      try { order = JSON.parse(meta.order || '{}') || {}; } catch (e) { order = {}; }
      targetTypes.forEach(function (t) { if (!Array.isArray(order[t])) order[t] = []; });
      return fb.fs.getDocs(fb.fs.collection(db, 'records')).then(function (qs) {
        var exists = Object.create(null), names = { character: Object.create(null), fruit: Object.create(null), reward: Object.create(null), story: Object.create(null), useful: Object.create(null) };
        qs.forEach(function (docSnap) {
          var x = docSnap.data() || {};
          if (x.type && x.id != null) exists[recId(x.type, x.id)] = true;
          if (targetTypes.indexOf(x.type) >= 0) {
            try {
              var record = JSON.parse(x.json || '{}'), nk = duplicateKey(x.type, record);
              if (nk) names[x.type][nk] = true;
            } catch (e) {}
          }
        });
        var additions = [], duplicateNames = 0, orderChanged = false;
        targetTypes.forEach(function (t) {
          var records = Array.isArray(source.collections[t]) ? source.collections[t] : [];
          records.forEach(function (record) {
            if (!record || record.id == null || String(record.id).trim() === '') return;
            var id = String(record.id), key = recId(t, id);
            if (exists[key]) {
              if (!order[t].some(function (v) { return String(v) === id; })) { order[t].push(record.id); orderChanged = true; }
              return;
            }
            var nk = duplicateKey(t, record);
            // Avoid duplicate article titles and duplicate reward entries already in the cloud under another ID.
            if (nk && names[t][nk]) { duplicateNames++; return; }
            additions.push({ type: t, record: record, id: id });
            exists[key] = true;
            if (nk) names[t][nk] = true;
            if (!order[t].some(function (v) { return String(v) === id; })) { order[t].push(record.id); orderChanged = true; }
          });
        });
        if (!additions.length && !orderChanged) {
          return { added: 0, duplicateNames: duplicateNames, synced: false };
        }
        var now = new Date().toISOString();
        var version = Date.now();
        var chain = Promise.resolve();
        for (var i = 0; i < additions.length; i += 400) {
          (function (chunk) {
            chain = chain.then(function () {
              var batch = fb.fs.writeBatch(db);
              chunk.forEach(function (item) {
                var documentId = recId(item.type, item.id);
                batch.set(fb.fs.doc(db, 'records', documentId), {
                  type: item.type,
                  id: item.id,
                  json: JSON.stringify(item.record),
                  updatedAt: now,
                  by: me.login,
                  byName: me.name
                });
              });
              return batch.commit();
            });
          })(additions.slice(i, i + 400));
        }
        return chain.then(function () {
          return fb.fs.setDoc(metaRef, {
            version: version,
            updatedAt: now,
            updatedBy: me.login,
            order: JSON.stringify(order),
            records: qs.size + additions.length
          }, { merge: true });
        }).then(function () {
          // Force a fresh cloud read; do not leave the old cached version active.
          var cache = readJSON(CONTENT_KEY, null);
          if (cache) { cache.version = 0; quietSet(CONTENT_KEY, JSON.stringify(cache)); }
          return syncContent().then(function () {
            return { added: additions.length, duplicateNames: duplicateNames, synced: true };
          });
        });
      });
    });
  }



  /* ---------- вкладка «Правки» ---------- */
  function drawEdits(pane, prefs, note) {
    var n = (pane.__wkEdits || []).length;
    pane.innerHTML = '<div class="wk-pane-head wk-ed-pane-head"><div><h2>История правок</h2><p>' + (PHONE_READ_ONLY ? 'Кто, когда и какую статью менял. Откатить правку можно только с компьютера. Видно администратору и редактору.' : 'Кто, когда и какую статью менял — с возможностью посмотреть изменения и откатить. Видно администратору и редактору.') + '</p></div>' +
      '<div class="wk-ed-refresh"><button type="button" class="wk-btn" data-ed-refresh>⟳ Обновить</button><small>' + (note || '') + '</small></div></div>' + editsBoxHTML(pane.__wkEdits || [], prefs);
    bindEdits(pane, prefs);
    var rb = pane.querySelector('[data-ed-refresh]'); if (rb) rb.addEventListener('click', function () { renderEdits(pane, true); });
  }
  function renderEdits(pane, manual) {
    if (!db || !me || !canViewEdits(me.role)) { pane.innerHTML = '<div class="wk-st-empty">История правок доступна администратору и редактору после входа.</div>'; return; }
    var prefs = readJSON(ST_KEY, { days: 30, hideAdmin: false });
    var btn = pane.querySelector('[data-ed-refresh]');
    if (btn) { btn.disabled = true; btn.textContent = '⏳ Обновляю…'; } else { drawEdits(pane, prefs, 'загружаю…'); }
    var q = fb.fs.query(fb.fs.collection(db, 'edits'), fb.fs.orderBy('ts', 'desc'), fb.fs.limit(300));
    var owner1242 = cacheOwner1204();
    fb.fs.getDocsFromServer(q).then(function (snap) {
      if (cacheOwner1204() !== owner1242 || !me || !canViewEdits(me.role)) return;
      var edits = []; snap.forEach(function (d) { var x = d.data(); x._id = d.id; edits.push(x); });
      edits.sort(function (a, b) { return b.ts - a.ts; });
      var before = pane.__wkEdits ? pane.__wkEdits.length : -1;
      pane.__wkEdits = edits;
      var t = new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      drawEdits(pane, prefs, 'обновлено в ' + t + (manual && before >= 0 ? (edits.length !== before || (edits[0] && pane.__wkTop !== edits[0]._id) ? ' · есть новые' : ' · без изменений') : ''));
      pane.__wkTop = edits[0] && edits[0]._id;
    }).catch(function (e) {
      if (cacheOwner1204() !== owner1242 || !me || !canViewEdits(me.role)) return;
      pane.__wkEdits = pane.__wkEdits || [];
      drawEdits(pane, prefs, 'не удалось загрузить: ' + esc(String(e && (e.code || e.message) || e)));
      if (!pane.__wkEdits.length) { var box=pane.querySelector('.wk-ed-none'); if(box) box.textContent='История не получена с сервера. Это не означает отсутствие правок.'; }
    });
  }
  window.__wkDrawEdits = function (pane, edits) { pane.__wkEdits = edits || []; drawEdits(pane, readJSON(ST_KEY, { days: 30, hideAdmin: false }), 'тест'); };
  function renderStats(pane) {
    if (!db || !me || !canEditRole(me.role)) { pane.innerHTML = '<div class="wk-st-empty">Статистика доступна администратору и редактору после входа.</div>'; return; }
    var prefs = readJSON(ST_KEY, { days: 30, hideAdmin: false });
    pane.innerHTML = '<div class="wk-pane-head"><div><h2>Статистика участников</h2><p>Визиты, время на сайте и самые читаемые статьи. Видно администратору и редактору.</p></div></div><div class="wk-st-empty">Загружаю данные…</div>';
    var since = Date.now() - prefs.days * 86400000;
    var q1 = fb.fs.query(fb.fs.collection(db, 'sessions'), fb.fs.where('start', '>=', since), fb.fs.orderBy('start', 'desc'), fb.fs.limit(5000));
    var q2 = fb.fs.query(fb.fs.collection(db, 'events'), fb.fs.where('ts', '>=', since), fb.fs.orderBy('ts', 'desc'), fb.fs.limit(10000));
    var q3 = fb.fs.query(fb.fs.collection(db, 'edits'), fb.fs.orderBy('ts', 'desc'), fb.fs.limit(300));
    var sck = String(prefs.days), sc = window.__wkStatsCache = window.__wkStatsCache || {};
    var sget = sc[sck] && Date.now() - sc[sck].t < 600000 ? Promise.resolve(sc[sck].r) : Promise.all([fb.fs.getDocs(q1), fb.fs.getDocs(q2), fb.fs.getDocs(fb.fs.collection(db, 'users')), fb.fs.getDocs(fb.fs.collection(db, 'tops')), fb.fs.getDocs(q3).catch(function () { return null; })]).then(function (r0) { sc[sck] = { t: Date.now(), r: r0 }; return r0; });
    sget.then(function (r) {
      var sessions = [], events = [], users = {}, tops = {}, edits = [];
      if (r[4]) r[4].forEach(function (d) { var x = d.data(); x._id = d.id; edits.push(x); });
      edits.sort(function (a, b) { return b.ts - a.ts; });
      pane.__wkEdits = edits;
      r[0].forEach(function (d) { sessions.push(d.data()); });
      r[1].forEach(function (d) { events.push(d.data()); });
      r[2].forEach(function (d) { var x = d.data(); users[x.login] = x; });
      r[3].forEach(function (d) { var x = d.data(); try { tops[x.login] = JSON.parse(x.lists || '{}'); } catch (e) {} });
      if (prefs.hideAdmin) { sessions = sessions.filter(function (s) { return s.login !== me.login; }); events = events.filter(function (e) { return e.login !== me.login; }); }
      drawStats(pane, prefs, sessions, events, users, tops);
    }).catch(function (e) {
      pane.querySelector('.wk-st-empty').textContent = 'Не удалось загрузить статистику: ' + (e && (e.code || e.message));
    });
  }
  function drawStats(pane, prefs, sessions, events, users, tops) {
    var people = ACCOUNTS.map(function (a) { return { login: a.login, name: a.name, color: a.color, role: a.role, gender: a.gender }; }).concat([{ login: 'guest', name: GUEST.name, color: '#94a3b8', role: 'guest' }]);
    if (prefs.hideAdmin) people = people.filter(function (p) { return p.login !== me.login; });
    var views = events.filter(function (e) { return e.kind === 'view'; }), tabs = events.filter(function (e) { return e.kind === 'tab'; });
    var per = {};
    people.forEach(function (p) { per[p.login] = { visits: 0, views: 0, sec: 0, last: 0, days: {} }; });
    sessions.forEach(function (s) { var x = per[s.login]; if (!x) return; x.visits++; x.sec += s.durationSec || 0; x.last = Math.max(x.last, s.last || s.start); x.days[day(s.start)] = 1; });
    views.forEach(function (e) { var x = per[e.login]; if (x) { x.views++; x.last = Math.max(x.last, e.ts); } });
    var totalSec = sessions.reduce(function (a, s) { return a + (s.durationSec || 0); }, 0);
    var active7 = people.filter(function (p) { return per[p.login].last > Date.now() - 7 * 86400000; }).length;
    var html = '<div class="wk-pane-head"><div><h2>Статистика участников</h2><p>Визиты, время на сайте и самые читаемые статьи. Видно администратору и редактору.</p></div></div>' +
      '<div class="wk-st-controls"><div class="wk-seg" role="group" aria-label="Период">' + [7, 30, 90].map(function (d) { return '<button type="button" data-days="' + d + '" class="' + (prefs.days === d ? 'active' : '') + '">' + d + ' дн</button>'; }).join('') + '</div>' +
      '<label><input type="checkbox" data-hide-admin ' + (prefs.hideAdmin ? 'checked' : '') + '> не учитывать мои визиты</label><button type="button" class="wk-btn" data-refresh style="padding:7px 12px">⟳ Обновить</button></div>' +
      '<div class="wk-st-kpis">' +
      '<div class="wk-st-card"><small>Визитов</small><b>' + sessions.length + '</b><span>за ' + prefs.days + ' дн</span></div>' +
      '<div class="wk-st-card"><small>Открыто статей</small><b>' + views.length + '</b><span>' + (sessions.length ? (views.length / sessions.length).toFixed(1) : 0) + ' за визит</span></div>' +
      '<div class="wk-st-card"><small>Время на сайте</small><b>' + fmtDur(totalSec) + '</b><span>в среднем ' + fmtDur(sessions.length ? totalSec / sessions.length : 0) + ' за визит</span></div>' +
      '<div class="wk-st-card"><small>Активны за 7 дней</small><b>' + active7 + ' / ' + people.length + '</b><span>учёток</span></div></div>';

    // Таблица участников.
    html += '<div class="wk-st-box" style="margin-bottom:12px"><h3>Участники</h3><div class="wk-st-scroll"><table class="wk-st-table"><thead><tr><th>Учётка</th><th class="wk-num">Визиты</th><th class="wk-num">Дней с визитами</th><th class="wk-num">Статей открыто</th><th class="wk-num">Время</th><th>Последний визит</th><th>Прогресс</th><th class="wk-num">Топ</th><th class="wk-num">Избранное</th></tr></thead><tbody>';
    people.forEach(function (p) {
      var x = per[p.login], u = users[p.login], prog = '—', fav = '—', topFilled = '—';
      if (p.role === 'guest') prog = 'свой, в браузере';
      else if (u && u.keys) {
        try { var pr = JSON.parse(u.keys[PROGRESS_KEY] || '{}'); prog = (pr.chapter || pr.episode) ? 'гл. ' + (pr.chapter || 0) + ' · сер. ' + (pr.episode || 0) : 'не указан'; } catch (e) {}
        try { var fv = JSON.parse(u.keys.onePieceWikiFavorites || '[]'); fav = Array.isArray(fv) ? fv.length : Object.keys(fv || {}).length; } catch (e) {}
      }
      if (tops[p.login]) { var t = tops[p.login], n = 0; Object.keys(t).forEach(function (k) { n += (t[k] || []).filter(Boolean).length; }); topFilled = n; }
      html += '<tr><td><span class="wk-st-who"><span class="wk-ava' + (avGet(p.login) && p.role !== 'guest' ? ' has-img' : '') + '" style="background:' + p.color + '">' + (p.role === 'guest' ? '👀' : (avGet(p.login) ? avImg(avGet(p.login)) : esc(p.name[0]))) + '</span>' + esc(p.name) + '</span></td><td class="wk-num">' + x.visits + '</td><td class="wk-num">' + Object.keys(x.days).length + '</td><td class="wk-num">' + x.views + '</td><td class="wk-num">' + fmtDur(x.sec) + '</td><td>' + (x.last ? ago(x.last) : (p.gender === 'f' ? 'не заходила' : p.gender === 'm' ? 'не заходил' : 'не заходил(а)')) + '</td><td>' + prog + '</td><td class="wk-num">' + topFilled + '</td><td class="wk-num">' + fav + '</td></tr>';
    });
    html += '</tbody></table></div></div>';

    // График визитов по дням (столбики с разбивкой по участникам).
    var daysN = prefs.days, dayKeys = [];
    for (var i = daysN - 1; i >= 0; i--) dayKeys.push(day(Date.now() - i * 86400000));
    var byDay = {}; dayKeys.forEach(function (d) { byDay[d] = {}; });
    sessions.forEach(function (s) { var d = day(s.start); if (byDay[d]) byDay[d][s.login] = (byDay[d][s.login] || 0) + 1; });
    var maxDay = Math.max(1, Math.max.apply(null, dayKeys.map(function (d) { return Object.keys(byDay[d]).reduce(function (a, k) { return a + byDay[d][k]; }, 0); })));
    var W = 640, H = 104, pad = 22, bw = (W - pad) / dayKeys.length;
    var svg = '<svg class="wk-st-svg" viewBox="0 0 ' + W + ' ' + (H + 18) + '" role="img" aria-label="Визиты по дням">';
    [0, 0.5, 1].forEach(function (f) { var y = H - f * (H - 6); svg += '<line x1="' + pad + '" x2="' + W + '" y1="' + y + '" y2="' + y + '" stroke="rgba(148,163,184,.15)"/><text x="0" y="' + (y + 3) + '">' + Math.round(maxDay * f) + '</text>'; });
    dayKeys.forEach(function (d, k) {
      var y = H, x = pad + k * bw + bw * 0.15, w = Math.max(1.5, bw * 0.7);
      people.forEach(function (p) { var v = byDay[d][p.login] || 0; if (!v) return; var h = v / maxDay * (H - 6); y -= h; svg += '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '" rx="1.5" fill="' + p.color + '"><title>' + esc(p.name) + ': ' + v + ' · ' + d.split('-').reverse().slice(0, 2).join('.') + '</title></rect>'; });
      if (k === 0 || k === dayKeys.length - 1 || (daysN > 7 && k % Math.ceil(daysN / 6) === 0) || daysN <= 7) svg += '<text x="' + (x + w / 2).toFixed(1) + '" y="' + (H + 13) + '" text-anchor="middle">' + d.split('-').reverse().slice(0, 2).join('.') + '</text>';
    });
    svg += '</svg>';
    html += '<div class="wk-st-grid"><div class="wk-st-box"><h3>Визиты по дням</h3>' + svg + '<div class="wk-st-legend">' + people.map(function (p) { return '<span><i style="--c:' + p.color + '"></i>' + esc(p.name) + '</span>'; }).join('') + '</div></div>';

    // Время суток.
    var hours = new Array(24).fill(0); sessions.forEach(function (s) { hours[new Date(s.start).getHours()]++; });
    var maxH = Math.max(1, Math.max.apply(null, hours)), HW = 360, HH = 64, hb = HW / 24;
    var hsvg = '<svg class="wk-st-svg" viewBox="0 0 ' + HW + ' ' + (HH + 16) + '" role="img" aria-label="Визиты по времени суток">';
    hours.forEach(function (v, h) { var bh = v / maxH * (HH - 4); hsvg += '<rect x="' + (h * hb + 1).toFixed(1) + '" y="' + (HH - bh).toFixed(1) + '" width="' + (hb - 2).toFixed(1) + '" height="' + bh.toFixed(1) + '" rx="2" fill="var(--accent,#d4a84f)" opacity="' + (v ? 0.9 : 0.15) + '"><title>' + h + ':00 — ' + v + '</title></rect>'; if (h % 3 === 0) hsvg += '<text x="' + (h * hb + hb / 2).toFixed(1) + '" y="' + (HH + 12) + '" text-anchor="middle">' + h + '</text>'; });
    hsvg += '</svg>';
    var weekday = [0, 0, 0, 0, 0, 0, 0]; sessions.forEach(function (s) { weekday[(new Date(s.start).getDay() + 6) % 7]++; });
    var wn = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'], maxW = Math.max(1, Math.max.apply(null, weekday));
    html += '<div class="wk-st-box"><h3>Когда заходят<small>по часам</small></h3>' + hsvg + '<div class="wk-st-week">' + weekday.map(function (v, k) { return '<div title="' + wn[k] + ': ' + v + '"><i style="height:' + Math.max(v ? 8 : 0, v / maxW * 100) + '%"></i><b>' + v + '</b><span>' + wn[k] + '</span></div>'; }).join('') + '</div></div></div>';

    // Самые читаемые статьи.
    var art = {};
    views.forEach(function (e) { var k = e.targetType + ':' + e.targetId; var a = art[k] || (art[k] = { type: e.targetType, id: e.targetId, name: e.targetName, total: 0, by: {} }); a.total++; a.by[e.login] = (a.by[e.login] || 0) + 1; a.name = e.targetName || a.name; });
    var topArt = Object.keys(art).map(function (k) { return art[k]; }).sort(function (a, b) { return b.total - a.total; }).slice(0, 15);
    var maxA = topArt.length ? topArt[0].total : 1;
    html += '<div class="wk-st-grid"><div class="wk-st-box"><h3>Самые читаемые статьи<small>топ-15</small></h3>' + (topArt.length ? '<div class="wk-st-bars">' + topArt.map(function (a) {
      return '<div class="wk-st-bar" title="' + esc(people.filter(function (p) { return a.by[p.login]; }).map(function (p) { return p.name + ': ' + a.by[p.login]; }).join(' · ')) + '"><span class="wk-st-bar-name">' + (TYPE_ICON[a.type] || '•') + ' ' + esc(a.name) + '</span><span class="wk-st-bar-track" style="width:' + (a.total / maxA * 100) + '%">' +
        people.map(function (p) { var v = a.by[p.login] || 0; return v ? '<i style="width:' + (v / a.total * 100) + '%;--c:' + p.color + '"></i>' : ''; }).join('') + '</span><b>' + a.total + '</b></div>';
    }).join('') + '</div>' : '<div class="wk-st-empty">Пока никто не открывал статьи за этот период.</div>') + '</div>';

    // Разделы и лента.
    var tabCount = {}; tabs.forEach(function (e) { tabCount[e.targetId] = (tabCount[e.targetId] || 0) + 1; });
    var tabRows = Object.keys(tabCount).sort(function (a, b) { return tabCount[b] - tabCount[a]; });
    var maxT = tabRows.length ? tabCount[tabRows[0]] : 1;
    var typeCount = {}; views.forEach(function (e) { typeCount[e.targetType] = (typeCount[e.targetType] || 0) + 1; });
    html += '<div class="wk-st-box"><h3>Разделы</h3>' + (tabRows.length ? '<div class="wk-st-bars">' + tabRows.map(function (t) { return '<div class="wk-st-bar"><span class="wk-st-bar-name">' + esc(TAB_NAMES[t] || t) + '</span><span class="wk-st-bar-track"><i style="width:' + (tabCount[t] / maxT * 100) + '%;--c:var(--accent,#d4a84f)"></i></span><b>' + tabCount[t] + '</b></div>'; }).join('') + '</div>' : '<div class="wk-st-empty">Нет данных.</div>') +
      '<h3 style="margin-top:14px!important">Какие статьи читают</h3><div class="wk-st-bars">' + ['character', 'story', 'fruit', 'useful', 'reward'].filter(function (t) { return typeCount[t]; }).map(function (t) { return '<div class="wk-st-bar"><span class="wk-st-bar-name">' + TYPE_ICON[t] + ' ' + ({ character: 'Персонажи', story: 'Арки', fruit: 'Плоды', useful: 'Полезное', reward: 'Награды' })[t] + '</span><span class="wk-st-bar-track"><i style="width:' + (typeCount[t] / Math.max(1, views.length) * 100) + '%;--c:var(--accent,#d4a84f)"></i></span><b>' + typeCount[t] + '</b></div>'; }).join('') + '</div></div></div>';

    var feed = events.slice(0, 30);
    html += '<div class="wk-st-box"><h3>Последние действия</h3>' + (feed.length ? '<div class="wk-st-feed">' + feed.map(function (e) {
      var p = people.find(function (x) { return x.login === e.login; }) || { name: nameOf(e.login), color: '#94a3b8', role: '' };
      var g = p.gender === 'f' ? 1 : p.gender === 'm' ? 0 : 2;
      var what = e.kind === 'view' ? ['открыл', 'открыла', 'открыл(а)'][g] + ' ' + (TYPE_ICON[e.targetType] || '') + ' «' + esc(e.targetName) + '»' : ['перешёл', 'перешла', 'перешёл(ла)'][g] + ' в раздел «' + esc(TAB_NAMES[e.targetId] || e.targetId) + '»';
      return '<div><span class="wk-ava' + (avGet(p.login) && p.role !== 'guest' ? ' has-img' : '') + '" style="background:' + p.color + '">' + (p.role === 'guest' ? '👀' : (avGet(p.login) ? avImg(avGet(p.login)) : esc((p.name || '?')[0]))) + '</span><span><b>' + esc(p.name) + '</b> ' + what + '</span><em>' + ago(e.ts) + '</em></div>';
    }).join('') + '</div>' : '<div class="wk-st-empty">Пока пусто.</div>') + '</div>';

    // Опросы: как участники знают вики
    try {
      if (window.__wikiQuizSummary) {
        var qrows = people.map(function (p) { var u = users[p.login]; var raw = u && u.keys && u.keys.onePieceWikiQuizV1; if (p.login === me.login) { try { raw = localStorage.getItem('onePieceWikiQuizV1') || raw; } catch (e) {} } return raw ? { p: p, q: window.__wikiQuizSummary(raw) } : null; }).filter(function (x) { return x && x.q.total; });
        html += '<div class="wk-st-quiz"><h3>🧠 Опросы — как участники знают вики</h3>' + (qrows.length ? '<table><thead><tr><th>Кто</th><th style="text-align:right">Ответов</th><th style="text-align:right">Верно</th><th style="text-align:right">Было → стало</th><th>Сильнее всего</th><th>Слабее всего</th><th style="text-align:right">Дней</th></tr></thead><tbody>' + qrows.map(function (x) {
          var q = x.q, tr = q.firstPct != null ? q.firstPct + '% → ' + q.lastPct + '%' + (q.lastPct > q.firstPct ? ' ▲' : q.lastPct < q.firstPct ? ' ▼' : '') : '—';
          return '<tr><td><b style="color:' + esc(x.p.color) + '">' + esc(x.p.name) + '</b></td><td class="n">' + q.total + '</td><td class="n">' + q.pct + '%</td><td class="n">' + tr + '</td><td>' + (q.best ? esc(q.best.n) + ' ' + q.best.p + '%' : '—') + '</td><td>' + (q.worst ? esc(q.worst.n) + ' ' + q.worst.p + '%' : '—') + '</td><td class="n">' + q.days + '</td></tr>';
        }).join('') + '</tbody></table>' : '<div class="wk-st-empty">Пока никто не проходил опросы (Каюта → 🧠 Опросы).</div>') + '</div>';
        if (qrows.length && window.__wikiQuizDetail && window.__wikiQuizMeta) {
          var M = window.__wikiQuizMeta, dets = qrows.map(function (x) { var u = users[x.p.login], raw = u && u.keys && u.keys.onePieceWikiQuizV1; if (x.p.login === me.login) { try { raw = localStorage.getItem('onePieceWikiQuizV1') || raw; } catch (e) {} } return { p: x.p, d: window.__wikiQuizDetail(raw) }; });
          var pc = function (pr) { return pr && (pr[0] + pr[1]) ? Math.round(pr[0] / (pr[0] + pr[1]) * 100) : null; };
          var cell = function (pr) { var v = pc(pr); return v == null ? '<td class="n">—</td>' : '<td class="n" title="' + (pr[0] + pr[1]) + ' ответов">' + v + '%<small style="opacity:.55"> · ' + (pr[0] + pr[1]) + '</small></td>'; };
          var sum = function (list) { var t = [0, 0]; list.forEach(function (pr) { if (pr) { t[0] += pr[0]; t[1] += pr[1]; } }); return t; };
          // 1. категории × участники
          html += '<div class="wk-st-quiz"><h3>🧠 Опросы — по категориям</h3><table><thead><tr><th>Категория</th>' + dets.map(function (x) { return '<th style="text-align:right;color:' + esc(x.p.color) + '">' + esc(x.p.name) + '</th>'; }).join('') + '<th style="text-align:right">Все</th></tr></thead><tbody>' +
            Object.keys(M.cats).map(function (k) { var all = sum(dets.map(function (x) { return x.d.cat[k]; })); if (!(all[0] + all[1])) return ''; return '<tr><td>' + (M.icons[k] || '') + ' ' + esc(M.cats[k]) + '</td>' + dets.map(function (x) { return cell(x.d.cat[k]); }).join('') + cell(all).replace('<td class="n"', '<td class="n" style="font-weight:700"') + '</tr>'; }).join('') + '</tbody></table><small style="opacity:.6">Процент верных · число ответов. Строки без ответов скрыты.</small></div>';
          // 2. типы вопросов — самые трудные
          var qk = {}; dets.forEach(function (x) { Object.keys(x.d.qt).forEach(function (id) { var t = qk[id] = qk[id] || [0, 0]; t[0] += x.d.qt[id][0]; t[1] += x.d.qt[id][1]; }); });
          var qrowsT = Object.keys(qk).map(function (id) { return { id: id, t: qk[id], p: pc(qk[id]), n: qk[id][0] + qk[id][1] }; }).filter(function (r) { return r.n >= 3; }).sort(function (a, b) { return a.p - b.p || b.n - a.n; });
          if (qrowsT.length) html += '<div class="wk-st-quiz"><h3>🧠 Опросы — какие вопросы даются тяжелее всего</h3><table><thead><tr><th>Тип вопроса</th><th>Категория</th><th style="text-align:right">Ответов</th><th style="text-align:right">Верно</th></tr></thead><tbody>' + qrowsT.map(function (r) { return '<tr><td>' + esc(M.qName(r.id)) + '</td><td>' + esc(M.cats[M.qCat(r.id)] || '') + '</td><td class="n">' + r.n + '</td><td class="n">' + r.p + '%</td></tr>'; }).join('') + '</tbody></table></div>';
          // 3. чаще всего ошибаются
          var ms = {}; dets.forEach(function (x) { x.d.miss.forEach(function (m) { var k = m.q + ':' + m.id, o = ms[k] = ms[k] || { q: m.q, id: m.id, who: {} }; o.who[x.p.login] = x.p.name; }); });
          var mrows = Object.keys(ms).map(function (k) { var o = ms[k]; o.n = Object.keys(o.who).length; return o; }).sort(function (a, b) { return b.n - a.n; }).slice(0, 12);
          if (mrows.length) html += '<div class="wk-st-quiz"><h3>🧠 Опросы — на чём чаще ошибаются</h3><table><thead><tr><th>Статья</th><th>Вопрос</th><th>Кто ошибся</th></tr></thead><tbody>' + mrows.map(function (o) { return '<tr><td><b>' + esc(M.recName(o.q, o.id)) + '</b></td><td>' + esc(M.qName(o.q)) + '</td><td>' + Object.keys(o.who).map(function (k) { return esc(o.who[k]); }).join(', ') + '</td></tr>'; }).join('') + '</tbody></table><small style="opacity:.6">Берутся неотработанные ошибки (список «Работа над ошибками»), по каждому участнику до 120 последних.</small></div>';
        }
      }
    } catch (e) {}
    if (me.role === 'admin') html += '<div class="wk-st-admin"><span>Облако статей:</span><button type="button" data-import-missing>＋ Добавить отсутствующие статьи из этого HTML в облако</button><span>Добавляет только отсутствующие статьи персонажей, плодов, наград, сюжета и «Полезного»; существующие записи не перезаписывает.</span><button type="button" data-fill-eps>🎞 Проставить недостающие эпизоды (32 статьи)</button><span>Только пустые поля; пишется в «Правки», можно откатить.</span><button type="button" data-reupload>⬆ Отправить только мои изменения</button><span>Без перезаписи чужих статей; при конфликте сохраняются обе версии.</span></div>';
    pane.innerHTML = html;
    try {
      var headEl = pane.querySelector('.wk-pane-head'), ctr = pane.querySelector('.wk-st-controls');
      if (headEl && ctr) { var top = document.createElement('div'); top.className = 'wk-st-top'; headEl.parentNode.insertBefore(top, headEl); top.appendChild(headEl); top.appendChild(ctr); }
      var grids = pane.querySelectorAll('.wk-st-grid'), feedBox = pane.querySelector('.wk-st-feed, .wk-st-feed-empty');
      var feedWrap = null; pane.querySelectorAll('.wk-st-box').forEach(function (b) { var h = b.querySelector('h3'); if (h && /Последние действия/.test(h.textContent)) feedWrap = b; });
      if (grids[1] && feedWrap) { grids[1].appendChild(feedWrap); grids[1].classList.add('wk-st-grid3'); }
    } catch (e) {}
    pane.querySelectorAll('[data-days]').forEach(function (b) { b.addEventListener('click', function () { prefs.days = Number(b.getAttribute('data-days')); quietSet(ST_KEY, JSON.stringify(prefs)); renderStats(pane); }); });
    pane.querySelector('[data-hide-admin]').addEventListener('change', function (e) { prefs.hideAdmin = e.target.checked; quietSet(ST_KEY, JSON.stringify(prefs)); renderStats(pane); });
    pane.querySelector('[data-refresh]').addEventListener('click', function () { renderStats(pane); });
    var importMissingBtn = pane.querySelector('[data-import-missing]'); if (importMissingBtn) importMissingBtn.addEventListener('click', function () {
      if (!confirm('Добавить в облако только те статьи персонажей, плодов, наград, сюжета и «Полезного» из этого HTML, которых там ещё нет? Уже существующие облачные записи останутся без изменений.')) return;
      importMissingBtn.disabled = true;
      importMissingBtn.textContent = '⏳ Проверяю облачную базу…';
      importMissingBundledArticlesToCloud().then(function (result) {
        if (!result || !result.added) {
          toast('Новых записей для переноса нет. Совпадения по названиям/наградам пропущены: ' + ((result && result.duplicateNames) || 0));
          importMissingBtn.disabled = false;
          importMissingBtn.textContent = '＋ Добавить отсутствующие статьи из этого HTML в облако';
          return;
        }
        toast('В облако добавлено ' + result.added + ' статей. Обновляю страницу…', null, 5000);
        setTimeout(function () { location.reload(); }, 700);
      }).catch(function (e) {
        toast('Не удалось добавить статьи: ' + (e && (e.code || e.message) || e));
        importMissingBtn.disabled = false;
        importMissingBtn.textContent = '＋ Добавить отсутствующие статьи из этого HTML в облако';
      });
    });
    var fillBtn = pane.querySelector('[data-fill-eps]'); if (fillBtn) fillBtn.addEventListener('click', function () {
      if (!confirm('Проставить эпизоды в ' + Object.keys(FILL_EPS).length + ' статьях, где указана глава, а эпизод пустой? Заполненные поля не трогаются.')) return;
      fillBtn.disabled = true; fillBtn.textContent = '⏳ Записываю…';
      fillMissingEpisodes().then(function (r) {
        toast('Готово: проставлено ' + r.done + ', пропущено ' + r.skipped + '. Обновляю страницу…', null, 5000);
        var c = readJSON(CONTENT_KEY, null); if (c) { c.version = 0; quietSet(CONTENT_KEY, JSON.stringify(c)); }
        setTimeout(function () { location.reload(); }, 900);
      }).catch(function (e) { toast('Не получилось: ' + (e && (e.code || e.message) || e)); fillBtn.disabled = false; fillBtn.textContent = '🎞 Проставить недостающие эпизоды (32 статьи)'; });
    });
    var reupBtn = pane.querySelector('[data-reupload]'); if (reupBtn) reupBtn.addEventListener('click', function () {
      if (!confirm('Отправить только свои несохранённые изменения? Чужие статьи не будут перезаписаны.')) return;
      var snap = localSnapshot(); if (!snap) return;
      var cache = readJSON(CONTENT_KEY, null);
      safePush().then(function () { toast('Готово: проверены и отправлены только мои изменения.'); }, function (e) { toast('Ошибка: ' + (e && (e.code || e.message))); });
    });
  }
  if (typeof window.__wikiRegisterCabinTab === 'function') {
    window.__wikiRegisterCabinTab({ key: 'stats', icon: '📊', label: 'Статистика', pane: 'wkCabinPaneStats', render: renderStats, visible: function () { var s = session(); return !!(s && canEditRole(s.role)); } });
    window.__wikiRegisterCabinTab({ key: 'edits', icon: '🕘', label: 'Правки', pane: 'wkCabinPaneEdits', render: renderEdits, visible: function () { var s = session(); return !!(s && canViewEdits(s.role)); } });
  }

  /* ---------- запуск ---------- */
  function start() {
    // Элементы, попавшие в экспортированный HTML вместе с DOM, пересоздаём с нуля.
    ['wkLogin', 'wkMe', 'wkMeMenu', 'wkWgTip'].forEach(function (id) { var el = document.getElementById(id); if (el) el.remove(); });
    document.querySelectorAll('.wk-toast-zone').forEach(function (el) { el.remove(); });
    wrapGlobal('recordRecentVisit', function (type, id) { logEvent('view', type, id); });
    wrapGlobal('switchTab', function (tab) { logEvent('tab', 'tab', tab); });
    // Begin SDK loading before the synchronous baseline work; boot joins the same promise.
    loadSDK().catch(function () {});
    captureBase('start'); // какими статьи были при открытии страницы
    boot();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true }); else start();
})();
