/* wk-static-js v1808: wk-rel-js (v1114 + batched ring reads) */

(function () {
  'use strict'; var canEdit = __wkU.canEdit; var url = __wkU.validUrl; var esc = __wkU.esc;
  
  var GC = {}, GT = 0;
  function G(name) {
    var now = Date.now(); if (now - GT > 1200) { GC = {}; GT = now; }
    if (GC[name]) return GC[name];
    var v; try { v = window.eval('typeof ' + name + '!=="undefined"&&Array.isArray(' + name + ')?' + name + ':[]'); } catch (e) { v = []; }
    return (GC[name] = v);
  }
  var COLL = { character: 'characters', story: 'storyArcs', fruit: 'fruits', useful: 'usefulArticles' };
  var TLABEL = { character: 'персонаж', story: 'арка', fruit: 'плод', useful: 'статья' };
  function all(t) { return G(COLL[t]); }
  function find(t, id) { var l = all(t); for (var i = 0; i < l.length; i++) if (String(l[i].id) === String(id)) return l[i]; return null; }
  function findAny(id) { var ts = ['character', 'story', 'fruit', 'useful']; for (var i = 0; i < ts.length; i++) { var r = find(ts[i], id); if (r) return { type: ts[i], rec: r }; } return null; }
  function hid(r, t) { try { return window.__wikiIsSpoilerActive ? !!window.__wikiIsSpoilerActive(r, t) : false; } catch (e) { return false; } }
  
  function imgOf(t, r) { return url(t === 'character' ? r.person_link : r.image); }
  function posOf(t, r) { return t === 'character' ? (r.person_image_position_x || 50) + '% ' + (r.person_image_position || 50) + '%' : (r.image_position_x || 50) + '% ' + (r.image_position || 50) + '%'; }
  function ids(v) { if (!v) return []; if (!Array.isArray(v)) v = String(v).split(/[,;\n]+/); return v.map(function (x) { return String(x).trim(); }).filter(Boolean); }
  
  function raw(t, id) { try { return (window.__wikiRawRecord && window.__wikiRawRecord(t, id)) || {}; } catch (e) { return {}; } }
  function curArt() { var st = null; try { st = window.eval('appArticleState'); } catch (e) {} return st && COLL[st.type] ? { type: st.type, id: String(st.id) } : null; }
  function toast(t) { var n = document.createElement('div'); n.className = 'wk-qe-toast'; n.setAttribute('role', 'status'); n.textContent = t; document.body.appendChild(n); setTimeout(function () { n.remove(); }, 2400); }
  function openArt(t, id) { try { window.openArticleByType(t, id, ''); } catch (e) { console.warn(e); } }

  /* ================= Подписи связей ================= */
  var PRESETS = ['друг', 'товарищ по команде', 'капитан', 'член экипажа', 'наставник', 'ученик', 'соперник', 'враг', 'союзник', 'семья', 'брат', 'сестра', 'отец', 'сын', 'любовь', 'начальник', 'подчинённый'];
  var SYM = /^(друг|товарищ|соперник|враг|союзник|семья|брат|сестра|напарник|накама|любовь)/i;
  var CATS = {
    family: { c: '#f472b6', n: 'Семья' },
    rival: { c: '#f87171', n: 'Соперники и враги' },
    hier: { c: '#fbbf24', n: 'Наставники и иерархия' },
    ally: { c: '#34d399', n: 'Друзья и союзники' },
    other: { c: '#94a3b8', n: 'Прочее' }
  };
  function catOf(l) {
    l = String(l || '').toLowerCase();
    if (/семь|брат|сестр|отец|мать|сын|дочь|дед|бабуш|муж|жена|родствен/.test(l)) return 'family';
    if (/соперн|враг|против|убий|охотник|угроз|недруг/.test(l)) return 'rival';
    if (/наставн|учител|ученик|учени|мастер|тренер|капитан|помощник|подчин|командир|начальник|босс|член экипаж|штурман|повар|адмирал/.test(l)) return 'hier';
    if (/друг|товарищ|накама|союзн|партн|команд|соратн|любов|симпат|напарник|экипаж/.test(l)) return 'ally';
    return 'other';
  }
  function parseLabels(s) {
    var o = {}; if (!s) return o;
    if (typeof s === 'object') return s;
    String(s).split(';').forEach(function (p) { var i = p.indexOf('='); if (i > 0) { var k = p.slice(0, i).trim(), v = p.slice(i + 1).trim(); if (k && v) o[k] = v; } });
    return o;
  }
  function dumpLabels(o) { return Object.keys(o).filter(function (k) { return o[k]; }).map(function (k) { return k + '=' + o[k]; }).join(';'); }
  function clean(v) { return String(v || '').replace(/[;=\n\r]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 40); }
  window.__wkRelLabel = function (rec, tid) {
    if (!rec) return '';
    var own = parseLabels(rec.rel_labels)[String(tid)];
    if (own) return own;
    var o = findAny(tid); if (!o) return '';
    var back = parseLabels(o.rec.rel_labels)[String(rec.id)];
    return back && SYM.test(back) ? back : '';
  };

  function nodeLabelPass(svg, art) {
    if (svg.getAttribute('data-wk-lbl') === '1') return;
    svg.setAttribute('data-wk-lbl', '1');
    var rec = find(art.type, art.id); if (!rec) return;
    var used = {}, NS = 'http://www.w3.org/2000/svg', pills = [];
    svg.querySelectorAll('g.wk-rel-node:not(.is-center):not(.is-outer)[data-type="character"]').forEach(function (g) {
      var id = g.getAttribute('data-id'), lab = window.__wkRelLabel(rec, id); if (!lab) return;
      var cat = catOf(lab), k = g.getAttribute('data-k');
      g.setAttribute('data-wk-cat', cat); used[cat] = (used[cat] || 0) + 1;
      g.style.setProperty('--wk-c', CATS[cat].c);
      var edge = svg.querySelector('.wk-rel-edge[data-k="' + k + '"]');
      if (edge) { edge.style.setProperty('--wk-c', CATS[cat].c); edge.setAttribute('data-wk-cat', cat); edge.classList.add('wk-rel-edge-lbl'); }
      var sub = g.querySelector('.wk-sub'); if (sub) sub.style.display = 'none';
      var d = edge && edge.getAttribute('d'); if (!d) return;
      var m = d.match(/M([\d.\-]+),([\d.\-]+) Q([\d.\-]+),([\d.\-]+) ([\d.\-]+),([\d.\-]+)/); if (!m) return;
      var x0 = +m[1], y0 = +m[2], qx = +m[3], qy = +m[4], x1 = +m[5], y1 = +m[6], t = 0.56;
      var px = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * qx + t * t * x1, py = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * qy + t * t * y1;
      var txt = lab.length > 18 ? lab.slice(0, 17) + '…' : lab, w = txt.length * 6 + 14;
      var p = document.createElementNS(NS, 'g'); p.setAttribute('class', 'wk-rel-pill'); p.setAttribute('data-wk-cat', cat); p.setAttribute('data-k', k); p.style.setProperty('--wk-c', CATS[cat].c);
      p.innerHTML = '<rect x="' + (px - w / 2).toFixed(1) + '" y="' + (py - 9).toFixed(1) + '" width="' + w + '" height="18" rx="9"/><text x="' + px.toFixed(1) + '" y="' + (py + 0.5).toFixed(1) + '">' + esc(txt) + '</text><title>' + esc(lab) + '</title>';
      pills.push(p);
    });
    pills.forEach(function (p) { svg.appendChild(p); });
    var body = svg.closest('.wk-rel-body') || svg.parentNode;
    var old = body.querySelector('.wk-rel-filter'); if (old) old.remove();
    var keys = Object.keys(used); if (!keys.length) return;
    var box = document.createElement('div'); box.className = 'wk-rel-filter'; box.setAttribute('role', 'group'); box.setAttribute('aria-label', 'Фильтр по типу связи');
    box.innerHTML = '<span>Типы связей:</span>' + keys.map(function (c) { return '<button type="button" class="wk-rel-fb" data-cat="' + c + '" aria-pressed="false" style="--wk-c:' + CATS[c].c + '"><i></i>' + CATS[c].n + ' <b>' + used[c] + '</b></button>'; }).join('');
    var canvas = body.querySelector('.wk-rel-canvas'); if (canvas) canvas.insertAdjacentElement('afterend', box); else body.appendChild(box);
    box.addEventListener('click', function (e) {
      var b = e.target.closest('.wk-rel-fb'); if (!b) return;
      var on = b.getAttribute('aria-pressed') !== 'true';
      box.querySelectorAll('.wk-rel-fb').forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      var cat = on ? b.getAttribute('data-cat') : '';
      svg.classList.toggle('is-cat-filter', !!cat);
      svg.querySelectorAll('[data-wk-cat]').forEach(function (el) { el.classList.toggle('is-cat-on', !!cat && el.getAttribute('data-wk-cat') === cat); });
    });
  }

  function editPass(section, art) {
    var ed = section.querySelector('[data-wk-rel-edit]'); if (!ed || ed.querySelector('.wk-lbl-ed')) return;
    var r = raw(art.type, art.id), list = ids(r.connect).filter(function (x) { var o = findAny(x); return o && o.type === 'character'; }); if (!list.length) return;
    var labels = parseLabels(r.rel_labels);
    var rows = list.map(function (id) {
      var o = findAny(id); if (!o || o.type !== 'character') return '';
      return '<label class="wk-lbl-row"><span>' + esc(o.rec.name || id) + '<small>' + TLABEL[o.type] + '</small></span><input type="text" data-lbl-id="' + esc(id) + '" list="wkRelPresets" maxlength="40" placeholder="Например: друг, соперник" value="' + esc(labels[id] || '') + '"></label>';
    }).join('');
    var box = document.createElement('div'); box.className = 'wk-lbl-ed';
    box.innerHTML = '<div class="wk-lbl-title">Подписи связей <small>— видны на карте у линии</small></div>' + rows + '<datalist id="wkRelPresets">' + PRESETS.map(function (p) { return '<option value="' + esc(p) + '">'; }).join('') + '</datalist>';
    var form = ed.querySelector('form'); if (form) form.insertAdjacentElement('afterend', box); else ed.appendChild(box);
    box.addEventListener('change', function (e) {
      var inp = e.target.closest('[data-lbl-id]'); if (!inp) return;
      var cur = parseLabels(raw(art.type, art.id).rel_labels), v = clean(inp.value), id = inp.getAttribute('data-lbl-id');
      if (v) cur[id] = v; else delete cur[id];
      var ok = false; try { ok = !!window.__wikiQuickSave(art.type, art.id, { rel_labels: dumpLabels(cur) }); } catch (er) { console.warn(er); }
      if (ok && window.__wkMapRefresh) window.__wkMapRefresh(art.type, 'Подпись сохранена'); else if (!ok) toast('Не удалось сохранить подпись');
    });
  }

  /* ================= Связанные статьи вместо prev/next ================= */
  function related(type, id) {
    var rec = find(type, id); if (!rec) return [];
    var out = [], seen = {}; seen[type + ':' + id] = 1;
    var labels = parseLabels(rec.rel_labels);
    function add(t, r, sub) {
      if (!r) return; var k = t + ':' + r.id; if (seen[k] || hid(r, t)) return; seen[k] = 1;
      out.push({ type: t, id: r.id, name: r.name, img: imgOf(t, r), pos: posOf(t, r), sub: sub || TLABEL[t] });
    }
    ids(rec.connect).forEach(function (x) { var o = findAny(x); if (o) add(o.type, o.rec, o.type === 'character' ? (window.__wkRelLabel(rec, x) || 'связан') : (o.type === 'useful' ? (o.rec.type || '').split(',')[0].trim().toLowerCase() : null)); });
    ['character', 'story', 'fruit', 'useful'].forEach(function (t) { all(t).forEach(function (r) { if (ids(r.connect).indexOf(String(id)) >= 0) add(t, r, t === 'character' ? (window.__wkRelLabel(rec, r.id) || 'связан') : (t === 'useful' ? (r.type || '').split(',')[0].trim().toLowerCase() : null)); }); });
    if (type === 'character') {
      add('useful', find('useful', rec.team_article_id), 'команда'); add('fruit', find('fruit', rec.fruit_article_id), 'плод'); add('fruit', find('fruit', rec.fruit2_article_id), 'плод');
      add('useful', find('useful', rec.ship_article_id), 'корабль');
      if (rec.team_article_id) all('character').filter(function (c) { return String(c.team_article_id) === String(rec.team_article_id); }).slice(0, 12).forEach(function (c) { add('character', c, window.__wkRelLabel(rec, c.id) || 'в команде'); });
      all('story').filter(function (a) { return (a.characters || []).indexOf(String(id)) >= 0; }).slice(0, 3).forEach(function (a) { add('story', a, 'арка'); });
    } else if (type === 'story') {
      (rec.characters || []).slice(0, 8).forEach(function (c) { add('character', find('character', c), 'участник'); });
    } else if (type === 'fruit') {
      add('character', find('character', rec.owner), 'владелец');
    } else if (type === 'useful') {
      all('character').filter(function (c) { return String(c.team_article_id) === String(id) || String(c.ship_article_id) === String(id); }).slice(0, 8).forEach(function (c) { add('character', c, 'в составе'); });
    }
    return out.slice(0, 12);
  }
  window.__wkRelatedNav = function (el, type, id) {
    var items = related(type, id);
    if (!items.length) { el.innerHTML = ''; return true; }
    el.innerHTML = '<div class="article-extra-title article-nav-title">↔ Связанные статьи</div><div class="wk-rn-grid">' + items.map(function (i) {
      return '<button type="button" class="wk-rn-card" data-rn-t="' + i.type + '" data-rn-id="' + esc(i.id) + '"><span class="wk-rn-img">' + (i.img ? '<img alt="" loading="lazy" decoding="async" src="' + esc(i.img) + '" style="object-position:' + i.pos + '" onerror="this.remove()">' : '') + '</span><span class="wk-rn-tx"><b>' + esc(i.name) + '</b><small>' + esc(i.sub) + '</small></span></button>';
    }).join('') + '</div>';
    return true;
  };
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.wk-rn-card'); if (!b) return;
    openArt(b.getAttribute('data-rn-t'), b.getAttribute('data-rn-id'));
  });

  /* ================= Автоссылки ================= */
  var idxKey = '', idx = null, idxRe = null;
  function alOf(r) { var v = r && (r.__wikiRaw || r).autolinks; return String(v || '').split(/[\n;,]+/).map(function (x) { return x.trim(); }).filter(function (x) { return x.length >= 3; }); }
  var TITLES = /^(принц|принцесса|король|королева|капитан|адмирал|вице-адмирал|святой|святая|сэр|доктор|мистер|мисс|миссис|госпожа|господин|лорд|леди|дон|мастер|старейшина|командир|генерал|сержант|лейтенант|майор|полковник|кадет|мэр|барон|граф|герцог|император|сёгун|даймё|маркиз|шеф|босс|мать|отец|дядя|тётя|дед|бабушка|дедушка|младший|старший|первый|второй|третий|четвёртый|пятый|капитан)$/i;
  function words(n) { return String(n || '').replace(/\([^)]*\)/g, ' ').replace(/[«»"()]/g, ' ').split(/\s+/).filter(function (w) { return w.length >= 4 && !/^[А-ЯЁ]\.$/.test(w) && !TITLES.test(w); }); }
  function build() {
    var key = ['character', 'story', 'fruit', 'useful'].map(function (t) { return all(t).length + ':' + all(t).reduce(function (s, r) { return s + String(r && (r.__wikiRaw || r).autolinks || '').length; }, 0); }).join('|') + '|' + (window.__wkProgKey ? window.__wkProgKey() : '');
    if (idx && key === idxKey) return;
    idxKey = key; var map = {}, wc = {};
    function cand(t, r, al) { if (hid(r, t)) return; al.forEach(function (a) { a = a.trim(); if (a.length < 4) return; var k = a.toLowerCase(); (map[k] = map[k] || []).push({ t: t, r: r, a: a }); }); }
    all('character').forEach(function (r) { words(r.name).forEach(function (w) { wc[w.toLowerCase()] = (wc[w.toLowerCase()] || 0) + 1; }); });
    all('character').forEach(function (r) {
      var al = [String(r.name || ''), String(r.name || '').replace(/\s*\([^)]*\)\s*/g, ' ').trim()]; words(r.name).forEach(function (w) { if (wc[w.toLowerCase()] === 1) al.push(w); }); cand('character', r, al);
    });
    all('fruit').forEach(function (r) { cand('fruit', r, [String(r.name || ''), String(r.name || '').replace(/\s+но\s+Ми.*$/i, '')].filter(function (x) { return x.length >= 6; })); });
    all('story').forEach(function (r) { cand('story', r, [String(r.name || '')].filter(function (x) { return x.length >= 5; })); });
    all('useful').forEach(function (r) { cand('useful', r, [String(r.name || '')].filter(function (x) { return x.length >= 5; })); });
    idx = {}; Object.keys(map).forEach(function (k) {
      var l = map[k], u = {}; l.forEach(function (x) { u[x.t + ':' + x.r.id] = x; });
      var ks = Object.keys(u); if (ks.length === 1) idx[k] = u[ks[0]];
    });
    ['character', 'story', 'fruit', 'useful'].forEach(function (tt) { all(tt).forEach(function (r) { if (hid(r, tt)) return; alOf(r).forEach(function (a) { idx[a.toLowerCase()] = { t: tt, r: r, a: a }; }); }); });
    Object.keys(idx).forEach(function (k) { if (k.length >= 6 && /[ьй]$/.test(k) && !/\s/.test(k)) { var s = k.slice(0, -1); if (!idx[s]) idx[s] = idx[k]; } });
    var keys = Object.keys(idx).sort(function (a, b) { return b.length - a.length; });
    idxRe = keys.length ? new RegExp('(?<![\\p{L}\\p{N}])(' + keys.map(function (k) { return k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }).join('|') + ')((?:ами|ями|ого|ему|ому|ыми|ими|ов|ев|ом|ем|ём|ой|ей|ою|ею|ах|ях|ам|ям|ую|юю|ая|яя|ое|ее|ые|ие|ых|их|ым|им|а|я|у|ю|ы|и|е|о)?)(?![\\p{L}\\p{N}])', 'giu') : null;
  }
  var SKIP = 'a,button,h1,h2,h3,h4,h5,summary,input,textarea,select,script,style,.wk-rel-section,.wk-gal,.article-nav,.wk-char-arcs,.wk-ci,.wk-rn-grid,[contenteditable="true"],.wk-auto';
  var BOX = ['characterArticleContent', 'storyArticleContent', 'fruitArticleContent', 'usefulArticleContent'];
  function autolink() {
    var art = curArt(); if (!art) return;
    var box = document.getElementById(art.type + 'ArticleContent'); if (!box || !box.offsetParent) return;
    build(); if (!idxRe) return;
    var linked = {}; box.querySelectorAll('.wk-auto').forEach(function (a) { linked[a.getAttribute('data-t') + ':' + a.getAttribute('data-i')] = 1; });
    var self = art.type + ':' + art.id;
    box.querySelectorAll('p,li,.article-text,.article-desc,.description').forEach(function (p) {
      if (p.getAttribute('data-wk-auto') === '1' || p.closest(SKIP)) return;
      if (p.querySelector('p,li')) return;
      p.setAttribute('data-wk-auto', '1');
      var walker = document.createTreeWalker(p, NodeFilter.SHOW_TEXT, null), nodes = [], n;
      while ((n = walker.nextNode())) { if (n.nodeValue.trim().length > 3 && !(n.parentElement && n.parentElement.closest(SKIP))) nodes.push(n); }
      nodes.forEach(function (tn) {
        var text = tn.nodeValue, re = new RegExp(idxRe.source, idxRe.flags), m, last = 0, frag = null;
        while ((m = re.exec(text))) {
          var hit = idx[m[1].toLowerCase()]; if (!hit) continue;
          var key = hit.t + ':' + hit.r.id; if (key === self || linked[key]) continue; linked[key] = 1;
          if (!frag) frag = document.createDocumentFragment();
          if (m.index > last) frag.appendChild(document.createTextNode(text.slice(last, m.index)));
          var a = document.createElement('a'); a.href = '#'; a.className = 'wk-auto'; a.setAttribute('data-t', hit.t); a.setAttribute('data-i', hit.r.id);
          var sub = hit.t === 'character' ? [hit.r.nickname, hit.r.status && String(hit.r.status).split(',')[0]].filter(Boolean).join(' · ') : (hit.t === 'useful' ? String(hit.r.type || '').split(',')[0] : TLABEL[hit.t]);
          a.title = hit.r.name + (sub ? ' — ' + sub : ''); a.textContent = m[0];
          frag.appendChild(a); last = m.index + m[0].length;
        }
        if (frag) { if (last < text.length) frag.appendChild(document.createTextNode(text.slice(last))); tn.parentNode.replaceChild(frag, tn); }
      });
    });
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a.wk-auto'); if (!a) return;
    e.preventDefault(); openArt(a.getAttribute('data-t'), a.getAttribute('data-i'));
  });

  /* ================= Панель полноты ================= */
  var CHECKS = {
    character: [
      ['desc', 'Нет описания', function (r) { return String(r.description || '').trim().length >= 1; }, 1],
      ['short', 'Короткое описание', function (r) { var l = String(r.description || '').trim().length; return l === 0 || l >= 80; }, 0],
      ['photo', 'Нет фото', function (r) { return !!url(r.person_link); }, 1],
      ['status', 'Нет статуса', function (r) { return !!String(r.status || '').trim(); }, 1],
      ['appear', 'Нет первого появления', function (r) { return !!String(r.chapter || '').trim(); }, 1],
      ['arcs', 'Не участвует в арках', function (r) { return all('story').some(function (a) { return (a.characters || []).indexOf(String(r.id)) >= 0; }); }, 1],
      ['links', 'Нет связей', function (r) { return ids(r.connect).length > 0 || !!String(r.team_article_id || '').trim() || all('character').concat(all('useful'), all('fruit'), all('story')).some(function (x) { return ids(x.connect).indexOf(String(r.id)) >= 0; }); }, 1],
      ['crop', 'Превью не подогнано', function (r) { return !(url(r.person_link) && +r.person_image_position === 50 && +r.person_image_position_x === 50 && +r.person_image_zoom === 100); }, 0],
      ['reward', 'Нет награды', function (r) { return G('rewards').some(function (x) { return String(x.character_id) === String(r.id); }); }, 0],
      ['team', 'Нет команды', function (r) { return !!String(r.team_article_id || '').trim() || (!!String(r.flag || '').trim() && r.flag !== 'Нет'); }, 0]
    ],
    story: [
      ['desc', 'Нет описания', function (r) { return String(r.description || '').trim().length >= 1; }, 1],
      ['photo', 'Нет картинки', function (r) { return !!url(r.image); }, 1],
      ['saga', 'Нет саги', function (r) { return !!String(r.saga || '').trim(); }, 1],
      ['range', 'Нет глав/серий', function (r) { return !!String(r.chapters || '').trim() || !!String(r.episodes || '').trim(); }, 1],
      ['cast', 'Нет участников', function (r) { return (r.characters || []).length > 0; }, 1],
      ['crop', 'Превью не подогнано', function (r) { return !(url(r.image) && +r.image_position === 50 && +r.image_position_x === 50 && +r.image_zoom === 100); }, 0],
      ['links', 'Нет связей', function (r) { return ids(r.connect).length > 0; }, 0]
    ],
    fruit: [
      ['desc', 'Нет описания', function (r) { return String(r.description || '').trim().length >= 1; }, 1],
      ['photo', 'Нет картинки', function (r) { return !!url(r.image); }, 1],
      ['type', 'Нет типа', function (r) { return !!String(r.type || '').trim(); }, 1],
      ['appear', 'Нет появления', function (r) { return !!String(r.appearance || '').trim(); }, 1],
      ['owner', 'Нет владельца', function (r) { return !!String(r.owner || '').trim(); }, 0],
      ['crop', 'Превью не подогнано', function (r) { return !(url(r.image) && +r.image_position === 50 && +r.image_position_x === 50 && +r.image_zoom === 100); }, 0],
      ['links', 'Нет связей', function (r) { return ids(r.connect).length > 0; }, 0]
    ],
    useful: [
      ['desc', 'Нет описания', function (r) { return String(r.description || '').trim().length >= 1; }, 1],
      ['photo', 'Нет картинки', function (r) { return !!url(r.image); }, 1],
      ['type', 'Нет раздела', function (r) { return !!String(r.type || '').trim(); }, 1],
      ['crop', 'Превью не подогнано', function (r) { return !(url(r.image) && +r.image_position === 50 && +r.image_position_x === 50 && +r.image_zoom === 100); }, 0],
      ['links', 'Нет связей', function (r) { return ids(r.connect).length > 0; }, 0]
    ]
  };
  var TNAME = { character: 'Персонажи', story: 'Сюжет', fruit: 'Плоды', useful: 'Полезное' };
  function audit() {
    var rows = [];
    Object.keys(CHECKS).forEach(function (t) {
      all(t).forEach(function (r) {
        var must = 0, ok = 0, issues = [];
        CHECKS[t].forEach(function (c) {
          var pass; try { pass = c[2](r); } catch (e) { pass = true; }
          if (c[3]) { must++; if (pass) ok++; }
          if (!pass) issues.push({ k: c[0], n: c[1], hard: !!c[3] });
        });
        rows.push({ t: t, r: r, pct: must ? Math.round(ok / must * 100) : 100, issues: issues, hard: issues.filter(function (i) { return i.hard; }).length });
      });
    });
    return rows;
  }
  var ST = { type: '', issue: '', q: '', soft: false, n: 40 };
  var panel = null;
  function ensurePanel() {
    if (panel) return;
    panel = document.createElement('div'); panel.id = 'wkCompl'; panel.className = 'wk-cp'; panel.hidden = true; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-modal', 'true'); panel.setAttribute('aria-label', 'Панель полноты статей');
    document.body.appendChild(panel);
    panel.addEventListener('click', function (e) {
      var t = e.target;
      if (t === panel || t.closest('[data-cp-close]')) { closeCp(); return; }
      var b;
      if ((b = t.closest('[data-cp-type]'))) { ST.type = ST.type === b.getAttribute('data-cp-type') ? '' : b.getAttribute('data-cp-type'); ST.issue = ''; ST.n = 40; drawCp(); return; }
      if ((b = t.closest('[data-cp-issue]'))) { ST.issue = ST.issue === b.getAttribute('data-cp-issue') ? '' : b.getAttribute('data-cp-issue'); ST.n = 40; drawCp(); return; }
      if (t.closest('[data-cp-soft]')) { ST.soft = !ST.soft; ST.n = 40; drawCp(); return; }
      if (t.closest('[data-cp-more]')) { ST.n += 60; drawCp(); return; }
      if ((b = t.closest('[data-cp-edit]'))) { var p = b.getAttribute('data-cp-edit').split('|'); closeCp(); try { window.__wikiEditRecord(p[0], p[1]); } catch (er) { console.warn(er); } return; }
      if ((b = t.closest('[data-cp-open]'))) { var q = b.getAttribute('data-cp-open').split('|'); closeCp(); openArt(q[0], q[1]); return; }
    });
    panel.addEventListener('input', function (e) { if (e.target.matches('[data-cp-q]')) { ST.q = e.target.value; ST.n = 40; var pos = e.target.selectionStart; drawCp(); var i = panel.querySelector('[data-cp-q]'); if (i) { i.focus(); try { i.setSelectionRange(pos, pos); } catch (er) {} } } });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) closeCp(); });
  }
  function closeCp() { if (panel) { panel.hidden = true; document.documentElement.classList.remove('wk-cp-lock'); } }
  function drawCp() {
    var rows = audit(), total = rows.length;
    var avg = total ? Math.round(rows.reduce(function (s, x) { return s + x.pct; }, 0) / total) : 100;
    var perType = {}; rows.forEach(function (x) { var o = perType[x.t] = perType[x.t] || { n: 0, sum: 0, bad: 0 }; o.n++; o.sum += x.pct; if (x.hard) o.bad++; });
    var view = rows.filter(function (x) { return (!ST.type || x.t === ST.type); });
    var counts = {}; view.forEach(function (x) { x.issues.forEach(function (i) { if (!i.hard && !ST.soft) return; var k = i.k + '|' + i.n; counts[k] = (counts[k] || 0) + 1; }); });
    var q = ST.q.trim().toLowerCase();
    var list = view.filter(function (x) {
      if (q && String(x.r.name || '').toLowerCase().indexOf(q) < 0 && String(x.r.id).toLowerCase().indexOf(q) < 0) return false;
      if (ST.issue) return x.issues.some(function (i) { return (i.k + '|' + i.n) === ST.issue; });
      return ST.soft ? x.issues.length > 0 : x.hard > 0;
    }).sort(function (a, b) { return a.pct - b.pct || b.issues.length - a.issues.length || String(a.r.name).localeCompare(String(b.r.name), 'ru'); });
    var h = '<div class="wk-cp-box"><div class="wk-cp-head"><div><h2>Полнота статей</h2><p>Средняя заполненность — <b>' + avg + '%</b> · статей: ' + total + ' · требуют правки: ' + rows.filter(function (x) { return x.hard; }).length + '</p></div><button type="button" class="wk-cp-x" data-cp-close aria-label="Закрыть">✕</button></div>';
    h += '<div class="wk-cp-types">' + Object.keys(TNAME).map(function (t) { var o = perType[t] || { n: 0, sum: 0, bad: 0 }, p = o.n ? Math.round(o.sum / o.n) : 100; return '<button type="button" data-cp-type="' + t + '" class="' + (ST.type === t ? 'on' : '') + '"><span>' + TNAME[t] + '</span><b>' + p + '%</b><i style="--p:' + p + '%"></i><small>' + o.n + ' шт. · ' + o.bad + ' с пробелами</small></button>'; }).join('') + '</div>';
    h += '<div class="wk-cp-tools"><input type="search" data-cp-q placeholder="Найти статью…" value="' + esc(ST.q) + '" aria-label="Поиск по статьям"><button type="button" data-cp-soft class="' + (ST.soft ? 'on' : '') + '" aria-pressed="' + ST.soft + '">Показывать и советы (превью, награда…)</button></div>';
    h += '<div class="wk-cp-issues">' + Object.keys(counts).sort(function (a, b) { return counts[b] - counts[a]; }).slice(0, 14).map(function (k) { return '<button type="button" data-cp-issue="' + esc(k) + '" class="' + (ST.issue === k ? 'on' : '') + '">' + esc(k.split('|')[1]) + ' <b>' + counts[k] + '</b></button>'; }).join('') + '</div>';
    h += '<div class="wk-cp-list">' + (list.length ? list.slice(0, ST.n).map(function (x) {
      var im = imgOf(x.t, x.r);
      return '<div class="wk-cp-row"><span class="wk-cp-av">' + (im ? '<img alt="" loading="lazy" decoding="async" src="' + esc(im) + '" style="object-position:' + posOf(x.t, x.r) + '" onerror="this.remove()">' : '') + '</span>' +
        '<div class="wk-cp-main"><div class="wk-cp-name"><b>' + esc(x.r.name || x.r.id) + '</b><em>' + TLABEL[x.t] + '</em></div><div class="wk-cp-bar"><i style="--p:' + x.pct + '%"></i><span>' + x.pct + '%</span></div>' +
        '<div class="wk-cp-tags">' + x.issues.filter(function (i) { return i.hard || ST.soft; }).map(function (i) { return '<span class="' + (i.hard ? 'hard' : 'soft') + '">' + esc(i.n) + '</span>'; }).join('') + '</div></div>' +
        '<div class="wk-cp-act"><button type="button" data-cp-edit="' + x.t + '|' + esc(x.r.id) + '">Править</button><button type="button" data-cp-open="' + x.t + '|' + esc(x.r.id) + '">Открыть</button></div></div>';
    }).join('') + (list.length > ST.n ? '<button type="button" class="wk-cp-more" data-cp-more>Показать ещё (' + (list.length - ST.n) + ')</button>' : '') : '<div class="wk-cp-empty">🎉 Здесь всё заполнено.</div>') + '</div></div>';
    var keepScroll = panel.querySelector('.wk-cp-list') ? panel.querySelector('.wk-cp-box').scrollTop : 0;
    panel.innerHTML = h; panel.querySelector('.wk-cp-box').scrollTop = keepScroll;
  }
  window.__wkCompleteness = function () {
    if (!canEdit()) { try { window.__wikiNoEditNotice && window.__wikiNoEditNotice(); } catch (e) {} return; }
    ensurePanel(); drawCp(); panel.hidden = false; document.documentElement.classList.add('wk-cp-lock');
  };

  /* ================= общий цикл ================= */
  var timer = 0;
  function run() {
    var art = curArt();
    if (art) {
      document.querySelectorAll('.wk-rel-canvas svg').forEach(function (svg) { nodeLabelPass(svg, art); });
      document.querySelectorAll('.wk-rel-section.wk-map-edit').forEach(function (s) { editPass(s, art); });
      autolink();
    }
  }
  new MutationObserver(function () { clearTimeout(timer); timer = setTimeout(run, 220); }).observe(document.documentElement, { childList: true, subtree: true });
  setInterval(run, 2500);
})();


