/* wk-static-js v1114: wiki-quiz-js */

(function () {
  'use strict'; var plural = __wkU.plural; var raw = __wkU.rawOf; var esc = __wkU.esc;
  var KEY = 'onePieceWikiQuizV1';
  var R = Math.random;
  
  function arr(name) { try { var v = eval(name); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
  function hidden(rec, type) { try { return window.__wikiIsSpoilerActive ? !!window.__wikiIsSpoilerActive(rec, type) : !!rec.__wikiSpoiler; } catch (e) { return true; } }
  
  function fspoil(rec, f) { var l = raw(rec).__wikiFieldSpoilers; return Array.isArray(l) && l.indexOf(f) >= 0; }
  function val(rec, f) { if (!rec || fspoil(rec, f)) return ''; var v = rec[f]; v = v == null ? '' : String(v).trim(); return v === 'Нет' || v === '-' ? '' : v; }
  function url(rec, f) { var u = val(rec, f); return /^(https?:\/\/|data:image\/)/i.test(u) ? u : ''; }
  function truthy(v) { return v === true || v === 'true' || v === 1 || v === '1'; }
  function low(s) { return String(s || '').trim().toLocaleLowerCase('ru'); }
  function pick(a) { return a[Math.floor(R() * a.length)]; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function num(v) { var m = String(v || '').match(/\d+/); return m ? Number(m[0]) : 0; }
  function statuses(c) { return String(c && c.status || '').split(',').map(function (x) { return x.trim(); }).filter(Boolean); }
  function money(n) { return Number(n).toLocaleString('ru-RU') + ' ฿'; }
  function jsonList(v) { try { var a = JSON.parse(v || '[]'); return Array.isArray(a) ? a.map(String) : []; } catch (e) { return String(v || '').split(/[,;]+/).map(function (x) { return x.trim(); }).filter(Boolean); } }
  function pos(rec, pre) { pre = pre || ''; var x = rec[pre + 'image_position_x'], y = rec[pre + 'image_position']; return (x === '' || x == null ? 50 : x) + '% ' + (y === '' || y == null ? 35 : y) + '%'; }

  /* ---------- Что доступно читателю прямо сейчас ---------- */
  // Арки, отмеченные «не смотрел(а)» (аниме): статьи этих арок в опросы не попадают
  function skippedNames() {
    var o = {};
    try { if (window.__wikiIsArcSkipped) arr('storyArcs').forEach(function (a) { if (a && a.name && window.__wikiIsArcSkipped(a.id, 'anime')) o[low(a.name)] = 1; }); } catch (e) {}
    return o;
  }
  function pool() {
    var SK = skippedNames(), anySk = Object.keys(SK).length > 0;
    function skd(r) { if (!anySk) return false; var n = low(r.arc_anime) || low(r.arc); return !!n && !!SK[n]; }
    var chars = arr('characters').filter(function (c) { return c && c.name && !hidden(c, 'character') && !skd(c); });
    var arcs = arr('storyArcs').filter(function (a) { return a && a.name && !hidden(a, 'story') && !truthy(a.movie) && low(a.saga) !== 'полнометражные фильмы' && !SK[low(a.name)]; });
    var fr = arr('fruits').filter(function (f) { return f && f.name && !hidden(f, 'fruit') && !skd(f); });
    var byId = {}; chars.forEach(function (c) { byId[c.id] = c; });
    var rw = arr('rewards').filter(function (r) { return r && byId[r.character_id] && Number(r.reward) > 0 && !hidden(r, 'reward') && !skd(r); });
    var us = arr('usefulArticles').filter(function (u) { return u && u.name && !hidden(u, 'useful') && !skd(u); });
    return { chars: chars, arcs: arcs, fruits: fr, rewards: rw, useful: us, byId: byId };
  }

  /* ---------- Варианты ответа ---------- */
  // 4 варианта: правильный + 3 из запаса (без повторов по тексту)
  function options(correct, candidates, n, keyFn) {
    n = n || 4; keyFn = keyFn || function (o) { return low(o.t); };
    var seen = {}; seen[keyFn(correct)] = 1; var out = [];
    shuffle(candidates).forEach(function (c) { if (out.length >= n - 1) return; var k = keyFn(c); if (!k || seen[k]) return; seen[k] = 1; out.push(c); });
    if (out.length < n - 1) return null;
    var all = shuffle(out.concat([correct]));
    return { opts: all, ans: all.indexOf(correct) };
  }
  function charOpt(c) { return { t: c.name, id: c.id }; }
  function similarChars(P, c, filter) { // сначала похожие (тот же статус или сага), потом остальные
    var st = low(statuses(c)[0]);
    var same = P.chars.filter(function (x) { return x !== c && (filter ? filter(x) : true) && (low(statuses(x)[0]) === st || (x.saga && x.saga === c.saga)); });
    var rest = P.chars.filter(function (x) { return x !== c && (filter ? filter(x) : true); });
    return shuffle(same).slice(0, 6).concat(shuffle(rest).slice(0, 20));
  }
  /* v1150: redaction uses plain text, longest full expressions first, and constant-size placeholders. */
  var MASK_SKIP = /^(но|ми|до|де|ди|фон|ван|дер|модель|model|the|and|из|на)$/i;
  function nameParts1149(w) { return String(w || '').match(/[\p{L}\p{N}]+/gu) || []; }
  function maskTokens(words) { return words.reduce(function(out,w){return out.concat(nameParts1149(w).filter(function(p){return p.length>=3&&!MASK_SKIP.test(p);}));},[]); }
  function reEsc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  function stem1149(p) { return p.slice(0,p.length<=4?Math.max(3,p.length-1):p.length<=7?4:5); }
  function tokenPattern1149(p) {
    if(p.length<3||MASK_SKIP.test(p))return reEsc(p)+(p.length===1?'\\.?':'');
    return reEsc(stem1149(p))+'\\p{L}*';
  }
  function bounded1149(pattern) { return new RegExp('(?<![\\p{L}\\p{N}])(?:'+pattern+')(?![\\p{L}\\p{N}])','giu'); }
  function maskSpans1149(t,words) {
    var spans=[], sep='[\\s.·«»"’\u0027–—-]+';
    function find(re){for(var m of t.matchAll(re))spans.push([m.index,m.index+m[0].length]);}
    words.forEach(function(w){
      var parts=nameParts1149(w); if(!parts.length)return;
      // Full name (including initials, particles and hyphens) and any contiguous multi-word fragment.
      for(var i=0;i<parts.length;i++)for(var j=parts.length;j>i+1;j--){
        var sub=parts.slice(i,j);if(!sub.some(function(x){return x.length>=3&&!MASK_SKIP.test(x);}))continue;
        find(bounded1149(sub.map(tokenPattern1149).join(sep)));
      }
      if(parts.length===1&&parts[0].length<3)find(bounded1149(tokenPattern1149(parts[0])));
    });
    maskTokens(words).forEach(function(p){
      var st=stem1149(p);find(bounded1149((st.length>=5?'\\p{L}*':'')+reEsc(st)+'\\p{L}*'));
    });
    spans.sort(function(a,b){return a[0]-b[0]||b[1]-a[1];});
    var out=[];spans.forEach(function(v){var last=out[out.length-1];
      if(last&&(v[0]<=last[1]||/^[\s·«»"’'–—-]+$/.test(t.slice(last[1],v[0]))))last[1]=Math.max(last[1],v[1]);
      else out.push(v.slice());
    });return out;
  }
  function masked(text, words) {
    var t=String(text||'').replace(/\s+/g,' ').trim();if(!t)return '';
    var spans=maskSpans1149(t,words), limit=t.length;
    if(limit>320){var cut=t.slice(0,320),k=Math.max(cut.lastIndexOf('. '),cut.lastIndexOf('! '),cut.lastIndexOf('? '));limit=k>120?k+1:cut.replace(/\s+\S*$/,'').length;}
    var html='',pos=0;spans.forEach(function(v){if(v[0]>=limit)return;html+=esc(t.slice(pos,v[0]))+'<mark aria-label="Скрыто">&#160;</mark>';pos=Math.min(v[1],limit);});
    html+=esc(t.slice(pos,limit));return html+(limit<t.length?'…':'');
  }
  function quoteHidesAnswer(h,answer) {
    var plain=low(h.replace(/<mark\b[^>]*>[^<]*<\/mark>/g,' ■ '));
    if(plain.indexOf(low(answer))>=0)return true;
    return maskSpans1149(plain,[answer]).length>0;
  }

  /* ---------- Типы вопросов ---------- */
  // cat: character | story | fruit | reward | ship | useful
  var CATS = { character: 'Персонажи', story: 'Арки', fruit: 'Плоды', reward: 'Награды', ship: 'Корабли и флаги', useful: 'Полезное' };
  var CAT_ICON = { character: '👤', story: '📖', fruit: '🍇', reward: '💰', ship: '⛵', useful: '📚' };
  var Q = [];
  function def(id, cat, name, w, fn) { Q.push({ id: id, cat: cat, name: name, w: w, fn: fn }); }

  def('char_photo', 'character', 'Кто на фото', 5, function (P, t) {
    var c = t || pick(P.chars.filter(function (x) { return url(x, 'person_link'); })); if (!c || !url(c, 'person_link')) return null;
    var o = options(charOpt(c), similarChars(P, c).map(charOpt)); if (!o) return null;
    return { rec: c, type: 'character', q: 'Как зовут этого персонажа?', img: url(c, 'person_link'), imgPos: pos(c, 'person_'), opts: o.opts, ans: o.ans };
  });
  def('char_pics', 'character', 'Найди по фото', 3, function (P, t) {
    var withImg = function (x) { return !!url(x, 'person_link'); };
    var c = t || pick(P.chars.filter(withImg)); if (!c || !withImg(c)) return null;
    var o = options(charOpt(c), similarChars(P, c, withImg).map(charOpt)); if (!o) return null;
    o.opts.forEach(function (op) { var r = P.byId[op.id]; op.img = url(r, 'person_link'); op.pos = pos(r, 'person_'); });
    return { rec: c, type: 'character', q: 'Где здесь ' + c.name + '?', pics: true, opts: o.opts, ans: o.ans };
  });
  function arcDone(id) { try { return window.__wikiArcDone ? !!window.__wikiArcDone(id) : false; } catch (e) { return false; } }
  def('char_arc_look', 'character', 'Арка по облику', 4, function (P, t) {
    var photos = function (c) {
      var a = []; try { a = JSON.parse(c.arc_photos || '[]'); } catch (e) { a = []; }
      return (Array.isArray(a) ? a : []).filter(function (x) { return x && x.arc && /^(https?:\/\/|data:image\/)/i.test(String(x.u || '').trim()) && P.arcs.some(function (r) { return r.id === x.arc; }) && (window.__wikiPhotoOpen ? window.__wikiPhotoOpen(x) : arcDone(x.arc)); });
    };
    /* v577: вопрос «в какой арке так выглядел» осмыслен, только если у персонажа есть минимум два разных фото */
    var looks = function (c) { var u = {}, n = 0; photos(c).forEach(function (x) { var k = String(x.u).trim(); if (!u[k]) { u[k] = 1; n++; } }); return n; };
    var c = t || pick(P.chars.filter(function (x) { return looks(x) >= 2; })); if (!c || looks(c) < 2) return null;
    var list = photos(c); if (!list.length) return null;
    var ph = pick(list); if (list.some(function (x) { return x !== ph && String(x.u).trim() === String(ph.u).trim(); })) return null;
    var arc = P.arcs.filter(function (r) { return r.id === ph.arc; })[0]; if (!arc) return null;
    var o = options({ t: arc.name }, arcOpts(P, arc)); if (!o) return null;
    return { rec: c, type: 'character', q: 'В какой арке ' + c.name + ' выглядел так?', img: String(ph.u).trim(), imgPos: (ph.x == null || ph.x === '' ? 50 : ph.x) + '% ' + (ph.y == null || ph.y === '' ? 35 : ph.y) + '%', opts: o.opts, ans: o.ans };
  });
  def('char_nick', 'character', 'Прозвище', 4, function (P, t) {
    var c = t || pick(P.chars.filter(function (x) { return val(x, 'nickname'); })); if (!c || !val(c, 'nickname')) return null;
    var nick = val(c, 'nickname'); if (low(nick).indexOf(low(String(c.name).split(' ')[0])) >= 0) return null;
    var o = options(charOpt(c), similarChars(P, c).map(charOpt)); if (!o) return null;
    return { rec: c, type: 'character', q: 'Кого называют «' + nick + '»?', opts: o.opts, ans: o.ans };
  });
  def('char_nick_rev', 'character', 'Чьё прозвище', 3, function (P, t) {
    var has = function (x) { return !!val(x, 'nickname'); };
    var c = t || pick(P.chars.filter(has)); if (!c || !has(c)) return null;
    var o = options({ t: val(c, 'nickname') }, similarChars(P, c, has).map(function (x) { return { t: val(x, 'nickname') }; })); if (!o) return null;
    return { rec: c, type: 'character', q: 'Какое прозвище у персонажа ' + c.name + '?', img: url(c, 'person_link'), imgPos: pos(c, 'person_'), opts: o.opts, ans: o.ans };
  });
  // Тексты по аркам, уже открытые читателю
  function allArcTexts1149(c) { try { return (window.__wikiCharacterArcs ? window.__wikiCharacterArcs(c) : []) || []; } catch(e){return [];} }
  function arcTexts(c) { return allArcTexts1149(c).filter(function(x){return x&&typeof x.text==='string'&&x.text.length>50;}); }
  function arcMember1149(c,a) {
    var id=String(a.id),nm=low(a.name);
    if(jsonList(a.characters).indexOf(String(c.id))>=0||low(val(c,'arc'))===nm||low(val(c,'arc_anime'))===nm)return true;
    if(exHas1146(exRanges1146(val(a,'chapters')),num(val(c,'chapter')))||exHas1146(exRanges1146(val(a,'episodes')),num(val(c,'episode'))))return true;
    if(allArcTexts1149(c).some(function(x){return x&&(String(x.id)===id||low(x.name)===nm);}))return true;
    try{var photos=raw(c).arc_photos;photos=Array.isArray(photos)?photos:JSON.parse(photos||'[]');if(Array.isArray(photos)&&photos.some(function(x){return x&&String(x.arc)===id;}))return true;}catch(e){}
    return false;
  }
  function descriptionOptions1149(c,it,a,list,checkedNonmembers) {
    if(!a)return null;
    // Conservative: another participant or crewmate may have done the same thing even when their biography is incomplete.
    var cand=list.filter(function(x){return String(x.id)!==String(c.id)&&(checkedNonmembers||!arcMember1149(x,a))&&!sameCrew(x,c);});
    return options(charOpt(c),cand.map(charOpt));
  }
  function descriptionQuote1149(c,it){
    var words=[c.name,val(c,'nickname'),val(c,'nickname2'),val(c,'nickname3')],h=masked(it.text,words);
    if(!h||quoteHidesAnswer(h,c.name)||h.replace(/<mark\b[^>]*>[^<]*<\/mark>/g,'').replace(/[^\p{L}\p{N}]/gu,'').length<25)return '';
    return h;
  }
  def('char_desc', 'character', 'Чья история', 5, function (P, t) {
    var c = t || pick(P.chars.filter(function (x) { return arcTexts(x).length; })); if (!c) return null;
    var l = arcTexts(c); if (!l.length) return null; var it = pick(l);
    var h = descriptionQuote1149(c,it); if (!h) return null;
    var a=P.arcs.find(function(x){return String(x.id)===String(it.id);});
    var o = descriptionOptions1149(c,it,a,P.chars); if (!o) return null;
    return { rec: c, type: 'character', q: 'Кто это? (арка «' + it.name + '»)', quote: h, opts: o.opts, ans: o.ans };
  });
  def('char_arc', 'character', 'В какой арке', 4, function (P, t) {
    var isMain = function (x) { return x.kind === 'main'; };
    /* v578: «в какой арке это произошло» имеет смысл, только если биография есть минимум в двух арках */
    var mains = function (x) { return arcTexts(x).filter(isMain); };
    var c = t || pick(P.chars.filter(function (x) { return mains(x).length >= 2; })); if (!c) return null;
    var l = mains(c); if (l.length < 2) return null; var it = pick(l);
    var h = masked(it.text, [it.name]); if (!h || quoteHidesAnswer(h, it.name)) return null;
    var cands = P.arcs.filter(function (a) { return !truthy(a.filler) && low(a.saga) !== 'обложки' && a.id !== it.id; }).map(function (a) { return { t: a.name }; });
    var o = options({ t: it.name }, cands); if (!o) return null;
    return { rec: c, type: 'character', q: 'В какой арке это произошло с персонажем ' + c.name + '?', quote: h, img: url(c, 'person_link'), imgPos: pos(c, 'person_'), opts: o.opts, ans: o.ans };
  });
  def('char_status', 'character', 'Статус персонажа', 3, function (P, t) {
    var c = t || pick(P.chars.filter(function (x) { return statuses(x).length; })); if (!c) return null;
    var mine = statuses(c).filter(function (x) { return low(x) !== 'фруктовик'; }); if (!mine.length) return null; var ml = statuses(c).map(low);
    var all = {}; P.chars.forEach(function (x) { statuses(x).forEach(function (s) { if (ml.indexOf(low(s)) < 0 && low(s) !== 'фруктовик') all[low(s)] = s; }); });
    var o = options({ t: mine[0] }, Object.keys(all).map(function (k) { return { t: all[k] }; })); if (!o) return null;
    return { rec: c, type: 'character', q: 'Какой статус у персонажа ' + c.name + '?', img: url(c, 'person_link'), imgPos: pos(c, 'person_'), opts: o.opts, ans: o.ans };
  });
  def('char_odd', 'character', 'Лишний', 3, function (P, t) {
    var groups = {}; P.chars.forEach(function (c) { statuses(c).forEach(function (s) { var k = low(s); (groups[k] = groups[k] || { s: s, l: [] }).l.push(c); }); });
    var keys = Object.keys(groups).filter(function (k) { return groups[k].l.length >= 3 && k !== 'фруктовик'; }); if (!keys.length) return null;
    var g = groups[pick(keys)];
    var odd = t && statuses(t).map(low).indexOf(low(g.s)) < 0 ? t : pick(P.chars.filter(function (c) { return statuses(c).length && statuses(c).map(low).indexOf(low(g.s)) < 0; })); if (!odd) return null;
    var three = shuffle(g.l).slice(0, 3).map(charOpt), all = shuffle(three.concat([charOpt(odd)]));
    return { rec: odd, type: 'character', q: 'Кто из них НЕ «' + g.s + '»?', opts: all, ans: all.findIndex(function (o) { return o.id === odd.id; }), note: odd.name + ': ' + statuses(odd).join(', ') };
  });
  def('char_arc', 'character', 'Арка появления', 3, function (P, t) {
    var names = P.arcs.map(function (a) { return a.name; });
    var has = function (x) { return names.indexOf(val(x, 'arc')) >= 0; };
    var c = t || pick(P.chars.filter(has)); if (!c || !has(c)) return null;
    var chN = num(val(c, 'chapter')), byCh = chN ? P.arcs.find(function (a) {
      if (truthy(a.filler) || low(a.saga) === 'обложки') return false;
      return String(a.chapters || '').split(/[,;]/).some(function (p) { var m = /^\s*(\d+)\s*(?:[-–—]\s*(\d+))?\s*$/.exec(p); return m && chN >= +m[1] && chN <= +(m[2] || m[1]); });
    }) : null;
    var arc = byCh || P.arcs.find(function (a) { return a.name === val(c, 'arc'); });
    var cand = P.arcs.filter(function (a) { return a !== arc; }).sort(function (a, b) { return (a.saga === arc.saga ? 0 : 1) - (b.saga === arc.saga ? 0 : 1) + (R() - .5); });
    var o = options({ t: arc.name }, cand.slice(0, 8).map(function (a) { return { t: a.name }; })); if (!o) return null;
    return { rec: c, type: 'character', q: 'В какой арке впервые появляется ' + c.name + '?', img: url(c, 'person_link'), imgPos: pos(c, 'person_'), opts: o.opts, ans: o.ans };
  });
  // Плоды
  function fruitOwner(P, f) { var id = val(f, 'owner'); if (P.byId[id]) return P.byId[id]; return P.chars.find(function (c) { return val(c, 'fruit_article_id') === f.id || val(c, 'fruit2_article_id') === f.id; }) || null; }
  def('fruit_owner', 'fruit', 'Чей плод', 5, function (P, t) {
    var f = t || pick(P.fruits.filter(function (x) { return fruitOwner(P, x); })); if (!f) return null; var c = fruitOwner(P, f); if (!c) return null;
    var o = options(charOpt(c), similarChars(P, c, function (x) { return val(x, 'fruit_article_id') || /фруктов/i.test(x.status || ''); }).map(charOpt)); if (!o) return null;
    return { rec: f, type: 'fruit', q: 'Чей это плод — «' + f.name + '»?', img: url(f, 'image'), imgPos: pos(f), contain: true, opts: o.opts, ans: o.ans };
  });
  def('fruit_photo', 'fruit', 'Плод по фото', 4, function (P, t) {
    var f = t || pick(P.fruits.filter(function (x) { return url(x, 'image'); })); if (!f || !url(f, 'image')) return null;
    var o = options({ t: f.name }, P.fruits.filter(function (x) { return x !== f; }).sort(function (a, b) { return (a.type === f.type ? 0 : 1) - (b.type === f.type ? 0 : 1) + (R() - .5); }).map(function (x) { return { t: x.name }; })); if (!o) return null;
    return { rec: f, type: 'fruit', q: 'Как называется этот Дьявольский плод?', img: url(f, 'image'), imgPos: pos(f), contain: true, opts: o.opts, ans: o.ans };
  });
  def('fruit_of_char', 'fruit', 'Какой плод съел', 4, function (P, t) {
    var f = t || pick(P.fruits.filter(function (x) { return fruitOwner(P, x); })); if (!f) return null; var c = fruitOwner(P, f); if (!c) return null;
    var o = options({ t: f.name }, P.fruits.filter(function (x) { return x !== f; }).map(function (x) { return { t: x.name }; })); if (!o) return null;
    return { rec: f, type: 'fruit', q: 'Какой плод съел ' + c.name + '?', img: url(c, 'person_link'), imgPos: pos(c, 'person_'), opts: o.opts, ans: o.ans };
  });
  def('fruit_type', 'fruit', 'Тип плода', 3, function (P, t) {
    var f = t || pick(P.fruits.filter(function (x) { return val(x, 'type'); })); if (!f || !val(f, 'type')) return null;
    var types = {}; P.fruits.forEach(function (x) { var v = val(x, 'type'); if (v) types[low(v)] = v; }); ['Парамеция', 'Логия', 'Зоан', 'Мифический Зоан', 'Древний Зоан'].forEach(function (v) { if (!types[low(v)]) types[low(v)] = v; });
    var o = options({ t: val(f, 'type') }, Object.keys(types).map(function (k) { return { t: types[k] }; })); if (!o) return null;
    return { rec: f, type: 'fruit', q: 'К какому типу относится «' + f.name + '»?', img: url(f, 'image'), imgPos: pos(f), contain: true, opts: o.opts, ans: o.ans };
  });
  def('fruit_desc', 'fruit', 'Описание плода', 3, function (P, t) {
    var f = t || pick(P.fruits.filter(function (x) { return val(x, 'description').length > 50; })); if (!f || val(f, 'description').length < 50) return null;
    var c = fruitOwner(P, f), h = masked(val(f, 'description'), [f.name, c && c.name, c && val(c, 'nickname')]); if (!h || quoteHidesAnswer(h, f.name)) return null;
    var o = options({ t: f.name }, P.fruits.filter(function (x) { return x !== f; }).map(function (x) { return { t: x.name }; })); if (!o) return null;
    return { rec: f, type: 'fruit', q: 'О каком плоде идёт речь?', quote: h, opts: o.opts, ans: o.ans };
  });
  // Арки
  function arcOpts(P, a) { return P.arcs.filter(function (x) { return x !== a; }).sort(function (x, y) { return (x.saga === a.saga ? 0 : 1) - (y.saga === a.saga ? 0 : 1) + (R() - .5); }).slice(0, 9).map(function (x) { return { t: x.name }; }); }
  def('arc_events', 'story', 'События арки', 5, function (P, t) {
    var a = t || pick(P.arcs.filter(function (x) { return val(x, 'key').length > 40 && arcDone(x.id); })); if (!a || val(a, 'key').length < 40 || !arcDone(a.id)) return null;
    var h = masked(val(a, 'key'), [a.name]); if (!h || quoteHidesAnswer(h, a.name)) return null;
    var o = options({ t: a.name }, arcOpts(P, a)); if (!o) return null;
    return { rec: a, type: 'story', q: 'В какой арке происходили эти события?', quote: h, opts: o.opts, ans: o.ans };
  });
  def('arc_desc', 'story', 'Описание арки', 4, function (P, t) {
    var a = t || pick(P.arcs.filter(function (x) { return val(x, 'description').length > 50 && arcDone(x.id); })); if (!a || val(a, 'description').length < 50 || !arcDone(a.id)) return null;
    var h = masked(val(a, 'description'), [a.name]); if (!h || quoteHidesAnswer(h, a.name)) return null;
    var o = options({ t: a.name }, arcOpts(P, a)); if (!o) return null;
    return { rec: a, type: 'story', q: 'Как называется эта арка?', quote: h, opts: o.opts, ans: o.ans };
  });
  def('arc_photo', 'story', 'Арка по кадру', 3, function (P, t) {
    var a = t || pick(P.arcs.filter(function (x) { return url(x, 'image'); })); if (!a || !url(a, 'image')) return null;
    var same = P.arcs.filter(function (x) { return x !== a && url(x, 'image') === url(a, 'image'); }); if (same.length) return null; // одна картинка на несколько арок
    var o = options({ t: a.name }, arcOpts(P, a)); if (!o) return null;
    return { rec: a, type: 'story', q: 'Из какой арки этот кадр?', img: url(a, 'image'), imgPos: pos(a), wide: true, opts: o.opts, ans: o.ans };
  });
  def('arc_saga', 'story', 'Сага арки', 3, function (P, t) {
    var a = t || pick(P.arcs.filter(function (x) { return val(x, 'saga'); })); if (!a || !val(a, 'saga')) return null;
    var sagas = {}; P.arcs.forEach(function (x) { var s = val(x, 'saga'); if (s) sagas[low(s)] = s; });
    var o = options({ t: val(a, 'saga') }, Object.keys(sagas).map(function (k) { return { t: sagas[k] }; })); if (!o) return null;
    return { rec: a, type: 'story', q: 'К какой саге относится арка «' + a.name + '»?', opts: o.opts, ans: o.ans };
  });
  def('arc_order', 'story', 'Что было раньше', 3, function (P) {
    var list = P.arcs.filter(function (x) { return num(val(x, 'chapters')) > 0 && !truthy(x.filler); }); if (list.length < 4) return null;
    var four = shuffle(list).slice(0, 4); var first = four.slice().sort(function (a, b) { return num(a.chapters) - num(b.chapters); })[0];
    var opts = four.map(function (x) { return { t: x.name }; });
    return { rec: first, type: 'story', q: 'Какая из этих арок идёт раньше всех?', opts: opts, ans: four.indexOf(first), note: four.slice().sort(function (a, b) { return num(a.chapters) - num(b.chapters); }).map(function (x) { return x.name + ' — гл. ' + num(x.chapters); }).join(' → ') };
  });
  def('arc_who', 'story', 'Кто был в арке', 3, function (P, t) {
    var a = t || pick(P.arcs.filter(function (x) { return jsonList(x.characters).some(function (id) { return P.byId[id]; }); })); if (!a) return null;
    var ids = jsonList(a.characters).filter(function (id) { return P.byId[id]; }); if (!ids.length) return null;
    var c = P.byId[pick(ids)];
    var cand = P.chars.filter(function (x) { return !arcMember1149(x,a); });
    var o = options(charOpt(c), cand.map(charOpt)); if (!o) return null;
    return { rec: a, type: 'story', q: 'Кто из них появляется в арке «' + a.name + '»?', opts: o.opts, ans: o.ans };
  });
  // Награды
  function bestReward(P, c) { return P.rewards.filter(function (r) { return r.character_id === c.id; }).sort(function (a, b) { return Number(b.reward) - Number(a.reward); })[0]; }
  def('rw_amount', 'reward', 'Размер награды', 5, function (P, t) {
    var r = t || pick(P.rewards); if (!r) return null; var c = P.byId[r.character_id]; if (!c) return null;
    var n = Number(r.reward), others = P.rewards.filter(function (x) { return Number(x.reward) !== n; }).map(function (x) { return Number(x.reward); });
    var fake = [n * 2, Math.round(n / 2), n * 3, Math.round(n * 1.5)].filter(function (v) { return v > 0; });
    var o = options({ t: money(n) }, shuffle(others).slice(0, 4).concat(fake).map(function (v) { return { t: money(v) }; })); if (!o) return null;
    return { rec: r, type: 'reward', q: 'Какую награду назначили за голову ' + c.name + (val(r, 'arc') ? ' в арке «' + val(r, 'arc') + '»' : '') + '?', img: url(c, 'person_link'), imgPos: pos(c, 'person_'), opts: o.opts, ans: o.ans, link: { type: 'character', id: c.id } };
  });
  def('rw_whose', 'reward', 'Чья награда', 4, function (P, t) {
    var r = t || pick(P.rewards); if (!r) return null; var c = P.byId[r.character_id]; if (!c) return null;
    var cand = P.rewards.filter(function (x) { return x.character_id !== c.id; }).map(function (x) { return P.byId[x.character_id]; }).concat(similarChars(P, c));
    var o = options(charOpt(c), cand.filter(Boolean).map(charOpt)); if (!o) return null;
    return { rec: r, type: 'reward', q: 'За чью голову назначили ' + money(r.reward) + (val(r, 'arc') ? ' (арка «' + val(r, 'arc') + '»)' : '') + '?', opts: o.opts, ans: o.ans, link: { type: 'character', id: c.id } };
  });
  def('rw_arc', 'reward', 'Когда назначили', 2, function (P, t) {
    var r = t || pick(P.rewards.filter(function (x) { return val(x, 'arc'); })); if (!r || !val(r, 'arc')) return null; var c = P.byId[r.character_id];
    var arc = P.arcs.find(function (a) { return a.name === val(r, 'arc'); }); var cand = arc ? arcOpts(P, arc) : P.arcs.map(function (a) { return { t: a.name }; });
    var o = options({ t: val(r, 'arc') }, cand); if (!o) return null;
    return { rec: r, type: 'reward', q: 'В какой арке за голову ' + c.name + ' назначили ' + money(r.reward) + '?', img: url(c, 'person_link'), imgPos: pos(c, 'person_'), opts: o.opts, ans: o.ans, link: { type: 'character', id: c.id } };
  });
  def('rw_max', 'reward', 'У кого больше', 3, function (P) {
    var ids = {}; P.rewards.forEach(function (r) { ids[r.character_id] = 1; }); var cs = Object.keys(ids).map(function (id) { return P.byId[id]; }).filter(Boolean); if (cs.length < 4) return null;
    var four = shuffle(cs).slice(0, 4), vals = four.map(function (c) { return Number(bestReward(P, c).reward); });
    var mx = Math.max.apply(null, vals); if (vals.filter(function (v) { return v === mx; }).length > 1) return null;
    var w = four[vals.indexOf(mx)];
    return { rec: bestReward(P, w), type: 'reward', q: 'У кого из них самая большая награда?', opts: four.map(charOpt), ans: four.indexOf(w), note: four.map(function (c, i) { return c.name + ' — ' + money(vals[i]); }).join(' · '), link: { type: 'character', id: w.id } };
  });
  // Корабли и флаги
  function shipOwners(P, f) { return P.chars.filter(function (c) { return val(c, f); }); }
  /* v580: у участников одной команды/организации общий корабль или флаг (Барок Воркс и т. п.): такие персонажи не могут быть неверными вариантами */
  function sameCrew(a, b) { return ['ship', 'flag', 'flag_link', 'ship_link', 'team_article_id', 'team'].some(function (f) { var x = low(val(a, f)), y = low(val(b, f)); return x && y && x === y; }); }
  /* Корабли и флаги в базе указаны по последней команде персонажа (Альвида: сначала свой флаг, потом Пираты Багги).
     Поэтому вопрос уточняет момент: последняя пройденная арка по прогрессу спойлеров. */
  function nowArc(P) {
    var done = P.arcs.filter(function (a) { return arcDone(a.id) && num(a.chapters) > 0; });
    if (!done.length) return null;
    return done.reduce(function (m, a) { return num(a.chapters) > num(m.chapters) ? a : m; });
  }
  /* арка, в которой корабль или флаг точно были у персонажа (первое появление), иначе последняя пройденная арка */
  function atArc(P, c, kind) {
    try {
      var x = c && window.__wikiShipArcCh ? +window.__wikiShipArcCh(c.id, kind) || 0 : 0;
      if (x > 0) {
        var best = null; P.arcs.forEach(function (a) { var st = num(a.chapters); if (st > 0 && st <= x && (!best || st > num(best.chapters))) best = a; });
        if (best && arcDone(best.id)) return ' в арке «' + best.name + '»';
      }
    } catch (e) {}
    var a = nowArc(P); return a ? ' на момент арки «' + a.name + '»' : '';
  }
  def('ship_owner', 'ship', 'Чей корабль', 4, function (P, t) {
    var c = t || pick(shipOwners(P, 'ship')); if (!c || !val(c, 'ship')) return null; var ship = val(c, 'ship');
    var cand = shipOwners(P, 'ship').filter(function (x) { return low(val(x, 'ship')) !== low(ship); }).concat(similarChars(P, c)).filter(function (x) { return !sameCrew(x, c); });
    var o = options(charOpt(c), cand.map(charOpt)); if (!o) return null;
    return { rec: c, type: 'ship', q: (url(c, 'ship_link') ? 'Чей это корабль' : 'Кому принадлежит корабль ' + ship) + atArc(P, c, 'ship') + '?', img: url(c, 'ship_link'), wide: true, opts: o.opts, ans: o.ans, note: 'Корабль: ' + ship, link: { type: 'character', id: c.id } };
  });
  def('ship_name', 'ship', 'Название корабля', 3, function (P, t) {
    var c = t || pick(shipOwners(P, 'ship').filter(function (x) { return url(x, 'ship_link'); })); if (!c || !url(c, 'ship_link')) return null;
    var o = options({ t: val(c, 'ship') }, shipOwners(P, 'ship').map(function (x) { return { t: val(x, 'ship') }; })); if (!o) return null;
    return { rec: c, type: 'ship', q: 'Как называется этот корабль?', img: url(c, 'ship_link'), wide: true, opts: o.opts, ans: o.ans, link: { type: 'character', id: c.id } };
  });
  def('flag_owner', 'ship', 'Чей флаг', 3, function (P, t) {
    var c = t || pick(shipOwners(P, 'flag_link').filter(function (x) { return url(x, 'flag_link'); })); if (!c || !url(c, 'flag_link')) return null;
    var cand = shipOwners(P, 'flag_link').filter(function (x) { return url(x, 'flag_link') !== url(c, 'flag_link'); }).concat(similarChars(P, c)).filter(function (x) { return !sameCrew(x, c); });
    var o = options(charOpt(c), cand.map(charOpt)); if (!o) return null;
    return { rec: c, type: 'ship', q: 'Чей это пиратский флаг' + atArc(P, c, 'flag') + '?', img: url(c, 'flag_link'), wide: true, contain: true, opts: o.opts, ans: o.ans, note: val(c, 'flag') ? 'Флаг: ' + val(c, 'flag') : '', link: { type: 'character', id: c.id } };
  });
  // Полезные статьи
  def('useful_desc', 'useful', 'О чём статья', 3, function (P, t) {
    var u = t || pick(P.useful.filter(function (x) { return val(x, 'description').length > 50; })); if (!u || val(u, 'description').length < 50) return null;
    var h = masked(val(u, 'description'), [u.name]); if (!h || quoteHidesAnswer(h, u.name)) return null;
    var o = options({ t: u.name }, P.useful.filter(function (x) { return x !== u; }).map(function (x) { return { t: x.name }; })); if (!o) return null;
    return { rec: u, type: 'useful', q: 'О чём здесь говорится?', quote: h, opts: o.opts, ans: o.ans };
  });
  def('useful_photo', 'useful', 'Статья по картинке', 2, function (P, t) {
    var u = t || pick(P.useful.filter(function (x) { return url(x, 'image'); })); if (!u || !url(u, 'image')) return null;
    var o = options({ t: u.name }, P.useful.filter(function (x) { return x !== u; }).map(function (x) { return { t: x.name }; })); if (!o) return null;
    return { rec: u, type: 'useful', q: 'К какой теме относится эта картинка?', img: url(u, 'image'), imgPos: pos(u), wide: true, opts: o.opts, ans: o.ans };
  });

  /* ---------- Статистика ---------- */
  function today(d) { d = d || new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function load() { try { var v = JSON.parse(localStorage.getItem(KEY) || 'null'); if (v && typeof v === 'object') return norm(v); } catch (e) {} return norm({}); }
  var RETIRED1149 = {char_chapter:'Глава появления',char_episode:'Серия появления',arc_chapter:'Глава начала арки',arc_end_chapter:'Глава конца арки',arc_episode:'Серия начала арки',arc_end_episode:'Серия конца арки'};
  function norm(v) { v.days = v.days || {}; v.cat = v.cat || {}; v.qt = v.qt || {}; v.miss = Array.isArray(v.miss) ? v.miss.filter(function(m){return m && !RETIRED1149[m.q];}) : []; v.streak = v.streak || 0; v.best = v.best || 0; return v; }
  function save(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} }
  function add(pair, ok) { pair = pair || [0, 0]; pair[ok ? 0 : 1]++; return pair; }
  function record(qq, ok) {
    var s = load(), d = today();
    var day = s.days[d] = s.days[d] || { c: 0, w: 0, cat: {} };
    day[ok ? 'c' : 'w']++; day.cat[qq.cat] = add(day.cat[qq.cat], ok);
    s.cat[qq.cat] = add(s.cat[qq.cat], ok); s.qt[qq.id] = add(s.qt[qq.id], ok);
    s.streak = ok ? s.streak + 1 : 0; s.best = Math.max(s.best, s.streak);
    var key = qq.id + ':' + (qq.rec && qq.rec.id);
    s.miss = s.miss.filter(function (m) { return m.k !== key && m.k !== qq.mk; });
    if (!ok) { s.miss.unshift({ k: key, q: qq.id, id: qq.rec && qq.rec.id, ts: Date.now() }); s.miss = s.miss.slice(0, 120); }
    save(s); return s;
  }
  var PAYWHY = { cap: 'лимит белли на сегодня', repeat: 'за этот вопрос уже платили', fast: 'слишком быстро — без награды' };
  function payTxt(r) {
    if (!r || r.why === 'off') return '';
    if (r.gain > 0) return ' <span class="wk-qz-pay">+' + r.gain + ' ฿</span>' + (r.bonus > 0 ? ' <small class="wk-qz-nopay">серия ×' + r.streak + ': +' + r.bonus + ' за серию</small>' : '');
    return ' <small class="wk-qz-nopay">' + (PAYWHY[r.why] || '') + '</small>';
  }
  function payDay() {
    var a = window.__wkQuizPay; if (!a) return '';
    return '<span class="wk-qz-payday" title="За верный ответ: 40 белли (сложные — 60), с подсказкой — половина. Серия верных подряд даёт бонус: +12 за каждый ответ в серии, до +120. Один вопрос оплачивается раз в 14 дней, потолок — ' + a.cap + ' белли в день.">฿ <b>' + a.earned() + '</b> / ' + a.cap + '</span>';
  }
  function pct(p) { return p && (p[0] + p[1]) ? Math.round(p[0] / (p[0] + p[1]) * 100) : null; }
  function totals(s) { var c = 0, w = 0; Object.keys(s.days).forEach(function (k) { c += s.days[k].c; w += s.days[k].w; }); return [c, w]; }
  // Краткая сводка для статистики админа
  window.__wikiQuizSummary = function (v) {
    var s = norm(typeof v === 'string' ? (function () { try { return JSON.parse(v) || {}; } catch (e) { return {}; } })() : (v || {}));
    var t = totals(s), days = Object.keys(s.days).sort();
    var first = days.slice(0, 3), last = days.slice(-3);
    function acc(list) { var c = 0, w = 0; list.forEach(function (k) { c += s.days[k].c; w += s.days[k].w; }); return c + w ? Math.round(c / (c + w) * 100) : null; }
    var cats = Object.keys(s.cat).map(function (k) { return { k: k, n: CATS[k] || k, p: pct(s.cat[k]), t: s.cat[k][0] + s.cat[k][1] }; }).filter(function (x) { return x.t >= 3; }).sort(function (a, b) { return b.p - a.p; });
    return { total: t[0] + t[1], correct: t[0], pct: pct(t), days: days.length, last: days[days.length - 1] || '', firstPct: days.length >= 4 ? acc(first) : null, lastPct: days.length >= 4 ? acc(last) : null, best: cats[0] || null, worst: cats.length > 1 ? cats[cats.length - 1] : null, streak: s.best };
  };

  window.__wikiQuizDetail = function (v) {
    var s = norm(typeof v === 'string' ? (function () { try { return JSON.parse(v) || {}; } catch (e) { return {}; } })() : (v || {}));
    return { cat: s.cat, qt: s.qt, miss: s.miss };
  };
  window.__wikiQuizMeta = {
    cats: CATS, icons: CAT_ICON,
    qName: function (id) { var d = Q.find(function (x) { return x.id === id; }); return d ? d.name : (RETIRED1149[id] || id); },
    qCat: function (id) { var d = Q.find(function (x) { return x.id === id; }); return d ? d.cat : ''; },
    recName: function (qid, rid) {
      var d = Q.find(function (x) { return x.id === qid; }); if (!d) return String(rid);
      var list = arr(d.cat === 'story' ? 'storyArcs' : d.cat === 'fruit' ? 'fruits' : d.cat === 'reward' ? 'rewards' : d.cat === 'useful' ? 'usefulArticles' : 'characters');
      var r = list.find(function (x) { return String(x.id) === String(rid); }); return r ? (r.name || r.title || String(rid)) : String(rid);
    }
  };

  /* ---------- Интерфейс ---------- */
  var MODE_KEY = 'onePieceWikiQuizModeV1';
  var MODES = [['all', '🎲 Всё вперемешку']].concat(Object.keys(CATS).map(function (k) { return [k, CAT_ICON[k] + ' ' + CATS[k]]; })).concat([['miss', '🔁 Работа над ошибками']]);
  var cur = null, answered = false, recent = [], view = 'play', paneEl = null, swapping = false;
  function mode() { try { return localStorage.getItem(MODE_KEY) || 'all'; } catch (e) { return 'all'; } }
  function generate(P) {
    var m = mode(), s = load();
    if (m === 'miss') {
      var order = []; for (var oi = 0; oi < Math.min(40, s.miss.length); oi++) order.push(oi); order = shuffle(order.slice());
      for (var i = 0; i < order.length; i++) {
        var mm = s.miss[order[i]]; var d = Q.find(function (x) { return x.id === mm.q; }); if (!d) continue;
        var src = d.cat === 'story' ? P.arcs : d.cat === 'fruit' ? P.fruits : d.cat === 'reward' ? P.rewards : d.cat === 'useful' ? P.useful : P.chars;
        var rec = src.find(function (x) { return String(x.id) === String(mm.id); });
        var q1 = rec ? safe(d, P, rec) : null;
        if (q1) { var ck = cur ? (cur.mk || (cur.id + ':' + (cur.rec && cur.rec.id))) : ''; if (mm.k === ck && s.miss.length > 1) continue; q1.mk = mm.k; return q1; }
      }
      return null;
    }
    var list = Q.filter(function (d) { return m === 'all' || d.cat === m; });
    for (var tries = 0; tries < 60; tries++) {
      var tot = list.reduce(function (a, d) { return a + d.w; }, 0), r = R() * tot, def0 = list[0];
      for (var j = 0; j < list.length; j++) { r -= list[j].w; if (r <= 0) { def0 = list[j]; break; } }
      var q = safe(def0, P, null);
      if (q && recent.indexOf(q.key) < 0) { recent.unshift(q.key); recent = recent.slice(0, 40); return q; }
    }
    return null;
  }
  var NOIMG_KEY = 'wkQuizNoImgV1';
  function noImg() { try { return localStorage.getItem(NOIMG_KEY) === '1'; } catch (e) { return false; } }
  function hasPics(q) { return !!(q.img || q.pics || (q.opts || []).some(function (o) { return o && o.img; })); }
  function safe(d, P, t) { try { var q = d.fn(P, t); if (!q) return null; if (noImg() && hasPics(q)) return null; q.id = d.id; q.cat = d.cat; q.kind = d.name; q.key = d.id + ':' + (q.rec && q.rec.id) + ':' + q.q; try { addHints(q, P); } catch (e2) {} try { addDecoys(q, P); } catch (e3) {} return q; } catch (e) { return null; } }
  function counts(P) { var c = {}; Object.keys(CATS).forEach(function (k) { c[k] = 0; }); Q.forEach(function (d) { for (var i = 0; i < 3; i++) if (safe(d, P, null)) { c[d.cat]++; break; } }); return c; }

  function render(pane) {
    paneEl = pane; exStop();
    var s = load(), t = totals(s), td = s.days[today()] || { c: 0, w: 0 };
    pane.innerHTML = '<div class="wk-pane-head"><div><h2>Опросы</h2><p>Проверка знаний по статьям, которые тебе уже открыты. Вопросы каждый раз новые.</p></div>'
      + '<div class="wk-seg" role="group"><button type="button" data-view="play" class="' + (view === 'play' ? 'active' : '') + '">🧠 Вопросы</button><button type="button" data-view="exam" class="' + (view === 'exam' ? 'active' : '') + '">🎓 Экзамены</button><button type="button" data-view="stats" class="' + (view === 'stats' ? 'active' : '') + '">📈 Моя статистика</button></div></div>'
      + '<div class="wk-qz" data-qz></div>';
    var box = pane.querySelector('[data-qz]');
    pane.querySelectorAll('[data-view]').forEach(function (b) { b.addEventListener('click', function () { view = b.getAttribute('data-view'); render(pane); }); });
    if (view === 'exam') { drawExam(box); return; }
    if (view === 'stats') { drawStats(box, s); return; }
    var P = pool(), cn = counts(P), m = mode();
    box.innerHTML = '<div class="wk-qz-top"><div class="wk-qz-modes">' + MODES.map(function (x) {
      var dis = x[0] !== 'all' && x[0] !== 'miss' && !cn[x[0]]; if (x[0] === 'miss') dis = !s.miss.length;
      return '<button type="button" data-mode="' + x[0] + '" class="' + (m === x[0] ? 'active' : '') + '"' + (dis ? ' disabled title="Пока нет открытых статей для таких вопросов"' : '') + '>' + x[1] + (x[0] === 'miss' && s.miss.length ? ' (' + s.miss.length + ')' : '') + '</button>';
    }).join('') + '</div><button type="button" class="wk-al-cmp wk-qz-noimg" data-noimg role="switch" aria-checked="' + noImg() + '" title="Для слабого интернета: вопросы с картинками не показываются"><i></i>Без картинок</button><div class="wk-qz-today">Сегодня: <b>' + (td.c + td.w) + '</b> · верно <b>' + (td.c + td.w ? Math.round(td.c / (td.c + td.w) * 100) + '%' : '—') + '</b>' + (s.streak >= 3 ? '<span class="wk-qz-streak">🔥 ' + s.streak + ' подряд</span>' : '') + payDay() + '</div></div><div data-q></div>';
    var ni = box.querySelector('[data-noimg]'); if (ni) ni.addEventListener('click', function () { try { localStorage.setItem(NOIMG_KEY, noImg() ? '0' : '1'); } catch (e) {} cur = null; pre = null; recent = []; render(pane); });
    box.querySelectorAll('[data-mode]').forEach(function (b) { b.addEventListener('click', function () { try { localStorage.setItem(MODE_KEY, b.getAttribute('data-mode')); } catch (e) {} cur = null; render(pane); }); });
    var host = box.querySelector('[data-q]');
    if (cur && !answered) { drawQ(host); prefetch(P); return; }
    answered = false; cur = null;
    host.innerHTML = '<div class="wk-qz-empty">Готовлю вопрос…</div>';
    take(P).then(function (q) { if (!host.isConnected) return; cur = q; drawQ(host); prefetch(P); });
  }
  // Вопросы с картинками показываем, только если картинки реально открываются (не битые и не заглушки).
  function imgsOk(q) {
    if (!window.__wikiImgCheck) return Promise.resolve(true);
    var urls = (q.img ? [q.img] : []).concat((q.opts || []).map(function (o) { return o.img; }).filter(Boolean));
    if (!urls.length) return Promise.resolve(true);
    return Promise.all(urls.map(function (u) { return window.__wikiImgCheck(u, { timeout: 7000 }); })).then(function (rs) { return !rs.some(window.__wikiImgBad); });
  }
  function verified(P, n) {
    n = n || 0; var q = generate(P);
    if (!q || n > 14) return Promise.resolve(q);
    return imgsOk(q).then(function (ok) { return ok ? q : verified(P, n + 1); });
  }
  var pre = null;
  function prefetch(P) { if (!pre || pre.mode !== mode()) pre = { mode: mode(), p: verified(P) }; }
  function take(P) { if (mode() === 'miss') { pre = null; return verified(P); } if (pre && pre.mode === mode()) { var p = pre.p; pre = null; return p.then(function (q) { return q || verified(P); }); } pre = null; return verified(P); }

  /* ---------- Подсказки ---------- */
  function cap(s) { s = String(s || '').trim(); return s ? s.charAt(0).toLocaleUpperCase('ru') + s.slice(1) : s; }
  function hideWords(t, words) {
    words.forEach(function (w) {
      String(w || '').split(/[\s,.()«»"]+/).filter(function (x) { return x.length >= 4; }).forEach(function (x) {
        t = t.replace(new RegExp(x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '[а-яёa-z]*', 'gi'), '…');
      });
    });
    return t;
  }
  // Короткое описание способности: первое предложение описания плода, без имён владельцев.
  function ability(P, f, extra) {
    var d = val(f, 'description').replace(/\s+/g, ' ').trim(); if (!d) return '';
    var s = (d.match(/^.*?[.!?](?=\s|$)/) || [d])[0];
    s = s.replace(/^(?:Дьявольский\s+)?(?:[Пп]лод|Фрукт)[^,]{0,40},\s*(?:который|которая|что)\s+(?:позволяет\s+)?/, '').replace(/^Плод\s+/, '');
    var own = fruitOwner(P, f), names = (extra || []).concat(own ? [own.name, own.nick, own.nickname] : []);
    s = hideWords(s, names);
    if (s.length > 130) s = s.slice(0, 128).replace(/\s+\S*$/, '') + '…';
    return cap(s);
  }
  function fruitByName(P, n) { n = low(n); return P.fruits.find(function (x) { return low(x.name) === n; }); }

  /* ---------- Ловушки на внимательность: выдуманные варианты, похожие на правильный ответ ----------
     «Мистер 11» → «Мистер 15», «Мисс Голденвик» → «Мистер Голденвик», «Нико Робин» → «Нико Робен».
     Такой вариант никогда не совпадает с настоящим персонажем или плодом. После ответа он подписан как выдуманный. */
  var DECOY_ON = 0.55, DECOY_NUM = 0.85;
  var DECOY_TITLES = [['Мистер', 'Мисс'], ['Мисс', 'Мистер'], ['Миссис', 'Мисс'], ['Вице-адмирал', 'Контр-адмирал'], ['Контр-адмирал', 'Вице-адмирал'], ['Адмирал', 'Вице-адмирал'], ['Капитан', 'Коммандер'], ['Король', 'Принц'], ['Принц', 'Король'], ['Принцесса', 'Королева'], ['Доктор', 'Профессор'], ['Сэр', 'Лорд'], ['Святой', 'Святая']];
  var DECOY_VOW = { 'а': 'о', 'о': 'а', 'е': 'и', 'и': 'е', 'у': 'ю', 'ю': 'у', 'э': 'е', 'я': 'а', 'ы': 'и' };
  function realNames() {
    var o = {}; ['characters', 'fruits'].forEach(function (n) { arr(n).forEach(function (r) { if (r && r.name) o[low(r.name)] = 1; [r && r.alias, r && r.nickname].forEach(function (a) { if (a) o[low(a)] = 1; }); }); }); return o;
  }
  function decoyNum(t) {
    var m = String(t).match(/\d+/); if (!m) return [];
    var n = +m[0], out = [], d = [1, 2, 3, 4, 5, -1, -2, -3, 6, 7, 10, -4];
    /* В Барок Воркс существуют все номера от 0 до 13 (Мистер 8 — Игарам и т. д.), поэтому для «Мистер N» берём только 14 и выше */
    var min = /^Мистер\s/.test(t) ? 14 : 0;
    if (min && n + 10 < min) d = [14 - n, 15 - n, 16 - n, 17 - n, 19 - n, 21 - n];
    shuffle(d).forEach(function (k) { var v = n + k; if (v >= min && v !== n) out.push(t.replace(m[0], String(v))); });
    return out;
  }
  function decoyTitle(t) {
    var out = []; DECOY_TITLES.forEach(function (p) { var re = new RegExp('(^|\\s)' + p[0] + '(?=\\s|$)'); if (re.test(t)) out.push(t.replace(re, '$1' + p[1])); }); return out;
  }
  function decoyTypo(t) {
    var words = String(t).split(' '), out = [];
    var idx = words.map(function (w, i) { return i; }).filter(function (i) { return /^[А-ЯЁа-яё-]{4,}$/.test(words[i]) && !/^(но|ми)$/i.test(words[i]); });
    shuffle(idx).slice(0, 2).forEach(function (i) {
      var w = words[i], lw = w.toLowerCase(), pos = [];
      for (var k = 1; k < w.length - 1; k++) if (DECOY_VOW[lw[k]]) pos.push(k);
      shuffle(pos).slice(0, 2).forEach(function (k) {
        var r = DECOY_VOW[lw[k]], nw = w.slice(0, k) + (w[k] === lw[k] ? r : r.toUpperCase()) + w.slice(k + 1);
        out.push(words.map(function (x) { return x === w ? nw : x; }).join(' '));
      });
      var dbl = w.match(/([бвгджзклмнпрстфхцчшщ])\1/i);
      if (dbl) out.push(words.map(function (x) { return x === w ? w.replace(dbl[0], dbl[1]) : x; }).join(' '));
    });
    return out;
  }
  function decoyMix(P, t) {
    var ws = String(t).split(' '); if (ws.length < 2) return [];
    var first = ws.slice(0, -1).join(' '), out = [];
    shuffle(P.chars).slice(0, 40).forEach(function (c) { var cw = String(c.name).split(' '); if (cw.length >= 2 && cw[0] !== ws[0]) { var last = cw[cw.length - 1]; if (/^[А-ЯЁ][а-яё-]{2,}$/.test(last)) out.push(first + ' ' + last); } });
    return out.slice(0, 3);
  }
  /* v760: выдуманный вариант делается из того неверного варианта, который он заменяет, а не из правильного ответа.
     Раньше выдумка копировала начало верного имени («Гол Д. Роджер» → «Гол Д. Сатурн»), и верный ответ выдавало сходство вариантов. */
  function addDecoys(q, P) {
    if (!q || !q.opts || q.opts.length < 4 || q.pics || q.subs || q.id === 'char_desc' || q.id === 'arc_who') return;
    var right = q.opts[q.ans]; if (!right || !right.t) return;
    var t = String(right.t).trim(), isChar = !!right.id, isFruit = q.cat === 'fruit' && /\sМи$/.test(t);
    if (!isChar && !isFruit) return;
    var hasNum = /\d/.test(t); if (R() >= (hasNum ? DECOY_NUM : DECOY_ON)) return;
    var real = realNames(); q.opts.forEach(function (o) { real[low(o.t)] = 1; });
    var n = hasNum && R() < .5 ? 2 : 1, done = 0;
    shuffle(q.opts.map(function (o, i) { return i; }).filter(function (i) { return i !== q.ans; })).forEach(function (i) {
      if (done >= n) return;
      var o = q.opts[i], bt = String(o && o.t || '').trim(); if (!bt) return;
      var bn = /\d/.test(bt), bf = q.cat === 'fruit' && /\sМи$/.test(bt);
      if (!o.id && !bf && !(bn && hasNum)) return;
      var pool2 = bn ? decoyNum(bt) : [];
      if (!pool2.length) {
        var groups = [decoyTitle(bt)]; if (o.id) groups.push(decoyMix(P, bt));
        groups = groups.filter(function (g) { return g.length; }); if (!groups.length) return;
        pool2 = shuffle(groups[0].length && R() < .5 ? groups[0] : pick(groups)).concat(shuffle([].concat.apply([], groups)));
      }
      var f = null; pool2.some(function (x) { var k = low(x); if (x !== bt && x !== t && !real[k]) { f = x; return true; } return false; });
      if (!f) return; real[low(f)] = 1; q.opts[i] = { t: f, fake: true }; done++;
    });
  }
  function addHints(q, P) {
    if (!q || !q.opts || q.hint) return;
    var ans = q.opts[q.ans] || {}, at = String(ans.t || '');
    if (q.cat === 'fruit' && q.id !== 'fruit_desc' && !q.pics) {
      var asked = q.id === 'fruit_of_char' && q.q ? [q.q.replace(/^Какой плод съел\s+|\?$/g, '')] : [];
      if (q.id === 'fruit_of_char' || q.id === 'fruit_photo') {
        var any = false;
        q.opts.forEach(function (o) { var f = fruitByName(P, o.t); if (f) { o.sub = ability(P, f, asked); if (o.sub) any = true; } });
        if (any) { q.subs = true; q.subsOpen = q.id === 'fruit_of_char'; }
      }
      var fr = q.rec, tp = val(fr, 'type');
      if (q.id === 'fruit_type') { var ab = ability(P, fr, [fr.name, tp, 'логи', 'зоан', 'парамеци']); if (ab) q.hint = '💡 Что делает плод: ' + esc(ab); }
      else if (tp && q.id !== 'fruit_photo') q.hint = '💡 Тип правильного плода: <b>' + esc(tp) + '</b>';
      else if (q.id === 'fruit_photo' && tp) q.hint = '💡 Тип плода: <b>' + esc(tp) + '</b>';
    } else if (q.cat === 'fruit' && q.id === 'fruit_desc') {
      var t2 = val(q.rec, 'type'); if (t2) q.hint = '💡 Тип плода: <b>' + esc(t2) + '</b>';
    } else if (q.cat === 'story' && q.rec && q.id !== 'arc_saga') {
      var sg = val(q.rec, 'saga'); if (sg && q.id !== 'arc_order') q.hint = '💡 Сага: <b>' + esc(sg) + '</b>';
    } else if (q.cat === 'character' && ans.id && P.byId[ans.id] && q.id !== 'char_status') {
      var st = val(P.byId[ans.id], 'status').split(',')[0].trim(); if (st) q.hint = '💡 Статус: <b>' + esc(st) + '</b>';
    }
    if (!q.hint && at && !/^\d/.test(at) && !q.pics) q.hint = '💡 Ответ начинается на «<b>' + esc(at.charAt(0).toLocaleUpperCase('ru')) + '</b>»' + (at.length > 3 ? ' · ' + at.replace(/\s+/g, '').length + ' букв' : '');
    // Когда подписи-способности уже открыты, отдельная подсказка про способности не нужна.
    if (q.subs && !q.subsOpen && !q.hint) q.hint = '';
    // Способности из подсказки показываем и после ответа — полезно запомнить.
    if (q.id === 'fruit_of_char' || q.id === 'fruit_photo') q.reveal = '';
  }
  function helpHTML(q) {
    var canHint = !!(q.hint || (q.subs && !q.subsOpen)), canCut = q.opts && q.opts.length >= 4, sw = window.__wkQuizSwap, canSwap = false;
    if (!canHint && !canCut && !canSwap) return '';
    return '<div class="wk-qz-help">' + (canHint ? '<button type="button" data-hint>💡 Подсказка</button>' : '') + (canCut ? '<button type="button" data-half title="Убрать два неверных варианта">½ Убрать два</button>' : '') + (canSwap ? '<button type="button" data-swap title="Заменить вопрос на новый из той же категории, за который ещё положена награда. Замены продаются в магазине (Усиления).">🔄 Заменить · ' + (sw.stock() > 0 ? sw.stock() : 'купить 5') + '</button>' : '') + '</div><div class="wk-qz-hint" data-hint-box hidden></div>';
  }
  function bindHelp(host, q) {
    var hb = host.querySelector('[data-hint]'), hf = host.querySelector('[data-half]'), box = host.querySelector('[data-hint-box]');
    if (hb) hb.addEventListener('click', function () {
      if (answered) return; q.helped = true; hb.disabled = true;
      if (q.subs && !q.subsOpen) { var oo = host.querySelector('.wk-qz-opts'); if (oo) oo.classList.add('subs-on'); }
      if (q.hint && box) { box.hidden = false; box.innerHTML = q.hint; }
      try { if (window.__wkHaptic) window.__wkHaptic(6); } catch (e) {}
    });
    if (hf) hf.addEventListener('click', function () {
      if (answered) return; q.helped = true; hf.disabled = true;
      var bs = host.querySelectorAll('.wk-qz-opt'), wrong = [];
      bs.forEach(function (b, k) { if (k !== q.ans) wrong.push(k); });
      shuffle(wrong).slice(0, 2).forEach(function (k) { bs[k].classList.add('is-cut'); bs[k].disabled = true; });
      try { if (window.__wkHaptic) window.__wkHaptic(6); } catch (e) {}
    });
    var sb = host.querySelector('[data-swap]');
    if (sb) sb.addEventListener('click', function () { swapQ(host, q, sb); });
    var z = host.querySelector('[data-zoom]');
    if (z) {
      var open = function () { try { openImageViewer(z.getAttribute('data-zoom')); } catch (e) { window.open(z.getAttribute('data-zoom'), '_blank'); } };
      z.addEventListener('click', open);
      z.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); open(); } });
    }
  }
  function swapQ(host, q, btn) {
    var a = window.__wkQuizSwap; if (answered || swapping || !a) return;
    if (a.stock() < 1) {
      if (!window.confirm('Купить 5 замен вопроса за ' + String(a.price).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' белли?')) return;
      if (!a.buy()) { window.alert('Не хватает белли или уже максимум замен.'); return; }
    }
    swapping = true; btn.disabled = true;
    var P = pool(), list = Q.filter(function (d) { return d.cat === q.cat; }), tries = 0;
    function finish(nq) {
      swapping = false;
      if (!host.isConnected || answered || cur !== q) return;
      if (!nq || !a.use()) { btn.disabled = false; btn.textContent = '🔄 Нет подходящего вопроса'; return; }
      nq.helped = q.helped; recent.unshift(nq.key); recent = recent.slice(0, 40); cur = nq; drawQ(host);
    }
    function attempt() {
      if (tries++ > 40 || !list.length) return finish(null);
      var tot = list.reduce(function (s, d) { return s + d.w; }, 0), r = R() * tot, d0 = list[0];
      for (var j = 0; j < list.length; j++) { r -= list[j].w; if (r <= 0) { d0 = list[j]; break; } }
      var nq = safe(d0, P, null);
      if (!nq || nq.key === q.key || recent.indexOf(nq.key) >= 0 || (a.seen && a.seen(nq.key))) return attempt();
      imgsOk(nq).then(function (ok) { if (ok) finish(nq); else attempt(); });
    }
    attempt();
  }
  function img(src, p, cls) { return '<div class="wk-qz-img ' + (cls || '') + '" data-zoom="' + esc(src) + '" role="button" tabindex="0" title="Открыть картинку целиком" aria-label="Открыть картинку целиком"><span class="wk-qz-blur" style="background-image:url(&quot;' + esc(src) + '&quot;)"></span><img alt="" src="' + esc(src) + '" onerror="this.closest(\'.wk-qz-img\').style.display=\'none\'"><span class="wk-qz-zoom" aria-hidden="true">⤢</span></div>'; }
  function drawQ(host) {
    var q = cur; if (q && !q.__t0) q.__t0 = Date.now();
    if (!q) { host.innerHTML = '<div class="wk-qz-empty">' + (mode() === 'miss' ? 'Ошибок для повторения нет — отлично! 🎉' : (noImg() ? 'Без картинок для этого раздела вопросов пока нет. Выключи режим «Без картинок» или выбери другой раздел.' : 'Для этого раздела пока мало открытых статей. Продвинься по главам или выбери «Всё вперемешку».')) + '</div>'; return; }
    var hasImg = !!q.img;
    host.innerHTML = '<div class="wk-qz-card' + (hasImg ? '' : ' no-img') + (hasImg && q.wide ? ' is-wide' : '') + '">'
      + (hasImg ? img(q.img, q.imgPos, (q.wide ? 'wide ' : '') + (q.contain ? 'contain' : '')) : '')
      + '<div class="wk-qz-body"><div class="wk-qz-kind"><i>' + CAT_ICON[q.cat] + ' ' + esc(CATS[q.cat]) + '</i>' + esc(q.kind) + (q.hard ? ' · сложный' : '') + '</div>'
      + '<h3 class="wk-qz-q">' + esc(q.q) + '</h3>'
      + (q.quote ? '<blockquote class="wk-qz-quote">' + q.quote + '</blockquote>' : '')
      + helpHTML(q)
      + '<div class="wk-qz-opts' + (q.pics ? ' pics' : '') + (q.subs ? ' has-subs' : '') + (q.subsOpen ? ' subs-on' : '') + '">' + q.opts.map(function (o, i) {
        return '<button type="button" class="wk-qz-opt" data-i="' + i + '"><kbd>' + (i + 1) + '</kbd>' + (q.pics ? '<img alt="" src="' + esc(o.img) + '" style="object-position:' + esc(o.pos || '50% 30%') + '">' : '') + '<span>' + esc(o.t) + (o.sub ? '<small class="wk-qz-sub">' + esc(o.sub) + '</small>' : '') + '</span></button>';
      }).join('') + '</div>'
      + '<div class="wk-qz-res" data-res></div>'
      + '<button type="button" class="wk-qz-skip" data-skip>Пропустить →</button></div></div>';
    host.querySelectorAll('.wk-qz-opt').forEach(function (b) { b.addEventListener('click', function () { answer(host, Number(b.getAttribute('data-i'))); }); });
    host.querySelector('[data-skip]').addEventListener('click', next);
    bindHelp(host, q);
  }
  function answer(host, i) {
    if (answered || !cur) return; var bi = host.querySelectorAll('.wk-qz-opt')[i]; if (bi && bi.classList.contains('is-cut')) return; answered = true;
    var q = cur, ok = i === q.ans, prevS = (load().streak | 0), s = record(q, ok), pay = null;
    try { if (ok && window.__wkQuizReward) pay = window.__wkQuizReward({ key: q.key, streak: s.streak, helped: !!q.helped, hard: !!q.hard, ms: Date.now() - (q.__t0 || Date.now()) }); } catch (e) {}
    var btns = host.querySelectorAll('.wk-qz-opt');
    btns.forEach(function (b, k) { b.disabled = true; if (k === q.ans) b.classList.add('is-ok'); else if (k === i) b.classList.add('is-bad'); else b.classList.add('is-dim'); });
    btns.forEach(function (b, k) { var o = q.opts[k]; if (o && o.fake) { var sp = b.querySelector('span'); if (sp) sp.insertAdjacentHTML('beforeend', '<small class="wk-qz-fake">выдуман: ' + (q.cat === 'fruit' ? 'такого плода нет' : 'такого персонажа нет') + '</small>'); } });
    var opts = host.querySelector('.wk-qz-opts'); if (opts) opts.classList.add('answered');
    var res = host.querySelector('[data-res]'); res.className = 'wk-qz-res show ' + (ok ? 'ok' : 'bad');
    var link = q.link || { type: q.type, id: q.rec && q.rec.id };
    res.innerHTML = '<span class="grow">' + (ok ? '✓ Верно!' + (s.streak >= 3 ? ' 🔥 ' + s.streak + ' подряд' : '') + payTxt(pay) : '✗ Правильный ответ: <b>' + esc(q.opts[q.ans].t) + '</b>') + (q.note ? '<br><small>' + esc(q.note) + '</small>' : '') + '</span>'
      + (link.id ? '<button type="button" class="wk-qz-link" data-open>Открыть статью</button>' : '')
      + (!ok && prevS >= 3 && window.__wkQuizSave && window.__wkQuizSave.ready() ? '<button type="button" class="wk-qz-save" data-save>🔥 Спасти серию ×' + prevS + ' · ' + window.__wkQuizSave.price(prevS) + ' ฿</button>' : '') + '<button type="button" class="wk-qz-next" data-next>Дальше →</button>';
    if (q.helped) { var gg = res.querySelector('.grow'); if (gg) gg.insertAdjacentHTML('beforeend', '<br><small class="wk-qz-helped">💡 с подсказкой</small>'); }
    var hp = host.querySelector('.wk-qz-help'); if (hp) hp.querySelectorAll('button').forEach(function (b) { b.disabled = true; });
    var hb = host.querySelector('[data-hint-box]'); if (hb && q.reveal && hb.hidden) { hb.hidden = false; hb.innerHTML = q.reveal; }
    var oo = host.querySelector('.wk-qz-opts.has-subs'); if (oo) oo.classList.add('subs-on');
    var sk = host.querySelector('[data-skip]'); if (sk) sk.remove();
    res.querySelector('[data-next]').addEventListener('click', next);
    var svb = res.querySelector('[data-save]');
    if (svb) svb.addEventListener('click', function () {
      var paid = window.__wkQuizSave.pay(prevS);
      if (!paid) { svb.textContent = 'Не хватает белли'; svb.disabled = true; return; }
      var s2 = load(); s2.streak = prevS; save(s2);
      svb.outerHTML = '<span class="wk-qz-nopay">🔥 Серия ×' + prevS + ' спасена (−' + paid + ' ฿)</span>';
      var te = paneEl && paneEl.querySelector('.wk-qz-today'); if (te) { var td2 = s2.days[today()]; te.innerHTML = 'Сегодня: <b>' + (td2.c + td2.w) + '</b> · верно <b>' + Math.round(td2.c / (td2.c + td2.w) * 100) + '%</b><span class="wk-qz-streak">🔥 ' + s2.streak + ' подряд</span>' + payDay(); }
    });
    var ob = res.querySelector('[data-open]'); if (ob) ob.addEventListener('click', function () { openRec(link); });
    var tdEl = paneEl && paneEl.querySelector('.wk-qz-today'); if (tdEl) { var td = s.days[today()]; tdEl.innerHTML = 'Сегодня: <b>' + (td.c + td.w) + '</b> · верно <b>' + Math.round(td.c / (td.c + td.w) * 100) + '%</b>' + (s.streak >= 3 ? '<span class="wk-qz-streak">🔥 ' + s.streak + ' подряд</span>' : '') + payDay(); }
    res.querySelector('[data-next]').focus({ preventScroll: true });
    try { var rb = res.getBoundingClientRect(); if (rb.bottom > window.innerHeight - 70) window.scrollBy({ top: rb.bottom - window.innerHeight + 90, behavior: 'smooth' }); } catch (e) {}
  }
  function next() { if (!paneEl) return; cur = null; answered = false; render(paneEl); }
  function openRec(l) {
    try {
      if (l.type === 'character') openCharacterArticle(l.id);
      else if (l.type === 'story') openStoryArticle(l.id);
      else if (l.type === 'fruit') openFruitArticle(l.id);
      else if (l.type === 'useful') openUsefulArticle(l.id);
    } catch (e) {}
  }
  document.addEventListener('keydown', function (e) {
    if (!paneEl || paneEl.hidden || !paneEl.isConnected || view !== 'play' || !cur) return;
    var t = e.target; if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
    if (document.querySelector('#wikiEditorOverlay.open')) return;
    if (!answered && /^[1-4]$/.test(e.key)) { var host = paneEl.querySelector('[data-q]'); if (host && Number(e.key) <= cur.opts.length) { e.preventDefault(); answer(host, Number(e.key) - 1); } }
    else if (answered && (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight') && !(t && t.tagName === 'BUTTON' && t.hasAttribute('data-open'))) { e.preventDefault(); next(); }
  });

  /* ---------- v642: экзамены по аркам ---------- */
  var EX_SEC = 15, EX_N = 8, EX_MIN = 5, ex = null, exTimer = 0;
  var EX_MATN = { wood: 'доски', tar: 'смола', rope: 'канаты', canvas: 'парусина', iron: 'железо', bronze: 'бронза' };
  function exStop() { if (exTimer) { clearInterval(exTimer); exTimer = 0; } }
  function exList(P) { return P.arcs.filter(function (a) { return num(val(a, 'chapters')) > 0 && !truthy(a.filler); }).sort(function (a, b) { return num(val(a, 'chapters')) - num(val(b, 'chapters')); }); }
  function examReward(rank, n) {
    var t = n > 1 ? rank / (n - 1) : 0, m = {};
    m.wood = 4 + Math.round(t * 16); m.tar = 3 + Math.round(t * 10);
    if (t > .2) m.rope = 3 + Math.round(t * 10);
    if (t > .35) m.iron = 2 + Math.round(t * 10);
    if (t > .5) m.canvas = 3 + Math.round(t * 8);
    if (t > .65) m.bronze = 1 + Math.round(t * 5);
    return { belli: Math.round((5000 + 45000 * Math.pow(t, 1.3)) / 500) * 500, packs: 1 + Math.floor(t * 2.99), mats: m };
  }
  function exBump(m) { var o = {}; Object.keys(m).forEach(function (k) { o[k] = Math.ceil(m[k] * 1.25) + 1; }); return o; }
  function exMatsTxt(m) { return Object.keys(m).map(function (k) { return EX_MATN[k] + ' ×' + m[k]; }).join(', '); }
  /* v1146: exams are historical snapshots, not the current reader-wide quiz pool. */
  function exRanges1146(v) {
    var out=[], re=/(\d+)\s*(?:[-–—]\s*(\d+))?/g, m;
    v=String(v||'').split('(')[0];
    while ((m=re.exec(v))) { var x=+m[1], y=+(m[2]||m[1]); if(x>0&&y>0)out.push([Math.min(x,y),Math.max(x,y)]); }
    return out;
  }
  function exHas1146(r,n) { return n>0&&r.some(function(v){return n>=v[0]&&n<=v[1];}); }
  function exLast1146(r) { return r.reduce(function(n,v){return Math.max(n,v[1]);},0); }
  function exFirst1146(r) { return r.reduce(function(n,v){return !n?v[0]:Math.min(n,v[0]);},0); }
  function exScope1146(P,a) {
    var ch=exRanges1146(val(a,'chapters')), ep=exRanges1146(val(a,'episodes')), nm=low(a.name), id=String(a.id), lastCh=exLast1146(ch), lastEp=exLast1146(ep);
    function matches(r,cf,ef) {
      if(!r)return false;
      var c=num(val(r,cf)), e=num(val(r,ef)), mn=low(val(r,'arc')), an=low(val(r,'arc_anime'));
      // Manga and anime coordinates are separate. A contradictory explicit tag is not evidence.
      if(c&&ch.length)return exHas1146(ch,c)&&(!mn||mn===nm);
      if(mn)return mn===nm;
      if(e&&ep.length)return exHas1146(ep,e)&&(!an||an===nm);
      return !!an&&an===nm;
    }
    function before(r,cf,ef) {
      var c=num(val(r,cf)), e=num(val(r,ef));
      if(c&&lastCh)return c<=lastCh;
      if(e&&lastEp)return e<=lastEp;
      var nm0=low(val(r,'arc'))||low(val(r,'arc_anime'));
      return !!nm0&&P.arcs.some(function(x){var end=exLast1146(exRanges1146(val(x,'chapters')));return low(x.name)===nm0&&end>0&&end<=lastCh;});
    }
    var ids=new Set(jsonList(a.characters)), members=[], texts=new Map(), byId=Object.create(null), known=[];
    P.chars.forEach(function(c){
      var all=[];try{all=(window.__wikiCharacterArcs?window.__wikiCharacterArcs(c):[])||[];}catch(e){}
      var local=all.filter(function(x){return x&&String(x.id)===id;});
      var ct=local.filter(function(x){return typeof x.text==='string'&&x.text.length>50;});
      // Explicit biographies and membership can establish participation even for earlier debutants.
      var debut=matches(c,'chapter','episode'), member=ids.has(String(c.id))||debut||local.length>0;
      if(member){members.push(c);texts.set(c,ct);}
      if(member||before(c,'chapter','episode')){known.push(c);byId[c.id]=c;}
    });
    var fruits=P.fruits.filter(function(f){return matches(f,'appearance','episode');});
    var rewards=P.rewards.filter(function(r){return !!P.byId[r.character_id]&&matches(r,'appearance_chapter','appearance_episode');});
    return {ch:ch,ep:ep,matches:matches,members:members,texts:texts,known:known,byId:byId,fruits:fruits,rewards:rewards};
  }
  function exQs(P, a) {
    var S=exScope1146(P,a), jobs=[], memberIds=new Set(S.members.map(function(c){return String(c.id);})), nm=a.name;
    function add(kind,cat,rec,question,o,extra){
      if(!o)return;
      var q=Object.assign({id:kind,cat:cat,rec:rec,q:question,opts:o.opts,ans:o.ans,examArc:String(a.id)},extra||{});
      if(noImg()&&hasPics(q))return;
      jobs.push(q);
    }
    function charChoices(c,list){return options(charOpt(c),list.filter(function(x){return x!==c;}).map(charOpt));}
    var portraits=[], nonmembers=S.known.filter(function(x){return !memberIds.has(String(x.id))&&!arcMember1149(x,a);});
    S.members.forEach(function(c){
      var label=' (арка «'+nm+'»)', ct=S.texts.get(c)||[];
      ct.forEach(function(it){var h=descriptionQuote1149(c,it);if(h)add('char_desc','character',c,'Кто это?'+label,descriptionOptions1149(c,it,a,nonmembers,true),{quote:h});});
      var photos=[];try{var ph=raw(c).arc_photos;photos=Array.isArray(ph)?ph:JSON.parse(ph||'[]');}catch(e){}
      var localPhotos=Array.isArray(photos)?photos.filter(function(x){return x&&String(x.arc)===String(a.id)&&/^(https?:\/\/|data:image\/)/i.test(String(x.u||'').trim())&&(!window.__wikiPhotoOpen||window.__wikiPhotoOpen(x))&&(!num(x.ch)||exHas1146(S.ch,num(x.ch)))&&(!num(x.ep)||!S.ep.length||exHas1146(S.ep,num(x.ep)));}):[];
      localPhotos.forEach(function(x){
        portraits.push({c:c,u:String(x.u).trim(),pos:(x.x==null||x.x===''?50:x.x)+'% '+(x.y==null||x.y===''?35:x.y)+'%'});
        add('char_photo','character',c,'Как зовут этого персонажа?'+label,charChoices(c,S.known),{img:String(x.u).trim(),imgPos:(x.x==null||x.x===''?50:x.x)+'% '+(x.y==null||x.y===''?35:x.y)+'%'});
      });
      // First-appearance questions use the arc, never its numeric coordinates.
      if(S.matches(c,'chapter','episode')){
        // The schema labels the raw person_link as the first-appearance photo; the visible proxy may show a later photo.
        var orig=raw(c);if(!localPhotos.length&&!fspoil(c,'person_link')&&orig&&/^(https?:\/\/|data:image\/)/i.test(String(orig.person_link||'').trim())){var u=String(orig.person_link).trim(),pp=pos(orig,'person_');portraits.push({c:c,u:u,pos:pp});add('char_photo','character',c,'Как зовут этого персонажа?'+label,charChoices(c,S.known),{img:u,imgPos:pp});}
        var earlier=S.known.filter(function(x){var ch=num(val(x,'chapter')),ep=num(val(x,'episode'));return !S.matches(x,'chapter','episode')&&((ch&&exFirst1146(S.ch)&&ch<exFirst1146(S.ch))||(!ch&&ep&&exFirst1146(S.ep)&&ep<exFirst1146(S.ep)));});
        add('char_arc','character',c,'Кто впервые появляется в арке «'+nm+'»?',charChoices(c,earlier));
      }
      add('arc_who','story',a,'Кто из них появляется в арке «'+nm+'»?',charChoices(c,nonmembers));
    });
    // Reverse picture questions compensate for removed memorization questions using only verified local portraits.
    var owners=new Map();portraits.forEach(function(p){if(!owners.has(p.u))owners.set(p.u,new Set());owners.get(p.u).add(String(p.c.id));});
    // A reused URL cannot identify a unique character.
    jobs=jobs.filter(function(q){return q.id!=='char_photo'||(owners.has(q.img)&&owners.get(q.img).size===1);});
    var unique=new Map();shuffle(portraits).forEach(function(p){if(owners.get(p.u).size===1&&!unique.has(String(p.c.id)))unique.set(String(p.c.id),p);});
    var pics=Array.from(unique.values());pics.forEach(function(p){
      function op(x){return {t:x.c.name,id:x.c.id,img:x.u,pos:x.pos};}
      add('char_pics','character',p.c,'Где здесь '+p.c.name+'? (арка «'+nm+'»)',options(op(p),pics.filter(function(x){return x!==p;}).map(op)),{pics:true});
    });
    S.fruits.forEach(function(f){
      // Fruit identity/type is attached to its own appearance. Current owner and biography are not historical facts.
      if(url(f,'image'))add('fruit_photo','fruit',f,'Как называется этот плод? (арка «'+nm+'»)',options({t:f.name},S.fruits.filter(function(x){return x!==f;}).map(function(x){return {t:x.name};})),{img:url(f,'image'),imgPos:pos(f),contain:true});
      var tp=val(f,'type');if(tp)add('fruit_type','fruit',f,'К какому типу относится «'+f.name+'»? (арка «'+nm+'»)',options({t:tp},['Парамеция','Логия','Зоан','Мифический Зоан','Древний Зоан'].map(function(t){return {t:t};})));
    });
    S.rewards.forEach(function(r){
      var c=P.byId[r.character_id], n=Number(r.reward);if(!c||!(n>0))return;
      var amounts=S.rewards.filter(function(x){return Number(x.reward)!==n;}).map(function(x){return Number(x.reward);}).concat([n*2,Math.round(n/2),n*3,Math.round(n*1.5)]);
      if(!S.rewards.some(function(x){return x.character_id===r.character_id&&Number(x.reward)!==n;}))add('rw_amount','reward',r,'Какую награду назначили за голову '+c.name+' в арке «'+nm+'»?',options({t:money(n)},amounts.filter(function(x){return x>0;}).map(function(x){return {t:money(x)};})));
      var same=S.rewards.filter(function(x){return Number(x.reward)===n;});
      if(same.every(function(x){return x.character_id===r.character_id;}))add('rw_whose','reward',r,'За чью голову назначили '+money(n)+' в арке «'+nm+'»?',charChoices(c,S.known));
    });
    var out=[], seen=new Set(), per=Object.create(null), recs=new Set(), ordered=shuffle(jobs);
    function take(q,cap){
      if(out.length>=EX_N||(per[q.id]||0)>=cap)return;
      var k=q.q+'|'+q.opts[q.ans].t,rk=q.id+':'+q.rec.id;
      if(seen.has(k)||(q.id!=='arc_who'&&recs.has(rk)))return;
      seen.add(k);recs.add(rk);per[q.id]=(per[q.id]||0)+1;out.push(q);
    }
    ordered.forEach(function(q){take(q,3);});
    if(out.length<EX_N)ordered.forEach(function(q){take(q,EX_N);});
    return out;
  }
  function exDone() { return window.__wkExam ? window.__wkExam.stats() : { n: 0, p: 0 }; }
  /* v1149: open now or return to the exam list later; rewards stay on the cloud exam record. */
  function examPackButton1149(preferred){return '<button type="button" class="wk-qz-next" data-ex-pack1149="'+esc(preferred||'')+'" hidden>Открыть наградной набор</button>';}
  function paintExamPacks1149(root){
    var buttons=(root||document).querySelectorAll('[data-ex-pack1149]');if(!buttons.length)return;
    var X=window.__wkExam;
    buttons.forEach(function(b){var id=b.getAttribute('data-ex-pack1149'),n=X&&X.pending?X.pending(id):0;b.hidden=!n;b.disabled=!(X&&X.ready()&&X.openPack);b.textContent=(id?'Забрать набор':'Открыть наградной набор')+(n>1?' · '+n+' шт.':'');});
  }
  function bindExamPacks1149(box){
    box.querySelectorAll('[data-ex-pack1149]').forEach(function(b){b.addEventListener('click',function(){var X=window.__wkExam;if(!X||!X.openPack||b.disabled)return;b.disabled=true;X.openPack(b.getAttribute('data-ex-pack1149'),function(){paintExamPacks1149(box);});});});
    paintExamPacks1149(box);
  }
  window.addEventListener('wk-exam-pack-change1149',function(){paintExamPacks1149();});
  window.addEventListener('wk-deck-changed',function(){paintExamPacks1149();});
  function drawExam(box) {
    exStop(); ex = null;
    var P = pool(), list = exList(P), X = window.__wkExam, ready = !!(X && X.ready()), st = X ? X.stats() : { n: 0, p: 0 }, N = list.length;
    var row = function (a, rank, open) {
      var rw = examReward(rank, N), done = X && X.claimed(a.id), info = X && X.info ? X.info(a.id) : null, perfect = !!(info && info.p), medal = perfect ? ' <span class="wk-ex-medal" title="Идеально сданный экзамен" aria-label="Идеально сданный экзамен">🏅</span>' : '';
      return '<article class="wk-ex-r' + (open ? '' : ' lock') + '"><div class="wk-ex-n"><b>' + esc(a.name) + medal + '</b><small>' + esc(val(a, 'saga') || '') + ' · гл. ' + num(val(a, 'chapters')) + '</small></div><div class="wk-ex-rw"><small>' + (done ? '✓ Награда получена' + (perfect ? ' · идеально' : '') : 'Награда: <b>' + money(rw.belli) + '</b>, набор карточек ×' + rw.packs + ', ' + exMatsTxt(rw.mats)) + '</small></div>' +
        (open ? '<button type="button" class="' + (done ? 'wk-ex-retake' : 'wk-qz-next') + '" data-ex-go="' + esc(a.id) + '">' + (done ? 'Пересдать без награды' : 'Начать') + '</button>' : '<small class="wk-ex-lk">🔒 арка ещё не пройдена</small>') + '<div class="wk-ex-recover1158">'+examPackButton1149(a.id)+'</div></article>';
    };
    var op = [], lk = []; list.forEach(function (a, i) { (arcDone(a.id) ? op : lk).push(row(a, i, arcDone(a.id))); });
    box.innerHTML = '<div class="wk-ex"><div class="wk-ex-top"><div class="wk-ex-st"><small>Сдано экзаменов</small><b>' + st.n + ' из ' + N + '</b></div><div class="wk-ex-st"><small>Без единой ошибки</small><b>' + st.p + '</b></div></div>' +
      '<p class="wk-ex-hint">Экзамен — это ' + EX_N + ' вопросов по одной арке (не менее ' + EX_MIN + ', если данных мало). Вопросы из других арок не добавляются. Доступен, когда арка пройдена по прогрессу. На каждый ответ даётся ' + EX_SEC + ' секунд: не успел — вопрос считается проваленным. Ошибочные вопросы придётся отметить заново, пока все ответы не станут верными. Награда выдаётся один раз за арку и приходит сама, сразу после сдачи, забирать её не нужно: белли идут в «Колоду», материалы в трюм «Верфи», а наградные наборы открываются отдельной кнопкой. За ранее сданные экзамены недополученные наборы также доступны здесь, без пересдачи. Чем дальше арка, тем она больше. Идеальная сдача с первого раза даёт ещё +1 000 ฿ и больше материалов. Пересдать можно, но уже без награды.' + (ready ? '' : ' <b>Чтобы получать награды, войди в облако под своим именем.</b>') + '</p>' +
      '<div class="wk-ex-fa" style="justify-content:flex-start;margin:0 0 12px">'+examPackButton1149('')+'</div>'+
      (op.length ? '<div class="wk-ex-l">' + op.join('') + '</div>' : '<div class="wk-qz-empty">Пока ни одна арка не пройдена по прогрессу. Отметь прогресс в настройках, и экзамены появятся.</div>') +
      (lk.length ? '<details class="wk-ex-lkd"><summary>Закрытые арки: ' + lk.length + '</summary><div class="wk-ex-l">' + lk.join('') + '</div></details>' : '') + '</div>';
    box.querySelectorAll('[data-ex-go]').forEach(function (b) { b.addEventListener('click', function () { exStart(box, b.getAttribute('data-ex-go')); }); });
    bindExamPacks1149(box);
  }
  function exStart(box, id) {
    var P = pool(), list = exList(P), a = list.filter(function (x) { return x.id === id; })[0]; if (!a) return;
    if (!arcDone(a.id)) return;
    var qs = exQs(P, a);
    if (qs.length < EX_MIN) { var msg='<p class="wk-ex-err">По арке «' + esc(a.name) + '» пока слишком мало вопросов (' + qs.length + ' из необходимых ' + EX_MIN + '). Вопросы из других арок не добавляются.'+(noImg()?' Отключи режим «Без картинок» во вкладке «Вопросы», чтобы добавить вопросы с изображениями.':'')+'</p>', hint=box.querySelector('.wk-ex-hint'), old=box.querySelector('.wk-ex-err'); if(old)old.remove(); if(hint)hint.insertAdjacentHTML('afterend',msg); else { drawExam(box); var h=box.querySelector('.wk-ex-hint'); if(h)h.insertAdjacentHTML('afterend',msg); } return; }
    ex = { a: a, rank: list.indexOf(a), N: list.length, main: qs, redo: [], phase: 'main', idx: 0, errs: 0, answered: false };
    exShow(box);
  }
  function exShow(box) {
    exStop(); var L = ex.phase === 'main' ? ex.main : ex.redo;
    if (ex.idx >= L.length) { if (ex.phase === 'main' && ex.redo.length) { ex.phase = 'redo'; ex.idx = 0; L = ex.redo; } else { exFinish(box); return; } }
    var q = L[ex.idx]; ex.answered = false;
    if (ex.phase === 'redo') { var c = q.opts[q.ans]; q.opts = shuffle(q.opts.slice()); q.ans = q.opts.indexOf(c); }
    var hasImg = !!q.img, total = ex.phase === 'main' ? ex.main.length : ex.redo.length;
    box.innerHTML = '<div class="wk-ex"><div class="wk-ex-bar"><span>' + (ex.phase === 'main' ? 'Экзамен: «' + esc(ex.a.name) + '»' : 'Работа над ошибками') + ' · вопрос ' + (ex.idx + 1) + ' из ' + total + '</span><b data-ex-sec>' + EX_SEC + '</b></div><div class="wk-ex-tm"><i data-ex-tm></i></div>' +
      '<div class="wk-qz-card' + (hasImg ? '' : ' no-img') + (hasImg && q.wide ? ' is-wide' : '') + '">' + (hasImg ? img(q.img, q.imgPos, (q.wide ? 'wide ' : '') + (q.contain ? 'contain' : '')) : '') +
      '<div class="wk-qz-body"><h3 class="wk-qz-q">' + esc(q.q) + '</h3>' + (q.quote ? '<blockquote class="wk-qz-quote">' + q.quote + '</blockquote>' : '') +
      '<div class="wk-qz-opts' + (q.pics ? ' pics' : '') + '">' + q.opts.map(function (o, i) { return '<button type="button" class="wk-qz-opt" data-i="' + i + '"><kbd>' + (i + 1) + '</kbd>' + (q.pics ? '<img alt="" src="' + esc(o.img) + '" style="object-position:' + esc(o.pos || '50% 30%') + '">' : '<span>' + esc(o.t) + '</span>') + '</button>'; }).join('') + '</div><div class="wk-qz-res" data-res></div></div></div></div>';
    box.querySelectorAll('.wk-qz-opt').forEach(function (b) { b.addEventListener('click', function () { exAns(box, Number(b.getAttribute('data-i'))); }); });
    var t0 = Date.now(), bar = box.querySelector('[data-ex-tm]'), sec = box.querySelector('[data-ex-sec]');
    exTimer = setInterval(function () { var left = EX_SEC * 1000 - (Date.now() - t0); if (!bar || !bar.isConnected) { exStop(); return; } bar.style.width = Math.max(0, left / (EX_SEC * 10)) + '%'; sec.textContent = Math.max(0, Math.ceil(left / 1000)); if (left <= 0) exAns(box, -1); }, 100);
  }
  function exAns(box, i) {
    if (!ex || ex.answered) return; ex.answered = true; exStop();
    var L = ex.phase === 'main' ? ex.main : ex.redo, q = L[ex.idx], ok = i === q.ans;
    if (!ok) { ex.redo.push(q); if (ex.phase === 'main') ex.errs++; }
    box.querySelectorAll('.wk-qz-opt').forEach(function (b, k) { b.disabled = true; if (k === q.ans) b.classList.add('is-ok'); else if (k === i) b.classList.add('is-bad'); else b.classList.add('is-dim'); });
    var res = box.querySelector('[data-res]'); res.className = 'wk-qz-res show ' + (ok ? 'ok' : 'bad');
    res.innerHTML = '<span class="grow">' + (ok ? '✓ Верно!' : (i < 0 ? '⏱ Время вышло. ' : '✗ ') + 'Правильный ответ: <b>' + esc(q.opts[q.ans].t) + '</b>. Этот вопрос придётся отметить ещё раз.') + '</span><button type="button" class="wk-qz-next" data-next>Дальше →</button>';
    var nb = res.querySelector('[data-next]'); nb.addEventListener('click', function () { ex.idx++; exShow(box); }); nb.focus({ preventScroll: true });
  }
  function exFinish(box) {
    exStop(); var a = ex.a, perfect = ex.errs === 0, X = window.__wkExam, rw = examReward(ex.rank, ex.N), claimed = X && X.claimed(a.id), res = null, msg;
    if (X && X.ready() && !claimed) res = X.grant({ arc: a.id, arcName: a.name, belli: rw.belli + (perfect ? 1000 : 0), packs: rw.packs, mats: perfect ? exBump(rw.mats) : rw.mats, perfect: perfect });
    if (res) msg = '<b>Награда получена:</b> ' + money(res.belli) + ', набор карточек ×' + res.packs + ', ' + exMatsTxt(res.mats) + '. Белли уже в «Колоде», материалы в трюме «Верфи». Наградные наборы можно открыть сейчас или позднее в списке экзаменов.' + (perfect ? ' Идеально, с первого раза: бонус учтён!' : ' Идеальная сдача дала бы ещё +1 000 ฿ и больше материалов.');
    else if (claimed) msg = 'Награда за эту арку уже была получена раньше, так что пересдача без награды.';
    else msg = 'Награды не будет: для неё нужен вход в облако под своим именем.';
    box.innerHTML = '<div class="wk-ex"><div class="wk-ex-fin ' + (perfect ? 'perfect' : '') + '"><h3>' + (perfect ? '🏆 Экзамен сдан идеально' : '🎓 Экзамен сдан') + '</h3><p>Арка «' + esc(a.name) + '». С первого раза верно ' + (ex.main.length - ex.errs) + ' из ' + ex.main.length + '.</p><p>' + msg + '</p><div class="wk-ex-fa">'+examPackButton1149(a.id)+'<button type="button" class="wk-qz-next" data-ex-back>К списку экзаменов</button><button type="button" class="wk-ex-retake" data-ex-again>Пересдать без награды</button></div></div></div>';
    bindExamPacks1149(box);
    box.querySelector('[data-ex-back]').addEventListener('click', function () { drawExam(box); });
    box.querySelector('[data-ex-again]').addEventListener('click', function () { exStart(box, a.id); });
    if (res) { try { if (window.txToast) window.txToast('Экзамен сдан: +' + money(res.belli)); } catch (e) {} }
  }
  /* ---------- Экран статистики ---------- */
  function color(p) { return p == null ? '#475569' : p >= 80 ? '#22c55e' : p >= 60 ? '#84cc16' : p >= 40 ? '#eab308' : '#ef4444'; }
  function drawStats(box, s) {
    var t = totals(s), all = t[0] + t[1], days = Object.keys(s.days).sort();
    if (!all) { box.innerHTML = '<div class="wk-qz-empty">Пока нет ответов. Открой «🧠 Вопросы» — статистика начнёт копиться с первого ответа.</div>'; return; }
    var last7 = days.filter(function (d) { return d >= today(new Date(Date.now() - 6 * 864e5)); });
    var a7 = last7.reduce(function (a, d) { a[0] += s.days[d].c; a[1] += s.days[d].w; return a; }, [0, 0]);
    var half = Math.max(1, Math.floor(days.length / 2));
    function acc(list) { var c = 0, w = 0; list.forEach(function (k) { c += s.days[k].c; w += s.days[k].w; }); return c + w ? Math.round(c / (c + w) * 100) : null; }
    var early = days.length >= 2 ? acc(days.slice(0, half)) : null, late = days.length >= 2 ? acc(days.slice(-half)) : null, delta = early != null && late != null ? late - early : null;
    var h = '<div class="wk-qz-stats"><div class="wk-qz-tiles">'
      + tile('Всего ответов', all, days.length + ' ' + plural(days.length, 'день', 'дня', 'дней'))
      + tile('Верно', pct(t) + '%', t[0] + ' из ' + all)
      + tile('Неверно', t[1], Math.round(t[1] / all * 100) + '%')
      + tile('За 7 дней', a7[0] + a7[1] ? pct(a7) + '%' : '—', (a7[0] + a7[1]) + ' ответов')
      + tile('Рекорд серии', '🔥 ' + s.best, delta == null ? 'сейчас ' + s.streak : '<span class="' + (delta >= 0 ? 'up' : 'down') + '">' + (delta >= 0 ? '▲ +' : '▼ ') + delta + '% к началу</span>')
      + '</div>';
    h += '<h3>По дням</h3>' + dayChart(s, days, box.clientWidth);
    h += '<h3>Знание по разделам</h3><div class="wk-qz-cats">' + Object.keys(CATS).map(function (k) {
      var p = s.cat[k], v = pct(p), n = p ? p[0] + p[1] : 0;
      return '<div class="wk-qz-cat"><span>' + CAT_ICON[k] + ' Знание: ' + esc(CATS[k].toLocaleLowerCase('ru')) + '</span><b style="color:' + color(v) + '">' + (v == null ? '—' : v + '%') + '</b><div class="wk-qz-bar"><i style="width:' + (v || 0) + '%;background:' + color(v) + '"></i></div><small>' + (n ? p[0] + ' верно из ' + n : 'ещё не было вопросов') + '</small></div>';
    }).join('') + '</div>';
    var rows = Q.map(function (d) { var p = s.qt[d.id]; return { d: d, p: p, v: pct(p), n: p ? p[0] + p[1] : 0 }; }).filter(function (x) { return x.n; }).sort(function (a, b) { return a.v - b.v; });
    h += '<h3>По типам вопросов</h3><table class="wk-qz-table"><thead><tr><th>Вопрос</th><th>Раздел</th><th class="n">Ответов</th><th class="n">Верно</th></tr></thead><tbody>'
      + rows.map(function (x) { return '<tr><td>' + esc(x.d.name) + '</td><td>' + CAT_ICON[x.d.cat] + ' ' + esc(CATS[x.d.cat]) + '</td><td class="n">' + x.n + '</td><td class="n"><span class="pc" style="color:' + color(x.v) + '">' + x.v + '%</span></td></tr>'; }).join('') + '</tbody></table>';
    h += '<button type="button" class="wk-qz-reset" data-reset>Сбросить мою статистику опросов</button></div>';
    box.innerHTML = h;
    var rb = box.querySelector('[data-reset]');
    rb.addEventListener('click', function () {
      if (rb.getAttribute('data-c') !== '1') { rb.setAttribute('data-c', '1'); rb.textContent = 'Точно сбросить? Нажми ещё раз'; setTimeout(function () { if (rb.isConnected) { rb.removeAttribute('data-c'); rb.textContent = 'Сбросить мою статистику опросов'; } }, 3500); return; }
      save(norm({})); render(paneEl);
    });
  }
  
  function tile(l, v, sub) { return '<div class="wk-qz-tile"><small>' + l + '</small><b>' + v + '</b><span>' + sub + '</span></div>'; }
  // Столбики: верно / неверно за день; линия — % верных (сглаженная по 3 дням)
  function dayChart(s, days, width) {
    var start = days.length ? new Date(days[0] + 'T12:00:00') : new Date(), end = new Date();
    var span = Math.round((end - start) / 864e5) + 1, N = Math.max(7, Math.min(45, span));
    var list = []; for (var i = N - 1; i >= 0; i--) { var d = today(new Date(Date.now() - i * 864e5)); list.push({ d: d, v: s.days[d] || null }); }
    var W = Math.max(320, Math.min(1400, (width || 760) - 30)), H = W < 500 ? 190 : 230, L = 34, Rr = 34, T = 14, B = 34, cw = (W - L - Rr) / N, bw = Math.max(4, Math.min(22, cw * 0.62));
    var mx = Math.max(4, Math.max.apply(null, list.map(function (x) { return x.v ? x.v.c + x.v.w : 0; })));
    var y = function (v) { return T + (H - T - B) * (1 - v / mx); }, yp = function (p) { return T + (H - T - B) * (1 - p / 100); };
    var g = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Ответы по дням">';
    [0, 50, 100].forEach(function (p) { g += '<line x1="' + L + '" x2="' + (W - Rr) + '" y1="' + yp(p) + '" y2="' + yp(p) + '" stroke="rgba(255,255,255,.07)"/><text x="' + (W - Rr + 6) + '" y="' + (yp(p) + 4) + '" fill="#a78bfa" font-size="11">' + p + '%</text>'; });
    g += '<text x="' + (L - 6) + '" y="' + (y(mx) + 4) + '" fill="#64748b" font-size="11" text-anchor="end">' + mx + '</text><text x="' + (L - 6) + '" y="' + (y(0) + 4) + '" fill="#64748b" font-size="11" text-anchor="end">0</text>';
    var pts = [];
    list.forEach(function (x, i) {
      var cx = L + cw * i + cw / 2;
      if (x.v) {
        var yc = y(x.v.c), yw = y(x.v.c + x.v.w);
        g += '<rect x="' + (cx - bw / 2) + '" y="' + yc + '" width="' + bw + '" height="' + (y(0) - yc) + '" rx="2" fill="#22c55e" opacity=".85"><title>' + x.d + ': верно ' + x.v.c + ', неверно ' + x.v.w + '</title></rect>';
        if (x.v.w) g += '<rect x="' + (cx - bw / 2) + '" y="' + yw + '" width="' + bw + '" height="' + (yc - yw) + '" rx="2" fill="#ef4444" opacity=".8"><title>' + x.d + ': верно ' + x.v.c + ', неверно ' + x.v.w + '</title></rect>';
        // сглаживание по последним 3 дням с ответами
        var c = 0, w = 0, k = 0; for (var j = i; j >= 0 && k < 3; j--) if (list[j].v) { c += list[j].v.c; w += list[j].v.w; k++; }
        pts.push([cx, yp(c / (c + w) * 100), Math.round(c / (c + w) * 100)]);
      }
      if (N <= 14 || i % Math.ceil(N / 10) === 0 || i === N - 1) g += '<text x="' + cx + '" y="' + (H - B + 16) + '" fill="#64748b" font-size="10.5" text-anchor="middle">' + x.d.slice(8) + '.' + x.d.slice(5, 7) + '</text>';
    });
    if (pts.length > 1) g += '<polyline fill="none" stroke="#a78bfa" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" points="' + pts.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ') + '"/>';
    pts.forEach(function (p) { g += '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="3.5" fill="#a78bfa"><title>' + p[2] + '% верных (среднее за 3 дня с ответами)</title></circle>'; });
    g += '</svg>';
    return '<div class="wk-qz-chart">' + g + '<div class="lg"><span><i style="background:#22c55e"></i>верно</span><span><i style="background:#ef4444"></i>неверно</span><span><i style="background:#a78bfa"></i>% верных (среднее за 3 дня)</span></div></div>';
  }

  /* ---------- Вкладка в Каюте ---------- */
  function reg() {
    if (typeof window.__wikiRegisterCabinTab !== 'function') return false;
    window.__wikiRegisterCabinTab({ key: 'quiz', icon: '🧠', label: 'Опросы', pane: 'wkCabinPaneQuiz', render: render });
    return true;
  }
  if (!reg()) { var tries = 0, tm = setInterval(function () { if (reg() || ++tries > 40) clearInterval(tm); }, 250); }
  window.__wikiQuizDebug = { pool: pool, gen: function (id) { var d = Q.find(function (x) { return x.id === id; }); return d ? safe(d, pool(), null) : null; }, types: Q };
})();
