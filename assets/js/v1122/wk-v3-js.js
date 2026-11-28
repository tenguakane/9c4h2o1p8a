/* wk-static-js v1122: wk-v3-js */

/* ===================================================================
   Обновление v3 (31.10.2026): быстрые инструменты редактора,
   быстрая правка в статье, команды, корабли, карта связей.
   =================================================================== */
(function () {
  'use strict'; var canEdit = __wkU.canEdit; var plural = __wkU.plural; var byId = __wkU.byId; var hidden = __wkU.hidden; var esc = __wkU.esc;
  var FX_FIELDS = ['card_fx', 'card_shine', 'title_fx', 'title_style', 'card_style'];
  function fire(el) { ['input', 'change'].forEach(function (t) { el.dispatchEvent(new Event(t, { bubbles: true })); }); }

  /* ---------- П.9. Кнопка «Убрать все эффекты» в редакторе ---------- */
  function addClearFxButton(form) {
    if (!form || form.querySelector('[data-wk-clear-fx]')) return;
    var present = FX_FIELDS.filter(function (k) { return form.querySelector('[data-field="' + k + '"]'); });
    if (!present.length) return;
    var bar = form.querySelector('.wiki-editor-form-title-actions') || form.querySelector('.wiki-editor-form-title');
    if (!bar) return;
    var btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'wiki-editor-btn wk-clear-fx'; btn.setAttribute('data-wk-clear-fx', '1');
    btn.textContent = '🧹 Убрать все эффекты с карточки и заголовка';
    btn.title = 'Сбрасывает эффект карточки, блик, анимированную рамку, частицы и эффект заголовка. Изменения применятся после «Сохранить».';
    btn.addEventListener('click', function () {
      if (!window.confirm('Убрать все эффекты с карточки и заголовка этой статьи? Изменения вступят в силу после нажатия «Сохранить».')) return;
      FX_FIELDS.forEach(function (k) {
        form.querySelectorAll('[data-field="' + k + '"]').forEach(function (el) {
          if (el.tagName === 'SELECT') { var has = Array.prototype.some.call(el.options, function (o) { return o.value === ''; }); el.value = has ? '' : (el.options[0] ? el.options[0].value : ''); }
          else el.value = '';
          fire(el);
        });
      });
      // Визуальные переключатели библиотек эффектов: снимаем выделение, чтобы картинка совпадала со значениями.
      form.querySelectorAll('.wk-fxg [aria-pressed="true"], .wk-fxg .active, .wk-fxg .is-active').forEach(function (b) { b.classList.remove('active', 'is-active'); b.setAttribute('aria-pressed', 'false'); });
      form.querySelectorAll('.wk-fx-preview').forEach(function (pv) {
        pv.removeAttribute('data-fx'); pv.removeAttribute('data-amb');
        pv.querySelectorAll(':scope > .wk-cs, :scope > [class^="wk-fx-"], :scope > [class^="wk-amb-"]').forEach(function (n) { n.remove(); });
      });
      btn.textContent = '✓ Эффекты убраны — нажми «Сохранить»';
      setTimeout(function () { btn.textContent = '🧹 Убрать все эффекты с карточки и заголовка'; }, 4000);
    });
    bar.appendChild(btn);
  }
  new MutationObserver(function () { var f = document.getElementById('wikiEditorForm'); if (f) addClearFxButton(f); })
    .observe(document.documentElement, { childList: true, subtree: true });

  /* ---------- П.10. Есть ли у статьи эффекты на карточке/заголовке ---------- */
  window.__wkHasFx = function (r) {
    if (!r) return false;
    if (['card_fx', 'card_shine', 'title_fx'].some(function (k) { var v = String(r[k] || '').trim(); return v && v !== 'none'; })) return true;
    var st = {}; try { st = r.card_style ? JSON.parse(r.card_style) : {}; } catch (e) { st = {}; }
    return Object.keys(st).some(function (k) { return st[k] && typeof st[k] === 'object' && st[k].on; });
  };

  /* ---------- Общие помощники ---------- */
  
  function arr(name) { try { return window.eval(name); } catch (e) { return []; } }
  
  
  function money(n) { return Number(n || 0).toLocaleString('ru-RU').replace(/ | /g, ' '); }
  function num(v) { var m = String(v == null ? '' : v).match(/\d+/); return m ? Number(m[0]) : NaN; }
  window.__wkArticleLink = function (id, text) {
    var t = esc(text);
    if (!id) return t;
    var a = byId(arr('usefulArticles'), id);
    if (!a || hidden(a, 'useful')) return t;
    return '<a href="#" class="wk-art-link" data-wk-open="useful" data-wk-id="' + esc(id) + '">' + t + '</a>';
  };
  document.addEventListener('click', function (e) {
    var l = e.target.closest && e.target.closest('[data-wk-open][data-wk-id]'); if (!l) return;
    e.preventDefault();
    var type = l.getAttribute('data-wk-open'), id = l.getAttribute('data-wk-id');
    try { if (typeof window.openArticleByType === 'function') window.openArticleByType(type, id); } catch (er) { console.warn(er); }
  });

  /* ---------- П.4. Экипажи, награды и общая сумма ---------- */
  // Строка экипажа: «char_id — должность». Бывшие участники и работающие под прикрытием в общую сумму не входят.
  // Разбор экипажа общий с карточками и связями (с порогами @глава/серия): window.__wkCrewParse.
  function parseCrew(text) { try { return typeof window.__wkCrewParse === 'function' ? window.__wkCrewParse(text) : []; } catch (e) { return []; } }
  window.__wkParseCrew = parseCrew;
  function crewLineOpen(m) { return m.open !== false; }
  function countsToTotal(role) { return !/^бывш/i.test(role) && !/под прикрытием/i.test(role); }
  // Актуальная награда: самая поздняя по главе среди наград, которые уже открыты читателю.
  function currentBounty(cid) {
    var best = null;
    arr('rewards').forEach(function (r) {
      if (String(r.character_id) !== String(cid) || hidden(r, 'reward')) return;
      var ch = num(r.appearance_chapter), amt = Number(r.reward) || 0;
      var key = [isNaN(ch) ? -1 : ch, amt];
      if (!best || key[0] > best.key[0] || (key[0] === best.key[0] && key[1] > best.key[1])) best = { key: key, r: r };
    });
    return best ? Number(best.r.reward) || 0 : null;
  }
  window.__wkCurrentBounty = currentBounty;
  function crewStats(article) {
    var chars = arr('characters'), rows = [], total = 0, withBounty = 0;
    parseCrew(article && article.crew).forEach(function (m) {
      if (!crewLineOpen(m)) return;
      if (!m.id) { rows.push({ c: null, name: m.name, role: m.role, bounty: null, inTotal: false }); return; }
      var c = byId(chars, m.id); if (!c || hidden(c, 'character')) return;
      var b = currentBounty(m.id), inTotal = countsToTotal(m.role);
      if (b != null && inTotal) { total += b; withBounty++; }
      rows.push({ c: c, role: m.role, bounty: b, inTotal: inTotal });
    });
    return { rows: rows, total: total, withBounty: withBounty };
  }
  window.__wkCrewStats = crewStats;
  function crewSectionHTML(a) {
    var st = crewStats(a); if (!st.rows.length) return '';
    var isShip = String(a.type || '').indexOf('Корабли') >= 0;
    var head = isShip ? 'Капитан' + (st.rows.length > 1 ? 'ы' : '') : 'Экипаж';
    var rows = st.rows.map(function (x) {
      if (!x.c) return '<li class="wk-crew-row is-noarticle' + (/^бывш/i.test(x.role) ? ' is-former' : '') + '"><span class="wk-crew-name wk-crew-plain" title="Статьи пока нет">' + esc(x.name) + '</span>' +
        '<span class="wk-crew-role">' + esc(x.role || '—') + '</span><span class="wk-crew-bounty"><span class="wk-crew-none">нет статьи</span></span></li>';
      return '<li class="wk-crew-row' + (x.inTotal ? '' : ' is-former') + '"><a href="#" class="wk-crew-name" data-wk-open="character" data-wk-id="' + esc(x.c.id) + '">' + esc(x.c.name) + '</a>' +
        '<span class="wk-crew-role">' + esc(x.role || '—') + '</span>' +
        '<span class="wk-crew-bounty">' + (x.bounty != null ? money(x.bounty) + ' ฿' : '<span class="wk-crew-none">нет награды</span>') + '</span></li>';
    }).join('');
    var team = isShip && a.team ? byId(arr('usefulArticles'), a.team) : null;
    var foot = !isShip && st.withBounty ? '<div class="wk-crew-total"><span>Общая награда</span><b>' + money(st.total) + ' ฿</b><small>' + st.withBounty + ' ' + plural(st.withBounty, 'участник', 'участника', 'участников') + ' с наградой; бывшие участники не учитываются</small></div>' : '';
    var teamLine = team && !hidden(team, 'useful') ? '<p class="wk-crew-team">Команда: ' + window.__wkArticleLink(team.id, team.name) + '</p>' : '';
    return '<div class="article-section wk-crew-section"><h2>' + head + '</h2>' + teamLine + '<ul class="wk-crew-list">' + rows + '</ul>' + foot + '</div>';
  }
  
  function shipsOfTeamHTML(a) {
    var ships = arr('usefulArticles').filter(function (u) { return String(u.team || '') === String(a.id) && !hidden(u, 'useful'); });
    if (!ships.length) return '';
    return '<div class="article-section wk-crew-section"><h2>Корабли</h2><p class="wk-crew-team">' + ships.map(function (u) { return window.__wkArticleLink(u.id, u.name); }).join(', ') + '</p></div>';
  }
  function decorateUseful(id) {
    var box = document.getElementById('usefulArticleContent'); if (!box) return;
    box.querySelectorAll('.wk-crew-section').forEach(function (n) { n.remove(); });
    var a = byId(arr('usefulArticles'), id); if (!a || hidden(a, 'useful')) return;
    var html = crewSectionHTML(a) + shipsOfTeamHTML(a); if (!html) return;
    var anchor = box.querySelector(':scope > div > .article-hero-layout, :scope > .article-hero-layout') || box.querySelector('.description-section');
    var tmp = document.createElement('div'); tmp.innerHTML = html;
    var after = anchor || null;
    Array.prototype.slice.call(tmp.children).forEach(function (n) { if (after && after.parentNode) { after.parentNode.insertBefore(n, after.nextSibling); after = n; } else box.appendChild(n); });
  }
  function wrapOpenUseful() {
    var orig = window.openUsefulArticle; if (typeof orig !== 'function' || orig.__wkCrew) return;
    var w = function (id) { var r = orig.apply(this, arguments); try { window.__wkCurrentUseful = id; decorateUseful(id); } catch (e) { console.warn(e); } return r; };
    w.__wkCrew = true; window.openUsefulArticle = w;
    try { openUsefulArticle = w; } catch (e) {}
  }
  wrapOpenUseful(); window.addEventListener('load', wrapOpenUseful); setTimeout(wrapOpenUseful, 1500);
  // Другие модули перестраивают статью после открытия — возвращаем блок экипажа, если он пропал.
  (function watchUseful() {
    var box = document.getElementById('usefulArticleContent');
    if (!box) { setTimeout(watchUseful, 500); return; }
    var pending = 0;
    new MutationObserver(function () {
      if (pending) return;
      pending = requestAnimationFrame(function () {
        pending = 0;
        var id = window.__wkCurrentUseful; if (!id || box.querySelector('.wk-crew-section')) return;
        var a = byId(arr('usefulArticles'), id); if (!a || (!a.crew && !arr('usefulArticles').some(function (u) { return String(u.team || '') === String(id); }))) return;
        decorateUseful(id);
      });
    }).observe(box, { childList: true, subtree: true });
  })();

  /* ---------- П.4. Вкладка «Команды» в наградах: топ общих наград ---------- */
  var CREW_KEY = 'onePieceWikiRewardCrewModeV1';
  function crewModeOn() { try { return localStorage.getItem(CREW_KEY) === '1'; } catch (e) { return false; } }
  function setCrewMode(on) {
    try { localStorage.setItem(CREW_KEY, on ? '1' : '0'); } catch (e) {}
    applyCrewMode();
  }
  function crewTopHTML() {
    var list = arr('usefulArticles').filter(function (a) { return a.crew_top && !hidden(a, 'useful'); })
      .map(function (a) { var st = crewStats(a); return { a: a, st: st }; })
      .filter(function (x) { return x.st.withBounty > 0; })
      .sort(function (x, y) { return y.st.total - x.st.total || String(x.a.name).localeCompare(String(y.a.name), 'ru'); });
    if (!list.length) return '<div class="no-results">Пока нет команд, у участников которых открыты награды. Продвинься дальше по сюжету — они появятся здесь.</div>';
    var max = list[0].st.total || 1;
    return '<ol class="wk-crew-top">' + list.map(function (x, i) {
      var top = x.st.rows.filter(function (r) { return r.c && r.bounty != null && r.inTotal; }).sort(function (p, q) { return q.bounty - p.bounty; }).slice(0, window.innerWidth > 1100 ? 5 : 3);
      var img = x.a.image ? '<img src="' + esc(x.a.image) + '" alt="" loading="lazy" onerror="this.remove()">' : '';
      var kind = '', ttl = String(x.a.type || '').indexOf('Организации') >= 0 ? 'Организация ' + x.a.name : x.a.name;
      return '<li class="wk-crew-top-item"><span class="wk-crew-pos">' + (i + 1) + '</span><span class="wk-crew-flag">' + img + '</span>' +
        '<span class="wk-crew-main"><a href="#" class="wk-crew-title" data-wk-open="useful" data-wk-id="' + esc(x.a.id) + '">' + esc(ttl) + '</a>' + kind +
        '<span class="wk-crew-bar"><i style="width:' + Math.max(2, Math.round(x.st.total / max * 100)) + '%"></i></span>' +
        '<span class="wk-crew-members">' + top.map(function (r) { return esc(r.c.name) + ' · ' + money(r.bounty); }).join(' &nbsp;·&nbsp; ') + '</span></span>' +
        '<span class="wk-crew-sum"><b>' + money(x.st.total) + ' ฿</b><small>' + x.st.withBounty + ' ' + plural(x.st.withBounty, 'награда', 'награды', 'наград') + '</small></span></li>';
    }).join('') + '</ol>';
  }
  function ensureCrewUI() {
    var row = document.querySelector('#rewardsSection .reward-view-mode-row'); if (!row) return null;
    var btn = row.querySelector('[data-wk-crew-mode]');
    if (!btn) {
      btn = document.createElement('button'); btn.type = 'button'; btn.className = 'character-view-mode-button'; btn.setAttribute('data-wk-crew-mode', '1');
      btn.textContent = '⚓ Команды'; btn.setAttribute('aria-pressed', 'false');
      row.appendChild(btn);
    }
    // Кнопка могла попасть в сохранённый HTML без обработчика — вешаем один делегированный обработчик на ряд.
    if (!row.__wkCrewWired) {
      row.__wkCrewWired = true;
      row.addEventListener('click', function (e) {
        if (e.target.closest('[data-wk-crew-mode]')) setCrewMode(true);
        else if (e.target.closest('[data-reward-view-mode]')) setCrewMode(false);
      });
    }
    var box = document.getElementById('wkCrewTop');
    if (!box) { var list = document.getElementById('rewardsList'); if (!list) return null; box = document.createElement('div'); box.id = 'wkCrewTop'; box.hidden = true; list.parentNode.insertBefore(box, list.nextSibling); }
    return { btn: btn, box: box, row: row };
  }
  function applyCrewMode() {
    var ui = ensureCrewUI(); if (!ui) return;
    var on = crewModeOn(), sec = document.getElementById('rewardsSection');
    sec.classList.toggle('wk-crew-mode', on);
    ui.btn.classList.toggle('active', on); ui.btn.setAttribute('aria-pressed', String(on));
    if (on) ui.row.querySelectorAll('[data-reward-view-mode]').forEach(function (b) { b.classList.remove('active'); b.setAttribute('aria-pressed', 'false'); });
    else if (!ui.row.querySelector('[data-reward-view-mode].active') && typeof window.setRewardDisplayMode === 'function') { try { window.setRewardDisplayMode(localStorage.getItem('onePieceWikiRewardDisplayModeV2') || 'posters'); } catch (e) {} }
    ui.box.hidden = !on;
    if (on) ui.box.innerHTML = crewTopHTML();
  }
  window.__wkApplyCrewMode = applyCrewMode;
  function bootCrew() { applyCrewMode(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bootCrew); else bootCrew();
  window.addEventListener('wiki:spoiler-progress-restored', function () { if (crewModeOn()) applyCrewMode(); });
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('#wikiSpoilerProgressSave, #wikiEditorSave, .wk-prog-save, [data-prog-save]')) setTimeout(function () { if (crewModeOn()) applyCrewMode(); }, 400); });

  /* ---------- П.5. Быстрая правка прямо в статье ---------- */
  var QE = {
    character: { content: 'characterArticleContent', fields: [
      ['name', 'Имя', 'text'], ['nickname', 'Прозвище', 'text'], ['status', 'Статус (через запятую)', 'status'],
      ['fruit_article_id', 'Дьявольский плод', 'fruit', 'master:fruit2_article_id'], ['fruit2_article_id', 'Второй плод', 'fruit', 'fold'],
      ['ship_article_id', 'Корабль', 'ship', 'master:ship2_article_id'], ['ship2_article_id', 'Второй корабль', 'ship', 'fold'], ['team_article_id', 'Команда или организация', 'team'],
      ['chapter', 'Глава появления', 'text'], ['episode', 'Эпизод появления', 'text'], ['person_link', 'Главное фото (ссылка)', 'url']] },
    useful: { content: 'usefulArticleContent', fields: [['name', 'Название', 'text'], ['image', 'Главное фото (ссылка)', 'url'], ['appearance_chapter', 'Глава появления', 'text'], ['appearance_episode', 'Эпизод появления', 'text'], ['fruit_article_id', 'Дьявольский плод', 'fruit'], ['description', 'Описание', 'area']] },
    fruit: { content: 'fruitArticleContent', fields: [['name', 'Название', 'text'], ['image', 'Главное фото (ссылка)', 'url'], ['appearance', 'Глава появления', 'text'], ['episode', 'Эпизод появления', 'text'], ['description', 'Описание', 'area']] },
    story: { content: 'storyArticleContent', fields: [['name', 'Название', 'text'], ['image', 'Главное фото (ссылка)', 'url'], ['chapters', 'Главы', 'text'], ['episodes', 'Эпизоды', 'text'], ['description', 'Описание', 'area']] }
  };
  var SECTION_FIELD = { 'character-fruits-section': 'fruit_article_id', 'character-ships-section': 'ship_article_id', 'character-flag-section': 'team_article_id' };
  
  function usefulOfType(re) { return arr('usefulArticles').filter(function (u) { return re.test(String(u.type || '')); }).sort(function (a, b) { return String(a.name).localeCompare(String(b.name), 'ru'); }); }
  function pickOptions(kind) {
    var list = kind === 'fruit' ? arr('fruits') : kind === 'ship' ? usefulOfType(/Корабли/) : usefulOfType(/Команды|Организации/), seen = {};
    return list.map(function (r) { var l = String(r.name || r.id); if (seen[l]) l += ' (' + r.id + ')'; seen[l] = 1; return { id: String(r.id), label: l }; })
      .sort(function (a, b) { return a.label.localeCompare(b.label, 'ru'); });
  }
  function statusList() { var seen = {}; arr('characters').forEach(function (c) { String((c.__wikiRaw && c.__wikiRaw.status) || c.status || '').split(',').forEach(function (t) { t = t.trim(); if (t && t !== 'Анимация' && t !== 'Фруктовик') seen[t] = 1; }); }); return Object.keys(seen).sort(function (a, b) { return a.localeCompare(b, 'ru'); }); }
  function currentArticle() {
    var st = null; try { st = window.eval('appArticleState'); } catch (e) {}
    if (st && QE[st.type]) return st;
    return null;
  }
  function panelHTML(type, raw) {
    var f = QE[type].fields.map(function (d) {
      var k = d[0], v = raw[k] == null ? '' : raw[k], id = 'wkQe_' + k, ctl, extra = '', cls = '';
      if (d[2] === 'fruit' || d[2] === 'ship' || d[2] === 'team') {
        var opts = pickOptions(d[2]), cur = opts.filter(function (o) { return o.id === String(v); })[0];
        ctl = '<input id="' + id + '" type="search" data-qe-pick="' + k + '" list="' + id + '_list" autocomplete="off" placeholder="' + (d[2] === 'fruit' ? 'Найти плод…' : d[2] === 'ship' ? 'Найти корабль…' : 'Найти команду…') + '" value="' + esc(cur ? cur.label : '') + '">' +
          '<input type="hidden" data-qe="' + k + '" value="' + esc(v) + '"><datalist id="' + id + '_list">' + opts.map(function (o) { return '<option value="' + esc(o.label) + '">'; }).join('') + '</datalist>';
      }
      else if (d[2] === 'area') ctl = '<textarea id="' + id + '" data-qe="' + k + '" rows="3">' + esc(v) + '</textarea>';
      else if (d[2] === 'status') ctl = '<input id="' + id + '" data-qe="' + k + '" type="text" list="wkQeStatuses" value="' + esc(String(v).split(',').map(function (x) { return x.trim(); }).filter(function (x) { return x && x !== 'Анимация'; }).join(', ')) + '"><datalist id="wkQeStatuses">' + statusList().map(function (x) { return '<option value="' + esc(x) + '">'; }).join('') + '</datalist>';
      else ctl = '<input id="' + id + '" data-qe="' + k + '" type="' + (d[2] === 'url' ? 'url' : 'text') + '" value="' + esc(v) + '"' + (d[2] === 'url' ? ' placeholder="https://…"' : '') + '>';
      // Второй плод / второй корабль свёрнуты, пока пустые: у основного поля маленькая кнопка «Развернуть».
      if (d[3] && d[3].indexOf('master:') === 0) {
        var fk = d[3].slice(7), open = String(raw[fk] == null ? '' : raw[fk]).trim() !== '';
        extra = '<button type="button" class="wk-qe-unfold" data-unfold="' + fk + '" aria-expanded="' + open + '" title="' + (fk.indexOf('fruit') === 0 ? 'Второй плод' : 'Второй корабль') + '">' + (open ? 'Свернуть' : 'Развернуть') + '</button>';
      }
      if (d[3] === 'fold') cls = ' wk-qe-fold' + (String(v).trim() ? '' : ' is-folded');
      if (d[2] === 'status') cls += ' wk-qe-status';
      return '<label class="wk-qe-field' + (d[2] === 'area' ? ' is-wide' : '') + cls + '" for="' + id + '" data-qe-field="' + k + '"><span>' + esc(d[1]) + extra + '</span>' + ctl + '</label>';
    }).join('');
    return '<form class="wk-qe-panel" data-wk-qe-panel novalidate><div class="wk-qe-head"><b>Быстрая правка</b><span>Эффекты и остальные поля — в редакторе статей.</span></div>' +
      '<div class="wk-qe-grid">' + f + '</div><ul class="wk-qe-hints" aria-live="polite"></ul><div class="wk-qe-actions"><button type="button" class="wk-qe-cancel">Отмена</button><button type="submit" class="wk-qe-save">Сохранить</button></div><div class="wk-qe-msg" aria-live="polite"></div></form>';
  }
  /* ---------- Подсказки быстрой правки: будущий титул, «Фруктовик» без плода и т.п. ---------- */
  function splitSt(v) { return String(v || '').split(',').map(function (x) { return x.trim(); }).filter(Boolean); }
  function fruitLabel(id) { var r = byId(arr('fruits'), id); return r ? r.name : id; }
  function futureList(raw) { try { var a = JSON.parse(raw.future_status || '[]'); return Array.isArray(a) ? a.filter(function (x) { return x && String(x.s || '').trim(); }) : []; } catch (e) { return []; } }
  function reachedFuture(f) { try { return typeof window.__wikiFutureStatusReached === 'function' ? !!window.__wikiFutureStatusReached({ ch: Number(f.ch) || 0, ep: Number(f.ep) || 0 }) : false; } catch (e) { return false; } }
  function qeHints(pnl, type, raw) {
    var box = pnl.querySelector('.wk-qe-hints'); if (!box) return;
    function val(k) { var el = pnl.querySelector('[data-qe="' + k + '"]'); return el ? String(el.value || '').trim() : String(raw[k] == null ? '' : raw[k]).trim(); }
    var out = [];
    function add(kind, html) { out.push('<li class="wk-qe-hint is-' + kind + '">' + html + '</li>'); }
    if (type === 'character') {
      var st = splitSt(val('status')), low = st.map(function (x) { return x.toLocaleLowerCase('ru'); });
      var f1 = val('fruit_article_id'), f2 = val('fruit2_article_id'), ts = String(raw.ts_fruit_article_id || '').trim();
      var manualFruit = low.indexOf('фруктовик') >= 0;
      if (manualFruit && !f1 && !f2 && !ts) add('warn', '🍎 Введён статус «Фруктовик», но плод не выбран. Выбери плод — статус будет ставиться сам.');
      else if (manualFruit && (f1 || f2)) add('info', '🍎 Плод выбран — «Фруктовик» ставится автоматически, вписанный вручную уберётся при сохранении.');
      else if (f1 || f2) add('ok', '🍎 «Фруктовик» добавится сам: ' + esc([f1, f2].filter(Boolean).map(fruitLabel).join(', ')) + '.');
      if (f2 && f2 === f1) add('warn', '🍎 Второй плод совпадает с первым.');
      if (f2 && !f1) add('warn', '🍎 Выбран второй плод, а основной пуст — лучше перенести его в основной.');
      if (ts) { var tch = String(raw.ts_fruit_from_chapter || raw.person2_from_chapter || '').trim(), tep = String(raw.ts_fruit_from_episode || raw.person2_from_episode || '').trim(); add('info', '⏳ Плод «' + esc(fruitLabel(ts)) + '» откроется ' + (tch || tep ? 'с ' + [tch ? 'гл. ' + tch : '', tep ? 'сер. ' + tep : ''].filter(Boolean).join(' или ') : 'после таймскипа') + '.'); }
      var s1 = val('ship_article_id'), s2 = val('ship2_article_id');
      if (s2 && s2 === s1) add('warn', '⚓ Второй корабль совпадает с первым.');
      if (s2 && !s1) add('warn', '⚓ Выбран второй корабль, а основной пуст.');
      // Будущие титулы
      var known = {}; statusList().forEach(function (x) { known[x.toLocaleLowerCase('ru')] = 1; });
      futureList(raw).forEach(function (f) {
        var when = [Number(f.ch) ? 'гл. ' + f.ch : '', Number(f.ep) ? 'сер. ' + f.ep : ''].filter(Boolean).join(' или ') || 'глава не указана';
        var on = reachedFuture(f);
        var tail = (f.main ? ' · станет основным' : '') + (f.rm ? ' · уберёт «' + esc(f.rm) + '»' : '');
        add(on ? 'ok' : 'future', '⏳ Будущий статус <b>«' + esc(f.s) + '»</b> — с ' + esc(when) + (on ? ' · тебе уже виден' : ' · пока скрыт') + tail + '.');
        if (low.indexOf(String(f.s).trim().toLocaleLowerCase('ru')) >= 0) add('warn', '⏳ «' + esc(f.s) + '» вписан и в обычный статус — так он виден раньше нужной главы. Из обычного статуса его лучше убрать.');
      });
      var fresh = st.filter(function (x) { var l = x.toLocaleLowerCase('ru'); return !known[l] && l !== 'фруктовик' && l !== 'анимация'; });
      if (fresh.length) add('warn', '🏷 ' + (fresh.length > 1 ? 'Новые статусы' : 'Новый статус') + ' «' + esc(fresh.join('», «')) + '» — такого ещё нет ни у кого. Проверь, нет ли опечатки.');
    }
    var imgKey = type === 'character' ? 'person_link' : 'image', img = val(imgKey);
    if (img && !/^(https?:\/\/|data:image\/)/i.test(img)) add('warn', '🖼 Ссылка на фото должна начинаться с https://');
    box.innerHTML = out.join('');
    box.hidden = !out.length;
  }
  // Поле статуса растёт до двух колонок, если текст не помещается.
  var measureCtx = null;
  function fitStatus(pnl) {
    var inp = pnl.querySelector('[data-qe="status"]'); if (!inp) return;
    var lab = inp.closest('.wk-qe-field'); if (!lab || !lab.offsetWidth) return;
    measureCtx = measureCtx || document.createElement('canvas').getContext('2d');
    var cs = getComputedStyle(inp); measureCtx.font = cs.fontStyle + ' ' + cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
    var w = measureCtx.measureText(inp.value || '').width + parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight) + 8;
    var grid = lab.parentNode, gap = parseFloat(getComputedStyle(grid).columnGap) || 10;
    var grown = lab.classList.contains('is-grow'), single = grown ? (lab.offsetWidth - gap) / 2 : lab.offsetWidth;
    lab.classList.toggle('is-grow', w > single);
  }
  function wireQE(pnl, type, id, raw, box) {
    pnl.querySelectorAll('[data-unfold]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.preventDefault(); e.stopPropagation();
        var fold = pnl.querySelector('[data-qe-field="' + b.getAttribute('data-unfold') + '"]'); if (!fold) return;
        var open = fold.classList.contains('is-folded');
        fold.classList.toggle('is-folded', !open);
        b.setAttribute('aria-expanded', String(open)); b.textContent = open ? 'Свернуть' : 'Развернуть';
        if (open) { var i = fold.querySelector('input[type=search], input:not([type=hidden])'); if (i) i.focus(); }
        fitStatus(pnl);
      });
    });
    var upd = function () { qeHints(pnl, type, raw); fitStatus(pnl); };
    var pending1122 = false;
    function schedule1122(){ if(pending1122)return; pending1122=true; setTimeout(function(){pending1122=false;if(pnl.isConnected)upd();},0); }
    pnl.addEventListener('input', schedule1122);
    pnl.addEventListener('change', schedule1122);
    pnl.addEventListener('click', function (e) {
      var ok = e.target.closest('[data-qe-photo-ok]'), back = e.target.closest('[data-qe-photo-back]');
      if (!ok && !back) return;
      e.preventDefault();
      var key = type === 'character' ? 'person_link' : 'image', ch = { photo_auto: '', photo_auto_prev: '' };
      if (back) ch[key] = raw.photo_auto_prev;
      var done = false; try { done = window.__wikiQuickSave(type, id, ch); } catch (er) { console.warn(er); }
      if (!done) return;
      toastQE(back ? 'Вернул прежнее фото' : 'Отмечено: фото устраивает');
      try { window.openArticleByType(type, id); } catch (er) {}
    });
    upd();
    requestAnimationFrame(function () { fitStatus(pnl); });
  }
  var resizeFrame1122 = null;
  window.addEventListener('resize',function(){if(resizeFrame1122!==null)return;resizeFrame1122=requestAnimationFrame(function(){resizeFrame1122=null;document.querySelectorAll('[data-wk-qe-panel]').forEach(fitStatus);});},{passive:true});
  function closePanel(box) { var pnl = box.querySelector('[data-wk-qe-panel]'); if (pnl) pnl.remove(); }
  function openPanel(type, id, focusKey) {
    var box = document.getElementById(QE[type].content); if (!box) return;
    var raw = window.__wikiRawRecord ? window.__wikiRawRecord(type, id) : null; if (!raw) return;
    closePanel(box);
    var h1 = box.querySelector('h1');
    var holder = document.createElement('div'); holder.innerHTML = panelHTML(type, raw);
    var pnl = holder.firstElementChild;
    if (h1 && h1.parentNode) h1.parentNode.insertBefore(pnl, h1.nextSibling); else box.insertBefore(pnl, box.firstChild);
    // Поиск плода, корабля, команды: подпись из подсказок → ID в скрытом поле.
    pnl.querySelectorAll('[data-qe-pick]').forEach(function (inp) {
      var k = inp.getAttribute('data-qe-pick'), kind = (QE[type].fields.filter(function (d) { return d[0] === k; })[0] || [])[2], opts = pickOptions(kind);
      var hid = pnl.querySelector('input[type=hidden][data-qe="' + k + '"]');
      function sync() {
        var t = inp.value.trim().toLocaleLowerCase('ru'), hit = null;
        if (!t) hit = { id: '' };
        else { hit = opts.filter(function (o) { return o.label.toLocaleLowerCase('ru') === t; })[0]; if (!hit) { var part = opts.filter(function (o) { return o.label.toLocaleLowerCase('ru').indexOf(t) >= 0; }); if (part.length === 1) hit = part[0]; } }
        inp.toggleAttribute('data-qe-bad', !hit);
        if (hit) hid.value = hit.id;
        return !!hit;
      }
      inp.addEventListener('input', sync); inp.addEventListener('change', function () { if (sync()) { var o = opts.filter(function (x) { return x.id === hid.value; })[0]; if (o) inp.value = o.label; } });
      inp.__wkSync = sync;
    });
    wireQE(pnl, type, id, raw, box);
    pnl.querySelector('.wk-qe-cancel').addEventListener('click', function () { closePanel(box); });
    pnl.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.preventDefault(); closePanel(box); } });
    pnl.addEventListener('submit', function (e) {
      e.preventDefault();
      var changes = {}, msg = pnl.querySelector('.wk-qe-msg');
      var bad = [].filter.call(pnl.querySelectorAll('[data-qe-pick]'), function (inp) { return !inp.__wkSync(); });
      if (bad.length) { msg.textContent = 'Не нашёл: «' + bad[0].value.trim() + '». Выбери вариант из подсказок или очисти поле.'; bad[0].focus(); return; }
      pnl.querySelectorAll('[data-qe]').forEach(function (el) { var k = el.getAttribute('data-qe'), v = el.value.trim(); if (String(raw[k] == null ? '' : raw[k]).trim() !== v) changes[k] = v; });
      if ('status' in changes || ['fruit_article_id', 'fruit2_article_id'].some(function (k) { return k in changes; })) changes.status = pnl.querySelector('[data-qe="status"]') ? pnl.querySelector('[data-qe="status"]').value.trim() : raw.status;
      if ('name' in changes && !changes.name) { msg.textContent = 'Название не может быть пустым.'; return; }
      if (!Object.keys(changes).length) { closePanel(box); return; }
      var ok = false; try { ok = window.__wikiQuickSave(type, id, changes); } catch (er) { console.warn(er); }
      if (!ok) { msg.textContent = 'Не удалось сохранить в этом браузере. Попробуй ещё раз или открой редактор.'; return; }
      try { window.openArticleByType(type, id); } catch (er) {}
      setTimeout(function () { toastQE('Сохранено'); }, 50);
    });
    var target = focusKey && pnl.querySelector('[data-qe="' + focusKey + '"]');
    (target || pnl.querySelector('[data-qe]')).focus();
    pnl.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  window.__wkQePanel = function (type, id, key) { return openPanel(type, id, key); };
  function toastQE(t) { var n = document.createElement('div'); n.className = 'wk-qe-toast'; n.setAttribute('role', 'status'); n.textContent = t; document.body.appendChild(n); setTimeout(function () { n.remove(); }, 2200); }
  function decorateQE() {
    var st = currentArticle(); if (!st || !canEdit()) return;
    var box = document.getElementById(QE[st.type].content); if (!box) return;
    var h1 = box.querySelector('h1');
    if (h1 && !h1.querySelector('.wk-qe-pen')) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'wk-qe-pen wk-qe-main'; b.title = 'Быстрая правка: имя, фото, статус, плод, корабль'; b.setAttribute('aria-label', 'Быстрая правка статьи');
      b.addEventListener('click', function (e) { e.stopPropagation(); openPanel(st.type, st.id, 'name'); });
      h1.appendChild(b);
    }
    if (st.type === 'character') Object.keys(SECTION_FIELD).forEach(function (cls) {
      var h2 = box.querySelector('.' + cls + ' > h2'); if (!h2 || h2.querySelector('.wk-qe-pen')) return;
      var b = document.createElement('button'); b.type = 'button'; b.className = 'wk-qe-pen'; b.title = 'Изменить'; b.setAttribute('aria-label', 'Изменить: ' + h2.textContent.trim());
      b.addEventListener('click', function (e) { e.stopPropagation(); openPanel('character', st.id, SECTION_FIELD[cls]); });
      h2.appendChild(b);
    });
    decorateDesc(st, box);
    var media = box.querySelector('.article-hero-media');
    if (!media && !box.querySelector('.wk-qe-addphoto') && h1) {
      var ap = document.createElement('button'); ap.type = 'button'; ap.className = 'wk-qe-addphoto'; ap.textContent = '＋ Добавить фото';
      ap.addEventListener('click', function (e) { e.stopPropagation(); openPanel(st.type, st.id, st.type === 'character' ? 'person_link' : 'image'); });
      h1.insertAdjacentElement('afterend', ap);
    }
    if (media && box.querySelector('.wk-qe-addphoto')) box.querySelector('.wk-qe-addphoto').remove();
    if (media && !media.querySelector('.wk-qe-photo')) {
      var pb = document.createElement('button'); pb.type = 'button'; pb.className = 'wk-qe-photo'; pb.textContent = '🖼 Изменить фото';
      pb.addEventListener('click', function (e) { e.stopPropagation(); openPanel(st.type, st.id, st.type === 'character' ? 'person_link' : 'image'); });
      media.appendChild(pb);
    }
  }
  /* ---------- П.2. Описание правится прямо в статье, на месте текста ---------- */
  function decorateDesc(st, box) {
    var sec = box.querySelector('.description-section');
    if (!sec) {
      // Описания нет вовсе — предлагаем добавить его там же, где оно появится.
      var details = box.querySelector('.article-hero-details');
      if (!details || details.querySelector('.wk-de-add')) return;
      var raw0 = window.__wikiRawRecord ? window.__wikiRawRecord(st.type, st.id) : null;
      if (!raw0 || String(raw0.description || '').trim()) return;
      var add = document.createElement('div'); add.className = 'description-section wk-de-add';
      add.innerHTML = '<h2>Описание</h2><div class="article-text wk-de-empty">Описания пока нет.</div>';
      details.appendChild(add); sec = add;
    }
    var h2 = sec.querySelector(':scope > h2'); if (!h2 || h2.querySelector('.wk-qe-pen')) return;
    var b = document.createElement('button'); b.type = 'button'; b.className = 'wk-qe-pen'; b.title = 'Изменить описание прямо здесь'; b.setAttribute('aria-label', 'Изменить описание');
    b.addEventListener('click', function (e) { e.stopPropagation(); openDescEdit(st.type, st.id, sec); });
    h2.appendChild(b);
    var txt = sec.querySelector('.article-text');
    if (txt && !txt.__wkDbl) { txt.__wkDbl = 1; txt.addEventListener('dblclick', function () { openDescEdit(st.type, st.id, sec); }); txt.title = 'Двойной клик — изменить описание'; }
  }
  function openDescEdit(type, id, sec) {
    if (sec.querySelector('.wk-de')) { var t0 = sec.querySelector('.wk-de textarea'); if (t0) t0.focus(); return; }
    var raw = window.__wikiRawRecord ? window.__wikiRawRecord(type, id) : null; if (!raw) return;
    var text = sec.querySelector('.article-text');
    var ed = document.createElement('div'); ed.className = 'wk-de';
    ed.innerHTML = '<textarea class="wk-de-text" aria-label="Описание" placeholder="Расскажи о персонаже…">' + esc(raw.description || '') + '</textarea>' +
      '<div class="wk-de-bar"><span class="wk-de-count"></span><span class="wk-de-keys">Ctrl+Enter — сохранить · Esc — отмена</span>' +
      '<button type="button" class="wk-qe-cancel wk-de-cancel">Отмена</button><button type="button" class="wk-qe-save wk-de-save">Сохранить</button></div><div class="wk-qe-msg wk-de-msg" aria-live="polite"></div>';
    if (text) { text.hidden = true; text.after(ed); } else sec.appendChild(ed);
    var ta = ed.querySelector('textarea'), cnt = ed.querySelector('.wk-de-count');
    function size() { ta.style.height = 'auto'; ta.style.height = Math.min(Math.max(ta.scrollHeight + 2, 120), window.innerHeight * 0.7) + 'px'; var n = ta.value.trim().length; cnt.textContent = n + ' ' + plural(n, 'символ', 'символа', 'символов'); }
    function close() { ed.remove(); if (text) text.hidden = false; }
    function save() {
      var v = ta.value.replace(/\s+$/, '');
      if (v === String(raw.description || '').replace(/\s+$/, '')) { close(); return; }
      var ok = false; try { ok = window.__wikiQuickSave(type, id, { description: v }); } catch (er) { console.warn(er); }
      if (!ok) { ed.querySelector('.wk-de-msg').textContent = 'Не удалось сохранить в этом браузере. Попробуй ещё раз.'; return; }
      var y = window.scrollY;
      try { window.openArticleByType(type, id); } catch (er) {}
      requestAnimationFrame(function () { window.scrollTo(0, y); });
      setTimeout(function () { toastQE('Описание сохранено'); }, 50);
    }
    ta.addEventListener('input', size);
    ta.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); close(); }
      else if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); save(); }
    });
    ed.querySelector('.wk-de-cancel').addEventListener('click', close);
    ed.querySelector('.wk-de-save').addEventListener('click', save);
    size(); ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length);
  }
  (function watchQE() {
    var pending = 0;
    new MutationObserver(function () { if (pending) return; pending = requestAnimationFrame(function () { pending = 0; try { decorateQE(); } catch (e) {} }); })
      .observe(document.body, { childList: true, subtree: true });
  })();

  window.__wkV3 = { FX_FIELDS: FX_FIELDS };
})();

