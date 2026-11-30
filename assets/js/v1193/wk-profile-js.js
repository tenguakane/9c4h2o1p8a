/* wk-static-js v1114: wk-profile-js */

/* v512: личная страница в «Обзоре» Каюты */
(function () {
  'use strict'; var arr = __wkU.gArr; var esc = __wkU.esc; var $ = __wkU.q;
  var SH = { pr: 'Прогресс в аниме и манге', ship: 'Корабль', base: 'Любимая база', ach: 'Последние достижения', tops: 'Топы', deck: 'Избранные карточки' };
  var WIDE = { tops: 1, deck: 1, ship: 1 }, DEF_ORDER = ['pr', 'ship', 'base', 'ach', 'tops', 'deck'], DEF_OFF = [];
  var viewing = '', edit = false, sig = '', topsAsked = false;
  
  
  function A() { return window.__wkDeckApi || null; }
  function cleanMenu(html) {
    var d = document.createElement('div'); d.innerHTML = html;
    ['favorites', 'history', 'atlas', 'help'].forEach(function (k) { var r = d.querySelector('[data-k="' + k + '"]'); if (r) r.remove(); });
    [].forEach.call(d.querySelectorAll('.ios-cab-group'), function (g) { if (!g.querySelector('.ios-cab-row')) { var p = g.previousElementSibling; if (p && p.classList.contains('ios-cab-title')) p.remove(); g.remove(); } });
    return d.innerHTML;
  }
  function mobile() { return document.documentElement.classList.contains('ios-app') && !!window.__wkCabOpen; }
  function me() { try { var v = JSON.parse(localStorage.getItem('wkCloudSessionV1') || 'null'); return v && v.login || ''; } catch (e) { return ''; } }
  function lsGet(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function fmt(n) { return String(Math.round(+n || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
  function accs() { return (window.__wikiAccounts || []).filter(function (a) { return a && a.login; }); }
  function accName(l) { var a = accs().filter(function (x) { return x.login === l; })[0]; return a ? (a.name || l) : (l || 'Гость'); }
  
  function totals() {
    var ch = 0, ep = 0;
    arr('storyArcs').forEach(function (a) {
      try { (parseStoryRangeSegments(a.chapters) || []).forEach(function (s) { if (s.end > ch) ch = s.end; }); } catch (e) {}
      try { (parseStoryRangeSegments(a.episodes) || []).forEach(function (s) { if (s.end > ep) ep = s.end; }); } catch (e) {}
    });
    return { c: ch, e: ep };
  }
  function lockTxt(s) { s = String(s || ''); var c = /глав\w*\s+(\d+)/.exec(s), e = /сери\w*\s+(\d+)/.exec(s), p = []; if (c) p.push(c[1] + ' главы'); if (e) p.push(e[1] + ' серии'); return p.length ? 'Скрыто до ' + p.join(', ') : 'Скрыто'; }
  function prog() { var p = window.__wikiSpoilerProgress || {}; if (!p.chapter && !p.episode) p = lsGet('onePieceWikiSpoilerProgressV1') || {}; return { c: +p.chapter || 0, e: +p.episode || 0 }; }
  function pct(a, b) { return b ? Math.max(0, Math.min(100, Math.round(a / b * 100))) : 0; }

  /* достижения: порядок получения запоминаем локально */
  function achOwn(ap, snap) {
    var l = null; try { l = window.__wkAchList && window.__wkAchList(); } catch (e) {}
    var done = (l || []).filter(function (a) { return a.done && a.title; });
    var k = 'wkProfAdV1_' + me(), ad = lsGet(k), fresh = !ad; ad = ad || {};
    var ch = false; done.forEach(function (a) { if (ad[a.id] == null) { ad[a.id] = fresh ? 0 : Date.now(); ch = true; } });
    if (ch && done.length) lsSet(k, ad);
    var all = done.map(function (a, i) { return { id: String(a.id), t: a.title, k: a.tier, a: a.ak || '', ts: ad[a.id] || 0, i: i }; })
      .sort(function (x, y) { return (y.ts - x.ts) || (y.k - x.k) || (x.i - y.i); });
    /* выбранное достижение на этом устройстве может быть ещё не открыто по локальному прогрессу: берём сохранённую копию, а не сбрасываем на последние */
    var picked = []; (ap || []).forEach(function (id) { var f = all.filter(function (x) { return x.id === String(id); })[0]; if (!f) { var s = (snap || []).filter(function (x) { return x && String(x.id) === String(id); })[0]; if (s) f = { id: String(id), t: s.t, k: s.k, a: s.a || '' }; } if (f) picked.push(f); });
    var top = (picked.length ? picked : all.slice(0, 6)).map(function (a) { return { t: a.t, k: a.k, a: a.a, id: a.id }; });
    var cnt = null; try { cnt = window.__wkAchCount && window.__wkAchCount(); } catch (e) {}
    return { list: top, all: all, picked: !!picked.length, am: cnt && cnt.all ? [cnt.got | 0, cnt.all | 0] : [done.length, (l || []).length] };
  }

  function layoutOf(d, mine) {
    var loc = (mine && lsGet('wkProfLayoutV1_' + me())) || {}, cp = (d && d.prof) || null, p = cp || loc;
    /* v557: что сохранено новее — локально или в облаке; пустое облако не затирает локальный выбор */
    if (cp && mine && loc.lt && (!cp.lt || loc.lt > cp.lt)) p = loc;
    var pick = function (k) { return Array.isArray(p[k]) ? p[k] : (Array.isArray(loc[k]) ? loc[k] : null); };
    var apSrc = Array.isArray(p.ap) && p.ap.length ? p.ap : (Array.isArray(loc.ap) ? loc.ap : []);
    var order = (pick('order') || []).filter(function (k) { return SH[k]; });
    DEF_ORDER.forEach(function (k) { if (order.indexOf(k) < 0) { if (k === 'ship') order.splice(Math.min(1, order.length), 0, k); else order.push(k); } });
    var off = pick('off'), tx = pick('tx');
    var wdo = p.wd && typeof p.wd === 'object' && !Array.isArray(p.wd) ? p.wd : (loc.wd && typeof loc.wd === 'object' && !Array.isArray(loc.wd) ? loc.wd : {}), wd = {};
    Object.keys(wdo).forEach(function (k) { if (SH[k] && (wdo[k] === 'h' || wdo[k] === 'f')) wd[k] = wdo[k]; });
    var fb = typeof p.fb === 'string' ? p.fb : (typeof loc.fb === 'string' ? loc.fb : '');
    return { order: order, off: off ? off.filter(function (k) { return SH[k]; }) : DEF_OFF.slice(), tx: tx ? tx.slice() : [], ap: apSrc.slice(0, 6), wd: wd, fb: fb, lt: +p.lt || +loc.lt || 0 };
  }
  function saveLayout(lay) {
    var a = A(), L = me(); lay.lt = Date.now(); lsSet('wkProfLayoutV1_' + L, lay);
    if (a && a.ready()) { var d = a.deck(L) || {}; var p = Object.assign({}, d.prof || {}, { order: lay.order, off: lay.off, tx: lay.tx || [], ap: lay.ap || [], wd: lay.wd || {}, fb: lay.fb || '', lt: lay.lt }); a.setProf(p); }
  }

  function collect() {
    var a = A(), L = me(), v = viewing || L, mine = v === L, d = a && a.ready() || !mine ? (a && a.deck(v)) : null;
    var D = { v: v, mine: mine, L: L, ready: !!(a && a.ready()), edit: edit && mine && !!L, name: accName(v) };
    D.lay = layoutOf(d, mine);
    D.belli = d ? +d.belli || 0 : null;
    D.ttl = a && v ? a.ttlText(v) : '';
    D.has = !!d; D.alb = (d && d.alb) || ''; D.pend = !!(mine && L && !D.ready && performance.now() < 12000);
    var tt = mine && a && a.ready() ? a.titles() : [];
    D.titles = tt; D.cur = mine && d && d.ttl ? d.ttl.id || '' : '';
    D.daily = mine && a && a.ready() ? a.daily() : null;
    var tot = totals(); D.tot = tot;
    if (mine) { D.pr = prog(); var ao = achOwn(D.lay.ap, d && d.prof && d.prof.ach); D.ach = ao.list; D.am = ao.am; D.aall = ao.all; D.apicked = ao.picked; }
    else { var pp = (d && d.prof) || {}; D.pr = pp.pr || null; D.ach = pp.ach || []; D.am = pp.am || null; D.apicked = !!(pp.ap && pp.ap.length); }
    var tp = null; try { tp = window.__wkTopsOf ? window.__wkTopsOf(v) : null; } catch (e) {} D.tops = tp && tp.cats ? tp.cats : [];
    D.show = d && d.show ? (d.show.length | 0) + ':' + d.show.join(',') + ':' + (d.frame || '') + (d.bg || '') + (d.showCap || '') : '';
    var SW = window.__wkShip, shd = (mine && SW && SW.admShip && SW.admShip()) || (d && d.ship); D.ship = '';
    if (SW && shd && typeof shd === 'object') { var shv = SW.view(shd); if (shv.lv >= 1) D.ship = JSON.stringify([shv.lv, Object.keys(shv.done).length, !!shv.job, shd.name || '', shd.paint || {}, shd.orn || '', shd.sorn || '', shd.fig || '', shd.flag || '', shd.dec || [], shd.bg || '', shd.show, shd.c || null, Object.keys(shd.voy || {}).join(',')]); }
    D.bs = shd && typeof shd === 'object' && shd.base ? JSON.stringify(shd.base, function (k, v) { return k === 'at' ? undefined : v; }) : '';
    D.cnt = accs().map(function (x) { return x.login; }).join(',');
    D.menu = mobile() && mine ? cleanMenu(window.__wkCabMenuHTML ? window.__wkCabMenuHTML() : '') : '';
    D.desk = !!(window.matchMedia && matchMedia('(min-width:761px)').matches);
    return D;
  }

  function bodyOf(k, D) {
    if (k === 'pr') {
      var p = D.pr; if (!p || (!D.mine && !p.c && !p.e)) return null;
      var row = function (lbl, key, val, tot, st) {
        return '<div class="pf-pr-r"><div class="pf-pr-l"><span>' + lbl + '</span>' + (D.mine ? '<span><input type="number" min="0" max="' + (tot || 9999) + '" data-pf-in="' + key + '" value="' + val + '" aria-label="' + lbl + '"> ' + (tot ? 'из ' + tot : '') + '</span>' : '<b class="pf-big">' + val + (tot ? ' <span class="pf-muted">из ' + tot + '</span>' : '') + '</b>') + '</div><div class="pf-bar"><i style="width:' + pct(val, tot) + '%"></i></div></div>';
      };
      return '<div class="pf-pr">' + row('Манга · глава', 'chapter', p.c, D.tot.c) + row('Аниме · серия', 'episode', p.e, D.tot.e) + (D.mine ? '<button type="button" class="pf-btn pri" data-pf="save">Сохранить прогресс</button>' : '') + '</div>';
    }
    if (k === 'ach') {
      if (!D.ach.length) return D.mine ? '<p class="pf-muted">Пока нет открытых достижений</p>' : null;
      var pick = '';
      if (D.edit && D.aall) {
        var sel = D.lay.ap || [];
        pick = '<div class="pf-apick"><button type="button" class="pf-btn" data-pf="apick" aria-expanded="' + apOpen + '">' + (apOpen ? 'Свернуть выбор' : 'Выбрать достижения (' + (D.apicked ? sel.length : 'последние') + ')') + '</button>' + (D.apicked ? '<button type="button" class="pf-btn" data-pf="apreset">Показывать последние</button>' : '') +
          (apOpen ? '<div class="pf-aplist"><p class="pf-muted">Отметь до 6 достижений. Порядок — по мере выбора.</p>' + D.aall.map(function (x) { var u = x.a && window.__wkAchArt ? window.__wkAchArt(x.a) : '', on = sel.indexOf(x.id) >= 0; return '<label class="pf-apr"><input type="checkbox" data-pf="apset" data-id="' + esc(x.id) + '"' + (on ? ' checked' : '') + '>' + (u ? '<img class="pf-ai" alt="" src="' + esc(u) + '">' : '<i class="pf-dot t' + (x.k | 0) + '"></i>') + '<span>' + esc(x.t) + '</span></label>'; }).join('') + '</div>' : '') + '</div>';
      }
      return pick + '<ul class="pf-ach">' + D.ach.map(function (a) { var u = a.a && window.__wkAchArt ? window.__wkAchArt(a.a) : ''; return '<li>' + (u ? '<img class="pf-ai" alt="" src="' + esc(u) + '">' : '<i class="pf-dot t' + (a.k | 0) + '"></i>') + '<span>' + esc(a.t) + '</span></li>'; }).join('') + '</ul>' + (D.am ? '<p class="pf-muted" style="margin:10px 0 0">Всего открыто: ' + D.am[0] + ' из ' + D.am[1] + '</p>' : '');
    }
    if (k === 'tops') {
      var cats = D.edit ? D.tops : D.tops.filter(function (c) { return D.lay.tx.indexOf(c.key) < 0; });
      if (!cats.length) return null;
      var sel = D.edit ? '<div class="pf-tsel"><span class="pf-muted">Показывать:</span>' + D.tops.map(function (c) { return '<button type="button" class="pf-btn" data-pf="tcat" data-c="' + esc(c.key) + '" aria-pressed="' + (D.lay.tx.indexOf(c.key) < 0) + '">' + esc(c.icon) + ' ' + esc(c.title) + '</button>'; }).join('') + '</div>' : '';
      return sel + '<div class="pf-tops">' + cats.map(function (c) {
        return '<div class="pf-top' + (D.lay.tx.indexOf(c.key) >= 0 ? ' off' : '') + '"><h4>' + esc(c.icon) + ' ' + esc(c.title) + '</h4><ol>' + c.items.slice(0, topOpen[c.key] ? 10 : 5).map(function (i, n) {
          return '<li><em>' + (n + 1) + '</em>' + (i.img ? '<img alt="" loading="lazy" src="' + esc(i.img) + '" style="object-position:' + esc(i.pos) + '">' : '<span class="ph">' + esc(i.icon || '·') + '</span>') + '<span title="' + esc(i.name || i.sub) + '">' + esc(i.locked ? lockTxt(i.sub) : i.name) + '</span></li>';
        }).join('') + '</ol>' + (c.items.length > 5 ? '<button type="button" class="pf-btn pf-topmore" data-pf="topmore" data-c="' + esc(c.key) + '" aria-expanded="' + (topOpen[c.key] ? 'true' : 'false') + '" style="margin:8px 0 0">' + (topOpen[c.key] ? 'Свернуть' : 'Раскрыть (ещё ' + (Math.min(10, c.items.length) - 5) + ')') + '</button>' : '') + '</div>';
      }).join('') + '</div>';
    }
    if (k === 'ship') {
      var yb = D.mine ? '<button type="button" class="pf-btn" data-pf="yard">Открыть верфь</button>' : '';
      if (!D.ship) return D.mine && D.edit ? '<p class="pf-muted">Витрина появится, когда на вкладке «Верфь» будет спущена на воду хотя бы лодка.</p>' + yb : null;
      var aa = A(), dd = aa && aa.deck(D.v), sc = (dd || D.mine) && window.__wkShip ? window.__wkShip.showcase(dd && dd.ship, D.mine) : null; if (!sc) return null;
      var fw = sc.fleet, sub = sc.n + (fw > 1 ? ' · во флоте ' + fw + ' ' + (fw < 5 ? 'корабля' : 'кораблей') : '') + (sc.sea ? ' · в плавании: ' + sc.sea : '') + (sc.max ? '' : sc.next ? ' · на верфи строится ' + sc.next.toLowerCase() : '');
      var si = window.__wkShip.salInfo ? window.__wkShip.salInfo(D.v, D.mine) : null; if (si && si.n) sub += ' · салютов: ' + si.n;
      if (!D.mine && si && si.can) yb = '<span class="pf-ship-btns"><button type="button" class="pf-btn' + (si.today ? '' : ' pri') + '" data-pf="salute" data-l="' + esc(D.v) + '"' + (si.today ? ' disabled' : '') + '>' + (si.today ? 'Салют дан' : 'Дать салют') + '</button><button type="button" class="pf-btn" data-pf="shvisit" data-l="' + esc(D.v) + '">В гости</button><button type="button" class="pf-btn" data-pf="shgift" data-l="' + esc(D.v) + '">Подарить материалы</button></span>';
      return '<div class="pf-ship"><div class="pf-ship-sc wk-shp-scn" data-l="' + esc(D.v || '') + '">' + sc.svg + '</div><div class="pf-ship-cap"><div><b>' + (sc.name ? '«' + esc(sc.name) + '»' : 'Корабль без имени') + '</b><span>' + esc(sub) + '</span></div>' + yb + '</div></div>';
    }
    if (k === 'base') {
      var SWb = window.__wkShip, aab = A(), ddb = aab && aab.deck(D.v), shb = (D.mine && SWb && SWb.admShip && SWb.admShip()) || (ddb && ddb.ship);
      var bc = SWb && SWb.baseShowcase && shb ? SWb.baseShowcase(shb, false, D.lay.fb) : null;
      if (!bc) return D.mine && D.edit ? '<p class="pf-muted">Витрина появится, когда на вкладке «Верфь» будет построена хотя бы одна база.</p>' : null;
      var fsel = D.mine && D.edit && bc.own.length > 1 ? '<label class="pf-base-sel"><span class="pf-muted">Любимая база:</span> <select class="pf-sel" data-pf="fbsel" aria-label="Любимая база">' + bc.own.map(function (q) { return '<option value="' + esc(q.id) + '"' + (q.id === bc.id ? ' selected' : '') + '>' + esc(q.n) + ' · ур. ' + q.lv + '</option>'; }).join('') + '</select></label>' : '';
      return '<div class="pf-base"><div class="pf-base-sc">' + bc.svg + '</div><div class="pf-base-cap"><div><b>' + esc(bc.n) + '</b><span>' + esc((bc.theme ? bc.theme + ' база · ' : '') + 'уровень ' + bc.lv + ' из 5') + '</span></div>' + fsel + '</div></div>';
    }
    if (k === 'deck') {
      var a = A(), h = a ? a.show(D.v) : '', eb = D.mine && D.edit ? '<button type="button" class="pf-btn" data-pf="showedit" style="margin:0 0 10px">' + (h ? 'Изменить витрину' : 'Выбрать карточки') + '</button>' : '';
      if (h) return eb + '<div class="pf-deck">' + h + '</div>';
      if (eb) return eb;
      return D.mine && D.edit ? '<p class="pf-muted">Витрина пуста. Выбери любимые карточки во вкладке «Колода» (кнопка «Выбрать» на витрине)</p>' : null;
    }
    return null;
  }

  var PHK = { ach: 'arcs', tops: 'tops', pr: 'storyline', chrono: 'timeline', stats: 'stats', edits: 'edits', hist: 'history', atlas: 'atlas' };
  var topOpen = {}, apOpen = false, menuNeed = [], NAVB = { pr: ['pr', 'Открыть сетку прогресса'], ach: ['ach', 'Открыть достижения'], tops: ['tops', 'Открыть топы'] };
  var NAVSEL = { pr: '#cabinTabStoryline', ach: '#cabinTabArcStats', chrono: '[data-wk-cabin-tab="timeline"]', tops: '[data-wk-cabin-tab="tops"]', stats: '[data-wk-cabin-tab="stats"]', edits: '[data-wk-cabin-tab="edits"]', quiz: '[data-wk-cabin-tab="quiz"]', help: '[data-wk-cabin-tab="help"]', hist: '[data-cabin-tab="history"]', atlas: '[data-wk-cabin-tab="atlas"]' };
  function navEl(k) { return document.querySelector('.wk-cab-side ' + NAVSEL[k]); }
  function navHas(k) { var e = navEl(k); if (!e) return false; var h = e.classList.contains('pf-nv-h'); if (h) e.classList.remove('pf-nv-h'); var ok = getComputedStyle(e).display !== 'none'; if (h) e.classList.add('pf-nv-h'); return ok; }
  /* ПК: пункты левого меню, которые есть на странице профиля, прячутся; вернутся, если витрину скрыли. На других вкладках меню полное. */
  function navSync() {
    var side = document.querySelector('.wk-cab-side'), shell = side && side.parentElement; if (!side) return;
    var nav = side.querySelector('.cabin-subnav, nav'); if (!nav) return;
    var desk = !!(window.matchMedia && matchMedia('(min-width:761px)').matches);
    var ov = nav.querySelector('.wk-ov-tab'), kids = [].slice.call(nav.children);
    var on = desk;
    var bk = shell && shell.querySelector(':scope > .pf-back');
    if (shell && !bk) { bk = document.createElement('button'); bk.type = 'button'; bk.className = 'pf-back'; bk.textContent = '← Назад в Каюту'; bk.addEventListener('click', function () { var o = nav.querySelector('.wk-ov-tab'); if (o) o.click(); }); shell.insertBefore(bk, shell.firstChild); }
    var dkp = document.getElementById('wkCabinPaneDeck'), dkOn = !!(dkp && !dkp.hidden && dkp.offsetParent !== null);
    if (bk) bk.hidden = !(desk && ov && !ov.classList.contains('active')) || dkOn;
    var keep = {}; menuNeed.forEach(function (k) { keep[k] = 1; });
    var hideSet = []; Object.keys(NAVSEL).forEach(function (k) { var e = side.querySelector(NAVSEL[k]); if (e) hideSet.push([e, !keep[k]]); });
    kids.forEach(function (e) { e.classList.remove('pf-nv-h'); });
    if (!on) { shell && shell.classList.remove('pf-nomenu'); return; }
    hideSet.forEach(function (x) { if (x[1]) x[0].classList.add('pf-nv-h'); });
    if (ov) ov.classList.add('pf-nv-h');
    var vis = 0, grp = null, gv = 0;
    kids.forEach(function (e) {
      if (e.classList.contains('wk-cab-grp')) { if (grp && !gv) grp.classList.add('pf-nv-h'); grp = e; gv = 0; return; }
      if (!e.classList.contains('pf-nv-h') && getComputedStyle(e).display !== 'none') { vis++; gv++; }
    });
    if (grp && !gv) grp.classList.add('pf-nv-h');
    shell && shell.classList.toggle('pf-nomenu', vis === 0);
  }
  setInterval(function () { try { navSync(); } catch (e) {} }, 700);
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('.wk-cab-side')) setTimeout(function () { try { navSync(); } catch (x) {} }, 80); }, true);
  function render(root, D) {
    var a = A(), h = '';
    if (accs().length > 1 && D.L) {
      h += '<div class="pf-strip" role="tablist" aria-label="Участники">' + accs().map(function (x) {
        return '<button type="button" class="pf-chip" data-pf="view" data-l="' + esc(x.login) + '" aria-pressed="' + (x.login === D.v) + '">' + (a ? a.av(x.login, 'sm') : '') + '<span>' + (x.login === D.L ? 'Я' : esc(x.name || x.login)) + '</span></button>';
      }).join('') + '</div>';
    }
    h += '<section class="pf-hero"><div class="pf-av">' + (a ? a.av(D.v, 'lg') : '') + '</div><div class="pf-id"><h2 class="pf-name">' + (a ? a.nm(D.v) : esc(D.name)) + '</h2><div class="pf-row">';
    h += D.ttl ? '<span class="pf-ttl" data-l="' + esc(D.v) + '">' + esc(D.ttl) + '</span>' : '<span class="pf-ttl none">Без титула</span>';
    if (D.mine && D.titles.length) h += '<select class="pf-sel" data-pf="ttl" aria-label="Выбор титула"><option value="">Без титула</option>' + D.titles.map(function (t) { return '<option value="' + esc(t.id) + '"' + (t.id === D.cur ? ' selected' : '') + '>' + esc(t.tt) + '</option>'; }).join('') + '</select>';
    h += '</div>';
    if (D.belli != null) h += '<div class="pf-row"><span class="pf-bel"><img class="wk-currency1183" src="./assets/webp/currency/coin.webp?v=1184" alt="" aria-hidden="true">' + fmt(D.belli) + ' ฿</span></div>';
    if (D.daily) {
      h += '<div class="pf-daily wk-dly-profile1175">' + (D.daily.claimed ? '<span>Награда за вход получена · всего '+D.daily.n+' дн.</span>' : '<button type="button" class="pf-btn pri" data-pf="claim">Забрать награду · день '+D.daily.day+'</button><small>'+esc(D.daily.rewardText||'')+'</small>') + '<button type="button" class="pf-btn" data-pf="daily-calendar">Календарь наград</button></div>';
    }
    h += '</div><div class="pf-act">';
    if (D.mine) {
      if (D.mine && !D.desk && mobile()) [['chrono', 'Хронология'], ['stats', 'Статистика'], ['edits', 'Правки'], ['hist', 'История'], ['atlas', 'Карта мира']].forEach(function (x) { h += '<button type="button" class="pf-btn" data-pf="nav" data-k="' + x[0] + '">' + x[1] + '</button>'; });
      if (D.desk) [['chrono', 'Хронология'], ['stats', 'Статистика'], ['edits', 'Правки'], ['hist', 'История'], ['atlas', 'Карта мира'], ['help', 'Справка']].forEach(function (x) { if ((x[0] === 'hist' || x[0] === 'atlas') ? !!navEl(x[0]) : navHas(x[0])) h += '<button type="button" class="pf-btn" data-pf="nav" data-k="' + x[0] + '">' + x[1] + '</button>'; });
      h += '<button type="button" class="pf-btn" data-pf="gear" title="Настройки">⚙ Настройки</button><button type="button" class="pf-btn" data-pf="fav" title="Избранные статьи">★ Избранное</button>' + (mobile() ? '<button type="button" class="pf-btn" data-pf="help">? Справка</button>' : '');
      if (D.L) h += '<button type="button" class="pf-btn" data-pf="edit" aria-pressed="' + D.edit + '">' + (D.edit ? 'Готово' : '✎ Витрины') + '</button>';
    } else h += '<button type="button" class="pf-btn" data-pf="view" data-l="' + esc(D.L) + '">← К моей странице</button>';
    h += '</div></section>';
    var offer = D.mine ? '<div class="pf-offer"><div><b>Проверь знания</b><span>Вопросы по статьям, которые ты уже открыл. За верные ответы и серии побед платят белли</span></div><button type="button" class="pf-btn" data-pf="quiz">Отвечать на вопросы</button></div>' : '';
    var stack = false;
    if (D.edit) h += '<div class="pf-hint">Режим редактирования: меняй порядок стрелками, включай или выключай витрины глазом, а кнопкой ½ / ⇔ делай витрину в половину экрана или на всю ширину. Выбранная раскладка видна другим участникам. Витрина «Топы» скрыта, пока нет ни одного топа.</div>';
    if (!D.mine && !D.has) h += '<div class="pf-hint">Профиль загружается или участник ещё ничего не выставил.</div>';
    var items = [];
    D.lay.order.forEach(function (k) {
      var off = D.lay.off.indexOf(k) >= 0; if (off && !D.edit) return;
      var b = bodyOf(k, D); if (b == null) return;
      if (k === 'pr' && offer) b += offer;
      var nb = D.mine && (D.desk ? NAVB[k] : (mobile() && PHK[k] ? NAVB[k] : null));
      if (nb) b += '<div class="pf-navb"><button type="button" class="pf-btn" data-pf="nav" data-k="' + nb[0] + '">' + nb[1] + '</button></div>';
      items.push({ k: k, off: off, b: b, nb: !!nb });
    });
    if (offer && !items.some(function (x) { return x.k === 'pr'; })) h += offer;
    if (D.mine && D.desk) {
      var nd = []; ['pr', 'ach', 'tops'].forEach(function (k) { var sh = D.lay.order.indexOf(k) >= 0 && D.lay.off.indexOf(k) < 0 && bodyOf(k, D) != null; if (!sh) { nd.push(k); if (k === 'pr') nd.push('quiz'); } });
      menuNeed = nd;
    }
    h += '<div class="pf-grid">' + items.map(function (it, i) {
      var wide = D.lay.wd && D.lay.wd[it.k] ? D.lay.wd[it.k] === 'f' : !!WIDE[it.k];
      var tools = D.edit ? '<span class="pf-tools"><button type="button" data-pf="up" data-k="' + it.k + '"' + (i === 0 ? ' disabled' : '') + ' aria-label="Выше">↑</button><button type="button" data-pf="down" data-k="' + it.k + '"' + (i === items.length - 1 ? ' disabled' : '') + ' aria-label="Ниже">↓</button><button type="button" data-pf="eye" data-k="' + it.k + '" aria-label="' + (it.off ? 'Включить' : 'Отключить') + '" title="' + (it.off ? 'Включить' : 'Отключить') + '">' + (it.off ? '🚫' : '👁') + '</button><button type="button" data-pf="wd" data-k="' + it.k + '" aria-label="' + (wide ? 'Сделать в половину ширины' : 'Сделать на всю ширину') + '" title="' + (wide ? 'Сделать в половину ширины' : 'Сделать на всю ширину') + '">' + (wide ? '½' : '⇔') + '</button></span>' : '';
      var sc = '<section class="pf-sc' + (wide ? ' wide' : '') + (it.off ? ' off' : '') + (it.nb ? ' pf-hasnav' : '') + '" data-k="' + it.k + '"><div class="pf-sh"><h3>' + (it.k === 'ach' && D.apicked ? 'Избранные достижения' : SH[it.k]) + '</h3>' + tools + '</div>' + it.b + '</section>';
      return sc;
    }).join('') + '</div>';
    var menuH = (D.mine && mobile()) ? '' : D.menu;
    if (menuH) {
      var md = document.createElement('div'); md.innerHTML = menuH;
      items.forEach(function (x) { if (x.nb && PHK[x.k]) { var rw = md.querySelector('[data-k="' + PHK[x.k] + '"]'); if (rw) rw.remove(); } });
      [].forEach.call(md.querySelectorAll('.ios-cab-group'), function (g) { if (!g.querySelector('.ios-cab-row')) { var pv = g.previousElementSibling; if (pv && pv.classList.contains('ios-cab-title')) pv.remove(); g.remove(); } });
      menuH = md.innerHTML;
    }
    if (menuH) h += '<div class="pf-secs"><h3 class="pf-secs-h">Разделы Каюты</h3><nav class="pf-cabmenu" aria-label="Разделы каюты">' + menuH + '</nav></div>';
    root.innerHTML = h;
    var AL = D.alb || '';
    try { var ck = 'wkProfAlb:' + (D.L || ''); if (D.mine && D.ready && AL) { if (localStorage.getItem(ck) !== AL) localStorage.setItem(ck, AL); } else if (D.mine && !AL) AL = localStorage.getItem(ck) || ''; } catch (e) {}
    root.setAttribute('data-alb', AL || 'captain'); root.setAttribute('data-pend', D.pend ? '1' : '');
    try { navSync(); } catch (e) {}
    try { if (window.__wkCosApply) window.__wkCosApply(root); } catch (e) {}
  }

  function mount() {
    var ov = document.getElementById('wkCabOverview'); if (!ov) return null;
    var r = document.getElementById('wkProf');
    if (!r) { r = document.createElement('div'); r.id = 'wkProf'; ov.insertBefore(r, ov.firstChild); sig = ''; }
    else if (r.parentNode !== ov || ov.firstChild !== r) ov.insertBefore(r, ov.firstChild);
    return r;
  }
  var hidTicks = 0;
  function tick(force) {
    var r = mount(); if (!r) return;
    /* пока профиль не на экране, пересчёт (десятки мс) идёт раз в 25 ходов — только чтобы прогресс уходил в облако */
    if (!force && !r.getClientRects().length && (++hidTicks % 25)) return;
    var ae = document.activeElement; if (!force && ae && r.contains(ae) && /^(INPUT|SELECT)$/.test(ae.tagName)) return;
    var D = collect(), s = JSON.stringify(D);
    if (!force && s === sig && r.firstChild) return;
    sig = s; render(r, D);
    mirror(D);
  }
  /* зеркалим прогресс и последние достижения в облако, чтобы их видели другие */
  function mirror(D) {
    var a = A(); if (!a || !D.mine || !D.ready) return;
    var d = a.deck(D.L) || {}, p = d.prof || {}, nx = { pr: D.pr, ach: D.ach, am: D.am };
    var lt = D.lay && D.lay.lt || 0, push = lt && lt > (+p.lt || 0);
    if (push) { nx.order = D.lay.order; nx.off = D.lay.off; nx.tx = D.lay.tx || []; nx.ap = D.lay.ap || []; nx.wd = D.lay.wd || {}; nx.fb = D.lay.fb || ''; nx.lt = lt; }
    if (!push && JSON.stringify([p.pr, p.ach, p.am]) === JSON.stringify([nx.pr, nx.ach, nx.am])) return;
    a.setProf(Object.assign({}, p, nx));
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('#wkProf [data-pf]'); if (!b || b.tagName === 'SELECT') return;
    var k = b.getAttribute('data-pf'), a = A();
    if (k === 'yard') { try { window.__wkShip && window.__wkShip.open(); } catch (x) {} return; }
    if (k === 'salute' || k === 'shgift' || k === 'shvisit') { try { var shw = window.__wkShip, lgn = b.getAttribute('data-l'); if (k === 'salute') shw.salute(lgn, b); else shw.visit(lgn, k === 'shgift'); } catch (x) {} return; }
    if (k === 'view') { viewing = b.getAttribute('data-l') || ''; if (viewing === me()) viewing = ''; edit = false; if (viewing && !topsAsked) { topsAsked = true; try { window.__wkTopsLoad && window.__wkTopsLoad().then(function () { tick(true); }); } catch (x) {} } return tick(true); }
    if (k === 'apset') {
      var Da = collect(), la = Da.lay, id = b.getAttribute('data-id'), ia = la.ap.indexOf(id);
      if (ia >= 0) la.ap.splice(ia, 1); else if (la.ap.length < 6) la.ap.push(id); else { try { e.preventDefault(); } catch (x) {} return; }
      saveLayout(la); return tick(true);
    }
    if (k === 'apick') { apOpen = !apOpen; return tick(true); }
    if (k === 'topmore') { var tc = b.getAttribute('data-c'); topOpen[tc] = !topOpen[tc]; return tick(true); }
    if (k === 'showedit') { try { window.__wkShowEdit && window.__wkShowEdit(); } catch (x) {} return; }
    if (k === 'apreset') { var Dr = collect(), lr = Dr.lay; lr.ap = []; saveLayout(lr); return tick(true); }
    if (k === 'nav') { var nk = b.getAttribute('data-k'); if (mobile() && PHK[nk]) { try { window.__wkCabOpen(PHK[nk]); } catch (e) {} return; } var ne = navEl(nk); if (ne) ne.click(); return; }
    if (k === 'gear') { var g = $('.wiki-theme-gear'); if (g) g.click(); return; }
    if (k === 'fav') { if (mobile()) return window.__wkCabOpen('favorites'); var f = document.getElementById('cabinTabFavorites'); if (f) f.click(); return; }
    if (k === 'quiz') { if (mobile()) return window.__wkCabOpen('quiz'); var q = $('[data-wk-cabin-tab="quiz"]'); if (q) q.click(); return; }
    if (k === 'edit') { edit = !edit; return tick(true); }
    if (k === 'help') { if (window.__wkCabOpen) window.__wkCabOpen('help'); return; }
    if (k === 'tcat') { var Dt = collect(), lt = Dt.lay, ck = b.getAttribute('data-c'), ix = lt.tx.indexOf(ck); if (ix >= 0) lt.tx.splice(ix, 1); else lt.tx.push(ck); saveLayout(lt); return tick(true); }
    if (k === 'daily-calendar') { if(a&&a.dailyCalendar)a.dailyCalendar(); return; }
    if (k === 'claim') { if (a) a.claim(); return setTimeout(function () { tick(true); }, 60); }
    if (k === 'save') {
      var ch = $('#wkProf [data-pf-in="chapter"]'), ep = $('#wkProf [data-pf-in="episode"]');
      try { window.__wikiSetSpoilerProgress({ chapter: Math.max(0, parseInt(ch && ch.value, 10) || 0), episode: Math.max(0, parseInt(ep && ep.value, 10) || 0) }); } catch (x) {}
      return setTimeout(function () { tick(true); }, 120);
    }
    if (k === 'up' || k === 'down' || k === 'eye' || k === 'wd') {
      var D = collect(), lay = D.lay, key = b.getAttribute('data-k');
      if (k === 'wd') { lay.wd = lay.wd || {}; var cw = lay.wd[key] ? lay.wd[key] === 'f' : !!WIDE[key]; lay.wd[key] = cw ? 'h' : 'f'; }
      else if (k === 'eye') { var i0 = lay.off.indexOf(key); if (i0 >= 0) lay.off.splice(i0, 1); else lay.off.push(key); }
      else {
        var vis = lay.order.filter(function (x) { return bodyOf(x, D) != null; }), pos = vis.indexOf(key), nb = vis[pos + (k === 'up' ? -1 : 1)];
        if (nb) { var i1 = lay.order.indexOf(key), i2 = lay.order.indexOf(nb); lay.order[i1] = nb; lay.order[i2] = key; }
      }
      saveLayout(lay); return tick(true);
    }
  });
  document.addEventListener('click', function (e) {
    var r = e.target.closest && e.target.closest('#wkProf .ios-cab-row'); if (!r) return;
    var k = r.getAttribute('data-k');
    if (k === '__install') { if (window.__opPwa) window.__opPwa.install(); return; }
    if (window.__wkCabOpen) window.__wkCabOpen(k);
  });
  document.addEventListener('change', function (e) {
    var s = e.target.closest && e.target.closest('#wkProf select[data-pf="ttl"]'); if (!s) return;
    var a = A(); if (a) a.setTitle(s.value); setTimeout(function () { tick(true); }, 60);
  });
  document.addEventListener('change', function (e) {
    var s = e.target.closest && e.target.closest('#wkProf select[data-pf="fbsel"]'); if (!s) return;
    var D = collect(), lay = D.lay; lay.fb = String(s.value || ''); saveLayout(lay); tick(true);
  });
  setInterval(function () { tick(false); }, 1200);
  setTimeout(function () { tick(true); }, 800);
})();
