/* wk-static-js v1114: wiki-character-article-plus */

(function () {
  'use strict'; var wkCanEdit = __wkU.canEdit; var esc = __wkU.esc; var validUrl = __wkU.validUrl;
  var MAP_KEY = 'onePieceWikiRelationsMapV1';
  var COLORS = { arc: '#60a5fa', fruit: '#f472b6', reward: '#fbbf24', character: '#a78bfa', useful: '#34d399', crew: '#f87171' };
  var ICONS = { arc: '📖', fruit: '🍎', reward: '💰', character: '👤', useful: '💡', crew: '🏴‍☠️' };
  var KINDS = {
    character: { article: 'characterArticle', content: 'characterArticleContent', list: 'characters', open: 'openCharacterArticle', ch: 'chapter', ep: 'episode', img: 'person_link', px: 'person_image_position_x', py: 'person_image_position' },
    fruit: { article: 'fruitArticle', content: 'fruitArticleContent', list: 'fruits', open: 'openFruitArticle', ch: 'appearance', ep: 'episode', img: 'image', px: 'image_position_x', py: 'image_position' },
    useful: { article: 'usefulArticle', content: 'usefulArticleContent', list: 'usefulArticles', open: 'openUsefulArticle', ch: 'appearance_chapter', ep: 'appearance_episode', img: 'image', px: 'image_position_x', py: 'image_position' },
    story: { article: 'storyArticle', content: 'storyArticleContent', list: 'storyArcs', open: 'openStoryArticle', ch: '', ep: '', img: 'image', px: 'image_position_x', py: 'image_position' }
  };

  function list(name) {
    var v;
    try {
      if (name === 'characters') v = typeof characters !== 'undefined' ? characters : null;
      else if (name === 'storyArcs') v = typeof storyArcs !== 'undefined' ? storyArcs : null;
      else if (name === 'fruits') v = typeof fruits !== 'undefined' ? fruits : null;
      else if (name === 'rewards') v = typeof rewards !== 'undefined' ? rewards : null;
      else if (name === 'usefulArticles') v = typeof usefulArticles !== 'undefined' ? usefulArticles : null;
    } catch (e) { v = null; }
    return Array.isArray(v) ? v : [];
  }
  function hidden(rec, type) { try { return window.__wikiIsSpoilerActive ? window.__wikiIsSpoilerActive(rec, type) : false; } catch (e) { return false; } }
  
  
  function num(v) { var n = parseInt(String(v || '').split('(')[0].replace(/\D+/g, ''), 10); return isFinite(n) && n > 0 ? n : 0; }
  function short(s, n) { s = String(s || ''); return s.length > n ? s.slice(0, n - 1).trim() + '…' : s; }
  function plural(n, a, b, c) { return window.ruPlural ? window.ruPlural(n, a, b, c) : c; }
  function segs(v) { try { return typeof parseStoryRangeSegments === 'function' ? parseStoryRangeSegments(v) : []; } catch (e) { return []; } }
  function progress(kind) { try { return typeof storyOngoingProgressValue === 'function' ? storyOngoingProgressValue(kind) : 0; } catch (e) { return 0; } }
  function mapEnabled() { try { return localStorage.getItem(MAP_KEY) !== 'off'; } catch (e) { return true; } }
  function setMapEnabled(on) { try { localStorage.setItem(MAP_KEY, on ? 'on' : 'off'); } catch (e) {} }
  function byId(listName, id) { return list(listName).find(function (x) { return String(x.id) === String(id); }) || null; }
  function charPos(ch) { return (ch.person_image_position_x || 50) + '% ' + (ch.person_image_position || 50) + '%'; }
  function sagaColor(saga) {
    try {
      var el = document.querySelector('#storyList [data-story-saga="' + String(saga).replace(/"/g, '\\"') + '"]');
      var v = el && getComputedStyle(el).getPropertyValue('--story-accent').trim();
      if (v) return v.replace('!important', '').trim();
    } catch (e) {}
    return COLORS.arc;
  }

  var currentIds = {};
  function currentRecord(type) {
    var k = KINDS[type], all = list(k.list);
    var h1 = document.querySelector('#' + k.content + ' h1');
    var title = h1 ? h1.textContent.replace(/\s+/g, ' ').trim() : '';
    if (type === 'story') title = title.replace(/^(?:Арка|Фильм|Обложка):\s*/, '');
    var rec = currentIds[type] && all.find(function (c) { return String(c.id) === currentIds[type]; });
    if (!title) return null;
    if (rec && String(rec.name).replace(/\s+/g, ' ').trim() === title) return hidden(rec, type) ? null : rec;
    rec = all.find(function (c) { return String(c.name).replace(/\s+/g, ' ').trim() === title; }) || null;
    return rec && !hidden(rec, type) ? rec : null;
    return all.find(function (c) { return String(c.name).replace(/\s+/g, ' ').trim() === title; }) || null;
  }

  /* ---------- данные ---------- */
  // Важность связи: плоды, команда, корабли и награда — всегда; затем соратники по команде и общим аркам,
  // капитаны и самые разыскиваемые участники команды, важные места и организации. Арок — не больше трёх.
  function wkSharedArcs(a, b) { return list('storyArcs').filter(function (x) { var c = x.characters || []; return c.indexOf(a) >= 0 && c.indexOf(b) >= 0; }).length; }
  function wkBounty(id) { try { return window.__wkCurrentBounty ? (window.__wkCurrentBounty(id) || 0) : 0; } catch (e) { return 0; } }
  function wkRoleIn(rec, id) { var m = String(rec && rec.crew || '').split(/\n+/).filter(function (l) { return l.trim().indexOf(id) === 0; })[0]; return m ? m.replace(/^\S+\s*[—–\-:|]?\s*/, '') : ''; }
  function wkScore(n, rec, type, hub, arcRank) {
    var wkExp = wkIds(hub && hub.connect).concat(wkIds(rec && rec.connect)).indexOf(String(n.id)) >= 0;
    if (n.type === 'fruit') return 100;
    if (n.crewOf || n.type === 'crew') return 96;
    if (n.type === 'reward') return 80;
    if (n.type === 'arc') return arcRank[n.id] != null ? 74 - arcRank[n.id] : (wkExp ? 76 : 20);
    if (n.type === 'useful') {
      var u = byId('usefulArticles', n.id), t = String(u && u.type || '');
      if (hub && (n.id === hub.ship_article_id || n.id === hub.ship2_article_id)) return 88;
      var ub = /Команды/.test(t) ? 62 : /Организации/.test(t) ? 56 : /Корабли/.test(t) ? 50 : /География/.test(t) ? 44 : /Расы/.test(t) ? 34 : 30;
      return ub + (wkExp ? 20 : 0);
    }
    if (n.type === 'character') {
      var c = byId('characters', n.id), sc = 48 + (wkExp ? 25 : 0);
      if (c && hub) {
        if (c.team_article_id && c.team_article_id === hub.team_article_id) sc += 22;
        if ((c.connect || []).indexOf(hub.id) >= 0 && (hub.connect || []).indexOf(c.id) >= 0) sc += 10;
        sc += Math.min(15, wkSharedArcs(c.id, hub.id) * 3);
      } else if (type === 'useful' && rec) {
        var role = wkRoleIn(rec, n.id);
        if (/капитан|основатель|адмирал|председатель|главнокомандующ|командир|босс|король/i.test(role) && !/^бывш/i.test(role)) sc += 22;
        if (/^бывш/i.test(role)) sc -= 12;
        var b = wkBounty(n.id); if (b > 0) sc += Math.max(0, Math.min(20, (Math.log10(b) - 6) * 5));
      }
      return sc;
    }
    return 20;
  }
  function wkPrioritize(nodes, rec, type, hub) {
    var narrowView = (window.innerWidth || 1000) < 640, cap = narrowView ? 8 : 12;
    var arcs = nodes.filter(function (n) { return n.type === 'arc'; }), arcRank = {};
    // Из арок оставляем первую и две последние по сюжету.
    var all = list('storyArcs'); arcs.sort(function (a, b) { return all.findIndex(function (x) { return x.id === a.id; }) - all.findIndex(function (x) { return x.id === b.id; }); });
    if (arcs.length) { arcRank[arcs[0].id] = 0; if (arcs.length > 1) arcRank[arcs[arcs.length - 1].id] = 1; if (arcs.length > 2) arcRank[arcs[arcs.length - 2].id] = 2; }
    var scored = nodes.map(function (n, i) { return { n: n, s: wkScore(n, rec, type, hub, arcRank), i: i }; });
    scored.sort(function (a, b) { return b.s - a.s || a.i - b.i; });
    var keep = scored.slice(0, cap).map(function (x) { return x.n; });
    return nodes.filter(function (n) { return keep.indexOf(n) >= 0; });
  }
  function wkIds(v) { if (!v) return []; if (!Array.isArray(v)) v = String(v).split(/[,;\n]+/); return v.map(function (x) { return String(x).trim(); }).filter(Boolean); }
  function wkHideSet(rec) { var o = {}; wkIds(rec && rec.map_hide).forEach(function (x) { o[x] = 1; }); return o; }
  function arcsWith(id) { return list('storyArcs').filter(function (a) { return !hidden(a, 'story') && (a.characters || []).indexOf(id) >= 0; }); }
  function arcsWithAny(ids) { return list('storyArcs').filter(function (a) { return !hidden(a, 'story') && (a.characters || []).some(function (x) { return ids.indexOf(x) >= 0; }); }); }
  function maxOf(kind) {
    var field = kind === 'chapter' ? 'chapters' : 'episodes', m = 0;
    list('storyArcs').forEach(function (a) { segs(a[field]).forEach(function (r) { if (r.end > m) m = r.end; }); });
    list('characters').forEach(function (c) { var v = num(kind === 'chapter' ? c.chapter : c.episode); if (v > m) m = v; });
    return Math.max(m, progress(kind));
  }
  /* Персонажи и прочие статьи, связанные с записью (в обе стороны). */
  function linked(rec, type) {
    var out = [], seen = {};
    function push(t, r, note) { if (!r) return; var key = t + ':' + r.id; if (seen[key] || (t === type && r.id === rec.id) || hidden(r, t === 'arc' ? 'story' : t)) return; seen[key] = 1; out.push({ type: t, rec: r, note: note || '' }); }
    function resolve(id, note) {
      var c = byId('characters', id); if (c) return push('character', c, note);
      var f = byId('fruits', id); if (f) return push('fruit', f, note);
      var u = byId('usefulArticles', id); if (u) return push('useful', u, note);
      var a = byId('storyArcs', id); if (a) return push('arc', a, note);
    }
    if (type === 'fruit' && rec.owner) resolve(rec.owner, 'владелец');
    (rec.connect || []).forEach(function (id) { resolve(id); });
    list('usefulArticles').forEach(function (u) { if ((u.connect || []).indexOf(rec.id) >= 0) push('useful', u); });
    if (type !== 'fruit') list('fruits').forEach(function (f) { if ((f.connect || []).indexOf(rec.id) >= 0) push('fruit', f); });
    return out;
  }

  /* ---------- «Первое появление» ---------- */
  function appearanceHTML(rec, type) {
    var k = KINDS[type];
    if (!k.ch) return '';
    var rows = [['chapter', '📖 Манга', 'Глава', '#efc66b', k.ch], ['episode', '📺 Аниме', 'Эпизод', '#60d9ff', k.ep]];
    var html = '';
    rows.forEach(function (r) {
      var at = num(rec[r[4]]);
      if (!at) return;
      var total = maxOf(r[0]) || at;
      var pct = Math.max(0, Math.min(100, at / total * 100));
      var read = progress(r[0]);
      var readPct = Math.max(0, Math.min(100, read / total * 100));
      var note = '<b>' + r[2] + ' ' + at + '</b> из ' + total + ' · ' + (pct < 1 ? '<1' : Math.round(pct)) + '% пути';
      if (read) note += read >= at ? ' · ✓ вы уже здесь были' : ' · впереди через ' + (at - read) + ' ' + (r[0] === 'chapter' ? plural(at - read, 'главу', 'главы', 'глав') : plural(at - read, 'эпизод', 'эпизода', 'эпизодов'));
      html += '<div class="wk-appear-row" style="--wk-track:var(--wk-ap-' + r[0] + ',' + r[3] + ')"><span class="wk-appear-label">' + r[1] + '</span>' +
        '<div class="wk-appear-bar" title="' + esc(r[2] + ' ' + at + ' из ' + total) + '">' + (read ? '<span class="wk-appear-read" style="width:' + readPct.toFixed(2) + '%"></span>' : '') +
        '<span class="wk-appear-pin" style="left:' + pct.toFixed(2) + '%"></span></div><span class="wk-appear-note">' + note + '</span></div>';
    });
    return html ? '<div class="wk-appear" data-wk-plus="appear"><h2>Первое появление на шкале истории</h2>' + html + '</div>' : '';
  }

  /* ---------- карточки ---------- */
  function arcCard(a) {
    var all = list('storyArcs'), url = validUrl(a.image);
    var x = Number(a.image_position_x) || 50, y = Number(a.image_position) || 50;
    var ch = 0; segs(a.chapters).forEach(function (r) { ch += r.end - r.start + 1; });
    var ep = 0; segs(a.episodes).forEach(function (r) { ep += r.end - r.start + 1; });
    var meta = [a.saga, ch ? ch + ' гл.' : '', ep ? ep + ' эп.' : ''].filter(Boolean).join(' · ');
    return '<button type="button" class="wk-arc-card" data-wk-open="arc" data-id="' + esc(a.id) + '" style="--wk-c:' + esc(sagaColor(a.saga)) + '" title="' + esc(a.name) + '">' +
      (url ? '<img alt="" loading="lazy" decoding="async" src="' + esc(url) + '" style="object-position:' + x + '% ' + y + '%" onerror="this.remove()">' : '') +
      '<span class="wk-arc-no">№ ' + (all.indexOf(a) + 1) + '</span>' +
      '<span class="wk-arc-name">' + esc(a.name) + '</span><span class="wk-arc-meta">' + esc(meta) + '</span></button>';
  }
  /* Облик персонажа на момент арки: самое позднее фото, актуальное к этой арке.
     Кандидаты: основное фото (или второе — с главы/серии из «Прежнего облика») и фото из arc_photos для этой и более ранних арок. */
  function arcIndex(id) { var all = list('storyArcs'); for (var i = 0; i < all.length; i++) if (String(all[i].id) === String(id)) return i; return -1; }
  function arcIndexAt(t) {
    var all = list('storyArcs'); if (!t || (!t.chapter && !t.episode)) return 1e9;
    for (var i = 0; i < all.length; i++) {
      var cs = segs(all[i].chapters), es = segs(all[i].episodes);
      if (t.chapter && cs.length && cs[cs.length - 1].end >= t.chapter) return i;
      if (!t.chapter && t.episode && es.length && es[es.length - 1].end >= t.episode) return i;
    }
    return 1e9;
  }
  function lookAtArc(c, arc) {
    var ai = arc ? arcIndex(arc.id) : -1; if (ai < 0) return null;
    var R = c.__wikiRaw || c;
    var ph = []; try { ph = typeof R.arc_photos === 'string' ? JSON.parse(R.arc_photos || '[]') : (R.arc_photos || []); } catch (e) { ph = []; }
    if (!Array.isArray(ph)) ph = [];
    var p2 = String(R.person2_link || '').trim();
    if (!ph.length && !(p2 && validUrl(p2))) return null;
    /* База — «Фото первого появления»; второе фото — с главы/серии из «Прежнего облика» */
    var best = { u: R.person_link, x: R.person_image_position_x, y: R.person_image_position, z: R.person_image_zoom }, bestI = -1;
    if (p2 && validUrl(p2)) {
      var info = null; try { info = window.__wikiCharacterAltPhoto && window.__wikiCharacterAltPhoto(c); } catch (e) {}
      var ti = arcIndexAt(info && info.targets);
      if (ai >= ti) { best = { u: p2, x: R.person2_image_position_x, y: R.person2_image_position, z: R.person2_image_zoom }; bestI = ti; }
    }
    /* Фото по аркам: действует с арки, к которой привязано, или с собственного порога главы/серии */
    ph.forEach(function (p) {
      var u = String(p && p.u || '').trim(); if (!p || !validUrl(u)) return;
      var tch = num(p.ch), tep = num(p.ep);
      var i = (tch || tep) ? arcIndexAt({ chapter: tch, episode: tep }) : arcIndex(p.arc);
      if (i < 0 || i > ai || i < bestI) return;
      best = { u: u, x: p.x, y: p.y, z: p.z }; bestI = i;
    });
    var bu = String(best.u || '').trim(); if (!validUrl(bu)) return null;
    var n = function (v, d) { if (v === '' || v == null) return d; v = Number(v); return isFinite(v) ? v : d; };
    return { u: bu, x: n(best.x, 50), y: n(best.y, 50), z: Math.max(100, n(best.z, 100)) };
  }
  /* Имя, прозвище и статус на момент арки (её последняя глава/серия): те же правила, что у сайта для текущего прогресса —
     таймскип (nickname2 / nickname3 / status2), затем «Будущие прозвища / имена / статусы» с порогами глав и серий. */
  function arcMoment(arc) {
    var cs = segs(arc.chapters), es = segs(arc.episodes), P = { chapter: 0, episode: 0 };
    cs.forEach(function (r) { if (r.end > P.chapter) P.chapter = r.end; }); es.forEach(function (r) { if (r.end > P.episode) P.episode = r.end; });
    return (P.chapter || P.episode) ? P : null;
  }
  function textAtArc(c, arc) {
    var P = arcMoment(arc); if (!P) return null;
    var R = c.__wikiRaw || c;
    var filled = function (v) { return v !== undefined && v !== null && String(v).trim() !== ''; };
    var at = function (ch, ep) { ch = num(ch); ep = num(ep); return !!((ch && P.chapter >= ch) || (ep && P.episode >= ep)); };
    var fut = function (key) { var a = []; try { a = JSON.parse(String(R[key] || '') || '[]'); } catch (e) { a = []; } return (Array.isArray(a) ? a : []).filter(function (f) { return f && String(f.s || '').trim() && at(f.ch, f.ep); }); };
    var tsCh = num(R.person2_from_chapter), tsEp = num(R.person2_from_episode); if (!tsCh && !tsEp) { tsCh = 598; tsEp = 517; }
    var ts = at(tsCh, tsEp);
    var nick = R.nickname;
    if (ts) { if (filled(R.nickname3) && at(R.nickname3_from_chapter, R.nickname3_from_episode)) nick = R.nickname3; else if (filled(R.nickname2)) nick = R.nickname2; }
    var fn = fut('future_nickname'); if (fn.length) nick = String(fn[fn.length - 1].s).trim();
    var name = R.name; var fm = fut('future_name'); if (fm.length) name = String(fm[fm.length - 1].s).trim();
    var st = ts && filled(R.status2) ? R.status2 : R.status;
    var split = function (v) { return String(v || '').split(',').map(function (x) { return x.trim(); }).filter(Boolean); };
    var low = function (x) { return String(x).toLocaleLowerCase('ru'); };
    var list = split(st);
    fut('future_status').forEach(function (f) {
      var add = split(f.s), rm = split(f.rm).map(low), addL = add.map(low);
      list = list.filter(function (x) { return rm.indexOf(low(x)) < 0 && addL.indexOf(low(x)) < 0; });
      list = f.main ? add.concat(list) : list.concat(add);
    });
    return { name: String(name || '').trim(), nickname: String(nick || '').trim(), status: list.join(', ') };
  }
  function itemCard(it) {
    if (it.type === 'arc') return arcCard(it.rec);
    var r = it.rec, url, pos, meta, zoom = 0, nameAt = '';
    if (it.type === 'character') {
      url = validUrl(r.person_link); pos = charPos(r); meta = [r.nickname, r.status].filter(Boolean)[0] || '';
      if (it.arc) {
        var lk = lookAtArc(r, it.arc); if (lk) { url = lk.u; pos = lk.x + '% ' + lk.y + '%'; zoom = lk.z > 100 ? lk.z : 0; }
        var tx = textAtArc(r, it.arc); if (tx) { meta = [tx.nickname, tx.status].filter(Boolean)[0] || ''; if (tx.name) nameAt = tx.name; }
      }
    }
    else { url = validUrl(r.image); pos = (Number(r.image_position_x) || 50) + '% ' + (Number(r.image_position) || 50) + '%'; meta = r.type || ''; }
    var label = it.note || { character: 'персонаж', fruit: 'плод', useful: 'статья' }[it.type];
    return '<button type="button" class="wk-arc-card wk-item-card" data-wk-open="' + it.type + '" data-id="' + esc(r.id) + '" style="--wk-c:' + COLORS[it.type] + '" title="' + esc(nameAt || r.name) + '">' +
      (url ? '<img alt="" loading="lazy" decoding="async" src="' + esc(url) + '" style="object-position:' + pos + (zoom ? ';transform:scale(' + (zoom / 100) + ');transform-origin:' + pos : '') + '" onerror="this.remove()">' : '<span class="wk-card-icon">' + ICONS[it.type] + '</span>') +
      '<span class="wk-arc-no">' + ICONS[it.type] + ' ' + esc(label) + '</span>' +
      '<span class="wk-arc-name">' + esc(nameAt || r.name) + '</span><span class="wk-arc-meta">' + esc(short(meta, 40)) + '</span></button>';
  }
  function altLookHTML(rec) {
    var info = null; try { info = window.__wikiCharacterAltPhoto && window.__wikiCharacterAltPhoto(rec); } catch (e) {}
    if (!info || !info.active || !validUrl(info.first.url)) return '';
    var t = info.targets, f = info.first;
    var when = [t.chapter ? 'гл. ' + t.chapter : '', t.episode ? 'эп. ' + t.episode : ''].filter(Boolean).join(' / ');
    return '<div class="article-section wk-alt-look" data-wk-plus="alt"><h2>Прежний облик</h2>' +
      '<div class="wk-alt-row"><button type="button" class="wk-alt-card" data-wk-img="' + esc(f.url) + '" title="Открыть фото">' +
      '<img alt="" loading="lazy" decoding="async" src="' + esc(f.url) + '" style="object-position:' + (Number(f.x) || 50) + '% ' + (Number(f.y) || 50) + '%;transform:scale(' + ((Number(f.zoom) || 100) / 100) + ');transform-origin:' + (Number(f.x) || 50) + '% ' + (Number(f.y) || 50) + '%" onerror="this.remove()"></button>' +
      '<div class="wk-alt-text"><b>Так ' + esc(rec.name) + ' выглядит до ' + esc(when) + '.</b><span>С этого момента основным стало новое фото. Нажми на карточку, чтобы открыть старое целиком.</span></div></div></div>';
  }
  function stripHTML(key, title, cards) {
    if (!cards.length) return '';
    return '<div class="article-section wk-char-arcs" data-wk-plus="' + key + '"><h2>' + esc(title) + '<span class="wk-count">' + cards.length + '</span></h2><div class="wk-arc-strip">' + cards.join('') + '</div></div>';
  }
  function stripsHTML(rec, type) {
    if (type === 'character') return altLookHTML(rec) + stripHTML('arcs', 'Арки с участием', arcsWith(rec.id).map(arcCard));
    if (type === 'story') {
      var cast = storyCast(rec).map(function (c) { return { type: 'character', rec: c, note: 'персонаж', arc: rec }; });
      var extra = linked(rec, 'story').filter(function (i) { return !(i.type === 'character' && cast.some(function (c) { return c.rec.id === i.rec.id; })); });
      extra.forEach(function (i) { if (i.type === 'character') i.arc = rec; });
      return stripHTML('links', 'Участники и связи', cast.concat(extra).map(itemCard));
    }
    var items = linked(rec, type);
    var people = items.filter(function (i) { return i.type !== 'arc'; });

    var arcs = items.filter(function (i) { return i.type === 'arc'; }).map(function (i) { return i.rec; });
    if (type === 'fruit') {
      var named = list('storyArcs').filter(function (a) { return !hidden(a, 'story') && (a.name === rec.arc || a.name === rec.arc_anime); });
      var owner = rec.owner ? arcsWith(rec.owner) : [];
      arcs = arcs.concat(named, owner);
    } else {
      arcs = arcs.concat(arcsWithAny(people.filter(function (i) { return i.type === 'character'; }).map(function (i) { return i.rec.id; })));
    }
    var seen = {}; arcs = arcs.filter(function (a) { if (seen[a.id]) return false; seen[a.id] = 1; return true; });
    var all = list('storyArcs'); arcs.sort(function (a, b) { return all.indexOf(a) - all.indexOf(b); });
    return stripHTML('links', type === 'fruit' ? 'Владелец, связи и арки' : 'Связано со статьёй', people.map(itemCard).concat(arcs.map(arcCard)));
  }

  /* ---------- граф арки ---------- */
  function storyCast(rec) {
    var out = [], seen = {};
    (rec.characters || []).forEach(function (id) { var c = byId('characters', id); if (c && !seen[c.id] && !hidden(c, 'character')) { seen[c.id] = 1; out.push(c); } });
    return out;
  }
  function storyGraph(rec) {
    var all = list('storyArcs'), i0 = all.indexOf(rec);
    var inner = [], seen = {}; seen['arc:' + rec.id] = 1;
    function add(n) { var k = n.type + ':' + n.id; if (seen[k]) return null; seen[k] = n; inner.push(n); return n; }
    var cast = storyCast(rec);
    var narrowView = (window.innerWidth || 1000) < 640;
    var castCap = narrowView ? 5 : 8;
    cast.slice(0, castCap).forEach(function (c) { add(node('character', c, c.nickname || 'участник')); });
    linked(rec, 'story').forEach(function (it) { if (it.type === 'arc') add({ type: 'arc', id: it.rec.id, name: it.rec.name, sub: 'связана', img: validUrl(it.rec.image) }); else add(node(it.type, it.rec, it.note || (it.type === 'character' ? 'связан' : it.rec.type))); });
    var near = [[all[i0 - 1], 'предыдущая'], [all[i0 + 1], 'следующая']];
    near.forEach(function (p) { var a = p[0]; if (a && !hidden(a, 'story')) add({ type: 'arc', id: a.id, name: a.name, sub: p[1], img: validUrl(a.image) }); });
    // Плоды участников.
    cast.slice(0, castCap).forEach(function (c) {
      list('fruits').forEach(function (f) { if (!hidden(f, 'fruit') && f.owner === c.id && inner.length < (narrowView ? 8 : 12)) add(node('fruit', f, f.type)); });
    });
    // Внешнее кольцо: другие арки с теми же персонажами.
    var ids = cast.slice(0, castCap).map(function (c) { return c.id; });
    var outer = all.filter(function (a) { return a !== rec && !seen['arc:' + a.id] && !hidden(a, 'story'); }).map(function (a) {
      var shared = (a.characters || []).filter(function (id) { return ids.indexOf(id) >= 0; });
      if (!shared.length) return null;
      return { type: 'arc', id: a.id, name: a.name, img: validUrl(a.image), links: shared.map(function (id) { return 'character:' + id; }), score: shared.length, sub: shared.length + ' ' + plural(shared.length, 'общий персонаж', 'общих персонажа', 'общих персонажей') };
    }).filter(Boolean).sort(function (a, b) { return b.score - a.score || all.indexOf(a) - all.indexOf(b); }).slice(0, narrowView ? 4 : 7);
    var wkHid = wkHideSet(rec);
    inner = inner.filter(function (n) { return !wkHid[n.id]; }); outer = outer.filter(function (n) { return !wkHid[n.id]; });
    return { inner: inner, outer: outer, extraArcs: 0, center: { type: 'arc', id: rec.id, name: rec.name, sub: '', img: validUrl(rec.image) }, extraCast: Math.max(0, cast.length - castCap) };
  }

  /* ---------- граф ---------- */
  function node(type, r, sub, extra) {
    var n = { type: type, id: r.id, name: r.name, sub: sub };
    if (type === 'character') { n.img = validUrl(r.person_link); n.pos = charPos(r); }
    else n.img = validUrl(r.image);
    if (extra) Object.keys(extra).forEach(function (k) { n[k] = extra[k]; });
    return n;
  }
  function graphData(rec, type) {
    if (type === 'story') return storyGraph(rec);
    var chars = list('characters');
    var nodes = [], seen = {};
    function add(n) { var k = n.type + ':' + n.id; if (seen[k]) return seen[k]; if (n.type === type && n.id === rec.id) return null; seen[k] = n; nodes.push(n); return n; }
    var hubId = type === 'character' ? rec.id : (type === 'fruit' ? rec.owner : '');
    var hub = hubId ? byId('characters', hubId) : null;
    if (hub && hidden(hub, 'character')) hub = null;
    var arcCap = (window.innerWidth || 1000) < 640 ? (type === 'character' ? 5 : 4) : (type === 'character' ? 9 : 6);
    var arcs = [];
    if (hub) arcs = arcsWith(hub.id);
    else if (type === 'useful') arcs = arcsWithAny(linked(rec, type).filter(function (i) { return i.type === 'character'; }).map(function (i) { return i.rec.id; }));
    var extraArcs = Math.max(0, arcs.length - arcCap);

    if (type !== 'character') linked(rec, type).forEach(function (it) {
      if (it.type === 'arc') return;
      add(node(it.type, it.rec, it.note || (it.type === 'character' ? ((type === 'useful' && wkRoleIn(rec, it.rec.id)) || 'связан') : it.rec.type)));
    });
    arcs.slice(0, arcCap).forEach(function (a) { add({ type: 'arc', id: a.id, name: a.name, sub: a.saga, img: validUrl(a.image) }); });
    var crewNode = null, crew = '';
    if (hub) {
      list('fruits').forEach(function (f) {
        if (hidden(f, 'fruit')) return;
        if (f.owner === hub.id || f.id === hub.fruit_article_id || f.id === hub.fruit2_article_id) add(node('fruit', f, f.type));
      });
      var rw = list('rewards').filter(function (r) { return r.character_id === hub.id && !hidden(r, 'reward'); }).sort(function (a, b) { return (Number(b.reward) || 0) - (Number(a.reward) || 0); })[0];
      if (rw) add({ type: 'reward', id: rw.id, name: (Number(rw.reward) || 0).toLocaleString('ru-RU') + ' ฿', sub: 'награда', img: validUrl(rw.reward_image), noOpen: true });
      crew = String(hub.flag || '').trim();
      var wkTeam = hub.team_article_id ? byId('usefulArticles', hub.team_article_id) : null;
      if (wkTeam && !hidden(wkTeam, 'useful')) crewNode = add(node('useful', wkTeam, 'команда', { crewOf: true }));
      else if (crew && crew !== 'Нет') crewNode = add({ type: 'crew', id: crew, name: crew, sub: 'команда', img: validUrl(hub.flag_link), noOpen: true });
      if (type === 'character') {
        (hub.connect || []).forEach(function (id) {
          var ch = byId('characters', id);
          if (ch && !hidden(ch, 'character')) add(node('character', ch, (window.__wkRelLabel && window.__wkRelLabel(rec, ch.id)) || 'связан'));
          var u = byId('usefulArticles', id);
          if (u && !hidden(u, 'useful')) add(node('useful', u, u.type));
          var fr = byId('fruits', id);
          if (fr && !hidden(fr, 'fruit')) add(node('fruit', fr, fr.type));
          var ar = byId('storyArcs', id);
          if (ar && !hidden(ar, 'story')) add({ type: 'arc', id: ar.id, name: ar.name, sub: ar.saga, img: validUrl(ar.image) });
        });
        list('usefulArticles').forEach(function (u) { if (!hidden(u, 'useful') && (u.connect || []).indexOf(hub.id) >= 0) add(node('useful', u, u.type)); });
      }
    }
    var wkHid = wkHideSet(rec);
    nodes = nodes.filter(function (n) { return !wkHid[n.id]; });
    if (crewNode && wkHid[crewNode.id]) crewNode = null;
    var wkAll = nodes.slice();
    var inner = wkPrioritize(nodes, rec, type, hub);
    var wkExtra = wkAll.length - inner.length;
    var innerChars = inner.filter(function (n) { return n.type === 'character'; }).map(function (n) { return n.id; });
    if (hub) innerChars.push(hub.id);

    // Внешнее кольцо: соратники по общим аркам и команде.
    var arcIds = arcs.slice(0, arcCap).map(function (a) { return a.id; });
    var scores = {};
    list('storyArcs').forEach(function (a) {
      if (arcIds.indexOf(a.id) < 0) return;
      (a.characters || []).forEach(function (id) { if (innerChars.indexOf(id) < 0) { scores[id] = scores[id] || { arcs: [], crew: false }; scores[id].arcs.push(a.id); } });
    });
    inner.forEach(function (n) {
      if (n.type !== 'fruit') return;
      var f = byId('fruits', n.id);
      if (f && f.owner && innerChars.indexOf(f.owner) < 0) { scores[f.owner] = scores[f.owner] || { arcs: [], crew: false }; (scores[f.owner].via = scores[f.owner].via || []).push('fruit:' + n.id); }
    });
    if (crewNode) chars.forEach(function (x) { if (innerChars.indexOf(x.id) < 0 && String(x.flag || '').trim() === crew) { scores[x.id] = scores[x.id] || { arcs: [], crew: false }; scores[x.id].crew = true; } });
    var outer = Object.keys(scores).map(function (id) {
      var ch = byId('characters', id);
      if (!ch || hidden(ch, 'character') || seen['character:' + id]) return null;
      var s = scores[id];
      return node('character', ch, '', { links: s.arcs.map(function (x) { return 'arc:' + x; }).concat(s.crew && crewNode ? [crewNode.type + ':' + crewNode.id] : []).concat(s.via || []), crew: s.crew, owner: !!(s.via && s.via.length), nArcs: s.arcs.length, score: s.arcs.length + (s.crew ? 2.5 : 0) + (s.via ? 3 * s.via.length : 0) });
    }).filter(Boolean).filter(function (o) { return !wkHid[o.id] && (o.crew || o.owner || o.nArcs >= 2); }).sort(function (a, b) { return b.score - a.score || String(a.name).localeCompare(String(b.name), 'ru'); }).slice(0, (window.innerWidth || 1000) < 640 ? 5 : 8);
    outer.forEach(function (o) { o.sub = o.owner ? 'владелец плода' : o.crew ? 'команда' : o.nArcs + ' ' + plural(o.nArcs, 'общая арка', 'общие арки', 'общих арок'); });
    var center = type === 'character' ? node('character', rec, '') : node(type, rec, '');
    return { inner: inner, outer: outer, extraArcs: extraArcs, center: center, all: wkAll.concat(outer), extraLinks: wkExtra };
  }

  function renderMap(section, rec, type) {
    var canvas = section.querySelector('.wk-rel-canvas');
    if (!canvas || section.classList.contains('is-off')) return;
    var g = graphData(rec, type);
    wkSyncEdit(section, rec, type);
    if (!g.inner.length && !g.outer.length) { canvas.innerHTML = '<div class="wk-rel-empty">Связей пока нет — добавьте связи, владельца или участие в арках в редакторе.</div>'; return; }
    var width = Math.max(320, Math.min(980, Math.round(canvas.getBoundingClientRect().width || 800)));
    var narrow = width < 620;
    var W = width, H = narrow ? Math.round(width * (g.outer.length ? 2.05 : 1.45)) : (g.outer.length ? 600 : 420);
    var cx = W / 2, cy = H / 2;
    var r1x = narrow ? W * 0.29 : Math.min(W * 0.30, 320), r1y = narrow ? H * (g.outer.length ? 0.22 : 0.3) : (g.outer.length ? 168 : 140);
    var r2x = narrow ? W * 0.39 : Math.min(W * 0.46, 480), r2y = narrow ? H * 0.43 : 262;
    var nIn = g.inner.length;
    g.inner.forEach(function (n, i) { var t = -Math.PI / 2 + (i / Math.max(1, nIn)) * Math.PI * 2; n.t = t; n.x = cx + Math.cos(t) * r1x; n.y = cy + Math.sin(t) * r1y; n.r = narrow ? 21 : 26; });
    var idx = {}; g.inner.forEach(function (n) { idx[n.type + ':' + n.id] = n; });
    g.outer.forEach(function (o) {
      var sx = 0, sy = 0;
      o.links.forEach(function (k) { var a = idx[k]; if (a) { var w = a.type === 'crew' ? 1.5 : 1; sx += Math.cos(a.t) * w; sy += Math.sin(a.t) * w; } });
      o.t = (sx || sy) ? Math.atan2(sy, sx) : Math.random() * Math.PI * 2;
    });
    var gap = (Math.PI * 2) / Math.max(g.outer.length * 1.35, 6);
    var sorted = g.outer.slice().sort(function (a, b) { return a.t - b.t; });
    for (var it = 0; it < 60; it++) {
      var moved = false;
      for (var k = 0; k < sorted.length; k++) {
        var a = sorted[k], b = sorted[(k + 1) % sorted.length];
        if (a === b) break;
        var d = b.t - a.t; if (k === sorted.length - 1) d += Math.PI * 2;
        if (d < gap) { var push = (gap - d) / 2; a.t -= push; b.t += push; moved = true; }
      }
      if (!moved) break;
    }
    g.outer.forEach(function (o) { o.x = cx + Math.cos(o.t) * r2x; o.y = cy + Math.sin(o.t) * r2y; o.r = narrow ? 17 : 21; });

    var uid = 'wkr' + Math.random().toString(36).slice(2, 8);
    var edges = [], nodesSvg = [];
    function edge(from, to, key, color, soft) {
      var mx = (from.x + to.x) / 2 + (cy - (from.y + to.y) / 2) * 0.08, my = (from.y + to.y) / 2 + ((from.x + to.x) / 2 - cx) * 0.08;
      edges.push('<path class="wk-rel-edge' + (soft ? ' is-soft' : '') + '" data-k="' + key + '" style="--wk-c:' + color + '" d="M' + from.x.toFixed(1) + ',' + from.y.toFixed(1) + ' Q' + mx.toFixed(1) + ',' + my.toFixed(1) + ' ' + to.x.toFixed(1) + ',' + to.y.toFixed(1) + '"/>');
    }
    var center = g.center; center.x = cx; center.y = cy; center.r = narrow ? 34 : 44; center.key = 'c';
    g.inner.forEach(function (n, i) { n.key = 'n' + i; edge(center, n, n.key, COLORS[n.type]); });
    g.outer.forEach(function (o, i) {
      o.key = 'o' + i;
      var keys = [o.key];
      o.links.forEach(function (k) { var a = idx[k]; if (a) { edge(o, a, o.key + ' ' + a.key, a.type === 'crew' ? COLORS.crew : (COLORS[a.type] || COLORS.character), true); keys.push(a.key); } });
      o.lit = keys;
    });
    function draw(n, cls, label, sub) {
      var color = COLORS[n.type] || '#94a3b8', clip = uid + n.key;
      var img = n.img ? '<clipPath id="' + clip + '"><circle cx="' + n.x.toFixed(1) + '" cy="' + n.y.toFixed(1) + '" r="' + (n.r - 2) + '"/></clipPath><image href="' + esc(n.img) + '" x="' + (n.x - n.r).toFixed(1) + '" y="' + (n.y - n.r).toFixed(1) + '" width="' + n.r * 2 + '" height="' + n.r * 2 + '" preserveAspectRatio="xMidYMid slice" clip-path="url(#' + clip + ')" onerror="this.remove()"/>' : '';
      var ly = n.y + n.r + 14;
      var still = n.noOpen || cls === 'is-center';
      return '<g class="wk-rel-node ' + cls + '" tabindex="' + (still ? '-1' : '0') + '" role="' + (still ? 'img' : 'button') + '" data-k="' + n.key + '" data-type="' + n.type + '" data-id="' + esc(n.id) + '" style="--wk-c:' + color + '"' + (n.noOpen ? ' data-no-open="1"' : '') + '>' +
        '<title>' + esc(n.name + (sub ? ' — ' + sub : '')) + '</title>' +
        '<circle class="wk-ring" cx="' + n.x.toFixed(1) + '" cy="' + n.y.toFixed(1) + '" r="' + n.r + '"/>' +
        '<text class="wk-emoji" x="' + n.x.toFixed(1) + '" y="' + n.y.toFixed(1) + '">' + (ICONS[n.type] || '•') + '</text>' + img +
        '<text class="wk-label" x="' + n.x.toFixed(1) + '" y="' + ly.toFixed(1) + '">' + esc(label) + (sub ? '<tspan class="wk-sub" x="' + n.x.toFixed(1) + '" dy="13">' + esc(short(sub, narrow ? 14 : 22)) + '</tspan>' : '') + '</text></g>';
    }
    var lim = narrow ? 13 : 20;
    g.inner.forEach(function (n) { nodesSvg.push(draw(n, '', short(n.name, lim), n.sub)); });
    g.outer.forEach(function (o) { nodesSvg.push(draw(o, 'is-outer', short(o.name, narrow ? 11 : 16), o.sub)); });
    nodesSvg.push(draw(center, 'is-center', short(center.name, 24), ''));

    canvas.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" role="group" aria-label="Карта связей: ' + esc(center.name) + '">' + edges.join('') + nodesSvg.join('') + '</svg>';
    var litMap = {}; g.inner.forEach(function (n) { litMap[n.key] = [n.key]; }); g.outer.forEach(function (o) { litMap[o.key] = o.lit; });
    g.outer.forEach(function (o) { o.lit.forEach(function (k) { if (litMap[k] && litMap[k].indexOf(o.key) < 0) litMap[k].push(o.key); }); });
    var svg = canvas.querySelector('svg');
    function light(key) {
      canvas.classList.add('is-hovering');
      var keys = (litMap[key] || [key]).concat(['c']);
      svg.querySelectorAll('.wk-rel-node').forEach(function (el) { el.classList.toggle('is-lit', keys.indexOf(el.getAttribute('data-k')) >= 0); });
      svg.querySelectorAll('.wk-rel-edge').forEach(function (el) { el.classList.toggle('is-lit', el.getAttribute('data-k').split(' ').indexOf(key) >= 0); });
    }
    function clear() { canvas.classList.remove('is-hovering'); svg.querySelectorAll('.is-lit').forEach(function (el) { el.classList.remove('is-lit'); }); }
    svg.querySelectorAll('.wk-rel-node:not(.is-center)').forEach(function (el) {
      var key = el.getAttribute('data-k');
      el.addEventListener('mouseenter', function () { light(key); });
      el.addEventListener('focus', function () { light(key); });
      el.addEventListener('mouseleave', clear);
      el.addEventListener('blur', clear);
      function go() {
        if (section.classList.contains('wk-map-edit')) { var tt = el.querySelector('title'); wkRemoveLink(section, rec, type, el.getAttribute('data-type'), el.getAttribute('data-id'), tt ? tt.textContent.split(' — ')[0] : ''); return; }
        if (!el.hasAttribute('data-no-open')) openNode(el.getAttribute('data-type'), el.getAttribute('data-id'));
      }
      el.addEventListener('click', go);
      el.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
    });
    var oldAll = section.querySelector('.wk-rel-all'); if (oldAll) oldAll.remove();
    var allHTML = wkAllLinksHTML(g); if (allHTML) { var body = section.querySelector('.wk-rel-body') || section; body.insertAdjacentHTML('beforeend', allHTML); }
    section.querySelectorAll('[data-wk-rm-id]').forEach(function (b) { b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); wkRemoveLink(section, rec, type, b.getAttribute('data-wk-rm-type'), b.getAttribute('data-wk-rm-id'), b.getAttribute('data-wk-rm-name')); }); });
    if (section.classList.contains('wk-map-edit')) { var ad = section.querySelector('.wk-rel-all'); if (ad) ad.open = true; }
    var legend = section.querySelector('.wk-rel-legend');
    if (legend) {
      var types = {}; g.inner.concat(g.outer).forEach(function (n) { types[n.type] = 1; });
      var names = { arc: 'арки', fruit: 'плоды', reward: 'награда', crew: 'команда', useful: 'статьи', character: 'персонажи' };
      legend.innerHTML = Object.keys(types).map(function (t) { return '<span><i style="--wk-c:' + COLORS[t] + '"></i>' + names[t] + '</span>'; }).join('') +
        (g.extraArcs ? '<span>и ещё ' + g.extraArcs + ' ' + plural(g.extraArcs, 'арка', 'арки', 'арок') + ' — в списке выше</span>' : '') +
        (g.extraCast ? '<span>и ещё ' + g.extraCast + ' ' + plural(g.extraCast, 'персонаж', 'персонажа', 'персонажей') + ' — в списке выше</span>' : '') +
        (g.extraLinks ? '<span>ещё ' + g.extraLinks + ' — в списке «Все связи» ниже</span>' : '') +
        (g.outer.length ? '<span>' + (type === 'story' ? 'пунктир — арки с теми же персонажами' : 'пунктир — общие арки, команда или владелец') + '</span>' : '');
    }
  }

  function wkAllLinksHTML(g) {
    var items = (g.all || g.inner.concat(g.outer)).filter(function (n) { return !n.noOpen; });
    if (items.length <= g.inner.length + g.outer.length && !g.extraLinks) return '';
    var NAMES = { character: 'Персонажи', arc: 'Арки', fruit: 'Плоды', useful: 'Статьи' }, groups = {};
    items.forEach(function (n) { (groups[n.type] = groups[n.type] || []).push(n); });
    var html = Object.keys(NAMES).filter(function (t) { return groups[t]; }).map(function (t) {
      return '<div class="wk-rel-all-group"><b>' + NAMES[t] + '</b><span>' + groups[t].map(function (n) {
        return '<i class="wk-rel-li"><a href="#" data-wk-open="' + (t === 'arc' ? 'story' : t) + '" data-wk-id="' + esc(n.id) + '">' + esc(n.name) + '</a>' +
          '<button type="button" class="wk-rel-x" data-wk-rm-type="' + t + '" data-wk-rm-id="' + esc(n.id) + '" data-wk-rm-name="' + esc(n.name) + '" title="Убрать связь" aria-label="Убрать связь: ' + esc(n.name) + '">✕</button></i>';
      }).join('') + '</span></div>';
    }).join('');
    return '<details class="wk-rel-all"><summary>Все связи <span>' + items.length + '</span></summary>' + html + '</details>';
  }
  function openNode(type, id) {
    try {
      if (type === 'arc' && typeof openStoryArticle === 'function') return openStoryArticle(id);
      if (type === 'fruit' && typeof openFruitArticle === 'function') return openFruitArticle(id, 'fruits');
      if (type === 'character' && typeof openCharacterArticle === 'function') return openCharacterArticle(id, 'characters');
      if (type === 'useful' && typeof openUsefulArticle === 'function') return openUsefulArticle(id, 'useful');
    } catch (e) {}
  }

  /* ---------- правка связей прямо на карте ---------- */
  var wkEditOn = false;
  
  var WK_TYPE_LABEL = { character: 'персонаж', story: 'арка', fruit: 'плод', useful: 'статья', reward: 'награда' };
  function wkRecType(t) { return t === 'arc' ? 'story' : t; }
  function wkFind(id) {
    var pairs = [['characters', 'character'], ['storyArcs', 'story'], ['fruits', 'fruit'], ['usefulArticles', 'useful'], ['rewards', 'reward']];
    for (var i = 0; i < pairs.length; i++) { var r = byId(pairs[i][0], id); if (r) return { t: pairs[i][1], r: r }; }
    return null;
  }
  function wkLabel(f) {
    if (!f) return '';
    if (f.t === 'reward') return 'Награда ' + (Number(f.r.reward) || 0).toLocaleString('ru-RU') + ' ฿';
    var extra = f.t === 'useful' && f.r.type ? String(f.r.type).split(',')[0].trim().toLowerCase() : WK_TYPE_LABEL[f.t];
    return String(f.r.name || f.r.id) + ' — ' + extra;
  }
  function wkRaw(type, id) { try { return (window.__wikiRawRecord && window.__wikiRawRecord(type, id)) || {}; } catch (e) { return {}; } }
  function wkSave(type, id, changes) { try { return !!window.__wikiQuickSave(type, id, changes); } catch (e) { console.warn(e); return false; } }
  function wkToast(t) { var n = document.createElement('div'); n.className = 'wk-qe-toast'; n.setAttribute('role', 'status'); n.textContent = t; document.body.appendChild(n); setTimeout(function () { n.remove(); }, 2600); }
  window.__wkMapRefresh = function (t, m) { wkAfterChange(t, m); };
  function wkAfterChange(type, msg) {
    var y = window.scrollY, content = document.getElementById(KINDS[type].content);
    if (content) content.removeAttribute('data-wk-plus-for');
    decorate(type);
    requestAnimationFrame(function () { if (Math.abs(window.scrollY - y) > 2) window.scrollTo(0, y); });
    if (msg) wkToast(msg);
  }
  function wkRemoveLink(section, rec, type, nType, nId, name) {
    var self = String(rec.id), rt = wkRecType(nType), ok = true;
    nId = String(nId);
    var mine = wkIds(wkRaw(type, self).connect);
    // Обычная связь удаляется из обеих статей.
    if (mine.indexOf(nId) >= 0) ok = wkSave(type, self, { connect: mine.filter(function (x) { return x !== nId; }) }) && ok;
    if (KINDS[rt]) { var oc = wkIds(wkRaw(rt, nId).connect); if (oc.indexOf(self) >= 0) ok = wkSave(rt, nId, { connect: oc.filter(function (x) { return x !== self; }) }) && ok; }
    // Связь, которая возникает сама (арка, плод, команда, награда, общие арки), — скрываем с карты.
    var fresh = byId(KINDS[type].list, self) || rec, g = graphData(fresh, type);
    var still = (g.all || g.inner.concat(g.outer)).some(function (n) { return String(n.id) === nId; });
    if (still) { var h = wkIds(wkRaw(type, self).map_hide); if (h.indexOf(nId) < 0) h.push(nId); ok = wkSave(type, self, { map_hide: h }) && ok; }
    wkAfterChange(type, ok ? (still ? 'Связь с «' + name + '» скрыта на карте' : 'Связь с «' + name + '» удалена') : 'Не удалось сохранить изменения');
  }
  function wkAddLink(rec, type, tId) {
    var self = String(rec.id), raw = wkRaw(type, self), h = wkIds(raw.map_hide), ok, msg;
    if (tId === self) return 'Нельзя связать статью саму с собой.';
    if (h.indexOf(tId) >= 0) { ok = wkSave(type, self, { map_hide: h.filter(function (x) { return x !== tId; }) }); msg = 'Связь снова показана на карте'; }
    else {
      var c = wkIds(raw.connect);
      if (c.indexOf(tId) >= 0) return 'Эта связь уже есть.';
      c.push(tId); ok = wkSave(type, self, { connect: c }); msg = 'Связь добавлена';
    }
    wkAfterChange(type, ok ? msg : 'Не удалось сохранить изменения');
    return '';
  }
  function wkSyncEdit(section, rec, type) {
    var old = section.querySelector('[data-wk-rel-edit]');
    if (!section.classList.contains('wk-map-edit') || !wkCanEdit()) { if (old) old.remove(); return; }
    var self = String(rec.id), raw = wkRaw(type, self), hid = wkIds(raw.map_hide), byLabel = {}, opts = [];
    [['characters', 'character'], ['storyArcs', 'story'], ['fruits', 'fruit'], ['usefulArticles', 'useful']].forEach(function (p) {
      list(p[0]).forEach(function (r) {
        if (String(r.id) === self || hidden(r, p[1])) return;
        var lb = wkLabel({ t: p[1], r: r }); if (byLabel[lb]) lb += ' (' + r.id + ')';
        byLabel[lb] = String(r.id); opts.push(lb);
      });
    });
    opts.sort(function (a, b) { return a.localeCompare(b, 'ru'); });
    var lid = 'wkRelAdd_' + type;
    var chips = hid.map(function (id) { var f = wkFind(id); return '<button type="button" class="wk-rel-chip" data-wk-unhide="' + esc(id) + '" title="Снова показать на карте">' + (f ? (ICONS[f.t === 'story' ? 'arc' : f.t] || '•') + ' ' + esc(f.t === 'reward' ? wkLabel(f) : f.r.name) : esc(id)) + '<b aria-hidden="true">↺</b></button>'; }).join('');
    var html = '<div class="wk-rel-edit" data-wk-rel-edit>' +
      '<form class="wk-rel-add" autocomplete="off"><label class="wk-rel-add-label" for="' + lid + '_in">Добавить связь</label>' +
      '<div class="wk-rel-add-row"><input id="' + lid + '_in" type="search" list="' + lid + '" placeholder="Начни вводить имя, арку, плод или статью…"><button type="submit">Добавить</button></div>' +
      '<datalist id="' + lid + '">' + opts.map(function (o) { return '<option value="' + esc(o) + '">'; }).join('') + '</datalist></form>' +
      '<div class="wk-rel-edit-hint">Чтобы убрать связь, нажми на кружок на карте или на ✕ в списке «Все связи». Обычная связь удаляется из обеих статей; связь, которая возникает сама (арка, плод, команда, награда), только скрывается с карты.</div>' +
      (chips ? '<div class="wk-rel-hidden"><span>Скрыто на карте:</span>' + chips + '</div>' : '') +
      '<div class="wk-rel-edit-msg" aria-live="polite"></div></div>';
    var box = document.createElement('div'); box.innerHTML = html; var ed = box.firstElementChild;
    if (old) old.replaceWith(ed); else { var head = section.querySelector('.wk-rel-head'); if (head) head.insertAdjacentElement('afterend', ed); else section.insertBefore(ed, section.firstChild); }
    var form = ed.querySelector('form'), inp = form.querySelector('input'), msg = ed.querySelector('.wk-rel-edit-msg');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = inp.value.trim(); if (!v) { inp.focus(); return; }
      var id = byLabel[v];
      if (!id && wkFind(v)) id = v;
      if (!id) {
        var low = v.toLocaleLowerCase('ru'), nm = function (o) { return o.toLocaleLowerCase('ru').split(' — ')[0]; };
        var hit = opts.filter(function (o) { return nm(o) === low; });
        if (!hit.length) hit = opts.filter(function (o) { return nm(o).indexOf(low) >= 0; });
        if (hit.length === 1) id = byLabel[hit[0]];
        else if (hit.length > 1) { msg.textContent = 'Подходит несколько статей: ' + hit.slice(0, 5).join('; ') + (hit.length > 5 ? '…' : '') + '. Выбери нужную из подсказок.'; inp.focus(); return; }
      }
      if (!id) { msg.textContent = 'Не нашёл такую статью — выбери вариант из подсказок.'; inp.focus(); return; }
      var err = wkAddLink(rec, type, id); if (err) { msg.textContent = err; inp.select(); }
    });
    ed.querySelectorAll('[data-wk-unhide]').forEach(function (b) { b.addEventListener('click', function () { wkAddLink(rec, type, b.getAttribute('data-wk-unhide')); }); });
  }

  function mapSectionHTML() {
    var on = mapEnabled();
    return '<div class="article-section wk-rel-section' + (on ? '' : ' is-off') + (wkEditOn && wkCanEdit() ? ' wk-map-edit' : '') + '" data-wk-plus="map"><div class="wk-rel-head"><h2>Карта связей</h2>' +
      '<span class="wk-rel-actions">' + (wkCanEdit() ? '<button type="button" class="wk-rel-editbtn" aria-pressed="' + wkEditOn + '">' + (wkEditOn ? 'Готово' : '✎ Изменить связи') + '</button>' : '') +
      '<button type="button" class="wk-rel-toggle" aria-expanded="' + on + '">' + (on ? 'Скрыть карту' : 'Показать карту') + '</button></span></div>' +
      '<div class="wk-rel-body"><div class="wk-rel-canvas"></div><div class="wk-rel-legend"></div></div></div>';
  }

  /* ---------- сборка ---------- */
  var busy = false;
  function decorate(type) {
    var k = KINDS[type];
    var content = document.getElementById(k.content);
    var article = document.getElementById(k.article);
    if (!content || !article) return;
    var rec = currentRecord(type);
    var backdrop = article.querySelector(':scope > .wk-article-backdrop');
    if (!rec) { if (backdrop) backdrop.hidden = true; return; }
    if (content.getAttribute('data-wk-plus-for') === rec.id && content.querySelector('[data-wk-plus]')) return;
    busy = true;
    try {
      content.querySelectorAll('[data-wk-plus]').forEach(function (el) { el.remove(); });
      content.setAttribute('data-wk-plus-for', rec.id);
      // 1) Размытый фон шапки.
      var photo = validUrl(rec[k.img]);
      if (!backdrop) { backdrop = document.createElement('div'); backdrop.className = 'wk-article-backdrop'; backdrop.setAttribute('aria-hidden', 'true'); backdrop.appendChild(document.createElement('i')); article.insertBefore(backdrop, article.firstChild); }
      backdrop.hidden = !photo;
      if (photo) {
        backdrop.firstChild.style.backgroundImage = 'url("' + photo.replace(/"/g, '%22') + '")';
        backdrop.style.setProperty('--wk-bg-pos', (rec[k.px] || 50) + '% ' + (rec[k.py] || 30) + '%');
      }
      // 2) Плашка владельца под заголовком плода (как прозвище у персонажа).
      if (type === 'fruit' && rec.owner) {
        var owner = byId('characters', rec.owner);
        var h1 = content.querySelector('h1');
        if (owner && h1 && !hidden(owner, 'character')) {
          h1.insertAdjacentHTML('afterend', '<button type="button" class="wk-owner-pill" data-wk-plus="owner" data-wk-open="character" data-id="' + esc(owner.id) + '">👤 ' + esc(owner.name) + (owner.nickname ? ' <span>«' + esc(owner.nickname) + '»</span>' : '') + '</button>');
        }
      }
      // 3) Шкала появления — в правую колонку.
      var details = content.querySelector('.article-hero-details') || content;
      // 2а) Биография по аркам вместо единого описания.
      if (type === 'character') {
        var arcsL = []; try { arcsL = window.__wikiCharacterArcs ? window.__wikiCharacterArcs(rec) : []; } catch (e) {}
        var oldDesc = content.querySelector('.description-section:not(.wk-timeskip):not(.wk-arcs)');
        var arcHTML = arcsL.length ? '<div class="description-section wk-arcs" data-wk-plus="arcs"><h2>История по аркам</h2>' + arcsL.map(function (x) { var sc = ''; try { var ar = (typeof storyArcs !== 'undefined' ? storyArcs : []).find(function (z) { return z && z.id === x.id; }); sc = ar && ar.saga && typeof getSagaAccent === 'function' ? getSagaAccent(ar.saga) : ''; } catch (e) {} return '<div class="wk-arc-item"' + (sc ? ' style="--wk-saga:' + esc(sc) + '"' : '') + '><h3>' + esc(x.name) + '</h3><div class="article-text">' + esc(x.text) + '</div></div>'; }).join('') + '</div>' : '';
        if (!content.querySelector('.wk-arcs')) { if (oldDesc) { if (arcHTML) oldDesc.insertAdjacentHTML('beforebegin', arcHTML); oldDesc.remove(); } else if (arcHTML) details.insertAdjacentHTML('beforeend', arcHTML); }
      }
      // 2б) «Таймскип» над описанием, прежнее описание — «Ранее».
      if (type === 'character') {
        var ts = ''; try { ts = window.__wikiCharacterTimeskip ? window.__wikiCharacterTimeskip(rec) : ''; } catch (e) {}
        if (ts) {
          var desc = content.querySelector('.description-section:not(.wk-timeskip)');
          var tsHTML = '<div class="description-section wk-timeskip" data-wk-plus="ts"><h2>Таймскип <span class="wk-ts-tag">спустя 2 года</span></h2><div class="article-text">' + esc(ts) + '</div></div>';
          if (desc) { var h = desc.querySelector('h2'); if (h) h.textContent = 'Ранее'; desc.classList.add('wk-earlier'); desc.insertAdjacentHTML('beforebegin', tsHTML); }
          else details.insertAdjacentHTML('beforeend', tsHTML);
        }
      }
      var ap = appearanceHTML(rec, type);
      if (ap) details.insertAdjacentHTML('beforeend', ap);
      // 4) Ленты карточек и 5) карта связей — после шапки.
      var hero = content.querySelector('.article-hero-layout');
      var html = stripsHTML(rec, type) + mapSectionHTML();
      if (hero) hero.insertAdjacentHTML('afterend', html); else content.insertAdjacentHTML('beforeend', html);
      content.querySelectorAll('[data-wk-img]').forEach(function (b) { b.addEventListener('click', function () { try { openImageViewer(b.getAttribute('data-wk-img')); } catch (e) {} }); });
      content.querySelectorAll('[data-wk-open]').forEach(function (b) { b.addEventListener('click', function () { openNode(b.getAttribute('data-wk-open'), b.getAttribute('data-id')); }); });
      var sec = content.querySelector('.wk-rel-section');
      if (sec) {
        sec.querySelector('.wk-rel-toggle').addEventListener('click', function () {
          var on = sec.classList.contains('is-off');
          setMapEnabled(on);
          sec.classList.toggle('is-off', !on);
          this.textContent = on ? 'Скрыть карту' : 'Показать карту';
          this.setAttribute('aria-expanded', String(on));
          if (on) renderMap(sec, rec, type);
        });
        var eb = sec.querySelector('.wk-rel-editbtn');
        if (eb) eb.addEventListener('click', function () {
          wkEditOn = !sec.classList.contains('wk-map-edit');
          sec.classList.toggle('wk-map-edit', wkEditOn);
          eb.textContent = wkEditOn ? 'Готово' : '✎ Изменить связи';
          eb.setAttribute('aria-pressed', String(wkEditOn));
          if (wkEditOn && sec.classList.contains('is-off')) sec.querySelector('.wk-rel-toggle').click();
          else renderMap(sec, rec, type);
          if (wkEditOn) { var inp = sec.querySelector('.wk-rel-add input'); if (inp) inp.focus({ preventScroll: true }); }
        });
        requestAnimationFrame(function () { renderMap(sec, rec, type); });
      }
    } finally { busy = false; }
  }

  var frames = {};
  function schedule(type) { if (!frames[type]) frames[type] = requestAnimationFrame(function () { frames[type] = 0; decorate(type); }); }
  function start() {
    Object.keys(KINDS).forEach(function (type) {
      var k = KINDS[type];
      var fn = window[k.open];
      if (typeof fn === 'function' && !fn.__wkPlus) {
        var wrapped = function (id) { currentIds[type] = String(id || ''); var r = fn.apply(this, arguments); schedule(type); return r; };
        wrapped.__wkPlus = true;
        window[k.open] = wrapped;
        try { if (k.open === 'openFruitArticle') openFruitArticle = wrapped; else if (k.open === 'openUsefulArticle') openUsefulArticle = wrapped; else if (k.open === 'openStoryArticle') openStoryArticle = wrapped; } catch (e) {}
      }
      var content = document.getElementById(k.content);
      if (content) new MutationObserver(function () { if (!busy) schedule(type); }).observe(content, { childList: true });
      schedule(type);
    });
    var t = 0;
    window.addEventListener('resize', function () {
      clearTimeout(t);
      t = setTimeout(function () {
        Object.keys(KINDS).forEach(function (type) {
          var sec = document.querySelector('#' + KINDS[type].content + ' .wk-rel-section:not(.is-off)');
          var rec = currentRecord(type);
          if (sec && rec && sec.getBoundingClientRect().width > 0) renderMap(sec, rec, type);
        });
      }, 200);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true }); else start();
})();