/* ===== кольцо рамки карточки: цвет статуса берём у самой карточки ===== */
(function () {
  /* v1808: all reads first, then all writes — one style recalculation instead of one per card. */
  function ring(onlyNew) {
    var jobs = [];
    document.querySelectorAll('.catalog-item-shell.character-grid-shell').forEach(function (sh) {
      if (onlyNew === true && sh.__wkRingDone) return;
      var it = sh.querySelector(':scope > .character-item'); if (!it) return;
      sh.__wkRingDone = true;
      var cs = getComputedStyle(it);
      jobs.push([sh, cs.borderTopLeftRadius, cs.getPropertyValue('--card').trim()]);
    });
    jobs.forEach(function (j) {
      var sh = j[0], rr = j[1], c = j[2];
      if (rr && sh.style.getPropertyValue('--wk-rr') !== rr) sh.style.setProperty('--wk-rr', rr);
      if (!c) return;
      var v = 'color-mix(in srgb,' + c + ' 70%,transparent)';
      if (sh.style.getPropertyValue('--wk-ring') !== v) sh.style.setProperty('--wk-ring', v);
    });
  }
  setInterval(function () { ring(true); }, 4000); setTimeout(ring, 600); setTimeout(ring, 1800); new MutationObserver(function(){ clearTimeout(ring._t); ring._t = setTimeout(function () { ring(true); }, 150); }).observe(document.body, { childList: true, subtree: true });
})();

