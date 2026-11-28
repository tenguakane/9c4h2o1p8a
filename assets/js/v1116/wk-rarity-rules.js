/* wk-static-js v1116: wk-rarity-rules */

(function () {
  'use strict';
  /* ---------- Редкость карточек персонажей: Обычная → Редкая → Эпическая → Легендарная ----------
     Порядок: ручная правка (поле rarity) → филлеры и фильмы → особые персонажи → статус на момент арки → таблица → «Обычная». */
  var ORDER = ['common', 'rare', 'epic', 'legendary'];
  window.__wkRarityOrder = ORDER;
  window.__wkRarityTable = Object.assign({"char_joy_boy":"legendary","char_vegapunk":"legendary","char_im":"legendary","char_oden":"legendary","char_garp":"legendary","char_dragon":"legendary","char_ace":"legendary","char_sabo":"legendary","char_rayleigh":"legendary","char_law":"legendary","char_bartolomeo":"epic","char_beckman":"epic","char_mr2_bon_clay":"legendary","char_hawkins":"epic","char_vergo":"epic","char_judge":"epic","char_reiju":"epic","char_bonney":"epic","char_jack":"epic","char_burgess":"epic","char_rosinante":"epic","char_zeff":"epic","char_xdrake":"epic","char_cavendish":"epic","char_smoker":"epic","char_bege":"epic","char_queen":"epic","char_killer":"epic","char_king":"epic","char_kinemon":"epic","char_magellan":"epic","char_marco":"epic","char_momonosuke":"epic","char_vivi":"epic","char_lucci":"epic","char_shirahoshi":"epic","char_apoo":"epic","char_trebol":"epic","char_urouge":"epic","char_fisher_tiger":"epic","char_shakky":"epic","char_katakuri":"epic","char_cracker":"epic","char_perospero":"epic","char_shiryu":"epic","char_ivankov":"epic","char_enel":"epic","char_kid":"epic","char_yamato":"epic","char_absalom":"rare","char_pizarro":"rare","char_iceburg":"rare","char_alvida":"rare","char_arlong":"rare","char_ashura":"rare","char_tamago":"rare","char_bellemere":"rare","char_bello_betty":"rare","char_bepo":"rare","char_black_maria":"rare","char_marigold":"rare","char_sandersonia":"rare","char_blueno":"rare","char_bunbuku":"rare","char_buffalo":"rare","char_baby5":"rare","char_wyper":"rare","char_vanauger":"rare","char_wapol":"rare","char_vasco_shot":"rare","char_atlas":"rare","char_york":"rare","char_lilith":"rare","char_pythagoras":"rare","char_shaka":"rare","char_edison":"rare","char_cindry":"rare","char_yonji":"rare","char_ichiji":"rare","char_niji":"rare","char_sora":"rare","char_viola":"rare","char_vista":"rare","char_ganfall":"rare","char_gin":"rare","char_gladius":"rare","char_gloriosa":"rare","char_dazbonce":"rare","char_dalton":"rare","char_daruma":"rare","char_dellinger":"rare","char_demalo_black":"rare","char_jabra":"rare","char_jango":"rare","char_jozu":"rare","char_jora":"rare","char_diamante":"rare","char_docq":"rare","char_kureha":"rare","char_hiriluk":"rare","char_hogback":"rare","char_krieg":"rare","char_chinjao":"rare","char_mjosgard":"rare","char_denjiro":"rare","char_zeo":"rare","char_zunesha":"rare","char_izo":"rare","char_ikaros_much":"rare","char_inazuma":"rare","char_inuarashi":"rare","char_kawamatsu":"rare","char_kaku":"rare","char_kalgara":"rare","char_kalifa":"rare","char_kanjuro":"rare","char_hina":"rare","char_karasu":"rare","char_caribou":"rare","char_devon":"rare","char_kelly_funk":"rare","char_kikunojo":"rare","char_koala":"rare","char_coby":"rare","char_toki":"rare","char_hiyori":"rare","char_koza":"rare","char_kokoro":"rare","char_conis":"rare","char_crocus":"rare","char_kumadori":"rare","char_kuro":"rare","char_orochi":"rare","char_kuroobi":"rare","char_camie":"rare","char_carrot":"rare","char_kyros":"rare","char_dadan":"rare","char_laboon":"rare","char_lucky_roo":"rare","char_lao_g":"rare","char_laffitte":"rare","char_leo":"rare","char_loki":"legendary","char_lola":"rare","char_makino":"rare","char_manboshi":"rare","char_machvise":"rare","char_miss_valentine":"rare","char_doublefinger":"rare","char_mr3":"rare","char_mr5":"rare","char_cricket":"rare","char_noland":"rare","char_monet":"rare","char_morley":"rare","char_neptune":"rare","char_cobra":"rare","char_nojiko":"rare","char_nekomamushi":"rare","char_ohm":"rare","char_oars":"rare","char_oto_hime":"rare","char_paulie":"rare","char_pedro":"epic","char_pekoms":"rare","char_pell":"rare","char_perona":"rare","char_pica":"rare","char_penguin":"rare","char_portgas_rouge":"rare","char_page_one":"rare","char_raizo":"rare","char_rebecca":"rare","char_riku_doldo":"rare","char_ryuma":"epic","char_ryuboshi":"rare","char_sai":"rare","char_salome":"rare","char_sanjuan_wolf":"rare","char_sasaki":"rare","char_satori":"rare","char_gunko":"epic","char_killingham":"epic","char_sommers":"epic","char_shamrock":"legendary","char_charlos":"rare","char_senor_pink":"rare","char_yasuie":"rare","char_shinobu":"rare","char_squard":"rare","char_smiley":"rare","char_spandam":"rare","char_stussy":"rare","char_sentomaru":"rare","char_tama":"rare","char_tashigi":"rare","char_tom":"rare","char_thatch":"rare","char_ulti":"rare","char_fukaboshi":"rare","char_fukuro":"rare","char_hajrudin":"rare","char_hannyabal":"rare","char_harald":"epic","char_hatchan":"rare","char_hody":"rare","char_whos_who":"rare","char_caesar":"rare","char_tsuru":"rare","char_chaka":"rare","char_brulee":"rare","char_galette":"rare","char_daifuku":"rare","char_mont_dor":"rare","char_newshi":"rare","char_oven":"rare","char_opera":"rare","char_pudding":"rare","char_smoothie":"rare","char_snack":"rare","char_chiffon":"rare","char_shachi":"rare","char_sugar":"rare","char_shura":"rare","char_weevil":"rare","char_jarul":"rare","char_yasopp":"rare","char_shushu":"epic"}, window.__wkRarityTable || {});   // id → rarity, утверждено пользователем 12.11.2026
  function split(v) { return String(v == null ? '' : v).split(',').map(function (x) { return x.trim(); }).filter(Boolean); }
  function low(v) { return String(v).toLocaleLowerCase('ru'); }
  function rawOf(rec) { return rec && (rec.__wikiRaw || rec); }
  function futures(r) { try { var a = JSON.parse(String(r.future_status || '[]')); return Array.isArray(a) ? a.filter(function (f) { return f && String(f.s || '').trim(); }) : []; } catch (e) { return []; } }
  function progress() { var p = window.__wikiSpoilerProgress || {}; return { ch: Number(p.chapter) || 0, ep: Number(p.episode) || 0 }; }
  function statusesAt(r, at) {
    var list = split(r.status).concat(split(r.status2));
    futures(r).forEach(function (f) {
      var ch = parseInt(String(f.ch || '').replace(/\D+/g, ''), 10) || 0, ep = parseInt(String(f.ep || '').replace(/\D+/g, ''), 10) || 0;
      if (!((ch && at.ch >= ch) || (ep && at.ep >= ep))) return;
      var rm = split(f.rm).map(low), add = split(f.s);
      list = list.filter(function (x) { return rm.indexOf(low(x)) < 0; });
      add.forEach(function (x) { if (list.map(low).indexOf(low(x)) < 0) list.push(x); });
    });
    return list.map(low);
  }
  function arcByName(name) {
    name = String(name || '').trim(); if (!name) return null;
    try { var l = typeof storyArcs !== 'undefined' ? storyArcs : []; return l.find(function (a) { return a && String(a.name).trim() === name; }) || l.find(function (a) { return a && String(a.name).trim().indexOf(name) === 0; }) || null; } catch (e) { return null; }
  }
  function isFlag(v) { return v === true || v === 'true' || v === 1 || v === '1'; }
  function fillerOrFilm(r) {
    if (isFlag(r.filler) || isFlag(r.movie)) return true;
    var names = [r.arc].map(function (x) { return String(x || ''); });
    if (names.some(function (n) { return /^Полнометражн/i.test(n); })) return true;
    for (var i = 0; i < names.length; i++) { var a = arcByName(names[i]); if (a && (isFlag(a.filler) || isFlag(a.movie))) return true; }
    return false;
  }
  var LEGEND_IDS = { char_roger: 1, char_rocks: 1, char_shanks: 1, char_whitebeard: 1 };
  function rule(rec, at) {
    var r = rawOf(rec) || {}, id = String(r.id || (rec && rec.id) || '');
    var mv = String(r.rarity || ''); if (ORDER.indexOf(mv) >= 0) return { r: mv, why: 'вручную' };
    at = at || progress();
    if (fillerOrFilm(r)) return { r: 'common', why: 'филлер или фильм' };
    var st = statusesAt(r, at);
    var has = function (x) { return st.indexOf(low(x)) >= 0; };
    if (LEGEND_IDS[id]) return { r: 'legendary', why: 'легендарный пират' };
    if (id === 'char_teach') return has('Йонко') ? { r: 'legendary', why: 'Йонко' } : { r: 'epic', why: 'Тич до Йонко' };
    if (has('Пираты Мугивары')) return { r: 'legendary', why: 'Мугивара' };
    if (has('Йонко')) return { r: 'legendary', why: 'Йонко' };
    if (has('Горосей') || String(r.team_article_id || '') === 'article_org_gorosei') return { r: 'legendary', why: 'Горосей' };
    if (has('Адмирал')) return { r: 'epic', why: 'Адмирал' };
    if (has('Шичибукай')) return { r: 'epic', why: 'Шичибукай' };
    var t = window.__wkRarityTable && window.__wkRarityTable[id]; if (ORDER.indexOf(t) >= 0) return { r: t, why: 'таблица' };
    return { r: 'common', why: 'по умолчанию' };
  }
  window.__wkRarityRule = rule;
})();
