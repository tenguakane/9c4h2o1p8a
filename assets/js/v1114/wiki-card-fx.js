/* wk-static-js v1114: wiki-card-fx */

(function () {
  'use strict';
  var FX = [
    { v: 'none', n: 'Без эффекта' },
    { v: 'gloss', n: 'Глянец' },
    { v: 'holo', n: 'Голограмма · радужная' },
    { v: 'reverse', n: 'Голограмма · обратная' },
    { v: 'holo-ocean', n: 'Голограмма · океан' },
    { v: 'holo-sunset', n: 'Голограмма · закат' },
    { v: 'holo-galaxy', n: 'Голограмма · галактика' },
    { v: 'rainbow-foil', n: 'Радужная фольга · яркая' },
    { v: 'oilslick', n: 'Бензиновая плёнка · жидкая радуга' },
    { v: 'parallax', n: 'Параллакс слоёв' },
    { v: 'glitch', n: 'Помехи (глитч)' },
    { v: 'holo-aurora', n: 'Голограмма · северное сияние' },
    { v: 'holo-gold', n: 'Голограмма · золотая' },
    { v: 'holo-mono', n: 'Голограмма · серебряная' },
    { v: 'holo-accent', n: 'Голограмма · цвет статьи' },
    { v: 'holo-sparkle', n: 'Голограмма с текстурой · блёстки' },
    { v: 'holo-stars', n: 'Голограмма с текстурой · звёзды' },
    { v: 'holo-rays', n: 'Голограмма с текстурой · лучи' },
    { v: 'holo-scan', n: 'Голограмма с текстурой · линии' },
    { v: 'holo-waves', n: 'Голограмма с текстурой · волны' },
    { v: 'holo-checker', n: 'Голограмма с текстурой · клетка' },
    { v: 'holo-grain', n: 'Голограмма с текстурой · зерно' },
    { v: 'cosmos', n: 'Космос' },
    { v: 'refractor', n: 'Покрытие · рефрактор' },
    { v: 'iridescent', n: 'Покрытие · иридисцентное' },
    { v: 'diagonal', n: 'Покрытие · диагональный перелив' },
    { v: 'crosshatch', n: 'Покрытие · перекрёстная штриховка' },
    { v: 'lenticular', n: 'Покрытие · лентикулярное' },
    { v: 'matte', n: 'Покрытие · матовое' },
    { v: 'glass', n: 'Покрытие · стекло' },
    { v: 'liquid-metal', n: 'Покрытие · жидкий металл' },
    { v: 'gold', n: 'Фольга · золото' },
    { v: 'silver', n: 'Фольга · серебро' },
    { v: 'foil-rose', n: 'Фольга · розовое золото' },
    { v: 'foil-copper', n: 'Фольга · медь' },
    { v: 'foil-emerald', n: 'Фольга · изумруд' },
    { v: 'foil-sapphire', n: 'Фольга · сапфир' },
    { v: 'foil-ruby', n: 'Фольга · рубин' },
    { v: 'foil-violet', n: 'Фольга · аметист' },
    { v: 'foil-black', n: 'Фольга · чёрный хром' },
    { v: 'foil-accent', n: 'Фольга · цвет статьи' },
    { v: 'armament', n: 'Воля вооружения' },
    { v: 'strings', n: 'Нити (Ито Ито)' }
  ];
  // Эти эффекты видны и без наведения — теперь они в списке постоянных.
  // Старые записи с ними в card_fx показываются как постоянный эффект.
  var MOVED_FX = [
    { v: 'prism', n: 'Призма (радужная рамка)' },
    { v: 'accentprism', n: 'Призма цвета статьи' },
    { v: 'room', n: 'ROOM (Опэ Опэ)' },
    { v: 'poneglyph', n: 'Понеглиф' },
    { v: 'ice', n: 'Лёд' },
    { v: 'wanted', n: 'Старый плакат' }
  ];
  window.__wikiCardFxMoved = MOVED_FX;
  function isMoved(v) { return MOVED_FX.some(function (x) { return x.v === v; }); }
  var REMOVED_FX = ['glitter'];
  // Постоянные эффекты: идут сами (видно и на телефоне без касания), сочетаются с эффектом при наклоне.
  var AMB = [
    { v: 'none', n: 'Без постоянного эффекта' },
    { v: 'prism', n: 'Призма (радужная рамка)' },
    { v: 'accentprism', n: 'Призма цвета статьи' },
    { v: 'room', n: 'ROOM (Опэ Опэ)' },
    { v: 'poneglyph', n: 'Понеглиф' },
    { v: 'ice', n: 'Лёд' },
    { v: 'wanted', n: 'Старый плакат' },
    { v: 'shine', n: 'Блик по металлу' },
    { v: 'goldshine', n: 'Золотой блик' },
    { v: 'rainbowshine', n: 'Радужный блик' },
    { v: 'twinkle', n: 'Мерцающие искры' },
    { v: 'holodrift', n: 'Плывущая голограмма' },
    { v: 'neon', n: 'Неон' },
    { v: 'scorch', n: 'Подпалённая бумага' },
    { v: 'lava', n: 'Лавовая лампа' },
    { v: 'mud', n: 'Грязь' },
    { v: 'fire', n: 'Пламя' },
    { v: 'phoenix', n: 'Синее пламя Феникса' },
    { v: 'smoke', n: 'Дым' },
    { v: 'dark', n: 'Тьма' },
    { v: 'thunder', n: 'Молния' },
    { v: 'light', n: 'Свет (Пика Пика)' },
    { v: 'magma', n: 'Магма' },
    { v: 'frost', n: 'Ледниковый период' },
    { v: 'sand', n: 'Песчаная буря' },
    { v: 'sea', n: 'Морская глубина' },
    { v: 'rain', n: 'Дождь' },
    { v: 'poison', n: 'Яд' },
    { v: 'souls', n: 'Души (Йоми Йоми)' },
    { v: 'haoclash', n: 'Столкновение королевских воль' },
    { v: 'drums', n: 'Барабаны освобождения' },
    { v: 'sakura', n: 'Сакура' },
    { v: 'bubbles', n: 'Пузыри Сабаоди' },
    { v: 'claws', n: 'Следы когтей' },
    { v: 'fangs', n: 'Укус (следы зубов)' },
    { v: 'swords', n: 'Удары мечей' },
    { v: 'daggers', n: 'Удары кинжалами' },
    { v: 'explosion', n: 'Взрыв' },
    { v: 'quake', n: 'Землетрясение (Гура Гура)' },
    { v: 'sweets', n: 'Сладости' },
    { v: 'devil', n: 'Дьявольская аура' },
    { v: 'barrier', n: 'Барьер (Бари Бари)' },
    { v: 'ghosts', n: 'Призраки (Хоро Хоро)' },
    { v: 'love', n: 'Любовь (Мэро Мэро)' },
    { v: 'diamond', n: 'Алмаз (Кира Кира)' },
    { v: 'mochi', n: 'Моти (Мочи Мочи)' },
    { v: 'flowers', n: 'Цветы (Хана Хана)' },
    { v: 'rust', n: 'Ржавчина (Сабэ Сабэ)' },
    { v: 'fireflies', n: 'Светлячки' },
    { v: 'stardust', n: 'Звёздная пыль' },
    { v: 'comets', n: 'Падающие звёзды' },
    { v: 'confetti', n: 'Конфетти' },
    { v: 'runes', n: 'Парящие руны' },
    { v: 'aurora', n: 'Северное сияние' },
    { v: 'ripples', n: 'Круги на воде' },
    { v: 'rays', n: 'Лучи света' },
    { v: 'leaves', n: 'Листопад' }
  ];
  window.__wikiCardAmbList = AMB;
  // Эффекты, которые состоят только из частиц: теперь они в редакторе частиц конструктора.
  // Из списка выбора убраны, но у статей, где они уже стоят, продолжают работать.
  window.__wikiCardAmbHidden = ['twinkle', 'smoke', 'dark', 'light', 'souls', 'claws', 'swords', 'daggers', 'ghosts', 'flowers', 'fireflies', 'stardust', 'comets', 'confetti', 'runes', 'aurora', 'ripples', 'rays', 'leaves'];
  function isAmb(v) { return AMB.some(function (x) { return x.v === v && v !== 'none'; }); }
  var MUGIWARA = ['char_luffy', 'char_zoro', 'char_nami', 'char_usopp', 'char_sanji', 'char_chopper', 'char_robin', 'char_franky', 'char_brook', 'char_jinbe'];
  var WK_DEL_FX = ['reverse', 'holo-sunset', 'holo-aurora', 'holo-accent', 'holo-rays', 'holo-scan', 'holo-waves', 'holo-checker', 'iridescent', 'crosshatch', 'lenticular', 'foil-sapphire', 'foil-accent', 'armament'], WK_DEL_AMB = ['accentprism', 'ice', 'wanted', 'scorch', 'light', 'souls', 'drums', 'claws', 'fangs', 'swords', 'daggers', 'barrier', 'ghosts', 'flowers', 'rust', 'fireflies', 'stardust', 'comets', 'confetti', 'runes', 'aurora', 'ripples', 'rays', 'leaves'];
  FX = FX.filter(function (x) { return WK_DEL_FX.indexOf(x.v) < 0; });
  AMB = AMB.filter(function (x) { return WK_DEL_AMB.indexOf(x.v) < 0; });
  window.__wikiCardAmbList = AMB;
  WK_DEL_FX.forEach(function (v) { REMOVED_FX.push(v); });
  window.__wikiCardFxList = FX;
  // Оформление наград общее для всех карточек (окно «Награды» → «Оформление»), хранится в общем наборе настроек.
  function rwLook() {
    var c = window.__wkRwLookCache; if (c && Date.now() - c.t < 1500) return c.v;
    var v = {}; try { var m = JSON.parse(localStorage.getItem('onePieceWikiMedalArtV1') || '{}'); v = m && m['rw:look'] && typeof m['rw:look'] === 'object' ? m['rw:look'] : {}; } catch (e) {}
    window.__wkRwLookCache = { t: Date.now(), v: v }; return v;
  }
  window.__wkRewardLook = rwLook;
  function defaultFx(type, rec) {
    if (type === 'character' && rec && MUGIWARA.indexOf(String(rec.id)) >= 0) return 'holo';
    return '';
  }
  window.__wikiCardFxDefault = defaultFx;
  window.__wikiCardFxDefaultWhy = function (type, rec) { var d = defaultFx(type, rec); return d === 'holo' ? 'команда Мугивар' : ''; };
  function raw(rec) { return rec && (rec.__wikiRaw || rec); }
  function ownAmb(r) { var v = r && r.card_shine; if (v === true || v === 'true' || v === 1) return 'shine'; v = typeof v === 'string' ? v.trim() : ''; return v && v !== 'none' && isAmb(v) ? v : ''; }
  // Эффекты, заданные для фото по арке: действуют, пока на карточке именно это фото
  function arcOv(type, rec) { if (type !== 'character' || !rec || !window.__wikiLatestArcPhoto) return null; try { var ph = window.__wikiLatestArcPhoto(rec); return ph && (ph.fx || ph.amb || ph.cs) ? ph : null; } catch (e) { return null; } }
  // Удалённые эффекты из старых записей и импортов → ближайшая замена (или без эффекта)
  var LEGACY_FX = { 'foil-black-grain': 'foil-black', 'foil-silver-plate': 'silver', 'foil-silver-brushed': 'silver', 'foil-silver-hammered': 'silver', 'foil-gold-brushed': 'gold', 'foil-gold-grain': 'gold', 'foil-copper-hammered': 'foil-copper', 'foil-rose-sparkle': 'foil-rose', 'gear5': '', 'prism-shards': '', 'scan': '', 'pearl': '' };
  function fxOf(type, rec) { if (type === 'reward') { var lf = rwLook().fx; return lf && lf !== 'none' ? lf : ''; } var r = raw(rec), ov = arcOv(type, rec); var v = ov && ov.fx ? String(ov.fx).trim() : r ? String(r.card_fx || '').trim() : ''; if (isMoved(v)) return ownAmb(r) && ownAmb(r) !== v ? v : ''; if (Object.prototype.hasOwnProperty.call(LEGACY_FX, v)) v = LEGACY_FX[v]; if (isAmb(v) || REMOVED_FX.indexOf(v) >= 0) v = ''; return v || defaultFx(type, rec) || ''; }
  function defaultAmb(type) { return ''; }
  function csOf(type, rec) { var o = arcOv(type, rec); if (o && o.cs) return o.cs; return (raw(rec) || {}).card_style; }
  window.__wikiCardAmbDefault = defaultAmb;
  function ambOf(type, rec) {
    if (type === 'reward') { var la = rwLook().amb; return la && la !== 'none' ? la : ''; }
    var r = raw(rec); if (!r) return '';
    var ov = arcOv(type, rec);
    var v = ov && ov.amb ? ov.amb : r.card_shine;
    if (v === true || v === 'true' || v === 1) return 'shine';
    v = typeof v === 'string' ? v.trim() : '';
    var f = ov && ov.fx ? '' : String(r.card_fx || '').trim();
    if (v === 'none') return isMoved(f) ? f : ''; // эффект переехал из «при наклоне» в постоянные
    if (isAmb(v)) return v;
    if (isAmb(f)) return f; // старые записи: эффект был в общем списке
    return defaultAmb(type);
  }
  window.__wikiCardAmb = ambOf;
  window.__wikiCardFx = fxOf;
  /* ---------- Эффекты шрифта ---------- */
  var TFX = [
    { v: 'none', n: 'Обычный шрифт' },
    { v: 'custom', n: '🎨 Свой цвет — перелив (настрой ниже)' },
    { v: 'shimmer', n: 'Переливающийся' },
    { v: 'accent', n: 'Цвет статьи' },
    { v: 'gold', n: 'Золото' },
    { v: 'chrome', n: 'Хром' },
    { v: 'bronze', n: 'Бронза' },
    { v: 'rainbow', n: 'Радуга' },
    { v: 'neon', n: 'Неон' },
    { v: 'fire', n: 'Пламя' },
    { v: 'phoenix', n: 'Синее пламя' },
    { v: 'magma', n: 'Магма' },
    { v: 'thunder', n: 'Молния' },
    { v: 'ice', n: 'Лёд' },
    { v: 'sea', n: 'Морская волна' },
    { v: 'haki', n: 'Королевская воля' },
    { v: 'yami', n: 'Тьма' },
    { v: 'gear5', n: 'Ника' },
    { v: 'poneglyph', n: 'Понеглиф' },
    { v: 'glitch', n: 'Глитч' },
    { v: 'mist', n: 'Дымка' },
    { v: 'blood', n: 'Кровь' },
    { v: 'toxic', n: 'Кислота' },
    { v: 'galaxy', n: 'Космос' },
    { v: 'sakura', n: 'Сакура' },
    { v: 'devilfruit', n: 'Дьявольский фрукт' },
    { v: 'wanted', n: 'Плакат розыска · капс' },
    { v: 'rainbowcaps', n: 'Радужный плакат · капс' },
    { v: 'marine', n: 'Морской дозор · капс' },
    { v: 'yonko', n: 'Йонко · капс' },
    { v: 'jollyroger', n: 'Весёлый Роджер · капс' },
    { v: 'scroll', n: 'Древний свиток · капс' },
    { v: 'redline', n: 'Ред Лайн · капс' },
    { v: 'dressrosa', n: 'Колизей Дрессрозы · капс' },
    { v: 'samurai', n: 'Самурай Вано · капс' },
    { v: 'comic', n: 'Комикс' },
    { v: 'sunset', n: 'Закат' },
    { v: 'aurora', n: 'Северное сияние' },
    { v: 'mint', n: 'Мята' },
    { v: 'peach', n: 'Персик' },
    { v: 'lilac', n: 'Сирень' },
    { v: 'emerald', n: 'Изумруд' },
    { v: 'ruby', n: 'Рубин' },
    { v: 'sapphire', n: 'Сапфир' },
    { v: 'amber', n: 'Янтарь' },
    { v: 'cotton', n: 'Сахарная вата' },
    { v: 'twilight', n: 'Сумерки' }
  ];
  // Удалённые стили: у статей, где они были выбраны, — обычный шрифт.
  var REMOVED_TFX = ['room', 'emboss', 'outline', 'parchment', 'candy', 'diamond', 'hologram', 'retro', 'longshadow'];
  window.__wikiTextFxList = TFX;
  function statusText(r) { var v = r && r.status; return (Array.isArray(v) ? v.join(',') : String(v || '')).toLowerCase(); }
  function defaultTfx(type, rec, el) {
    var r = raw(rec) || {};
    if (type === 'character') {
      if (MUGIWARA.indexOf(String(r.id || (rec && rec.id))) >= 0) return 'shimmer';
      var st = statusText(r);
      if (/(^|,)\s*(король|королевская семья)/.test(st)) return 'gold';
      if (/шичибукай|бывшая императрица/.test(st)) return 'haki';
      if (/революционер/.test(st)) return 'fire';
      if (/мировая знать/.test(st)) return 'chrome';
      return '';
    }
    if (type === 'reward' && el) { if (el.classList.contains('reward-place-gold')) return 'gold'; if (el.classList.contains('reward-place-silver')) return 'chrome'; if (el.classList.contains('reward-place-bronze')) return 'bronze'; return ''; }
    if (type === 'story') { var o = r.ongoing; return (o === true || o === 'true') ? 'neon' : ''; }
    return '';
  }
  window.__wikiTextFxDefault = function (type, rec) { return defaultTfx(type, rec, null); };
  function tfxOf(type, rec, el) { var r = raw(rec); var v = r ? String(r.title_fx || '').trim() : ''; if (v === 'none' || REMOVED_TFX.indexOf(v) >= 0) return ''; return v || defaultTfx(type, rec, el) || ''; }
  window.__wikiTextFx = tfxOf;
  function applyTfx(el, v) { if (!el) return; if (v) { if (el.getAttribute('data-tfx') !== v) el.setAttribute('data-tfx', v); } else if (el.hasAttribute('data-tfx')) el.removeAttribute('data-tfx'); }
  function arr(type) { try { return { character: characters, story: storyArcs, reward: rewards, fruit: fruits, useful: usefulArticles }[type] || []; } catch (e) { return []; } }
  function byId(type, id) { return arr(type).find(function (x) { return String(x.id) === String(id); }) || null; }
  function topReward(cid) { var list = arr('reward').filter(function (r) { return String(r.character_id) === String(cid); }); list.sort(function (a, b) { return (Number(b.reward) || 0) - (Number(a.reward) || 0); }); return list[0] || null; }
  // Цвет статьи — тот же, что у рамки статьи и навигации (статус персонажа, сага, тип плода, тип статьи).
  function accentFor(type, rec) {
    var r = raw(rec) || {};
    try {
      if (type === 'character' && typeof getCharacterStatusAccent === 'function') return getCharacterStatusAccent(r.status);
      if (type === 'story' && typeof getSagaAccent === 'function') return getSagaAccent(r.saga);
      if (type === 'fruit' && typeof getFruitTypeAccent === 'function') return getFruitTypeAccent(r.type);
      if (type === 'useful' && typeof usefulTypeAccent === 'function') return usefulTypeAccent(r.type);
      if (type === 'reward') { var c = byId('character', r.character_id); if (c && typeof getCharacterStatusAccent === 'function') return getCharacterStatusAccent(c.status); }
    } catch (e) {}
    return '';
  }
  window.__wikiFxAccent = accentFor;
  // Какая статья за карточкой.
  function identify(el) {
    var oc = el.getAttribute('onclick') || '', m;
    if (el.classList.contains('reward-item-link') || el.classList.contains('reward-grid-card')) { var cid = el.getAttribute('data-character-id'); return cid ? { type: 'reward', rec: topReward(cid) } : null; }
    if ((m = oc.match(/open(?:Recent|Favorite)Article\('(\w+)',\s*'([^']+)'/))) return { type: m[1], rec: byId(m[1], m[2]) };
    if ((m = oc.match(/openCharacterArticle\('([^']+)'/))) return { type: 'character', rec: byId('character', m[1]) };
    if (el.hasAttribute('data-story-arc-id')) return { type: 'story', rec: byId('story', el.getAttribute('data-story-arc-id')) };
    if (el.hasAttribute('data-fruit-id')) { var fid = el.getAttribute('data-fruit-id'); try { fid = decodeURIComponent(fid); } catch (e) {} return { type: 'fruit', rec: byId('fruit', fid) }; }
    if (el.hasAttribute('data-useful-id')) { var uid = el.getAttribute('data-useful-id'); try { uid = decodeURIComponent(uid); } catch (e) {} return { type: 'useful', rec: byId('useful', uid) }; }
    return null;
  }
  function hashNum(s) { var h = 2166136261; s = String(s || ''); for (var i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; }
  function hashDelay(id) { var h = 0; String(id || '').split('').forEach(function (c) { h = (h * 31 + c.charCodeAt(0)) >>> 0; }); return (h % 4000) / 1000; }
  function rng(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  /* ---------- Частицы постоянных эффектов ----------
     c — класс частицы, n — сколько, wrap — общий слой с размытием, pos — где рождаются,
     t — длительность (с), s — размер, v — число вариантов внешности. */
  // Пламя ниже (слой сжат по высоте в CSS), искр больше: крупные медленные + мелкие быстрые.
  var FIRE_PARTS = [{ c: 'fb', n: 7, wrap: 'wk-fl', pos: 'bottom', t: [0.8, 1.4], s: [0.8, 1.2] }, { c: 'fp', n: 58, wrap: 'wk-fl', pos: 'bottom', t: [0.85, 1.6], s: [0.6, 1.25], v: 2 }, { c: 'e eh', n: 9, pos: 'bottom', t: [3.4, 5.4], s: [0.5, 1.4], v: 2 }, { c: 'e eh', n: 7, pos: 'bottom', t: [2.3, 3.4], s: [0.25, 0.6], v: 2 }];
  var PARTS = {
    goldshine: [{ c: 'gl', n: 6, pos: 'any', s: [0.45, 0.9], sync: 'gold' }],
    twinkle: [{ c: 'tw', n: 14, pos: 'any', t: [2.2, 3.8], s: [0.7, 1.5], v: 3 }],
    fire: FIRE_PARTS,
    phoenix: FIRE_PARTS,
    magma: [{ c: 'e', n: 8, pos: 'bottom', t: [3, 5.5], s: [0.5, 1.2], v: 2 }],
    dark: [{ c: 'd', n: 10, wrap: 'wk-dk', pos: 'edgeLow', t: [6, 10], s: [0.7, 1.3] }, { c: 'm', n: 9, pos: 'any', t: [3.5, 6], s: [0.6, 1.3] }],
    frost: [{ c: 'sn', n: 16, pos: 'top', t: [6, 11], s: [0.6, 1.3], v: 2 }],
    light: [{ c: 'bm', n: 3, pos: 'any', t: [4.5, 7.5], s: [0.6, 1.4], v: 2 }, { c: 'tw', n: 6, pos: 'any', t: [2.4, 3.8], s: [0.4, 0.9], cls: 'v1' }],
    souls: [{ c: 'so', n: 5, pos: 'low', t: [8, 13], s: [0.7, 1.2] }],
    haoclash: [{ c: 'bo', n: 4, pos: 'edge', t: [2.6, 4.4], s: [0.7, 1.2], v: 2 }],
    drums: [{ c: 'cl', n: 7, wrap: 'wk-cl', pos: 'edge', t: [4, 7], s: [0.7, 1.3] }],
    sand: [{ c: 'gu', n: 3, pos: 'any', t: [2.8, 4.6], s: [0.8, 1.3] }],
    // burst — частицы вылетают вместе со вспышкой эффекта; burst0 — у всех карточек одновременно (землетрясение).
    claws: [{ c: 'cw', n: 5, pos: 'any', t: [4.2, 6.8], s: [0.7, 1.2], v: 3 }],
    // Кинжалы: много коротких быстрых порезов в разных местах и в разное время, каждый небольшой.
    daggers: [{ c: 'dg', n: 10, pos: 'any', t: [1.2, 2.4], s: [0.7, 1.3], v: 2 }],
    swords: [{ c: 'sw', n: 3, pos: 'any', t: [4.4, 4.4], s: [0.7, 1.2], v: 2, sync: 'burst', jit: 0.55 }],
    explosion: [{ c: 'xd', n: 16, pos: 'any', t: [5.6, 5.6], s: [0.6, 1.4], sync: 'burst', jit: 0.05 }],
    quake: [{ c: 'qd', n: 12, pos: 'top', t: [5, 5], s: [0.6, 1.4], sync: 'burst0', jit: 0.9 }],
    sweets: [{ c: 'cy', n: 8, pos: 'top', t: [6, 10], s: [0.7, 1.2], v: 4 }],
    devil: [{ c: 'dv', n: 4, pos: 'low', t: [7, 11], s: [0.7, 1.3] }, { c: 'e', n: 8, pos: 'bottom', t: [3, 5], s: [0.6, 1.3], v: 2 }],
    ghosts: [{ c: 'gh', n: 4, pos: 'any', t: [7, 11], s: [0.75, 1.25], v: 2 }],
    love: [{ c: 'ht', n: 9, pos: 'low', t: [5, 8], s: [0.6, 1.3], v: 2 }],
    diamond: [{ c: 'tw', n: 7, pos: 'any', t: [2, 3.6], s: [0.4, 1] }, { c: 'tw', n: 3, pos: 'any', t: [2.4, 3.8], s: [0.5, 1], cls: 'v2' }],
    mochi: [{ c: 'mo', n: 5, pos: 'any', t: [4, 7], s: [0.7, 1.25] }],
    flowers: [{ c: 'fw', n: 7, pos: 'any', t: [4.5, 7.5], s: [0.6, 1.3], v: 3 }],
    smoke: [{ c: 'sm', n: 8, pos: 'low', t: [8, 13], s: [0.7, 1.2], v: 3 }],
    sea: [{ c: 'ms', n: 26, pos: 'any', t: [8, 15], s: [0.4, 1.3], v: 2 }, { c: 'bb', n: 6, pos: 'bottom', t: [6, 10], s: [0.35, 0.9] }, { c: 'bl', n: 7, pos: 'any', t: [3.5, 7], s: [0.5, 1.4], v: 2 }],
    rain: [{ c: 'rp', n: 9, pos: 'any', t: [0.9, 1.6], s: [0.6, 1.3] }, { c: 'gd', n: 5, pos: 'any', t: [5, 9], s: [0.7, 1.3] }],
    rust: [{ c: 'rf', n: 9, pos: 'edge', t: [3.5, 6], s: [0.6, 1.3] }],
    bubbles: [{ c: 'bb', n: 7, pos: 'bottom', t: [8, 14], s: [0.9, 1.7] }, { c: 'bb', n: 9, pos: 'bottom', t: [6, 11], s: [0.35, 0.8] }],
    poison: [{ c: 'pb', n: 10, pos: 'bottom', t: [3.2, 6.2], s: [0.4, 1.3], v: 2 }]
  };
  function lerp(a, r) { return a[0] + (a[1] - a[0]) * r; }
  function place(pos, R) {
    var x = R() * 100, y = R() * 100;
    if (pos === 'bottom') { x = 4 + R() * 92; y = 100; }
    else if (pos === 'top') { y = -6; }
    else if (pos === 'low') { y = 72 + R() * 30; x = 10 + R() * 80; }
    else if (pos === 'edge' || pos === 'edgeLow') {
      var side = R(), k = R() * 12;
      if (pos === 'edgeLow') side = side * 0.75 + 0.25; // тьма тянется больше снизу и с боков
      if (side < 0.25) { y = k; } else if (side < 0.5) { x = k; } else if (side < 0.75) { x = 100 - k; } else { y = 100 - k * 0.5; }
    } else { x = 6 + R() * 88; y = 6 + R() * 88; }
    return [x, y];
  }
  function buildParts(el, amb, id, base) {
    var spec = PARTS[amb];
    var old = el.querySelector(':scope > .wk-amb-p');
    if (!spec) { if (old) old.remove(); return; }
    if (old && old.getAttribute('data-for') === amb) return;
    if (old) old.remove();
    var R = rng(hashNum(amb + ':' + id));
    var p = document.createElement('span'); p.className = 'wk-amb-p'; p.setAttribute('aria-hidden', 'true'); p.setAttribute('data-for', amb);
    spec.forEach(function (g) {
      var host = p;
      if (g.wrap) { host = p.querySelector(':scope > b.' + g.wrap); if (!host) { host = document.createElement('b'); host.className = g.wrap; p.appendChild(host); } }
      for (var i = 0; i < g.n; i++) {
        var q = document.createElement('i'), xy = place(g.pos, R), t = g.t ? lerp(g.t, R()) : 6.5;
        q.className = g.c + (g.cls ? ' ' + g.cls : g.v ? ' v' + Math.floor(R() * g.v) : '');
        var d = g.sync === 'gold' ? base + 2.21 * (xy[0] / 100 + 0.56) / 2.66 - 0.12 : g.sync === 'burst' ? base + R() * (g.jit || 0) : g.sync === 'burst0' ? R() * (g.jit || 0) : -R() * t;
        q.style.cssText = '--x:' + xy[0].toFixed(1) + '%;--y:' + xy[1].toFixed(1) + '%;--xn:' + xy[0].toFixed(1) + ';--yn:' + xy[1].toFixed(1) +
          ';--s:' + lerp(g.s || [1, 1], R()).toFixed(2) + ';--r:' + (R() * 2 - 1).toFixed(2) + ';--t:' + t.toFixed(2) + 's;--d:' + d.toFixed(2) + 's';
        host.appendChild(q);
      }
    });
    el.appendChild(p);
  }
  function ambFx(el, amb) {
    var host = el.querySelector(':scope > .wk-amb-fx');
    if (!isMoved(amb)) { if (host) host.remove(); return; }
    if (!host) {
      host = document.createElement('span'); host.className = 'wk-amb-fx wk-fx-on'; host.setAttribute('aria-hidden', 'true');
      host.innerHTML = '<span class="wk-fx-a"></span><span class="wk-fx-b"></span>';
      el.appendChild(host);
    }
    if (host.getAttribute('data-fx') !== amb) host.setAttribute('data-fx', amb);
  }
  // Частицы постоянных эффектов для конструктора: те же формы и движение, количество можно умножить.
  window.__wikiNativeParts = function (host, amb, id, mult, speed) {
    var old = host.querySelector(':scope > .wk-amb-p'); if (old) old.remove();
    var spec = PARTS[amb]; if (!spec) return;
    PARTS[amb] = spec.map(function (g) { var c = {}; for (var k in g) c[k] = g[k]; c.n = Math.max(1, Math.round(g.n * (mult || 1))); if (speed && speed !== 1) { var t0 = g.t || [6.5, 6.5]; c.t = [t0[0] / speed, t0[1] / speed]; } return c; });
    try { buildParts(host, amb, id, 0); } finally { PARTS[amb] = spec; }
  };
  function applyAmb(el, amb, id) {
    var old = el.querySelector(':scope > .wk-shine'); if (old) old.remove(); el.removeAttribute('data-shine');
    ambFx(el, amb);
    if (!amb || amb === 'none') { if (el.hasAttribute('data-amb')) el.removeAttribute('data-amb'); buildParts(el, '', id, 0); return; }
    if (el.getAttribute('data-amb') !== amb) el.setAttribute('data-amb', amb);
    var delay = hashDelay(id);
    if (!el.querySelector(':scope > .wk-amb-a')) {
      var a = document.createElement('span'); a.className = 'wk-amb-a'; a.setAttribute('aria-hidden', 'true'); a.style.animationDelay = delay.toFixed(2) + 's';
      var b = document.createElement('span'); b.className = 'wk-amb-b'; b.setAttribute('aria-hidden', 'true'); b.style.animationDelay = a.style.animationDelay;
      el.appendChild(a); el.appendChild(b);
    } else delay = parseFloat(el.querySelector(':scope > .wk-amb-a').style.animationDelay) || 0;
    buildParts(el, amb, id, delay);
  }
  window.__wikiApplyAmb = applyAmb;
  window.__wikiApplyShine = function (el, on, id) { applyAmb(el, on === true ? 'shine' : (on || ''), id); };
  function apply(el, fx) {
    if (!fx || fx === 'none') { if (el.hasAttribute('data-fx')) el.removeAttribute('data-fx'); return; }
    if (el.getAttribute('data-fx') !== fx) el.setAttribute('data-fx', fx);
    if (!el.querySelector(':scope > .wk-fx-a')) { var a = document.createElement('span'); a.className = 'wk-fx-a'; a.setAttribute('aria-hidden', 'true'); var b = document.createElement('span'); b.className = 'wk-fx-b'; b.setAttribute('aria-hidden', 'true'); el.appendChild(a); el.appendChild(b); }
  }
  function setAcc(el, c) { if (!el) return; if (c) { if (el.style.getPropertyValue('--wk-acc') !== c) el.style.setProperty('--wk-acc', c); } else if (el.style.getPropertyValue('--wk-acc')) el.style.removeProperty('--wk-acc'); }
  var ARTICLES = { characterArticleContent: 'character', storyArticleContent: 'story', fruitArticleContent: 'fruit', usefulArticleContent: 'useful' };
  function run() {
    pend = 0;
    document.querySelectorAll('.character-item').forEach(function (el) {
      // Скрытые (список под открытой статьёй) уже оформленные карточки не трогаем: оформим, когда они снова появятся.
      if (el.__wkFxSeen && el.getClientRects().length === 0) return;
      if (el.closest('#wikiEditorOverlay')) return;
      el.__wkFxSeen = 1;
      var pinA = el.getAttribute('data-wk-pin');
      if (pinA) { try { var PN = JSON.parse(decodeURIComponent(pinA)); apply(el, PN.fx); applyAmb(el, PN.amb, PN.id); if (window.__wikiApplyCardStyle) window.__wikiApplyCardStyle(el, PN.cs || '', PN.id); } catch (e) {} return; }
      var id = identify(el); if (!id || !id.rec) { var ct0 = el.querySelector('.card-title'); if (ct0 && window.__wikiApplyTitleStyle) window.__wikiApplyTitleStyle(ct0, '', ct0.getAttribute('data-tfx') || ''); return; }
      apply(el, fxOf(id.type, id.rec)); applyAmb(el, ambOf(id.type, id.rec), id.rec.id); try { window.__wkSetHue && window.__wkSetHue(el, id.rec, id.type); } catch (e) {}
      if (window.__wikiApplyCardStyle) window.__wikiApplyCardStyle(el, id.type === 'reward' ? (rwLook().cs || '') : csOf(id.type, id.rec), id.rec.id);
      var ct = el.querySelector('.card-title'), ctv = tfxOf(id.type, id.rec, el);
      applyTfx(ct, ctv); try { window.__wkTitleHue && window.__wkTitleHue(ct, id.rec, id.type); } catch (e) {}
      if (ct && window.__wikiApplyTitleStyle) window.__wikiApplyTitleStyle(ct, (raw(id.rec) || {}).title_style, ctv);
    });
    // Главное фото открытой статьи: эффекты и цвет статьи (неон, призма цвета статьи и т.п.).
    Object.keys(ARTICLES).forEach(function (cid) {
      var c = document.getElementById(cid); if (!c) return;
      var hid = c.getAttribute('data-wk-plus-for'); var hrec = hid ? byId(ARTICLES[cid], hid) : null;
      var h1 = c.querySelector('h1');
      var h1v = hrec ? tfxOf(ARTICLES[cid], hrec, null) : '';
      applyTfx(h1, h1v); try { window.__wkTitleHue && window.__wkTitleHue(h1, hrec, ARTICLES[cid]); } catch (e) {}
      if (h1 && window.__wikiApplyTitleStyle) window.__wikiApplyTitleStyle(h1, hrec ? (raw(hrec) || {}).title_style : '', h1v);
      if (window.__wikiApplyBodyFont) window.__wikiApplyBodyFont(c, hrec ? (raw(hrec) || {}).title_style : '');
      var acc = hrec ? accentFor(ARTICLES[cid], hrec) : '';
      setAcc(h1, acc);
      var w = c.querySelector('.article-inline-image-wrap'); if (!w) return;
      if (hrec) { apply(w, fxOf(ARTICLES[cid], hrec)); applyAmb(w, ambOf(ARTICLES[cid], hrec), hrec.id); setAcc(w, acc); try { window.__wkSetHue && window.__wkSetHue(w, hrec, ARTICLES[cid]); } catch (e) {} }
      if (window.__wikiApplyCardStyle) window.__wikiApplyCardStyle(w, hrec ? csOf(ARTICLES[cid], hrec) : '', hrec ? hrec.id : '');
    });
  }
  var pend = 0;
  var OWN = ['wk-fx-a', 'wk-fx-b', 'wk-amb-a', 'wk-amb-b', 'wk-amb-p', 'wk-amb-fx', 'wk-cs', 'wk-fl', 'wk-dk', 'wk-cl', 'wk-pv-glare'];
  function own(t) { if (!t || !t.classList) return false; for (var i = 0; i < OWN.length; i++) if (t.classList.contains(OWN[i])) return true; return false; }
  new MutationObserver(function (muts) {
    for (var i = 0; i < muts.length; i++) {
      var m = muts[i]; if (own(m.target)) continue;
      var onlyOwn = m.addedNodes.length + m.removedNodes.length > 0;
      for (var j = 0; j < m.addedNodes.length && onlyOwn; j++) if (!own(m.addedNodes[j])) onlyOwn = false;
      for (var k = 0; k < m.removedNodes.length && onlyOwn; k++) if (!own(m.removedNodes[k])) onlyOwn = false;
      if (onlyOwn) continue;
      schedRun(); return;
    }
  }).observe(document.body, { childList: true, subtree: true });
  var runLast = 0;
  function runNow() { runLast = Date.now(); run(); }
  function schedRun() { if (pend) return; var g = Date.now() - runLast; pend = g >= 400 ? requestAnimationFrame(runNow) : setTimeout(runNow, 400 - g); }
  setTimeout(run, 500);

  /* ---------- Превью эффекта в редакторе: крупная карточка с 3D-наклоном за курсором ---------- */
  var PV_EMPTY = 'linear-gradient(160deg,#3d4f73 0%,#24304a 38%,#1a2133 62%,#4a3140 100%)';
  function editorType() { var t = document.querySelector('#wikiEditorTabs .wiki-editor-tab.active[data-type]'); return t ? t.getAttribute('data-type') : ''; }
  function fieldVal(f, k) { var el = f.querySelector('[data-field="' + k + '"]'); if (!el) return ''; if (el.multiple) return Array.prototype.filter.call(el.options, function (o) { return o.selected; }).map(function (o) { return o.value; }).join(', '); return String(el.value || '').trim(); }
  function preview() {
    var f = document.getElementById('wikiEditorForm'); if (!f) return;
    var sel = f.querySelector('[data-field="card_fx"],[data-wk-hold="card_fx"]'); if (!sel) return;
    var box = sel.closest('[data-editor-field], .wiki-editor-field'); if (!box) return;
    var row = box.querySelector('.wk-fx-row');
    if (!row) {
      row = document.createElement('div'); row.className = 'wk-fx-row';
      row.innerHTML = '<span class="wk-fx-stage"><span class="wk-fx-preview"><span class="wk-fx-a"></span><span class="wk-fx-b"></span><span class="wk-pv-glare"></span></span></span><span class="wk-fx-info"><b></b><small></small></span>';
      box.appendChild(row); bindPreview(row.querySelector('.wk-fx-preview'));
    }
    var img = ['person_link', 'image', 'reward_image'].map(function (k) { return fieldVal(f, k); }).filter(Boolean)[0] || '';
    // Нет основного фото — берём фото последней арки из «Фото по аркам» (как на самой карточке).
    var apPos = '';
    if (!/^(https?:|data:image)/.test(img)) {
      try {
        var apl = JSON.parse(fieldVal(f, 'arc_photos') || '[]'), apBest = null, apS = -1;
        (Array.isArray(apl) ? apl : []).forEach(function (x) {
          var u = String(x && x.u || '').trim(); if (!x || !/^(https?:|data:image)/.test(u)) return;
          var a2 = (typeof storyArcs !== 'undefined' ? storyArcs : []).find(function (q) { return String(q.id) === String(x.arc); });
          var nums = a2 ? String(a2.chapters || '').match(/\d+/g) : null, sc = nums ? Math.max.apply(null, nums.map(Number)) : 0;
          if (!nums && a2) { var en = String(a2.episodes || '').match(/\d+/g); sc = en ? Math.max.apply(null, en.map(Number)) * 0.7 : 0; }
          if (sc >= apS) { apS = sc; apBest = x; }
        });
        if (apBest) { img = String(apBest.u).trim(); apPos = (apBest.x == null || apBest.x === '' ? 50 : apBest.x) + '% ' + (apBest.y == null || apBest.y === '' ? 50 : apBest.y) + '%'; }
      } catch (e) {}
    }
    try { var LK = f.__wkLook; if (LK && LK.id != null) { var pj = JSON.parse(fieldVal(f, 'arc_photos') || '[]').filter(function (q) { return q && String(q.arc) === LK.id; })[0]; if (pj && /^(https?:|data:image)/.test(String(pj.u || '').trim())) { img = String(pj.u).trim(); apPos = (pj.x == null || pj.x === '' ? 50 : pj.x) + '% ' + (pj.y == null || pj.y === '' ? 50 : pj.y) + '%'; } } } catch (e) {}
    var pv = row.querySelector('.wk-fx-preview');
    var hasImg = /^(https?:|data:image)/.test(img);
    pv.style.backgroundImage = hasImg ? 'url("' + img.replace(/"/g, '%22') + '")' : PV_EMPTY;
    pv.style.backgroundPosition = hasImg && apPos ? apPos : '';
    var empty = pv.querySelector('.wk-pv-empty');
    if (!hasImg && !empty) { empty = document.createElement('span'); empty.className = 'wk-pv-empty'; empty.textContent = 'Добавь фото — эффект будет на нём'; pv.appendChild(empty); }
    if (hasImg && empty) empty.remove();
    var type = editorType();
    var idv = fieldVal(f, 'id');
    var rec = byId(type, idv) || { id: idv };
    var fx = sel.value; if (REMOVED_FX.indexOf(fx) >= 0) fx = ''; var shv = f.querySelector('[data-field="card_shine"],[data-wk-hold="card_shine"]'); if (isMoved(fx) && !(shv && shv.value && shv.value !== 'none' && shv.value !== fx)) fx = 'none'; fx = fx || defaultFx(type, { id: idv });
    if (fx && fx !== 'none') pv.setAttribute('data-fx', fx); else pv.removeAttribute('data-fx');
    var sh = f.querySelector('[data-field="card_shine"],[data-wk-hold="card_shine"]'); var amb = sh ? String(sh.value || '') : ''; if (!amb) amb = defaultAmb(type); if (amb === 'none') amb = '';
    applyAmb(pv, amb, 'preview'); try { window.__wkPvHue && window.__wkPvHue(pv, f); } catch (e) {}
    var cse = f.querySelector('[data-field="card_style"],[data-wk-hold="card_style"]'); if (window.__wikiApplyCardStyle) window.__wikiApplyCardStyle(pv, cse ? cse.value : '', 'preview');
    // Цвет статьи берём из того, что сейчас выбрано в форме (статус, сага, тип).
    var live = { status: fieldVal(f, 'status') || (raw(rec) || {}).status, saga: fieldVal(f, 'saga') || (raw(rec) || {}).saga, type: fieldVal(f, 'type') || (raw(rec) || {}).type, character_id: fieldVal(f, 'character_id') || (raw(rec) || {}).character_id };
    setAcc(pv, accentFor(type, live) || '');
    var name = (FX.find(function (x) { return x.v === fx; }) || {}).n || 'Без эффекта';
    var an = amb ? (AMB.find(function (x) { return x.v === amb; }) || {}).n : '';
    row.querySelector('.wk-fx-info b').textContent = name + (an ? ' + ' + an.toLowerCase() : '');
    row.querySelector('.wk-fx-info small').textContent = 'Наведи курсор на превью и поводи им: карточка наклонится, как в каталоге. Без курсора она покачивается сама.';
  }
  window.__wikiFxPreview = preview;
  function bindPreview(pv) {
    var hover = false, t0 = performance.now();
    function vars(nx, ny, o) {
      pv.style.setProperty('--pry', (nx * 14).toFixed(2) + 'deg'); pv.style.setProperty('--prx', (-ny * 14).toFixed(2) + 'deg');
      pv.style.setProperty('--pnx', nx.toFixed(3)); pv.style.setProperty('--pny', ny.toFixed(3));
      pv.style.setProperty('--mx', ((nx + 1) * 50).toFixed(1) + '%'); pv.style.setProperty('--my', ((ny + 1) * 50).toFixed(1) + '%');
      pv.style.setProperty('--pos', (50 + nx * 35 + ny * 15).toFixed(1) + '%'); pv.style.setProperty('--o', String(o));
    }
    function move(e) {
      var r = pv.getBoundingClientRect(); if (!r.width) return;
      var nx = Math.max(-1, Math.min(1, (e.clientX - r.left - r.width / 2) / (r.width / 2)));
      var ny = Math.max(-1, Math.min(1, (e.clientY - r.top - r.height / 2) / (r.height / 2)));
      hover = true; pv.classList.add('is-hover', 'wk-fx-on'); pv.style.setProperty('--psc', '1.04'); vars(nx, ny, 1);
    }
    function leave() { hover = false; pv.classList.remove('is-hover', 'wk-fx-on'); pv.style.setProperty('--psc', '1'); t0 = performance.now(); }
    pv.addEventListener('pointermove', move);
    pv.addEventListener('pointerdown', move);
    pv.addEventListener('pointerleave', leave);
    pv.addEventListener('pointercancel', leave);
    pv.addEventListener('pointerup', function (e) { if (e.pointerType !== 'mouse') leave(); });
    (function tick(t) {
      if (!pv.isConnected) return;
      if (!hover) { var s = (t - t0) / 1000, nx = Math.sin(s * .9) * .55, ny = Math.cos(s * .6) * .4; vars(nx, ny, .75); }
      requestAnimationFrame(tick);
    })(t0);
  }
  var pend2 = 0;
  new MutationObserver(function () { if (!pend2) pend2 = requestAnimationFrame(function () { pend2 = 0; var f = document.getElementById('wikiEditorForm'); if (f && f.querySelector('[data-field="card_fx"]') && !f.querySelector('.wk-fx-row')) preview(); }); }).observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener('change', function (e) { if (e.target && e.target.getAttribute && /^(card_fx|card_shine|person_link|arc_photos|image|reward_image|status|saga|type|character_id)$/.test(e.target.getAttribute('data-field') || '')) { preview(); tfxSample(); } if (e.target && e.target.getAttribute && /^(title_fx|title_style|name)$/.test(e.target.getAttribute('data-field') || '')) tfxSample(); });
  function tfxSample() {
    var f = document.getElementById('wikiEditorForm'); if (!f) return;
    var sel = f.querySelector('[data-field="title_fx"]'); if (!sel) return;
    var box = sel.closest('[data-editor-field], .wiki-editor-field'); if (!box) return;
    var wrap = box.querySelector('.wk-tfx-samples');
    if (!wrap) {
      wrap = document.createElement('div'); wrap.className = 'wk-tfx-samples';
      wrap.innerHTML = '<div class="wk-tfx-pv is-card"><span class="wk-tfx-pv-bg"></span><span class="wk-tfx-sample is-card"></span><small>на обложке</small></div>'
        + '<div class="wk-tfx-pv is-article"><span class="wk-tfx-sample is-article"></span><small>в статье</small></div>';
      var panel = box.querySelector('.wk-ts-panel'); box.insertBefore(wrap, panel || null);
    }
    var type = editorType();
    var idv = fieldVal(f, 'id');
    var rec = byId(type, idv) || { id: idv };
    var title = fieldVal(f, 'name');
    if (!title && type === 'reward') { var ch = byId('character', fieldVal(f, 'character_id')); title = ch ? String(ch.name || '') : ''; }
    title = title || 'Заголовок статьи';
    var v = sel.value; if (v === 'none') v = ''; if (!v) v = defaultTfx(type, rec, null);
    var stEl = f.querySelector('[data-field="title_style"]'); var st = stEl ? stEl.value : '';
    var live = { status: fieldVal(f, 'status') || (raw(rec) || {}).status, saga: fieldVal(f, 'saga') || (raw(rec) || {}).saga, type: fieldVal(f, 'type') || (raw(rec) || {}).type, character_id: fieldVal(f, 'character_id') || (raw(rec) || {}).character_id };
    var acc = accentFor(type, live) || '';
    wrap.querySelectorAll('.wk-tfx-sample').forEach(function (sm) {
      if (sm.textContent !== title) sm.textContent = title;
      applyTfx(sm, v); setAcc(sm, acc);
      if (window.__wikiApplyTitleStyle) window.__wikiApplyTitleStyle(sm, st, v);
    });
    var pvn = f.querySelector('.wk-fx-preview .wk-pv-name');
    if (pvn) { if (pvn.textContent !== title) pvn.textContent = title; applyTfx(pvn, v); setAcc(pvn, acc); if (window.__wikiApplyTitleStyle) window.__wikiApplyTitleStyle(pvn, st, v); }
    var img = ['person_link', 'image', 'reward_image'].map(function (k) { return fieldVal(f, k); }).filter(Boolean)[0] || '';
    var bg = wrap.querySelector('.wk-tfx-pv-bg');
    bg.style.backgroundImage = /^(https?:|data:image)/.test(img) ? 'url("' + img.replace(/"/g, '%22') + '")' : '';
  }
  window.__wikiTfxSample = tfxSample;
  var pend3 = 0;
  new MutationObserver(function () { if (!pend3) pend3 = requestAnimationFrame(function () { pend3 = 0; var f = document.getElementById('wikiEditorForm'); if (f && f.querySelector('[data-field="title_fx"]') && !f.querySelector('.wk-tfx-samples')) tfxSample(); }); }).observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener('input', function (e) { if (e.target && e.target.getAttribute && /^(person_link|arc_photos|image|reward_image)$/.test(e.target.getAttribute('data-field') || '')) { preview(); tfxSample(); } if (e.target && e.target.getAttribute && /^(title_style|name)$/.test(e.target.getAttribute('data-field') || '')) tfxSample(); });
})();