/* ===== Убрали блок «Связанные статьи»: возвращаем обычные «предыдущая / следующая» ===== */
(function () {
  window.__wkRelatedNav = function () { return false; };
})();

/* ===== Свои автоссылки: слова, которые в других статьях превращаются в ссылку на эту ===== */
(function () { var esc = __wkU.esc; var can = __wkU.canEdit;
  function curA() { var st = null; try { st = window.eval('appArticleState'); } catch (e) {} return st && st.type && st.id ? { type: st.type, id: String(st.id) } : null; }
  function raw(type, id) { try { return window.__wikiRawRecord(type, id) || {}; } catch (e) { return {}; } }
  
  
  var ov = null;
  function close() { if (ov) { ov.remove(); ov = null; } }
  function open() {
    var a = curA(); if (!a) return; close();
    var rec = raw(a.type, a.id), cur = String(rec.autolinks || '').split(/[\n;,]+/).map(function (x) { return x.trim(); }).filter(Boolean).join('\n');
    ov = document.createElement('div'); ov.className = 'wk-al-ov';
    ov.innerHTML = '<div class="wk-al-box" role="dialog" aria-label="Автоссылки"><h3>🔗 Автоссылки на эту статью</h3><p>Слова и имена, которые в текстах других статей станут ссылкой сюда. По одному в строке. Окончания (-а, -у, -ом…) подхватываются сами. Название и уникальные слова из имени работают и без этого.</p><textarea rows="6" placeholder="Например:&#10;Мугивара&#10;Король пиратов">' + esc(cur) + '</textarea><div class="wk-al-act"><button type="button" class="wk-al-cancel">Отмена</button><button type="button" class="wk-al-save">Сохранить</button></div></div>';
    document.body.appendChild(ov);
    ov.addEventListener('click', function (e) {
      if (e.target === ov || e.target.closest('.wk-al-cancel')) return close();
      if (e.target.closest('.wk-al-save')) {
        var v = ov.querySelector('textarea').value.split(/\n+/).map(function (x) { return x.trim(); }).filter(Boolean).join('\n'), ok = false;
        try { ok = window.__wikiQuickSave(a.type, a.id, { autolinks: v }) !== false; } catch (er) { ok = false; }
        close();
        try { document.querySelectorAll('[data-wk-auto]').forEach(function (p) { p.removeAttribute('data-wk-auto'); }); } catch (er) {}
        var n = document.createElement('div'); n.className = 'wk-qe-toast'; n.setAttribute('role', 'status'); n.textContent = ok ? 'Автоссылки сохранены' : 'Не удалось сохранить'; document.body.appendChild(n); setTimeout(function () { n.remove(); }, 2200);
      }
    });
    setTimeout(function () { var ta = ov && ov.querySelector('textarea'); if (ta) ta.focus(); }, 30);
  }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && ov) close(); });
  function ensure() {
    var arts = document.querySelectorAll('.article'), shown = null;
    for (var i = 0; i < arts.length; i++) if (getComputedStyle(arts[i]).display !== 'none') { shown = arts[i]; break; }
    document.querySelectorAll('.wk-al-btn').forEach(function (b) { if (!shown || !shown.contains(b) || !can()) b.remove(); });
    if (!shown || !can() || shown.querySelector('.wk-al-btn')) return;
    var edit = null; shown.querySelectorAll('button').forEach(function (b) { if (!edit && /Редактировать/.test(b.textContent) && !b.closest('.wk-rn-grid')) edit = b; });
    if (!edit) return;
    var b = document.createElement('button'); b.type = 'button'; b.className = 'wk-al-btn ' + edit.className.replace(/\bwk-al-btn\b/, ''); b.textContent = '🔗 Автоссылки'; b.title = 'Свои слова, которые в других статьях ведут сюда';
    b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); open(); });
    edit.insertAdjacentElement('afterend', b);
  }
  setInterval(ensure, 1000);
})();
