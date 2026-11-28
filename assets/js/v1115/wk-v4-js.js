/* wk-static-js v1115: wk-v4-js */

/* ===================================================================
   Обновление v4 (31.10.2026 · 52): данные-патч (плоды, команды),
   подбор фото от Claude, подгонка заголовков, пометки в редакторе.
   =================================================================== */
(function () {
  'use strict'; var lsSet = __wkU.lsSet; var lsGet = __wkU.lsGet; var canEdit = __wkU.canEdit; var raw = __wkU.rawById; var esc = __wkU.esc;
  
  function arr(name) { try { return window.eval(name) || []; } catch (e) { return []; } }
  var LISTS = { character: 'characters', story: 'storyArcs', reward: 'rewards', fruit: 'fruits', useful: 'usefulArticles' };
  var IMG_KEY = { character: 'person_link', story: 'image', fruit: 'image', useful: 'image' };
  
  
  
  
  function toast(text, ms) {
    var n = document.createElement('div'); n.className = 'wk-qe-toast wk-v4-toast'; n.setAttribute('role', 'status'); n.textContent = text;
    document.body.appendChild(n); setTimeout(function () { n.remove(); }, ms || 3200); return n;
  }

  /* ---------- Уборка после подбора фото (подбор удалён) ----------
     photo_auto хранит ссылку, которую поставил Claude. Пометка действует, пока картинка статьи та же самая:
     стоит заменить фото своим — пометка исчезает сама. «Фото устраивает» просто очищает photo_auto. */
  function rv(rec, k) { if (!rec) return ''; var r = rec.__wikiRaw; var v = r && Object.prototype.hasOwnProperty.call(r, k) ? r[k] : rec[k]; return v == null ? '' : String(v).trim(); }


  /* =========================================================
     ДАННЫЕ-ПАТЧ: то, что нашлось при проверке базы.
     Поля заполняются, только если они пустые; новые статьи создаются, только если их нет.
     Выполняется у администратора/редактора после загрузки облака — правки уходят в облако обычным путём
     (только изменённые поля), у остальных появляются после обновления страницы.
     ========================================================= */
  var NOW = '2026-10-31T06:00:00.000Z';
  function useful(id, o) {
    return { type: 'useful', id: id, create: Object.assign({ crew: '', team: '', card_fx: '', card_shine: '', title_fx: '', title_style: '', card_style: '', image: '', image_position: '50', image_position_x: '50', image_zoom: '100', type: 'Команды', map_hide: [], __wikiSpoiler: false, __wikiFieldSpoilers: [], __wikiDraft: false, __wikiCreatedAt: NOW, crew_top: true }, o) };
  }
  var PATCH = {
    id: 'v58-2026-10-31',
    create: [
      { type: 'fruit', id: 'fruit_wara', create: { card_fx: '', card_shine: '', title_fx: '', title_style: '', card_style: '', name: 'Вара Вара но Ми', appearance: '508', episode: '399',
        description: 'Позволяет создавать солому и превращать в неё своё тело. Пользователь может «вплести» в себя жизни других людей: урон, который получает он сам, переносится на них, а соломенные куклы позволяют насылать проклятия. Пользователь — Бэзил Хокинс.',
        image: '', image_position: '50', image_position_x: '50', image_zoom: '100', owner: 'char_hawkins', type: 'Парамеция', filler: false, arc: 'Архипелаг Сабаоди', saga: 'Великая Война', arc_anime: 'Архипелаг Сабаоди', saga_anime: 'Великая Война',
        connect: ['char_hawkins', 'article_fruits'], map_hide: [], excel_order: 121, __wikiSpoiler: false, __wikiFieldSpoilers: [], __wikiDraft: false, __wikiCreatedAt: NOW } },
      useful('article_crew_thriller', { name: 'Пираты Триллер Барка', excel_order: 130,
        description: 'Команда Гекко Мории, обосновавшаяся на Триллер Барке — огромном корабле размером с остров. Мория крадёт тени людей и вселяет их в тела, собранные доктором Хогбаком, превращая их в послушную армию зомби. Кораблём правит «Таинственная четвёрка»: Мория, Абсалом, Перона и Хогбак. Раньше Мория возглавлял Пиратов Гекко, разбитых Кайдо в Новом Мире.',
        crew: 'char_moria — Капитан\nchar_absalom — Один из Таинственной четвёрки\nchar_perona — Одна из Таинственной четвёрки\nchar_hogback — Один из Таинственной четвёрки, врач\nchar_cindry — Служанка доктора Хогбака, зомби\nchar_ryuma — Генерал-зомби с тенью Брука\nchar_oars — Особый зомби с тенью Луффи\nКумаси — Плюшевый зомби, слуга Пероны\nДжигоро — Генерал-зомби',
        appearance_chapter: '443', appearance_episode: '338', arc: 'Триллер Барк', saga: 'Триллер Барк', arc_anime: 'Триллер Барк', saga_anime: 'Триллер Барк',
        connect: ['char_moria', 'char_absalom', 'char_perona', 'char_hogback', 'char_cindry', 'char_ryuma', 'char_oars', 'article_isl_thriller'] }),
      useful('article_crew_rumbar', { name: 'Пираты Румбар', excel_order: 131,
        description: 'Команда, в которой Брук был музыкантом. Уходя на Гранд Лайн, пираты оставили у Реверс-Маунтин кита Лабуна и пообещали вернуться, но погибли в бою от отравленного оружия. Брук, съевший Ёми Ёми но Ми, вернулся к жизни скелетом и пронёс через полвека их последнюю песню — «Сакэ Бинкса».',
        crew: 'Йорки — Капитан, покинул команду из-за болезни\nchar_brook — Музыкант, затем капитан\nchar_laboon — Талисман команды',
        appearance_chapter: '487', appearance_episode: '379', arc: 'Триллер Барк', saga: 'Триллер Барк', arc_anime: 'Триллер Барк', saga_anime: 'Триллер Барк',
        connect: ['char_brook', 'char_laboon'] }),
      useful('article_crew_kuja', { name: 'Пиратки Кудзя', excel_order: 132,
        description: 'Команда воительниц с острова Амазон Лили во главе с императрицей Боа Хэнкок. Корабль «Перфьюм Юда» тянут морские змеи-юды, поэтому команда спокойно пересекает Калм Белт. Все воительницы владеют хаки, а мужчинам вход на их остров запрещён.',
        crew: 'char_hancock — Капитан, императрица Амазон Лили\nchar_sandersonia — Воительница, сестра капитана\nchar_marigold — Воительница, сестра капитана\nchar_salome — Змея капитана\nМаргарет — Воительница\nАселандра — Воительница\nСвитпи — Воительница\nchar_gloriosa — Бывшая императрица, советница',
        appearance_chapter: '516', appearance_episode: '411', arc: 'Амазон Лили', saga: 'Великая Война', arc_anime: 'Амазон Лили', saga_anime: 'Великая Война',
        connect: ['char_hancock', 'char_sandersonia', 'char_marigold', 'char_salome', 'char_gloriosa', 'article_ship_yuda', 'article_isl_amazon_lily'] }),
      useful('article_crew_spade', { name: 'Пираты Пик', excel_order: 133,
        description: 'Команда, которую Портгас Д. Эйс собрал в семнадцать лет, выйдя в море. Пираты Пик быстро прославились, а Эйс отказался от места Шичибукая. Проиграв Белоусу, Эйс со всей командой вошёл в Пиратов Белоуса.',
        crew: 'char_ace — Капитан\nМаскированный Дьюс — Доктор, первый член команды',
        appearance_chapter: '552', appearance_episode: '461', arc: 'Маринфорд', saga: 'Великая Война', arc_anime: 'Маринфорд', saga_anime: 'Великая Война',
        connect: ['char_ace', 'article_org_whitebeard'] }),
      useful('article_crew_goldenlion', { name: 'Пираты Золотого Льва', excel_order: 134,
        description: 'Команда Сики «Золотого Льва» — легендарного пирата эпохи Роджера, первым сбежавшего из Импел Дауна. В фильме «Strong World» Сики силой Фува Фува но Ми поднимает в небо острова и готовит нападение на Ист-Блю.',
        crew: 'char_shiki — Капитан\nДоктор Индиго — Старпом и учёный',
        appearance_chapter: '000', appearance_episode: '426', arc: 'Полнометражные фильмы', saga: 'Полнометражные фильмы', arc_anime: 'Полнометражные фильмы', saga_anime: 'Полнометражные фильмы',
        connect: ['char_shiki'] })
      ,
      useful('article_crew_macro', { name: 'Пираты Макро', excel_order: 135,
        description: 'Банда рыболюдей-работорговцев, промышлявшая у Архипелага Сабаоди: они ловили людей и русалок и продавали их на аукционе. Именно Пираты Макро не раз охотились на русалку Кэмми.',
        crew: 'Макро — Капитан\nГяро — Член экипажа\nТансуй — Член экипажа',
        appearance_chapter: '491', appearance_episode: '385', arc: 'Архипелаг Сабаоди', saga: 'Великая Война', arc_anime: 'Архипелаг Сабаоди', saga_anime: 'Великая Война',
        connect: ['article_isl_sabaody'] }),
      useful('article_org_flyingfish', { name: 'Всадники Летучей Рыбы', type: 'Организации', excel_order: 136,
        description: 'Банда Дюваля, промышлявшая на Архипелаге Сабаоди: они разъезжают на летучих рыбах и ловят людей для работорговцев. Дюваль в железной маске охотился на Санджи — из-за неудачного плаката с наградой все принимали его за Чёрную Ногу.',
        crew: 'Дюваль — Главарь\nМотобаро — Бизон Дюваля',
        appearance_chapter: '491', appearance_episode: '385', arc: 'Архипелаг Сабаоди', saga: 'Великая Война', arc_anime: 'Архипелаг Сабаоди', saga_anime: 'Великая Война',
        connect: ['article_isl_sabaody'] }),
      useful('article_crew_bluejam', { name: 'Пираты Блюджема', excel_order: 137,
        description: 'Команда, хозяйничавшая на Сером Терминале королевства Гоа, где росли Луффи, Эйс и Сабо. Блюджем работал на знать королевства и не гнушался самых грязных поручений.',
        crew: 'Блюджем — Капитан\nПорчеми — Член экипажа',
        appearance_chapter: '583', appearance_episode: '496', arc: 'Послевоенная', saga: 'Великая Война', arc_anime: 'Послевоенная', saga_anime: 'Великая Война',
        connect: [] }),
      useful('article_crew_yontamaria', { name: 'Великий флот Йонта Мария', excel_order: 138,
        description: 'Флот из 56 кораблей и 4300 пиратов под началом адмирала Орлумбуса. После Дресс Розы флот вошёл в Великий флот Соломенной Шляпы.',
        crew: 'Орлумбус — Адмирал флота',
        appearance_chapter: '704', appearance_episode: '633', arc: 'Дресс Роза', saga: 'Дресс Роза', arc_anime: 'Дресс Роза', saga_anime: 'Дресс Роза',
        connect: ['article_isl_dressrosa'] }),
      useful('article_crew_ideo', { name: 'Пираты XXX Гимнастического альянса', excel_order: 139,
        description: 'Команда бойцов во главе с боксёром Идео, собранная из участников турнира в Колизее Корриды на Дресс Розе. Вошла в Великий флот Соломенной Шляпы.',
        crew: 'Идео — Капитан\nБлю Гилли — Боец\nАбдулла — Боец\nДжит — Боец',
        appearance_chapter: '800', appearance_episode: '746', arc: 'Дресс Роза', saga: 'Дресс Роза', arc_anime: 'Дресс Роза', saga_anime: 'Дресс Роза',
        connect: ['article_isl_dressrosa'] }),
      useful('article_org_grandfleet', { name: 'Великий флот Соломенной Шляпы', type: 'Организации', excel_order: 140,
        description: 'Союз семи команд, поклявшихся прийти на помощь Луффи после Дресс Розы. Сам Луффи отказался быть их командиром, но каждый капитан выпил с остальными чашу верности.',
        crew: 'char_cavendish — Капитан 1-го флота\nchar_bartolomeo — Капитан 2-го флота\nchar_leo — Капитан 3-го флота\nchar_sai — Капитан 4-го флота\nИдео — Капитан 5-го флота\nchar_hajrudin — Капитан 6-го флота\nОрлумбус — Адмирал 7-го флота',
        appearance_chapter: '800', appearance_episode: '746', arc: 'Дресс Роза', saga: 'Дресс Роза', arc_anime: 'Дресс Роза', saga_anime: 'Дресс Роза',
        connect: ['char_cavendish', 'char_bartolomeo', 'char_leo', 'char_sai', 'char_hajrudin', 'article_org_strawhat', 'article_crew_barto', 'article_crew_beautiful', 'article_crew_happo', 'article_crew_newgiant', 'article_crew_yontamaria', 'article_crew_ideo'] })
    ],
    // Спойлер-пороги в экипажах: [команда, персонаж, «должность @глава/серия»]. Строка меняется, только если в ней ещё нет порога.
    crew: [
      ['article_org_strawhat', 'char_zoro', 'Мечник, правая рука капитана @6/3'],
      ['article_org_strawhat', 'char_nami', 'Навигатор @95/44'],
      ['article_org_strawhat', 'char_usopp', 'Снайпер @41/17'],
      ['article_org_strawhat', 'char_sanji', 'Кок @68/30'],
      ['article_org_strawhat', 'char_chopper', 'Доктор @153/91'],
      ['article_org_strawhat', 'char_robin', 'Археолог @218/130'],
      ['article_org_strawhat', 'char_franky', 'Корабел @437/322'],
      ['article_org_strawhat', 'char_brook', 'Музыкант @489/381'],
      ['article_org_strawhat', 'char_jinbe', 'Рулевой @976/981'],
      ['article_org_roger', 'char_rayleigh', 'Старпом @507/400'],
      ['article_org_roger', 'char_crocus', 'Доктор @507/400'],
      ['article_org_roger', 'char_oden', 'Член экипажа @966/970'],
      ['article_org_roger', 'char_shanks', 'Бывший юнга @507/400'],
      ['article_org_roger', 'char_buggy', 'Бывший юнга @507/400'],
      ['article_org_blackbeard', 'char_shiryu', 'Капитан 2-го корабля @575/485'],
      ['article_org_whitebeard', 'char_teach', 'Бывший член 2-й дивизии @440/325'],
      ['article_org_galleyla', 'char_lucci', 'Старший мастер | Бывший старший мастер (агент CP9 под прикрытием) @345/243'],
      ['article_org_galleyla', 'char_kaku', 'Старший мастер | Бывший старший мастер (агент CP9 под прикрытием) @345/243'],
      ['article_org_cp9', 'char_lucci', 'Агент @345/243 | Бывший агент @903/885'],
      ['article_org_cp9', 'char_kaku', 'Агент @345/243 | Бывший агент @903/885'],
      ['article_org_cp9', 'char_kalifa', 'Агент @345/243'],
      ['article_org_cp0', 'char_lucci', 'Агент @903/885'],
      ['article_org_cp0', 'char_kaku', 'Агент @903/885'],
      ['article_org_cp0', 'char_stussy', 'Агент @1031/1052'],
      ['article_org_sun', 'char_jinbe', 'Бывший второй капитан @621/540'],
      ['article_org_sun', 'char_arlong', 'Бывший член @621/540'],
      ['article_org_sun', 'char_hatchan', 'Бывший член @621/540'],
      ['article_org_sun', 'char_kuroobi', 'Бывший член @621/540'],
      ['article_org_bigmom', 'char_bege', 'Союзник @860/826 | Бывший союзник @902/880'],
      ['article_org_donquixote', 'char_vergo', 'Старший офицер @690/619'],
      ['article_org_donquixote', 'char_monet', 'Особый офицер @690/619'],
      ['article_org_beasts', 'char_xdrake', 'Тоби Роппо @911/899 | Тоби Роппо, агент SWORD под прикрытием @1080/1106'],
      ['article_crew_buggy', 'char_alvida', 'Союзник @96/48'],
      ['article_revolutia', 'char_sabo', 'Начальник штаба @744/679'],
      ['article_revolutia', 'char_ivankov', 'Командир армии Ньюкама @540/441'],
      ['article_revolutia', 'char_inazuma', 'Боец @540/441'],
      ['article_vorks', 'char_vivi', 'Мисс Уэнсдей | Мисс Уэнсдей (под прикрытием) @113/67'],
      ['article_vorks', 'char_igarami', 'Мистер 8 | Мистер 8 (под прикрытием) @109/65']
    ],
    // Участники без статьи (и пара с ней), дописываются в конец экипажа, если их там ещё нет.
    // Порог @глава/серия — первое появление, чтобы имя не всплыло раньше времени.
    crewAdd: [
      ['article_org_roger', ['Скоппер Габан — Член экипажа @967/969', 'char_inuarashi — Юнга @967/969', 'char_nekomamushi — Юнга @967/969']],
      ['article_org_redhair', ['Билдинг Снейк — Навигатор @1055/1082', 'Хонго — Доктор @1055/1082', 'Лаймджус — Боец @1055/1082', 'Бонк Панч — Музыкант @1055/1082', 'Хаулинг Габ — Боец @1055/1082']],
      ['article_org_arlong', ['char_momoo — Питомец, морская корова']],
      ['article_org_blackbeard', ['Авалло Пизарро — Капитан 4-го корабля @575/485', 'Катарина Девон — Капитан 6-го корабля @575/485', 'Санхуан Вольф — Капитан 7-го корабля @575/485', 'Васко Шот — Капитан 8-го корабля @575/485', 'char_stronger — Конь Дока Кью']],
      ['article_org_whitebeard', ['Ракуё — Командир 7-й дивизии @553/461', 'Намюр — Командир 8-й дивизии @553/461', 'Бленхейм — Командир 9-й дивизии @553/461', 'Куриэль — Командир 10-й дивизии @553/461', 'Кингдью — Командир 11-й дивизии @553/461', 'Харута — Командир 12-й дивизии @553/461', 'Атмос — Командир 13-й дивизии @553/461', 'Спид Джил — Командир 14-й дивизии @553/461', 'Фосса — Командир 15-й дивизии @553/461']],
      ['article_org_galleyla', ['Лулу — Старший мастер @324/229', 'Тайлстоун — Старший мастер @324/229']],
      ['article_org_heart', ['Жан Барт — Член экипажа @504/397']],
      ['article_org_kid', ['Хит — Член экипажа @498/392', 'Вайр — Член экипажа @498/392']],
      ['article_org_sun', ['Аладин — Член экипажа, врач @621/540']],
      ['article_revolutia', ['Бело Бетти — Командир Восточной армии @904/880', 'Морли — Командир Западной армии @904/880', 'Карасу — Командир Северной армии @904/880', 'Линдберг — Командир Южной армии @904/880']],
      ['article_org_gorosei', ['Святой Топман Уоркьюри — Старейшина @1086/1120', 'Святой Маркус Марс — Старейшина @1086/1120', 'Святой Итанбарон В. Насджуро — Старейшина @1086/1120', 'Святой Шепард Джу Питер — Старейшина @1086/1120']],
      ['article_crew_krieg', ['Пёрл — Боец @46/23']],
      ['article_crew_wapol', ['Чесс — Помощник @131/79', 'Куромаримо — Помощник @131/79']],
      ['article_crew_foxy', ['Порче — Член экипажа @305/207', 'Хамбург — Член экипажа @305/207']],
      ['article_crew_flying', ['Вадацуми — Член экипажа @607/526']]
    ],
    // [тип, id, {поле: значение}] — ставится, только если поле пустое
    fill: [
      ['character', 'char_hawkins', { fruit_article_id: 'fruit_wara' }],
      ['character', 'char_kid', { fruit_article_id: 'fruit_jiki_jiki' }],
      ['character', 'char_apoo', { fruit_article_id: 'fruit_oto_oto' }],
      ['character', 'char_shiki', { fruit_article_id: 'fruit_fuwa_fuwa', team_article_id: 'article_crew_goldenlion' }],
      ['character', 'char_moria', { team_article_id: 'article_crew_thriller' }],
      ['character', 'char_absalom', { team_article_id: 'article_crew_thriller' }],
      ['character', 'char_perona', { team_article_id: 'article_crew_thriller' }],
      ['character', 'char_hogback', { team_article_id: 'article_crew_thriller' }],
      ['character', 'char_cindry', { team_article_id: 'article_crew_thriller' }],
      ['character', 'char_hancock', { team_article_id: 'article_crew_kuja' }],
      ['character', 'char_sandersonia', { team_article_id: 'article_crew_kuja' }],
      ['character', 'char_marigold', { team_article_id: 'article_crew_kuja' }],
      ['useful', 'article_ship_yuda', { team: 'article_crew_kuja' }],
      // Ширью получил плод Абсалома только в 925-й главе (917-я серия): привязка через «Таймскип» с его собственным порогом,
      // поэтому до этой главы/серии плод и статус «Фруктовик» у него не видны.
      ['character', 'char_shiryu', { ts_fruit_article_id: 'fruit_suke_suke_no_mi', person2_from_chapter: '925', person2_from_episode: '917' }]
    ]
  };
  var PATCH_KEY = 'wkDataPatchV1';
  function empty(v) { return v == null || String(v).trim() === '' || (Array.isArray(v) && !v.length); }
  function exists(type, id) { return arr(LISTS[type]).some(function (r) { return String(r.id) === String(id); }); }
  function runPatch(force) {
    if (!canEdit() || typeof window.__wikiBulkSave !== 'function') return 0;
    var done = {}; try { done = JSON.parse(lsGet(PATCH_KEY) || '{}') || {}; } catch (e) {}
    if (done[PATCH.id] && !force) return 0;
    var ops = [];
    PATCH.create.forEach(function (op) { if (!exists(op.type, op.id)) ops.push(op); });
    // Сначала создаём (чтобы ссылки на новые статьи были валидны), затем заполняем пустые поля.
    var made = ops.length ? window.__wikiBulkSave(ops) : 0;
    var fills = [];
    PATCH.fill.forEach(function (f) {
      var r = raw(f[0], f[1]); if (!r) return;
      var ch = {};
      Object.keys(f[2]).forEach(function (k) {
        var target = f[2][k];
        if (/(_article_id|^team)$/.test(k) && target && !exists(/fruit/.test(k) ? 'fruit' : 'useful', target)) return;
        if (empty(r[k])) ch[k] = target;
      });
      if (Object.keys(ch).length) fills.push({ type: f[0], id: f[1], changes: ch });
    });
    var crewOps = {};
    (PATCH.crew || []).forEach(function (c) {
      var r = raw('useful', c[0]); if (!r) return;
      var text = crewOps[c[0]] != null ? crewOps[c[0]] : String(r.crew || '');
      var lines = text.split('\n'), hit = false;
      lines = lines.map(function (l) {
        var m = l.match(/^\s*([A-Za-z0-9_\-]+)/); if (!m || m[1] !== c[1] || hit) return l;
        hit = true; if (/[@|]/.test(l)) return l;
        return c[1] + ' — ' + c[2];
      });
      var next = lines.join('\n'); if (next !== String(r.crew || '')) crewOps[c[0]] = next;
    });
    (PATCH.crewAdd || []).forEach(function (c) {
      var r = raw('useful', c[0]); if (!r) return;
      var text = crewOps[c[0]] != null ? crewOps[c[0]] : String(r.crew || ''), low = text.toLocaleLowerCase('ru');
      c[1].forEach(function (line) {
        var who = line.split(' — ')[0].trim();
        if (low.indexOf(who.toLocaleLowerCase('ru')) >= 0) return;
        if (/^char_/.test(who) && !exists('character', who)) return;
        text = text.replace(/\s+$/, '') + (text.trim() ? '\n' : '') + line; low = text.toLocaleLowerCase('ru');
      });
      if (text !== String(r.crew || '')) crewOps[c[0]] = text;
    });
    Object.keys(crewOps).forEach(function (id) { fills.push({ type: 'useful', id: id, changes: { crew: crewOps[id] } }); });
    // Подбор фото удалён: возвращаем фото, которые ставил Claude (они не грузились), и снимаем пометки.
    ['character', 'fruit', 'useful', 'story'].forEach(function (type) {
      var key = IMG_KEY[type];
      arr(LISTS[type]).forEach(function (rec) {
        var pa = rv(rec, 'photo_auto'), prev = rv(rec, 'photo_auto_prev');
        if (!pa && !prev) return;
        var ch = { photo_auto: '', photo_auto_prev: '' };
        if (pa && pa === rv(rec, key)) ch[key] = prev;
        var id = rv(rec, 'id'), ex = fills.filter(function (f) { return f.type === type && f.id === id; })[0];
        if (ex) Object.keys(ch).forEach(function (k) { ex.changes[k] = ch[k]; }); else fills.push({ type: type, id: id, changes: ch });
      });
    });
    var filled = fills.length ? window.__wikiBulkSave(fills) : 0;
    done[PATCH.id] = new Date().toISOString(); lsSet(PATCH_KEY, JSON.stringify(done));
    if (made || filled) { console.info('Данные-патч ' + PATCH.id + ': новых статей ' + made + ', заполнено ' + filled); toast('Обновил базу: ' + (made ? made + ' новых статей (команды, плод Хокинса)' : '') + (made && filled ? ', ' : '') + (filled ? 'заполнено полей у ' + filled + ' статей' : '')); }
    return made + filled;
  }
  window.__wkRunDataPatch = runPatch;

  // Данные-патч запускается у администратора/редактора после загрузки облака.
  function autoRun() { if (!canEdit()) return; try { runPatch(false); } catch (e) { console.warn('Данные-патч:', e); } }
  if (window.WIKI_CLOUD_ENABLED) window.addEventListener('wiki:cloud-ready', function () { setTimeout(autoRun, 2500); });
  else window.addEventListener('load', function () { setTimeout(autoRun, 2500); });

  // Разовая правка: у персонажей со статусом «Анимация» снимаем «ЗАГЛАВНЫЕ» в заголовке (ставилось массово).
  function runCapsFix() {
    if (!canEdit() || typeof window.__wikiBulkSave !== 'function') return 0;
    if (lsGet('wkCapsFixV223')) return 0;
    var ops = [];
    arr(LISTS.character).forEach(function (rec) {
      var st = String(rv(rec, 'status') || ''); if (st.indexOf('Анимация') < 0) return;
      var ts = rv(rec, 'title_style'); if (!ts) return;
      var d; try { d = typeof ts === 'string' ? JSON.parse(ts) : ts; } catch (e) { return; }
      if (!d || d.caps !== 'up') return;
      var c = {}; Object.keys(d).forEach(function (k) { if (k !== 'caps') c[k] = d[k]; });
      ops.push({ type: 'character', id: rv(rec, 'id'), changes: { title_style: Object.keys(c).length ? JSON.stringify(c) : '' } });
    });
    var n = ops.length ? window.__wikiBulkSave(ops) : 0;
    // Флаг ставим, только когда реально что-то исправили: облачные данные могут приехать позже встроенных.
    if (n) lsSet('wkCapsFixV223', new Date().toISOString());
    if (n) { console.info('Заглавные сняты у ' + n + ' персонажей'); try { toast('Сняты заглавные буквы у ' + n + ' персонажей.'); } catch (e) {} }
    return n;
  }
  window.__wkRunCapsFix = runCapsFix;
  function autoCaps() { if (!canEdit()) return; try { runCapsFix(); } catch (e) { console.warn('Заглавные:', e); } }
  function autoCapsRetry() { [4000, 10000, 20000, 40000].forEach(function (ms) { setTimeout(autoCaps, ms); }); }
  if (window.WIKI_CLOUD_ENABLED) window.addEventListener('wiki:cloud-ready', autoCapsRetry);
  else window.addEventListener('load', autoCapsRetry);


  /* ---------- Тактильный отклик на телефоне ----------
     Android: Vibration API. iPhone (Safari 18+): системный «тик» через скрытый переключатель
     (у Safari нет Vibration API, это единственный доступный способ). Выключается в меню учётки. */
  var HKEY = 'wkHapticsV1';
  var coarse = false; try { coarse = window.matchMedia('(pointer: coarse)').matches; } catch (e) {}
  function hapticOn() { return lsGet(HKEY) !== 'off'; }
  var iosTick = null, inTick = false;
  var PAT = { tap: 8, select: 14, success: [12, 40, 18], warn: [30, 60, 30] };
  function haptic(kind) {
    if (!coarse || !hapticOn()) return;
    if (navigator.vibrate) { try { navigator.vibrate(PAT[kind] || 8); } catch (e) {} return; }
    try {
      if (!iosTick) {
        iosTick = document.createElement('label'); iosTick.setAttribute('aria-hidden', 'true');
        iosTick.style.cssText = 'position:fixed;left:-9999px;top:0;width:1px;height:1px;opacity:0;pointer-events:none';
        var inp = document.createElement('input'); inp.type = 'checkbox'; inp.setAttribute('switch', ''); inp.tabIndex = -1;
        iosTick.appendChild(inp); document.body.appendChild(iosTick);
      }
      inTick = true; iosTick.click();
      if (kind === 'success' || kind === 'warn') setTimeout(function () { try { iosTick.click(); } catch (e) {} }, 90);
    } catch (e) {} finally { inTick = false; }
  }
  window.__wkHaptic = haptic;
  var TAP_SEL = 'button, a[href], [role="button"], [role="tab"], summary, select, label, input[type="checkbox"], input[type="radio"], .character-item, .main-tab, .wiki-editor-record';
  document.addEventListener('click', function (e) {
    if (inTick || !coarse || !e.isTrusted) return;
    var t = e.target.closest && e.target.closest(TAP_SEL); if (!t || (iosTick && iosTick.contains(t))) return;
    if (t.disabled || t.getAttribute('aria-disabled') === 'true') return;
    var save = /сохран|save/i.test(t.className + ' ' + (t.textContent || '').slice(0, 30));
    haptic(save ? 'select' : 'tap');
  }, true);
  // Подтверждения и ошибки: двойной отклик
  new MutationObserver(function (ms) {
    if (!coarse) return;
    for (var i = 0; i < ms.length; i++) for (var j = 0; j < ms[i].addedNodes.length; j++) {
      var n = ms[i].addedNodes[j]; if (n.nodeType !== 1) continue;
      if (n.matches && n.matches('.wk-qe-toast, .wk-toast')) { haptic(/не удалось|ошибк|⚠/i.test(n.textContent) ? 'warn' : 'success'); return; }
    }
  }).observe(document.body, { childList: true, subtree: true });
  // Переключатель в меню учётки (только на сенсорных экранах)
  function hapticMenu() {
    var menu = document.getElementById('wkMeMenu'); if (!coarse || !menu || menu.hidden || menu.querySelector('[data-wk-haptic]')) return;
    var b = document.createElement('button'); b.type = 'button'; b.setAttribute('data-wk-haptic', '1');
    function label() { b.textContent = '📳 Вибро-отклик: ' + (hapticOn() ? 'включён' : 'выключен'); }
    label();
    b.addEventListener('click', function (e) { e.stopPropagation(); lsSet(HKEY, hapticOn() ? 'off' : 'on'); label(); if (hapticOn()) haptic('success'); });
    var last = menu.querySelector('[data-me="switch"]'); menu.insertBefore(b, last || null);
  }
  new MutationObserver(hapticMenu).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });

  /* =========================================================
     ДОПОЛНИТЕЛЬНЫЕ ФОТО ПЕРСОНАЖА (поле gallery: [{url, title, ch, ep}])
     Блок в самом низу статьи. Редактор добавляет ссылку и короткую подпись,
     при желании — главу/серию, до которой фото скрыто (спойлер).
     ========================================================= */
  function galParse(v) { try { var a = JSON.parse(v || '[]'); return Array.isArray(a) ? a.filter(function (x) { return x && String(x.url || '').trim(); }) : []; } catch (e) { return []; } }
  function galDump(list) {
    var out = list.filter(function (x) { return String(x.url || '').trim(); }).map(function (x) {
      var o = { url: String(x.url).trim(), title: String(x.title || '').trim() };
      if (Number(x.ch)) o.ch = String(Number(x.ch)); if (Number(x.ep)) o.ep = String(Number(x.ep)); return o;
    });
    return out.length ? JSON.stringify(out) : '';
  }
  function galOpen(x) {
    if (!Number(x.ch) && !Number(x.ep)) return true;
    try { return typeof window.__wikiFutureStatusReached === 'function' ? !!window.__wikiFutureStatusReached({ ch: Number(x.ch) || 0, ep: Number(x.ep) || 0 }) : true; } catch (e) { return true; }
  }
  function goodUrl(u) { return /^(https?:\/\/|data:image\/)/i.test(String(u || '').trim()); }

  // --- редактор статей: список фото поверх скрытого поля
  function galMount(hidden) {
    var holder = hidden.parentNode; if (holder.querySelector('.wk-gal-ed')) return;
    var list = galParse(hidden.value).map(function (x) { return { url: x.url, title: x.title || '', ch: x.ch || '', ep: x.ep || '' }; });
    var box = document.createElement('div'); box.className = 'wk-gal-ed'; hidden.after(box);
    function save() {
      var v = galDump(list); if (hidden.value === v) return;
      hidden.value = v; ['input', 'change'].forEach(function (t) { hidden.dispatchEvent(new Event(t, { bubbles: true })); });
    }
    function render() {
      box.innerHTML = list.map(function (x, i) {
        return '<div class="wk-gal-row" data-i="' + i + '"><span class="wk-gal-thumb">' + (goodUrl(x.url) ? '<img src="' + esc(x.url) + '" alt="" loading="lazy" onerror="this.replaceWith(document.createTextNode(\'⚠\'))">' : '🖼') + '</span>' +
          '<div class="wk-gal-fields"><label>Ссылка на фото<input type="url" data-k="url" placeholder="https://…" value="' + esc(x.url) + '"></label>' +
          '<label>Подпись<input type="text" data-k="title" maxlength="80" placeholder="например: В детстве" value="' + esc(x.title) + '"></label>' +
          '<div class="wk-gal-th"><label>скрыть до главы<input type="number" min="0" data-k="ch" placeholder="—" value="' + esc(x.ch) + '"></label><label>или серии<input type="number" min="0" data-k="ep" placeholder="—" value="' + esc(x.ep) + '"></label></div></div>' +
          '<div class="wk-gal-btns"><button type="button" data-mv="-1" title="Выше"' + (i ? '' : ' disabled') + '>↑</button><button type="button" data-mv="1" title="Ниже"' + (i < list.length - 1 ? '' : ' disabled') + '>↓</button><button type="button" data-del title="Убрать фото">✕</button></div></div>';
      }).join('') + '<button type="button" class="wk-gal-add" data-add>＋ Добавить фото</button>' +
        '<div class="wk-gal-note">Фото покажутся в самом низу статьи, в порядке списка. Можно вставить ссылку из буфера (Ctrl+V) прямо в поле.</div>';
    }
    box.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return; e.preventDefault();
      if (b.hasAttribute('data-add')) { list.push({ url: '', title: '', ch: '', ep: '' }); render(); var u = box.querySelectorAll('[data-k="url"]'); if (u.length) u[u.length - 1].focus(); return; }
      var i = Number(b.closest('.wk-gal-row').getAttribute('data-i'));
      if (b.hasAttribute('data-del')) list.splice(i, 1);
      else if (b.hasAttribute('data-mv')) { var j = i + Number(b.getAttribute('data-mv')); if (j < 0 || j >= list.length) return; var t = list[i]; list[i] = list[j]; list[j] = t; }
      save(); render();
    });
    box.addEventListener('input', function (e) {
      var k = e.target.getAttribute && e.target.getAttribute('data-k'); if (!k) return;
      var row = e.target.closest('.wk-gal-row'), x = list[Number(row.getAttribute('data-i'))]; x[k] = e.target.value;
      if (k === 'url') { var th = row.querySelector('.wk-gal-thumb'); th.innerHTML = goodUrl(x.url) ? '<img src="' + esc(x.url.trim()) + '" alt="" onerror="this.replaceWith(document.createTextNode(\'⚠\'))">' : '🖼'; }
      save();
    });
    render();
  }
  new MutationObserver(function () {
    document.querySelectorAll('#wikiEditorForm input[data-field="gallery"]').forEach(galMount);
  }).observe(document.documentElement, { childList: true, subtree: true });

  // --- редактор персонажа: «Фото по аркам» поверх скрытого поля arc_photos
  // --- поиск арки вместо длинного списка (фото и описания по аркам)
  function arcPickHTML(name) { return '<div class="wk-arcpick"><input type="text" class="wk-arcpick-in" placeholder="Найти арку…" value="' + esc(name || '') + '" autocomplete="off" aria-label="Арка"><div class="wk-arcpick-list" hidden></div></div>'; }
  function arcPickDraw(pk, q) {
    var list = pk.querySelector('.wk-arcpick-list'), items = (pk.__opts ? pk.__opts() : []).filter(function (o) { return !q || o.name.toLocaleLowerCase('ru').indexOf(q) >= 0; }).slice(0, 60);
    list.innerHTML = items.length ? items.map(function (o) { return '<button type="button" data-v="' + esc(o.v) + '">' + esc(o.name) + (o.kind ? '<small>' + esc(o.kind) + '</small>' : '') + '</button>'; }).join('') : '<div class="wk-arcpick-none">Ничего не найдено</div>';
    list.hidden = false;
  }
  function arcPickClose(pk) { var l = pk.querySelector('.wk-arcpick-list'); if (l) l.hidden = true; var i = pk.querySelector('input'); if (i && pk.__cur) i.value = pk.__cur(); }
  document.addEventListener('focusin', function (e) { var i = e.target.closest && e.target.closest('.wk-arcpick-in'); if (!i) return; var pk = i.closest('.wk-arcpick'); i.select(); arcPickDraw(pk, ''); });
  document.addEventListener('input', function (e) { var i = e.target.closest && e.target.closest('.wk-arcpick-in'); if (!i) return; e.stopPropagation(); arcPickDraw(i.closest('.wk-arcpick'), i.value.trim().toLocaleLowerCase('ru')); }, true);
  document.addEventListener('mousedown', function (e) {
    var b = e.target.closest && e.target.closest('.wk-arcpick-list button'); var open = document.querySelectorAll('.wk-arcpick-list:not([hidden])');
    if (b) { e.preventDefault(); var pk = b.closest('.wk-arcpick'); var v = b.getAttribute('data-v'); arcPickClose(pk); if (pk.__pick) pk.__pick(v); return; }
    [].forEach.call(open, function (l) { if (!l.parentNode.contains(e.target)) arcPickClose(l.parentNode); });
  });
  document.addEventListener('keydown', function (e) {
    var i = e.target.closest && e.target.closest('.wk-arcpick-in'); if (!i) return; var pk = i.closest('.wk-arcpick');
    if (e.key === 'Escape') { arcPickClose(pk); i.blur(); } else if (e.key === 'Enter') { e.preventDefault(); var b = pk.querySelector('.wk-arcpick-list button'); if (b) { var v = b.getAttribute('data-v'); arcPickClose(pk); if (pk.__pick) pk.__pick(v); } }
  });
  function apParse(v) {
    var a = []; try { a = JSON.parse(v || '[]'); } catch (e) { a = []; }
    return (Array.isArray(a) ? a : []).filter(function (x) { return x && typeof x === 'object'; }).map(function (x) { return { arc: String(x.arc || ''), u: String(x.u || ''), y: x.y == null ? '50' : String(x.y), x: x.x == null ? '50' : String(x.x), z: x.z == null ? '100' : String(x.z), fx: String(x.fx || ''), amb: String(x.amb || ''), cs: String(x.cs || ''), r: String(x.r || ''), dx: x.dx == null ? '' : String(x.dx), dy: x.dy == null ? '' : String(x.dy), dz: x.dz == null ? '' : String(x.dz), ch: x.ch == null ? '' : String(x.ch), ep: x.ep == null ? '' : String(x.ep), k: String(x.k || ''), hc: String(x.hc || '') }; });
  }
  function apDump(list) {
    var seenA = {};
    var out = list.filter(function (x) { return x.arc && goodUrl(x.u); }).map(function (x) { seenA[x.arc] = (seenA[x.arc] || 0) + 1; if (seenA[x.arc] > 1 && !x.k) x.k = 'n' + seenA[x.arc]; var o = { arc: x.arc, u: x.u.trim(), y: String(x.y), x: String(x.x), z: String(x.z) }; if (Number(x.ch) > 0) o.ch = String(Math.round(Number(x.ch))); if (Number(x.ep) > 0) o.ep = String(Math.round(Number(x.ep))); if (x.k) o.k = x.k; if (x.fx) o.fx = x.fx; if (x.amb) o.amb = x.amb; if (x.cs) o.cs = x.cs; if (x.r) o.r = x.r; if (x.dz !== '' && x.dz != null) { o.dx = x.dx; o.dy = x.dy; o.dz = x.dz; } if (x.hc) o.hc = x.hc; return o; });
    return out.length ? JSON.stringify(out) : '';
  }
  
  var RAR_N = { common: 'Обычная', rare: 'Редкая', epic: 'Эпик', legendary: 'Легенда' };
  function apRarOpts(hidden, x) {
    var f = hidden.closest('form') || document, idEl = f.querySelector('[data-field="id"]'), cid = idEl ? String(idEl.value || '').trim() : '';
    var d = window.__wkDeckDefaultRarity && cid && x.arc ? window.__wkDeckDefaultRarity(cid, x.arc) : '';
    return '<option value="">Авто' + (d ? ' (' + RAR_N[d] + ')' : '') + '</option>' + ['common', 'rare', 'epic', 'legendary'].map(function (k) { return '<option value="' + k + '"' + (x.r === k ? ' selected' : '') + '>' + RAR_N[k] + '</option>'; }).join('');
  }
  function apMount(hidden) {
    var holder = hidden.parentNode; if (holder.querySelector('.wk-ap-ed')) return;
    var arcs = window.__wkArcList || [];
    var list = apParse(hidden.value);
    var fform = hidden.closest('form') || document;
    function fval(k) { var e = fform.querySelector('[data-field="' + k + '"]'); return e ? String(e.value || '') : ''; }
    function fset(k, v) { var e = fform.querySelector('[data-field="' + k + '"]'); if (!e || e.value === String(v)) return; e.value = String(v); ['input', 'change'].forEach(function (t) { e.dispatchEvent(new Event(t, { bubbles: true })); }); }
    var cidv = fval('id'), faId = window.__wkDeckFirstArc && cidv ? window.__wkDeckFirstArc(cidv) : '';
    if (faId && goodUrl(fval('person_link')) && !list.some(function (q) { return q.arc === faId; })) list.unshift({ arc: faId, u: fval('person_link').trim(), y: fval('person_image_position') || '50', x: fval('person_image_position_x') || '50', z: fval('person_image_zoom') || '100', fx: '', amb: '', cs: '', r: '' });
    var box = document.createElement('div'); box.className = 'wk-ap-ed'; box.style.cssText = 'display:grid;gap:10px'; hidden.after(box);
    var lastDump = hidden.value;
    function save() {
      if (hidden.value !== lastDump) { var cur = apParse(hidden.value); list.forEach(function (x) { var c = cur.filter(function (q) { return q.arc === x.arc && (!x.k || !q.k || q.k === x.k); })[0]; if (c) { x.fx = c.fx; x.amb = c.amb; x.cs = c.cs; x.dx = c.dx; x.dy = c.dy; x.dz = c.dz; x.hc = c.hc; } }); }
      if (faId) { var r0 = list.filter(function (q) { return q.arc === faId && goodUrl(q.u); })[0]; fset('person_link', r0 ? r0.u.trim() : ''); if (r0) { fset('person_image_position', r0.y); fset('person_image_position_x', r0.x); fset('person_image_zoom', r0.z); } }
      var v = apDump(list); lastDump = v; if (hidden.value === v) return; hidden.value = v; ['input', 'change'].forEach(function (t) { hidden.dispatchEvent(new Event(t, { bubbles: true })); }); }
    function prev(x) {
      var z = Math.max(100, Number(x.z) || 100);
      return goodUrl(x.u) ? '<img src="' + esc(x.u.trim()) + '" alt="" style="width:100%;height:100%;object-fit:cover;object-position:' + (Number(x.x) || 50) + '% ' + (Number(x.y) || 50) + '%;transform:scale(' + z / 100 + ');transform-origin:' + (Number(x.x) || 50) + '% ' + (Number(x.y) || 50) + '%" onerror="this.replaceWith(document.createTextNode(\'⚠\'))">' : '🖼';
    }
    function render() {
      box.innerHTML = list.map(function (x, i) {
        return '<div class="wk-ap-row" data-i="' + i + '" style="display:grid;grid-template-columns:168px 1fr auto;gap:12px;align-items:start;padding:10px;border:1px solid rgba(255,255,255,.14);border-radius:12px">'
          + '<div class="wk-ap-prev" title="Тяни, чтобы сдвинуть; колесо мыши — приблизить" style="width:168px;height:210px;border-radius:10px;overflow:hidden;background:rgba(255,255,255,.06);display:flex;align-items:center;justify-content:center;cursor:grab;touch-action:none;user-select:none">' + prev(x) + '</div>'
          + '<div style="display:grid;gap:6px;min-width:0"><div><small style="opacity:.7">Арка' + (faId && x.arc === faId ? ' · первое появление персонажа' : '') + '</small>' + arcPickHTML((arcs.filter(function (a) { return a.id === x.arc; })[0] || {}).name) + '</div>'
          + '<label>Ссылка на фото<input type="url" data-k="u" placeholder="https://…" value="' + esc(x.u) + '" style="width:100%"></label>'
          + '<label>Редкость карточки<select data-k="r" style="width:100%">' + apRarOpts(hidden, x) + '</select></label>'
          + '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><label>Появится с главы<input type="number" min="0" data-k="ch" placeholder="по арке" value="' + esc(x.ch || '') + '" style="width:100%"></label><label>…или с серии<input type="number" min="0" data-k="ep" placeholder="по арке" value="' + esc(x.ep || '') + '" style="width:100%"></label></div>'
                    + '<div class="wk-ap-hint" style="font-size:12.5px;opacity:.75;display:flex;gap:8px;align-items:center;flex-wrap:wrap">Тяни фото мышью или пальцем, колесо — приблизить. <output>' + Math.round(Number(x.z) || 100) + '%</output><button type="button" data-reset>Сбросить кадр</button></div></div>'
          + '<button type="button" data-del title="Убрать фото" style="align-self:start">✕</button></div>';
      }).join('') + '<button type="button" class="wk-gal-add" data-add>＋ Добавить фото для арки</button>'
        + '<div class="wk-gal-note">Фото появляется на карточке и в наградах, когда читатель прошёл выбранную арку целиком; если указать главу и/или серию, оно откроется раньше или позже (по первой достигнутой из двух) и станет основным, пока не откроется более свежее. Арку можно не выбирать: достаточно указать главу или серию, и она подставится сама. В одной арке можно держать несколько фото: каждое станет отдельной карточкой колоды. Кадр у каждого фото свой. Эффекты и частицы для фото настраиваются на вкладке «Оформление»: сверху выбери нужную арку. В плакатах WANTED приближение настраивается отдельно для каждого фото.</div>';
    }
    function attachPick() {
      [].forEach.call(box.querySelectorAll('.wk-ap-row'), function (row) {
        var x = list[Number(row.getAttribute('data-i'))], pk = row.querySelector('.wk-arcpick'); if (!pk || !x) return;
        var nm = function (id) { return (arcs.filter(function (a) { return a.id === id; })[0] || {}).name || ''; };
        pk.__opts = function () { return arcs.map(function (a) { return { v: a.id, name: a.name, kind: ADK[a.kind] || '' }; }); };
        pk.__cur = function () { return nm(x.arc); };
        pk.__pick = function (v) { x.arc = v; pk.querySelector('input').value = nm(v); save(); };
      });
    }
    var render0 = render; render = function () { render0(); attachPick(); };
    box.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return; e.preventDefault();
      if (b.hasAttribute('data-add')) { list.push({ arc: '', u: '', y: '50', x: '50', z: '100', ch: '', ep: '', k: 'p' + Math.random().toString(36).slice(2, 6) }); render(); return; }
      if (b.hasAttribute('data-reset')) { var rw = b.closest('.wk-ap-row'), rx = list[Number(rw.getAttribute('data-i'))]; rx.x = '50'; rx.y = '50'; rx.z = '100'; rw.querySelector('.wk-ap-prev').innerHTML = prev(rx); rw.querySelector('.wk-ap-hint output').textContent = '100%'; save(); return; }
      if (b.hasAttribute('data-del')) { list.splice(Number(b.closest('.wk-ap-row').getAttribute('data-i')), 1); save(); render(); }
    });
    function onEdit(e) {
      var k = e.target.getAttribute && e.target.getAttribute('data-k'); if (!k) return;
      var row = e.target.closest('.wk-ap-row'), x = list[Number(row.getAttribute('data-i'))]; x[k] = e.target.value;
      if ((k === 'ch' || k === 'ep') && Number(e.target.value) > 0 && window.__wkArcAt) {
        var aid = window.__wkArcAt(k === 'ch' ? e.target.value : x.ch, k === 'ep' ? e.target.value : x.ep) || window.__wkArcAt(x.ch, x.ep);
        if (aid && aid !== x.arc) { x.arc = aid; var api0 = row.querySelector('.wk-arcpick input'); if (api0) api0.value = (arcs.filter(function (a) { return a.id === aid; })[0] || {}).name || ''; }
      }
      if (k === 'u' || k === 'z' || k === 'x' || k === 'y') { row.querySelector('.wk-ap-prev').innerHTML = prev(x); var o = e.target.parentNode.querySelector('output'); if (o) o.textContent = Math.round(Number(e.target.value)) + '%'; }
      save();
    }
    box.addEventListener('input', onEdit); box.addEventListener('change', onEdit);
    var apd = null;
    function apApply(row, x) {
      var im = row.querySelector('.wk-ap-prev img'); if (im) { var px = (Number(x.x) || 50) + '% ' + (Number(x.y) || 50) + '%'; im.style.objectPosition = px; im.style.transformOrigin = px; im.style.transform = 'scale(' + Math.max(100, Number(x.z) || 100) / 100 + ')'; }
      var o = row.querySelector('.wk-ap-hint output'); if (o) o.textContent = Math.round(Number(x.z) || 100) + '%';
    }
    box.addEventListener('pointerdown', function (e) {
      var pv = e.target.closest('.wk-ap-prev'); if (!pv || !pv.querySelector('img')) return;
      var row = pv.closest('.wk-ap-row'), x = list[Number(row.getAttribute('data-i'))]; e.preventDefault();
      apd = { row: row, x: x, sx: e.clientX, sy: e.clientY, x0: Number(x.x) || 50, y0: Number(x.y) || 50, w: pv.clientWidth, h: pv.clientHeight };
      try { pv.setPointerCapture(e.pointerId); } catch (er) {} pv.style.cursor = 'grabbing';
    });
    box.addEventListener('pointermove', function (e) {
      if (!apd) return; var k = 1.6 / (Math.max(100, Number(apd.x.z) || 100) / 100);
      apd.x.x = String(Math.round(Math.max(0, Math.min(100, apd.x0 - (e.clientX - apd.sx) / apd.w * 100 * k))));
      apd.x.y = String(Math.round(Math.max(0, Math.min(100, apd.y0 - (e.clientY - apd.sy) / apd.h * 100 * k))));
      apApply(apd.row, apd.x);
    });
    function apEnd() { if (!apd) return; var pv = apd.row.querySelector('.wk-ap-prev'); if (pv) pv.style.cursor = 'grab'; apd = null; save(); }
    box.addEventListener('pointerup', apEnd); box.addEventListener('pointercancel', apEnd);
    box.addEventListener('focusin', function (e) { var row = e.target.closest && e.target.closest('.wk-ap-row'); if (!row) return; var i = Number(row.getAttribute('data-i')), n = 0; for (var q = 0; q < i; q++) if (list[q] && list[q].arc && goodUrl(list[q].u)) n++; if (list[i] && list[i].arc && goodUrl(list[i].u) && window.__wkPvSel) window.__wkPvSel(fform.querySelector('#wikiEditorForm') || document.getElementById('wikiEditorForm'), n); });
    box.addEventListener('wheel', function (e) {
      var pv = e.target.closest('.wk-ap-prev'); if (!pv || !pv.querySelector('img')) return; e.preventDefault();
      var row = pv.closest('.wk-ap-row'), x = list[Number(row.getAttribute('data-i'))];
      x.z = String(Math.max(100, Math.min(250, (Number(x.z) || 100) + (e.deltaY < 0 ? 10 : -10)))); apApply(row, x); save();
    }, { passive: false });
    render();
    box.__wkAp = {
      list: function () { return list; },
      set: function (i, p) { var x = list[i]; if (!x) return; ['x', 'y', 'z'].forEach(function (k) { if (p[k] != null) x[k] = String(p[k]); }); if (p.hc !== undefined) x.hc = String(p.hc || ''); ['dx', 'dy', 'dz'].forEach(function (k) { if (p[k] !== undefined) x[k] = p[k] == null ? '' : String(p[k]); }); var row = box.querySelector('.wk-ap-row[data-i="' + i + '"]'); if (row) { var pvw = row.querySelector('.wk-ap-prev'); if (pvw) pvw.innerHTML = prev(x); apApply(row, x); } save(); }
    };
  }
  new MutationObserver(function () {
    document.querySelectorAll('#wikiEditorForm input[data-field="arc_photos"]').forEach(apMount);
  }).observe(document.documentElement, { childList: true, subtree: true });

  // --- редактор персонажа: «Биография по аркам» одним списком: «＋ Добавить описание» и выбор арки
  var ADK = { main: 'Основные арки', filler: 'Филлеры', film: 'Фильмы', cover: 'Обложки' };
  function adHide(form, first) {
    form.querySelectorAll('textarea[data-field^="at_"]').forEach(function (t) { var w = t.closest('.wiki-editor-field') || t.parentElement; if (w && !w.hasAttribute('data-wk-ad-hide')) w.setAttribute('data-wk-ad-hide', '1'); });
    form.querySelectorAll('.wiki-editor-section').forEach(function (sec) {
      if (sec === first || sec.querySelector('.wk-ad-ed')) return;
      var hasAt = sec.querySelector('textarea[data-field^="at_"]'), t = (sec.querySelector('h4') || {}).textContent || '';
      if ((hasAt && !sec.querySelector('[data-field]:not([data-field^="at_"])')) || /^Биография:/.test(t)) sec.setAttribute('data-wk-ad-hide', '1');
    });
  }
  function adFit(t) { if (!t) return; t.style.height = 'auto'; t.style.height = (t.scrollHeight + 2) + 'px'; }
  window.addEventListener('resize', function () { [].forEach.call(document.querySelectorAll('.wk-ad-ed textarea[data-ad="text"]'), adFit); });
  function adMount(form) {
    if (form.querySelector('.wk-ad-ed')) return;
    var arcs = window.__wkArcList || [], tas = {};
    form.querySelectorAll('textarea[data-field^="at_"]').forEach(function (t) { tas[t.getAttribute('data-field')] = t; });
    var keys = arcs.filter(function (a) { return tas[a.key]; }); if (!keys.length) return;
    var first = [].slice.call(form.querySelectorAll('.wiki-editor-section')).filter(function (x) { return /^Биография по аркам/.test((x.querySelector('h4') || {}).textContent || ''); })[0] || tas[keys[0].key].closest('.wiki-editor-section'); if (!first) return;
    var body = first.querySelector('.wiki-editor-section-body'); if (!body) return;
    adHide(form, first);
    var flds = body.querySelector('.wiki-editor-fields'); if (flds) flds.style.display = 'none';
    var box = document.createElement('div'); box.className = 'wk-ad-ed'; box.style.cssText = 'display:grid;gap:10px'; body.appendChild(box);
    var rows = keys.filter(function (a) { return String(tas[a.key].value || '').trim(); }).map(function (a) { return a.key; });
    function setReal(k, v) { var t = tas[k]; if (!t || t.value === v) return; t.value = v; ['input', 'change'].forEach(function (n) { t.dispatchEvent(new Event(n, { bubbles: true })); }); }
    var P = {};
    function partsOf(k) {
      if (!P[k]) { var ps = window.__wkBioParse ? window.__wkBioParse(tas[k].value) : []; P[k] = ps.length ? ps.map(function (p) { return { ch: p.ch ? String(p.ch) : '', ep: p.ep ? String(p.ep) : '', t: p.t }; }) : [{ ch: '', ep: '', t: String(tas[k].value || '') }]; }
      return P[k];
    }
    function dump(k) {
      return partsOf(k).map(function (p) {
        var t = String(p.t || '').trim(); if (!t) return '';
        var ch = Math.floor(Number(p.ch)) || 0, ep = Math.floor(Number(p.ep)) || 0;
        if (ch || ep) return '[[' + (ch ? 'ch=' + ch : '') + (ch && ep ? ' ' : '') + (ep ? 'ep=' + ep : '') + ']] ' + t.replace(/\n[ \t]*\n+/g, '\n');
        return t;
      }).filter(Boolean).join('\n\n');
    }
    function render() {
      setTimeout(function () { [].forEach.call(box.querySelectorAll('textarea[data-ad="text"]'), adFit); }, 0);
      box.innerHTML = rows.map(function (k, i) {
        var body = '<small style="opacity:.7">Найди арку по названию, и появится поле для описания.</small>';
        if (k) {
          var ps = partsOf(k);
          body = ps.map(function (p, j) {
            return '<div class="wk-ad-part" data-j="' + j + '"><textarea data-ad="text" rows="1" placeholder="' + (j ? 'Продолжение: что происходит дальше' : 'Что персонаж делает в этой арке') + '" style="width:100%;resize:none;overflow:hidden">' + esc(p.t) + '</textarea>'
              + '<div class="wk-ad-th"><label>Откроется с главы<input type="number" min="0" data-ad="ch" placeholder="с арки" value="' + esc(p.ch || '') + '"></label><label>…или с серии<input type="number" min="0" data-ad="ep" placeholder="с арки" value="' + esc(p.ep || '') + '"></label>' + (ps.length > 1 ? '<button type="button" data-ad-pdel title="Убрать абзац" aria-label="Убрать абзац">✕</button>' : '') + '</div></div>';
          }).join('') + '<button type="button" class="wk-gal-add" data-ad-padd>＋ Абзац с главы или серии</button>';
        }
        return '<div class="wk-ad-row" data-i="' + i + '" style="display:grid;gap:8px;padding:10px;border:1px solid rgba(255,255,255,.14);border-radius:12px"><div style="display:flex;gap:8px;align-items:center"><div style="flex:1;min-width:0">' + arcPickHTML(k ? ((arcs.filter(function (a) { return a.key === k; })[0] || {}).name) : '') + '</div><button type="button" class="wk-ad-del" data-ad-del title="Убрать описание" aria-label="Убрать описание">✕</button></div>' + body + '</div>';
      }).join('') + '<button type="button" class="wk-gal-add" data-ad-add>＋ Добавить описание</button>'
        + '<div class="wk-gal-note">Без главы и серии описание открывается читателю, когда он прошёл арку целиком. Если у абзаца указана глава или серия, он откроется, как только читатель дойдёт до любой из двух точек, даже посреди арки. Для читателя все открытые абзацы арки выглядят одним блоком. Пустые не показываются.</div>';
      [].forEach.call(box.querySelectorAll('.wk-ad-row'), function (row) {
        var i = Number(row.getAttribute('data-i')), pk = row.querySelector('.wk-arcpick'); if (!pk) return;
        var nm = function (k) { return (arcs.filter(function (a) { return a.key === k; })[0] || {}).name || ''; };
        pk.__opts = function () { var used = {}; rows.forEach(function (k) { if (k && k !== rows[i]) used[k] = 1; }); return arcs.filter(function (a) { return tas[a.key] && !used[a.key]; }).map(function (a) { return { v: a.key, name: a.name, kind: ADK[a.kind] || '' }; }); };
        pk.__cur = function () { return nm(rows[i]); };
        pk.__pick = function (nk) {
          var old = rows[i]; if (old && nk) { var v = dump(old); P[nk] = partsOf(old); delete P[old]; setReal(old, ''); setReal(nk, v); }
          rows[i] = nk; render();
          var ta = box.querySelector('.wk-ad-row[data-i="' + i + '"] textarea'); if (ta) ta.focus();
        };
      });
    }
    box.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return; e.preventDefault();
      if (b.hasAttribute('data-ad-add')) { if (rows.indexOf('') < 0) rows.push(''); render(); var ins = box.querySelectorAll('.wk-arcpick-in'); if (ins.length) ins[ins.length - 1].focus(); return; }
      if (b.hasAttribute('data-ad-padd')) { var ri = Number(b.closest('.wk-ad-row').getAttribute('data-i')), rk = rows[ri]; if (!rk) return; partsOf(rk).push({ ch: '', ep: '', t: '' }); render(); var tl = box.querySelectorAll('.wk-ad-row[data-i="' + ri + '"] textarea'); if (tl.length) tl[tl.length - 1].focus(); return; }
      if (b.hasAttribute('data-ad-pdel')) {
        var pi = Number(b.closest('.wk-ad-row').getAttribute('data-i')), pk0 = rows[pi], pj = Number(b.closest('.wk-ad-part').getAttribute('data-j')); if (!pk0) return;
        var pp = partsOf(pk0); if (String(pp[pj].t || '').trim() && !window.confirm('Убрать этот абзац?')) return;
        pp.splice(pj, 1); if (!pp.length) pp.push({ ch: '', ep: '', t: '' }); setReal(pk0, dump(pk0)); render(); return;
      }
      if (b.hasAttribute('data-ad-del')) {
        var i = Number(b.closest('.wk-ad-row').getAttribute('data-i')), k = rows[i];
        if (k && String(tas[k].value || '').trim() && !window.confirm('Убрать это описание арки?')) return;
        if (k) { setReal(k, ''); delete P[k]; } rows.splice(i, 1); render();
      }
    });
    function onAd(e) {
      var t = e.target, kind = t.getAttribute && t.getAttribute('data-ad'); if (!kind) return;
      var row = t.closest('.wk-ad-row'), part = t.closest('.wk-ad-part'); if (!row || !part) return;
      var k = rows[Number(row.getAttribute('data-i'))]; if (!k) return;
      var p = partsOf(k)[Number(part.getAttribute('data-j'))]; if (!p) return;
      if (kind === 'text') { adFit(t); p.t = t.value; } else p[kind] = t.value;
      setReal(k, dump(k));
    }
    box.addEventListener('input', onAd); box.addEventListener('change', onAd);
    render();
  }
  new MutationObserver(function () {
    var f = document.getElementById('wikiEditorForm'); if (!f) return; var ed = f.querySelector('.wk-ad-ed');
    if (ed) adHide(f, ed.closest('.wiki-editor-section')); else if (f.querySelector('textarea[data-field^="at_"]')) adMount(f);
  }).observe(document.documentElement, { childList: true, subtree: true });

  // --- статья персонажа: блок «Дополнительные фото» в самом низу
  var GAL_BOX = { character: 'characterArticleContent', useful: 'usefulArticleContent' };
  function curArt() { var st = null; try { st = window.eval('appArticleState'); } catch (e) {} return st && GAL_BOX[st.type] ? { type: st.type, id: String(st.id) } : null; }
  function galSection(type, id) {
    var r = raw(type, id); if (!r) return null;
    var all = galParse(r.gallery), shown = all.filter(galOpen), edit = canEdit();
    if (!shown.length && !edit) return null;
    var sec = document.createElement('div'); sec.className = 'article-section wk-gal'; sec.setAttribute('data-wk-gal', id); sec.setAttribute('data-wk-gal-type', type);
    sec.innerHTML = '<h2>Дополнительные фото' + (edit ? '<button type="button" class="wk-gal-plus" data-gal-add>＋ Добавить</button>' : '') + '</h2>' +
      (shown.length ? '<div class="wk-gal-grid' + (type === 'useful' ? ' is-wide' : '') + '">' + shown.map(function (x) {
        var i = all.indexOf(x);
        return '<figure class="wk-gal-item" data-gal-i="' + i + '"><button type="button" class="wk-gal-open" data-gal-view="' + i + '" aria-label="Открыть фото' + (x.title ? ': ' + esc(x.title) : '') + '"><img src="' + esc(x.url) + '" alt="' + esc(x.title || '') + '" loading="lazy"></button>' +
          (x.title ? '<figcaption>' + esc(x.title) + '</figcaption>' : '') +
          (edit ? '<button type="button" class="wk-gal-x" data-gal-del="' + i + '" title="Убрать фото" aria-label="Убрать фото">✕</button>' : '') + '</figure>';
      }).join('') + '</div>' : '<p class="wk-gal-empty">Пока нет фото. ' + (type === 'useful' ? 'Можно добавить, например, карту, другой ракурс или важный момент.' : 'Можно добавить, например, персонажа в детстве или в другом облике.') + '</p>') +
      (edit && all.length > shown.length ? '<p class="wk-gal-hidden">Ещё ' + (all.length - shown.length) + ' фото скрыто до нужной главы/серии.</p>' : '');
    return sec;
  }
  function galRender(force) {
    var cur = curArt();
    Object.keys(GAL_BOX).forEach(function (t) {
      var box = document.getElementById(GAL_BOX[t]); if (!box) return;
      var old = box.querySelector('.wk-gal');
      if (!cur || cur.type !== t) { if (old) old.remove(); return; }
      if (old && old.getAttribute('data-wk-gal') === cur.id && !force) return;
      if (old) old.remove();
      var sec = galSection(t, cur.id); if (sec) box.appendChild(sec);
    });
  }
  function galSave(type, id, list, msg) {
    var ok = false; try { ok = window.__wikiQuickSave(type, id, { gallery: galDump(list) }); } catch (e) { console.warn(e); }
    if (ok) { galRender(true); toast(msg || 'Сохранено', 2000); }
    return ok;
  }
  document.addEventListener('click', function (e) {
    var sec = e.target.closest && e.target.closest('.wk-gal'); if (!sec) return;
    var id = sec.getAttribute('data-wk-gal'), type = sec.getAttribute('data-wk-gal-type') || 'character', r = raw(type, id) || {}, all = galParse(r.gallery);
    var view = e.target.closest('[data-gal-view]'), del = e.target.closest('[data-gal-del]'), add = e.target.closest('[data-gal-add]'), sv = e.target.closest('[data-gal-save]'), cancel = e.target.closest('[data-gal-cancel]');
    if (view) { var x = all[Number(view.getAttribute('data-gal-view'))]; if (x) galLightbox(all.filter(galOpen), x); return; }
    if (del) { var i = Number(del.getAttribute('data-gal-del')); if (!window.confirm('Убрать это фото из статьи?')) return; all.splice(i, 1); galSave(type, id, all, 'Фото убрано'); return; }
    if (add) {
      if (sec.querySelector('.wk-gal-form')) { sec.querySelector('.wk-gal-form input').focus(); return; }
      var f = document.createElement('div'); f.className = 'wk-gal-form';
      f.innerHTML = '<input type="url" data-gf="url" placeholder="Ссылка на фото https://…"><input type="text" data-gf="title" maxlength="80" placeholder="Подпись, например: В детстве">' +
        '<input type="number" min="0" data-gf="ch" placeholder="скрыть до гл."><input type="number" min="0" data-gf="ep" placeholder="или сер.">' +
        '<button type="button" class="wk-qe-cancel" data-gal-cancel>Отмена</button><button type="button" class="wk-qe-save" data-gal-save>Добавить</button><div class="wk-qe-msg"></div>';
      sec.querySelector('h2').after(f); f.querySelector('input').focus();
      f.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') { ev.preventDefault(); f.querySelector('[data-gal-save]').click(); } if (ev.key === 'Escape') f.remove(); });
      return;
    }
    if (cancel) { var ff = sec.querySelector('.wk-gal-form'); if (ff) ff.remove(); return; }
    if (sv) {
      var form = sec.querySelector('.wk-gal-form'), g = function (k) { return String(form.querySelector('[data-gf="' + k + '"]').value || '').trim(); };
      if (!goodUrl(g('url'))) { form.querySelector('.wk-qe-msg').textContent = 'Нужна ссылка на картинку, начинающаяся с https://'; return; }
      all.push({ url: g('url'), title: g('title'), ch: g('ch'), ep: g('ep') });
      galSave(type, id, all, 'Фото добавлено');
    }
  });
  function galLightbox(list, cur) {
    var i = Math.max(0, list.indexOf(cur));
    var ov = document.createElement('div'); ov.className = 'wk-gal-lb'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true');
    function show() { var x = list[i]; ov.innerHTML = '<figure><img src="' + esc(x.url) + '" alt="' + esc(x.title || '') + '">' + (x.title ? '<figcaption>' + esc(x.title) + '</figcaption>' : '') + '</figure>' + (list.length > 1 ? '<button type="button" class="wk-gal-lb-prev" aria-label="Предыдущее">‹</button><button type="button" class="wk-gal-lb-next" aria-label="Следующее">›</button>' : '') + '<button type="button" class="wk-gal-lb-x" aria-label="Закрыть">✕</button>'; }
    function close() { ov.remove(); document.removeEventListener('keydown', key); }
    function step(d) { i = (i + d + list.length) % list.length; show(); }
    function key(e) { if (e.key === 'Escape') close(); else if (e.key === 'ArrowRight') step(1); else if (e.key === 'ArrowLeft') step(-1); }
    ov.addEventListener('click', function (e) { if (e.target.closest('.wk-gal-lb-prev')) step(-1); else if (e.target.closest('.wk-gal-lb-next')) step(1); else if (!e.target.closest('img')) close(); });
    document.addEventListener('keydown', key);
    show(); document.body.appendChild(ov);
  }
  (function watchGal() {
    var pend2 = 0;
    new MutationObserver(function () { if (pend2) return; pend2 = requestAnimationFrame(function () { pend2 = 0; try { galRender(false); } catch (e) {} }); })
      .observe(document.body, { childList: true, subtree: true });
    window.addEventListener('wiki:spoiler-progress-restored', function () { galRender(true); });
  })();
  /* ---------- Длинные имена и заголовки карточек (персонажи, «Полезное»): шрифт уменьшается, чтобы влезло ---------- */
  function fitTitle(el) {
    var card = el.closest('.character-item'); if (!card || !card.offsetWidth) return;
    el.style.removeProperty('font-size');
    var base = parseFloat(getComputedStyle(el).fontSize) || 16, size = base, min = Math.max(11, base * 0.62);
    var lh = parseFloat(getComputedStyle(el).lineHeight) || size * 1.2;
    function over() {
      var cr = card.getBoundingClientRect(), range = document.createRange(); range.selectNodeContents(el);
      var rects = range.getClientRects(), right = 0, lines = {};
      for (var i = 0; i < rects.length; i++) { if (rects[i].width < 1) continue; right = Math.max(right, rects[i].right); lines[Math.round(rects[i].top)] = 1; }
      var n = Object.keys(lines).length;
      return right > cr.right - 10 || n > 3 || el.scrollHeight > el.clientHeight + 2;
    }
    var guard = 0;
    while (over() && size > min && guard++ < 14) { size = Math.max(min, size - 1); el.style.setProperty('font-size', size + 'px', 'important'); }
    el.classList.toggle('wk-title-fit', size < base);
  }
  var fitPend = 0;
  function fitAll() {
    if (fitPend) return;
    fitPend = requestAnimationFrame(function () {
      fitPend = 0;
      document.querySelectorAll('#usefulList.useful-display-grid .useful-item .card-title, #characterList.character-display-grid .character-item .card-title').forEach(fitTitle);
    });
  }
  ['usefulList', 'characterList'].forEach(function watchList(id) {
    var list = document.getElementById(id); if (!list) { setTimeout(function () { watchList(id); }, 600); return; }
    new MutationObserver(fitAll).observe(list, { childList: true, subtree: false, attributes: true, attributeFilter: ['class'] });
  });
  (function () {
    window.addEventListener('resize', fitAll);
    document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('.main-tab, [data-tab]')) setTimeout(fitAll, 60); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitAll);
    fitAll();
  })();
})();
